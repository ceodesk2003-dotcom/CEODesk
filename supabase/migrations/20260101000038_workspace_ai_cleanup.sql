-- Deleting a workspace also removes the AI's copies of its work.
--
-- The AI tables (ai_documents, ai_document_chunks, ai_memory_chunks,
-- ai_index_queue, ai_usage_logs) and google_drive_links aren't linked to
-- workspaces by a foreign key (three of them store the id as text, and their
-- security rules depend on that), so deleting a workspace left them behind.
-- A trigger on workspaces removes them instead. The matching vectors in Zilliz
-- are removed by the app's /api/workspaces/delete route.

-- 1. Nothing to index for a workspace that is being deleted. Without this, the
--    cascade (chat messages, comments, reports, GodsEye chats) would queue a
--    "delete" job per row after the cleanup below has run.
create or replace function public.enqueue_ai_memory_index()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_workspace_id uuid;
  v_source_id uuid;
  v_source_type text := TG_ARGV[0];
  v_operation text;
  v_available_at timestamptz;
begin
  if TG_OP = 'DELETE' then
    v_workspace_id := OLD.workspace_id;
    v_source_id := OLD.id;
    v_operation := 'delete';
    v_available_at := now();
  else
    v_workspace_id := NEW.workspace_id;
    v_source_id := NEW.id;
    v_operation := 'upsert';
    -- 45-second debounce on new/edited messages so channels batch naturally
    v_available_at := now() + interval '45 seconds';
  end if;

  if v_workspace_id is not null and v_source_id is not null
     and exists (select 1 from public.workspaces w where w.id = v_workspace_id) then
    -- Avoid stacking duplicate pending queue items for the same record
    if not exists (
      select 1 from public.ai_index_queue q
      where q.workspace_id = v_workspace_id
        and q.source_type = v_source_type
        and q.source_id = v_source_id
        and q.operation = v_operation
        and q.status = 'pending'
    ) then
      insert into public.ai_index_queue (
        workspace_id,
        source_type,
        source_id,
        operation,
        status,
        available_at
      ) values (
        v_workspace_id,
        v_source_type,
        v_source_id,
        v_operation,
        'pending',
        v_available_at
      );
    end if;
  end if;

  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$function$;

-- 2. Remove the workspace's AI data and Drive links with it.
create or replace function public.cleanup_workspace_ai_data()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  delete from public.ai_document_chunks where workspace_id = old.id::text;
  delete from public.ai_documents where workspace_id = old.id::text;
  delete from public.ai_memory_chunks where workspace_id = old.id;
  delete from public.ai_index_queue where workspace_id = old.id;
  delete from public.ai_usage_logs where workspace_id = old.id;
  delete from public.google_drive_links where workspace_id = old.id::text;
  return old;
end;
$function$;

revoke execute on function public.cleanup_workspace_ai_data() from public, anon, authenticated;

drop trigger if exists trg_workspace_ai_cleanup on public.workspaces;
create trigger trg_workspace_ai_cleanup
  after delete on public.workspaces
  for each row execute function public.cleanup_workspace_ai_data();

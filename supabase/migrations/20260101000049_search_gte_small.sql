-- Meaning search moves from Gemini (768 numbers) to Supabase's built-in
-- gte-small model (384 numbers, English), run in the search-embed Edge
-- Function. Company text no longer leaves Supabase to be searched.
--
-- * Old vectors are dropped (a different model's numbers can't be compared)
--   and everything waits for a new one.
-- * pg_cron wakes the Edge Function every minute while rows wait, so new work
--   becomes findable by meaning on its own, not only after someone searches.

-- 1. Vectors of the new size --------------------------------------------------
truncate public.search_embeddings;
drop index if exists public.search_embeddings_vec_idx;
alter table public.search_embeddings alter column embedding type extensions.vector(384);
-- gte-small vectors have length 1, so cosine distance is exact and cheap.
create index search_embeddings_vec_idx on public.search_embeddings using hnsw (embedding extensions.vector_cosine_ops);

insert into public.search_embed_queue (kind, ref_id, workspace_id)
select 'task', id, workspace_id from public.issues
union all select 'comment', id, workspace_id from public.issue_comments
union all select 'message', id, workspace_id from public.chat_messages
union all select 'report', id, workspace_id from public.eod_reports
union all select 'doc', id, workspace_id::uuid from public.ai_document_chunks
on conflict (kind, ref_id) do update set queued_at = now(), claimed_at = null;

-- 2. Saving: 384 numbers; rows with no text leave the list without a vector ---
-- p_rows: [{ "kind", "ref_id", "workspace_id", "queued_at", "embedding": [384 numbers] }]
--   or     [{ "kind", "ref_id", "queued_at", "skip": true }]
create or replace function public.search_embed_save(p_rows jsonb)
returns int
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  saved int;
begin
  insert into search_embeddings (kind, ref_id, workspace_id, embedding, updated_at)
  select r->>'kind', (r->>'ref_id')::uuid, (r->>'workspace_id')::uuid, (r->>'embedding')::extensions.vector(384), now()
  from jsonb_array_elements(p_rows) r
  where coalesce((r->>'skip')::boolean, false) = false and r ? 'embedding'
  on conflict (kind, ref_id) do update set embedding = excluded.embedding, updated_at = now();
  get diagnostics saved = row_count;

  delete from search_embed_queue q
  using jsonb_array_elements(p_rows) r
  where q.kind = r->>'kind' and q.ref_id = (r->>'ref_id')::uuid and q.queued_at <= (r->>'queued_at')::timestamptz;
  return saved;
end;
$$;
revoke all on function public.search_embed_save(jsonb) from public, anon, authenticated;
grant execute on function public.search_embed_save(jsonb) to service_role;

-- 3. Search by meaning with 384-number vectors --------------------------------
-- gte-small scores most English text as somewhat alike, so "close" is strict:
-- a distance of 0.2 or less (similarity 0.8 or more), as Supabase's own example uses.
drop function if exists public.search_workspace_meaning(uuid, text, text[], text[], text, uuid, uuid, uuid, date, int, real);
create function public.search_workspace_meaning(
  p_workspace_id uuid,
  p_embedding text,
  p_kinds text[] default null,
  p_status text[] default null,
  p_issue_type text default null,
  p_assignee uuid default null,
  p_department uuid default null,
  p_project uuid default null,
  p_since date default null,
  p_per_kind int default 5,
  p_max_distance real default 0.2
)
returns table (
  kind text,
  id uuid,
  title text,
  snippet text,
  issue_id uuid,
  department_id uuid,
  project_id uuid,
  user_id uuid,
  status text,
  ref_at timestamptz,
  score real
)
language plpgsql
stable
security invoker
set search_path = public, extensions, pg_temp
as $$
#variable_conflict use_column
declare
  qv extensions.vector(384);
  per_kind int := least(greatest(coalesce(p_per_kind, 5), 1), 20);
begin
  if auth.uid() is null or not is_workspace_member(p_workspace_id) or p_embedding is null then
    return;
  end if;
  qv := p_embedding::extensions.vector(384);
  -- Keep scanning the index when the nearest rows belong to other workspaces.
  perform set_config('hnsw.iterative_scan', 'relaxed_order', true);

  return query
  with near as (
    select e.kind, e.ref_id, (e.embedding <=> qv)::real as dist
    from search_embeddings e
    where e.workspace_id = p_workspace_id
      and (p_kinds is null or e.kind = any (p_kinds))
    order by e.embedding <=> qv
    limit 120
  ),
  close_enough as (
    select * from near where dist <= coalesce(p_max_distance, 0.2)
  ),
  found as (
    select 'task'::text as kind, i.id, i.title, left(coalesce(nullif(i.description, ''), i.title), 220) as snippet,
      i.id as issue_id, i.department_id, i.project_id, i.assignee_id as user_id, i.status, i.updated_at as ref_at, n.dist
    from close_enough n join issues i on i.id = n.ref_id
    where n.kind = 'task'
      and (p_status is null or i.status = any (p_status))
      and (p_issue_type is null or i.issue_type = p_issue_type)
      and (p_assignee is null or i.assignee_id = p_assignee)
      and (p_department is null or i.department_id = p_department)
      and (p_project is null or i.project_id = p_project)
      and (p_since is null or i.updated_at >= p_since)
    union all
    select 'comment', c.id, i.title, left(c.body, 220), c.issue_id, i.department_id, i.project_id, c.author_id, null, c.created_at, n.dist
    from close_enough n join issue_comments c on c.id = n.ref_id join issues i on i.id = c.issue_id
    where n.kind = 'comment'
      and (p_department is null or i.department_id = p_department)
      and (p_project is null or i.project_id = p_project)
      and (p_assignee is null or c.author_id = p_assignee)
      and (p_since is null or c.created_at >= p_since)
    union all
    select 'message', m.id, m.sender_name, left(m.message, 220), null, m.department_id, m.project_id, m.sender_id, null, m.created_at, n.dist
    from close_enough n join chat_messages m on m.id = n.ref_id
    where n.kind = 'message'
      and (p_department is null or m.department_id = p_department)
      and (p_project is null or m.project_id = p_project)
      and (p_assignee is null or m.sender_id = p_assignee)
      and (p_since is null or m.created_at >= p_since)
    union all
    select 'report', e.id, null,
      left(coalesce(e.done_summary, '') || ' ' || coalesce(e.next_summary, '') || ' ' || coalesce(e.blockers, ''), 220),
      null, e.department_id, null, e.user_id, e.mood, e.report_date::timestamptz, n.dist
    from close_enough n join eod_reports e on e.id = n.ref_id
    where n.kind = 'report'
      and (p_department is null or e.department_id = p_department)
      and (p_assignee is null or e.user_id = p_assignee)
      and (p_since is null or e.report_date >= p_since)
    union all
    -- One row per document: its closest passage.
    select * from (
      select distinct on (d.id) 'doc'::text, d.id, d.document_name, left(ch.content_text, 220), null::uuid,
        d.department_id, d.project_id, d.owner_id, null::text, d.updated_at, n.dist
      from close_enough n
      join ai_document_chunks ch on ch.id = n.ref_id
      join ai_documents d on d.id = ch.document_id
      where n.kind = 'doc'
        and (p_department is null or d.department_id = p_department)
        and (p_project is null or d.project_id = p_project)
      order by d.id, n.dist
    ) docs
  ),
  ranked as (
    select f.*, row_number() over (partition by f.kind order by f.dist) as rn from found f
  )
  select r.kind, r.id, r.title, r.snippet, r.issue_id, r.department_id, r.project_id, r.user_id, r.status, r.ref_at,
    (1 - r.dist)::real
  from ranked r
  where r.rn <= per_kind
  order by r.dist;
end;
$$;
revoke all on function public.search_workspace_meaning(uuid, text, text[], text[], text, uuid, uuid, uuid, date, int, real) from public, anon;
grant execute on function public.search_workspace_meaning(uuid, text, text[], text[], text, uuid, uuid, uuid, date, int, real) to authenticated;

-- 4. Every minute, while rows wait, wake the Edge Function --------------------
-- Uses project_url from Vault (already there for the daily briefings). Nothing
-- is sent when the list is empty, so a quiet workspace costs no calls.
create or replace function public.dispatch_search_embed()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_url text;
begin
  if not exists (
    select 1 from public.search_embed_queue
    where claimed_at is null or claimed_at < now() - interval '2 minutes'
  ) then
    return;
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'project_url';
  if v_url is null then
    raise warning 'search embed: project_url is missing from Vault';
    return;
  end if;
  perform net.http_post(
    url := v_url || '/functions/v1/search-embed',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('mode', 'drain'),
    timeout_milliseconds := 60000
  );
end;
$$;
revoke all on function public.dispatch_search_embed() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'search-embed') then
    perform cron.unschedule('search-embed');
  end if;
  perform cron.schedule('search-embed', '* * * * *', 'select public.dispatch_search_embed();');
end $$;

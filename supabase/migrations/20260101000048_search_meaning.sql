-- Meaning search (step 3 of search): "payment problem" also finds "checkout failing".
--
-- * search_embeddings: one meaning vector (768 numbers, Gemini) per task,
--   comment, message, report and doc passage. Members of the workspace may read
--   vectors, but a result only shows when its real row is visible to them: the
--   search joins back to the source tables as the person searching (RLS).
-- * search_embed_queue: rows waiting for a vector. Triggers fill it; the app's
--   server empties it in small batches after search requests. Nobody else can
--   read or write it.

create extension if not exists vector with schema extensions;

-- 1. Vectors -----------------------------------------------------------------
create table if not exists public.search_embeddings (
  kind text not null check (kind in ('task', 'comment', 'message', 'report', 'doc')),
  ref_id uuid not null,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  embedding extensions.vector(768) not null,
  updated_at timestamptz not null default now(),
  primary key (kind, ref_id)
);
create index if not exists search_embeddings_vec_idx
  on public.search_embeddings using hnsw (embedding extensions.vector_cosine_ops);
create index if not exists search_embeddings_ws_idx on public.search_embeddings (workspace_id, kind);
alter table public.search_embeddings enable row level security;
create policy "Members read their workspace's search vectors"
  on public.search_embeddings for select to authenticated
  using (is_workspace_member(workspace_id));

-- 2. Waiting list -----------------------------------------------------------
create table if not exists public.search_embed_queue (
  kind text not null,
  ref_id uuid not null,
  workspace_id uuid not null,
  queued_at timestamptz not null default now(),
  claimed_at timestamptz,
  primary key (kind, ref_id)
);
create index if not exists search_embed_queue_order_idx on public.search_embed_queue (queued_at);
alter table public.search_embed_queue enable row level security;
-- No policies: only the server (service role) uses it, through the functions below.

create or replace function public.search_embed_enqueue()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  k text := tg_argv[0];
begin
  if tg_op = 'DELETE' then
    delete from search_embeddings where kind = k and ref_id = old.id;
    delete from search_embed_queue where kind = k and ref_id = old.id;
    return old;
  end if;
  insert into search_embed_queue (kind, ref_id, workspace_id)
  values (k, new.id, new.workspace_id::uuid)
  on conflict (kind, ref_id) do update set queued_at = now(), claimed_at = null;
  return new;
end;
$$;
revoke all on function public.search_embed_enqueue() from public, anon, authenticated;

drop trigger if exists search_embed_issues on public.issues;
create trigger search_embed_issues
  after insert or update of title, description, error_snippet or delete on public.issues
  for each row execute function public.search_embed_enqueue('task');
drop trigger if exists search_embed_comments on public.issue_comments;
create trigger search_embed_comments
  after insert or update of body or delete on public.issue_comments
  for each row execute function public.search_embed_enqueue('comment');
drop trigger if exists search_embed_messages on public.chat_messages;
create trigger search_embed_messages
  after insert or update of message or delete on public.chat_messages
  for each row execute function public.search_embed_enqueue('message');
drop trigger if exists search_embed_reports on public.eod_reports;
create trigger search_embed_reports
  after insert or update of done_summary, next_summary, blockers or delete on public.eod_reports
  for each row execute function public.search_embed_enqueue('report');
drop trigger if exists search_embed_doc_chunks on public.ai_document_chunks;
create trigger search_embed_doc_chunks
  after insert or update of content_text or delete on public.ai_document_chunks
  for each row execute function public.search_embed_enqueue('doc');

-- 3. Taking and saving a batch (server only) ---------------------------------
-- Returns up to p_limit waiting rows with their text, and marks them taken for
-- two minutes so two requests don't embed the same rows. Rows whose source is
-- gone are dropped.
create or replace function public.search_embed_take(p_limit int default 64)
returns table (kind text, ref_id uuid, workspace_id uuid, body text, queued_at timestamptz)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  return query
  with picked as (
    select q.kind, q.ref_id
    from search_embed_queue q
    where q.claimed_at is null or q.claimed_at < now() - interval '2 minutes'
    order by q.queued_at
    limit least(greatest(coalesce(p_limit, 64), 1), 100)
    for update skip locked
  ),
  claimed as (
    update search_embed_queue q
    set claimed_at = now()
    from picked p
    where q.kind = p.kind and q.ref_id = p.ref_id
    returning q.kind, q.ref_id, q.workspace_id, q.queued_at
  )
  select c.kind, c.ref_id, c.workspace_id,
    left(case c.kind
      when 'task' then (select coalesce(i.issue_key, '') || ' ' || coalesce(i.title, '') || '. ' || coalesce(i.description, '') || ' ' || coalesce(i.error_snippet, '') from issues i where i.id = c.ref_id)
      when 'comment' then (select 'On the task ' || coalesce(i.title, '') || ': ' || coalesce(cm.body, '') from issue_comments cm join issues i on i.id = cm.issue_id where cm.id = c.ref_id)
      when 'message' then (select m.message from chat_messages m where m.id = c.ref_id)
      when 'report' then (select 'Finished: ' || coalesce(e.done_summary, '') || ' Next: ' || coalesce(e.next_summary, '') || ' In the way: ' || coalesce(e.blockers, '') from eod_reports e where e.id = c.ref_id)
      when 'doc' then (select coalesce(d.document_name, '') || ': ' || coalesce(ch.content_text, '') from ai_document_chunks ch join ai_documents d on d.id = ch.document_id where ch.id = c.ref_id)
    end, 2000),
    c.queued_at
  from claimed c;

  -- Sources that no longer exist (or have no text) leave the list.
  delete from search_embed_queue q
  where q.claimed_at is not null and q.claimed_at > now() - interval '5 seconds'
    and case q.kind
      when 'task' then not exists (select 1 from issues where id = q.ref_id)
      when 'comment' then not exists (select 1 from issue_comments where id = q.ref_id)
      when 'message' then not exists (select 1 from chat_messages where id = q.ref_id)
      when 'report' then not exists (select 1 from eod_reports where id = q.ref_id)
      when 'doc' then not exists (select 1 from ai_document_chunks where id = q.ref_id)
      else true
    end;
end;
$$;

-- p_rows: [{ "kind", "ref_id", "workspace_id", "queued_at", "embedding": [768 numbers] }]
-- A row changed again after it was taken stays in the list for the next batch.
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
  select r->>'kind', (r->>'ref_id')::uuid, (r->>'workspace_id')::uuid, (r->>'embedding')::extensions.vector(768), now()
  from jsonb_array_elements(p_rows) r
  on conflict (kind, ref_id) do update set embedding = excluded.embedding, updated_at = now();
  get diagnostics saved = row_count;

  delete from search_embed_queue q
  using jsonb_array_elements(p_rows) r
  where q.kind = r->>'kind' and q.ref_id = (r->>'ref_id')::uuid and q.queued_at <= (r->>'queued_at')::timestamptz;
  return saved;
end;
$$;

revoke all on function public.search_embed_take(int) from public, anon, authenticated;
revoke all on function public.search_embed_save(jsonb) from public, anon, authenticated;
grant execute on function public.search_embed_take(int) to service_role;
grant execute on function public.search_embed_save(jsonb) to service_role;

-- 4. Search by meaning (runs as the person searching) ------------------------
-- p_embedding: the query's vector as text "[0.1, 0.2, …]".
create or replace function public.search_workspace_meaning(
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
  p_max_distance real default 0.45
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
  qv extensions.vector(768);
  per_kind int := least(greatest(coalesce(p_per_kind, 5), 1), 20);
begin
  if auth.uid() is null or not is_workspace_member(p_workspace_id) or p_embedding is null then
    return;
  end if;
  qv := p_embedding::extensions.vector(768);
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
    select * from near where dist <= coalesce(p_max_distance, 0.45)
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

-- 5. Everything already written waits for its first vector -------------------
insert into public.search_embed_queue (kind, ref_id, workspace_id)
select 'task', id, workspace_id from public.issues
union all select 'comment', id, workspace_id from public.issue_comments
union all select 'message', id, workspace_id from public.chat_messages
union all select 'report', id, workspace_id from public.eod_reports
union all select 'doc', id, workspace_id::uuid from public.ai_document_chunks
on conflict do nothing;

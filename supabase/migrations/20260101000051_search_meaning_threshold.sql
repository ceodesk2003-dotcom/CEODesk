-- Meaning search: a stricter "close enough" for gte-small.
-- Measured on this project's data (short English queries against tasks,
-- messages, reports and doc passages): right answers were 0.166-0.184 away,
-- unrelated items 0.19 and more. So a result must be 0.186 or closer, and
-- within 0.015 of the best match.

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
  p_max_distance real default 0.186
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
    select * from near where dist <= coalesce(p_max_distance, 0.186)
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
  -- Not much further than the best match this person can see: gte-small puts
  -- most English text near each other, so a strong match should not bring
  -- weaker neighbours with it.
  ranked as (
    select f.*, row_number() over (partition by f.kind order by f.dist) as rn,
      min(f.dist) over () as best
    from found f
  )
  select r.kind, r.id, r.title, r.snippet, r.issue_id, r.department_id, r.project_id, r.user_id, r.status, r.ref_at,
    (1 - r.dist)::real
  from ranked r
  where r.rn <= per_kind and r.dist <= r.best + 0.015
  order by r.dist;
end;
$$;
revoke all on function public.search_workspace_meaning(uuid, text, text[], text[], text, uuid, uuid, uuid, date, int, real) from public, anon;
grant execute on function public.search_workspace_meaning(uuid, text, text[], text[], text, uuid, uuid, uuid, date, int, real) to authenticated;

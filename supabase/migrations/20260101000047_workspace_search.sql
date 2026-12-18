-- Workspace search (step 2 of search): words inside tasks, comments, messages,
-- daily reports and docs, ranked by how close each result is to the person.
--
-- * Runs as the person searching (security invoker), so the existing RLS rules
--   decide what they can find. Nothing new is exposed.
-- * Expression indexes, not stored columns: rows sent to the app (select *,
--   realtime) stay the same size.
-- * search_misses keeps the words of searches that found nothing, without who
--   searched, so admins can see what information is missing.

-- 1. Text indexes ------------------------------------------------------------
create index if not exists issues_search_idx on public.issues using gin (
  to_tsvector('english'::regconfig,
    coalesce(issue_key, '') || ' ' || coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || coalesce(error_snippet, ''))
);
create index if not exists issue_comments_search_idx on public.issue_comments using gin (
  to_tsvector('english'::regconfig, coalesce(body, ''))
);
create index if not exists chat_messages_search_idx on public.chat_messages using gin (
  to_tsvector('english'::regconfig, coalesce(message, ''))
);
create index if not exists eod_reports_search_idx on public.eod_reports using gin (
  to_tsvector('english'::regconfig,
    coalesce(done_summary, '') || ' ' || coalesce(next_summary, '') || ' ' || coalesce(blockers, ''))
);
create index if not exists ai_document_chunks_search_idx on public.ai_document_chunks using gin (
  to_tsvector('english'::regconfig, coalesce(content_text, ''))
);

-- 2. Search ------------------------------------------------------------------
-- p_query: what was typed (filter words already taken out by the app).
--   Plain words match as prefixes while typing ("logi" finds "login").
--   With quotes, a minus or "or", Google-style rules apply ("exact phrase", -word).
-- Filters (all optional): kinds, task status, task type, assignee, team,
-- project, and a start date.
create or replace function public.search_workspace(
  p_workspace_id uuid,
  p_query text,
  p_kinds text[] default null,
  p_status text[] default null,
  p_issue_type text default null,
  p_assignee uuid default null,
  p_department uuid default null,
  p_project uuid default null,
  p_since date default null,
  p_per_kind int default 6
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
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  q text := left(coalesce(btrim(p_query), ''), 200);
  tq tsquery;
  words text[];
  me uuid := auth.uid();
  my_teams uuid[] := coalesce((select my_department_ids()), '{}');
  my_projects uuid[] := coalesce((select my_project_ids()), '{}');
  hl text := 'StartSel=' || chr(57344) || ', StopSel=' || chr(57345)
    || ', MaxWords=22, MinWords=8, ShortWord=2, MaxFragments=1, FragmentDelimiter=" … "';
  per_kind int := least(greatest(coalesce(p_per_kind, 6), 1), 20);
begin
  if me is null or not is_workspace_member(p_workspace_id) then
    return;
  end if;

  if q <> '' then
    if q ~ '"' or q ~* '(^|\s)-\S' or q ~* '\sor\s' then
      tq := websearch_to_tsquery('english'::regconfig, q);
    else
      select array_agg(w) into words
      from regexp_split_to_table(lower(q), '[^[:alnum:]]+') as w
      where w <> '';
      if words is not null then
        tq := to_tsquery('english'::regconfig,
          array_to_string(array(select quote_literal(w) || ':*' from unnest(words) as w), ' & '));
      end if;
    end if;
    if tq is not null and numnode(tq) = 0 then
      tq := null;
    end if;
  end if;

  -- Only filters ("blocked tasks in engineering"): tasks that fit, newest first.
  if tq is null then
    if p_status is null and p_issue_type is null and p_assignee is null
       and p_department is null and p_project is null and p_since is null then
      return;
    end if;
    if p_kinds is not null and not ('task' = any (p_kinds)) then
      return;
    end if;
    return query
      select 'task'::text, i.id, i.title, null::text, i.id, i.department_id, i.project_id, i.assignee_id,
             i.status, i.updated_at, 1::real
      from issues i
      where i.workspace_id = p_workspace_id
        and (p_status is null or i.status = any (p_status))
        and (p_issue_type is null or i.issue_type = p_issue_type)
        and (p_assignee is null or i.assignee_id = p_assignee)
        and (p_department is null or i.department_id = p_department)
        and (p_project is null or i.project_id = p_project)
        and (p_since is null or i.updated_at >= p_since)
      order by i.updated_at desc
      limit per_kind * 3;
    return;
  end if;

  return query
  with
  tasks as (
    select i.id, i.title, i.description, i.department_id, i.project_id, i.assignee_id, i.status, i.updated_at,
      ts_rank_cd(to_tsvector('english'::regconfig,
        coalesce(i.issue_key, '') || ' ' || coalesce(i.title, '') || ' ' || coalesce(i.description, '') || ' ' || coalesce(i.error_snippet, '')), tq, 32) as r
    from issues i
    where (p_kinds is null or 'task' = any (p_kinds))
      and i.workspace_id = p_workspace_id
      and to_tsvector('english'::regconfig,
        coalesce(i.issue_key, '') || ' ' || coalesce(i.title, '') || ' ' || coalesce(i.description, '') || ' ' || coalesce(i.error_snippet, '')) @@ tq
      and (p_status is null or i.status = any (p_status))
      and (p_issue_type is null or i.issue_type = p_issue_type)
      and (p_assignee is null or i.assignee_id = p_assignee)
      and (p_department is null or i.department_id = p_department)
      and (p_project is null or i.project_id = p_project)
      and (p_since is null or i.updated_at >= p_since)
  ),
  comments as (
    select c.id, c.body, c.issue_id, i.title, i.department_id, i.project_id, c.author_id, c.created_at,
      ts_rank_cd(to_tsvector('english'::regconfig, coalesce(c.body, '')), tq, 32) as r
    from issue_comments c
    join issues i on i.id = c.issue_id
    where (p_kinds is null or 'comment' = any (p_kinds))
      and c.workspace_id = p_workspace_id
      and to_tsvector('english'::regconfig, coalesce(c.body, '')) @@ tq
      and (p_department is null or i.department_id = p_department)
      and (p_project is null or i.project_id = p_project)
      and (p_assignee is null or c.author_id = p_assignee)
      and (p_since is null or c.created_at >= p_since)
  ),
  messages as (
    select m.id, m.message, m.sender_name, m.department_id, m.project_id, m.sender_id, m.created_at,
      ts_rank_cd(to_tsvector('english'::regconfig, coalesce(m.message, '')), tq, 32) as r
    from chat_messages m
    where (p_kinds is null or 'message' = any (p_kinds))
      and m.workspace_id = p_workspace_id
      and to_tsvector('english'::regconfig, coalesce(m.message, '')) @@ tq
      and (p_department is null or m.department_id = p_department)
      and (p_project is null or m.project_id = p_project)
      and (p_assignee is null or m.sender_id = p_assignee)
      and (p_since is null or m.created_at >= p_since)
  ),
  reports as (
    select e.id, coalesce(e.done_summary, '') || ' ' || coalesce(e.next_summary, '') || ' ' || coalesce(e.blockers, '') as body,
      e.department_id, e.user_id, e.mood, e.report_date,
      ts_rank_cd(to_tsvector('english'::regconfig,
        coalesce(e.done_summary, '') || ' ' || coalesce(e.next_summary, '') || ' ' || coalesce(e.blockers, '')), tq, 32) as r
    from eod_reports e
    where (p_kinds is null or 'report' = any (p_kinds))
      and e.workspace_id = p_workspace_id
      and to_tsvector('english'::regconfig,
        coalesce(e.done_summary, '') || ' ' || coalesce(e.next_summary, '') || ' ' || coalesce(e.blockers, '')) @@ tq
      and (p_department is null or e.department_id = p_department)
      and (p_assignee is null or e.user_id = p_assignee)
      and (p_since is null or e.report_date >= p_since)
  ),
  -- Docs: the best matching passage of each document, or a match on its name.
  doc_chunks as (
    select distinct on (ch.document_id)
      ch.document_id as id, d.document_name, ch.content_text, d.department_id, d.project_id, d.owner_id, d.updated_at,
      ts_rank_cd(to_tsvector('english'::regconfig, coalesce(ch.content_text, '')), tq, 32) as r
    from ai_document_chunks ch
    join ai_documents d on d.id = ch.document_id
    where (p_kinds is null or 'doc' = any (p_kinds))
      and ch.workspace_id = p_workspace_id::text
      and to_tsvector('english'::regconfig, coalesce(ch.content_text, '')) @@ tq
      and (p_department is null or d.department_id = p_department)
      and (p_project is null or d.project_id = p_project)
    order by ch.document_id, r desc
  ),
  doc_names as (
    select d.id, d.document_name, d.department_id, d.project_id, d.owner_id, d.updated_at, 1.0::real as r
    from ai_documents d
    where (p_kinds is null or 'doc' = any (p_kinds))
      and d.workspace_id = p_workspace_id::text
      and to_tsvector('simple'::regconfig, coalesce(d.document_name, '')) @@ tq
      and (p_department is null or d.department_id = p_department)
      and (p_project is null or d.project_id = p_project)
  ),
  link_names as (
    select l.id, l.name, l.department_id, l.project_id, l.user_id, l.created_at
    from google_drive_links l
    where (p_kinds is null or 'doc' = any (p_kinds))
      and l.workspace_id = p_workspace_id::text
      and to_tsvector('simple'::regconfig, regexp_replace(coalesce(l.name, ''), '[^[:alnum:]]+', ' ', 'g')) @@ tq
      and (p_department is null or l.department_id = p_department)
      and (p_project is null or l.project_id = p_project)
  ),
  found as (
    select 'task'::text as kind, x.id, x.title, coalesce(x.title, '') || ' ' || coalesce(x.description, '') as body,
      x.id as issue_id, x.department_id, x.project_id, x.assignee_id as user_id, x.status, x.updated_at as ref_at,
      x.r * 1.3 as r, (x.assignee_id = me) as mine
    from tasks x
    union all
    select 'comment', x.id, x.title, x.body, x.issue_id, x.department_id, x.project_id, x.author_id, null, x.created_at, x.r, (x.author_id = me)
    from comments x
    union all
    select 'message', x.id, x.sender_name, x.message, null, x.department_id, x.project_id, x.sender_id, null, x.created_at, x.r, (x.sender_id = me)
    from messages x
    union all
    select 'report', x.id, null, x.body, null, x.department_id, null, x.user_id, x.mood, x.report_date::timestamptz, x.r, (x.user_id = me)
    from reports x
    union all
    select 'doc', coalesce(c.id, n.id), coalesce(c.document_name, n.document_name), coalesce(c.content_text, n.document_name), null,
      coalesce(c.department_id, n.department_id), coalesce(c.project_id, n.project_id), coalesce(c.owner_id, n.owner_id), null,
      coalesce(c.updated_at, n.updated_at), coalesce(c.r, 0) + coalesce(n.r, 0), false
    from doc_chunks c
    full join doc_names n on n.id = c.id
    union all
    select 'doc', x.id, x.name, x.name, null, x.department_id, x.project_id, x.user_id, null, x.created_at, 1.0, false
    from link_names x
  ),
  -- Closer to the person ranks higher: their own work, their teams, their
  -- projects, recent and still-open work.
  scored as (
    select f.*,
      (f.r
        * (1
          + case when f.mine then 0.6 else 0 end
          + case when f.department_id = any (my_teams) then 0.4 else 0 end
          + case when f.project_id = any (my_projects) then 0.4 else 0 end
          + case when f.kind = 'task' and f.status in ('done', 'canceled') then -0.3
                 when f.kind = 'task' then 0.3 else 0 end)
        * (1 + 1.0 / (1 + greatest(extract(epoch from (now() - f.ref_at)) / 86400, 0) / 14))
      )::real as s
    from found f
  ),
  ranked as (
    select s2.*, row_number() over (partition by s2.kind order by s2.s desc, s2.ref_at desc) as n
    from scored s2
  )
  select x.kind, x.id, x.title,
    ts_headline('english'::regconfig, left(x.body, 4000), tq, hl),
    x.issue_id, x.department_id, x.project_id, x.user_id, x.status, x.ref_at, x.s
  from ranked x
  where x.n <= per_kind
  order by x.s desc;
end;
$$;

revoke all on function public.search_workspace(uuid, text, text[], text[], text, uuid, uuid, uuid, date, int) from public, anon;
grant execute on function public.search_workspace(uuid, text, text[], text[], text, uuid, uuid, uuid, date, int) to authenticated;

-- 3. Searches that found nothing -------------------------------------------
create table if not exists public.search_misses (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  query text not null check (char_length(query) between 2 and 200),
  created_at timestamptz not null default now()
);
create index if not exists search_misses_workspace_idx on public.search_misses (workspace_id, created_at desc);
alter table public.search_misses enable row level security;

create policy "Members record searches that found nothing"
  on public.search_misses for insert to authenticated
  with check (is_workspace_member(workspace_id));

create policy "Admins read searches that found nothing"
  on public.search_misses for select to authenticated
  using (is_workspace_manager(workspace_id));

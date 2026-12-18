-- "Mentioned in" on a task: the messages, other tasks' comments and daily
-- reports that mention it by its key (#CEO-101).
--
-- Mentions are plain text, so this reads the text itself. It runs as the
-- person asking (security invoker): they only get what they may already see.
-- #CEO-1 never matches #CEO-101: the key must end at a non-letter, non-digit.

create extension if not exists pg_trgm with schema extensions;

-- "Contains #KEY" lookups stay fast as messages, comments and reports grow.
create index if not exists chat_messages_message_trgm_idx
  on public.chat_messages using gin (message extensions.gin_trgm_ops);
create index if not exists issue_comments_body_trgm_idx
  on public.issue_comments using gin (body extensions.gin_trgm_ops);
create index if not exists eod_reports_text_trgm_idx
  on public.eod_reports using gin (
    (coalesce(done_summary, '') || ' ' || coalesce(next_summary, '') || ' ' || coalesce(blockers, '')) extensions.gin_trgm_ops
  );

create or replace function public.issue_mentions(p_issue_id uuid, p_per_kind int default 20)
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
  ref_at timestamptz
)
language plpgsql
stable
security invoker
set search_path = public, extensions, pg_temp
as $$
#variable_conflict use_column
declare
  v_key text;
  v_ws uuid;
  v_like text;
  v_rx text;
  per_kind int := least(greatest(coalesce(p_per_kind, 20), 1), 50);
begin
  -- The task itself must be visible to the person asking.
  select i.issue_key, i.workspace_id into v_key, v_ws from issues i where i.id = p_issue_id;
  if v_key is null or v_key = '' then
    return;
  end if;
  v_like := '%#' || replace(replace(replace(v_key, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  v_rx := '#' || regexp_replace(v_key, '([^A-Za-z0-9])', '\\\1', 'g') || '([^A-Za-z0-9]|$)';

  return query
  (
    select 'message'::text, m.id, m.sender_name,
      substr(m.message, greatest(1, strpos(lower(m.message), lower('#' || v_key)) - 80), 220),
      null::uuid, m.department_id, m.project_id, m.sender_id, null::text, m.created_at
    from chat_messages m
    where m.workspace_id = v_ws and m.message ilike v_like and m.message ~* v_rx
    order by m.created_at desc
    limit per_kind
  )
  union all
  (
    select 'comment'::text, c.id, i.title,
      substr(c.body, greatest(1, strpos(lower(c.body), lower('#' || v_key)) - 80), 220),
      c.issue_id, i.department_id, i.project_id, c.author_id, i.status, c.created_at
    from issue_comments c
    join issues i on i.id = c.issue_id
    where c.workspace_id = v_ws and c.issue_id <> p_issue_id and c.body ilike v_like and c.body ~* v_rx
    order by c.created_at desc
    limit per_kind
  )
  union all
  (
    select 'report'::text, e.id, null::text,
      substr(t.body, greatest(1, strpos(lower(t.body), lower('#' || v_key)) - 80), 220),
      null::uuid, e.department_id, null::uuid, e.user_id, e.mood, e.report_date::timestamptz
    from eod_reports e
    cross join lateral (
      select coalesce(e.done_summary, '') || ' ' || coalesce(e.next_summary, '') || ' ' || coalesce(e.blockers, '') as body
    ) t
    where e.workspace_id = v_ws
      and (coalesce(e.done_summary, '') || ' ' || coalesce(e.next_summary, '') || ' ' || coalesce(e.blockers, '')) ilike v_like
      and t.body ~* v_rx
    order by e.report_date desc, e.created_at desc
    limit per_kind
  );
end;
$$;
revoke all on function public.issue_mentions(uuid, int) from public, anon;
grant execute on function public.issue_mentions(uuid, int) to authenticated;

-- ==============================================================================
-- CEODesk - Data the Home screen needs
-- ==============================================================================
-- 1. issues.completed_at: when a task was actually finished. Set by the database
--    when status becomes 'done', cleared when it leaves 'done'. Also keeps
--    issues.updated_at current on every change.
-- 2. issue_status_events: every status change (from, to, who, when), for the
--    weekly history and "blocked since".
-- 3. Indexes for "finished yesterday" and EOD reports by date.
-- 4. eod_reports in the realtime publication, so reports appear live.
--
-- Safe to re-run. Apply after 20260101000022.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Completion time
-- ------------------------------------------------------------------------------
alter table public.issues
  add column if not exists completed_at timestamptz;

-- Existing finished tasks: the best guess we have is their last update.
update public.issues
set completed_at = updated_at
where status = 'done' and completed_at is null;

create or replace function public.set_issue_timestamps()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();

  if new.status = 'done' and (tg_op = 'INSERT' or old.status is distinct from 'done') then
    new.completed_at := now();
  elsif new.status <> 'done' then
    new.completed_at := null;
  elsif tg_op = 'UPDATE' then
    -- Still done: keep the original completion time whatever the client sent.
    new.completed_at := old.completed_at;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_set_issue_timestamps on public.issues;
create trigger trg_set_issue_timestamps
  before insert or update on public.issues
  for each row execute function public.set_issue_timestamps();

create index if not exists idx_issues_completed
  on public.issues(workspace_id, completed_at)
  where completed_at is not null;

-- ------------------------------------------------------------------------------
-- 2. Status history
-- ------------------------------------------------------------------------------
create table if not exists public.issue_status_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  issue_id uuid not null references public.issues(id) on delete cascade,
  from_status text,
  to_status text not null,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_issue_status_events_ws_time
  on public.issue_status_events(workspace_id, created_at desc);
create index if not exists idx_issue_status_events_issue
  on public.issue_status_events(issue_id, created_at desc);

alter table public.issue_status_events enable row level security;

-- Same visibility as issues. Rows are written only by the trigger below.
drop policy if exists "Workspace members can view issue status events" on public.issue_status_events;
create policy "Workspace members can view issue status events"
  on public.issue_status_events for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create or replace function public.record_issue_status_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.issue_status_events (workspace_id, issue_id, from_status, to_status, actor_id)
    values (new.workspace_id, new.id, null, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.issue_status_events (workspace_id, issue_id, from_status, to_status, actor_id)
    values (new.workspace_id, new.id, old.status, new.status, auth.uid());
  end if;
  return null;
end;
$$;

revoke all on function public.record_issue_status_event() from public, anon;

drop trigger if exists trg_record_issue_status_event on public.issues;
create trigger trg_record_issue_status_event
  after insert or update of status on public.issues
  for each row execute function public.record_issue_status_event();

-- ------------------------------------------------------------------------------
-- 3. EOD reports by date
-- ------------------------------------------------------------------------------
create index if not exists idx_eod_reports_ws_date
  on public.eod_reports(workspace_id, report_date desc);

-- ------------------------------------------------------------------------------
-- 4. Live EOD reports
-- ------------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'eod_reports'
  ) then
    alter publication supabase_realtime add table public.eod_reports;
  end if;
end;
$$;

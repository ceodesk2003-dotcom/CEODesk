-- ==============================================================================
-- CEODesk - End-of-Day (EOD) Reports
-- ==============================================================================

create table if not exists public.eod_reports (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  report_date date not null default current_date,
  done_summary text not null,
  next_summary text not null default '',
  blockers text not null default '',
  mood text not null default 'on_track' check (mood in ('on_track', 'at_risk', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id, report_date)
);

alter table public.eod_reports enable row level security;

drop policy if exists "Workspace members can view eod_reports" on public.eod_reports;
create policy "Workspace members can view eod_reports"
  on public.eod_reports for select
  using (is_workspace_member(workspace_id));

drop policy if exists "Users can insert own eod_reports" on public.eod_reports;
create policy "Users can insert own eod_reports"
  on public.eod_reports for insert
  with check ((select auth.uid()) = user_id and is_workspace_member(workspace_id));

drop policy if exists "Users can update own eod_reports" on public.eod_reports;
create policy "Users can update own eod_reports"
  on public.eod_reports for update
  using ((select auth.uid()) = user_id and is_workspace_member(workspace_id))
  with check ((select auth.uid()) = user_id and is_workspace_member(workspace_id));

drop policy if exists "Users can delete own eod_reports" on public.eod_reports;
create policy "Users can delete own eod_reports"
  on public.eod_reports for delete
  using ((select auth.uid()) = user_id);

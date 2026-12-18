-- Navigation redesign, phase 1: data (2026-12-17).
--
-- 1. Company channel: a chat message with no team and no project belongs to
--    the whole workspace. Every member can read it and post in it.
-- 2. eod_report_projects: the projects a person ticks in their daily report.
--    A project's Reports tab shows the reports ticked for it.
-- 3. channel_reads: when a person last read a channel, for unread counts.

-- 1. Company channel --------------------------------------------------------

drop policy if exists "Members see their channels" on public.chat_messages;
create policy "Members see their channels"
  on public.chat_messages for select to authenticated
  using (
    is_workspace_manager(workspace_id)
    or (department_id = any ((select my_department_ids())::uuid[]))
    or (project_id = any ((select my_project_ids())::uuid[]))
    -- The company channel: every member of the workspace.
    or (department_id is null and project_id is null and is_workspace_member(workspace_id))
  );

drop policy if exists "Members post as themselves in their channels" on public.chat_messages;
create policy "Members post as themselves in their channels"
  on public.chat_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and is_workspace_member(workspace_id)
    and (
      is_workspace_manager(workspace_id)
      or case
        when project_id is not null then project_id = any ((select my_project_ids())::uuid[])
        when department_id is not null then department_id = any ((select my_department_ids())::uuid[])
        -- The company channel: every member may post.
        else true
      end
    )
  );

-- 2. Projects ticked in a daily report ---------------------------------------

create table if not exists public.eod_report_projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  report_id uuid not null references public.eod_reports(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint uq_eod_report_project unique (report_id, project_id)
);
create index if not exists idx_eod_report_projects_project on public.eod_report_projects(project_id);
create index if not exists idx_eod_report_projects_workspace on public.eod_report_projects(workspace_id);

alter table public.eod_report_projects enable row level security;

-- Readable by the same people as the reports themselves (every member).
create policy "Members see report projects"
  on public.eod_report_projects for select to authenticated
  using (is_workspace_member(workspace_id));

-- Only the report's author ticks a project, and only a project of the same
-- workspace that they are on (managers: any project).
create policy "Authors tick their projects"
  on public.eod_report_projects for insert to authenticated
  with check (
    exists (
      select 1 from public.eod_reports r
      where r.id = report_id and r.workspace_id = eod_report_projects.workspace_id
        and r.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.workspace_id = eod_report_projects.workspace_id
    )
    and (
      project_id = any ((select my_project_ids())::uuid[])
      or is_workspace_manager(workspace_id)
    )
  );

create policy "Authors untick their projects"
  on public.eod_report_projects for delete to authenticated
  using (
    exists (
      select 1 from public.eod_reports r
      where r.id = report_id and r.user_id = (select auth.uid())
    )
  );

-- 3. When each person last read each channel ---------------------------------

create table if not exists public.channel_reads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  -- 'company', 'team:<team id>' or 'project:<project id>'
  channel text not null,
  last_read_at timestamptz not null default now(),
  constraint uq_channel_read unique (user_id, workspace_id, channel),
  constraint channel_reads_channel_format check (
    channel = 'company'
    or channel ~ '^(team|project):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  )
);

alter table public.channel_reads enable row level security;

create policy "People read their own read marks"
  on public.channel_reads for select to authenticated
  using (user_id = (select auth.uid()));
create policy "People add their own read marks"
  on public.channel_reads for insert to authenticated
  with check (user_id = (select auth.uid()) and is_workspace_member(workspace_id));
create policy "People move their own read marks"
  on public.channel_reads for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and is_workspace_member(workspace_id));

-- Live updates: a project's Reports tab follows new ticks.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'eod_report_projects'
  ) then
    alter publication supabase_realtime add table public.eod_report_projects;
  end if;
end $$;

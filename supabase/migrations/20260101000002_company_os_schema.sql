-- ==============================================================================
-- CEODesk Company OS - Projects, Unified Issues, Issue Discussions, Project Channels
-- ==============================================================================

-- 1. Projects Table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  name text not null,
  description text default '',
  status text not null default 'active' check (status in ('active', 'paused', 'completed')),
  lead_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Unified Issues Table (Features, Bugs/Errors, Todos)
create table if not exists public.issues (
  id uuid primary key default gen_random_uuid(),
  issue_key text not null,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  description text default '',
  issue_type text not null default 'feature' check (issue_type in ('feature', 'bug', 'todo')),
  status text not null default 'todo' check (status in ('backlog', 'todo', 'in_progress', 'blocked', 'in_review', 'done', 'canceled')),
  priority text not null default 'medium' check (priority in ('urgent', 'high', 'medium', 'low', 'none')),
  severity text check (severity in ('critical', 'high', 'medium', 'low')),
  error_snippet text default '',
  assignee_id uuid references public.profiles(id) on delete set null,
  reporter_id uuid references public.profiles(id) on delete set null,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Issue Comments Table (Discussions directly inside each Issue / Error)
create table if not exists public.issue_comments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  issue_id uuid not null references public.issues(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  author_title text default 'Member',
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Extend chat_messages to support standalone Project-level Channels
alter table public.chat_messages
  alter column department_id drop not null;

alter table public.chat_messages
  add column if not exists project_id uuid references public.projects(id) on delete cascade;

-- 5. Indexes
create index if not exists idx_projects_ws on public.projects(workspace_id);
create index if not exists idx_projects_dept on public.projects(department_id);
create index if not exists idx_issues_ws on public.issues(workspace_id);
create index if not exists idx_issues_project on public.issues(project_id);
create index if not exists idx_issues_dept on public.issues(department_id);
create index if not exists idx_issues_assignee on public.issues(assignee_id);
create index if not exists idx_issues_type_status on public.issues(workspace_id, issue_type, status);
create index if not exists idx_issue_comments_issue on public.issue_comments(issue_id, created_at asc);
create index if not exists idx_chat_messages_project_date on public.chat_messages(project_id, date_key, created_at asc);

-- 6. Row Level Security
alter table public.projects enable row level security;
alter table public.issues enable row level security;
alter table public.issue_comments enable row level security;

-- Projects Policies
create policy "Workspace members can view projects"
  on public.projects for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "Workspace members can create projects"
  on public.projects for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

create policy "Workspace members can update projects"
  on public.projects for update
  to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create policy "Creator or CEO can delete projects"
  on public.projects for delete
  to authenticated
  using (
    (select auth.uid()) = created_by
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

-- Issues Policies
create policy "Workspace members can view issues"
  on public.issues for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "Workspace members can create issues"
  on public.issues for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

create policy "Workspace members can update issues"
  on public.issues for update
  to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create policy "Reporter, Assignee, or CEO can delete issues"
  on public.issues for delete
  to authenticated
  using (
    (select auth.uid()) = reporter_id
    or (select auth.uid()) = assignee_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

-- Issue Comments Policies
create policy "Workspace members can view issue comments"
  on public.issue_comments for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "Workspace members can post issue comments"
  on public.issue_comments for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

create policy "Author or CEO can delete issue comments"
  on public.issue_comments for delete
  to authenticated
  using (
    (select auth.uid()) = author_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

-- 7. Realtime
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'projects') then
    alter publication supabase_realtime add table public.projects;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'issues') then
    alter publication supabase_realtime add table public.issues;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'issue_comments') then
    alter publication supabase_realtime add table public.issue_comments;
  end if;
end $$;

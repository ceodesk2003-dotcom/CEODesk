-- Read scope enforced by the database, matching the app's rule.
--
-- Managers (master admin, CEO, admin) see the whole workspace.
-- Everyone else sees:
--   projects        in one of their teams, or that they are a member of
--   project members of those projects, plus their own memberships
--   tasks           in their teams or visible projects, or assigned to / created by them
--   task comments   and status history of the tasks they can see
--   channel messages in their teams' and visible projects' channels
--
-- Service-role callers (edge functions, GodsEye server retrieval) bypass RLS
-- and are unaffected.

-- Teams the signed-in user belongs to (department ids are globally unique).
create or replace function public.my_department_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(distinct d), '{}')
  from (
    select dm.department_id as d
    from public.department_members dm
    where dm.user_id = (select auth.uid())
    union
    select wm.department_id
    from public.workspace_members wm
    where wm.user_id = (select auth.uid())
      and wm.department_id is not null
  ) s;
$$;

-- Projects the signed-in user can see without being a manager.
create or replace function public.my_project_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(distinct p), '{}')
  from (
    select pr.id as p
    from public.projects pr
    where pr.department_id = any (public.my_department_ids())
    union
    select pm.project_id
    from public.project_members pm
    where pm.user_id = (select auth.uid())
  ) s;
$$;

revoke all on function public.my_department_ids() from public, anon;
revoke all on function public.my_project_ids() from public, anon;
grant execute on function public.my_department_ids() to authenticated;
grant execute on function public.my_project_ids() to authenticated;

-- projects
drop policy if exists "Workspace members can view projects" on public.projects;
create policy "Members see their teams' and their own projects"
  on public.projects for select to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or id = any ((select public.my_project_ids())::uuid[])
  );

-- project_members
drop policy if exists "Workspace members can view project memberships" on public.project_members;
create policy "Members see memberships of visible projects"
  on public.project_members for select to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or user_id = (select auth.uid())
    or project_id = any ((select public.my_project_ids())::uuid[])
  );

-- issues (tasks and errors)
drop policy if exists "Workspace members can view issues" on public.issues;
create policy "Members see tasks in their scope"
  on public.issues for select to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or department_id = any ((select public.my_department_ids())::uuid[])
    or project_id = any ((select public.my_project_ids())::uuid[])
    or assignee_id = (select auth.uid())
    or reporter_id = (select auth.uid())
  );

-- issue_comments: follow the parent task (subquery runs under issues' RLS)
drop policy if exists "Workspace members can view issue comments" on public.issue_comments;
create policy "Members see comments on visible tasks"
  on public.issue_comments for select to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or exists (select 1 from public.issues i where i.id = issue_comments.issue_id)
  );

-- issue_status_events: follow the parent task
drop policy if exists "Workspace members can view issue status events" on public.issue_status_events;
create policy "Members see history of visible tasks"
  on public.issue_status_events for select to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or exists (select 1 from public.issues i where i.id = issue_status_events.issue_id)
  );

-- chat_messages: team channels and visible project channels
drop policy if exists "Workspace members can view chat messages" on public.chat_messages;
create policy "Members see their channels"
  on public.chat_messages for select to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or department_id = any ((select public.my_department_ids())::uuid[])
    or project_id = any ((select public.my_project_ids())::uuid[])
  );

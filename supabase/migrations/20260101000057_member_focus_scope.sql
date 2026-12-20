-- Members see their own work and the projects they are on (decided 2026-12-20).
--
-- Before: being in a team opened every project of that team (its tasks, chat,
-- docs) and every teammate's tasks and daily reports.
-- After:
--   member   -> own tasks (owner or creator), own reports, and the projects
--               they are on or lead (with those projects' tasks, chat, docs,
--               and the reports that tick them)
--   team lead -> all of the above, plus everything in the teams they lead
--   manager  -> everything (unchanged)
-- Team chat and docs shared with a whole team stay open to the whole team.

-- Teams whose whole work you follow: the ones you lead.
create or replace function public.my_led_department_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(distinct dm.department_id), '{}')
  from public.department_members dm
  join public.departments d on d.id = dm.department_id and d.workspace_id = dm.workspace_id
  where dm.user_id = (select auth.uid()) and dm.is_lead;
$$;
revoke all on function public.my_led_department_ids() from public, anon;
grant execute on function public.my_led_department_ids() to authenticated;

-- Projects you are on, lead, or that belong to a team you lead.
-- (No longer: every project of every team you are in.)
create or replace function public.my_project_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(distinct p), '{}') from (
    select pm.project_id as p
    from public.project_members pm
    join public.projects pr on pr.id = pm.project_id and pr.workspace_id = pm.workspace_id
    where pm.user_id = (select auth.uid())
    union
    select pr.id from public.projects pr where pr.lead_id = (select auth.uid())
    union
    select pr.id from public.projects pr where pr.department_id = any (public.my_led_department_ids())
  ) s;
$$;

-- Tasks: a team's tasks are open to the team's leads, not to every member.
alter policy "Members see tasks in their scope" on public.issues
  using (
    is_workspace_manager(workspace_id)
    or department_id = any ((select public.my_led_department_ids())::uuid[])
    or project_id = any ((select public.my_project_ids())::uuid[])
    or assignee_id = (select auth.uid())
    or reporter_id = (select auth.uid())
  );

-- Daily reports: your own, your led teams', and those that tick your projects.
alter policy "Members read reports of their teams and projects" on public.eod_reports
  using (
    is_workspace_member(workspace_id) and (
      user_id = (select auth.uid())
      or is_workspace_manager(workspace_id)
      or department_id = any ((select public.my_led_department_ids())::uuid[])
      or exists (
        select 1 from public.department_members dm
        where dm.workspace_id = eod_reports.workspace_id
          and dm.user_id = eod_reports.user_id
          and dm.department_id = any ((select public.my_led_department_ids())::uuid[])
      )
      or eod_report_in_my_projects(id)
    )
  );
alter policy "Members read reports of their teams and projects" on public.eod_reports
  rename to "Members read own, led-team and project reports";

alter policy "Members see their teams' and their own projects" on public.projects
  rename to "Members see the projects they are on or lead";

-- Project-only docs and AI memory: the project's people and the owning team's
-- leads (was: anyone in the owning team).
alter policy "Users can view accessible AI documents" on public.ai_documents
  using (
    owner_id = (select auth.uid())
    or (visibility = 'company' and is_workspace_member((workspace_id)::uuid))
    or (visibility = 'team' and department_id is not null and exists (
      select 1 from public.department_members dm
      where dm.department_id = ai_documents.department_id and dm.user_id = (select auth.uid())))
    or (visibility = 'project' and project_id is not null and (
      exists (select 1 from public.project_members pm
        where pm.project_id = ai_documents.project_id and pm.user_id = (select auth.uid()))
      or exists (select 1 from public.projects p
        join public.department_members dm on dm.department_id = p.department_id
        where p.id = ai_documents.project_id and dm.user_id = (select auth.uid()) and dm.is_lead)))
  );

alter policy "Users can view accessible AI document chunks" on public.ai_document_chunks
  using (
    exists (
      select 1 from public.ai_documents d
      where d.id = ai_document_chunks.document_id and (
        d.owner_id = (select auth.uid())
        or (d.visibility = 'company' and is_workspace_member((d.workspace_id)::uuid))
        or (d.visibility = 'team' and d.department_id is not null and exists (
          select 1 from public.department_members dm
          where dm.department_id = d.department_id and dm.user_id = (select auth.uid())))
        or (d.visibility = 'project' and d.project_id is not null and (
          exists (select 1 from public.project_members pm
            where pm.project_id = d.project_id and pm.user_id = (select auth.uid()))
          or exists (select 1 from public.projects p
            join public.department_members dm on dm.department_id = p.department_id
            where p.id = d.project_id and dm.user_id = (select auth.uid()) and dm.is_lead)))
      )
    )
  );

alter policy "Users can view accessible AI memory chunks" on public.ai_memory_chunks
  using (
    (select auth.uid()) = any (sender_ids)
    or (visibility = 'company' and is_workspace_member(workspace_id))
    or (visibility = 'team' and department_id is not null and exists (
      select 1 from public.department_members dm
      where dm.department_id = ai_memory_chunks.department_id and dm.user_id = (select auth.uid())))
    or (visibility = 'project' and project_id is not null and (
      exists (select 1 from public.project_members pm
        where pm.project_id = ai_memory_chunks.project_id and pm.user_id = (select auth.uid()))
      or exists (select 1 from public.projects p
        join public.department_members dm on dm.department_id = p.department_id
        where p.id = ai_memory_chunks.project_id and dm.user_id = (select auth.uid()) and dm.is_lead)))
  );

alter policy "Workspace members can view Google Drive links" on public.google_drive_links
  using (
    user_id = (select auth.uid())
    or (visibility = 'company' and is_workspace_member((workspace_id)::uuid))
    or (visibility = 'team' and department_id is not null and exists (
      select 1 from public.department_members dm
      where dm.department_id = google_drive_links.department_id and dm.user_id = (select auth.uid())))
    or (visibility = 'project' and project_id is not null and (
      exists (select 1 from public.project_members pm
        where pm.project_id = google_drive_links.project_id and pm.user_id = (select auth.uid()))
      or exists (select 1 from public.projects p
        join public.department_members dm on dm.department_id = p.department_id
        where p.id = google_drive_links.project_id and dm.user_id = (select auth.uid()) and dm.is_lead)))
  );

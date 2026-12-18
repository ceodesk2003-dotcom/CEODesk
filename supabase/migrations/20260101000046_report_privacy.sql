-- Who can read a daily report (eod_reports).
--
-- Before: every member of the workspace could read every report; only the
-- screen hid them. Now the database decides. You can read a report when:
--   - you wrote it;
--   - you run the workspace (master admin, CEO, admin);
--   - it was filed under one of your teams;
--   - its author is in one of your teams;
--   - it was ticked for a project you can see (your teams' projects or yours).
--
-- The project check reads eod_report_projects through a SECURITY DEFINER
-- helper, because that table's own rule reads eod_reports: two row rules
-- reading each other directly would loop.

create or replace function public.eod_report_in_my_projects(p_report_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from eod_report_projects erp
    where erp.report_id = p_report_id
      and erp.project_id = any (public.my_project_ids())
  );
$$;

revoke execute on function public.eod_report_in_my_projects(uuid) from public, anon;
grant execute on function public.eod_report_in_my_projects(uuid) to authenticated;

drop policy if exists "Workspace members can view eod_reports" on public.eod_reports;
create policy "Members read reports of their teams and projects"
  on public.eod_reports
  for select
  to authenticated
  using (
    is_workspace_member(workspace_id)
    and (
      user_id = (select auth.uid())
      or is_workspace_manager(workspace_id)
      or department_id = any ((select my_department_ids())::uuid[])
      or exists (
        select 1
        from department_members dm
        where dm.workspace_id = eod_reports.workspace_id
          and dm.user_id = eod_reports.user_id
          and dm.department_id = any ((select my_department_ids())::uuid[])
      )
      or eod_report_in_my_projects(id)
    )
  );

-- The ticks themselves: the same people, so a tick never reveals a report
-- you can't read.
drop policy if exists "Members see report projects" on public.eod_report_projects;
create policy "Members see ticks on reports they can read"
  on public.eod_report_projects
  for select
  to authenticated
  using (
    is_workspace_member(workspace_id)
    and (
      is_workspace_manager(workspace_id)
      or project_id = any ((select my_project_ids())::uuid[])
      or exists (select 1 from eod_reports r where r.id = eod_report_projects.report_id)
    )
  );

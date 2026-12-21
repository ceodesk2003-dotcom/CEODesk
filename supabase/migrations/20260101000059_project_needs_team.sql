-- Every new project belongs to a team (decided 2026-12-20; docs/ontology.md, part 1).
-- A project with no team has no team lead to follow it. Before, the CEO and
-- admins could create one. Existing projects are not changed: only creating
-- is checked here.

alter policy "Managers or leads can create projects" on public.projects
  with check (
    department_id is not null
    and exists (
      select 1 from public.departments d
      where d.id = projects.department_id and d.workspace_id = projects.workspace_id
    )
    and (is_workspace_manager(workspace_id) or is_team_lead(department_id))
  );

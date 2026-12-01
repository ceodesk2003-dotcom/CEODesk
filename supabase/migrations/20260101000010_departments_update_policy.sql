-- ==============================================================================
-- CEODesk - Allow workspace members/admins to update (rename) departments/teams
-- ==============================================================================

drop policy if exists "Workspace admins or creators can update departments" on public.departments;
create policy "Workspace admins or creators can update departments"
  on public.departments for update
  using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));

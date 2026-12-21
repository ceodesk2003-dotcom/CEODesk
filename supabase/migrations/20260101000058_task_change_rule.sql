-- Who may change a task (decided 2026-12-20; docs/ontology.md, part 5).
--
-- Before: anyone who could see a task could change it (status, owner, dates...).
-- After: the CEO and admins, the task's owner, its creator, the lead of its
-- team and the lead of its project. Everyone else who sees it may comment.
-- The new values only need to stay inside the company: an owner may hand the
-- task to someone else, after which it is no longer theirs to change.

alter policy "Workspace members can update issues" on public.issues
  using (
    is_workspace_manager(workspace_id)
    or assignee_id = (select auth.uid())
    or reporter_id = (select auth.uid())
    or department_id = any ((select public.my_led_department_ids())::uuid[])
    or exists (
      select 1 from public.projects p
      where p.id = issues.project_id
        and p.workspace_id = issues.workspace_id
        and p.lead_id = (select auth.uid())
    )
  )
  with check (is_workspace_member(workspace_id));

alter policy "Workspace members can update issues" on public.issues
  rename to "Owner, creator, leads and managers change tasks";

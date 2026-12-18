-- A person assigned a task in a project becomes a member of that project
-- (2026-12-17). The screen asks the person who assigns first ("… will be added
-- to the project"); this trigger does the adding, so it works for everyone who
-- may assign a task, also members who can't otherwise add people to a project.
--
-- Only people who are already in the task's workspace are added. Nobody is
-- removed: taking a task away from someone keeps them on the project.

create or replace function public.add_assignee_to_project()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if new.project_id is null or new.assignee_id is null then
    return new;
  end if;

  if exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = new.workspace_id and wm.user_id = new.assignee_id
  ) then
    insert into public.project_members (workspace_id, project_id, user_id)
    values (new.workspace_id, new.project_id, new.assignee_id)
    on conflict (project_id, user_id) do nothing;
  end if;

  return new;
end $function$;

revoke all on function public.add_assignee_to_project() from public, anon, authenticated;

drop trigger if exists trg_add_assignee_to_project on public.issues;
create trigger trg_add_assignee_to_project
  after insert or update of assignee_id, project_id on public.issues
  for each row execute function public.add_assignee_to_project();

-- Retest 34 (B3): a team lead could not set a teammate's task to Blocked.
-- The task guard still had the old rule "only the person the task is assigned
-- to changes its status", so the database refused the change (403). Who may
-- change a task, status included, is decided by the update policy since
-- migration 58 (owner, creator, team lead, project lead, CEO and admins).
-- This keeps the guard's other checks and drops only the old status rule.

create or replace function public.guard_issue_update()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if new.workspace_id is distinct from old.workspace_id
     or new.reporter_id is distinct from old.reporter_id
     or new.issue_key is distinct from old.issue_key
     or new.created_at is distinct from old.created_at then
    raise exception 'A task''s workspace, creator and key can''t be changed.'
      using errcode = '42501';
  end if;

  if new.department_id is distinct from old.department_id
     and new.department_id is not null
     and not exists (select 1 from public.departments d
                     where d.id = new.department_id and d.workspace_id = new.workspace_id) then
    raise exception 'That team isn''t in this workspace.' using errcode = '42501';
  end if;

  if new.project_id is distinct from old.project_id
     and new.project_id is not null
     and not exists (select 1 from public.projects p
                     where p.id = new.project_id and p.workspace_id = new.workspace_id) then
    raise exception 'That project isn''t in this workspace.' using errcode = '42501';
  end if;

  return new;
end $function$;

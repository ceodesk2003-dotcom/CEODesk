-- Only the person a task is assigned to changes its status: they decide when
-- it is finished (2026-12-17). A task with no owner: the person who created it.
--
-- Before, any workspace member who could see a task could change its status.
-- The other checks of guard_issue_update are unchanged. The server (service
-- role) is not limited, as before.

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

  -- Checked against the owner before this change (old.assignee_id), so a
  -- person can't make themselves the owner and change the status at once.
  if new.status is distinct from old.status
     and (select auth.uid()) is distinct from coalesce(old.assignee_id, old.reporter_id) then
    raise exception 'Only the person this task is assigned to can change its status.'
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

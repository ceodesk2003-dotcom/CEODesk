-- workspace_members.department_id is still read by GodsEye and the nightly
-- briefing as one of a person's teams. Members can update their own row, so
-- the column may only point at a team the person really belongs to (via
-- department_members, which only managers and leads write) in the same
-- workspace, or be null. Also pins search_path on this trigger function.
create or replace function public.guard_workspace_member_update()
returns trigger
language plpgsql
set search_path = public
as $function$
declare
  v_master uuid;
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if new.workspace_id is distinct from old.workspace_id
     or new.user_id is distinct from old.user_id then
    raise exception 'A membership cannot be moved to another workspace or user.'
      using errcode = '42501';
  end if;

  if new.department_id is distinct from old.department_id
     and new.department_id is not null
     and not exists (
       select 1
       from public.department_members dm
       join public.departments d
         on d.id = dm.department_id and d.workspace_id = dm.workspace_id
       where dm.workspace_id = new.workspace_id
         and dm.user_id = new.user_id
         and dm.department_id = new.department_id
     ) then
    raise exception 'A primary team must be one of the person''s teams.' using errcode = '42501';
  end if;

  if new.role is distinct from old.role then
    if not public.is_workspace_owner(new.workspace_id) then
      raise exception 'Only the master admin or a CEO can change roles.' using errcode = '42501';
    end if;
    if old.role = 'ceo' and not public.is_workspace_ceo(new.workspace_id) then
      raise exception 'Only a CEO can change a CEO''s role.' using errcode = '42501';
    end if;
    select master_admin_id into v_master from public.workspaces where id = new.workspace_id;
    if old.user_id = v_master and new.role not in ('admin', 'ceo') then
      raise exception 'The master admin must stay an admin or CEO. Hand over master admin first.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$function$;

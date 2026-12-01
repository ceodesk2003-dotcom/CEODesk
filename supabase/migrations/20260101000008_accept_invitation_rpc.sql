-- ==============================================================================
-- CEODesk - Atomic RPC to Accept Workspace + Team Invitation
-- ==============================================================================

create or replace function public.accept_workspace_invitation(
  invite_token text,
  target_user_id uuid,
  fallback_workspace_id uuid default null,
  fallback_job_title text default 'Employee',
  fallback_role text default 'member',
  fallback_department_ids uuid[] default '{}'
)
returns boolean as $$
declare
  inv_record record;
  v_ws_id uuid;
  v_job_title text;
  v_role text;
  v_dept_ids uuid[];
  v_dept_id uuid;
begin
  select * into inv_record
  from public.workspace_invitations
  where token = invite_token
  limit 1;

  if found then
    v_ws_id := inv_record.workspace_id;
    v_job_title := coalesce(nullif(inv_record.job_title, ''), fallback_job_title, 'Employee');
    v_role := case when inv_record.role in ('ceo', 'admin', 'member') then inv_record.role else 'member' end;
    v_dept_ids := coalesce(inv_record.department_ids, '{}');
    if array_length(v_dept_ids, 1) is null and inv_record.department_id is not null then
      v_dept_ids := array[inv_record.department_id];
    end if;

    update public.workspace_invitations
    set status = 'accepted',
        responded_at = now()
    where id = inv_record.id;
  else
    v_ws_id := fallback_workspace_id;
    v_job_title := coalesce(nullif(fallback_job_title, ''), 'Employee');
    v_role := case when fallback_role in ('ceo', 'admin', 'member') then fallback_role else 'member' end;
    v_dept_ids := coalesce(fallback_department_ids, '{}');
  end if;

  if v_ws_id is null or target_user_id is null then
    return false;
  end if;

  insert into public.workspace_members (workspace_id, user_id, job_title, role, department_id, last_accessed_at)
  values (
    v_ws_id,
    target_user_id,
    v_job_title,
    v_role,
    case when array_length(v_dept_ids, 1) >= 1 then v_dept_ids[1] else null end,
    now()
  )
  on conflict (workspace_id, user_id) do update set
    job_title = excluded.job_title,
    role = excluded.role,
    department_id = coalesce(excluded.department_id, public.workspace_members.department_id),
    last_accessed_at = now();

  if v_role = 'ceo' then
    update public.workspaces
    set ceo_id = target_user_id,
        updated_at = now()
    where id = v_ws_id;
  end if;

  if array_length(v_dept_ids, 1) >= 1 then
    foreach v_dept_id in array v_dept_ids loop
      insert into public.department_members (workspace_id, department_id, user_id)
      values (v_ws_id, v_dept_id, target_user_id)
      on conflict (department_id, user_id) do nothing;
    end loop;
  end if;

  return true;
end;
$$ language plpgsql security definer;

grant execute on function public.accept_workspace_invitation(text, uuid, uuid, text, text, uuid[]) to anon, authenticated;

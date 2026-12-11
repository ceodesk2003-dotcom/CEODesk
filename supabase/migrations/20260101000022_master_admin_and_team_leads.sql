-- ==============================================================================
-- CEODesk - Master admin, admins and per-team leads
-- ==============================================================================
-- Who can do what:
--
--   Master admin (exactly one, workspaces.master_admin_id)
--   CEO          (workspace_members.role = 'ceo')
--       Everything, including appointing admins, handing over master admin and
--       deleting the workspace. Nobody but a CEO can demote or remove a CEO.
--
--   Admin        (workspace_members.role = 'admin')
--       Runs the workspace for them: teams, team leads, people, invitations
--       (members and leads), projects. Cannot appoint admins or CEOs.
--
--   Team lead    (department_members.is_lead = true, per team)
--       Runs their own teams: adds/removes members of those teams, invites
--       people into them, manages the teams' projects. A team can have several
--       leads and a person can lead several teams.
--
--   Member       (workspace_members.role = 'member')
--
-- Replaces 20260101000021 (which made the CEO the only owner).
--
-- Existing data: the old 'admin' role meant "team lead". Every current admin
-- becomes a member who leads the teams they belong to; the creator of each
-- workspace becomes its master admin. Real admins are then appointed again.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Schema
-- ------------------------------------------------------------------------------
alter table public.workspaces
  add column if not exists master_admin_id uuid references public.profiles(id) on delete set null;

alter table public.department_members
  add column if not exists is_lead boolean not null default false;

alter table public.workspace_invitations
  add column if not exists lead_department_ids uuid[] not null default '{}';

create index if not exists idx_dept_members_leads
  on public.department_members(user_id, department_id) where is_lead;

-- New workspaces: the creator is the master admin unless told otherwise.
create or replace function public.set_workspace_master_admin()
returns trigger
language plpgsql
as $$
begin
  if new.master_admin_id is null then
    new.master_admin_id := coalesce(new.created_by, new.ceo_id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_workspace_master_admin on public.workspaces;
create trigger trg_set_workspace_master_admin
  before insert on public.workspaces
  for each row execute function public.set_workspace_master_admin();

-- ------------------------------------------------------------------------------
-- 2. Move existing data to the new model (safe to re-run)
-- ------------------------------------------------------------------------------
update public.workspaces
set master_admin_id = coalesce(created_by, ceo_id)
where master_admin_id is null;

-- Old "admin" = team lead: mark them lead of the teams they are in...
update public.department_members dm
set is_lead = true
from public.workspace_members m
where m.workspace_id = dm.workspace_id
  and m.user_id = dm.user_id
  and m.role = 'admin';

-- ...and make them members (the master admin is handled below).
update public.workspace_members m
set role = 'member'
where m.role = 'admin'
  and not exists (
    select 1 from public.workspaces w
    where w.id = m.workspace_id and w.master_admin_id = m.user_id
  );

-- The master admin is always a member of their workspace, at least as admin.
insert into public.workspace_members (workspace_id, user_id, job_title, role)
select w.id, w.master_admin_id, 'Admin', 'admin'
from public.workspaces w
where w.master_admin_id is not null
on conflict (workspace_id, user_id) do nothing;

update public.workspace_members m
set role = 'admin'
from public.workspaces w
where w.id = m.workspace_id
  and w.master_admin_id = m.user_id
  and m.role = 'member';

-- Pending invitations that were for "admin" (= team lead) become member + lead.
update public.workspace_invitations
set role = 'member',
    lead_department_ids = coalesce(department_ids, '{}')
where status = 'pending' and role = 'admin';

-- ------------------------------------------------------------------------------
-- 3. Helpers
-- ------------------------------------------------------------------------------
create or replace function public.is_master_admin(ws_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.workspaces w
    where w.id = ws_id and w.master_admin_id = (select auth.uid())
  );
$$;

create or replace function public.is_workspace_ceo(ws_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws_id
      and m.user_id = (select auth.uid())
      and m.role = 'ceo'
  ) or exists (
    select 1 from public.workspaces w
    where w.id = ws_id and w.ceo_id = (select auth.uid())
  );
$$;

-- "Owner" = top level: the master admin or a CEO. Used by the invitation and
-- membership rules from 20260101000020 (role changes, inviting admins/CEOs).
create or replace function public.is_workspace_owner(ws_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select public.is_master_admin(ws_id) or public.is_workspace_ceo(ws_id);
$$;

-- Manager = top level or admin: runs the whole workspace.
create or replace function public.is_workspace_manager(ws_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select public.is_workspace_owner(ws_id)
    or exists (
      select 1 from public.workspace_members m
      where m.workspace_id = ws_id
        and m.user_id = (select auth.uid())
        and m.role in ('ceo', 'admin')
    );
$$;

create or replace function public.is_team_lead(dept_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.department_members dm
    where dm.department_id = dept_id
      and dm.user_id = (select auth.uid())
      and dm.is_lead
  );
$$;

-- Teams the caller leads in a workspace.
create or replace function public.led_department_ids(ws_id uuid)
returns uuid[]
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(array_agg(dm.department_id), '{}')
  from public.department_members dm
  where dm.workspace_id = ws_id
    and dm.user_id = (select auth.uid())
    and dm.is_lead;
$$;

revoke all on function public.is_master_admin(uuid) from public, anon;
revoke all on function public.is_workspace_ceo(uuid) from public, anon;
revoke all on function public.is_workspace_owner(uuid) from public, anon;
revoke all on function public.is_workspace_manager(uuid) from public, anon;
revoke all on function public.is_team_lead(uuid) from public, anon;
revoke all on function public.led_department_ids(uuid) from public, anon;
grant execute on function public.is_master_admin(uuid) to authenticated;
grant execute on function public.is_workspace_ceo(uuid) to authenticated;
grant execute on function public.is_workspace_owner(uuid) to authenticated;
grant execute on function public.is_workspace_manager(uuid) to authenticated;
grant execute on function public.is_team_lead(uuid) to authenticated;
grant execute on function public.led_department_ids(uuid) to authenticated;

-- ------------------------------------------------------------------------------
-- 4. Workspaces: who can edit or delete; ownership fields change only via RPC
-- ------------------------------------------------------------------------------
drop policy if exists "Members can view workspaces" on public.workspaces;
create policy "Members can view workspaces"
  on public.workspaces for select
  to authenticated
  using (
    (select auth.uid()) = created_by
    or (select auth.uid()) = master_admin_id
    or public.is_workspace_member(id)
  );

drop policy if exists "CEO can update workspace" on public.workspaces;
drop policy if exists "Owners can update workspace" on public.workspaces;
create policy "Owners can update workspace"
  on public.workspaces for update
  to authenticated
  using (public.is_workspace_owner(id))
  with check (public.is_workspace_owner(id));

drop policy if exists "CEO can delete workspace" on public.workspaces;
drop policy if exists "Owners can delete workspace" on public.workspaces;
create policy "Owners can delete workspace"
  on public.workspaces for delete
  to authenticated
  using (public.is_workspace_owner(id));

create or replace function public.guard_workspace_update()
returns trigger
language plpgsql
-- security invoker on purpose: current_user must be the API caller's role.
as $$
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if new.master_admin_id is distinct from old.master_admin_id
     or new.ceo_id is distinct from old.ceo_id
     or new.created_by is distinct from old.created_by then
    raise exception 'Ownership changes go through "Make master admin" or a CEO invitation.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_workspace_update on public.workspaces;
create trigger trg_guard_workspace_update
  before update on public.workspaces
  for each row execute function public.guard_workspace_update();

-- ------------------------------------------------------------------------------
-- 5. Workspace members: edit and remove rules
-- ------------------------------------------------------------------------------
drop policy if exists "CEO can update member titles" on public.workspace_members;
drop policy if exists "Members or managers can update memberships" on public.workspace_members;
create policy "Members or managers can update memberships"
  on public.workspace_members for update
  to authenticated
  using ((select auth.uid()) = user_id or public.is_workspace_manager(workspace_id))
  with check ((select auth.uid()) = user_id or public.is_workspace_manager(workspace_id));

drop policy if exists "CEO or user can delete membership" on public.workspace_members;
drop policy if exists "Members or managers can delete memberships" on public.workspace_members;
create policy "Members or managers can delete memberships"
  on public.workspace_members for delete
  to authenticated
  using ((select auth.uid()) = user_id or public.is_workspace_manager(workspace_id));

-- Role changes: only the top level; a CEO's role only by a CEO; the master
-- admin stays at least admin.
create or replace function public.guard_workspace_member_update()
returns trigger
language plpgsql
as $$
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
$$;

drop trigger if exists trg_guard_workspace_member_update on public.workspace_members;
create trigger trg_guard_workspace_member_update
  before update on public.workspace_members
  for each row execute function public.guard_workspace_member_update();

create or replace function public.guard_workspace_member_delete()
returns trigger
language plpgsql
as $$
declare
  v_master uuid;
begin
  if current_user not in ('authenticated', 'anon') then
    return old;
  end if;

  select master_admin_id into v_master from public.workspaces where id = old.workspace_id;
  -- Workspace itself is being deleted (cascade): allow.
  if not found then
    return old;
  end if;

  if old.user_id = v_master then
    raise exception 'Hand over master admin to someone else before removing this person.'
      using errcode = '42501';
  end if;

  if old.user_id <> (select auth.uid()) then
    if old.role = 'ceo' and not public.is_workspace_ceo(old.workspace_id) then
      raise exception 'Only a CEO can remove a CEO.' using errcode = '42501';
    end if;
    if old.role = 'admin' and not public.is_workspace_owner(old.workspace_id) then
      raise exception 'Only the master admin or a CEO can remove an admin.' using errcode = '42501';
    end if;
  end if;

  return old;
end;
$$;

drop trigger if exists trg_guard_workspace_member_delete on public.workspace_members;
create trigger trg_guard_workspace_member_delete
  before delete on public.workspace_members
  for each row execute function public.guard_workspace_member_delete();

-- ------------------------------------------------------------------------------
-- 6. Teams (departments) and team membership
-- ------------------------------------------------------------------------------
drop policy if exists "Workspace members can create departments" on public.departments;
drop policy if exists "Managers can create departments" on public.departments;
create policy "Managers can create departments"
  on public.departments for insert
  to authenticated
  with check (public.is_workspace_manager(workspace_id));

drop policy if exists "Workspace admins or creators can update departments" on public.departments;
drop policy if exists "Managers or leads can update departments" on public.departments;
create policy "Managers or leads can update departments"
  on public.departments for update
  to authenticated
  using (public.is_workspace_manager(workspace_id) or public.is_team_lead(id))
  with check (public.is_workspace_manager(workspace_id) or public.is_team_lead(id));

drop policy if exists "Creator or CEO can delete department" on public.departments;
drop policy if exists "Managers can delete departments" on public.departments;
create policy "Managers can delete departments"
  on public.departments for delete
  to authenticated
  using (public.is_workspace_manager(workspace_id));

drop policy if exists "Workspace members can manage department memberships" on public.department_members;
drop policy if exists "Managers or leads can add team members" on public.department_members;
drop policy if exists "Managers can change team leads" on public.department_members;
drop policy if exists "Managers or leads can remove team members" on public.department_members;

-- Leads add people to their own teams, but only managers appoint leads.
create policy "Managers or leads can add team members"
  on public.department_members for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workspace_members m
      where m.workspace_id = department_members.workspace_id
        and m.user_id = department_members.user_id
    )
    and (
      public.is_workspace_manager(workspace_id)
      or (public.is_team_lead(department_id) and not is_lead)
    )
  );

create policy "Managers can change team leads"
  on public.department_members for update
  to authenticated
  using (public.is_workspace_manager(workspace_id))
  with check (public.is_workspace_manager(workspace_id));

-- Leads remove members of their own teams, but not other leads.
create policy "Managers or leads can remove team members"
  on public.department_members for delete
  to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or (public.is_team_lead(department_id) and not is_lead)
  );

-- ------------------------------------------------------------------------------
-- 7. Projects: managers everywhere, leads in their teams
-- ------------------------------------------------------------------------------
drop policy if exists "Workspace members can create projects" on public.projects;
drop policy if exists "Managers or leads can create projects" on public.projects;
create policy "Managers or leads can create projects"
  on public.projects for insert
  to authenticated
  with check (
    public.is_workspace_manager(workspace_id)
    or (department_id is not null and public.is_team_lead(department_id))
  );

drop policy if exists "Workspace members can update projects" on public.projects;
drop policy if exists "Managers, leads or creator can update projects" on public.projects;
create policy "Managers, leads or creator can update projects"
  on public.projects for update
  to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or (department_id is not null and public.is_team_lead(department_id))
    or (select auth.uid()) = created_by
  )
  with check (
    public.is_workspace_manager(workspace_id)
    or (department_id is not null and public.is_team_lead(department_id))
    or (select auth.uid()) = created_by
  );

drop policy if exists "Creator or CEO can delete projects" on public.projects;
drop policy if exists "Managers, leads or creator can delete projects" on public.projects;
create policy "Managers, leads or creator can delete projects"
  on public.projects for delete
  to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or (department_id is not null and public.is_team_lead(department_id))
    or (select auth.uid()) = created_by
  );

drop policy if exists "Workspace members can manage project memberships" on public.project_members;
drop policy if exists "Managers, leads or creator manage project memberships" on public.project_members;
create policy "Managers, leads or creator manage project memberships"
  on public.project_members for all
  to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or exists (
      select 1 from public.projects p
      where p.id = project_members.project_id
        and ((p.department_id is not null and public.is_team_lead(p.department_id))
             or p.created_by = (select auth.uid()))
    )
  )
  with check (
    public.is_workspace_manager(workspace_id)
    or exists (
      select 1 from public.projects p
      where p.id = project_members.project_id
        and ((p.department_id is not null and public.is_team_lead(p.department_id))
             or p.created_by = (select auth.uid()))
    )
  );

-- ------------------------------------------------------------------------------
-- 8. Invitations: managers invite anyone (admins/CEOs only from the top);
--    leads invite members into the teams they lead.
-- ------------------------------------------------------------------------------
drop policy if exists "Workspace managers can view invitations" on public.workspace_invitations;
drop policy if exists "Workspace managers can create invitations" on public.workspace_invitations;
drop policy if exists "Workspace managers can update invitations" on public.workspace_invitations;
drop policy if exists "Workspace managers can delete invitations" on public.workspace_invitations;
drop policy if exists "Managers or inviter can view invitations" on public.workspace_invitations;
drop policy if exists "Managers or leads can create invitations" on public.workspace_invitations;
drop policy if exists "Managers or inviter can update invitations" on public.workspace_invitations;
drop policy if exists "Managers or inviter can delete invitations" on public.workspace_invitations;

create policy "Managers or inviter can view invitations"
  on public.workspace_invitations for select
  to authenticated
  using (public.is_workspace_manager(workspace_id) or invited_by = (select auth.uid()));

create policy "Managers or leads can create invitations"
  on public.workspace_invitations for insert
  to authenticated
  with check (
    (
      public.is_workspace_manager(workspace_id)
      and (role = 'member' or public.is_workspace_owner(workspace_id))
    )
    or (
      role = 'member'
      and invited_by = (select auth.uid())
      and cardinality(lead_department_ids) = 0
      and cardinality(department_ids) > 0
      and department_ids <@ public.led_department_ids(workspace_id)
    )
  );

create policy "Managers or inviter can update invitations"
  on public.workspace_invitations for update
  to authenticated
  using (public.is_workspace_manager(workspace_id) or invited_by = (select auth.uid()))
  with check (
    (
      public.is_workspace_manager(workspace_id)
      and (role = 'member' or public.is_workspace_owner(workspace_id))
    )
    or (
      invited_by = (select auth.uid())
      and role = 'member'
      and cardinality(lead_department_ids) = 0
    )
  );

create policy "Managers or inviter can delete invitations"
  on public.workspace_invitations for delete
  to authenticated
  using (public.is_workspace_manager(workspace_id) or invited_by = (select auth.uid()));

-- ------------------------------------------------------------------------------
-- 9. Accepting an invitation now also applies team-lead flags
-- ------------------------------------------------------------------------------
create or replace function public.accept_workspace_invitation(invite_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  inv record;
  v_role text;
  v_dept_ids uuid[];
  v_lead_ids uuid[];
  v_dept_id uuid;
begin
  if v_uid is null then
    raise exception 'Sign in to accept this invitation.' using errcode = '42501';
  end if;

  select * into inv
  from public.workspace_invitations
  where token = invite_token
  for update;

  if not found then
    raise exception 'This invitation link is not valid. Ask for a new invite.' using errcode = 'P0002';
  end if;
  if inv.status <> 'pending' then
    raise exception 'This invitation has already been %. Ask for a new invite.', inv.status using errcode = 'P0001';
  end if;
  if inv.expires_at < now() then
    raise exception 'This invitation has expired. Ask for a new invite.' using errcode = 'P0001';
  end if;

  select lower(u.email) into v_email from auth.users u where u.id = v_uid;
  if v_email is null or v_email <> lower(trim(inv.email)) then
    raise exception 'This invitation was sent to %. Sign in with that Google account to accept it.', inv.email
      using errcode = '42501';
  end if;

  v_role := case when inv.role in ('ceo', 'admin', 'member') then inv.role else 'member' end;
  v_lead_ids := coalesce(inv.lead_department_ids, '{}');
  v_dept_ids := coalesce(inv.department_ids, '{}');
  if array_length(v_dept_ids, 1) is null and inv.department_id is not null then
    v_dept_ids := array[inv.department_id];
  end if;
  -- Leading a team implies being in it.
  v_dept_ids := array(select distinct unnest(v_dept_ids || v_lead_ids));

  insert into public.workspace_members (workspace_id, user_id, job_title, role, department_id, last_accessed_at)
  values (
    inv.workspace_id,
    v_uid,
    coalesce(nullif(inv.job_title, ''), 'Employee'),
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
    set ceo_id = v_uid, updated_at = now()
    where id = inv.workspace_id;
  end if;

  if array_length(v_dept_ids, 1) >= 1 then
    foreach v_dept_id in array v_dept_ids loop
      insert into public.department_members (workspace_id, department_id, user_id, is_lead)
      values (inv.workspace_id, v_dept_id, v_uid, v_dept_id = any(v_lead_ids))
      on conflict (department_id, user_id) do update
        set is_lead = public.department_members.is_lead or excluded.is_lead;
    end loop;
  end if;

  update public.workspace_invitations
  set status = 'accepted', responded_at = now()
  where id = inv.id;

  return inv.workspace_id;
end;
$$;

revoke all on function public.accept_workspace_invitation(text) from public, anon;
grant execute on function public.accept_workspace_invitation(text) to authenticated;

-- ------------------------------------------------------------------------------
-- 10. Handing over master admin (master admin or a CEO)
-- ------------------------------------------------------------------------------
create or replace function public.transfer_master_admin(ws_id uuid, new_master uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_workspace_owner(ws_id) then
    raise exception 'Only the master admin or a CEO can hand over master admin.' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id and user_id = new_master
  ) then
    raise exception 'The new master admin must already be in this workspace.' using errcode = 'P0001';
  end if;

  update public.workspaces
  set master_admin_id = new_master, updated_at = now()
  where id = ws_id;

  update public.workspace_members
  set role = 'admin'
  where workspace_id = ws_id and user_id = new_master and role = 'member';
end;
$$;

revoke all on function public.transfer_master_admin(uuid, uuid) from public, anon;
grant execute on function public.transfer_master_admin(uuid, uuid) to authenticated;

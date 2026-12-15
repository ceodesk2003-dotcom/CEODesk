-- Security hardening from the December 2026 audit.
--
--  1. Invitations can't be repointed, widened or reused.
--  2. Team/project memberships must belong to the same workspace as the team
--     or project they name.
--  3. Posts, comments, tasks and notifications are written as the signed-in
--     person only, and only where that person can see.
--  4. A task's workspace, creator and key can't be changed after creation.
--  5. Only the person who added a Drive link (or a manager) can change it.
--  6. Profiles are visible only to people who share a workspace.
--  7. The department-files bucket is private and scoped to the workspace.
--  8. AI usage and indexing queues are visible to managers only.
--  9. Pinned search_path on older functions; trigger-only functions are not
--     callable through the API.

-- 1. Invitations ------------------------------------------------------------

create or replace function public.guard_invitation_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Definer functions (accept / respond) run as the owner and pass through.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if new.workspace_id is distinct from old.workspace_id
     or new.email is distinct from old.email
     or new.token is distinct from old.token
     or new.invited_by is distinct from old.invited_by
     or new.role is distinct from old.role
     or new.department_id is distinct from old.department_id
     or new.department_ids is distinct from old.department_ids
     or new.lead_department_ids is distinct from old.lead_department_ids
     or new.expires_at is distinct from old.expires_at
     or new.created_at is distinct from old.created_at then
    raise exception 'An invitation can only be revoked. Send a new one instead.'
      using errcode = '42501';
  end if;

  if new.status is distinct from old.status
     and not (old.status = 'pending' and new.status = 'revoked') then
    raise exception 'Only a pending invitation can be revoked.' using errcode = '42501';
  end if;

  return new;
end $$;

drop trigger if exists guard_invitation_update on public.workspace_invitations;
create trigger guard_invitation_update
  before update on public.workspace_invitations
  for each row execute function public.guard_invitation_update();

drop policy if exists "Managers or inviter can update invitations" on public.workspace_invitations;
create policy "Managers or inviter can update invitations"
  on public.workspace_invitations for update to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or invited_by = (select auth.uid())
  )
  with check (
    (public.is_workspace_manager(workspace_id)
      and (role = 'member' or public.is_workspace_owner(workspace_id)))
    or (invited_by = (select auth.uid())
      and role = 'member'
      and cardinality(lead_department_ids) = 0
      and department_ids <@ public.led_department_ids(workspace_id))
  );

-- Declining is the only response outside accept_workspace_invitation.
create or replace function public.respond_to_invitation(invite_token text, next_status text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if next_status <> 'rejected' then
    raise exception 'Invitations are accepted by signing in with the invited account.'
      using errcode = '42501';
  end if;

  update public.workspace_invitations
  set status = 'rejected',
      responded_at = now()
  where token = invite_token
    and status = 'pending';

  return found;
end $$;

-- Accepting: only teams of the invite's own workspace; an existing member
-- keeps their role and title (role changes go through the role guard).
create or replace function public.accept_workspace_invitation(invite_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $function$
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

  -- Only teams that belong to the invitation's workspace.
  v_dept_ids := array(
    select d.id from public.departments d
    where d.workspace_id = inv.workspace_id and d.id = any (v_dept_ids)
  );
  v_lead_ids := array(
    select d.id from public.departments d
    where d.workspace_id = inv.workspace_id and d.id = any (v_lead_ids)
  );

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
    department_id = coalesce(public.workspace_members.department_id, excluded.department_id),
    last_accessed_at = now()
  returning role into v_role;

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
$function$;

-- 2. Memberships stay inside their workspace --------------------------------

drop policy if exists "Managers or leads can add team members" on public.department_members;
create policy "Managers or leads can add team members"
  on public.department_members for insert to authenticated
  with check (
    exists (
      select 1 from public.departments d
      where d.id = department_members.department_id
        and d.workspace_id = department_members.workspace_id
    )
    and exists (
      select 1 from public.workspace_members m
      where m.workspace_id = department_members.workspace_id
        and m.user_id = department_members.user_id
    )
    and (
      public.is_workspace_manager(workspace_id)
      or (public.is_team_lead(department_id) and not is_lead)
    )
  );

drop policy if exists "Managers, leads or creator manage project memberships" on public.project_members;
create policy "Managers, leads or creator manage project memberships"
  on public.project_members for all to authenticated
  using (
    public.is_workspace_manager(workspace_id)
    or exists (
      select 1 from public.projects p
      where p.id = project_members.project_id
        and p.workspace_id = project_members.workspace_id
        and ((p.department_id is not null and public.is_team_lead(p.department_id))
             or p.created_by = (select auth.uid()))
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_members.project_id
        and p.workspace_id = project_members.workspace_id
    )
    and exists (
      select 1 from public.workspace_members m
      where m.workspace_id = project_members.workspace_id
        and m.user_id = project_members.user_id
    )
    and (
      public.is_workspace_manager(workspace_id)
      or exists (
        select 1 from public.projects p
        where p.id = project_members.project_id
          and ((p.department_id is not null and public.is_team_lead(p.department_id))
               or p.created_by = (select auth.uid()))
      )
    )
  );

-- 3. Write as yourself, where you can see -----------------------------------

drop policy if exists "Workspace members can send chat messages" on public.chat_messages;
create policy "Members post as themselves in their channels"
  on public.chat_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and public.is_workspace_member(workspace_id)
    and (
      public.is_workspace_manager(workspace_id)
      or case
           when project_id is not null
             then project_id = any ((select public.my_project_ids())::uuid[])
           else department_id = any ((select public.my_department_ids())::uuid[])
         end
    )
  );

drop policy if exists "Workspace members can post issue comments" on public.issue_comments;
create policy "Members comment as themselves on visible tasks"
  on public.issue_comments for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and public.is_workspace_member(workspace_id)
    -- runs under issues' read policy: the task must be visible
    and exists (
      select 1 from public.issues i
      where i.id = issue_comments.issue_id
        and i.workspace_id = issue_comments.workspace_id
    )
  );

drop policy if exists "Workspace members can create issues" on public.issues;
create policy "Members create tasks as themselves"
  on public.issues for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and public.is_workspace_member(workspace_id)
    and (department_id is null or exists (
      select 1 from public.departments d
      where d.id = issues.department_id and d.workspace_id = issues.workspace_id))
    and (project_id is null or exists (
      select 1 from public.projects p
      where p.id = issues.project_id and p.workspace_id = issues.workspace_id))
  );

drop policy if exists "Workspace members can create notifications" on public.notifications;
create policy "Members notify colleagues as themselves"
  on public.notifications for insert to authenticated
  with check (
    actor_id = (select auth.uid())
    and public.is_workspace_member(workspace_id)
    and exists (
      select 1 from public.workspace_members m
      where m.workspace_id = notifications.workspace_id
        and m.user_id = notifications.user_id
    )
  );

-- 4. Task identity is fixed --------------------------------------------------

create or replace function public.guard_issue_update()
returns trigger
language plpgsql
set search_path = public
as $$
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
end $$;

drop trigger if exists guard_issue_update on public.issues;
create trigger guard_issue_update
  before update on public.issues
  for each row execute function public.guard_issue_update();

-- 5. Drive links: owner or manager ------------------------------------------

drop policy if exists "Workspace members can update Google Drive links" on public.google_drive_links;
create policy "Owner or managers can update Google Drive links"
  on public.google_drive_links for update to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_workspace_manager(workspace_id::uuid)
  )
  with check (
    user_id = (select auth.uid())
    or public.is_workspace_manager(workspace_id::uuid)
  );

-- 6. Profiles: yourself and people you work with -----------------------------

create or replace function public.my_workspace_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(m.workspace_id), '{}')
  from public.workspace_members m
  where m.user_id = (select auth.uid());
$$;
revoke all on function public.my_workspace_ids() from public, anon;
grant execute on function public.my_workspace_ids() to authenticated;

drop policy if exists "Users can view all profiles" on public.profiles;
create policy "People see colleagues' profiles"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or exists (
      select 1 from public.workspace_members m
      where m.user_id = profiles.id
        and m.workspace_id = any ((select public.my_workspace_ids())::uuid[])
    )
  );

-- 7. Private, workspace-scoped file bucket ----------------------------------

update storage.buckets set public = false where id = 'department-files';

drop policy if exists "Public Access to department-files" on storage.objects;
drop policy if exists "Authenticated users can upload to department-files" on storage.objects;
drop policy if exists "Users can delete own uploads in department-files" on storage.objects;

create policy "Members read their workspace files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'department-files'
    and (storage.foldername(name))[1] = any (
      (select public.my_workspace_ids())::text[]
    )
  );

create policy "Members upload into their workspace"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'department-files'
    and (storage.foldername(name))[1] = any (
      (select public.my_workspace_ids())::text[]
    )
  );

create policy "Uploader deletes own files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'department-files'
    and owner_id = (select auth.uid())::text
  );

-- 8. AI bookkeeping: managers only -------------------------------------------

drop policy if exists "Workspace members can view AI usage logs" on public.ai_usage_logs;
create policy "Managers can view AI usage logs"
  on public.ai_usage_logs for select to authenticated
  using (public.is_workspace_manager(workspace_id));

drop policy if exists "Workspace admins can view index queue" on public.ai_index_queue;
create policy "Managers can view index queue"
  on public.ai_index_queue for select to authenticated
  using (public.is_workspace_manager(workspace_id));

-- 9. Hygiene ------------------------------------------------------------------

alter function public.handle_new_user() set search_path = public;
alter function public.is_workspace_member(uuid) set search_path = public;
alter function public.cleanup_unread_issue_notifications() set search_path = public;
alter function public.set_invitation_token() set search_path = public;
alter function public.set_workspace_master_admin() set search_path = public;
alter function public.guard_workspace_update() set search_path = public;
alter function public.guard_workspace_member_delete() set search_path = public;
alter function public.set_issue_timestamps() set search_path = public;

-- Trigger functions run without EXECUTE; nobody should call them by RPC.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.cleanup_unread_issue_notifications() from public, anon, authenticated;
revoke execute on function public.enqueue_ai_memory_index() from public, anon, authenticated;
revoke execute on function public.assign_issue_key() from public, anon, authenticated;
revoke execute on function public.record_issue_status_event() from public, anon, authenticated;
revoke execute on function public.guard_invitation_update() from public, anon, authenticated;
revoke execute on function public.guard_issue_update() from public, anon, authenticated;

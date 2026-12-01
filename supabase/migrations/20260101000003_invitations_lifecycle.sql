-- ==============================================================================
-- CEODesk - Invitation Lifecycle Tracking (pending, accepted, rejected, revoked)
-- ==============================================================================

-- 1. Extend workspace_invitations table
alter table public.workspace_invitations
  add column if not exists role text not null default 'member' check (role in ('admin', 'member')),
  add column if not exists responded_at timestamptz;

alter table public.workspace_invitations
  drop constraint if exists workspace_invitations_status_check;

alter table public.workspace_invitations
  add constraint workspace_invitations_status_check
  check (status in ('pending', 'accepted', 'rejected', 'revoked'));

-- 2. RLS Policies for workspace_invitations
drop policy if exists "Workspace members can view invitations" on public.workspace_invitations;
create policy "Workspace members can view invitations"
  on public.workspace_invitations for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can create invitations" on public.workspace_invitations;
create policy "Workspace members can create invitations"
  on public.workspace_invitations for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can update invitations" on public.workspace_invitations;
create policy "Workspace members can update invitations"
  on public.workspace_invitations for update
  to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can delete invitations" on public.workspace_invitations;
create policy "Workspace members can delete invitations"
  on public.workspace_invitations for delete
  to authenticated
  using (public.is_workspace_member(workspace_id));

-- 3. Secure RPC so an invitee can accept or reject by token before joining workspace
create or replace function public.respond_to_invitation(invite_token text, next_status text)
returns boolean as $$
begin
  if next_status not in ('accepted', 'rejected') then
    raise exception 'Invalid invitation response status: %', next_status;
  end if;

  update public.workspace_invitations
  set status = next_status,
      responded_at = now()
  where token = invite_token
    and status = 'pending';

  return found;
end;
$$ language plpgsql security definer;

grant execute on function public.respond_to_invitation(text, text) to anon, authenticated;

-- 4. Enable Realtime
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'workspace_invitations') then
    alter publication supabase_realtime add table public.workspace_invitations;
  end if;
end $$;

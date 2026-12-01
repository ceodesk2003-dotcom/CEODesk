-- ==============================================================================
-- CEODesk - Allow inviting 'ceo' role in workspace_invitations
-- ==============================================================================

alter table public.workspace_invitations
  drop constraint if exists workspace_invitations_role_check;

alter table public.workspace_invitations
  add constraint workspace_invitations_role_check
  check (role in ('ceo', 'admin', 'member'));

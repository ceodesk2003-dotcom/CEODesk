-- SUPERSEDED by 20260101000022_master_admin_and_team_leads.sql, which redefines
-- is_workspace_owner as "master admin or CEO". Safe to run (22 overrides it), but
-- apply 22 after this one.
-- ==============================================================================
-- One owner per workspace: the CEO.
--
-- Before: both workspaces.ceo_id and workspaces.created_by counted as owner, so a
-- workspace whose creator later invited a CEO had two owners.
-- After: the owner is ceo_id; created_by only counts while no CEO is set yet
-- (a new workspace starts with ceo_id = null).
--
-- is_workspace_owner decides who may change member roles, invite CEOs/team
-- leads and add members directly (see 20260101000020). The CEO keeps all of
-- that; the original creator becomes an ordinary member/admin by their role.
-- ==============================================================================

create or replace function public.is_workspace_owner(ws_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.workspaces w
    where w.id = ws_id
      and coalesce(w.ceo_id, w.created_by) = (select auth.uid())
  );
$$;

revoke all on function public.is_workspace_owner(uuid) from public, anon;
grant execute on function public.is_workspace_owner(uuid) to authenticated;

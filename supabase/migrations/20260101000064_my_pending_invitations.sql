-- Pending invitations for the signed-in person, so an app can show them
-- without the link (the mobile app's "not in a workspace yet" and workspace
-- chooser). Only invitations sent to your own sign-in email, still pending
-- and not expired, for workspaces you are not already in. The token returned
-- is the one already emailed to you; accept_workspace_invitation() still
-- checks the email when it is used. Applied to the live project 2026-12-22.

create or replace function public.my_pending_invitations()
returns table (
  token text,
  workspace_id uuid,
  workspace_name text,
  email text,
  job_title text,
  role text,
  invited_by_name text,
  created_at timestamptz,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path to 'public'
as $function$
  select
    i.token,
    i.workspace_id,
    w.name,
    i.email,
    i.job_title,
    i.role,
    nullif(trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), ''),
    i.created_at,
    i.expires_at
  from public.workspace_invitations i
  join public.workspaces w on w.id = i.workspace_id
  left join public.profiles p on p.id = i.invited_by
  where (select auth.uid()) is not null
    and lower(trim(i.email)) = (
      select lower(u.email) from auth.users u where u.id = (select auth.uid())
    )
    and i.status = 'pending'
    and i.expires_at > now()
    and not exists (
      select 1 from public.workspace_members m
      where m.workspace_id = i.workspace_id and m.user_id = (select auth.uid())
    )
  order by i.created_at desc;
$function$;

revoke all on function public.my_pending_invitations() from public, anon;
grant execute on function public.my_pending_invitations() to authenticated;

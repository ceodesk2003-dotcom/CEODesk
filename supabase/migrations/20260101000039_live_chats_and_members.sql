-- Live updates for GodsEye chats and workspace members.
--
-- godseye_chats: the GodsEye page keeps the conversation in memory for a few
-- minutes and listens for new rows. Without this, a new answer (asked on Home or
-- on the GodsEye page) was missing when the person came back.
--
-- workspace_members: people lists listen for joins, removals and role changes.
-- Without this, lists stayed out of date until a reload.
--
-- Realtime applies each table's RLS to inserts and updates: a person only gets
-- their own GodsEye rows and the members of workspaces they belong to.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'godseye_chats'
  ) then
    alter publication supabase_realtime add table public.godseye_chats;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'workspace_members'
  ) then
    alter publication supabase_realtime add table public.workspace_members;
  end if;
end $$;

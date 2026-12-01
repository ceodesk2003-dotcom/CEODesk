-- ==============================================================================
-- CEODesk - Project Members (Assign Team Members to Projects)
-- ==============================================================================

create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint uq_project_member unique (project_id, user_id)
);

create index if not exists idx_project_members_project on public.project_members(project_id);
create index if not exists idx_project_members_ws_user on public.project_members(workspace_id, user_id);

alter table public.project_members enable row level security;

drop policy if exists "Workspace members can view project memberships" on public.project_members;
create policy "Workspace members can view project memberships"
  on public.project_members for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can manage project memberships" on public.project_members;
create policy "Workspace members can manage project memberships"
  on public.project_members for all
  to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'project_members') then
    alter publication supabase_realtime add table public.project_members;
  end if;
end $$;

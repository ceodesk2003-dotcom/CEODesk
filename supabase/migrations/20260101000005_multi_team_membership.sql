-- ==============================================================================
-- CEODesk - Multi-Team Membership (department_members join table)
-- ==============================================================================

create table if not exists public.department_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint uq_department_member unique (department_id, user_id)
);

alter table public.workspace_invitations
  add column if not exists department_ids uuid[] not null default '{}';

-- Backfill existing single department_id assignments
insert into public.department_members (workspace_id, department_id, user_id)
select workspace_id, department_id, user_id
from public.workspace_members
where department_id is not null
on conflict (department_id, user_id) do nothing;

create index if not exists idx_dept_members_ws_user on public.department_members(workspace_id, user_id);
create index if not exists idx_dept_members_dept on public.department_members(department_id);

alter table public.department_members enable row level security;

drop policy if exists "Workspace members can view department memberships" on public.department_members;
create policy "Workspace members can view department memberships"
  on public.department_members for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can manage department memberships" on public.department_members;
create policy "Workspace members can manage department memberships"
  on public.department_members for all
  to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'department_members') then
    alter publication supabase_realtime add table public.department_members;
  end if;
end $$;

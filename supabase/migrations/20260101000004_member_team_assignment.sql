-- ==============================================================================
-- CEODesk - Link Workspace Members & Invitations to Teams (Departments)
-- ==============================================================================

alter table public.workspace_members
  add column if not exists department_id uuid references public.departments(id) on delete set null;

alter table public.workspace_invitations
  add column if not exists department_id uuid references public.departments(id) on delete set null;

create index if not exists idx_workspace_members_dept on public.workspace_members(department_id);

-- Migration: Document Hierarchy (Company Storage, Teams, Projects)
-- Enables documents & Google Drive links to be scoped to Company Storage, specific Teams, or specific Projects.

alter table public.google_drive_links
  add column if not exists scope text not null default 'company',
  add column if not exists department_id uuid references public.departments(id) on delete set null,
  add column if not exists project_id uuid references public.projects(id) on delete set null,
  add column if not exists uploader_name text default '';

create index if not exists idx_google_drive_links_dept
  on public.google_drive_links(department_id);

create index if not exists idx_google_drive_links_project
  on public.google_drive_links(project_id);

create index if not exists idx_google_drive_links_scope
  on public.google_drive_links(workspace_id, scope);

-- Update RLS to allow all members of the workspace to view workspace documents
drop policy if exists "Users can view own Google Drive links" on public.google_drive_links;

create policy "Workspace members can view Google Drive links"
  on public.google_drive_links for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_workspace_member(workspace_id::uuid)
  );

-- Update RLS to allow workspace members to update links (e.g. re-assigning team or project)
drop policy if exists "Users can update own Google Drive links" on public.google_drive_links;

create policy "Workspace members can update Google Drive links"
  on public.google_drive_links for update
  to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_workspace_member(workspace_id::uuid)
  );

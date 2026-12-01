-- Migration: Document Visibility & Permissions
-- Adds 'visibility' column ('company', 'team', 'project', 'private') and updates RLS
-- to support fine-grained workspace document access control.

alter table public.google_drive_links
  add column if not exists visibility text not null default 'company';

create index if not exists idx_google_drive_links_visibility
  on public.google_drive_links(workspace_id, visibility);

-- Update RLS for granular visibility
drop policy if exists "Workspace members can view Google Drive links" on public.google_drive_links;

create policy "Workspace members can view Google Drive links"
  on public.google_drive_links for select
  to authenticated
  using (
    -- 1. Uploader can always view their own documents
    user_id = (select auth.uid())
    -- 2. Company-wide documents are visible to all workspace members
    or (
      visibility = 'company'
      and public.is_workspace_member(workspace_id::uuid)
    )
    -- 3. Team documents are visible to members of that department
    or (
      visibility = 'team'
      and department_id is not null
      and exists (
        select 1 from public.department_members dm
        where dm.department_id = google_drive_links.department_id
          and dm.user_id = (select auth.uid())
      )
    )
    -- 4. Project documents are visible to project members or department members of that project
    or (
      visibility = 'project'
      and project_id is not null
      and (
        exists (
          select 1 from public.project_members pm
          where pm.project_id = google_drive_links.project_id
            and pm.user_id = (select auth.uid())
        )
        or exists (
          select 1 from public.projects p
          join public.department_members dm on dm.department_id = p.department_id
          where p.id = google_drive_links.project_id
            and dm.user_id = (select auth.uid())
        )
      )
    )
  );

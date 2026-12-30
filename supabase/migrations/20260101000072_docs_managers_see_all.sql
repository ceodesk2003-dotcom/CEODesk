-- The CEO, admins and the workspace owner see every document shared in their
-- workspace except "Only you" ones. The server (Docs page, GodsEye) already
-- follows this rule (canUserAccessDocument); these policies make the database
-- agree, so search finds the same documents the Docs page shows.
--
-- Added as separate read policies: they widen access only for managers, and
-- the existing member rules (company / team / project / own) stay as they are.

create policy "Managers can view shared Google Drive links"
  on public.google_drive_links
  for select
  to authenticated
  using (
    coalesce(visibility, 'company') <> 'private'
    and public.is_workspace_manager(workspace_id::uuid)
  );

create policy "Managers can view shared AI documents"
  on public.ai_documents
  for select
  to authenticated
  using (
    coalesce(visibility, 'company') <> 'private'
    and public.is_workspace_manager(workspace_id::uuid)
  );

create policy "Managers can view shared AI document chunks"
  on public.ai_document_chunks
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.ai_documents d
      where d.id = ai_document_chunks.document_id
        and coalesce(d.visibility, 'company') <> 'private'
        and public.is_workspace_manager(d.workspace_id::uuid)
    )
  );

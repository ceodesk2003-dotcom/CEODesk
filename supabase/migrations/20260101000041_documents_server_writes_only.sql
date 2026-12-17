-- Documents: only the server writes (2026-12-17).
--
-- Every insert, update and delete on Drive links and on GodsEye's document
-- copies goes through the app's API routes, which check scope with
-- validateDocumentScope / canUserAccessDocument and use the service role.
-- The browser never writes these tables, so its write rules only gave a way
-- around those checks:
--   * google_drive_links: a manager could change someone's private link, and
--     anyone could insert a link into a workspace they don't belong to.
--   * ai_documents / ai_document_chunks: an owner could rescope GodsEye's copy
--     directly, out of step with its link.
-- Read rules are unchanged.

drop policy if exists "Users can insert own Google Drive links" on public.google_drive_links;
drop policy if exists "Owner or managers can update Google Drive links" on public.google_drive_links;
drop policy if exists "Users can delete own Google Drive links" on public.google_drive_links;

drop policy if exists "Workspace members can insert own AI documents" on public.ai_documents;
drop policy if exists "Owners can update own AI documents" on public.ai_documents;
drop policy if exists "Owners can delete own AI documents" on public.ai_documents;

drop policy if exists "Owners can insert own AI document chunks" on public.ai_document_chunks;
drop policy if exists "Owners can delete own AI document chunks" on public.ai_document_chunks;

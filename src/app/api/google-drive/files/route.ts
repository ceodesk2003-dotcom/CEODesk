import { NextRequest, NextResponse } from 'next/server';
// Google Drive connection is turned off (2026-12-17): folders are listed only when
// anyone with the link can open them, and nothing is uploaded to or deleted from Drive.
import {
  // createDriveSubfolder,
  // deleteDriveFile,
  getAuthenticatedSupabaseUser,
  // getValidDriveTokenForUser,
  // listDriveFolderItems,
  listPublicDriveFolderItems,
  // uploadFileToDriveFolder,
} from '../../../../lib/googleDriveServer';
import { supabaseAdmin } from '../../../../lib/supabaseAdmin';
import { deleteDocumentVectors } from '../../../../lib/ai/zilliz';
import { canUserAccessDocument, getUserWorkspaceAccessContext } from '../../../../lib/ai/retrieveDocuments';

const FOLDER_MIME = 'application/vnd.google-apps.folder';
const MAX_FOLDER_DEPTH = 8;

async function isDemoWorkspace(workspaceId: string | null | undefined) {
  if (!workspaceId) return false;
  const { data } = await supabaseAdmin
    .from('workspaces')
    .select('is_demo')
    .eq('id', workspaceId)
    .maybeSingle();
  return Boolean(data?.is_demo);
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * What's inside a linked folder, or a folder inside it.
 *
 * Only for someone who may open the linked folder in CEODesk (the same rule as
 * the Docs list): `linkId` is that folder's link and `path` the Drive folder ids
 * from it down to the one being opened. Each folder in the path must sit inside
 * the one before it, so a link can't be used to list some other folder.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const linkId = request.nextUrl.searchParams.get('linkId') || '';
    const path = (request.nextUrl.searchParams.get('path') || '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    if (!linkId || path.length === 0) {
      return NextResponse.json({ error: 'Missing folder' }, { status: 400 });
    }
    if (path.length > MAX_FOLDER_DEPTH) {
      return NextResponse.json({ error: 'This folder is too deep to open here. Open it in Google Drive.' }, { status: 400 });
    }

    const notAllowed = NextResponse.json({ error: 'You can’t open this folder.' }, { status: 403 });
    const { data: link } = await supabaseAdmin
      .from('google_drive_links')
      .select('id, workspace_id, user_id, visibility, department_id, project_id, is_folder, drive_folder_id')
      .eq('id', linkId)
      .maybeSingle();
    if (!link || !link.is_folder || !link.drive_folder_id || link.drive_folder_id !== path[0]) {
      return notAllowed;
    }
    const ctx = await getUserWorkspaceAccessContext(String(link.workspace_id), user.id);
    const allowed = canUserAccessDocument(
      {
        workspace_id: String(link.workspace_id),
        owner_id: link.user_id,
        visibility: link.visibility || 'company',
        department_id: link.department_id || null,
        project_id: link.project_id || null,
      },
      String(link.workspace_id),
      user.id,
      ctx
    );
    if (!allowed) return notAllowed;

    // Walk down from the linked folder: each next folder must be listed inside the one before.
    for (let i = 1; i < path.length; i++) {
      const parent = await listPublicDriveFolderItems(path[i - 1]);
      const inside = parent.files.some((f) => f.id === path[i] && f.mimeType === FOLDER_MIME);
      if (!inside) return notAllowed;
    }

    // List Anyone-with-the-link folder contents via Google Drive's embedded view.
    const publicResult = await listPublicDriveFolderItems(path[path.length - 1]);
    return NextResponse.json({
      files: publicResult.files,
      source: 'public_embed',
      isRestricted: publicResult.isRestricted,
    });
  } catch (err: any) {
    console.error('[google-drive/files GET] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to list Drive folder.' },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json(
    { error: 'Uploading to Google Drive is turned off. Add a Drive link in Docs instead.' },
    { status: 410 }
  );
}

// export async function POST(request: NextRequest) {
//   try {
//     const user = await getAuthenticatedSupabaseUser(request);
//     if (!user) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//     }
//
//     const { accessToken } = await getValidDriveTokenForUser(user.id);
//     const contentType = request.headers.get('content-type') || '';
//
//     // 1) Multipart file upload
//     if (contentType.includes('multipart/form-data')) {
//       const formData = await request.formData();
//       const file = formData.get('file') as File | null;
//       const folderId = (formData.get('folderId') as string | null) || undefined;
//
//       if (!file) {
//         return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
//       }
//
//       const bytes = await file.arrayBuffer();
//       const uploaded = await uploadFileToDriveFolder(accessToken, {
//         fileName: file.name,
//         mimeType: file.type || 'application/octet-stream',
//         bytes,
//         parentFolderId: folderId,
//       });
//
//       return NextResponse.json({ file: uploaded });
//     }
//
//     // 2) Create subfolder
//     const body = await request.json();
//     const name = String(body.name || '').trim();
//     const parentFolderId = body.parentFolderId ? String(body.parentFolderId) : undefined;
//
//     if (!name) {
//       return NextResponse.json({ error: 'Folder name is required.' }, { status: 400 });
//     }
//
//     const folder = await createDriveSubfolder(accessToken, name, parentFolderId);
//     return NextResponse.json({ folder });
//   } catch (err: any) {
//     console.error('[google-drive/files POST] Error:', err);
//     return NextResponse.json(
//       { error: err?.message || 'Failed to create or upload in Google Drive.' },
//       { status: 500 }
//     );
//   }
// }

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const fileId = request.nextUrl.searchParams.get('fileId');
    const linkId = request.nextUrl.searchParams.get('linkId');
    const mode = request.nextUrl.searchParams.get('mode') || 'unlink';
    if (linkId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(linkId)) {
      return NextResponse.json({ error: 'Document link not found.' }, { status: 404 });
    }
    if (mode === 'delete' && !linkId) {
      return NextResponse.json(
        { error: 'Deleting files from Google Drive is turned off. Remove the link instead.' },
        { status: 410 }
      );
    }

    let workspaceIdForCleanup: string | null = null;
    const candidateSourceRefs = new Set<string>();
    if (fileId) candidateSourceRefs.add(fileId);
    if (linkId) candidateSourceRefs.add(linkId);

    if (linkId) {
      const { data: linkRow, error: fetchErr } = await supabaseAdmin
        .from('google_drive_links')
        .select('id, workspace_id, user_id, drive_file_id, drive_folder_id')
        .eq('id', linkId)
        .maybeSingle();

      if (fetchErr) throw fetchErr;
      if (!linkRow) {
        return NextResponse.json({ error: 'Document link not found.' }, { status: 404 });
      }

      // The demo's documents are shared by every visitor, so nobody may remove them.
      if (await isDemoWorkspace(linkRow.workspace_id)) {
        return NextResponse.json(
          { error: 'Removing documents is turned off in the demo.' },
          { status: 403 }
        );
      }

      workspaceIdForCleanup = linkRow.workspace_id || null;
      if (linkRow.drive_file_id) candidateSourceRefs.add(linkRow.drive_file_id);
      if (linkRow.drive_folder_id) candidateSourceRefs.add(linkRow.drive_folder_id);

      // Only the person who added a document can remove it.
      if (linkRow.user_id !== user.id) {
        return NextResponse.json(
          { error: 'Only the person who added this document can remove it.' },
          { status: 403 }
        );
      }

      // If this link is a folder, collect its direct Drive children so any indexed files inside are also un-indexed
      if (linkRow.drive_folder_id) {
        try {
          // const { accessToken } = await getValidDriveTokenForUser(user.id);
          // const folderItems = await listDriveFolderItems(accessToken, linkRow.drive_folder_id);
          const { files: folderItems } = await listPublicDriveFolderItems(linkRow.drive_folder_id);
          for (const child of folderItems || []) {
            if (child?.id) candidateSourceRefs.add(child.id);
          }
        } catch {
          // Non-fatal if Drive token isn't available when unlinking
        }
      }

      const { error: delErr } = await supabaseAdmin
        .from('google_drive_links')
        .delete()
        .eq('id', linkId);

      if (delErr) throw delErr;
    }

    // Clean up any indexed vectors in Zilliz and rows in ai_documents / ai_document_chunks
    let unindexedCount = 0;
    const refs = Array.from(candidateSourceRefs).filter(Boolean);
    if (refs.length > 0) {
      try {
        let docQuery = supabaseAdmin
          .from('ai_documents')
          .select('id, workspace_id')
          .in('source_ref', refs);
        if (workspaceIdForCleanup && linkId) {
          // The link's owner removed it: clear GodsEye's copy of this link (keyed by
          // the link id) and older copies keyed by the file id that are theirs.
          // Another person's link to the same file keeps its own copy.
          docQuery = docQuery
            .eq('workspace_id', workspaceIdForCleanup)
            .or(`source_ref.eq.${linkId},owner_id.eq.${user.id}`);
        } else {
          // No link named: only the caller's own indexed copies, never other people's or workspaces'.
          docQuery = docQuery.eq('owner_id', user.id);
        }
        const { data: matchingDocs } = await docQuery;
        for (const doc of matchingDocs || []) {
          if (await isDemoWorkspace(doc.workspace_id)) continue;
          try {
            await deleteDocumentVectors(doc.id, doc.workspace_id);
          } catch (zErr: any) {
            console.warn('[google-drive/files DELETE] Zilliz cleanup warning:', zErr?.message);
          }
          await supabaseAdmin.from('ai_documents').delete().eq('id', doc.id);
          unindexedCount++;
        }
      } catch (cleanupErr: any) {
        console.warn('[google-drive/files DELETE] AI index cleanup warning:', cleanupErr?.message);
      }
    }

    // Deleting the file itself from Google Drive is turned off with the Drive connection.
    // if (mode === 'delete' && fileId) {
    //   const { accessToken } = await getValidDriveTokenForUser(user.id);
    //   await deleteDriveFile(accessToken, fileId);
    // }

    return NextResponse.json({ ok: true, unindexedCount });
  } catch (err: any) {
    console.error('[google-drive/files DELETE] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete/unlink Drive item.' },
      { status: 500 }
    );
  }
}

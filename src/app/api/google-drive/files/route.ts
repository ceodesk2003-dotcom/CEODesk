import { NextRequest, NextResponse } from 'next/server';
import {
  createDriveSubfolder,
  deleteDriveFile,
  getAuthenticatedSupabaseUser,
  getValidDriveTokenForUser,
  listDriveFolderItems,
  listPublicDriveFolderItems,
  uploadFileToDriveFolder,
} from '../../../../lib/googleDriveServer';
import { supabaseAdmin } from '../../../../lib/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const folderId = request.nextUrl.searchParams.get('folderId');
    if (!folderId) {
      return NextResponse.json({ error: 'Missing folderId' }, { status: 400 });
    }

    let driveApiFiles: any[] = [];
    let hasDriveAuth = false;

    try {
      const { accessToken } = await getValidDriveTokenForUser(user.id);
      hasDriveAuth = true;
      driveApiFiles = await listDriveFolderItems(accessToken, folderId);
    } catch {
      // User may be in Link-Only mode or folder not created by this app (drive.file scope)
    }

    if (driveApiFiles.length > 0) {
      return NextResponse.json({ files: driveApiFiles, source: 'drive_api', isRestricted: false });
    }

    // Fallback: list public / Anyone-with-the-link folder contents via Google Drive embedded view
    const publicResult = await listPublicDriveFolderItems(folderId);
    return NextResponse.json({
      files: publicResult.files,
      source: 'public_embed',
      isRestricted: publicResult.isRestricted,
      hasDriveAuth,
    });
  } catch (err: any) {
    console.error('[google-drive/files GET] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to list Drive folder.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { accessToken } = await getValidDriveTokenForUser(user.id);
    const contentType = request.headers.get('content-type') || '';

    // 1) Multipart file upload
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      const folderId = (formData.get('folderId') as string | null) || undefined;

      if (!file) {
        return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const uploaded = await uploadFileToDriveFolder(accessToken, {
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        bytes,
        parentFolderId: folderId,
      });

      return NextResponse.json({ file: uploaded });
    }

    // 2) Create subfolder
    const body = await request.json();
    const name = String(body.name || '').trim();
    const parentFolderId = body.parentFolderId ? String(body.parentFolderId) : undefined;

    if (!name) {
      return NextResponse.json({ error: 'Folder name is required.' }, { status: 400 });
    }

    const folder = await createDriveSubfolder(accessToken, name, parentFolderId);
    return NextResponse.json({ folder });
  } catch (err: any) {
    console.error('[google-drive/files POST] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to create or upload in Google Drive.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const fileId = request.nextUrl.searchParams.get('fileId');
    const linkId = request.nextUrl.searchParams.get('linkId');
    const mode = request.nextUrl.searchParams.get('mode') || 'unlink';

    if (linkId) {
      const { data: linkRow, error: fetchErr } = await supabaseAdmin
        .from('google_drive_links')
        .select('id, workspace_id, user_id')
        .eq('id', linkId)
        .maybeSingle();

      if (fetchErr) throw fetchErr;
      if (!linkRow) {
        return NextResponse.json({ error: 'Document link not found.' }, { status: 404 });
      }

      let canUnlink = linkRow.user_id === user.id;
      if (!canUnlink && linkRow.workspace_id) {
        const [{ data: ws }, { data: member }] = await Promise.all([
          supabaseAdmin
            .from('workspaces')
            .select('ceo_uid')
            .eq('id', linkRow.workspace_id)
            .maybeSingle(),
          supabaseAdmin
            .from('workspace_members')
            .select('role')
            .eq('workspace_id', linkRow.workspace_id)
            .eq('user_id', user.id)
            .maybeSingle(),
        ]);
        if (
          ws?.ceo_uid === user.id ||
          member?.role === 'ceo' ||
          member?.role === 'owner' ||
          member?.role === 'admin'
        ) {
          canUnlink = true;
        }
      }

      if (!canUnlink) {
        return NextResponse.json(
          { error: 'Only the uploader or a workspace CEO/Admin can unlink this document.' },
          { status: 403 }
        );
      }

      const { error: delErr } = await supabaseAdmin
        .from('google_drive_links')
        .delete()
        .eq('id', linkId);

      if (delErr) throw delErr;
    }

    if (mode === 'delete' && fileId) {
      const { accessToken } = await getValidDriveTokenForUser(user.id);
      await deleteDriveFile(accessToken, fileId);
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('[google-drive/files DELETE] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete/unlink Drive item.' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import {
  createDriveSubfolder,
  deleteDriveFile,
  getAuthenticatedSupabaseUser,
  getValidDriveTokenForUser,
  listDriveFolderItems,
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

    const { accessToken } = await getValidDriveTokenForUser(user.id);
    const files = await listDriveFolderItems(accessToken, folderId);

    return NextResponse.json({ files });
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
      await supabaseAdmin
        .from('google_drive_links')
        .delete()
        .eq('id', linkId)
        .eq('user_id', user.id);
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

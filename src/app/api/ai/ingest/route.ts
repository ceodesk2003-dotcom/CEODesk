import { NextRequest, NextResponse } from 'next/server';
import {
  downloadDriveFileBytes,
  getAuthenticatedSupabaseUser,
  getValidDriveTokenForUser,
} from '@/lib/googleDriveServer';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { ingestDocument } from '@/lib/ai/ingestDocument';
import { isPdfFile, isSupportedTextFile } from '@/lib/ai/textProcessor';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function verifyWorkspaceMembership(workspaceId: string, userId: string): Promise<{
  isMember: boolean;
  role: string | null;
}> {
  if (!UUID_REGEX.test(workspaceId)) {
    return { isMember: false, role: null };
  }

  const [{ data: member }, { data: ws }] = await Promise.all([
    supabaseAdmin
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .maybeSingle(),
    supabaseAdmin
      .from('workspaces')
      .select('ceo_id')
      .eq('id', workspaceId)
      .maybeSingle(),
  ]);

  if (ws?.ceo_id === userId) {
    return { isMember: true, role: 'ceo' };
  }
  if (member) {
    return { isMember: true, role: member.role || 'member' };
  }
  return { isMember: false, role: null };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = request.nextUrl.searchParams.get('workspaceId');
    if (!workspaceId) {
      return NextResponse.json({ error: 'Missing workspaceId' }, { status: 400 });
    }

    const { isMember } = await verifyWorkspaceMembership(workspaceId, user.id);
    if (!isMember) {
      return NextResponse.json({ error: 'Forbidden: not a workspace member' }, { status: 403 });
    }

    const { data: docs, error } = await supabaseAdmin
      .from('ai_documents')
      .select(
        'id, workspace_id, document_name, source_type, source_ref, mime_type, visibility, department_id, project_id, owner_id, total_pages, indexing_status, error_message, created_at, updated_at'
      )
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ documents: docs || [] });
  } catch (err: any) {
    console.error('[ai/ingest GET] Error:', err?.message || err);
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch AI document statuses.' },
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

    const contentType = request.headers.get('content-type') || '';

    // Mode 1: Direct PDF file upload (multipart/form-data)
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      const workspaceId = String(formData.get('workspaceId') || '').trim();
      const visibility = String(formData.get('visibility') || 'company') as
        | 'company'
        | 'team'
        | 'project'
        | 'private';
      const departmentId = formData.get('departmentId')
        ? String(formData.get('departmentId'))
        : null;
      const projectId = formData.get('projectId')
        ? String(formData.get('projectId'))
        : null;

      if (!workspaceId) {
        return NextResponse.json({ error: 'Missing workspaceId' }, { status: 400 });
      }
      if (!file) {
        return NextResponse.json({ error: 'Missing PDF file' }, { status: 400 });
      }

      const { isMember } = await verifyWorkspaceMembership(workspaceId, user.id);
      if (!isMember) {
        return NextResponse.json(
          { error: 'Forbidden: you are not a member of this workspace.' },
          { status: 403 }
        );
      }

      const isSupported =
        isPdfFile(file.name, file.type) ||
        isSupportedTextFile(file.name, file.type);
      if (!isSupported) {
        return NextResponse.json(
          { error: 'Supported formats: PDF, TXT, MD, PY, JSON, CSV, TS, JS, SQL, YAML.' },
          { status: 400 }
        );
      }

      if (file.size > MAX_PDF_BYTES) {
        return NextResponse.json(
          { error: 'File exceeds the 20 MB size limit.' },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const fileBuffer = Buffer.from(arrayBuffer);

      const result = await ingestDocument({
        workspaceId,
        ownerId: user.id,
        documentName: file.name,
        pdfBuffer: fileBuffer,
        sourceType: 'upload',
        sourceRef: `upload:${user.id}:${file.name}`,
        mimeType: file.type || (isPdfFile(file.name, file.type) ? 'application/pdf' : 'text/plain'),
        visibility,
        departmentId,
        projectId,
      });

      return NextResponse.json({ ok: true, ...result });
    }

    // Mode 2: Index existing Google Drive PDF (application/json)
    const body = await request.json();
    const workspaceId = String(body.workspaceId || '').trim();
    const driveFileId = String(body.driveFileId || '').trim();
    const linkId = body.linkId ? String(body.linkId).trim() : null;
    const documentName = String(body.documentName || 'Google Drive Document.pdf').trim();
    const visibility = (body.visibility || 'company') as
      | 'company'
      | 'team'
      | 'project'
      | 'private';
    const departmentId = body.departmentId ? String(body.departmentId) : null;
    const projectId = body.projectId ? String(body.projectId) : null;

    if (!workspaceId || !driveFileId) {
      return NextResponse.json(
        { error: 'workspaceId and driveFileId are required.' },
        { status: 400 }
      );
    }

    const { isMember } = await verifyWorkspaceMembership(workspaceId, user.id);
    if (!isMember) {
      return NextResponse.json(
        { error: 'Forbidden: you are not a member of this workspace.' },
        { status: 403 }
      );
    }

    // Verify link exists in workspace if linkId provided
    if (linkId) {
      const { data: linkRow } = await supabaseAdmin
        .from('google_drive_links')
        .select('id, workspace_id, visibility, department_id, project_id, user_id')
        .eq('id', linkId)
        .eq('workspace_id', workspaceId)
        .maybeSingle();

      if (!linkRow) {
        return NextResponse.json(
          { error: 'Document link not found in this workspace.' },
          { status: 404 }
        );
      }
    }

    // Download PDF from Google Drive via user's connected OAuth token
    const { accessToken } = await getValidDriveTokenForUser(user.id);
    const fileBuffer = await downloadDriveFileBytes(accessToken, driveFileId);

    if (fileBuffer.length > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds the 20 MB size limit.' },
        { status: 400 }
      );
    }

    const mimeType = body.mimeType
      ? String(body.mimeType)
      : isPdfFile(documentName)
      ? 'application/pdf'
      : 'text/plain';

    const result = await ingestDocument({
      workspaceId,
      ownerId: user.id,
      documentName,
      pdfBuffer: fileBuffer,
      sourceType: 'google_drive',
      sourceRef: linkId || driveFileId,
      mimeType,
      visibility,
      departmentId,
      projectId,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err: any) {
    console.error('[ai/ingest POST] Error:', err?.message || err);
    return NextResponse.json(
      { error: err?.message || 'Failed to ingest PDF document.' },
      { status: 500 }
    );
  }
}

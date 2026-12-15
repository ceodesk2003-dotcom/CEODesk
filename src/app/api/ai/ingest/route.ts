import { NextRequest, NextResponse } from 'next/server';
import {
  downloadDriveFileBytes,
  getAuthenticatedSupabaseUser,
  getValidDriveTokenForUser,
} from '@/lib/googleDriveServer';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { ingestDocument } from '@/lib/ai/ingestDocument';
import {
  canUserAccessDocument,
  getUserWorkspaceAccessContext,
  validateDocumentScope,
} from '@/lib/ai/retrieveDocuments';
import { isPdfFile, isSupportedTextFile } from '@/lib/ai/textProcessor';
import { deleteDocumentVectors } from '@/lib/ai/zilliz';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function accessFor(workspaceId: string, userId: string) {
  if (!UUID_REGEX.test(workspaceId)) return null;
  const ctx = await getUserWorkspaceAccessContext(workspaceId, userId);
  return ctx.isMember ? ctx : null;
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

    const ctx = await accessFor(workspaceId, user.id);
    if (!ctx) {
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

    // Only documents this person may see, by the same rule GodsEye uses.
    const visible = (docs || []).filter((doc: any) =>
      canUserAccessDocument(doc, workspaceId, user.id, ctx)
    );
    return NextResponse.json({ documents: visible });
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

      if (!workspaceId) {
        return NextResponse.json({ error: 'Missing workspaceId' }, { status: 400 });
      }
      if (!file) {
        return NextResponse.json({ error: 'Missing PDF file' }, { status: 400 });
      }

      const ctx = await accessFor(workspaceId, user.id);
      if (!ctx) {
        return NextResponse.json(
          { error: 'Forbidden: you are not a member of this workspace.' },
          { status: 403 }
        );
      }
      const checked = validateDocumentScope(ctx, {
        visibility: formData.get('visibility') || 'company',
        departmentId: formData.get('departmentId'),
        projectId: formData.get('projectId'),
      });
      if ('error' in checked) {
        return NextResponse.json({ error: checked.error }, { status: 403 });
      }
      const { visibility, departmentId, projectId } = checked;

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

    if (!workspaceId || !driveFileId) {
      return NextResponse.json(
        { error: 'workspaceId and driveFileId are required.' },
        { status: 400 }
      );
    }

    const ctx = await accessFor(workspaceId, user.id);
    if (!ctx) {
      return NextResponse.json(
        { error: 'Forbidden: you are not a member of this workspace.' },
        { status: 403 }
      );
    }

    // A linked document is indexed with the link's own scope, never the one the
    // browser sends; an unlinked one must pass the same scope check as uploads.
    let scopeInput: { visibility?: unknown; departmentId?: unknown; projectId?: unknown } = {
      visibility: body.visibility || 'company',
      departmentId: body.departmentId,
      projectId: body.projectId,
    };
    if (linkId) {
      const { data: linkRow } = await supabaseAdmin
        .from('google_drive_links')
        .select('id, workspace_id, visibility, department_id, project_id, user_id')
        .eq('id', linkId)
        .eq('workspace_id', workspaceId)
        .maybeSingle();

      if (
        !linkRow ||
        !canUserAccessDocument(
          {
            workspace_id: linkRow.workspace_id,
            owner_id: linkRow.user_id,
            visibility: linkRow.visibility || 'company',
            department_id: linkRow.department_id || null,
            project_id: linkRow.project_id || null,
          },
          workspaceId,
          user.id,
          ctx
        )
      ) {
        return NextResponse.json(
          { error: 'Document link not found in this workspace.' },
          { status: 404 }
        );
      }
      // Stored scope, not re-validated against the indexer's own teams.
      scopeInput = {
        visibility: linkRow.visibility || 'company',
        departmentId: linkRow.department_id,
        projectId: linkRow.project_id,
      };
    }
    const visibility = (scopeInput.visibility as any) || 'company';
    const departmentId = scopeInput.departmentId ? String(scopeInput.departmentId) : null;
    const projectId = scopeInput.projectId ? String(scopeInput.projectId) : null;
    if (!linkId) {
      const checked = validateDocumentScope(ctx, scopeInput);
      if ('error' in checked) {
        return NextResponse.json({ error: checked.error }, { status: 403 });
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

/**
 * Removes a file that was added for GodsEye only (an upload, not a Drive link).
 * Only the person who added it, or the master admin / CEO, can remove it.
 */
export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = request.nextUrl.searchParams.get('id') || '';
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: 'Missing document id' }, { status: 400 });
    }

    const { data: doc, error } = await supabaseAdmin
      .from('ai_documents')
      .select('id, workspace_id, owner_id, source_type')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!doc || doc.source_type !== 'upload') {
      return NextResponse.json({ error: 'File not found.' }, { status: 404 });
    }

    const ctx = await accessFor(String(doc.workspace_id), user.id);
    if (!ctx || (doc.owner_id !== user.id && !ctx.isCeo)) {
      return NextResponse.json(
        { error: 'Only the person who added this file can remove it.' },
        { status: 403 }
      );
    }

    // The search copy first: if that fails, the file stays listed and can be removed again.
    await deleteDocumentVectors(doc.id, String(doc.workspace_id));
    await supabaseAdmin.from('ai_document_chunks').delete().eq('document_id', doc.id);
    const { error: delErr } = await supabaseAdmin.from('ai_documents').delete().eq('id', doc.id);
    if (delErr) throw delErr;

    return NextResponse.json({ removed: true });
  } catch (err: any) {
    console.error('[ai/ingest DELETE] Error:', err?.message || err);
    return NextResponse.json({ error: "Couldn't remove the file. Try again." }, { status: 500 });
  }
}

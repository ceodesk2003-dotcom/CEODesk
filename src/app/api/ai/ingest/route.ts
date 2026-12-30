import { NextRequest, NextResponse } from 'next/server';
import {
  // downloadDriveFileBytes,
  // getValidDriveTokenForUser,
  DriveFileNotPublicError,
  downloadPublicDriveFile,
  getAuthenticatedSupabaseUser,
} from '@/lib/googleDriveServer';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { DEMO_SAMPLE_DOC_LINK_ID } from '@/lib/demoSampleDoc';
import { ingestDocument } from '@/lib/ai/ingestDocument';
import {
  canUserAccessDocument,
  getUserWorkspaceAccessContext,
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

    // Files are no longer uploaded for GodsEye only: GodsEye reads Drive links
    // whose uploader chose it (below).
    if (contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        { error: 'Adding files for GodsEye only was removed. Add a Drive link in Docs instead.' },
        { status: 410 }
      );
    }

    // Let GodsEye read a Drive link added in Docs (application/json).
    // There is no Google Drive connection, so the file must be shared as
    // "Anyone with the link". Only the person who added the link decides
    // whether GodsEye reads it, or a manager for a link they can see (never
    // someone else's private link).
    const body = await request.json();
    const workspaceId = String(body.workspaceId || '').trim();
    const linkId = body.linkId ? String(body.linkId).trim() : '';

    if (!workspaceId || !UUID_REGEX.test(linkId)) {
      return NextResponse.json(
        { error: 'workspaceId and linkId are required.' },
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
    // In the demo GodsEye reads only the shared sample document; visitors' own links stay in their browser.
    const demoSample = ctx.isDemo && linkId === DEMO_SAMPLE_DOC_LINK_ID;
    if (ctx.isDemo && !demoSample) {
      return NextResponse.json({ error: 'Adding documents is turned off in the demo.' }, { status: 403 });
    }
    if (demoSample) {
      // Read once: any later call is a no-op, so no visitor can make it read again.
      const { data: already } = await supabaseAdmin
        .from('ai_documents')
        .select('id')
        .eq('workspace_id', workspaceId)
        .eq('source_ref', linkId)
        .limit(1);
      if (already && already.length) {
        return NextResponse.json({ ok: true, alreadyRead: true });
      }
    }

    const { data: linkRow } = await supabaseAdmin
      .from('google_drive_links')
      .select('id, workspace_id, name, mime_type, drive_file_id, visibility, department_id, project_id, user_id')
      .eq('id', linkId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    const linkDoc = linkRow
      ? {
          workspace_id: String(linkRow.workspace_id),
          owner_id: String(linkRow.user_id),
          visibility: linkRow.visibility || 'company',
          department_id: linkRow.department_id || null,
          project_id: linkRow.project_id || null,
        }
      : null;
    // A link the caller can't see is "not found", so nothing about it leaks.
    if (!linkRow || !linkRow.drive_file_id || !canUserAccessDocument(linkDoc!, workspaceId, user.id, ctx)) {
      return NextResponse.json(
        { error: 'Document link not found in this workspace.' },
        { status: 404 }
      );
    }
    if (!demoSample && linkRow.user_id !== user.id && !ctx.isCeo) {
      return NextResponse.json(
        { error: 'Only the person who added this document can choose whether GodsEye reads it.' },
        { status: 403 }
      );
    }

    // The link's own name and scope, never what the browser sends.
    const documentName = String(linkRow.name || 'Google Drive document');
    const visibility = (linkRow.visibility as any) || 'company';
    const departmentId = linkRow.department_id ? String(linkRow.department_id) : null;
    const projectId = linkRow.project_id ? String(linkRow.project_id) : null;

    // // Download PDF from Google Drive via user's connected OAuth token
    // const { accessToken } = await getValidDriveTokenForUser(user.id);
    // const fileBuffer = await downloadDriveFileBytes(accessToken, driveFileId);
    let fileBuffer: Buffer;
    let mimeType: string;
    try {
      const downloaded = await downloadPublicDriveFile(linkRow.drive_file_id, linkRow.mime_type);
      fileBuffer = downloaded.bytes;
      mimeType = downloaded.mimeType;
    } catch (err: any) {
      if (err instanceof DriveFileNotPublicError) {
        return NextResponse.json({ error: err.message }, { status: 400 });
      }
      throw err;
    }

    if (fileBuffer.length > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds the 20 MB size limit.' },
        { status: 400 }
      );
    }
    if (!isPdfFile(documentName, mimeType) && !isSupportedTextFile(documentName, mimeType)) {
      return NextResponse.json(
        { error: 'GodsEye can read PDFs, Google Docs, Sheets and Slides, and text files (TXT, MD, CSV, JSON and code).' },
        { status: 400 }
      );
    }

    const result = await ingestDocument({
      workspaceId,
      // The link's owner owns what GodsEye reads, whoever switched it on: the
      // owner rule ("you always see your own") must follow the link, or a
      // manager would own a member's file and the member could lose it.
      ownerId: String(linkRow.user_id),
      documentName,
      pdfBuffer: fileBuffer,
      sourceType: 'google_drive',
      sourceRef: linkRow.id,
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
 * Stops GodsEye reading a document: a Drive link in Docs (the link itself
 * stays in Docs), or a file added earlier through the removed GodsEye-only upload.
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
      .select('id, workspace_id, owner_id, source_type, visibility, department_id, project_id')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!doc || (doc.source_type !== 'upload' && doc.source_type !== 'google_drive')) {
      return NextResponse.json({ error: 'File not found.' }, { status: 404 });
    }

    const ctx = await accessFor(String(doc.workspace_id), user.id);
    // The demo's sample document is shared by every visitor: GodsEye keeps reading it.
    if (ctx?.isDemo) {
      return NextResponse.json(
        { error: 'Removing documents is turned off in the demo.' },
        { status: 403 }
      );
    }
    // The owner, or a manager for a document they can see (never someone's private one).
    if (
      !ctx ||
      (doc.owner_id !== user.id &&
        !(ctx.isCeo && canUserAccessDocument(doc as any, String(doc.workspace_id), user.id, ctx)))
    ) {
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

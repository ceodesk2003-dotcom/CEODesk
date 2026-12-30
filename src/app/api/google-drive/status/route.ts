import { NextRequest, NextResponse } from 'next/server';
// Google Drive connection is turned off (2026-12-17): this route lists and saves
// Drive links only. It no longer reads or returns anyone's Google token.
import {
  getAuthenticatedSupabaseUser,
  // getValidDriveTokenForUser,
} from '../../../../lib/googleDriveServer';
import { supabaseAdmin } from '../../../../lib/supabaseAdmin';
import {
  canUserAccessDocument,
  getUserWorkspaceAccessContext,
  validateDocumentScope,
} from '../../../../lib/ai/retrieveDocuments';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** GodsEye keeps its own copy of a document's scope; keep it in step with the link. */
async function syncIndexedDocumentScope(link: any) {
  if (!link?.id || !link.workspace_id) return;
  // GodsEye's copy is keyed by the link's id. Older copies were keyed by the
  // Drive file id: only this link owner's copy, so changing one person's link
  // never rescopes another person's link to the same file.
  const match = link.drive_file_id && link.user_id
    ? `source_ref.eq.${link.id},and(source_ref.eq.${link.drive_file_id},owner_id.eq.${link.user_id})`
    : `source_ref.eq.${link.id}`;
  const { error } = await supabaseAdmin
    .from('ai_documents')
    .update({
      visibility: link.visibility || 'company',
      department_id: link.department_id || null,
      project_id: link.project_id || null,
    })
    .eq('workspace_id', link.workspace_id)
    .or(match);
  if (error) console.warn('[google-drive/status] AI scope sync warning:', error.message);
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = request.nextUrl.searchParams.get('workspaceId') || '';
    if (!UUID_REGEX.test(workspaceId)) {
      return NextResponse.json({ error: 'Missing workspaceId' }, { status: 400 });
    }
    // One trip: who you are in the workspace, its links, and what GodsEye has read, side by side.
    const [ctx, linksResult, aiDocsResult] = await Promise.all([
      getUserWorkspaceAccessContext(workspaceId, user.id),
      supabaseAdmin
        .from('google_drive_links')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('is_folder', { ascending: false })
        .order('created_at', { ascending: false }),
      supabaseAdmin
        .from('ai_documents')
        .select(
          'id, workspace_id, document_name, source_type, source_ref, mime_type, visibility, department_id, project_id, owner_id, total_pages, indexing_status, error_message, created_at, updated_at'
        )
        .eq('workspace_id', workspaceId)
        .order('updated_at', { ascending: false }),
    ]);
    if (!ctx.isMember) {
      return NextResponse.json({ error: 'You are not a member of this workspace.' }, { status: 403 });
    }

    const connected = false;
    const googleEmail: string | null = null;
    const accessToken: string | null = null;
    // try {
    //   const valid = await getValidDriveTokenForUser(user.id);
    //   connected = true;
    //   googleEmail = valid.connection.google_email;
    //   accessToken = valid.accessToken;
    // } catch {
    //   connected = false;
    // }

    const { data: links, error: linksError } = linksResult;

    if (linksError) {
      if (linksError.code === 'PGRST205') {
        return NextResponse.json({
          connected,
          googleEmail,
          accessToken,
          links: [],
          migrationPending: true,
          userDepartmentIds: [],
          userProjectIds: [],
          isAdmin: false,
        });
      }
      throw linksError;
    }

    // Same rule GodsEye uses: managers see everything but private links,
    // others see company links, their teams', their projects' and their own.
    const visibleLinks = (links || []).filter((link: any) =>
      canUserAccessDocument(
        {
          workspace_id: link.workspace_id,
          owner_id: link.user_id,
          visibility: link.visibility || 'company',
          department_id: link.department_id || null,
          project_id: link.project_id || null,
        },
        workspaceId,
        user.id,
        ctx
      )
    );
    // GodsEye's copies, by the same rule (null if that table couldn't be read: the page then asks separately).
    const aiDocuments = aiDocsResult.error
      ? null
      : (aiDocsResult.data || []).filter((doc: any) =>
          canUserAccessDocument(doc, workspaceId, user.id, ctx)
        );
    const userDeptIds = ctx.userDeptIds;
    const userProjIds = ctx.userProjIds;
    const isAdmin = ctx.isCeo;

    return NextResponse.json({
      connected,
      googleEmail,
      accessToken,
      links: visibleLinks,
      aiDocuments,
      userDepartmentIds: Array.from(userDeptIds),
      userProjectIds: Array.from(userProjIds),
      isAdmin,
    });
  } catch (err: any) {
    console.error('[google-drive/status GET] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to load Google Drive status.' },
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

    const body = await request.json();
    const workspaceId: string = String(body.workspaceId || '');
    const items = Array.isArray(body.items) ? body.items : [];

    if (!UUID_REGEX.test(workspaceId)) {
      return NextResponse.json({ error: 'Missing workspaceId' }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: 'No items provided.' }, { status: 400 });
    }
    const ctx = await getUserWorkspaceAccessContext(workspaceId, user.id);
    if (!ctx.isMember) {
      return NextResponse.json({ error: 'You are not a member of this workspace.' }, { status: 403 });
    }
    if (ctx.isDemo) {
      return NextResponse.json({ error: 'Adding documents is turned off in the demo.' }, { status: 403 });
    }

    const saved = [];
    for (const item of items) {
      const isFolder =
        Boolean(item.isFolder) ||
        item.mimeType === 'application/vnd.google-apps.folder';

      const scope = item.scope || (item.departmentId ? 'team' : item.projectId ? 'project' : 'company');
      const checked = validateDocumentScope(ctx, {
        visibility: item.visibility || (scope === 'team' ? 'team' : scope === 'project' ? 'project' : 'company'),
        departmentId: item.departmentId,
        projectId: item.projectId,
      });
      if ('error' in checked) {
        return NextResponse.json({ error: checked.error }, { status: 403 });
      }
      const { visibility, departmentId, projectId } = checked;
      const uploaderName = item.uploaderName || user.email?.split('@')[0] || 'User';

      const basePayload: any = {
        workspace_id: workspaceId,
        user_id: user.id,
        drive_folder_id: isFolder ? item.id : null,
        drive_file_id: isFolder ? null : item.id,
        name: item.name || 'Untitled',
        mime_type: item.mimeType || null,
        is_folder: isFolder,
        web_view_link: item.webViewLink || item.url || null,
        icon_link: item.iconLink || item.iconUrl || null,
      };

      const fullPayload = {
        ...basePayload,
        scope,
        visibility,
        department_id: departmentId,
        project_id: projectId,
        uploader_name: uploaderName,
      };

      // The same Drive file may already be linked here, by you or by others.
      const { data: sameFile } = await supabaseAdmin
        .from('google_drive_links')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq(isFolder ? 'drive_folder_id' : 'drive_file_id', item.id);
      const rows = sameFile || [];
      const existing = rows.find((r: any) => r.user_id === user.id);
      // Someone else's link is never changed from here (not even by a manager;
      // they use Access, for links they can see). If you can see it, it's
      // already in your Docs; if you can't (their private or team link), you
      // get your own link with your own scope, and nothing about theirs leaks.
      const visibleOther = existing
        ? null
        : rows.find(
            (r: any) =>
              canUserAccessDocument(
                {
                  workspace_id: r.workspace_id,
                  owner_id: r.user_id,
                  visibility: r.visibility || 'company',
                  department_id: r.department_id || null,
                  project_id: r.project_id || null,
                },
                workspaceId,
                user.id,
                ctx
              )
          );
      if (visibleOther) {
        saved.push({ ...visibleOther, already_added: true });
        continue;
      }

      if (existing) {
        const { data: updated } = await supabaseAdmin
          .from('google_drive_links')
          .update({
            scope: scope || existing.scope,
            visibility: visibility || existing.visibility || 'company',
            department_id: departmentId ?? existing.department_id,
            project_id: projectId ?? existing.project_id,
            name: item.name || existing.name,
          })
          .eq('id', existing.id)
          .select('*')
          .single();
        if (updated) await syncIndexedDocumentScope(updated);
        saved.push(updated || existing);
      } else {
        // Try insert with hierarchy & visibility columns first, fallback if columns not yet migrated
        let inserted = null;
        const res = await supabaseAdmin
          .from('google_drive_links')
          .insert(fullPayload)
          .select('*')
          .single();

        if (res.error && res.error.message?.includes('column')) {
          const fallbackRes = await supabaseAdmin
            .from('google_drive_links')
            .insert({
              ...basePayload,
              scope,
              department_id: departmentId,
              project_id: projectId,
              uploader_name: uploaderName,
            })
            .select('*')
            .single();
          if (fallbackRes.error && fallbackRes.error.message?.includes('column')) {
            const basicRes = await supabaseAdmin
              .from('google_drive_links')
              .insert(basePayload)
              .select('*')
              .single();
            if (basicRes.error) throw basicRes.error;
            inserted = basicRes.data;
          } else if (fallbackRes.error) {
            throw fallbackRes.error;
          } else {
            inserted = fallbackRes.data;
          }
        } else if (res.error) {
          throw res.error;
        } else {
          inserted = res.data;
        }
        saved.push(inserted);
      }
    }

    return NextResponse.json({ links: saved });
  } catch (err: any) {
    console.error('[google-drive/status POST] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to save selected Drive items.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, scope, visibility, departmentId, projectId, name } = body;
    if (!id) {
      return NextResponse.json({ error: 'Missing link id' }, { status: 400 });
    }

    const { data: link, error: linkErr } = await supabaseAdmin
      .from('google_drive_links')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (linkErr) throw linkErr;
    if (!link) {
      return NextResponse.json({ error: 'Document link not found.' }, { status: 404 });
    }

    const ctx = await getUserWorkspaceAccessContext(String(link.workspace_id), user.id);
    // The demo's sample document is shared by every visitor, so nobody may change it.
    if (ctx.isDemo) {
      return NextResponse.json(
        { error: 'Changing documents is turned off in the demo.' },
        { status: 403 }
      );
    }
    const canSee = canUserAccessDocument(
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
    // A link you can't see is "not found" (so someone's private link stays hidden).
    if (!canSee) {
      return NextResponse.json({ error: 'Document link not found.' }, { status: 404 });
    }
    // The owner, or a manager for a link they can see.
    if (!ctx.isMember || (link.user_id !== user.id && !ctx.isCeo)) {
      return NextResponse.json(
        { error: 'Only the person who added this document can change it.' },
        { status: 403 }
      );
    }

    const checked = validateDocumentScope(ctx, {
      visibility: visibility !== undefined ? visibility : link.visibility,
      departmentId: departmentId !== undefined ? departmentId : link.department_id,
      projectId: projectId !== undefined ? projectId : link.project_id,
    });
    if ('error' in checked) {
      return NextResponse.json({ error: checked.error }, { status: 403 });
    }

    const updates: any = {};
    if (scope !== undefined) updates.scope = scope;
    if (visibility !== undefined) updates.visibility = checked.visibility;
    if (departmentId !== undefined) updates.department_id = checked.departmentId;
    if (projectId !== undefined) updates.project_id = checked.projectId;
    if (name !== undefined) updates.name = name;

    const { data, error } = await supabaseAdmin
      .from('google_drive_links')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    await syncIndexedDocumentScope(data);
    return NextResponse.json({ link: data });
  } catch (err: any) {
    console.error('[google-drive/status PATCH] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to update document structure.' },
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

    // Connecting Google Drive is turned off, so there is nothing to disconnect.
    // await supabaseAdmin
    //   .from('google_drive_connections')
    //   .delete()
    //   .eq('user_id', user.id);
    //
    // return NextResponse.json({ disconnected: true });
    return NextResponse.json(
      { error: 'Google Drive connection is turned off.' },
      { status: 410 }
    );
  } catch (err: any) {
    console.error('[google-drive/status DELETE] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to disconnect Google Drive.' },
      { status: 500 }
    );
  }
}

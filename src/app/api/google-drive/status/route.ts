import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthenticatedSupabaseUser,
  getValidDriveTokenForUser,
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

    const workspaceId = request.nextUrl.searchParams.get('workspaceId') || 'default';

    let connected = false;
    let googleEmail: string | null = null;
    let accessToken: string | null = null;

    try {
      const valid = await getValidDriveTokenForUser(user.id);
      connected = true;
      googleEmail = valid.connection.google_email;
      accessToken = valid.accessToken;
    } catch {
      connected = false;
    }

    const { data: links, error: linksError } = await supabaseAdmin
      .from('google_drive_links')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('is_folder', { ascending: false })
      .order('created_at', { ascending: false });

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

    // Determine user's departments, projects, and role in this workspace
    const [{ data: deptRows }, { data: projRows }, { data: wsMember }, { data: allProjects }] = await Promise.all([
      supabaseAdmin
        .from('department_members')
        .select('department_id')
        .eq('workspace_id', workspaceId)
        .eq('user_id', user.id),
      supabaseAdmin
        .from('project_members')
        .select('project_id')
        .eq('workspace_id', workspaceId)
        .eq('user_id', user.id),
      supabaseAdmin
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', workspaceId)
        .eq('user_id', user.id)
        .maybeSingle(),
      supabaseAdmin
        .from('projects')
        .select('id, department_id')
        .eq('workspace_id', workspaceId),
    ]);

    const userDeptIds = new Set((deptRows || []).map((r: any) => r.department_id).filter(Boolean));
    const userProjIds = new Set((projRows || []).map((r: any) => r.project_id).filter(Boolean));
    // Only workspace owner / CEO gets unrestricted access across all teams & projects;
    // team admins are scoped to their own teams/projects + company-wide docs.
    const isAdmin = wsMember?.role === 'owner' || wsMember?.role === 'ceo';

    const projDeptMap: Record<string, string> = {};
    (allProjects || []).forEach((p: any) => {
      if (p.id && p.department_id) projDeptMap[p.id] = p.department_id;
    });

    // Enforce Visibility Restrictions:
    // - Admin: full access
    // - Uploader: always sees their own uploads
    // - Company: visible to all workspace members
    // - Team: restricted to members of that department
    // - Project: restricted to project members or teams involved in that project
    // - Private: strictly uploader only
    const visibleLinks = (links || []).filter((link: any) => {
      if (isAdmin) return true;
      if (link.user_id === user.id) return true;

      const visibility = link.visibility || 'company';
      if (visibility === 'company') return true;
      if (visibility === 'team') {
        return link.department_id && userDeptIds.has(link.department_id);
      }
      if (visibility === 'project') {
        if (!link.project_id) return false;
        const isDirectMember = userProjIds.has(link.project_id);
        const isTeamInvolved = projDeptMap[link.project_id] && userDeptIds.has(projDeptMap[link.project_id]);
        return Boolean(isDirectMember || isTeamInvolved);
      }
      if (visibility === 'private') {
        return link.user_id === user.id;
      }
      return true;
    });

    return NextResponse.json({
      connected,
      googleEmail,
      accessToken,
      links: visibleLinks,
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
    const workspaceId: string = body.workspaceId || 'default';
    const items = Array.isArray(body.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json({ error: 'No items provided.' }, { status: 400 });
    }

    const saved = [];
    for (const item of items) {
      const isFolder =
        Boolean(item.isFolder) ||
        item.mimeType === 'application/vnd.google-apps.folder';

      const scope = item.scope || (item.departmentId ? 'team' : item.projectId ? 'project' : 'company');
      const visibility = item.visibility || (scope === 'company' ? 'company' : scope === 'team' ? 'team' : scope === 'project' ? 'project' : 'company');
      const departmentId = item.departmentId || null;
      const projectId = item.projectId || null;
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

      const { data: existing } = await supabaseAdmin
        .from('google_drive_links')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq(isFolder ? 'drive_folder_id' : 'drive_file_id', item.id)
        .maybeSingle();

      if (existing) {
        // Update scope/visibility/department/project if provided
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

    const updates: any = {};
    if (scope !== undefined) updates.scope = scope;
    if (visibility !== undefined) updates.visibility = visibility;
    if (departmentId !== undefined) updates.department_id = departmentId;
    if (projectId !== undefined) updates.project_id = projectId;
    if (name !== undefined) updates.name = name;

    const { data, error } = await supabaseAdmin
      .from('google_drive_links')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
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

    await supabaseAdmin
      .from('google_drive_connections')
      .delete()
      .eq('user_id', user.id);

    return NextResponse.json({ disconnected: true });
  } catch (err: any) {
    console.error('[google-drive/status DELETE] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to disconnect Google Drive.' },
      { status: 500 }
    );
  }
}

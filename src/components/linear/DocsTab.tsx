'use client';

import React, { useMemo, useState } from 'react';
import { Box } from '@mui/joy';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useWorkspaceDocs, reloadWorkspaceDocs, openDocument, type WorkspaceDoc } from '../../lib/linkedDocs';
import { readJson } from '@/lib/utils';
import Row from '../ui/Row';
import EmptyState from '../ui/EmptyState';
import TextButton from '../ui/TextButton';
import { RowListSkeleton } from './ShimmerSkeleton';
import AddDriveLinkModal from './drive/AddDriveLinkModal';
import { getFileTypeIcon, getFileTypeMeta, type LinkedDriveItem } from './drive/driveShared';
import { addDemoVisitDoc, useDemoVisitDocs } from '../../lib/demoDocsVisit';

const sameYear = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
const otherYear = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
function addedOn(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return (d.getFullYear() === new Date().getFullYear() ? sameYear : otherYear).format(d);
}

async function authHeaders(contentType?: string): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (contentType) headers['Content-Type'] = contentType;
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`;
  } catch {
    // The request still carries the cookie session.
  }
  return headers;
}

/**
 * A team's or project's Docs tab: the docs filed under it that you may see,
 * newest first. A row opens the file in Google Drive. "Add a doc" opens the
 * same form as the Docs page, with this team or project already chosen.
 */
export default function DocsTab({
  scope,
  name,
  departments,
  projects,
  members = [],
}: {
  /** A team (teamId) or a project (projectId, with the team it belongs to, if any). */
  scope: { teamId: string } | { projectId: string; projectTeamId?: string | null };
  /** The team's or project's name, for the empty line. */
  name: string;
  departments: any[];
  projects: any[];
  /** To name who added each doc (the saved name may be an email's first part). */
  members?: any[];
}) {
  const { currentWorkspace, user } = useAuth();
  const toast = useToast();
  const workspaceId = currentWorkspace?.id;
  const { status, docs: savedDocs, myTeamIds, myProjectIds, isAdmin, retry } = useWorkspaceDocs(workspaceId);
  // Demo: docs this visitor added live in their browser only; they show here as on the Docs page.
  const isDemo = Boolean(currentWorkspace?.isDemo);
  const visitDocs = useDemoVisitDocs(isDemo);
  const docs = useMemo<WorkspaceDoc[]>(
    () =>
      visitDocs.length === 0
        ? savedDocs
        : [
            ...savedDocs,
            ...visitDocs.map((l) => ({
              id: l.id,
              name: l.name,
              isFolder: Boolean(l.is_folder),
              url: l.web_view_link || null,
              mimeType: l.mime_type || null,
              visibility: l.visibility || 'company',
              departmentId: l.department_id || null,
              projectId: l.project_id || null,
              addedBy: l.uploader_name || null,
              addedById: l.user_id || null,
              addedAt: l.created_at || null,
            })),
          ],
    [savedDocs, visitDocs]
  );
  const [adding, setAdding] = useState(false);

  const teamId = 'teamId' in scope ? scope.teamId : null;
  const projectId = 'projectId' in scope ? scope.projectId : null;
  const projectTeamId = 'projectId' in scope ? scope.projectTeamId || null : null;

  const here = useMemo(
    () =>
      docs
        .filter((d) => (teamId ? d.departmentId === teamId : d.projectId === projectId))
        .sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '')),
    [docs, teamId, projectId]
  );

  // The same rule the server uses when a doc is filed: admins anywhere, others
  // under their own teams and the projects they or their teams work on.
  const canAdd =
    status === 'ready' &&
    (isAdmin ||
      (teamId
        ? myTeamIds.includes(teamId)
        : Boolean(projectId && (myProjectIds.includes(projectId) || (projectTeamId && myTeamIds.includes(projectTeamId))))));

  // Where the form may file docs: the same lists the Docs page offers.
  const myDepartments = useMemo(
    () => (isAdmin ? departments : departments.filter((d) => myTeamIds.includes(d.id))),
    [isAdmin, departments, myTeamIds]
  );
  const myProjects = useMemo(
    () =>
      isAdmin
        ? projects
        : projects.filter((p) => myProjectIds.includes(p.id) || (p.department_id && myTeamIds.includes(p.department_id))),
    [isAdmin, projects, myProjectIds, myTeamIds]
  );

  const nameOf = (doc: WorkspaceDoc) => {
    const m = doc.addedById ? members.find((x) => x.uid === doc.addedById) : null;
    return m?.name || doc.addedBy;
  };

  const open = (doc: WorkspaceDoc) => {
    if (doc.url) window.open(doc.url, '_blank', 'noopener,noreferrer');
    else openDocument({ id: doc.id, name: doc.name });
  };

  // The uploader ticked "Let GodsEye read it": the same request the Docs page sends.
  const readByGodsEye = async (link: LinkedDriveItem) => {
    if (!workspaceId) return;
    try {
      const res = await fetch('/api/ai/ingest', {
        method: 'POST',
        headers: await authHeaders('application/json'),
        credentials: 'include',
        body: JSON.stringify({ workspaceId, linkId: link.id }),
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || "GodsEye couldn't read this file. Try again from Docs.");
      toast.success(`GodsEye can now read “${link.name}”.`);
    } catch (err) {
      toast.error(err, `GodsEye couldn't read “${link.name}”. Try again from Docs.`);
    }
  };

  return (
    <Box sx={{ maxWidth: 820 }}>
      {canAdd && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <TextButton onClick={() => setAdding(true)}>Add a doc</TextButton>
        </Box>
      )}

      {status === 'loading' && <RowListSkeleton rows={3} avatar={false} />}
      {status === 'error' && (
        <EmptyState actionLabel="Try again" onAction={retry}>
          Docs didn’t load. Check your connection and try again.
        </EmptyState>
      )}
      {status === 'ready' &&
        (here.length === 0 ? (
          <EmptyState>No docs in {name} yet.</EmptyState>
        ) : (
          here.map((doc) => (
            <Row
              key={doc.id}
              hang={false}
              icon={getFileTypeIcon(doc.isFolder ? 'application/vnd.google-apps.folder' : doc.mimeType, doc.name)}
              title={doc.name}
              meta={[nameOf(doc) ? `Added by ${nameOf(doc)}` : null, addedOn(doc.addedAt)]}
              side={doc.isFolder ? 'Folder' : getFileTypeMeta(doc.mimeType || '').label}
              onClick={() => open(doc)}
              ariaLabel={doc.url ? `${doc.name}, opens in Google Drive` : doc.name}
            />
          ))
        ))}

      {workspaceId && (
        <AddDriveLinkModal
          open={adding}
          onClose={() => setAdding(false)}
          workspaceId={workspaceId}
          getAuthHeaders={authHeaders}
          reload={() => reloadWorkspaceDocs(workspaceId)}
          onSuccess={(message) => toast.success(message)}
          onReadByGodsEye={readByGodsEye}
          defaultVisibility={teamId ? 'team' : 'project'}
          defaultDepartmentId={teamId || ''}
          defaultProjectId={projectId || ''}
          myDepartments={myDepartments}
          myProjects={myProjects}
          saveLocally={
            isDemo
              ? (item) => {
                  addDemoVisitDoc({ ...item, user_id: user?.id || null, uploader_name: user?.name || null });
                }
              : undefined
          }
        />
      )}
    </Box>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, Modal, ModalDialog, Typography } from '@mui/joy';
import { linearTokens, primaryButtonSx } from '../../../theme/linearTheme';
import TextButton from '../../ui/TextButton';
import { readJson } from '@/lib/utils';
import { type DocumentVisibility, type DriveFileEntry } from './driveShared';
import DriveAccessSelector from './DriveAccessSelector';

type MoveDocumentModalProps = {
  open: boolean;
  /** The linked document whose access is being changed. */
  target: DriveFileEntry | null;
  onClose: () => void;
  getAuthHeaders: (contentType?: string) => Promise<Record<string, string>>;
  /** Reloads the document list after a change. */
  reload: (options?: { silent?: boolean }) => Promise<void>;
  onSuccess: (message: string) => void;
  onError: (message: string | null) => void;
  myDepartments: any[];
  myProjects: any[];
  departmentsList: any[];
  projectsList: any[];
  /** Demo: a doc the visitor added changes in their browser only, never on the server. */
  saveLocally?: (
    linkId: string,
    change: { scope: 'company' | 'team' | 'project'; visibility: DocumentVisibility; department_id: string | null; project_id: string | null }
  ) => boolean;
}

/** Changes who can access a linked Drive document (company, team, project or private). */
export default function MoveDocumentModal({
  open: moveModalOpen,
  target: moveTarget,
  onClose,
  getAuthHeaders,
  reload: loadStatus,
  onSuccess: setSuccessMsg,
  onError: setErrorMsg,
  myDepartments,
  myProjects,
  departmentsList,
  projectsList,
  saveLocally,
}: MoveDocumentModalProps) {
  const [moveVisibility, setMoveVisibility] = useState<DocumentVisibility>('company');
  const [moveDepartmentId, setMoveDepartmentId] = useState<string>('');
  const [moveProjectId, setMoveProjectId] = useState<string>('');
  const [moving, setMoving] = useState(false);

  const setMoveModalOpen = (next: boolean) => {
    if (!next) onClose();
  };

  // Start from the document's current access whenever the dialog opens.
  useEffect(() => {
    if (!moveModalOpen || !moveTarget) return;
    const vis = moveTarget.visibility || (moveTarget.scope as DocumentVisibility) || 'company';
    setMoveVisibility(vis);
    setMoveDepartmentId(moveTarget.departmentId || myDepartments[0]?.id || departmentsList[0]?.id || '');
    setMoveProjectId(moveTarget.projectId || myProjects[0]?.id || projectsList[0]?.id || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when a new target opens
  }, [moveModalOpen, moveTarget]);

  const handleSaveMove = async () => {
    if (!moveTarget?.linkId) return;
    setMoving(true);
    setErrorMsg(null);
    try {
      const scope =
        moveVisibility === 'company'
          ? 'company'
          : moveVisibility === 'team'
          ? 'team'
          : moveVisibility === 'project'
          ? 'project'
          : 'company';

      const departmentId = moveVisibility === 'team' ? moveDepartmentId : null;
      const projectId = moveVisibility === 'project' ? moveProjectId : null;
      const savedHere = saveLocally?.(moveTarget.linkId, {
        scope,
        visibility: moveVisibility,
        department_id: departmentId,
        project_id: projectId,
      });
      if (!savedHere) {
        const headers = await getAuthHeaders('application/json');
        const res = await fetch('/api/google-drive/status', {
          method: 'PATCH',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            id: moveTarget.linkId,
            scope,
            visibility: moveVisibility,
            departmentId,
            projectId,
          }),
        });
        const data = await readJson(res);
        if (!res.ok) throw new Error(data.error || 'Failed to update document structure.');

        await loadStatus({ silent: true });
      }
      setMoveModalOpen(false);
      const who = { company: 'everyone', team: 'one team', project: 'one project', private: 'only you' }[moveVisibility] || 'everyone';
      setSuccessMsg(`${moveTarget?.name || 'The document'} is now visible to ${who}.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not update document location.');
    } finally {
      setMoving(false);
    }
  };

  // Same call shape the dialog markup already uses.
  const renderAccessSelector = (
    currentVis: DocumentVisibility,
    onChangeVis: (vis: DocumentVisibility) => void,
    selectedDeptId: string,
    onChangeDeptId: (id: string) => void,
    selectedProjId: string,
    onChangeProjId: (id: string) => void
  ) => (
    <DriveAccessSelector
      visibility={currentVis}
      onChangeVisibility={onChangeVis}
      departmentId={selectedDeptId}
      onChangeDepartment={onChangeDeptId}
      projectId={selectedProjId}
      onChangeProject={onChangeProjId}
      myDepartments={myDepartments}
      myProjects={myProjects}
    />
  );

  return (
    <Modal open={moveModalOpen} onClose={() => !moving && setMoveModalOpen(false)}>
      <ModalDialog aria-labelledby="doc-access-title" sx={{ width: 'min(460px, 92vw)', p: 3, gap: 0 }}>
        <Typography
          id="doc-access-title"
          component="h2"
          sx={{
            fontSize: linearTokens.typography.fontSize.large,
            fontWeight: linearTokens.typography.weights.medium,
            color: linearTokens.colors.textPrimary,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          Who can see {moveTarget?.name || 'this'}
        </Typography>
        <Typography sx={{ mt: 0.5, mb: 3, fontSize: linearTokens.typography.fontSize.regular, color: linearTokens.colors.textTertiary }}>
          This only changes who sees it in CEODesk, not its sharing in Google Drive.
        </Typography>

        {renderAccessSelector(
          moveVisibility,
          setMoveVisibility,
          moveDepartmentId,
          setMoveDepartmentId,
          moveProjectId,
          setMoveProjectId
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1, mt: 2 }}>
          <TextButton onClick={() => setMoveModalOpen(false)} disabled={moving}>
            Cancel
          </TextButton>
          <Button size="sm" loading={moving} onClick={handleSaveMove} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
            Save
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, IconButton, Modal, ModalDialog, Typography } from '@mui/joy';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { linearTokens } from '../../../theme/linearTheme';
import { readJson } from '@/lib/utils';
import { VISIBILITY_CONFIG, type DocumentVisibility, type DriveFileEntry } from './driveShared';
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

      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/google-drive/status', {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          id: moveTarget.linkId,
          scope,
          visibility: moveVisibility,
          departmentId: moveVisibility === 'team' ? moveDepartmentId : null,
          projectId: moveVisibility === 'project' ? moveProjectId : null,
        }),
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || 'Failed to update document structure.');

      await loadStatus({ silent: true });
      setMoveModalOpen(false);
      const destName = VISIBILITY_CONFIG[moveVisibility]?.label || 'Workspace';
      setSuccessMsg(`✓ Updated access to "${destName}".`);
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
    <Modal open={moveModalOpen} onClose={() => setMoveModalOpen(false)}>
      <ModalDialog
        sx={{
          outline: 'none',
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          borderRadius: linearTokens.radii.lg,
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
          maxWidth: 480,
          width: '92vw',
          p: 2.5,
          color: '#ffffff',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShieldOutlinedIcon sx={{ fontSize: 20, color: '#10b981' }} />
            <Typography level="title-md" sx={{ color: '#ffffff', fontWeight: 600 }}>
              Access &amp; Location
            </Typography>
          </Box>
          <IconButton aria-label="Close"
            size="sm"
            variant="plain"
            onClick={() => setMoveModalOpen(false)}
            sx={{ color: linearTokens.colors.textTertiary, '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' } }}
          >
            <CloseRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, mb: 2 }}>
          Configure who can access &quot;{moveTarget?.name}&quot; across the workspace.
        </Typography>

        {renderAccessSelector(
          moveVisibility,
          setMoveVisibility,
          moveDepartmentId,
          setMoveDepartmentId,
          moveProjectId,
          setMoveProjectId
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
          <Button
            variant="outlined"
            size="sm"
            onClick={() => setMoveModalOpen(false)}
            sx={{
              color: '#ffffff',
              borderColor: linearTokens.colors.borderSubtle,
              bgcolor: 'transparent',
              fontWeight: 500,
              borderRadius: linearTokens.radii.sm,
              '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' },
            }}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            loading={moving}
            onClick={handleSaveMove}
            sx={{
              bgcolor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              px: 2.5,
              borderRadius: linearTokens.radii.sm,
              border: 'none',
              '&:hover': { bgcolor: '#e6e6e6' },
            }}
          >
            Save Access
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

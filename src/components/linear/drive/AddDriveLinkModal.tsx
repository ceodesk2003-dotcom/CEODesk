'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, Input, Modal, ModalDialog, Typography } from '@mui/joy';
import { linearTokens, primaryButtonSx } from '../../../theme/linearTheme';
import TextButton from '../../ui/TextButton';
import { readJson } from '@/lib/utils';
import { getFileTypeMeta, type DocumentVisibility } from './driveShared';
import DriveAccessSelector from './DriveAccessSelector';

type AddDriveLinkModalProps = {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  getAuthHeaders: (contentType?: string) => Promise<Record<string, string>>;
  /** Reloads the document list after a link is added. */
  reload: (options?: { silent?: boolean }) => Promise<void>;
  onSuccess: (message: string) => void;
  /** Access level and team/project preselected when the dialog opens. */
  defaultVisibility: DocumentVisibility;
  defaultDepartmentId: string;
  defaultProjectId: string;
  myDepartments: any[];
  myProjects: any[];
}

/** Paste a Google Drive link, check it, choose who can see it, and add it to the workspace. */
export default function AddDriveLinkModal({
  open: addLinkOpen,
  onClose,
  workspaceId,
  getAuthHeaders,
  reload: loadStatus,
  onSuccess: setSuccessMsg,
  defaultVisibility,
  defaultDepartmentId,
  defaultProjectId,
  myDepartments,
  myProjects,
}: AddDriveLinkModalProps) {
  const [linkUrl, setLinkUrl] = useState('');
  const [checkingLink, setCheckingLink] = useState(false);
  const [savingLink, setSavingLink] = useState(false);
  const [linkCheckError, setLinkCheckError] = useState<string | null>(null);
  const [inspectedLink, setInspectedLink] = useState<{
    driveId: string;
    isFolder: boolean;
    mimeType: string;
    webViewLink: string;
    isPublic: boolean;
    title: string;
    reason: string | null;
  } | null>(null);
  const [customLinkTitle, setCustomLinkTitle] = useState('');
  const [addLinkVisibility, setAddLinkVisibility] = useState<DocumentVisibility>('company');
  const [addLinkDepartmentId, setAddLinkDepartmentId] = useState<string>('');
  const [addLinkProjectId, setAddLinkProjectId] = useState<string>('');

  const setAddLinkOpen = (next: boolean) => {
    if (!next) onClose();
  };

  // Preselect access based on the tab the dialog was opened from.
  useEffect(() => {
    if (!addLinkOpen) return;
    setAddLinkVisibility(defaultVisibility);
    setAddLinkDepartmentId(defaultDepartmentId);
    setAddLinkProjectId(defaultProjectId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- apply defaults only when the dialog opens
  }, [addLinkOpen]);

  const resetAddLinkModal = () => {
    setAddLinkOpen(false);
    setLinkUrl('');
    setLinkCheckError(null);
    setInspectedLink(null);
    setCustomLinkTitle('');
  };

  const handleInspectLink = async () => {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      setLinkCheckError('Paste a link to a Google Drive file or folder.');
      return;
    }
    setCheckingLink(true);
    setLinkCheckError(null);
    try {
      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/google-drive/inspect-link', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data.error || 'Could not inspect this link.');
      }
      setInspectedLink(data);
      setCustomLinkTitle(data.title || '');
    } catch (err: any) {
      setInspectedLink(null);
      setLinkCheckError(err?.message || 'Failed to check Google Drive link.');
    } finally {
      setCheckingLink(false);
    }
  };

  const handleSaveInspectedLink = async () => {
    if (!inspectedLink) return;
    setSavingLink(true);
    setLinkCheckError(null);
    try {
      const finalTitle = customLinkTitle.trim() || inspectedLink.title;
      const targetScope =
        addLinkVisibility === 'company'
          ? 'company'
          : addLinkVisibility === 'team'
          ? 'team'
          : addLinkVisibility === 'project'
          ? 'project'
          : 'company';

      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/google-drive/status', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          workspaceId,
          items: [
            {
              id: inspectedLink.driveId,
              name: finalTitle,
              mimeType: inspectedLink.mimeType,
              isFolder: inspectedLink.isFolder,
              webViewLink: inspectedLink.webViewLink,
              scope: targetScope,
              visibility: addLinkVisibility,
              departmentId: addLinkVisibility === 'team' ? addLinkDepartmentId : null,
              projectId: addLinkVisibility === 'project' ? addLinkProjectId : null,
            },
          ],
        }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save Drive link.');
      }
      resetAddLinkModal();
      await loadStatus({ silent: true });
      setSuccessMsg(`${finalTitle} was added to Docs.`);
    } catch (err: any) {
      setLinkCheckError(err?.message || 'Could not save Drive link.');
    } finally {
      setSavingLink(false);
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

  const t = linearTokens;
  const typeWord = inspectedLink
    ? ({ 'Google Doc': 'A doc', 'Google Sheet': 'A sheet', 'Google Slides': 'Slides', 'PDF Document': 'A PDF', Folder: 'A folder', Image: 'An image' } as Record<string, string>)[
        getFileTypeMeta(inspectedLink.mimeType).label
      ] || 'A file'
    : '';
  const labelSx = { mb: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary };

  return (
    <Modal open={addLinkOpen} onClose={() => !savingLink && resetAddLinkModal()}>
      <ModalDialog aria-labelledby="add-link-title" sx={{ width: 'min(520px, 94vw)', p: 3, gap: 0, overflowY: 'auto' }}>
        <Typography
          id="add-link-title"
          component="h2"
          sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}
        >
          Add a link
        </Typography>
        <Typography sx={{ mt: 0.5, mb: 3, fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
          Paste a link to a Google Drive file or folder.
        </Typography>

        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            handleInspectLink();
          }}
          sx={{ display: 'flex', gap: 1, alignItems: 'center' }}
        >
          <Input
            autoFocus
            placeholder="https://drive.google.com/…"
            aria-label="Google Drive link"
            value={linkUrl}
            onChange={(e) => {
              setLinkUrl(e.target.value);
              if (linkCheckError) setLinkCheckError(null);
              if (inspectedLink) setInspectedLink(null);
            }}
            sx={{ flex: 1 }}
          />
          {!inspectedLink && (
            <Button type="submit" size="sm" loading={checkingLink} disabled={!linkUrl.trim()} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
              Check link
            </Button>
          )}
        </Box>

        {linkCheckError && (
          <Typography role="alert" sx={{ mt: 1.5, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.risk }}>
            {linkCheckError}
          </Typography>
        )}

        {inspectedLink && (
          <>
            {/* What the link is, and whether teammates can open it */}
            {inspectedLink.isPublic ? (
              <Typography sx={{ mt: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}>
                {typeWord}. Anyone with the link can open it.
              </Typography>
            ) : (
              <Box sx={{ mt: 1.5 }}>
                <Typography sx={{ fontSize: t.typography.fontSize.small, lineHeight: 1.55, color: t.colors.warn }}>
                  {typeWord} that only people with Drive access can open.
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: t.typography.fontSize.small, lineHeight: 1.55, color: t.colors.textTertiary }}>
                  To let everyone here open it: in Google Drive choose Share, set General access to “Anyone with the
                  link”, then check again.
                </Typography>
                <Box sx={{ mt: 0.5, ml: -1, display: 'flex', flexWrap: 'wrap' }}>
                  <TextButton href={inspectedLink.webViewLink} target="_blank" rel="noopener noreferrer">
                    Open in Drive
                  </TextButton>
                  <TextButton onClick={handleInspectLink} disabled={checkingLink}>
                    {checkingLink ? 'Checking…' : 'Check again'}
                  </TextButton>
                </Box>
              </Box>
            )}

            <Box sx={{ mt: 3 }}>
              <Typography component="label" htmlFor="add-link-name" sx={{ display: 'block', ...labelSx }}>
                Name
              </Typography>
              <Input
                slotProps={{ input: { id: 'add-link-name' } }}
                value={customLinkTitle}
                onChange={(e) => setCustomLinkTitle(e.target.value)}
                placeholder="What should people call it?"
              />
            </Box>

            <Box sx={{ mt: 3 }}>
              {renderAccessSelector(
                addLinkVisibility,
                setAddLinkVisibility,
                addLinkDepartmentId,
                setAddLinkDepartmentId,
                addLinkProjectId,
                setAddLinkProjectId
              )}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1, mt: 1 }}>
              <TextButton onClick={resetAddLinkModal} disabled={savingLink}>
                Cancel
              </TextButton>
              <Button size="sm" loading={savingLink} onClick={handleSaveInspectedLink} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
                {inspectedLink.isPublic ? 'Add to Docs' : 'Add anyway'}
              </Button>
            </Box>
          </>
        )}

        {!inspectedLink && (
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <TextButton onClick={resetAddLinkModal} sx={{ mr: -1 }}>
              Cancel
            </TextButton>
          </Box>
        )}
      </ModalDialog>
    </Modal>
  );
}

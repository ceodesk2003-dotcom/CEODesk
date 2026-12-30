'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, Checkbox, Input, Modal, ModalDialog, Tooltip, Typography } from '@mui/joy';
import { linearTokens, primaryButtonSx } from '../../../theme/linearTheme';
import TextButton from '../../ui/TextButton';
import { readJson } from '@/lib/utils';
import { getFileTypeMeta, godsEyeCanRead, type DocumentVisibility, type LinkedDriveItem } from './driveShared';
import DriveAccessSelector from './DriveAccessSelector';

type AddDriveLinkModalProps = {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  getAuthHeaders: (contentType?: string) => Promise<Record<string, string>>;
  /** Reloads the document list after a link is added. */
  reload: (options?: { silent?: boolean }) => Promise<void>;
  onSuccess: (message: string) => void;
  /** Called with the saved link when its uploader chose to let GodsEye read it. */
  onReadByGodsEye: (link: LinkedDriveItem) => void;
  /** Access level and team/project preselected when the dialog opens. */
  defaultVisibility: DocumentVisibility;
  defaultDepartmentId: string;
  defaultProjectId: string;
  myDepartments: any[];
  myProjects: any[];
  /**
   * The demo: the link is kept in this browser tab only (see lib/demoDocsVisit).
   * Nothing is saved, and GodsEye is not offered.
   */
  saveLocally?: (item: Omit<LinkedDriveItem, 'id' | 'created_at'>) => void;
}

/** Paste a Google Drive link, check it, choose who can see it, and add it to the workspace. */
export default function AddDriveLinkModal({
  open: addLinkOpen,
  onClose,
  workspaceId,
  getAuthHeaders,
  reload: loadStatus,
  onSuccess: setSuccessMsg,
  onReadByGodsEye,
  defaultVisibility,
  defaultDepartmentId,
  defaultProjectId,
  myDepartments,
  myProjects,
  saveLocally,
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
  // Off unless the uploader ticks it: GodsEye reads only the files people choose.
  const [readByGodsEye, setReadByGodsEye] = useState(false);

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
    setReadByGodsEye(false);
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

      if (saveLocally) {
        saveLocally({
          drive_file_id: inspectedLink.isFolder ? null : inspectedLink.driveId,
          drive_folder_id: inspectedLink.isFolder ? inspectedLink.driveId : null,
          name: finalTitle,
          mime_type: inspectedLink.mimeType,
          is_folder: Boolean(inspectedLink.isFolder),
          web_view_link: inspectedLink.webViewLink || null,
          icon_link: null,
          scope: targetScope,
          visibility: addLinkVisibility,
          department_id: addLinkVisibility === 'team' ? addLinkDepartmentId : null,
          project_id: addLinkVisibility === 'project' ? addLinkProjectId : null,
        });
        resetAddLinkModal();
        setSuccessMsg(`${finalTitle} was added to Docs for this visit.`);
        return;
      }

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
      const saved: LinkedDriveItem | undefined = Array.isArray(data.links) ? data.links[0] : undefined;
      const sendToGodsEye = godsEyeOffered && inspectedLink.isPublic && readByGodsEye;
      resetAddLinkModal();
      await loadStatus({ silent: true });
      if ((saved as any)?.already_added) {
        // Someone already added this file and you can see it: theirs stays as it is.
        setSuccessMsg(`${saved?.name || finalTitle} is already in Docs${saved?.uploader_name ? `, added by ${saved.uploader_name}` : ''}.`);
      } else if (sendToGodsEye && saved?.id) {
        // The list shows "GodsEye is reading it…" and then the result.
        onReadByGodsEye(saved);
      } else {
        setSuccessMsg(`${finalTitle} was added to Docs.`);
      }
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
  // Offered for files GodsEye can read; never for folders.
  const godsEyeOffered = Boolean(
    !saveLocally && inspectedLink && !inspectedLink.isFolder && godsEyeCanRead(inspectedLink.mimeType, inspectedLink.title)
  );

  return (
    <Modal open={addLinkOpen} onClose={() => !savingLink && resetAddLinkModal()}>
      <ModalDialog aria-labelledby="add-link-title" sx={{ width: 'min(520px, 94vw)', p: 3, gap: 0, overflowY: 'auto' }}>
        <Typography
          id="add-link-title"
          component="h2"
          sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}
        >
          Add link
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
              setReadByGodsEye(false);
            }}
            sx={{ flex: 1 }}
          />
          {!inspectedLink && (
            <Tooltip title="See what the link is and who can open it" placement="top" enterDelay={300}>
              <span>
                <Button type="submit" size="sm" loading={checkingLink} disabled={!linkUrl.trim()} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
                  Check
                </Button>
              </span>
            </Tooltip>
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
              <Tooltip title="Anyone with the link can open it" placement="top-start" enterDelay={300}>
                <Typography sx={{ mt: 1.5, alignSelf: 'flex-start', fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}>
                  {typeWord}, shared by link
                </Typography>
              </Tooltip>
            ) : (
              <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1 }}>
                <Tooltip
                  title="Only people with Drive access can open it. To share it: in Google Drive choose Share, set General access to “Anyone with the link”, then recheck."
                  placement="top-start"
                  enterDelay={300}
                  sx={{ maxWidth: 320 }}
                >
                  <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.warn }}>
                    {typeWord}, private in Drive
                  </Typography>
                </Tooltip>
                <Tooltip title="Open it in Google Drive to change its sharing" placement="top" enterDelay={300}>
                  <TextButton href={inspectedLink.webViewLink} target="_blank" rel="noopener noreferrer">
                    Open
                  </TextButton>
                </Tooltip>
                <Tooltip title="Check its sharing again" placement="top" enterDelay={300}>
                  <span>
                    <TextButton onClick={handleInspectLink} disabled={checkingLink}>
                      {checkingLink ? 'Checking…' : 'Recheck'}
                    </TextButton>
                  </span>
                </Tooltip>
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

            {saveLocally && (
              <Typography sx={{ mt: 2, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                In the demo, a link you add stays in this browser for your visit. GodsEye doesn’t read it.
              </Typography>
            )}

            {godsEyeOffered && (
              <Box sx={{ mt: 2 }}>
                <Tooltip
                  placement="top-start"
                  enterDelay={300}
                  title={
                    inspectedLink.isPublic
                      ? 'Let GodsEye read this file and answer from it, for the people who can see it here'
                      : 'GodsEye can read it once anyone with the link can open it'
                  }
                >
                  <span style={{ display: 'inline-flex' }}>
                    <Checkbox
                      size="sm"
                      checked={inspectedLink.isPublic && readByGodsEye}
                      disabled={!inspectedLink.isPublic || savingLink}
                      onChange={(e) => setReadByGodsEye(e.target.checked)}
                      label="GodsEye"
                      sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textPrimary }}
                    />
                  </span>
                </Tooltip>
              </Box>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1, mt: 3 }}>
              <TextButton onClick={resetAddLinkModal} disabled={savingLink}>
                Cancel
              </TextButton>
              <Tooltip
                title={inspectedLink.isPublic ? 'Add it to Docs' : 'Add it now; only people with Drive access can open it'}
                placement="top"
                enterDelay={300}
              >
                <span>
                  <Button size="sm" loading={savingLink} onClick={handleSaveInspectedLink} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
                    {inspectedLink.isPublic ? 'Add' : 'Add anyway'}
                  </Button>
                </span>
              </Tooltip>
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

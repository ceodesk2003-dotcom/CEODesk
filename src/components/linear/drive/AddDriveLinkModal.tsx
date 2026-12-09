'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, Chip, IconButton, Input, Modal, ModalDialog, Typography } from '@mui/joy';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { linearTokens } from '../../../theme/linearTheme';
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
      setLinkCheckError('Please paste a Google Drive, Docs, Sheets, Slides, or Folder URL.');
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
      setSuccessMsg(`✓ Added "${finalTitle}" to Workspace Documents.`);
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

  return (
    <Modal open={addLinkOpen} onClose={resetAddLinkModal}>
      <ModalDialog
        sx={{
          outline: 'none',
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          borderRadius: linearTokens.radii.lg,
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
          maxWidth: 540,
          width: '94vw',
          p: 2.5,
          gap: 1.5,
          color: '#ffffff',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShieldOutlinedIcon sx={{ fontSize: 20, color: '#10b981' }} />
            <Typography level="title-md" sx={{ color: '#ffffff', fontWeight: 600 }}>
              Add Google Drive Link
            </Typography>
          </Box>
          <IconButton aria-label="Close"
            size="sm"
            variant="plain"
            onClick={resetAddLinkModal}
            sx={{ color: linearTokens.colors.textTertiary, '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' } }}
          >
            <CloseRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
        <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, lineHeight: 1.55 }}>
          Paste any Google Drive, Docs, Sheets, Slides, or Folder URL. You can configure whether it is open company-wide or restricted.
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
          <Input
            autoFocus
            placeholder="https://drive.google.com/file/d/... or /drive/folders/..."
            value={linkUrl}
            onChange={(e) => {
              setLinkUrl(e.target.value);
              if (linkCheckError) setLinkCheckError(null);
              if (inspectedLink) setInspectedLink(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleInspectLink();
              }
            }}
            sx={{
              flex: 1,
              bgcolor: linearTokens.colors.subtle,
              color: '#ffffff',
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              borderRadius: linearTokens.radii.sm,
              fontSize: '0.8125rem',
              outline: 'none',
              boxShadow: 'none',
              '& input': { color: '#ffffff', outline: 'none', boxShadow: 'none' },
              '& input::placeholder': { color: linearTokens.colors.textMuted },
              '& input:focus': { outline: 'none', boxShadow: 'none' },
              '&:focus-within': {
                borderColor: linearTokens.colors.borderFocus,
                outline: 'none',
                boxShadow: 'none',
              },
            }}
          />
          <Button
            size="sm"
            loading={checkingLink}
            onClick={handleInspectLink}
            sx={{
              bgcolor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              px: 2.2,
              borderRadius: linearTokens.radii.sm,
              border: 'none',
              '&:hover': {
                bgcolor: '#e6e6e6',
              },
            }}
          >
            Check Link
          </Button>
        </Box>

        {linkCheckError && (
          <Box
            sx={{
              mt: 0.5,
              p: 1.25,
              borderRadius: linearTokens.radii.sm,
              bgcolor: 'rgba(235, 87, 87, 0.12)',
              border: `1px solid rgba(235, 87, 87, 0.35)`,
              color: '#ffffff',
              fontSize: '0.78rem',
            }}
          >
            {linkCheckError}
          </Box>
        )}

        {inspectedLink && (
          <Box
            sx={{
              mt: 0.5,
              p: 2,
              borderRadius: linearTokens.radii.md,
              bgcolor: linearTokens.colors.subtle,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              color: '#ffffff',
            }}
          >
            {/* Status Badge */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                {getFileTypeMeta(inspectedLink.mimeType).icon}
                <Chip
                  size="sm"
                  sx={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                    color: '#ffffff',
                    borderRadius: linearTokens.radii.sm,
                  }}
                >
                  {getFileTypeMeta(inspectedLink.mimeType).label}
                </Chip>
              </Box>

              {inspectedLink.isPublic ? (
                <Chip
                  size="sm"
                  startDecorator={<PublicRoundedIcon sx={{ fontSize: 13, color: '#ffffff' }} />}
                  sx={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    bgcolor: 'rgba(39, 166, 68, 0.25)',
                    color: '#ffffff',
                    borderRadius: linearTokens.radii.sm,
                  }}
                >
                  Available to everyone
                </Chip>
              ) : (
                <Chip
                  size="sm"
                  startDecorator={<LockOutlinedIcon sx={{ fontSize: 13, color: '#ffffff' }} />}
                  sx={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    bgcolor: 'rgba(240, 191, 0, 0.25)',
                    color: '#ffffff',
                    borderRadius: linearTokens.radii.sm,
                  }}
                >
                  Private / Restricted
                </Chip>
              )}
            </Box>

            {/* Private Warning & Step-by-Step Instructions */}
            {!inspectedLink.isPublic && (
              <Box
                sx={{
                  mb: 2,
                  p: 1.5,
                  borderRadius: linearTokens.radii.sm,
                  bgcolor: 'rgba(240, 191, 0, 0.06)',
                  border: `1px solid rgba(240, 191, 0, 0.2)`,
                  borderLeft: '3px solid #f0bf00',
                  color: '#ffffff',
                }}
              >
                <Typography
                  level="title-sm"
                  sx={{
                    color: '#ffffff',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    mb: 0.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                  }}
                >
                  <InfoOutlinedIcon sx={{ fontSize: 15, color: '#f0bf00' }} />
                  Make this link available to everyone
                </Typography>
                <Typography
                  level="body-xs"
                  sx={{ color: '#ffffff', opacity: 0.9, lineHeight: 1.55, mb: 1.25 }}
                >
                  Right now this link requires sign-in, so teammates without direct Drive access won’t be able to open or preview it:
                </Typography>
                <Box
                  component="ol"
                  sx={{
                    m: 0,
                    pl: 2.2,
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    lineHeight: 1.65,
                  }}
                >
                  <li>Open the file in Google Drive and click <strong>Share</strong> (top right).</li>
                  <li>Under <strong>General access</strong>, change <em>Restricted</em> to <strong>Anyone with the link</strong>.</li>
                  <li>Click <strong>Done</strong>, then click <strong>Re-check Access</strong> below.</li>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
                  <Button
                    size="sm"
                    component="a"
                    href={inspectedLink.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    startDecorator={<OpenInNewRoundedIcon sx={{ fontSize: 13, color: '#000000' }} />}
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#000000',
                      bgcolor: '#ffffff',
                      borderRadius: linearTokens.radii.sm,
                      border: 'none',
                      '&:hover': {
                        bgcolor: '#e6e6e6',
                      },
                    }}
                  >
                    Open in Drive to Share
                  </Button>
                  <Button
                    size="sm"
                    loading={checkingLink}
                    onClick={handleInspectLink}
                    startDecorator={<RefreshRoundedIcon sx={{ fontSize: 13, color: '#000000' }} />}
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#000000',
                      bgcolor: '#ffffff',
                      borderRadius: linearTokens.radii.sm,
                      border: 'none',
                      '&:hover': {
                        bgcolor: '#e6e6e6',
                      },
                    }}
                  >
                    Re-check Access
                  </Button>
                </Box>
              </Box>
            )}

            {/* Editable Title */}
            <Typography level="body-xs" sx={{ color: '#ffffff', mb: 0.5, fontWeight: 500 }}>
              Document Title
            </Typography>
            <Input
              size="sm"
              value={customLinkTitle}
              onChange={(e) => setCustomLinkTitle(e.target.value)}
              placeholder="Enter a title for this document"
              sx={{
                bgcolor: linearTokens.colors.subtle,
                color: '#ffffff',
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
                fontSize: '0.8125rem',
                mb: 2,
                outline: 'none',
                boxShadow: 'none',
                '& input': { color: '#ffffff', outline: 'none', boxShadow: 'none' },
                '& input::placeholder': { color: linearTokens.colors.textMuted },
                '& input:focus': { outline: 'none', boxShadow: 'none' },
                '&:focus-within': {
                  borderColor: linearTokens.colors.borderFocus,
                  outline: 'none',
                  boxShadow: 'none',
                },
              }}
            />

            {/* Granular Visibility & Access Control */}
            {renderAccessSelector(
              addLinkVisibility,
              setAddLinkVisibility,
              addLinkDepartmentId,
              setAddLinkDepartmentId,
              addLinkProjectId,
              setAddLinkProjectId
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
              <Button
                variant="outlined"
                size="sm"
                onClick={resetAddLinkModal}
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
                loading={savingLink}
                onClick={handleSaveInspectedLink}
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
                {inspectedLink.isPublic ? 'Add to Documents' : 'Save Anyway'}
              </Button>
            </Box>
          </Box>
        )}
      </ModalDialog>
    </Modal>
  );
}

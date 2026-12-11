'use client';
import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Modal, ModalDialog, Textarea } from '@mui/joy';
import { uploadDepartmentFile, deleteDepartmentFile, getFiles } from '../lib/supabaseService';
import { linearTokens as t, primaryButtonSx } from '../theme/linearTheme';
import { ListRowsSkeleton } from './linear/ShimmerSkeleton';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog from './ConfirmDialog';
import TextButton from './ui/TextButton';
import EmptyState from './ui/EmptyState';

const NO_DESCRIPTION = 'No description added';

const FileShare = (props) => {
  // ...existing state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);
  const toast = useToast();

  // ...existing code

  // View file handler
  const handleViewFile = async (file: any) => {
    try {
      const url = file.downloadURL || file.file_url || file.url;
      if (url) {
        window.open(url, '_blank');
        return;
      }
      toast.warn("This file has no link to open. Ask the uploader to share it again.");
    } catch (err: any) {
      toast.error(err, "Couldn't open the file.");
    }
  };

  // Delete file handler
  const handleDeleteFile = async (file) => {
    if (!file) return;
    setDeletingFileId(file.file_id);
    try {
      await deleteDepartmentFile(file.file_id, file.file_path);
      toast.success(`${file.file_name || 'File'} deleted.`);
      fetchFiles(); // Refresh file list
    } catch (err) {
      toast.error(err, "Couldn't delete the file.");
    } finally {
      setDeletingFileId(null);
      setDeleteDialogOpen(false);
      setFileToDelete(null);
    }
  };

  // Open delete confirmation dialog
  const confirmDeleteFile = (file) => {
    setFileToDelete(file);
    setDeleteDialogOpen(true);
  };

  // Accept both legacy and new prop signatures
  const { workspaceId, departmentId: propDepartmentId, currentUser, department } = props;
  // departmentId can come from props or from department.id
  const departmentId = propDepartmentId || (department && department.id);


  const [files, setFiles] = useState<any[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);

  // For file upload modal
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [descriptionModalOpen, setDescriptionModalOpen] = useState(false);
  const [fileDescription, setFileDescription] = useState('');

  // Handler for confirming upload from modal
  const handleConfirmUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const file = selectedFile;
      const description = fileDescription.trim() || NO_DESCRIPTION;
      // Use today's date as documentId in YYYY-MM-DD format
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const documentId = `${yyyy}-${mm}-${dd}`;
      // Use a unique file_id (timestamp)
      const fileId = Date.now().toString();
      await uploadDepartmentFile({
        workspaceId,
        departmentId,
        file,
        description,
        uploaderName: currentUser ? (currentUser.name || currentUser.displayName || 'Unknown') : 'Unknown',
        uploaderId: currentUser ? currentUser.uid : null,
      });
      toast.success(`${file.name} uploaded.`);
      setDescriptionModalOpen(false);
      setSelectedFile(null);
      setFileDescription('');
      // Refresh file list immediately after upload
      fetchFiles();
    } catch (err) {
      toast.error(err, "Couldn't upload the file.");
    }
    setUploading(false);
  };



  const fetchFiles = async () => {
    try {
      const filesData = await getFiles(workspaceId, departmentId); // { documentId: { files: [...] } }
      // Flatten all files arrays from all date documents
      const filesArr = Object.entries(filesData || {})
        .flatMap(([docId, docData]: [string, any]) =>
          ((docData?.files || []).map((file: any) => ({ ...file, documentId: docId })))
        );
      setFiles(filesArr);
    } catch (err) {
      toast.error(err, "Couldn't load shared files.");
    }
  };

  const [filesLoading, setFilesLoading] = useState(true);

  useEffect(() => {
    setFilesLoading(true);
    if (workspaceId && departmentId) {
      fetchFiles()
        .catch(() => {})
        .finally(() => setFilesLoading(false));
    } else {
      setFilesLoading(false);
    }
  }, [workspaceId, departmentId]);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0] || event.dataTransfer?.files?.[0];
    // Let the same file be picked again later (onChange only fires on a change).
    if (event.target instanceof HTMLInputElement) event.target.value = '';
    if (!file) {
      toast.warn('No file was selected. Choose a PDF to share.');
      return;
    }
    if (file.type !== 'application/pdf') {
      toast.warn('Only PDF files can be shared.');
      setDragActive(false);
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.warn('This file is over 3 MB. Choose a smaller PDF.');
      setDragActive(false);
      return;
    }
    if (!workspaceId || !departmentId) {
      toast.warn('Open a team before sharing a file.');
      setDragActive(false);
      return;
    }
    if (!currentUser) {
      toast.warn('Your session has ended. Sign in again to share files.');
      setDragActive(false);
      return;
    }
    setSelectedFile(file);
    setDescriptionModalOpen(true);
    setDragActive(false);
  };


  const handleDownloadFile = async (fileId: any, fileName: any, documentId: any, fileUrl?: any) => {
    try {
      if (fileUrl) {
        window.open(fileUrl, '_blank');
        return;
      }
      toast.warn("This file has no download link. Ask the uploader to share it again.");
    } catch (err) {
      toast.error(err, "Couldn't download the file.");
    }
  };



  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const inputRef = React.useRef<HTMLInputElement>(null);

  const closeUpload = () => {
    if (uploading) return;
    setDescriptionModalOpen(false);
    setSelectedFile(null);
    setFileDescription('');
    if (inputRef.current) inputRef.current.value = '';
  };

  if (filesLoading) {
    return <ListRowsSkeleton rows={5} />;
  }

  const deletingThis = Boolean(fileToDelete && deletingFileId === fileToDelete.file_id);

  return (
    <Box
      onDragOver={(e: React.DragEvent) => {
        e.preventDefault();
        if (!dragActive) setDragActive(true);
      }}
      onDragLeave={(e: React.DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragActive(false);
      }}
      onDrop={(e: React.DragEvent) => {
        e.preventDefault();
        handleFileUpload(e);
      }}
      sx={{
        maxWidth: 760,
        minHeight: '100%',
        borderRadius: '8px',
        outline: dragActive ? `1px dashed ${t.colors.focusRing}` : '1px dashed transparent',
        outlineOffset: 8,
        transition: 'outline-color 120ms ease',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={handleFileUpload}
      />

      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 2 }}>
        <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
          {dragActive
            ? 'Drop the PDF to share it with the team.'
            : 'PDFs up to 3 MB. Drop one anywhere here, or choose a file.'}
        </Typography>
        <TextButton onClick={() => inputRef.current?.click()} sx={{ mr: -1, flexShrink: 0 }}>
          Share a PDF
        </TextButton>
      </Box>

      {files.length === 0 ? (
        <EmptyState actionLabel="Choose a file" onAction={() => inputRef.current?.click()}>
          No files shared with this team yet.
        </EmptyState>
      ) : (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {files.map((file, idx) => {
            const url = file.downloadURL || file.file_url || file.url;
            const description = file.file_description && file.file_description !== NO_DESCRIPTION ? file.file_description : '';
            const busy = deletingFileId === file.file_id;
            return (
              <Box
                component="li"
                key={file.file_id || idx}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 2,
                  py: 1.25,
                  px: 1,
                  mx: -1,
                  borderRadius: '6px',
                  '&:hover': { bgcolor: t.colors.hover },
                  '@media (hover: hover)': {
                    '& .file-actions': { opacity: 0 },
                    '&:hover .file-actions, &:focus-within .file-actions': { opacity: 1 },
                  },
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    component="button"
                    type="button"
                    onClick={() => handleViewFile(file)}
                    title={file.file_name}
                    sx={{
                      display: 'block',
                      maxWidth: '100%',
                      p: 0,
                      border: 0,
                      bgcolor: 'transparent',
                      font: 'inherit',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: t.typography.fontSize.body,
                      letterSpacing: t.typography.tracking.body,
                      color: t.colors.textPrimary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      '&:hover': { textDecoration: 'underline', textUnderlineOffset: '3px' },
                    }}
                  >
                    {file.file_name}
                  </Box>
                  {description && (
                    <Typography sx={{ mt: 0.25, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.textSecondary }}>
                      {description}
                    </Typography>
                  )}
                  <Typography sx={{ mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                    {file.uploaded_by?.name ? `${file.uploaded_by.name}, ` : ''}
                    {file.time ? formatDate(file.time) : ''}
                  </Typography>
                </Box>
                <Box className="file-actions" sx={{ display: 'flex', flexShrink: 0, transition: 'opacity 120ms ease' }}>
                  <TextButton
                    aria-label={`Download ${file.file_name}`}
                    onClick={() => handleDownloadFile(file.file_id, file.file_name, file.documentId, url)}
                  >
                    Download
                  </TextButton>
                  <TextButton
                    aria-label={`Delete ${file.file_name}`}
                    disabled={busy}
                    onClick={() => confirmDeleteFile(file)}
                    sx={{ '&:hover': { color: t.colors.risk } }}
                  >
                    {busy ? 'Deleting…' : 'Delete'}
                  </TextButton>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        title={`Delete ${fileToDelete?.file_name || 'this file'}?`}
        confirmLabel="Delete"
        busyLabel="Deleting…"
        busy={deletingThis}
        onConfirm={() => handleDeleteFile(fileToDelete)}
        onCancel={() => {
          if (deletingThis) return;
          setDeleteDialogOpen(false);
          setFileToDelete(null);
        }}
      >
        The file is removed for everyone on the team. This can’t be undone.
      </ConfirmDialog>

      <Modal open={descriptionModalOpen} onClose={closeUpload}>
        <ModalDialog
          aria-labelledby="share-file-title"
          sx={{ width: 'min(480px, 92vw)', p: 3, gap: 0 }}
        >
          <Typography
            id="share-file-title"
            component="h2"
            sx={{
              fontSize: t.typography.fontSize.large,
              fontWeight: t.typography.weights.medium,
              color: t.colors.textPrimary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            Share {selectedFile?.name || 'file'}
          </Typography>
          <Typography sx={{ mt: 0.5, mb: 2, fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
            Everyone on the team can open it.
          </Typography>
          <Textarea
            minRows={3}
            autoFocus
            value={fileDescription}
            onChange={(e) => setFileDescription(e.target.value)}
            placeholder="What is it? (optional)"
            disabled={uploading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleConfirmUpload();
            }}
          />
          <Box sx={{ mt: 3, display: 'flex', gap: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
            <TextButton onClick={closeUpload} disabled={uploading}>
              Cancel
            </TextButton>
            <Button onClick={handleConfirmUpload} loading={uploading} sx={{ ...primaryButtonSx, minHeight: 36, px: 2 }}>
              Share
            </Button>
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
  );
};

export default FileShare;

'use client';

import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalDialog,
  Box,
  Typography,
  Input,
  Textarea,
  Select,
  Option,
  Button,
  IconButton,
} from '@mui/joy';
import CloseIcon from '@mui/icons-material/Close';
import { linearTokens } from '../../theme/linearTheme';
import { createIssue, createNotification } from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { pressable } from '@/lib/a11y';

interface QuickIssueModalProps {
  open: boolean;
  onClose: () => void;
  defaultType?: 'feature' | 'bug' | 'todo';
  defaultProjectId?: string | null;
  defaultDepartmentId?: string | null;
  projects?: any[];
  departments?: any[];
  members?: any[];
  onCreated?: (issue: any) => void;
}

export default function QuickIssueModal({
  open,
  onClose,
  defaultType = 'feature',
  defaultProjectId = null,
  defaultDepartmentId = null,
  projects = [],
  departments = [],
  members = [],
  onCreated,
}: QuickIssueModalProps) {
  const { currentWorkspace, currentUser } = useAuth();
  const toast = useToast();
  const [issueType, setIssueType] = useState<'feature' | 'bug' | 'todo'>(defaultType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [errorSnippet, setErrorSnippet] = useState('');
  const [projectId, setProjectId] = useState<string>(defaultProjectId || '');
  const [departmentId, setDepartmentId] = useState<string>(defaultDepartmentId || '');
  const [assigneeId, setAssigneeId] = useState<string>(currentUser?.uid || '');
  const [priority, setPriority] = useState<string>('medium');
  const [severity, setSeverity] = useState<string>('high');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setIssueType(defaultType);
      setProjectId(defaultProjectId || '');
      setDepartmentId(defaultDepartmentId || '');
      setAssigneeId(currentUser?.uid || '');
      setTitle('');
      setDescription('');
      setErrorSnippet('');
      setPriority(defaultType === 'bug' ? 'high' : 'medium');
      setSeverity('high');
    }
  }, [open, defaultType, defaultProjectId, defaultDepartmentId, currentUser?.uid]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim() || !currentWorkspace?.id || submitting) return;

    setSubmitting(true);
    try {
      const created = await createIssue({
        workspaceId: currentWorkspace.id,
        departmentId: departmentId || null,
        projectId: projectId || null,
        title: title.trim(),
        description: description.trim(),
        issueType,
        status: 'todo',
        priority,
        severity: issueType === 'bug' ? severity : null,
        errorSnippet: issueType === 'bug' ? errorSnippet.trim() : '',
        assigneeId: assigneeId || null,
        reporterId: currentUser?.uid || null,
      });
      if (assigneeId && created?.id) {
        const actorName = currentUser?.name || currentUser?.email || 'Someone';
        const label = issueType === 'bug' ? 'an error' : issueType === 'todo' ? 'a todo' : 'a task';
        createNotification({
          workspaceId: currentWorkspace.id,
          userId: assigneeId,
          actorId: currentUser?.uid || currentUser?.id || null,
          type: 'issue_assigned',
          title: `${actorName} assigned you ${label}: ${created.issue_key}`,
          body: created.title,
          targetView: 'issues',
          targetId: created.id,
        }).catch(console.error);
      }
      if (onCreated) onCreated(created);
      onClose();
    } catch (err) {
      toast.error(err, "Couldn't create the issue. Your text is still here.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProjectObj = projects.find((p) => p.id === projectId);
  const projectMemberIds: string[] = selectedProjectObj?.memberIds || [];
  const availableOwners =
    projectMemberIds.length > 0
      ? members.filter((m) => projectMemberIds.includes(m.uid))
      : departmentId
      ? members.filter((m) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(departmentId))
      : members;
  const ownerOptions = availableOwners.length > 0 ? availableOwners : members;

  return (
    <Modal open={open} onClose={onClose}>
      <ModalDialog
        sx={{
          width: '540px',
          maxWidth: '94vw',
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          borderRadius: linearTokens.radii.lg,
          boxShadow: linearTokens.shadows.commandMenu,
          p: 2.5,
          gap: 1.5,
        }}
      >
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            {(['feature', 'bug', 'todo'] as const).map((t) => {
              const token = linearTokens.colors.issueType[t];
              const active = issueType === t;
              const selectedProjectObj = projects.find((p) => p.id === projectId);
  const projectMemberIds: string[] = selectedProjectObj?.memberIds || [];
  const availableOwners =
    projectMemberIds.length > 0
      ? members.filter((m) => projectMemberIds.includes(m.uid))
      : departmentId
      ? members.filter((m) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(departmentId))
      : members;
  const ownerOptions = availableOwners.length > 0 ? availableOwners : members;

  return (
                <Box key={t}
                  {...pressable({ pressed: issueType === t })}
                  onClick={() => setIssueType(t)}
                  sx={{
                    px: 1.25,
                    py: 0.4,
                    borderRadius: linearTokens.radii.sm,
                    cursor: 'pointer',
                    fontSize: linearTokens.typography.fontSize.mini,
                    fontWeight: active ? 600 : 400,
                    bgcolor: active ? token.bg : 'transparent',
                    color: active ? token.color : linearTokens.colors.textTertiary,
                    border: `1px solid ${active ? linearTokens.colors.borderMedium : linearTokens.colors.borderSubtle}`,
                    transition: 'all 0.12s ease',
                    '&:hover': {
                      color: linearTokens.colors.textPrimary,
                      bgcolor: active ? token.bg : linearTokens.colors.hover,
                    },
                  }}
                >
                  {token.label}
                </Box>
              );
            })}
          </Box>

          <IconButton aria-label="Close"
            size="sm"
            variant="plain"
            onClick={onClose}
            sx={{ color: linearTokens.colors.textTertiary, '&:hover': { color: linearTokens.colors.textPrimary } }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                Title
              </Typography>
              <Input
                autoFocus
                placeholder={
                  issueType === 'bug'
                    ? 'Describe the error or broken behavior...'
                    : issueType === 'todo'
                    ? 'What needs to get done?'
                    : 'Feature title...'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    handleSubmit();
                  }
                }}
                variant="plain"
                sx={{
                  fontSize: linearTokens.typography.fontSize.regular,
                  fontWeight: 600,
                  color: linearTokens.colors.textPrimary,
                  bgcolor: 'transparent',
                  px: 0,
                  '--Input-focusedThickness': '0px',
                  '& input::placeholder': { color: linearTokens.colors.textMuted },
                }}
              />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                Description
              </Typography>
              <Textarea
                minRows={2}
                maxRows={5}
                placeholder="Add context, steps to reproduce, or acceptance notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                variant="plain"
                sx={{
                  fontSize: linearTokens.typography.fontSize.small,
                  color: linearTokens.colors.textSecondary,
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  borderRadius: linearTokens.radii.sm,
                  p: 1.25,
                  '--Textarea-focusedThickness': '0px',
                  '& textarea::placeholder': { color: linearTokens.colors.textMuted },
                }}
              />
            </Box>

            {issueType === 'bug' && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Error Snippet
                </Typography>
                <Textarea
                  minRows={2}
                  maxRows={4}
                  placeholder="Optional error log / stack snippet..."
                  value={errorSnippet}
                  onChange={(e) => setErrorSnippet(e.target.value)}
                  variant="plain"
                  sx={{
                    fontFamily: linearTokens.typography.monoFont,
                    fontSize: linearTokens.typography.fontSize.mini,
                    color: linearTokens.colors.severity.critical.color,
                    bgcolor: linearTokens.colors.canvas,
                    border: `1px solid ${linearTokens.colors.borderSubtle}`,
                    borderRadius: linearTokens.radii.sm,
                    p: 1.25,
                    '--Textarea-focusedThickness': '0px',
                    '& textarea::placeholder': { color: linearTokens.colors.textMuted },
                  }}
                />
              </Box>
            )}

            {/* Metadata selectors */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 1.25 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Team
                </Typography>
                <Select
                  size="sm"
                  placeholder="Team"
                  value={departmentId || null}
                  onChange={(_, val) => setDepartmentId(val || '')}
                  sx={{
                    width: '100%',
                    bgcolor: linearTokens.colors.subtle,
                    borderColor: linearTokens.colors.borderSubtle,
                    color: linearTokens.colors.textSecondary,
                    fontSize: linearTokens.typography.fontSize.mini,
                  }}
                >
                  <Option value="">No Team</Option>
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.name}</Option>
                  ))}
                </Select>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Project
                </Typography>
                <Select
                  size="sm"
                  placeholder="Project"
                  value={projectId || null}
                  onChange={(_, val) => {
                    const nextProjId = val || '';
                    setProjectId(nextProjId);
                    const proj = projects.find((p) => p.id === nextProjId);
                    if (proj?.department_id) {
                      setDepartmentId(proj.department_id);
                    }
                  }}
                  sx={{
                    width: '100%',
                    bgcolor: linearTokens.colors.subtle,
                    borderColor: linearTokens.colors.borderSubtle,
                    color: linearTokens.colors.textSecondary,
                    fontSize: linearTokens.typography.fontSize.mini,
                  }}
                >
                  <Option value="">No Project</Option>
                  {projects.map((p) => (
                    <Option key={p.id} value={p.id}>{p.name}</Option>
                  ))}
                </Select>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Assigned To
                </Typography>
                <Select
                  size="sm"
                  placeholder="Assigned To"
                  value={assigneeId || null}
                  onChange={(_, val) => setAssigneeId(val || '')}
                  sx={{
                    width: '100%',
                    bgcolor: linearTokens.colors.subtle,
                    borderColor: linearTokens.colors.borderSubtle,
                    color: linearTokens.colors.textSecondary,
                    fontSize: linearTokens.typography.fontSize.mini,
                  }}
                >
                  <Option value="">Unassigned</Option>
                  {ownerOptions.map((m) => {
                    const pos = m.jobTitle || m.job_title || m.UsersTitle;
                    return (
                      <Option key={m.uid} value={m.uid}>
                        {m.name || m.email}{pos ? ` · ${pos}` : ''}
                      </Option>
                    );
                  })}
                </Select>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Priority
                </Typography>
                <Select
                  size="sm"
                  value={priority}
                  onChange={(_, val) => setPriority(val || 'medium')}
                  sx={{
                    width: '100%',
                    bgcolor: linearTokens.colors.subtle,
                    borderColor: linearTokens.colors.borderSubtle,
                    color: linearTokens.colors.textSecondary,
                    fontSize: linearTokens.typography.fontSize.mini,
                  }}
                >
                  {Object.values(linearTokens.colors.priority).map((p) => (
                    <Option key={p.id} value={p.id}>{p.label}</Option>
                  ))}
                </Select>
              </Box>

              {issueType === 'bug' && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                    Severity
                  </Typography>
                  <Select
                    size="sm"
                    value={severity}
                    onChange={(_, val) => setSeverity(val || 'high')}
                    sx={{
                      width: '100%',
                      bgcolor: linearTokens.colors.subtle,
                      borderColor: linearTokens.colors.borderSubtle,
                      color: linearTokens.colors.textSecondary,
                      fontSize: linearTokens.typography.fontSize.mini,
                    }}
                  >
                    {Object.values(linearTokens.colors.severity).map((s) => (
                      <Option key={s.id} value={s.id}>{s.label}</Option>
                    ))}
                  </Select>
                </Box>
              )}
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                pt: 1.5,
                borderTop: `1px solid ${linearTokens.colors.borderSubtle}`,
              }}
            >
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                Cmd + Enter to save
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="sm"
                  variant="plain"
                  onClick={onClose}
                  sx={{
                    color: linearTokens.colors.textTertiary,
                    '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  disabled={!title.trim() || submitting}
                  sx={{
                    bgcolor: linearTokens.colors.buttonPrimaryBg,
                    color: linearTokens.colors.buttonPrimaryText,
                    fontWeight: 600,
                    '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                    '&.Mui-disabled': {
                      bgcolor: linearTokens.colors.buttonSecondaryBg,
                      color: linearTokens.colors.textMuted,
                    },
                  }}
                >
                  {submitting ? 'Saving...' : issueType === 'bug' ? 'Log Error' : 'Create Issue'}
                </Button>
              </Box>
            </Box>
          </Box>
        </form>
      </ModalDialog>
    </Modal>
  );
}

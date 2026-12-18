'use client';

import { PersonAvatar, PersonChip } from '../ui/People';
import React, { useState, useEffect } from 'react';
import { Modal, ModalDialog, Box, Typography, Input, Textarea, Select, Option, Button, ListDivider } from '@mui/joy';
import ConfirmDialog from '../ConfirmDialog';
import { linearTokens as t, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import { getModKeyLabel } from '../../lib/keyboardShortcuts';
import { createIssue, createNotification } from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import { personLabels } from '../../lib/people';
import { useToast } from '../../contexts/ToastContext';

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
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Assigning a task in a project to someone who isn't on it adds them to the
  // project (the database does it, migration 43). The person assigning is told
  // first. `joinConfirmed` remembers a yes for this person and project.
  const [joinAsk, setJoinAsk] = useState<{ uid: string; thenSubmit: boolean } | null>(null);
  const [joinConfirmed, setJoinConfirmed] = useState<{ uid: string; projectId: string } | null>(null);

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
      setDueDate('');
      setJoinAsk(null);
      setJoinConfirmed(null);
    }
  }, [open, defaultType, defaultProjectId, defaultDepartmentId, currentUser?.uid]);

  const handleSubmit = async (e?: React.FormEvent, joinAnswered = false) => {
    if (e) e.preventDefault();
    if (!title.trim() || !currentWorkspace?.id || submitting) return;
    // Chosen before the project, or the project changed after the person:
    // ask now, then create.
    if (!joinAnswered && needsJoinQuestion(assigneeId)) {
      setJoinAsk({ uid: assigneeId, thenSubmit: true });
      return;
    }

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
        reporterId: currentUser?.uid || currentUser?.id || null,
        dueDate: dueDate || null,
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
      toast.error(err, "Couldn't create it. Your text is still here.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProjectObj = projects.find((p) => p.id === projectId);
  const projectMemberIds: string[] = selectedProjectObj?.memberIds || [];
  // With a project: its people first, then everyone else in the workspace
  // (choosing one of them adds them to the project). With only a team: that
  // team's people. With neither: everyone.
  const onProject = selectedProjectObj ? members.filter((m) => projectMemberIds.includes(m.uid)) : [];
  const offProject = selectedProjectObj ? members.filter((m) => !projectMemberIds.includes(m.uid)) : [];
  const availableOwners = selectedProjectObj
    ? onProject
    : departmentId
    ? members.filter((m) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(departmentId))
    : members;
  const ownerOptions = selectedProjectObj ? onProject : availableOwners.length > 0 ? availableOwners : members;

  function needsJoinQuestion(uid: string) {
    if (!uid || !selectedProjectObj || projectMemberIds.includes(uid)) return false;
    return !(joinConfirmed?.uid === uid && joinConfirmed.projectId === selectedProjectObj.id);
  }
  const chooseAssignee = (uid: string) => {
    if (needsJoinQuestion(uid)) setJoinAsk({ uid, thenSubmit: false });
    else setAssigneeId(uid);
  };
  const personOption = (m: any) => {
    const name = m.uid === currentUser?.uid ? `${ownerLabels.get(m.uid) || m.email} (you)` : ownerLabels.get(m.uid) || m.email;
    return (
      <Option key={m.uid} value={m.uid} label={name}>
        <PersonChip person={m} name={name} size={18} tooltip={false} />
      </Option>
    );
  };
  const joinAskName = (() => {
    if (!joinAsk) return '';
    if (joinAsk.uid === (currentUser?.uid || currentUser?.id)) return 'You';
    const m = members.find((x) => x.uid === joinAsk.uid);
    return m?.name || m?.email || 'This person';
  })();
  // Labels come from the whole workspace, so two people with one name stay apart.
  const ownerLabels = personLabels(members.length ? members : ownerOptions);

  const KINDS = [
    { id: 'feature' as const, label: 'Task' },
    { id: 'bug' as const, label: 'Error' },
    { id: 'todo' as const, label: 'Todo' },
  ];
  const labelSx = {
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    color: t.colors.textTertiary,
    lineHeight: '32px',
  };
  const fieldSx = { ...quietFieldSx, ml: 0, width: '100%' };

  return (
    <>
    <Modal open={open} onClose={() => !submitting && onClose()}>
      <ModalDialog
        aria-labelledby="quick-issue-heading"
        sx={{ width: 600, maxWidth: '94vw', p: { xs: 2.5, sm: 3.5 }, gap: 0, overflowY: 'auto' }}
      >
        <form
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              handleSubmit();
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mx: -1 }}>
            <Typography id="quick-issue-heading" component="h2" sx={{ position: 'absolute', width: '1px', height: '1px', m: '-1px', p: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>
              {issueType === 'bug' ? 'Report an error' : 'New task'}
            </Typography>
            <Box role="group" aria-label="Kind" sx={{ display: 'flex' }}>
              {KINDS.map((k) => {
                const on = issueType === k.id;
                return (
                  <TextButton
                    key={k.id}
                    aria-pressed={on}
                    onClick={() => setIssueType(k.id)}
                    sx={{ color: on ? t.colors.textPrimary : t.colors.textTertiary, fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal }}
                  >
                    {k.label}
                  </TextButton>
                );
              })}
            </Box>
            <TextButton onClick={onClose} disabled={submitting}>Close</TextButton>
          </Box>

          <Input
            autoFocus
            aria-label="Title"
            placeholder={issueType === 'bug' ? 'What broke?' : issueType === 'todo' ? 'What needs doing?' : 'Task title'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            variant="plain"
            sx={{
              mt: 2,
              px: 0,
              bgcolor: 'transparent',
              fontSize: t.typography.fontSize.title3,
              fontWeight: t.typography.weights.medium,
              letterSpacing: t.typography.tracking.title,
              color: t.colors.textPrimary,
              '--Input-focusedThickness': '0px',
              '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
              '& input::placeholder': { color: t.colors.textTertiary, opacity: 1 },
            }}
          />

          <Textarea
            aria-label="Description"
            minRows={2}
            maxRows={8}
            placeholder={issueType === 'bug' ? 'Steps to reproduce, what you expected' : 'Add details'}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            variant="plain"
            sx={{
              mt: 0.5,
              px: 0,
              bgcolor: 'transparent',
              fontSize: t.typography.fontSize.regular,
              letterSpacing: t.typography.tracking.regular,
              lineHeight: t.typography.lineHeight.body,
              color: t.colors.textSecondary,
              '--Textarea-focusedThickness': '0px',
              '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
              '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
            }}
          />

          {issueType === 'bug' && (
            <Textarea
              aria-label="Error message or log"
              minRows={2}
              maxRows={6}
              placeholder="Error message or log (optional)"
              value={errorSnippet}
              onChange={(e) => setErrorSnippet(e.target.value)}
              variant="plain"
              sx={{
                mt: 1.5,
                fontFamily: t.typography.monoFont,
                fontSize: t.typography.fontSize.mini,
                color: t.colors.textSecondary,
                bgcolor: t.colors.subtle,
                p: 1.5,
                '--Textarea-focusedThickness': '0px',
                '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
              }}
            />
          )}

          {/* Properties */}
          <Box
            sx={{
              mt: 3,
              display: 'grid',
              gridTemplateColumns: { xs: '80px minmax(0, 1fr)', sm: '72px minmax(0, 1fr) 72px minmax(0, 1fr)' },
              columnGap: 2,
              rowGap: 0.25,
              alignItems: 'center',
            }}
          >
            <Typography component="span" sx={labelSx}>Assign to</Typography>
            <Select
              variant="plain"
              size="sm"
              aria-label="Assign to"
              value={assigneeId}
              onChange={(_, val) => chooseAssignee((val as string) || '')}
              startDecorator={assigneeId ? <PersonAvatar uid={assigneeId} size={18} tooltip={false} /> : undefined}
              sx={fieldSx}
            >
              <Option value="">No one</Option>
              {ownerOptions.map(personOption)}
              {/* Joy's list marks each direct child, so these are plain items in
                  an array, never a fragment (a fragment can't take those marks). */}
              {offProject.length > 0
                ? [
                    <ListDivider key="off-divider" role="none" />,
                    <Typography
                      key="off-heading"
                      component="li"
                      role="presentation"
                      sx={{ px: 1.5, py: 0.75, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}
                    >
                      Not on this project yet
                    </Typography>,
                    ...offProject.map(personOption),
                  ]
                : null}
            </Select>

            <Typography component="label" htmlFor="quick-issue-due" sx={labelSx}>Due</Typography>
            <Input
              variant="plain"
              size="sm"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              slotProps={{ input: { id: 'quick-issue-due' } }}
              sx={{ ...fieldSx, colorScheme: 'dark', color: dueDate ? t.colors.textPrimary : t.colors.textTertiary }}
            />

            <Typography component="span" sx={labelSx}>Team</Typography>
            <Select variant="plain" size="sm" aria-label="Team" value={departmentId} onChange={(_, val) => setDepartmentId((val as string) || '')} sx={fieldSx}>
              <Option value="">No team</Option>
              {departments.map((d) => (
                <Option key={d.id} value={d.id}>{d.name}</Option>
              ))}
            </Select>

            <Typography component="span" sx={labelSx}>Project</Typography>
            <Select
              variant="plain"
              size="sm"
              aria-label="Project"
              value={projectId}
              onChange={(_, val) => {
                const next = (val as string) || '';
                setProjectId(next);
                const proj = projects.find((p) => p.id === next);
                if (proj?.department_id) setDepartmentId(proj.department_id);
              }}
              sx={fieldSx}
            >
              <Option value="">No project</Option>
              {projects.map((p) => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>

            <Typography component="span" sx={labelSx}>Priority</Typography>
            <Select variant="plain" size="sm" aria-label="Priority" value={priority} onChange={(_, val) => setPriority((val as string) || 'medium')} sx={fieldSx}>
              {Object.values(t.colors.priority).map((p) => (
                <Option key={p.id} value={p.id}>{p.label}</Option>
              ))}
            </Select>

            {issueType === 'bug' && (
              <>
                <Typography component="span" sx={labelSx}>Severity</Typography>
                <Select variant="plain" size="sm" aria-label="Severity" value={severity} onChange={(_, val) => setSeverity((val as string) || 'high')} sx={fieldSx}>
                  {Object.values(t.colors.severity).map((s) => (
                    <Option key={s.id} value={s.id}>{s.label}</Option>
                  ))}
                </Select>
              </>
            )}
          </Box>

          <Box sx={{ mt: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              {getModKeyLabel()} Enter to save
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
              <TextButton onClick={onClose} disabled={submitting}>Cancel</TextButton>
              <Button type="submit" size="sm" disabled={!title.trim() || submitting} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
                {submitting ? 'Saving' : issueType === 'bug' ? 'Report error' : issueType === 'todo' ? 'Add todo' : 'Create task'}
              </Button>
            </Box>
          </Box>
        </form>
      </ModalDialog>
    </Modal>
      <ConfirmDialog
        open={Boolean(joinAsk)}
        title="Add to the project?"
        confirmLabel={joinAsk?.thenSubmit ? 'Assign and create' : 'Assign'}
        onCancel={() => setJoinAsk(null)}
        onConfirm={() => {
          if (!joinAsk || !selectedProjectObj) return;
          const ask = joinAsk;
          setAssigneeId(ask.uid);
          setJoinConfirmed({ uid: ask.uid, projectId: selectedProjectObj.id });
          setJoinAsk(null);
          if (ask.thenSubmit) handleSubmit(undefined, true);
        }}
      >
        {joinAskName === 'You' ? 'You aren’t' : `${joinAskName} isn’t`} on {selectedProjectObj?.name || 'this project'}.{' '}
        Assigning this task adds {joinAskName === 'You' ? 'you' : 'them'} to the project automatically, so{' '}
        {joinAskName === 'You' ? 'you' : 'they'} can see its other tasks too.
      </ConfirmDialog>
    </>
  );
}

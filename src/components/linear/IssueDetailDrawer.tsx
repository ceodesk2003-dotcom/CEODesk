'use client';

import { PersonAvatar, PersonChip } from '../ui/People';
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Select,
  Option,
  Textarea,
  Button,
  Modal,
  ModalDialog,
  Input,
} from '@mui/joy';
import { linearTokens, quietFieldSx, primaryButtonSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import {
  updateIssue,
  deleteIssue,
  addIssueComment,
  subscribeToIssueComments,
  createNotification,
  createNotificationsForMentions,
} from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { MessageThreadSkeleton } from './ShimmerSkeleton';
import { getWorkspaceCache } from '../../lib/sessionCache';
import {
  MentionAutocompletePopover,
  MentionDetailModal,
  MentionMessageText,
  applyMentionSelection,
  detectMentionTrigger,
  getMentionInsertion,
  getMentionSuggestions,
} from './MentionSupport';
import { matchesHighlightSnippet } from '../../lib/highlightMatch';
import { personLabels } from '../../lib/people';

interface IssueDetailDrawerProps {
  issue: any | null;
  onClose: () => void;
  onDeleted?: (issueId: string) => void;
  projects?: any[];
  departments?: any[];
  members?: any[];
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
}

export default function IssueDetailDrawer({
  issue,
  onClose,
  onDeleted,
  projects = [],
  departments = [],
  members = [],
  highlightSnippet = null,
  onHighlightShown,
}: IssueDetailDrawerProps) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const canEditStatus = capabilities?.canEditIssue ?? false;
  const creatorId = issue?.reporter_id || issue?.created_by;
  const canEditAllFields = Boolean(
    capabilities?.canManageWorkspace ||
    (creatorId && currentUser?.uid && creatorId === currentUser.uid)
  );
  const canDelete = capabilities?.canDeleteIssue ?? false;
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [commentBody, setCommentBody] = useState('');
  const [sending, setSending] = useState(false);
  const [description, setDescription] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const highlightedCommentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!highlightSnippet || loadingComments || comments.length === 0) return;
    const t = setTimeout(() => {
      if (highlightedCommentRef.current) {
        highlightedCommentRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        onHighlightShown?.();
      }
    }, 80);
    return () => clearTimeout(t);
  }, [highlightSnippet, loadingComments, comments, onHighlightShown]);
  const [mentionDetail, setMentionDetail] = useState<{ type: 'user'; data: any } | { type: 'issue'; data: any } | null>(null);
  const [mentionIndex, setMentionIndex] = useState(0);
  const commentsEndRef = useRef<HTMLDivElement>(null);
  const cachedIssues = currentWorkspace?.id ? (getWorkspaceCache(currentWorkspace.id).issues || []) : [];
  const mentionTrigger = detectMentionTrigger(commentBody);
  const mentionSuggestions = getMentionSuggestions(
    mentionTrigger,
    members,
    cachedIssues,
    currentUser?.uid || currentUser?.id || null
  );

  useEffect(() => {
    setMentionIndex(0);
  }, [mentionTrigger?.type, mentionTrigger?.query]);

  useEffect(() => {
    if (issue?.id) {
      setIsClosing(false);
    }
  }, [issue?.id]);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setIsClosing(false);
      onClose();
    }, 200);
  };

  // Behave like a dialog: move focus in when an issue opens, give it back on close.
  const issueOpen = Boolean(issue?.id);
  useEffect(() => {
    if (!issueOpen) return;
    const returnTo = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (returnTo && document.contains(returnTo)) returnTo.focus({ preventScroll: true });
    };
  }, [issueOpen]);

  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || confirmDeleteOpen) return;
    if (e.key === 'Escape') {
      // Let Escape dismiss the mention list first.
      if (mentionTrigger && mentionSuggestions.length > 0) return;
      e.stopPropagation();
      handleClose();
      return;
    }
    if (e.key === 'Tab' && panelRef.current) {
      // Keep Tab inside the drawer while it is open.
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  // Comments follow the open issue only. Other issue updates (status, title…)
  // must not re-subscribe or touch the description being typed.
  useEffect(() => {
    if (!issue?.id) return;
    setDescription(issue.description || '');
    // A half-written reply belongs to the task it was written on.
    setCommentBody('');
    setComments([]);
    setLoadingComments(true);
    const unsub = subscribeToIssueComments(
      issue.id,
      (data) => {
        setComments(data || []);
        setLoadingComments(false);
      },
      (err) => {
        setLoadingComments(false);
        toast.error(err, "Couldn't load comments.");
      }
    );
    return () => {
      if (unsub) unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when a different issue opens
  }, [issue?.id]);

  // Pick up description changes made elsewhere, unless the user is editing it right now.
  const editingDescriptionRef = useRef(false);
  useEffect(() => {
    if (!editingDescriptionRef.current) setDescription(issue?.description || '');
  }, [issue?.description]);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments.length]);

  if (!issue) return null;

  const typeToken = linearTokens.colors.issueType[issue.issue_type] || linearTokens.colors.issueType.feature;
  // Same-named people stay apart in the closed Owner field too.
  const ownerLabels = personLabels(members);
  // The plain name; hovering it shows the job title.
  const personLabel = (uid?: string | null) => {
    const m = uid ? members.find((x) => x.uid === uid) : null;
    return m ? m.name || m.email : null;
  };
  const statusToken = linearTokens.colors.status[issue.status] || linearTokens.colors.status.todo;

  const handleFieldChange = async (field: string, value: any) => {
    try {
      await updateIssue(issue.id, { [field]: value || null });
      const actorId = currentUser?.uid || currentUser?.id || null;
      const actorName = currentUser?.name || currentUser?.email || 'Someone';

      if (field === 'assignee_id' && value && currentWorkspace?.id) {
        createNotification({
          workspaceId: currentWorkspace.id,
          userId: value,
          actorId,
          type: 'issue_assigned',
          title: `${actorName} assigned you ${issue.issue_key}`,
          body: issue.title,
          targetView: 'issues',
          targetId: issue.id,
        }).catch(console.error);
      }

      if (field === 'status' && (value === 'done' || value === 'blocked') && currentWorkspace?.id) {
        const statusLabel = value === 'done' ? 'Finished' : 'Blocked';
        const targets = Array.from(new Set([issue.reporter_id, issue.assignee_id].filter(Boolean)));
        for (const targetUid of targets) {
          createNotification({
            workspaceId: currentWorkspace.id,
            userId: targetUid,
            actorId,
            type: 'issue_status',
            title: `${actorName} marked ${issue.issue_key} as ${statusLabel}`,
            body: issue.title,
            targetView: 'issues',
            targetId: issue.id,
          }).catch(console.error);
        }
      }
    } catch (err) {
      const FIELD_LABELS: Record<string, string> = {
        status: 'status',
        assignee_id: 'assignee',
        department_id: 'team',
        project_id: 'project',
        description: 'description',
      };
      toast.error(err, `Couldn't change the ${FIELD_LABELS[field] || field}.`);
    }
  };

  const handleSaveDescription = async () => {
    if (description === (issue.description || '')) return;
    await handleFieldChange('description', description);
  };

  const handleSendComment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!commentBody.trim() || !currentWorkspace?.id || sending) return;
    setSending(true);
    const bodyText = commentBody.trim();
    const actorId = currentUser?.uid || currentUser?.id || null;
    const actorName = currentUser?.name || currentUser?.email || 'Member';
    try {
      await addIssueComment({
        workspaceId: currentWorkspace.id,
        issueId: issue.id,
        authorId: actorId,
        authorName: actorName,
        authorTitle: currentUser?.role || 'Member',
        body: bodyText,
      });
      setCommentBody('');
    } catch (err) {
      toast.error(err, "Couldn't post your comment. Your text is still in the box.");
      setSending(false);
      return;
    }

    // The comment is saved; notifying people is best-effort and shouldn't block or alarm the author.
    try {
      const mentionedIds = await createNotificationsForMentions({
        workspaceId: currentWorkspace.id,
        text: bodyText,
        actorId,
        actorName,
        members,
        targetView: 'issues',
        targetId: issue.id,
        contextLabel: issue.issue_key,
      });

      const participantIds = Array.from(
        new Set([issue.assignee_id, issue.reporter_id].filter(Boolean))
      ).filter((id) => id !== actorId && !mentionedIds.includes(id));

      for (const participantId of participantIds) {
        createNotification({
          workspaceId: currentWorkspace.id,
          userId: participantId,
          actorId,
          type: 'issue_comment',
          title: `${actorName} replied on ${issue.issue_key}`,
          body: bodyText.length > 140 ? `${bodyText.slice(0, 140)}...` : bodyText,
          targetView: 'issues',
          targetId: issue.id,
        }).catch(console.error);
      }
    } catch (err) {
      console.error('Comment saved, but sending notifications failed:', err);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const deletedId = issue.id;
      await deleteIssue(deletedId);
      setConfirmDeleteOpen(false);
      if (onDeleted) onDeleted(deletedId);
      handleClose();
      toast.success(`${issue.issue_key || 'Issue'} deleted.`);
    } catch (err) {
      toast.error(err, "Couldn't delete the issue.");
    } finally {
      setDeleting(false);
    }
  };

  const t = linearTokens;
  const statusOptions = Object.values(t.colors.status);
  const assignedBy = personLabel(issue.reporter_id || issue.created_by);
  const labelSx = {
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    color: t.colors.textTertiary,
    lineHeight: '32px',
  };
  const valueTextSx = {
    fontSize: '0.875rem',
    letterSpacing: t.typography.tracking.small,
    color: t.colors.textPrimary,
    lineHeight: '32px',
  };
  const statusDot = (color: string) => (
    <Box aria-hidden component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
  );

  return (
    <>
      <Box
        onClick={handleClose}
        aria-hidden="true"
        sx={{
          position: 'fixed',
          inset: 0,
          bgcolor: 'rgba(0, 0, 0, 0.4)',
          zIndex: 1300,
          opacity: isClosing ? 0 : 1,
          transition: `opacity ${t.motion.base} ease`,
        }}
      />
      <Box
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={issue.title ? `Task: ${issue.title}` : 'Task details'}
        tabIndex={-1}
        onKeyDown={handlePanelKeyDown}
        sx={{
          outline: 'none',
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: { xs: '100%', md: '560px' },
          zIndex: 1301,
          bgcolor: t.colors.elevated,
          boxShadow: t.shadows.commandMenu,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          overscrollBehavior: 'contain',
          transform: isClosing ? 'translateX(24px)' : 'translateX(0)',
          opacity: isClosing ? 0 : 1,
          transition: `transform ${t.motion.base} ${t.motion.ease}, opacity ${t.motion.base} ease`,
          animation: `issueDrawerIn ${t.motion.slow} ${t.motion.ease}`,
          '@keyframes issueDrawerIn': {
            from: { transform: 'translateX(24px)', opacity: 0 },
            to: { transform: 'translateX(0)', opacity: 1 },
          },
          '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' },
        }}
      >
        {/* Top line: which task, and the two things you can do to the panel */}
        <Box
          sx={{
            px: { xs: 2.5, md: 5 },
            pt: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: t.typography.fontSize.small,
              letterSpacing: t.typography.tracking.small,
              color: t.colors.textTertiary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {issue.issue_key}
            <Box component="span" sx={{ ml: 2, color: issue.issue_type === 'bug' ? t.colors.risk : t.colors.textTertiary }}>
              {typeToken.label}
            </Box>
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mr: -1 }}>
            {canDelete && (
              <TextButton
                onClick={() => setConfirmDeleteOpen(true)}
                sx={{ '@media (hover: hover)': { '&:hover': { color: t.colors.risk } } }}
              >
                Delete
              </TextButton>
            )}
            <TextButton onClick={handleClose} aria-label="Close task (Esc)">
              Close
            </TextButton>
          </Box>
        </Box>

        <Box sx={{ flex: 1, overflowY: 'auto', overscrollBehavior: 'contain', px: { xs: 2.5, md: 5 }, pt: 4, pb: 6 }}>
          <Typography
            component="h2"
            sx={{
              fontSize: t.typography.fontSize.title3,
              fontWeight: t.typography.weights.normal,
              letterSpacing: t.typography.tracking.title,
              lineHeight: 1.35,
              color: t.colors.textPrimary,
              overflowWrap: 'anywhere',
            }}
          >
            {issue.title}
          </Typography>

          {/* Properties: label, value. Values are plain text until you point at them. */}
          <Box
            sx={{
              mt: 4,
              display: 'grid',
              gridTemplateColumns: '112px minmax(0, 1fr)',
              columnGap: 2,
              rowGap: 0.75,
              alignItems: 'center',
            }}
          >
            <Property label="Status">
              {canEditStatus ? (
                <Select
                  variant="plain"
                  size="sm"
                  value={issue.status}
                  onChange={(_, val) => val && handleFieldChange('status', val)}
                  aria-label="Status"
                  renderValue={(o) => (
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                      {statusDot(statusToken.color)}
                      {o?.label}
                    </Box>
                  )}
                  sx={quietFieldSx}
                >
                  {statusOptions.map((s) => (
                    <Option key={s.id} value={s.id} label={s.label}>
                      {statusDot(s.color)}
                      {s.label}
                    </Option>
                  ))}
                </Select>
              ) : (
                <Typography sx={{ ...valueTextSx, display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                  {statusDot(statusToken.color)}
                  {statusToken.label}
                </Typography>
              )}
            </Property>

            <Property label="Owner">
              {canEditAllFields ? (
                <Select
                  variant="plain"
                  size="sm"
                  value={issue.assignee_id || ''}
                  onChange={(_, val) => handleFieldChange('assignee_id', val)}
                  aria-label="Owner"
                  startDecorator={issue.assignee_id ? <PersonAvatar uid={issue.assignee_id} size={18} tooltip={false} /> : undefined}
                  sx={quietFieldSx}
                >
                  <Option value="">No owner</Option>
                  {members.map((m) => (
                    <Option key={m.uid} value={m.uid} label={ownerLabels.get(m.uid) || m.email}>
                      <PersonChip uid={m.uid} name={ownerLabels.get(m.uid) || m.email} size={18} tooltip={false} />
                    </Option>
                  ))}
                </Select>
              ) : (
                <Typography component="div" sx={{ ...valueTextSx, color: issue.assignee_id ? t.colors.textPrimary : t.colors.textTertiary }}>
                  {issue.assignee_id && personLabel(issue.assignee_id) ? (
                    <PersonChip uid={issue.assignee_id} name={personLabel(issue.assignee_id) || undefined} size={18} />
                  ) : (
                    'No owner'
                  )}
                </Typography>
              )}
            </Property>

            <Property label="Team">
              {canEditAllFields ? (
                <Select
                  variant="plain"
                  size="sm"
                  value={issue.department_id || ''}
                  onChange={(_, val) => handleFieldChange('department_id', val)}
                  aria-label="Team"
                  sx={quietFieldSx}
                >
                  <Option value="">No team</Option>
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.name}</Option>
                  ))}
                </Select>
              ) : (
                <Typography sx={valueTextSx}>
                  {departments.find((d) => d.id === issue.department_id)?.name || 'No team'}
                </Typography>
              )}
            </Property>

            <Property label="Project">
              {canEditAllFields ? (
                <Select
                  variant="plain"
                  size="sm"
                  value={issue.project_id || ''}
                  onChange={(_, val) => handleFieldChange('project_id', val)}
                  aria-label="Project"
                  sx={quietFieldSx}
                >
                  <Option value="">No project</Option>
                  {projects.map((p) => (
                    <Option key={p.id} value={p.id}>{p.name}</Option>
                  ))}
                </Select>
              ) : (
                <Typography sx={valueTextSx}>
                  {projects.find((p) => p.id === issue.project_id)?.name || 'No project'}
                </Typography>
              )}
            </Property>

            <Property label="Due" htmlFor={canEditAllFields ? `due-${issue.id}` : undefined}>
              {canEditAllFields ? (
                <Input
                  variant="plain"
                  size="sm"
                  type="date"
                  slotProps={{ input: { id: `due-${issue.id}` } }}
                  value={issue.due_date || ''}
                  onChange={(e) => handleFieldChange('due_date', e.target.value)}
                  sx={{ ...quietFieldSx, colorScheme: 'dark', width: 'fit-content', minWidth: 160 }}
                />
              ) : (
                <Typography sx={{ ...valueTextSx, color: issue.due_date ? t.colors.textPrimary : t.colors.textTertiary }}>
                  {issue.due_date || 'No due date'}
                </Typography>
              )}
            </Property>

            <Property label="Assigned by">
              <Typography component="div" sx={{ ...valueTextSx, color: assignedBy ? t.colors.textSecondary : t.colors.textTertiary }}>
                {assignedBy ? <PersonChip uid={issue.reporter_id || issue.created_by} name={assignedBy} size={18} /> : 'Unknown'}
              </Typography>
            </Property>
          </Box>

          {/* Description */}
          <Box sx={{ mt: 6 }}>
            <Typography component={canEditAllFields ? 'label' : 'h3'} htmlFor={canEditAllFields ? `desc-${issue.id}` : undefined} sx={{ ...labelSx, display: 'block', lineHeight: 1.5, mb: 1 }}>
              Description
            </Typography>
            {canEditAllFields ? (
              <Textarea
                minRows={3}
                maxRows={12}
                placeholder="Add details"
                value={description}
                slotProps={{ textarea: { id: `desc-${issue.id}` } }}
                onChange={(e) => setDescription(e.target.value)}
                onFocus={() => {
                  editingDescriptionRef.current = true;
                }}
                onBlur={() => {
                  editingDescriptionRef.current = false;
                  handleSaveDescription();
                }}
                variant="plain"
                sx={{
                  ...quietFieldSx,
                  alignItems: 'flex-start',
                  py: 1,
                  fontSize: t.typography.fontSize.regular,
                  letterSpacing: t.typography.tracking.regular,
                  lineHeight: t.typography.lineHeight.body,
                  color: t.colors.textSecondary,
                  '--Textarea-focusedThickness': '0px',
                }}
              />
            ) : (
              <Typography
                sx={{
                  fontSize: t.typography.fontSize.regular,
                  letterSpacing: t.typography.tracking.regular,
                  lineHeight: 1.6,
                  color: description ? t.colors.textSecondary : t.colors.textTertiary,
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}
              >
                {description || 'No description.'}
              </Typography>
            )}
          </Box>

          {issue.issue_type === 'bug' && issue.error_snippet && (
            <Box sx={{ mt: 4 }}>
              <Typography component="h3" sx={{ ...labelSx, lineHeight: 1.5, mb: 1 }}>
                Error
              </Typography>
              <Box
                component="pre"
                sx={{
                  m: 0,
                  p: 1.5,
                  bgcolor: t.colors.subtle,
                  borderRadius: t.radii.sm,
                  fontFamily: t.typography.monoFont,
                  fontSize: t.typography.fontSize.mini,
                  lineHeight: 1.55,
                  color: t.colors.textSecondary,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  maxHeight: 280,
                  overflow: 'auto',
                }}
              >
                {issue.error_snippet}
              </Box>
            </Box>
          )}

          {/* Discussion */}
          <Box component="section" aria-label="Discussion" sx={{ mt: 6 }}>
            <Typography component="h3" sx={{ ...labelSx, lineHeight: 1.5, mb: 2 }}>
              Discussion{comments.length > 0 ? ` ${comments.length}` : ''}
            </Typography>

            {loadingComments ? (
              <MessageThreadSkeleton count={2} />
            ) : comments.length === 0 ? (
              <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
                No replies yet.
              </Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                {comments.map((c) => {
                  const isHighlighted = matchesHighlightSnippet(c.body, highlightSnippet);
                  return (
                    <Box
                      key={c.id}
                      ref={isHighlighted ? highlightedCommentRef : undefined}
                      sx={{
                        mx: -1.5,
                        px: 1.5,
                        py: isHighlighted ? 1.25 : 0,
                        borderRadius: t.radii.sm,
                        bgcolor: isHighlighted ? t.colors.active : 'transparent',
                        transition: `background-color 600ms ease-out`,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75 }}>
                        <Typography component="div" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontSize: t.typography.fontSize.small, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}>
                          <PersonAvatar uid={c.author_id} name={c.author_name} size={20} />
                          {c.author_name}
                        </Typography>
                        <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, fontVariantNumeric: 'tabular-nums' }}>
                          {new Date(c.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </Typography>
                      </Box>
                      <Typography
                        component="div"
                        sx={{
                          pl: 3.5,
                          fontSize: t.typography.fontSize.regular,
                          letterSpacing: t.typography.tracking.regular,
                          lineHeight: 1.6,
                          color: t.colors.textSecondary,
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        <MentionMessageText
                          text={c.body}
                          members={members}
                          issues={cachedIssues}
                          onClickMember={(member) => setMentionDetail({ type: 'user', data: member })}
                          onClickIssue={(issueItem) => setMentionDetail({ type: 'issue', data: issueItem })}
                        />
                      </Typography>
                    </Box>
                  );
                })}
                <div ref={commentsEndRef} />
              </Box>
            )}
          </Box>
        </Box>

        {/* Reply */}
        <Box
          component="form"
          onSubmit={handleSendComment}
          sx={{
            position: 'relative',
            px: { xs: 2.5, md: 4 },
            py: 2,
            display: 'flex',
            gap: 1.5,
            alignItems: 'flex-end',
            flexShrink: 0,
          }}
        >
          <MentionAutocompletePopover
            trigger={mentionTrigger}
            members={members}
            issues={cachedIssues}
            currentUserId={currentUser?.uid || currentUser?.id || null}
            activeIndex={mentionIndex}
            onSelect={(insertion) => {
              if (!mentionTrigger) return;
              setCommentBody((prev) => applyMentionSelection(prev, mentionTrigger, insertion));
            }}
          />
          <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
            {commentBody && (
              <Box
                aria-hidden
                sx={{
                  position: 'absolute',
                  inset: 0,
                  px: 1.5,
                  py: 1,
                  pointerEvents: 'none',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflow: 'hidden',
                  fontFamily: t.typography.fontFamily,
                  fontSize: t.typography.fontSize.regular,
                  lineHeight: 1.5,
                  color: t.colors.textPrimary,
                  zIndex: 1,
                }}
              >
                <MentionMessageText text={commentBody} members={members} issues={cachedIssues} inlineOnly />
              </Box>
            )}
            <Textarea
              minRows={1}
              maxRows={5}
              placeholder="Reply. @ for people, # for tasks"
              aria-label="Reply"
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              onKeyDown={(e) => {
                if (mentionTrigger && mentionSuggestions.length > 0) {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setMentionIndex((prev) => (prev + 1) % mentionSuggestions.length);
                    return;
                  }
                  if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setMentionIndex((prev) => (prev - 1 + mentionSuggestions.length) % mentionSuggestions.length);
                    return;
                  }
                  if (e.key === 'Enter' || e.key === 'Tab') {
                    e.preventDefault();
                    const chosen = mentionSuggestions[mentionIndex] || mentionSuggestions[0];
                    if (chosen) {
                      const insertion = getMentionInsertion(mentionTrigger, chosen);
                      setCommentBody((prev) => applyMentionSelection(prev, mentionTrigger, insertion));
                    }
                    return;
                  }
                }
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendComment();
                }
              }}
              variant="plain"
              sx={{
                width: '100%',
                fontFamily: t.typography.fontFamily,
                fontSize: t.typography.fontSize.regular,
                lineHeight: 1.5,
                bgcolor: t.colors.canvas,
                borderRadius: t.radii.sm,
                px: 1.5,
                py: 1,
                '--Textarea-focusedThickness': '0px',
                '& textarea': {
                  color: commentBody ? 'transparent' : t.colors.textPrimary,
                  caretColor: t.colors.textPrimary,
                  position: 'relative',
                  zIndex: 2,
                },
              }}
            />
          </Box>
          <Button
            size="sm"
            type="submit"
            disabled={!commentBody.trim() || sending}
            sx={{ ...primaryButtonSx, minHeight: 38, px: 2 }}
          >
            {sending ? 'Sending' : 'Send'}
          </Button>
        </Box>
      </Box>
      <MentionDetailModal
        detail={mentionDetail}
        members={members}
        projects={projects}
        departments={departments}
        onClose={() => setMentionDetail(null)}
      />

      <Modal open={confirmDeleteOpen} onClose={() => !deleting && setConfirmDeleteOpen(false)}>
        <ModalDialog aria-labelledby="delete-task-title" sx={{ width: 420, maxWidth: '92vw', p: 3 }}>
          <Typography
            id="delete-task-title"
            component="h2"
            sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
          >
            Delete {issue.issue_key}?
          </Typography>
          <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.textSecondary }}>
            “{issue.title}” and its replies will be removed for everyone. This can’t be undone.
          </Typography>
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <TextButton disabled={deleting} onClick={() => setConfirmDeleteOpen(false)}>
              Cancel
            </TextButton>
            <Button
              size="sm"
              disabled={deleting}
              onClick={handleDelete}
              sx={{
                bgcolor: t.colors.risk,
                color: t.colors.canvas,
                fontWeight: t.typography.weights.medium,
                '&:hover': { bgcolor: '#e86a62' },
              }}
            >
              {deleting ? 'Deleting' : 'Delete task'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>
    </>
  );
}

const propertyLabelSx = {
  fontSize: linearTokens.typography.fontSize.small,
  letterSpacing: linearTokens.typography.tracking.small,
  color: linearTokens.colors.textTertiary,
  lineHeight: '32px',
};

// One property: a grey label on the left, its value (or a quiet field) on the right.
function Property({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <>
      <Typography component={htmlFor ? 'label' : 'span'} htmlFor={htmlFor} sx={propertyLabelSx}>
        {label}
      </Typography>
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </>
  );
}

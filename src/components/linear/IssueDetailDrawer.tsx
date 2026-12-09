'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Select,
  Option,
  Textarea,
  Button,
  Avatar,
  Chip,
  Divider,
  Modal,
  ModalDialog,
} from '@mui/joy';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { linearTokens } from '../../theme/linearTheme';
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

  return (
    <>
      <Box
        onClick={handleClose}
        aria-hidden="true"
        sx={{
          position: 'fixed',
          inset: 0,
          bgcolor: 'rgba(0, 0, 0, 0.35)',
          zIndex: 1300,
          opacity: isClosing ? 0 : 1,
          transition: 'opacity 0.2s ease',
        }}
      />
      <Box
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={issue.title ? `Issue: ${issue.title}` : 'Issue details'}
        tabIndex={-1}
        onKeyDown={handlePanelKeyDown}
        sx={{
          outline: 'none',
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: { xs: '100%', md: '460px' },
          zIndex: 1301,
          bgcolor: linearTokens.colors.surface,
          borderLeft: `1px solid ${linearTokens.colors.borderSubtle}`,
          boxShadow: linearTokens.shadows.commandMenu,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          transform: isClosing ? 'translateX(100%)' : 'translateX(0)',
          opacity: isClosing ? 0 : 1,
          transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease',
          animation: 'issueDrawerSlideIn 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
          '@keyframes issueDrawerSlideIn': {
            from: {
              transform: 'translateX(100%)',
              opacity: 0,
            },
            to: {
              transform: 'translateX(0)',
              opacity: 1,
            },
          },
        }}
      >
      {/* Top Bar */}
      <Box
        sx={{
          height: linearTokens.dimensions.headerHeight,
          px: 2,
          borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            level="body-xs"
            sx={{
              fontFamily: linearTokens.typography.monoFont,
              color: linearTokens.colors.textTertiary,
              fontWeight: 600,
            }}
          >
            {issue.issue_key}
          </Typography>
          <Chip
            size="sm"
            sx={{
              bgcolor: typeToken.bg,
              color: typeToken.color,
              fontSize: linearTokens.typography.fontSize.micro,
              fontWeight: 600,
              borderRadius: linearTokens.radii.r4,
            }}
          >
            {typeToken.label}
          </Chip>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {canDelete && (
            <IconButton aria-label="Delete issue"
              size="sm"
              variant="plain"
              onClick={() => setConfirmDeleteOpen(true)}
              title="Delete issue"
              sx={{
                color: linearTokens.colors.textMuted,
                '&:hover': { color: linearTokens.colors.severity.critical.color, bgcolor: linearTokens.colors.hover },
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
          <IconButton aria-label="Close issue"
            size="sm"
            variant="plain"
            onClick={handleClose}
            sx={{ color: linearTokens.colors.textTertiary, '&:hover': { color: linearTokens.colors.textPrimary } }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Box>

      {/* Scrollable Content */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Title */}
        <Typography
          level="title-md"
          sx={{
            color: linearTokens.colors.textPrimary,
            fontWeight: linearTokens.typography.weights.semibold,
            lineHeight: 1.4,
          }}
        >
          {issue.title}
        </Typography>

        {/* Controls Grid (Status editable for assignees; all fields editable for creator/Admin/CEO) */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
              Status
            </Typography>
            {canEditStatus ? (
              <Select
                size="sm"
                value={issue.status}
                onChange={(_, val) => handleFieldChange('status', val)}
                sx={{
                  bgcolor: linearTokens.colors.subtle,
                  borderColor: linearTokens.colors.borderSubtle,
                  color: statusToken.color,
                  fontSize: linearTokens.typography.fontSize.mini,
                  fontWeight: 500,
                }}
              >
                {Object.values(linearTokens.colors.status).map((s) => (
                  <Option key={s.id} value={s.id}>{s.label}</Option>
                ))}
              </Select>
            ) : (
              <Box
                sx={{
                  px: 1.25,
                  py: 0.75,
                  bgcolor: linearTokens.colors.canvas,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  borderRadius: linearTokens.radii.sm,
                }}
              >
                <Typography level="body-xs" sx={{ color: statusToken.color, fontWeight: 600 }}>
                  {statusToken.label}
                </Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
              Assigned To
            </Typography>
            {canEditAllFields ? (
              <Select
                size="sm"
                placeholder="Assigned To"
                value={issue.assignee_id || ''}
                onChange={(_, val) => handleFieldChange('assignee_id', val)}
                sx={{
                  bgcolor: linearTokens.colors.subtle,
                  borderColor: linearTokens.colors.borderSubtle,
                  color: linearTokens.colors.textSecondary,
                  fontSize: linearTokens.typography.fontSize.mini,
                }}
              >
                <Option value="">Unassigned</Option>
                {members.map((m) => {
                  const pos = m.jobTitle || m.job_title || m.UsersTitle;
                  return (
                    <Option key={m.uid} value={m.uid}>
                      {m.name || m.email}{pos ? ` · ${pos}` : ''}
                    </Option>
                  );
                })}
              </Select>
            ) : (
              <Box
                sx={{
                  px: 1.25,
                  py: 0.75,
                  bgcolor: linearTokens.colors.canvas,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  borderRadius: linearTokens.radii.sm,
                }}
              >
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary }}>
                  {(() => {
                    const assignee = members.find((m) => m.uid === issue.assignee_id);
                    if (!assignee) return 'Unassigned';
                    const pos = assignee.jobTitle || assignee.job_title || assignee.UsersTitle;
                    return `${assignee.name || assignee.email}${pos ? ` · ${pos}` : ''}`;
                  })()}
                </Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
              Project
            </Typography>
            {canEditAllFields ? (
              <Select
                size="sm"
                placeholder="Project"
                value={issue.project_id || ''}
                onChange={(_, val) => handleFieldChange('project_id', val)}
                sx={{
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
            ) : (
              <Box
                sx={{
                  px: 1.25,
                  py: 0.75,
                  bgcolor: linearTokens.colors.canvas,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  borderRadius: linearTokens.radii.sm,
                }}
              >
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                  {projects.find((p) => p.id === issue.project_id)?.name || 'None'}
                </Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
              Team
            </Typography>
            {canEditAllFields ? (
              <Select
                size="sm"
                placeholder="Team"
                value={issue.department_id || ''}
                onChange={(_, val) => handleFieldChange('department_id', val)}
                sx={{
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
            ) : (
              <Box
                sx={{
                  px: 1.25,
                  py: 0.75,
                  bgcolor: linearTokens.colors.canvas,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  borderRadius: linearTokens.radii.sm,
                }}
              >
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                  {departments.find((d) => d.id === issue.department_id)?.name || 'None'}
                </Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, gridColumn: '1 / -1' }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
              Assigned By
            </Typography>
            <Box
              sx={{
                px: 1.25,
                py: 0.75,
                bgcolor: linearTokens.colors.canvas,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
              }}
            >
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                {(() => {
                  const assignedById = issue.reporter_id || issue.created_by;
                  const creator = assignedById ? members.find((m) => m.uid === assignedById) : null;
                  if (!creator) return 'Unknown';
                  const pos = creator.jobTitle || creator.job_title || creator.UsersTitle;
                  return `${creator.name || creator.email}${pos ? ` · ${pos}` : ''}`;
                })()}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Description */}
        <Box>
          <Typography
            level="body-xs"
            sx={{ color: linearTokens.colors.textTertiary, mb: 0.75, fontWeight: 500 }}
          >
            Description
          </Typography>
          {canEditAllFields ? (
            <Textarea
              minRows={3}
              maxRows={6}
              placeholder="Add details..."
              value={description}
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
                fontSize: linearTokens.typography.fontSize.small,
                color: linearTokens.colors.textSecondary,
                bgcolor: linearTokens.colors.canvas,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
                p: 1.25,
                '--Textarea-focusedThickness': '0px',
              }}
            />
          ) : (
            <Typography
              level="body-sm"
              sx={{
                color: description ? linearTokens.colors.textSecondary : linearTokens.colors.textMuted,
                bgcolor: linearTokens.colors.canvas,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
                p: 1.25,
                whiteSpace: 'pre-wrap',
              }}
            >
              {description || 'No description provided.'}
            </Typography>
          )}
        </Box>

        {/* Error Snippet (only for bugs) */}
        {issue.issue_type === 'bug' && issue.error_snippet && (
          <Box>
            <Typography
              level="body-xs"
              sx={{ color: linearTokens.colors.textTertiary, mb: 0.75, fontWeight: 500 }}
            >
              Error Snippet
            </Typography>
            <Box
              sx={{
                p: 1.25,
                bgcolor: linearTokens.colors.canvas,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
                fontFamily: linearTokens.typography.monoFont,
                fontSize: linearTokens.typography.fontSize.mini,
                color: linearTokens.colors.severity.critical.color,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {issue.error_snippet}
            </Box>
          </Box>
        )}

        <Divider sx={{ bgcolor: linearTokens.colors.borderSubtle }} />

        {/* Discussion Thread */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, fontWeight: 600 }}>
            DISCUSSION ({comments.length})
          </Typography>

          {loadingComments ? (
            <MessageThreadSkeleton count={2} />
          ) : comments.length === 0 ? (
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
              No comments yet. Discuss root cause, decisions, or next steps here.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              {comments.map((c) => {
                const commentAuthor = c.author_id ? members.find((m) => m.uid === c.author_id) : null;
                const authorAvatar = commentAuthor?.avatarUrl || commentAuthor?.avatar_url || c.author_avatar_url || undefined;
                const authorInitial = (c.author_name || commentAuthor?.name || 'M').trim().charAt(0).toUpperCase();
                const isHighlighted = matchesHighlightSnippet(c.body, highlightSnippet);
                return (
                <Box
                  key={c.id}
                  ref={isHighlighted ? highlightedCommentRef : undefined}
                  sx={{
                    p: 1.25,
                    bgcolor: isHighlighted ? 'rgba(129, 140, 248, 0.09)' : linearTokens.colors.canvas,
                    border: isHighlighted
                      ? '1px solid rgba(129, 140, 248, 0.30)'
                      : `1px solid ${linearTokens.colors.borderSubtle}`,
                    boxShadow: isHighlighted
                      ? '0 0 12px rgba(129, 140, 248, 0.08)'
                      : 'none',
                    borderRadius: linearTokens.radii.sm,
                    transition: 'background-color 0.6s ease-out, border-color 0.6s ease-out, box-shadow 0.6s ease-out',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Avatar
                        size="sm"
                        src={authorAvatar}
                        slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                        sx={{
                          width: 20,
                          height: 20,
                          fontSize: '10px',
                          bgcolor: linearTokens.colors.buttonInvertBg,
                          color: linearTokens.colors.textPrimary,
                        }}
                      >
                        {authorInitial}
                      </Avatar>
                      <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                        {c.author_name}
                      </Typography>
                      <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                        {c.author_title}
                      </Typography>
                    </Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                      {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                  </Box>
                  <Typography level="body-sm" sx={{ color: linearTokens.colors.textSecondary, whiteSpace: 'pre-wrap' }}>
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

      {/* Comment Composer */}
      <Box
        component="form"
        onSubmit={handleSendComment}
        sx={{
          position: 'relative',
          p: 1.5,
          borderTop: `1px solid ${linearTokens.colors.borderSubtle}`,
          bgcolor: linearTokens.colors.canvas,
          display: 'flex',
          gap: 1,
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
                px: 1.25,
                py: 0.75,
                pointerEvents: 'none',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflow: 'hidden',
                fontFamily: linearTokens.typography.fontFamily,
                fontSize: linearTokens.typography.fontSize.small,
                lineHeight: 1.5,
                color: linearTokens.colors.textPrimary,
                zIndex: 1,
              }}
            >
              <MentionMessageText
                text={commentBody}
                members={members}
                issues={cachedIssues}
                inlineOnly
              />
            </Box>
          )}
          <Textarea
            minRows={1}
            maxRows={3}
            placeholder="Reply in thread... (@ people, # tasks)"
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
              fontFamily: linearTokens.typography.fontFamily,
              fontSize: linearTokens.typography.fontSize.small,
              lineHeight: 1.5,
              color: commentBody ? 'transparent' : linearTokens.colors.textPrimary,
              bgcolor: linearTokens.colors.subtle,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              borderRadius: linearTokens.radii.sm,
              px: 1.25,
              py: 0.75,
              '--Textarea-focusedThickness': '0px',
              '& textarea': {
                color: commentBody ? 'transparent' : linearTokens.colors.textPrimary,
                caretColor: linearTokens.colors.textPrimary,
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
          sx={{
            bgcolor: linearTokens.colors.buttonPrimaryBg,
            color: linearTokens.colors.buttonPrimaryText,
            minWidth: 36,
            px: 1.25,
            '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
            '&.Mui-disabled': {
              bgcolor: linearTokens.colors.buttonSecondaryBg,
              color: linearTokens.colors.textMuted,
            },
          }}
        >
          <SendIcon sx={{ fontSize: 15 }} />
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

    {/* Delete Issue Confirmation Modal */}
    <Modal open={confirmDeleteOpen} onClose={() => !deleting && setConfirmDeleteOpen(false)}>
      <ModalDialog
        sx={{
          width: 400,
          maxWidth: '92vw',
          p: 2.5,
          bgcolor: linearTokens.colors.surface,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          boxShadow: linearTokens.shadows.commandMenu,
        }}
      >
        <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.75 }}>
          Delete {issue.issue_key}
        </Typography>
        <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2.5, lineHeight: 1.5 }}>
          Are you sure you want to delete <Box component="span" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>{issue.title}</Box>? This action cannot be undone.
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button
            size="sm"
            variant="plain"
            disabled={deleting}
            onClick={() => setConfirmDeleteOpen(false)}
            sx={{
              bgcolor: 'transparent',
              color: linearTokens.colors.textPrimary,
              '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
            }}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={deleting}
            onClick={handleDelete}
            sx={{
              bgcolor: linearTokens.colors.severity.critical.bg,
              color: linearTokens.colors.severity.critical.color,
              border: `1px solid ${linearTokens.colors.severity.critical.color}`,
              fontWeight: 600,
              '&:hover': {
                bgcolor: linearTokens.colors.severity.critical.color,
                color: linearTokens.colors.buttonPrimaryText,
              },
            }}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
    </>
  );
}

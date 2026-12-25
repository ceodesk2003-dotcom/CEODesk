'use client';

import { PersonAvatar, PersonChip } from '../ui/People';
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  Checkbox,
} from '@mui/joy';
import { linearTokens, quietFieldSx, primaryButtonSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import { canChangeTask, isTaskReviewer, needsReviewFrom } from '../../lib/permissions';
import { approveTask, sendBackTask, sendForReview, setTaskStatus, shortDate, tellDueDateMoved, tellOwnerOfChange } from '../../lib/taskVerbs';
import SendBackDialog from './SendBackDialog';
import { getTaskStatusHistory } from '../../lib/supabaseService';
import { localDate } from '../../lib/dates';
import StatusDot, { savingText, statusMenuArrow, statusMenuArrowSx } from '../ui/StatusDot';
import ConfirmDialog from '../ConfirmDialog';
import InlineEdit, { EditedMark, useEditWindow } from '../ui/InlineEdit';
import { SendKey } from '../ui/AskLine';
import {
  updateIssue,
  deleteIssue,
  deleteIssueComment,
  editIssueComment,
  addIssueComment,
  subscribeToIssueComments,
  createNotification,
  createNotificationsForMentions,
} from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import TodoList from '../todos/TodoList';
import { useToast } from '../../contexts/ToastContext';
import { MessageThreadSkeleton } from './ShimmerSkeleton';
import { useLinkedDocs } from '../../lib/linkedDocs';
import MentionedIn from './MentionedIn';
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
import BlockedReasonDialog from './BlockedReasonDialog';
import TaskPlacementDialog from './TaskPlacementDialog';
import { isMenuEscape } from '../ui/menuEscape';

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
  const { currentWorkspace, currentUser, capabilities, timeZone } = useAuth();
  const toast = useToast();
  // A status change shows at once. `saving` until the server confirms; the
  // value stays until the task itself (updated live) has the new status.
  const [optimisticStatus, setOptimisticStatus] = useState<{ value: string; saving: boolean } | null>(null);
  // "Blocked" asks for the reason first (BlockedReasonDialog).
  const [askBlockReason, setAskBlockReason] = useState(false);
  useEffect(() => {
    setOptimisticStatus(null);
  }, [issue?.id]);
  useEffect(() => {
    if (optimisticStatus && !optimisticStatus.saving && issue?.status === optimisticStatus.value) {
      setOptimisticStatus(null);
    }
  }, [issue?.status, optimisticStatus]);
  // Owner, creator, the task's team lead and project lead, CEO and admins
  // change a task; everyone else who sees it may comment (ontology, part 5).
  const canChange = canChangeTask(issue, currentUser?.uid || currentUser?.id, capabilities, projects);
  const canEditStatus = canChange;
  const canEditAllFields = canChange;
  // Only the person who created a task can delete it (migration 28).
  const myId = currentUser?.uid || currentUser?.id || null;
  // Review (migration 62): a reviewed task is finished by a reviewer, not its owner.
  const reviewed = needsReviewFrom(issue);
  const reviewer = isTaskReviewer(issue, myId, capabilities, projects);
  const givenToSomeoneElse = Boolean(issue?.assignee_id && issue.assignee_id !== (issue?.reporter_id || issue?.created_by));
  const [askSendBack, setAskSendBack] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  useEffect(() => {
    setHistory([]);
    if (!issue?.id) return;
    let stopped = false;
    getTaskStatusHistory(issue.id)
      .then((rows) => !stopped && setHistory(rows))
      .catch(console.error);
    return () => {
      stopped = true;
    };
  }, [issue?.id, issue?.status]);
  const canDelete = Boolean(myId && issue?.reporter_id && issue.reporter_id === myId);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [commentBody, setCommentBody] = useState('');
  /** The comment being answered, shown above the box until sent or cancelled. */
  const [replyTo, setReplyTo] = useState<any | null>(null);
  /** The original briefly lights up after you jump to it from a reply. */
  const [flashId, setFlashId] = useState<string | null>(null);
  const replyInputRef = useRef<HTMLTextAreaElement | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const saveCommentEdit = async (id: string, text: string) => {
    try {
      const row = await editIssueComment(id, text);
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, body: row.body, edited_at: row.edited_at } : c)));
      setEditingCommentId(null);
    } catch (err) {
      toast.error(err, "Couldn't save your edit.");
      throw err;
    }
  };
  const [commentToDelete, setCommentToDelete] = useState<any | null>(null);
  const [deletingComment, setDeletingComment] = useState(false);
  const confirmDeleteComment = async () => {
    if (!commentToDelete || deletingComment) return;
    setDeletingComment(true);
    try {
      await deleteIssueComment(commentToDelete.id);
      const goneId = commentToDelete.id;
      setComments((prev) => prev.filter((c) => c.id !== goneId));
      if (replyTo?.id === goneId) setReplyTo(null);
      setCommentToDelete(null);
    } catch (err) {
      toast.error(err, "Couldn't delete the comment.");
    } finally {
      setDeletingComment(false);
    }
  };
  // Choosing Reply puts you straight in the box.
  useEffect(() => {
    if (replyTo) replyInputRef.current?.focus();
  }, [replyTo]);
  const [sending, setSending] = useState(false);
  const [description, setDescription] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  // Assigning a task in a project to someone who isn't on it adds them to the
  // project (the database does it, migration 43). Asked first.
  const [placing, setPlacing] = useState(false);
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
  const commentsById = new Map(comments.map((c: any) => [c.id, c]));
  const jumpToComment = (id: string) => {
    const el = document.querySelector(`[data-comment-id="${CSS.escape(id)}"]`);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setFlashId(id);
    setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 1600);
  };
  const cachedIssues = currentWorkspace?.id ? (getWorkspaceCache(currentWorkspace.id).issues || []) : [];
  const mentionTrigger = detectMentionTrigger(commentBody);
  const mentionDocs = useLinkedDocs(currentWorkspace?.id);
  const mentionSuggestions = getMentionSuggestions(
    mentionTrigger,
    members,
    cachedIssues,
    currentUser?.uid || currentUser?.id || null,
    mentionDocs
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
    if (e.defaultPrevented || confirmDeleteOpen || commentToDelete || placing || askSendBack || askBlockReason) return;
    if (e.key === 'Escape') {
      // Let Escape dismiss the mention list first.
      if (mentionTrigger && mentionSuggestions.length > 0) return;
      // An open menu (status, for example) closes on its own: one Escape, one layer.
      if (isMenuEscape(e, 'escapeKeyDown')) return;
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
    setReplyTo(null);
    setEditingCommentId(null);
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

  // A new comment while the panel is open scrolls to it. Opening a task doesn't:
  // it starts at the top, with the title in view.
  const commentsSeen = useRef<{ id: string; n: number } | null>(null);
  useEffect(() => {
    if (loadingComments || !issue?.id) return;
    const seen = commentsSeen.current;
    if (seen && seen.id === issue.id && comments.length > seen.n) {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    commentsSeen.current = { id: issue.id, n: comments.length };
  }, [comments.length, loadingComments, issue?.id]);

  // What was just saved shows at once; the live update then catches up and replaces it.
  const [placed, setPlaced] = useState<{ id: string; assignee_id: string; department_id: string; project_id: string | null } | null>(null);
  const savedPlace = { assignee_id: issue?.assignee_id || '', department_id: issue?.department_id || '', project_id: issue?.project_id || null };
  const place = placed && placed.id === issue?.id ? placed : savedPlace;
  useEffect(() => {
    if (!placed) return;
    if (
      placed.id !== issue?.id ||
      (placed.assignee_id === savedPlace.assignee_id && placed.department_id === savedPlace.department_id && placed.project_id === savedPlace.project_id)
    )
      setPlaced(null);
  }, [placed, issue?.id, savedPlace.assignee_id, savedPlace.department_id, savedPlace.project_id]);
  if (!issue) return null;

  const typeToken = linearTokens.colors.issueType[issue.issue_type] || linearTokens.colors.issueType.feature;
  // Same-named people stay apart in the closed "Assigned to" field too.
  const ownerLabels = personLabels(members);
  // The plain name; hovering it shows the job title.
  const personLabel = (uid?: string | null) => {
    const m = uid ? members.find((x) => x.uid === uid) : null;
    return m ? m.name || m.email : null;
  };
  const shownStatus = optimisticStatus?.value ?? issue.status;
  const statusSaving = Boolean(optimisticStatus?.saving);
  const statusToken = linearTokens.colors.status[shownStatus] || linearTokens.colors.status.todo;

  /** Runs one review verb with the status shown at once, as for any status change. */
  const runReview = async (value: string, verb: () => Promise<void>, failText: string) => {
    if (reviewBusy) return;
    setReviewBusy(true);
    setOptimisticStatus({ value, saving: true });
    let saved = true;
    try {
      await verb();
    } catch (err) {
      saved = false;
      toast.error(err, failText);
    } finally {
      setReviewBusy(false);
    }
    setOptimisticStatus((prev) => (prev?.value !== value ? prev : saved ? { value, saving: false } : null));
    // The clicked button is gone now. Give the focus back to the panel, so
    // Escape still closes it and Tab still starts inside it.
    requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (panel && !panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
    });
  };
  const doSendForReview = () =>
    currentWorkspace?.id &&
    runReview('in_review', () => sendForReview({ workspaceId: currentWorkspace.id, issue, user: currentUser }), "Couldn't send it for review.");
  const doApprove = () =>
    currentWorkspace?.id &&
    runReview('done', () => approveTask({ workspaceId: currentWorkspace.id, issue, user: currentUser }), "Couldn't approve it.");
  const doSendBack = (reason: string, newDue: string | null) =>
    currentWorkspace?.id &&
    runReview(
      'in_progress',
      () =>
        sendBackTask({
          workspaceId: currentWorkspace.id,
          issue,
          user: currentUser,
          reason,
          newDue,
          onSideError: (err, message) => toast.error(err, message),
        }),
      "Couldn't send it back."
    );

  const handleStatusChange = async (value: string, reason?: string) => {
    if (value === shownStatus) return;
    // A reviewed task goes through the review verbs, so the right people are told.
    if (reviewed) {
      if (value === 'in_review' && !reviewer) return void doSendForReview();
      if (value === 'done' && reviewer) return void doApprove();
      if (shownStatus === 'in_review' && reviewer && value !== 'canceled' && value !== 'blocked') {
        setAskSendBack(true);
        return;
      }
    }
    if (value === 'blocked' && reason === undefined) {
      setAskBlockReason(true);
      return;
    }
    if (!currentWorkspace?.id) return;
    setOptimisticStatus({ value, saving: true });
    let saved = true;
    try {
      await setTaskStatus({
        workspaceId: currentWorkspace.id,
        issue,
        status: value,
        reason,
        user: currentUser,
        members,
        projects,
        onSideError: (err, message) => toast.error(err, message),
      });
    } catch (err) {
      saved = false;
      toast.error(err, "Couldn't change the status.");
    }
    // A later change may have replaced this one meanwhile: only touch our own.
    setOptimisticStatus((prev) =>
      prev?.value !== value ? prev : saved ? { value, saving: false } : null
    );
  };

  /** Saves one field. Returns false (after showing why) if it wasn't saved. */
  const handleFieldChange = async (field: string, value: any): Promise<boolean> => {
    try {
      // A yes/no field keeps its false; an emptied text field becomes null.
      await updateIssue(issue.id, { [field]: typeof value === 'boolean' ? value : value || null });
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

      // The owner hears when someone else changes the review or the description.
      if (currentWorkspace?.id && (field === 'needs_review' || field === 'description')) {
        tellOwnerOfChange({
          workspaceId: currentWorkspace.id,
          issue,
          user: currentUser,
          what: field === 'needs_review' ? (value ? 'turned on review for' : 'turned off review for') : 'changed the description of',
        });
      }

      return true;
    } catch (err) {
      const FIELD_LABELS: Record<string, string> = {
        status: 'status',
        assignee_id: 'assignee',
        department_id: 'team',
        project_id: 'project',
        description: 'description',
        due_date: 'due date',
        needs_review: 'review setting',
      };
      toast.error(err, `Couldn't change the ${FIELD_LABELS[field] || field}.`);
      return false;
    }
  };

  const issueProject = place.project_id ? projects.find((p: any) => p.id === place.project_id) : null;
  const myUid = currentUser?.uid || currentUser?.id;
  const teamName = place.department_id ? departments.find((d: any) => d.id === place.department_id)?.name || 'Current team' : '';
  const projectName = issueProject?.name || (place.project_id ? 'Current project' : '');
  // A team with projects needs one, as in the "New task" window.
  const projectMissing = !place.project_id && Boolean(place.department_id) && projects.some((p: any) => p.department_id === place.department_id);

  /** Owner, team and project change together, so they never disagree. */
  const savePlacement = async (patch: { assignee_id: string; department_id: string; project_id: string | null }) => {
    try {
      await updateIssue(issue.id, patch);
    } catch (err) {
      toast.error(err, "Couldn't change the owner, team and project.");
      return false;
    }
    const before = place.assignee_id;
    setPlaced({ id: issue.id, ...patch });
    // The owner before hears that the task went to someone else, or moved team or project.
    if (currentWorkspace?.id && before) {
      const ownerBefore = { ...issue, assignee_id: before };
      if (patch.assignee_id !== before) {
        const to = members.find((m: any) => m.uid === patch.assignee_id)?.name || 'someone else';
        tellOwnerOfChange({ workspaceId: currentWorkspace.id, issue: ownerBefore, user: currentUser, what: `gave ${to}`, body: issue.title });
      } else if (patch.department_id !== place.department_id || (patch.project_id || null) !== (place.project_id || null)) {
        tellOwnerOfChange({ workspaceId: currentWorkspace.id, issue: ownerBefore, user: currentUser, what: 'moved the team or project of' });
      }
    }
    if (patch.assignee_id !== before && currentWorkspace?.id) {
      const actorName = currentUser?.name || currentUser?.email || 'Someone';
      createNotification({
        workspaceId: currentWorkspace.id,
        userId: patch.assignee_id,
        actorId: myUid || null,
        type: 'issue_assigned',
        title: `${actorName} assigned you ${issue.issue_key}`,
        body: issue.title,
        targetView: 'issues',
        targetId: issue.id,
      }).catch(console.error);
    }
    return true;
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
    const answering = replyTo;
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
        replyToId: answering?.id || null,
      });
      setCommentBody('');
      setReplyTo(null);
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

      // Tell the person you answered, unless it's your own comment or they were mentioned.
      const answeredId: string | null = answering?.author_id || null;
      const tellAnswered = Boolean(answeredId && answeredId !== actorId && !mentionedIds.includes(answeredId));
      if (tellAnswered) {
        createNotification({
          workspaceId: currentWorkspace.id,
          userId: answeredId,
          actorId,
          type: 'reply',
          title: `${actorName} replied to you on ${issue.issue_key}`,
          body: bodyText.length > 140 ? `${bodyText.slice(0, 140)}...` : bodyText,
          targetView: 'issues',
          targetId: issue.id,
        }).catch(console.error);
      }

      const participantIds = Array.from(
        new Set([issue.assignee_id, issue.reporter_id].filter(Boolean))
      ).filter((id) => id !== actorId && !mentionedIds.includes(id) && !(tellAnswered && id === answeredId));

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
  // The owner of a reviewed task can't pick Finished: they send it for review.
  const statusOptions = Object.values(t.colors.status).filter((s: any) => !(reviewed && !reviewer && s.id === 'done' && shownStatus !== 'done'));
  // "Sent for review 18 Dec · Sent back 19 Dec · Approved 20 Dec"
  const reviewSteps = history
    .map((h: any) => {
      const day = shortDate(String(h.created_at).slice(0, 10));
      if (h.to_status === 'in_review') return `Sent for review ${day}`;
      if (h.from_status === 'in_review' && h.to_status === 'done') return `Approved ${day}`;
      if (h.from_status === 'in_review' && h.to_status !== 'canceled') return `Sent back ${day}`;
      return null;
    })
    .filter(Boolean) as string[];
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
  const statusDot = (color: string, saving = false) => <StatusDot color={color} saving={saving} />;

  // Drawn at the top of the page, so no moved or layered container around it
  // can shift it off the right edge or show through it.
  if (typeof document === 'undefined') return null;
  return createPortal(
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
                  value={shownStatus}
                  onChange={(e, val) => e && val && handleStatusChange(val as string)}
                  aria-label="Status"
                  aria-busy={statusSaving}
                  // Only people who may change the task get this menu and its arrow.
                  indicator={statusMenuArrow}
                  renderValue={(o) => (
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                      {statusDot(statusToken.color, statusSaving)}
                      {o?.label}
                      {statusSaving && savingText}
                    </Box>
                  )}
                  sx={{ ...quietFieldSx, ...statusMenuArrowSx, width: 'fit-content' }}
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

            {givenToSomeoneElse && (reviewed || reviewer) && (
              <Property label="Review">
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1, minHeight: 32 }}>
                  {reviewer && shownStatus !== 'done' && shownStatus !== 'canceled' ? (
                    <Checkbox
                      size="sm"
                      label="Needs review"
                      checked={Boolean(issue.needs_review)}
                      onChange={(e) => handleFieldChange('needs_review', e.target.checked)}
                      sx={{ color: t.colors.textSecondary, fontSize: t.typography.fontSize.small, mr: 1 }}
                    />
                  ) : (
                    <Typography sx={{ ...valueTextSx, color: t.colors.textSecondary }}>{reviewed ? 'Needed' : 'Not needed'}</Typography>
                  )}
                  {reviewed && !reviewer && canEditStatus && !['in_review', 'done', 'canceled'].includes(shownStatus) && (
                    <TextButton onClick={() => doSendForReview()} disabled={reviewBusy}>
                      Send for review
                    </TextButton>
                  )}
                  {reviewed && reviewer && shownStatus === 'in_review' && (
                    <>
                      <TextButton onClick={() => doApprove()} disabled={reviewBusy}>
                        Approve
                      </TextButton>
                      <TextButton onClick={() => setAskSendBack(true)} disabled={reviewBusy}>
                        Send back
                      </TextButton>
                    </>
                  )}
                </Box>
                {reviewSteps.length > 0 && (
                  <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, lineHeight: 1.6 }}>
                    {reviewSteps.join(' · ')}
                  </Typography>
                )}
              </Property>
            )}

            <Property label="Assigned to">
              {canEditAllFields ? (
                <PlaceButton label="Assigned to" onClick={() => setPlacing(true)}>
                  {place.assignee_id && personLabel(place.assignee_id) ? (
                    <PersonChip uid={place.assignee_id} name={personLabel(place.assignee_id) || undefined} size={18} tooltip={false} />
                  ) : (
                    <Box component="span" sx={{ color: t.colors.risk }}>Choose someone</Box>
                  )}
                </PlaceButton>
              ) : (
                <Typography component="div" sx={{ ...valueTextSx, color: place.assignee_id ? t.colors.textPrimary : t.colors.textTertiary }}>
                  {place.assignee_id && personLabel(place.assignee_id) ? (
                    <PersonChip uid={place.assignee_id} name={personLabel(place.assignee_id) || undefined} size={18} />
                  ) : (
                    'No one'
                  )}
                </Typography>
              )}
            </Property>

            {place.assignee_id && issue.assigned_at ? (
              <Property label="Assigned on">
                <Typography sx={{ ...valueTextSx, color: t.colors.textSecondary, fontVariantNumeric: 'tabular-nums' }}>
                  <time dateTime={issue.assigned_at} title={new Date(issue.assigned_at).toLocaleString()}>
                    {assignedOnLabel(issue.assigned_at)}
                  </time>
                </Typography>
              </Property>
            ) : null}

            <Property label="Team">
              {canEditAllFields ? (
                <PlaceButton label="Team" onClick={() => setPlacing(true)}>
                  {teamName || <Box component="span" sx={{ color: t.colors.risk }}>Choose a team</Box>}
                </PlaceButton>
              ) : (
                <Typography sx={valueTextSx}>{teamName || 'No team'}</Typography>
              )}
            </Property>

            <Property label="Project">
              {canEditAllFields ? (
                <PlaceButton label="Project" onClick={() => setPlacing(true)}>
                  {projectName ||
                    (projectMissing ? (
                      <Box component="span" sx={{ color: t.colors.risk }}>Choose a project</Box>
                    ) : (
                      <Box component="span" sx={{ color: t.colors.textTertiary }}>No project in this team</Box>
                    ))}
                </PlaceButton>
              ) : (
                <Typography sx={valueTextSx}>{projectName || 'No project'}</Typography>
              )}
            </Property>

            <Property label="Due" htmlFor={canEditAllFields ? `due-${issue.id}` : undefined}>
              {canEditAllFields ? (
                <DueDateField
                  key={issue.id}
                  id={`due-${issue.id}`}
                  saved={issue.due_date || ''}
                  onSave={(value) => handleFieldChange('due_date', value)}
                  // One notice to the creator per visit to the field, old date to final date.
                  onFinish={(from, to) =>
                    currentWorkspace?.id && tellDueDateMoved({ workspaceId: currentWorkspace.id, issue, from, to, user: currentUser })
                  }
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

          <MentionedIn
            issueId={issue.id}
            texts={[issue.description || '', ...comments.map((c) => c.body || '')]}
            docs={mentionDocs}
            members={members}
            departments={departments}
            projects={projects}
            onLeave={(then) => {
              handleClose();
              // Another task opens once this one has finished closing (200 ms),
              // so the close can't shut the task that replaces it.
              if (then) setTimeout(then, 220);
            }}
          />

          {/* Your own steps for this task: private, only on tasks assigned to you */}
          {issue.assignee_id && issue.assignee_id === (currentUser?.uid || currentUser?.id) && (
            <Box component="section" aria-label="Your to-dos" sx={{ mt: 6 }}>
              <Typography component="h3" sx={{ ...labelSx, lineHeight: 1.5 }}>
                Your to-dos
              </Typography>
              <Typography sx={{ mb: 1.5, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>Only you can see these.</Typography>
              <TodoList key={issue.id} workspaceId={currentWorkspace?.id} uid={currentUser?.uid || currentUser?.id} timeZone={timeZone} issues={[issue]} issueId={issue.id} />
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
                  const isHighlighted = matchesHighlightSnippet(c.body, highlightSnippet) || flashId === c.id;
                  const original = c.reply_to_id ? commentsById.get(c.reply_to_id) || null : null;
                  return (
                    <Box
                      key={c.id}
                      data-comment-id={c.id}
                      ref={isHighlighted ? highlightedCommentRef : undefined}
                      sx={{
                        mx: -1.5,
                        px: 1.5,
                        py: isHighlighted ? 1.25 : 0,
                        borderRadius: t.radii.sm,
                        bgcolor: isHighlighted ? t.colors.active : 'transparent',
                        transition: `background-color 600ms ease-out`,
                        // Reply shows on the comment you point at, or reach with the keyboard.
                        '@media (hover: hover)': {
                          '& .comment-reply': { opacity: 0 },
                          '&:hover .comment-reply, &:focus-within .comment-reply': { opacity: 1 },
                        },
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
                        <EditedMark editedAt={c.edited_at} />
                        <Box className="comment-reply" sx={{ display: 'flex', ml: 'auto', mr: -1, transition: `opacity ${t.motion.fast} ease` }}>
                          <TextButton
                            onClick={() => setReplyTo(c)}
                            aria-label={`Reply to ${c.author_name || 'this comment'}`}
                            sx={{ fontSize: t.typography.fontSize.small }}
                          >
                            Reply
                          </TextButton>
                          {myId && c.author_id === myId && editingCommentId !== c.id && (
                            <EditButton createdAt={c.created_at} onEdit={() => setEditingCommentId(c.id)} />
                          )}
                          {myId && c.author_id === myId && (
                            <TextButton
                              onClick={() => setCommentToDelete(c)}
                              aria-label="Delete your comment"
                              sx={{ fontSize: t.typography.fontSize.small, '@media (hover: hover)': { '&:hover': { color: t.colors.risk } } }}
                            >
                              Delete
                            </TextButton>
                          )}
                        </Box>
                      </Box>
                      {c.reply_to_id && (
                        <Box sx={{ pl: 3.5, mb: 0.75 }}>
                          <ReplyQuote original={original} onJump={original ? () => jumpToComment(original.id) : undefined} />
                        </Box>
                      )}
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
                        {editingCommentId === c.id ? (
                          <InlineEdit
                            initial={c.body}
                            label="Edit your comment"
                            onCancel={() => setEditingCommentId(null)}
                            onSave={(text) => saveCommentEdit(c.id, text)}
                          />
                        ) : (
                          <MentionMessageText
                            text={c.body}
                            members={members}
                            issues={cachedIssues}
                            onClickMember={(member) => setMentionDetail({ type: 'user', data: member })}
                            onClickIssue={(issueItem) => setMentionDetail({ type: 'issue', data: issueItem })}
                            docs={mentionDocs}
                          />
                        )}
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
        {replyTo && (
          <Box
            aria-live="polite"
            sx={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 1.5,
              px: { xs: 2.5, md: 4 },
              pt: 1.5,
              mb: -1,
              flexShrink: 0,
              fontSize: t.typography.fontSize.small,
              letterSpacing: t.typography.tracking.small,
              color: t.colors.textTertiary,
              animation: 'commentReplyIn 150ms cubic-bezier(0.23, 1, 0.32, 1)',
              '@keyframes commentReplyIn': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
            <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Replying to <Box component="span" sx={{ color: t.colors.textSecondary }}>{replyTo.author_name || 'Someone'}</Box>
              {': '}
              {commentSnippet(replyTo.body, 120)}
            </Box>
            <TextButton onClick={() => setReplyTo(null)} sx={{ flexShrink: 0, fontSize: t.typography.fontSize.small }}>
              Cancel
            </TextButton>
          </Box>
        )}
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
            docs={mentionDocs}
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
                  px: 0,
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
                <MentionMessageText text={commentBody} members={members} issues={cachedIssues} docs={mentionDocs} inlineOnly />
              </Box>
            )}
            <Textarea
              minRows={1}
              maxRows={5}
              placeholder={replyTo ? `Reply to ${replyTo.author_name || 'this comment'}` : 'Reply. @ for people or docs, # for tasks'}
              aria-label={replyTo ? `Reply to ${replyTo.author_name || 'this comment'}` : 'Reply'}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              slotProps={{ textarea: { ref: replyInputRef } }}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && replyTo && !mentionTrigger) {
                  e.preventDefault();
                  e.stopPropagation(); // cancel the reply, don't close the task
                  setReplyTo(null);
                  return;
                }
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
                // No box: the line you write on, like every other place you write.
                bgcolor: 'transparent',
                '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
                px: 0,
                py: 1,
                '--Textarea-focusedThickness': '0px',
                '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
                '& textarea': {
                  color: commentBody ? 'transparent' : t.colors.textPrimary,
                  caretColor: t.colors.textPrimary,
                  position: 'relative',
                  zIndex: 2,
                },
              }}
            />
          </Box>
          <Box sx={{ minWidth: 28, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            {commentBody.trim() && <SendKey label={replyTo ? 'Reply' : 'Send'} disabled={sending} />}
          </Box>
        </Box>
      </Box>
      <TaskPlacementDialog
        open={placing}
        issue={{ ...issue, ...place }}
        members={members}
        departments={departments}
        projects={projects}
        myUid={myUid}
        onClose={() => setPlacing(false)}
        onSave={savePlacement}
      />
      <ConfirmDialog
        open={Boolean(commentToDelete)}
        title="Delete comment?"
        confirmLabel="Delete comment"
        busyLabel="Deleting…"
        busy={deletingComment}
        onConfirm={confirmDeleteComment}
        onCancel={() => !deletingComment && setCommentToDelete(null)}
      >
        Your comment will be removed for everyone. Replies to it stay. This can't be undone.
      </ConfirmDialog>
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

      <SendBackDialog
        open={askSendBack}
        taskLabel={`${issue.issue_key || ''} ${issue.title || ''}`.trim()}
        dueDate={issue.due_date || null}
        minDate={localDate(timeZone, 0)}
        onCancel={() => setAskSendBack(false)}
        onSendBack={(reason, newDue) => {
          setAskSendBack(false);
          void doSendBack(reason, newDue);
        }}
      />

      <BlockedReasonDialog
        open={askBlockReason}
        taskLabel={`${issue.issue_key || ''} ${issue.title || ''}`.trim()}
        onCancel={() => setAskBlockReason(false)}
        onBlock={(reason) => {
          setAskBlockReason(false);
          handleStatusChange('blocked', reason);
        }}
      />
    </>,
    document.body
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

/** "Today, 3:40 PM", "Yesterday, 3:40 PM", "Dec 18, 3:40 PM", or with the year when it isn't this year. */
function assignedOnLabel(iso: string) {
  const when = new Date(iso);
  if (Number.isNaN(when.getTime())) return '';
  const time = when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const now = new Date();
  const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const daysAgo = Math.round((dayStart(now) - dayStart(when)) / 86400000);
  if (daysAgo === 0) return `Today, ${time}`;
  if (daysAgo === 1) return `Yesterday, ${time}`;
  const date = when.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(when.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  });
  return `${date}, ${time}`;
}

function commentSnippet(text: string, max = 90) {
  const one = String(text || '').replace(/\s+/g, ' ').trim();
  return one.length > max ? `${one.slice(0, max - 1)}…` : one;
}

/** One line above a reply: who it answers and how that comment began. Click to see it. */
function ReplyQuote({ original, onJump }: { original: any | null; onJump?: () => void }) {
  const t = linearTokens;
  const lineSx = {
    display: 'block',
    maxWidth: '100%',
    pl: 1.25,
    borderLeft: `2px solid ${t.colors.borderMedium}`,
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    lineHeight: 1.5,
    color: t.colors.textTertiary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  };
  if (!original) {
    return <Box component="span" sx={lineSx}>Replying to a comment that was removed</Box>;
  }
  return (
    <Box
      component="button"
      type="button"
      onClick={onJump}
      title="Show the original comment"
      sx={{
        border: 'none',
        font: 'inherit',
        p: 0,
        bgcolor: 'transparent',
        ...lineSx,
        textAlign: 'left',
        cursor: 'pointer',
        transition: `color ${t.motion.fast} ease`,
        '@media (hover: hover)': { '&:hover': { color: t.colors.textSecondary } },
        '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2, borderRadius: '2px' },
      }}
    >
      <Box component="span" sx={{ color: t.colors.textSecondary }}>{original.author_name || 'Someone'}</Box>
      {': '}
      {commentSnippet(original.body)}
    </Box>
  );
}

/** "Edit" on your own comment, shown only for 5 minutes after posting. */
function EditButton({ createdAt, onEdit }: { createdAt: string; onEdit: () => void }) {
  const t = linearTokens;
  const open = useEditWindow(createdAt, true);
  if (!open) return null;
  return (
    <TextButton onClick={onEdit} aria-label="Edit your comment" sx={{ fontSize: t.typography.fontSize.small }}>
      Edit
    </TextButton>
  );
}

/**
 * A due date that is saved only once it is a whole, sensible date. The browser
 * reports each keystroke of the year (0002, 0020, 0202, 2026), so saving on
 * every change would store a year like 0002. A picked date saves at once; a
 * cleared field saves when you leave it.
 */
function isSensibleDate(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const year = Number(m[1]);
  return year >= 1900 && year <= 2199 && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

/** Shows owner, team or project; a click opens the window that changes all three together. */
function PlaceButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-label={`${label}: change owner, team and project`}
      sx={{
        ...quietFieldSx,
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: 32,
        px: 1,
        border: 0,
        background: 'transparent',
        color: linearTokens.colors.textPrimary,
        fontSize: linearTokens.typography.fontSize.regular,
        font: 'inherit',
        textAlign: 'left',
        cursor: 'pointer',
        borderRadius: linearTokens.radii?.sm ?? 6,
        '&:hover': { background: linearTokens.colors.hover },
        '&:focus-visible': { outline: `2px solid ${linearTokens.colors.focusRing}`, outlineOffset: 1 },
      }}
    >
      {children}
    </Box>
  );
}

function DueDateField({
  id,
  saved,
  onSave,
  onFinish,
  sx,
}: {
  id: string;
  saved: string;
  /** Resolves false when the date wasn't saved. */
  onSave: (value: string) => Promise<boolean> | void;
  /** Once, when you leave the field (or the panel closes): the date before and the final date. */
  onFinish?: (from: string | null, to: string) => void;
  sx?: any;
}) {
  const [draft, setDraft] = useState(saved);
  // Follow the saved value when it changes elsewhere (another session, a reload).
  useEffect(() => setDraft(saved), [saved]);
  // The date when you entered the field, and the last one saved since.
  const startRef = useRef<string | null>(null);
  const lastSavedRef = useRef<string | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const finish = () => {
    const from = startRef.current;
    const to = lastSavedRef.current;
    startRef.current = null;
    lastSavedRef.current = null;
    if (to && to !== from) onFinishRef.current?.(from || null, to);
  };
  // Closing the panel while still in the field still sends the one notice.
  useEffect(() => () => finish(), []); // eslint-disable-line react-hooks/exhaustive-deps
  // A due date is required, so a set one can be moved but not removed.
  const commit = (value: string) => {
    if (value === saved) return;
    if (value === '' ? !saved : isSensibleDate(value)) {
      if (startRef.current === null) startRef.current = saved || '';
      const before = lastSavedRef.current;
      lastSavedRef.current = value;
      // A date that failed to save is never announced.
      Promise.resolve(onSave(value)).then((ok) => {
        if (ok === false && lastSavedRef.current === value) lastSavedRef.current = before;
      });
    }
  };
  return (
    <Input
      variant="plain"
      size="sm"
      type="date"
      slotProps={{ input: { id, min: '1900-01-01', max: '2199-12-31' } }}
      value={draft}
      onChange={(e) => {
        const value = e.target.value;
        setDraft(value);
        if (value !== '' && isSensibleDate(value)) commit(value);
      }}
      onFocus={() => {
        if (startRef.current === null) startRef.current = saved || '';
      }}
      onBlur={() => {
        if (draft !== '' && isSensibleDate(draft)) commit(draft);
        else setDraft(saved);
        finish();
      }}
      sx={sx}
    />
  );
}

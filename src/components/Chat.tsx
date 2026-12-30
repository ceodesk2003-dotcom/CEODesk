'use client';

import { PersonAvatar } from './ui/People';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Tooltip, Typography } from '@mui/joy';
import TextButton from './ui/TextButton';
import ConfirmDialog from './ConfirmDialog';
import InlineEdit, { EditedMark, useEditWindow } from './ui/InlineEdit';
import { SendKey } from './ui/AskLine';
import {
  addChatMessage,
  deleteChatMessage,
  editChatMessage,
  createNotification,
  createNotificationsForMentions,
  subscribeToChannelChat,
  markChannelRead,
  messageTableOf,
} from '../lib/supabaseService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { linearTokens } from '../theme/linearTheme';
import { getWorkspaceCache } from '../lib/sessionCache';
import { CHANNEL_READ_EVENT } from '../lib/channelReads';
import { useLinkedDocs, type LinkedDoc } from '../lib/linkedDocs';
import { matchesHighlightSnippet } from '../lib/highlightMatch';
import { MessageThreadSkeleton } from './linear/ShimmerSkeleton';
import {
  MentionAutocompletePopover,
  MentionDetailModal,
  MentionMessageText,
  applyMentionSelection,
  detectMentionTrigger,
  getMentionInsertion,
  getMentionSuggestions,
} from './linear/MentionSupport';
import { useSeatMembers } from './linear/shell/DemoSeatNames';

const EMPTY_LIST: any[] = [];

const t = linearTokens;

/** Messages from one person this close together share a single name line. */
const GROUP_WINDOW_MS = 5 * 60 * 1000;
/** How near the bottom (px) still counts as "reading the latest messages". */
const NEAR_BOTTOM_PX = 120;
/** Messages loaded per page: the newest page on open, one more per "Show earlier messages". */
const CHAT_PAGE = 200;
const COMPOSER_LINE_HEIGHT = 20;
const COMPOSER_MAX_LINES = 8;

type ChatMessage = {
  id: string;
  message_by?: string;
  message_by_uid?: string | null;
  title?: string;
  message: string;
  timestamp: string;
  dateKey: string;
  /** The message this one answers, if it's a reply. */
  reply_to_id?: string | null;
  /** Set when the sender edited it (within 5 minutes of posting). */
  edited_at?: string | null;
};

/** A message you sent that the server hasn't confirmed yet. */
type PendingMessage = {
  localId: string;
  text: string;
  timestamp: string;
  dateKey: string;
  /** The id the server gave it; the pending copy goes once that id arrives. */
  serverId?: string;
  replyTo?: string | null;
  failed?: boolean;
};

type ListItem =
  | { kind: 'date'; key: string; dateKey: string }
  | {
      kind: 'message';
      key: string;
      message: ChatMessage;
      startsGroup: boolean;
      pending?: PendingMessage;
    };

// ---------------------------------------------------------------------------
// Formatting helpers

function localDateKey(date: Date) {
  return date.toLocaleDateString('en-CA'); // YYYY-MM-DD in the viewer's timezone
}

/** "Today", "Yesterday", "Monday, Dec 7", or with the year when it isn't this year. */
function formatDayLabel(dateKey: string) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  if (isNaN(date.getTime())) return dateKey;
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (dateKey === localDateKey(today)) return 'Today';
  if (dateKey === localDateKey(yesterday)) return 'Yesterday';
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
  });
}

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatFullDate(timestamp: string) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' });
}

function flattenChat(chatData: Record<string, any[]>): ChatMessage[] {
  return Object.keys(chatData || {})
    .sort()
    .flatMap((dateKey) =>
      (chatData[dateKey] || []).map((msg, idx) => ({
        ...msg,
        id: String(msg.id ?? `${dateKey}-${idx}`),
        dateKey,
      }))
    );
}

// ---------------------------------------------------------------------------

const Chat = ({
  department,
  project,
  company = false,
  direct,
  workspaceId,
  highlightSnippet = null,
  onHighlightShown,
  gutter = { xs: 2.5, md: 4 },
}: {
  department?: any;
  project?: any;
  /** The whole company's channel: everyone in the workspace reads and posts. */
  company?: boolean;
  /** A private conversation with one person: only the two of you read it. */
  direct?: { conversationId: string; name: string };
  workspaceId?: any;
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
  /** Side padding, so messages line up with the page around them. */
  gutter?: Record<string, number>;
}) => {
  const channelTarget = direct?.conversationId
    ? { conversationId: direct.conversationId }
    : company
    ? { company: true }
    : project?.id
    ? { projectId: project.id }
    : department?.id
    ? { departmentId: department.id }
    : null;
  const channelKey = direct?.conversationId ? `dm:${direct.conversationId}` : company ? 'company' : project?.id ? `project:${project.id}` : department?.id ? `dept:${department.id}` : '';
  /** The channel's name in channel_reads. */
  const readKey = direct?.conversationId ? `dm:${direct.conversationId}` : company ? 'company' : project?.id ? `project:${project.id}` : department?.id ? `team:${department.id}` : '';
  // Says which kind of channel this is, so a message never goes to the wrong place.
  const channelLabel = direct
    ? direct.name
    : company
    ? 'everyone (company)'
    : project?.id
    ? `${project.name || 'this project'} (project)`
    : `${department?.name || 'this team'} (team)`;
  const channelName = company ? 'Company' : channelLabel;
  const messageTable = messageTableOf(channelTarget);

  const { currentUser, currentWorkspace } = useAuth();
  const toast = useToast();
  const myUid: string | null = currentUser?.uid || currentUser?.id || null;
  const wsId = workspaceId || currentWorkspace?.id;
  const wsCache = wsId ? getWorkspaceCache(wsId) : null;
  // In the demo, the visitor's own seat under their name (see lib/demoSeat).
  const mentionMembers = useSeatMembers(wsCache?.members || EMPTY_LIST);
  const mentionIssues = wsCache?.issues || [];
  const mentionProjects = wsCache?.projects || [];
  const mentionDepartments = wsCache?.departments || [];
  const mentionDocs = useLinkedDocs(wsId);

  const cached: ChatMessage[] | undefined = workspaceId && channelKey ? getWorkspaceCache(workspaceId).chats[channelKey] : undefined;
  const [messages, setMessages] = useState<ChatMessage[]>(cached || []);
  const [loading, setLoading] = useState(!cached);
  const [pending, setPending] = useState<PendingMessage[]>([]);
  /** How many of the newest messages are loaded; "Show earlier messages" adds a page. */
  const [windowSize, setWindowSize] = useState(CHAT_PAGE);
  const [hasEarlier, setHasEarlier] = useState(false);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [mentionDetail, setMentionDetail] = useState<{ type: 'user'; data: any } | { type: 'issue'; data: any } | null>(null);
  const [unseenCount, setUnseenCount] = useState(0);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  /** The original briefly lights up after you jump to it from a reply. */
  const [flashId, setFlashId] = useState<string | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<ChatMessage | null>(null);
  const [deletingMessage, setDeletingMessage] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const highlightedMsgRef = useRef<HTMLDivElement | null>(null);
  const atBottomRef = useRef(true);
  const lastCountRef = useRef(0);
  const openedChannelRef = useRef<string | null>(null);
  /** Scroll position before earlier messages were added at the top. */
  const earlierAnchorRef = useRef<{ height: number; top: number } | null>(null);

  // ---- Live messages -------------------------------------------------------
  // A new channel starts fresh: newest page, nothing pending.
  useEffect(() => {
    const existing = workspaceId && channelKey ? getWorkspaceCache(workspaceId).chats[channelKey] : undefined;
    setMessages(existing || []);
    setLoading(Boolean(workspaceId && channelTarget) && !existing);
    setPending([]);
    setUnseenCount(0);
    setReplyTo(null);
    setWindowSize(CHAT_PAGE);
    setHasEarlier(false);
    earlierAnchorRef.current = null;
    // channelKey captures department/project identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceId, channelKey]);

  useEffect(() => {
    if (!workspaceId || !channelTarget) {
      setLoading(false);
      return;
    }
    const unsubscribe = subscribeToChannelChat(
      workspaceId,
      channelTarget,
      (chatData, { hasMore }) => {
        const all = flattenChat(chatData);
        getWorkspaceCache(workspaceId).chats[channelKey] = all;
        setMessages(all);
        setHasEarlier(hasMore);
        setLoading(false);
        setLoadingEarlier(false);
      },
      windowSize
    );
    return () => unsubscribe?.();
    // channelKey captures department/project identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceId, channelKey, windowSize]);

  const showEarlier = useCallback(() => {
    const el = scrollRef.current;
    if (el) earlierAnchorRef.current = { height: el.scrollHeight, top: el.scrollTop };
    setLoadingEarlier(true);
    setWindowSize((n) => n + CHAT_PAGE);
  }, []);

  // You've seen this channel: on opening, and whenever a message arrives while it's open.
  const lastMessageId = messages.length > 0 ? messages[messages.length - 1].id : '';
  useEffect(() => {
    if (loading || !wsId || !myUid || !readKey) return;
    const timer = setTimeout(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      markChannelRead(wsId, myUid, readKey)
        .then(() => window.dispatchEvent(new CustomEvent(CHANNEL_READ_EVENT, { detail: { channel: readKey } })))
        .catch(console.error);
    }, 600);
    return () => clearTimeout(timer);
  }, [loading, wsId, myUid, readKey, lastMessageId]);

  // Drop a pending message once the server's copy (matched by id) has arrived.
  useEffect(() => {
    if (pending.length === 0) return;
    const ids = new Set(messages.map((m) => m.id));
    const keep = pending.filter((p) => p.failed || !(p.serverId && ids.has(p.serverId)));
    if (keep.length !== pending.length) setPending(keep);
  }, [messages, pending]);

  // ---- Build the visible list ----------------------------------------------
  const items: ListItem[] = useMemo(() => {
    const out: ListItem[] = [];
    let prevDate = '';
    let prev: ChatMessage | null = null;
    const push = (message: ChatMessage, pendingInfo?: PendingMessage) => {
      if (message.dateKey !== prevDate) {
        out.push({ kind: 'date', key: `date-${message.dateKey}`, dateKey: message.dateKey });
        prevDate = message.dateKey;
        prev = null;
      }
      const startsGroup =
        !prev ||
        prev.message_by_uid !== message.message_by_uid ||
        (prev.message_by || '') !== (message.message_by || '') ||
        new Date(message.timestamp).getTime() - new Date(prev.timestamp).getTime() > GROUP_WINDOW_MS;
      out.push({ kind: 'message', key: pendingInfo ? pendingInfo.localId : message.id, message, startsGroup, pending: pendingInfo });
      prev = message;
    };
    messages.forEach((m) => push(m));
    pending.forEach((p) =>
      push(
        {
          id: p.localId,
          message_by: currentUser?.name,
          message_by_uid: myUid,
          title: currentUser?.role || 'Member',
          message: p.text,
          timestamp: p.timestamp,
          dateKey: p.dateKey,
          reply_to_id: p.replyTo || null,
        },
        p
      )
    );
    return out;
  }, [messages, pending, currentUser?.name, currentUser?.role, myUid]);

  const byId = useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages]);

  const confirmDeleteMessage = async () => {
    if (!messageToDelete || deletingMessage) return;
    setDeletingMessage(true);
    try {
      await deleteChatMessage(messageToDelete.id, messageTable);
      const goneId = messageToDelete.id;
      setMessages((prev) => {
        const next = prev.filter((m) => m.id !== goneId);
        if (workspaceId && channelKey) getWorkspaceCache(workspaceId).chats[channelKey] = next;
        return next;
      });
      if (replyTo?.id === goneId) setReplyTo(null);
      setMessageToDelete(null);
    } catch (err) {
      toast.error(err, "Couldn't delete the message.");
    } finally {
      setDeletingMessage(false);
    }
  };

  const saveEdit = async (message: ChatMessage, text: string) => {
    try {
      const row = await editChatMessage(message.id, text, messageTable);
      setMessages((prev) => {
        const next = prev.map((m) => (m.id === message.id ? { ...m, message: row.message, edited_at: row.edited_at } : m));
        if (workspaceId && channelKey) getWorkspaceCache(workspaceId).chats[channelKey] = next;
        return next;
      });
    } catch (err) {
      toast.error(err, "Couldn't save your edit.");
      throw err;
    }
  };

  const jumpTo = (id: string) => {
    const el = scrollRef.current?.querySelector(`[data-msg-id="${CSS.escape(id)}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setFlashId(id);
    setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 1600);
  };

  // ---- Scrolling -------------------------------------------------------------
  const scrollToBottom = useCallback((smooth: boolean) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    setUnseenCount(0);
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX;
    if (atBottomRef.current) setUnseenCount(0);
  };

  // Opening a channel lands on the newest message without animating.
  // New messages follow you only if you were already at the bottom (or sent them).
  useLayoutEffect(() => {
    if (loading) return;
    const total = items.length;
    if (openedChannelRef.current !== channelKey) {
      openedChannelRef.current = channelKey;
      lastCountRef.current = total;
      if (!highlightSnippet) scrollToBottom(false);
      return;
    }
    const added = total - lastCountRef.current;
    lastCountRef.current = total;
    // Earlier messages were added above: keep the reader's place.
    const anchor = earlierAnchorRef.current;
    if (anchor) {
      earlierAnchorRef.current = null;
      const el = scrollRef.current;
      if (el) el.scrollTop = anchor.top + (el.scrollHeight - anchor.height);
      return;
    }
    if (added <= 0) return;
    const last = items[items.length - 1];
    const mineJustSent = last?.kind === 'message' && Boolean(last.pending);
    if (atBottomRef.current || mineJustSent) scrollToBottom(true);
    else setUnseenCount((n) => n + added);
  }, [items, loading, channelKey, highlightSnippet, scrollToBottom]);

  // Jump to a message opened from search or a notification.
  useEffect(() => {
    if (!highlightSnippet || messages.length === 0) return;
    const timer = setTimeout(() => {
      if (highlightedMsgRef.current) {
        highlightedMsgRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        onHighlightShown?.();
      } else if (hasEarlier && !loadingEarlier) {
        // Older than what's loaded: fetch further back until it's found.
        setLoadingEarlier(true);
        setWindowSize((n) => n + CHAT_PAGE);
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [highlightSnippet, messages, onHighlightShown, hasEarlier, loadingEarlier]);

  // ---- Sending ---------------------------------------------------------------
  const deliver = async (p: PendingMessage) => {
    if (!currentUser || !channelTarget) return;
    try {
      const serverId = await addChatMessage(workspaceId, channelTarget, p.dateKey, {
        message_by: currentUser.name,
        message_by_uid: String(myUid),
        message: p.text,
        title: currentUser.role || 'Member',
        timestamp: p.timestamp,
        reply_to_id: p.replyTo || null,
      });
      setPending((prev) => prev.map((x) => (x.localId === p.localId ? { ...x, serverId } : x)));
    } catch (err) {
      setPending((prev) => prev.map((x) => (x.localId === p.localId ? { ...x, failed: true } : x)));
      toast.error(err, "Couldn't send your message. Use Retry under it to try again.");
      return;
    }
    // A private conversation tells no one else: the other person sees it in
    // their Inbox, and a mention must never point a third person at it.
    if (wsId && !direct) {
      createNotificationsForMentions({
        workspaceId: wsId,
        text: p.text,
        actorId: myUid,
        actorName: currentUser?.name || currentUser?.email || 'Member',
        members: mentionMembers,
        targetView: 'channels',
        targetId: project?.id || department?.id || null,
        contextLabel: channelName,
      }).catch(console.error);
      // Tell the person you answered, unless it's your own message.
      const original = p.replyTo ? byId.get(p.replyTo) : null;
      if (original?.message_by_uid && original.message_by_uid !== myUid) {
        createNotification({
          workspaceId: wsId,
          userId: original.message_by_uid,
          actorId: myUid,
          type: 'reply',
          title: `${currentUser?.name || 'Someone'} replied to you in ${channelName}`,
          body: p.text,
          targetView: 'channels',
          targetId: project?.id || department?.id || null,
        }).catch(console.error);
      }
    }
  };

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean || !currentUser || !channelTarget) return false;
    const now = new Date();
    const p: PendingMessage = {
      localId: `local-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
      text: clean,
      timestamp: now.toISOString(),
      dateKey: localDateKey(now),
      replyTo: replyTo?.id || null,
    };
    setReplyTo(null);
    setPending((prev) => [...prev, p]);
    deliver(p);
    return true;
  };

  const retry = (localId: string) => {
    const p = pending.find((x) => x.localId === localId);
    if (!p) return;
    const again = { ...p, failed: false };
    setPending((prev) => prev.map((x) => (x.localId === localId ? again : x)));
    deliver(again);
  };

  const discard = (localId: string) => setPending((prev) => prev.filter((x) => x.localId !== localId));

  // ---- Render ----------------------------------------------------------------
  if (!channelTarget) {
    return (
      <CenteredNote>Pick a team or project channel to start the conversation.</CenteredNote>
    );
  }

  if (loading) {
    return (
      <Box sx={{ height: '100%', px: gutter, py: 2.5, bgcolor: t.colors.canvas, overflowY: 'auto' }}>
        <Box sx={{ maxWidth: 760 }}>
          <MessageThreadSkeleton count={5} />
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: t.colors.canvas, overflow: 'hidden' }}>
      <Box sx={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <Box
          ref={scrollRef}
          onScroll={handleScroll}
          role="log"
          aria-label={`Messages to ${channelLabel}`}
          sx={{ height: '100%', overflowY: 'auto', overscrollBehavior: 'contain', px: gutter, pt: 2, pb: 1.5 }}
        >
          <Box sx={{ maxWidth: 760, minHeight: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            {hasEarlier && (
              <Box sx={{ pb: 2 }}>
                <TextButton onClick={showEarlier} disabled={loadingEarlier}>
                  {loadingEarlier ? 'Loading earlier messages…' : 'Show earlier messages'}
                </TextButton>
              </Box>
            )}
            {items.length === 0 ? (
              <EmptyChannel company={company} direct={Boolean(direct)} label={channelLabel} />
            ) : (
              items.map((item) =>
                item.kind === 'date' ? (
                  <DateDivider key={item.key} dateKey={item.dateKey} />
                ) : (
                  <MessageRow
                    key={item.key}
                    item={item}
                    isHighlighted={matchesHighlightSnippet(item.message.message, highlightSnippet)}
                    highlightRef={highlightedMsgRef}
                    members={mentionMembers}
                    myUid={myUid}
                    issues={mentionIssues}
                    onOpenMember={(member) => setMentionDetail({ type: 'user', data: member })}
                    onOpenIssue={(issue) => setMentionDetail({ type: 'issue', data: issue })}
                    onRetry={retry}
                    onDiscard={discard}
                    onReply={setReplyTo}
                    onDelete={item.message.message_by_uid && item.message.message_by_uid === myUid ? setMessageToDelete : undefined}
                    onSaveEdit={item.message.message_by_uid && item.message.message_by_uid === myUid ? saveEdit : undefined}
                    docs={mentionDocs}
                    original={item.message.reply_to_id ? byId.get(item.message.reply_to_id) || null : null}
                    originalIsEarlier={Boolean(item.message.reply_to_id && !byId.has(item.message.reply_to_id) && hasEarlier)}
                    onJumpTo={jumpTo}
                    flashing={flashId === item.message.id}
                  />
                )
              )
            )}
          </Box>
        </Box>

        {unseenCount > 0 && (
          <Button
            size="sm"
            onClick={() => scrollToBottom(true)}
            sx={{
              position: 'absolute',
              bottom: 12,
              left: '50%',
              translate: '-50% 0',
              borderRadius: t.radii.sm,
              px: 1.75,
              minHeight: 30,
              fontSize: t.typography.fontSize.small,
              fontWeight: t.typography.weights.normal,
              bgcolor: t.colors.elevated,
              color: t.colors.textPrimary,
              '&:hover': { bgcolor: t.colors.buttonInvertHover },
            }}
          >
            {unseenCount === 1 ? 'Show 1 new message' : `Show ${unseenCount} new messages`}
          </Button>
        )}
      </Box>

      <Composer
        placeholder={direct ? `Message ${channelLabel}. # for a task` : `Message ${channelLabel}. @ to mention, # for a task`}
        members={mentionMembers}
        issues={mentionIssues}
        currentUserId={myUid}
        onSend={send}
        resetKey={channelKey}
        gutter={gutter}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        docs={mentionDocs}
      />

      <ConfirmDialog
        open={Boolean(messageToDelete)}
        title="Delete message?"
        confirmLabel="Delete message"
        busyLabel="Deleting…"
        busy={deletingMessage}
        onConfirm={confirmDeleteMessage}
        onCancel={() => !deletingMessage && setMessageToDelete(null)}
      >
        Your message will be removed for everyone in this channel. Replies to it stay. This can't be undone.
      </ConfirmDialog>
      <MentionDetailModal
        detail={mentionDetail}
        members={mentionMembers}
        projects={mentionProjects}
        departments={mentionDepartments}
        onClose={() => setMentionDetail(null)}
      />
    </Box>
  );
};

export default Chat;

// ---------------------------------------------------------------------------
// Pieces

function CenteredNote({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: t.colors.canvas, p: 3 }}>
      <Typography level="body-sm" sx={{ color: t.colors.textMuted }}>
        {children}
      </Typography>
    </Box>
  );
}

function EmptyChannel({ company, direct = false, label }: { company: boolean; direct?: boolean; label: string }) {
  return (
    <Box sx={{ pb: 3 }}>
      <Typography sx={{ color: t.colors.textPrimary, fontSize: t.typography.fontSize.regular, fontWeight: t.typography.weights.medium, mb: 0.5 }}>
        {direct
          ? `Only you and ${label} can read this conversation.`
          : company
          ? 'Everyone in the workspace reads this channel.'
          : `This is the start of the channel for ${label}.`}
      </Typography>
      <Typography level="body-sm" sx={{ color: t.colors.textTertiary }}>
        {direct
          ? 'Not your team, not the CEO, not GodsEye. Point to a task with #.'
          : 'Share an update, ask a question, or mention a teammate or doc with @ and a task with #.'}
      </Typography>
    </Box>
  );
}

function DateDivider({ dateKey }: { dateKey: string }) {
  return (
    <Box role="separator" aria-label={formatDayLabel(dateKey)} sx={{ mt: 4, mb: 1 }}>
      <Typography sx={{ fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small, color: t.colors.textTertiary }}>
        {formatDayLabel(dateKey)}
      </Typography>
    </Box>
  );
}

const AVATAR = 32;
const GUTTER = 12;

function MessageRow({
  item,
  isHighlighted,
  highlightRef,
  members,
  myUid,
  issues,
  onOpenMember,
  onOpenIssue,
  onRetry,
  onDiscard,
  onReply,
  onDelete,
  onSaveEdit,
  original,
  originalIsEarlier = false,
  onJumpTo,
  flashing,
  docs,
}: {
  docs: LinkedDoc[];
  /** The signed-in person: their own messages say "You". */
  myUid?: string | null;
  onReply: (message: ChatMessage) => void;
  /** Given only for your own messages: only the sender can delete one. */
  onDelete?: (message: ChatMessage) => void;
  /** Given only for your own messages; Edit shows for 5 minutes after posting. */
  onSaveEdit?: (message: ChatMessage, text: string) => Promise<void>;
  /** The message this one replies to; null when it isn't a reply or the original is gone. */
  original: ChatMessage | null;
  /** The original exists but is older than the messages loaded. */
  originalIsEarlier?: boolean;
  onJumpTo: (id: string) => void;
  flashing: boolean;
  item: Extract<ListItem, { kind: 'message' }>;
  isHighlighted: boolean;
  highlightRef: React.MutableRefObject<HTMLDivElement | null>;
  members: any[];
  issues: any[];
  onOpenMember: (member: any) => void;
  onOpenIssue: (issue: any) => void;
  onRetry: (localId: string) => void;
  onDiscard: (localId: string) => void;
}) {
  const { message, startsGroup, pending } = item;
  const name = message.message_by || 'Unknown';
  // Your own messages say "You", not your name (asked for 2026-12-30).
  const mine = Boolean(myUid && message.message_by_uid === myUid);
  const member = message.message_by_uid ? members.find((m) => m.uid === message.message_by_uid) : null;
  const time = formatTime(message.timestamp);
  const canEdit = useEditWindow(message.timestamp, Boolean(onSaveEdit) && !pending);
  const [editing, setEditing] = useState(false);

  return (
    <Box
      ref={isHighlighted ? highlightRef : undefined}
      data-msg-id={message.id}
      sx={{
        position: 'relative',
        display: 'flex',
        gap: `${GUTTER}px`,
        px: 1,
        mx: -1,
        pt: startsGroup ? 1.5 : 0.5,
        pb: 0.25,
        mt: startsGroup ? 1.25 : 0,
        borderRadius: t.radii.sm,
        bgcolor: isHighlighted || flashing ? t.colors.active : 'transparent',
        transition: 'background-color 0.6s ease-out',
        '@media (hover: hover)': {
          '&:hover': { bgcolor: isHighlighted || flashing ? t.colors.active : t.colors.hover },
          // Reply shows on the message you point at, or reach with the keyboard.
          '& .chat-reply': { opacity: 0 },
          '&:hover .chat-reply, &:focus-within .chat-reply': { opacity: 1 },
        },
        '&:hover .chat-gutter-time': { opacity: 1 },
      }}
    >
      {/* Left gutter: avatar on the first message of a group, time on hover for the rest */}
      <Box sx={{ width: AVATAR, flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
        {startsGroup ? (
          <PersonAvatar
            person={member || undefined}
            name={name}
            size={AVATAR}
            sx={{ mt: '2px' }}
          />
        ) : (
          <Typography
            className="chat-gutter-time"
            aria-hidden
            sx={{
              opacity: 0,
              fontSize: '0.625rem',
              lineHeight: '22px',
              color: t.colors.textMuted,
              whiteSpace: 'nowrap',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {time.replace(/\s?[AP]M$/i, '')}
          </Typography>
        )}
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        {startsGroup && (
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.25, flexWrap: 'wrap', mb: 0.5 }}>
            <Typography sx={{ fontSize: t.typography.fontSize.small, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}>
              {mine ? 'You' : name}
            </Typography>
            {message.title && !mine && (
              <Typography sx={{ fontSize: t.typography.fontSize.mini, color: t.colors.textMuted }}>
                {message.title}
              </Typography>
            )}
            <Tooltip title={formatFullDate(message.timestamp)} placement="top" size="sm" variant="outlined">
              <Typography
                component="time"
                dateTime={message.timestamp}
                sx={{ fontSize: t.typography.fontSize.mini, color: t.colors.textMuted, fontVariantNumeric: 'tabular-nums' }}
              >
                {time}
              </Typography>
            </Tooltip>
            <EditedMark editedAt={message.edited_at} />
          </Box>
        )}

        {message.reply_to_id && (
          <ReplyQuote original={original} myUid={myUid} isEarlier={originalIsEarlier} onJump={original ? () => onJumpTo(original.id) : undefined} />
        )}
        <Box
          sx={{
            fontSize: t.typography.fontSize.regular,
            letterSpacing: t.typography.tracking.regular,
            lineHeight: 1.6,
            color: t.colors.textSecondary,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            opacity: pending && !pending.failed ? 0.55 : 1,
            transition: 'opacity 0.2s ease',
          }}
        >
          {editing && onSaveEdit ? (
            <InlineEdit
              initial={message.message}
              label="Edit your message"
              onCancel={() => setEditing(false)}
              onSave={async (text) => {
                await onSaveEdit(message, text);
                setEditing(false);
              }}
            />
          ) : (
            <>
              <MentionMessageText
                text={message.message}
                members={members}
                issues={issues}
                onClickMember={onOpenMember}
                onClickIssue={onOpenIssue}
                docs={docs}
              />
              {!startsGroup && message.edited_at && (
                <>
                  {' '}
                  <EditedMark editedAt={message.edited_at} />
                </>
              )}
            </>
          )}
        </Box>

        {pending?.failed && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
            <Typography sx={{ fontSize: t.typography.fontSize.mini, color: t.colors.severity.critical.color }}>
              Not sent.
            </Typography>
            <TextButton onClick={() => onRetry(pending.localId)} sx={{ fontSize: t.typography.fontSize.mini }}>
              Retry
            </TextButton>
            <TextButton onClick={() => onDiscard(pending.localId)} sx={{ fontSize: t.typography.fontSize.mini }}>
              Discard
            </TextButton>
          </Box>
        )}
      </Box>

      {!pending && (
        <Box className="chat-reply" sx={{ display: 'flex', flexShrink: 0, alignSelf: 'flex-start', mt: startsGroup ? 0 : -0.25, transition: `opacity ${t.motion.fast} ease` }}>
          <TextButton
            onClick={() => onReply(message)}
            aria-label={`Reply to ${name}`}
            sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}
          >
            Reply
          </TextButton>
          {canEdit && !editing && (
            <TextButton
              onClick={() => setEditing(true)}
              aria-label="Edit your message"
              sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}
            >
              Edit
            </TextButton>
          )}
          {onDelete && (
            <TextButton
              onClick={() => onDelete(message)}
              aria-label="Delete your message"
              sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, '@media (hover: hover)': { '&:hover': { color: t.colors.risk } } }}
            >
              Delete
            </TextButton>
          )}
        </Box>
      )}
    </Box>
  );
}

/** One line above a reply: who it answers and how that message began. Click to see it. */
function snippet(text: string, max = 90) {
  const one = text.replace(/\s+/g, ' ').trim();
  return one.length > max ? `${one.slice(0, max - 1)}…` : one;
}

function ReplyQuote({
  original,
  myUid,
  isEarlier = false,
  onJump,
}: {
  original: ChatMessage | null;
  myUid?: string | null;
  isEarlier?: boolean;
  onJump?: () => void;
}) {
  const lineSx = {
    display: 'block',
    maxWidth: '100%',
    mb: 0.5,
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
    return (
      <Box component="span" sx={lineSx}>
        {isEarlier ? 'Replying to an earlier message' : 'Replying to a message that was removed'}
      </Box>
    );
  }
  return (
    <Box
      component="button"
      type="button"
      onClick={onJump}
      title="Show the original message"
      sx={{
        // Reset the button first, then the line's look, so nothing is overridden.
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
      <Box component="span" sx={{ color: t.colors.textSecondary }}>{myUid && original.message_by_uid === myUid ? 'You' : original.message_by || 'Someone'}</Box>
      {': '}
      {snippet(original.message)}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Composer: a growing text box with @/# mention suggestions.

function Composer({
  placeholder,
  members,
  issues,
  currentUserId,
  onSend,
  resetKey,
  gutter,
  replyTo,
  onCancelReply,
  docs,
}: {
  docs: LinkedDoc[];
  gutter: Record<string, number>;
  replyTo: ChatMessage | null;
  onCancelReply: () => void;
  placeholder: string;
  members: any[];
  issues: any[];
  currentUserId: string | null;
  onSend: (text: string) => boolean;
  resetKey: string;
}) {
  const [text, setText] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mirrorRef = useRef<HTMLDivElement | null>(null);

  const trigger = detectMentionTrigger(text);
  const suggestions = getMentionSuggestions(trigger, members, issues, currentUserId, docs);

  useEffect(() => setMentionIndex(0), [trigger?.type, trigger?.query]);
  // A different channel starts with an empty box.
  useEffect(() => setText(''), [resetKey]);
  // Choosing Reply puts you straight in the box.
  useEffect(() => {
    if (replyTo) textareaRef.current?.focus();
  }, [replyTo]);

  // Grow with the text up to a limit, then scroll.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const max = COMPOSER_LINE_HEIGHT * COMPOSER_MAX_LINES + 20;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
    if (mirrorRef.current) mirrorRef.current.scrollTop = el.scrollTop;
  }, [text]);

  const choose = (item: any) => {
    if (!trigger || !item) return;
    const insertion = getMentionInsertion(trigger, item);
    setText((prev) => applyMentionSelection(prev, trigger, insertion));
    textareaRef.current?.focus();
  };

  const submit = () => {
    if (onSend(text)) setText('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return; // typing with an input method (e.g. Japanese)
    if (trigger && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex((i) => (i + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        choose(suggestions[mentionIndex] || suggestions[0]);
        return;
      }
      if (e.key === 'Escape') {
        e.stopPropagation();
        return;
      }
    }
    if (e.key === 'Escape' && replyTo) {
      e.preventDefault();
      e.stopPropagation();
      onCancelReply();
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = text.trim().length > 0;
  // Text, padding and line height must match exactly so mentions in the
  // mirror line up with the (transparent) text typed in the textarea.
  const textMetrics = {
    fontFamily: t.typography.fontFamily,
    fontSize: '0.875rem',
    lineHeight: `${COMPOSER_LINE_HEIGHT}px`,
    padding: '10px 0',
    whiteSpace: 'pre-wrap' as const,
    overflowWrap: 'anywhere' as const,
    letterSpacing: 'normal',
  };

  return (
    <Box sx={{ flexShrink: 0, px: gutter, pb: 2.5, pt: 0.5, bgcolor: t.colors.canvas }}>
      <Box
        component="form"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          submit();
        }}
        sx={{ position: 'relative', maxWidth: 760 }}
      >
        <MentionAutocompletePopover
          trigger={trigger}
          members={members}
          issues={issues}
          currentUserId={currentUserId}
          activeIndex={mentionIndex}
          docs={docs}
          onSelect={(insertion) => {
            if (!trigger) return;
            setText((prev) => applyMentionSelection(prev, trigger, insertion));
            textareaRef.current?.focus();
          }}
        />
        {replyTo && (
          <Box
            aria-live="polite"
            sx={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 1.5,
              mb: 1,
              px: 0.5,
              fontSize: t.typography.fontSize.small,
              letterSpacing: t.typography.tracking.small,
              color: t.colors.textTertiary,
              animation: 'chatReplyIn 150ms cubic-bezier(0.23, 1, 0.32, 1)',
              '@keyframes chatReplyIn': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
            <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Replying to <Box component="span" sx={{ color: t.colors.textSecondary }}>{currentUserId && replyTo.message_by_uid === currentUserId ? 'yourself' : replyTo.message_by || 'Someone'}</Box>
              {': '}
              {snippet(replyTo.message, 120)}
            </Box>
            <TextButton onClick={onCancelReply} sx={{ flexShrink: 0, fontSize: t.typography.fontSize.small }}>
              Cancel
            </TextButton>
          </Box>
        )}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 0.5,
            pr: 0.75,
            // Equal space above and below, so one line of text sits in the middle.
            py: '3px',
            // No box: the line you write on, like every other place you write.
          }}
        >
          <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
            <Box
              ref={mirrorRef}
              aria-hidden
              sx={{
                ...textMetrics,
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
                pointerEvents: 'none',
                color: t.colors.textPrimary,
              }}
            >
              <MentionMessageText text={text} members={members} issues={issues} docs={docs} inlineOnly />
              {/* Keeps a trailing new line visible in the mirror. */}
              {'​'}
            </Box>
            <Box
              component="textarea"
              ref={textareaRef}
              rows={1}
              value={text}
              placeholder={placeholder}
              aria-label={placeholder}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              onScroll={(e: React.UIEvent<HTMLTextAreaElement>) => {
                if (mirrorRef.current) mirrorRef.current.scrollTop = e.currentTarget.scrollTop;
              }}
              sx={{
                ...textMetrics,
                position: 'relative',
                display: 'block',
                width: '100%',
                m: 0,
                border: 'none',
                outline: 'none',
                resize: 'none',
                bgcolor: 'transparent',
                color: 'transparent',
                caretColor: t.colors.textPrimary,
                overflowY: 'hidden',
                '&::placeholder': { color: t.colors.textMuted, opacity: 1 },
                '&::selection': { bgcolor: 'rgba(255,255,255,0.18)', color: 'transparent' },
                '&:focus-visible': { outline: 'none' },
              }}
            />
          </Box>
          {/* The Enter key is the send button; it appears once there's something to send. */}
          <Box sx={{ minWidth: 28, height: `${COMPOSER_LINE_HEIGHT}px`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            {canSend && <SendKey />}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

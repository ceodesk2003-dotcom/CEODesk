'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Box, Button, IconButton, Tooltip, Typography } from '@mui/joy';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import {
  addChatMessage,
  createNotificationsForMentions,
  subscribeToChannelChat,
} from '../lib/supabaseService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { linearTokens } from '../theme/linearTheme';
import { getWorkspaceCache } from '../lib/sessionCache';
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

const t = linearTokens;

/** Messages from one person this close together share a single name line. */
const GROUP_WINDOW_MS = 5 * 60 * 1000;
/** How near the bottom (px) still counts as "reading the latest messages". */
const NEAR_BOTTOM_PX = 120;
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
};

/** A message you sent that the server hasn't confirmed yet. */
type PendingMessage = {
  localId: string;
  text: string;
  timestamp: string;
  dateKey: string;
  /** How many identical messages from you the server already had when this was sent. */
  baseline: number;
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
  workspaceId,
  highlightSnippet = null,
  onHighlightShown,
}: {
  department?: any;
  project?: any;
  workspaceId?: any;
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
}) => {
  const channelTarget = project?.id
    ? { projectId: project.id }
    : department?.id
    ? { departmentId: department.id }
    : null;
  const channelKey = project?.id ? `project:${project.id}` : department?.id ? `dept:${department.id}` : '';
  const channelName = project?.name || department?.name || 'channel';
  const channelHandle = `#${channelName.toLowerCase().replace(/\s+/g, '-')}`;

  const { currentUser, currentWorkspace } = useAuth();
  const toast = useToast();
  const myUid: string | null = currentUser?.uid || currentUser?.id || null;
  const wsId = workspaceId || currentWorkspace?.id;
  const wsCache = wsId ? getWorkspaceCache(wsId) : null;
  const mentionMembers = wsCache?.members || [];
  const mentionIssues = wsCache?.issues || [];
  const mentionProjects = wsCache?.projects || [];
  const mentionDepartments = wsCache?.departments || [];

  const cached: ChatMessage[] | undefined = workspaceId && channelKey ? getWorkspaceCache(workspaceId).chats[channelKey] : undefined;
  const [messages, setMessages] = useState<ChatMessage[]>(cached || []);
  const [loading, setLoading] = useState(!cached);
  const [pending, setPending] = useState<PendingMessage[]>([]);
  const [mentionDetail, setMentionDetail] = useState<{ type: 'user'; data: any } | { type: 'issue'; data: any } | null>(null);
  const [unseenCount, setUnseenCount] = useState(0);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const highlightedMsgRef = useRef<HTMLDivElement | null>(null);
  const atBottomRef = useRef(true);
  const lastCountRef = useRef(0);
  const openedChannelRef = useRef<string | null>(null);

  // ---- Live messages -------------------------------------------------------
  useEffect(() => {
    if (!workspaceId || !channelTarget) {
      setLoading(false);
      return;
    }
    const existing = getWorkspaceCache(workspaceId).chats[channelKey];
    setMessages(existing || []);
    setLoading(!existing);
    setPending([]);
    setUnseenCount(0);

    const unsubscribe = subscribeToChannelChat(workspaceId, channelTarget, (chatData) => {
      const all = flattenChat(chatData);
      getWorkspaceCache(workspaceId).chats[channelKey] = all;
      setMessages(all);
      setLoading(false);
    });
    return () => unsubscribe?.();
    // channelKey captures department/project identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceId, channelKey]);

  // Drop a pending message once the server has it.
  useEffect(() => {
    if (pending.length === 0) return;
    setPending((prev) =>
      prev.filter((p) => {
        if (p.failed) return true;
        const count = messages.filter((m) => m.message_by_uid === myUid && m.message === p.text).length;
        return count <= p.baseline;
      })
    );
    // Only re-check when the server list changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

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
        },
        p
      )
    );
    return out;
  }, [messages, pending, currentUser?.name, currentUser?.role, myUid]);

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
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [highlightSnippet, messages, onHighlightShown]);

  // ---- Sending ---------------------------------------------------------------
  const deliver = async (p: PendingMessage) => {
    if (!currentUser || !channelTarget) return;
    try {
      await addChatMessage(workspaceId, channelTarget, p.dateKey, {
        message_by: currentUser.name,
        message_by_uid: String(myUid),
        message: p.text,
        title: currentUser.role || 'Member',
        timestamp: p.timestamp,
      });
    } catch (err) {
      setPending((prev) => prev.map((x) => (x.localId === p.localId ? { ...x, failed: true } : x)));
      toast.error(err, "Couldn't send your message. Use Retry under it to try again.");
      return;
    }
    if (wsId) {
      createNotificationsForMentions({
        workspaceId: wsId,
        text: p.text,
        actorId: myUid,
        actorName: currentUser?.name || currentUser?.email || 'Member',
        members: mentionMembers,
        targetView: 'channels',
        targetId: project?.id || department?.id || null,
        contextLabel: `#${channelName}`,
      }).catch(console.error);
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
      baseline: messages.filter((m) => m.message_by_uid === myUid && m.message === clean).length,
    };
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
      <Box sx={{ height: '100%', p: 2.5, bgcolor: t.colors.canvas, overflowY: 'auto' }}>
        <Box sx={{ maxWidth: 820, mx: 'auto' }}>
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
          aria-label={`Messages in ${channelHandle}`}
          sx={{ height: '100%', overflowY: 'auto', px: { xs: 1.5, md: 3 }, pt: 2, pb: 1.5 }}
        >
          <Box sx={{ maxWidth: 820, mx: 'auto', minHeight: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            {items.length === 0 ? (
              <EmptyChannel handle={channelHandle} />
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
                    issues={mentionIssues}
                    onOpenMember={(member) => setMentionDetail({ type: 'user', data: member })}
                    onOpenIssue={(issue) => setMentionDetail({ type: 'issue', data: issue })}
                    onRetry={retry}
                    onDiscard={discard}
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
            startDecorator={<ArrowDownwardRoundedIcon sx={{ fontSize: 14 }} />}
            sx={{
              position: 'absolute',
              bottom: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              borderRadius: t.radii.rounded,
              px: 1.5,
              minHeight: 28,
              fontSize: t.typography.fontSize.mini,
              fontWeight: 500,
              bgcolor: t.colors.elevated,
              color: t.colors.textPrimary,
              border: `1px solid ${t.colors.borderMedium}`,
              boxShadow: t.shadows.commandMenu,
              '&:hover': { bgcolor: t.colors.buttonInvertBg },
            }}
          >
            {unseenCount === 1 ? '1 new message' : 'New messages'}
          </Button>
        )}
      </Box>

      <Composer
        placeholder={`Message ${channelHandle}`}
        members={mentionMembers}
        issues={mentionIssues}
        currentUserId={myUid}
        onSend={send}
        resetKey={channelKey}
      />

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

function EmptyChannel({ handle }: { handle: string }) {
  return (
    <Box sx={{ pb: 3 }}>
      <Typography sx={{ color: t.colors.textPrimary, fontSize: t.typography.fontSize.regular, fontWeight: 600, mb: 0.5 }}>
        This is the start of {handle}
      </Typography>
      <Typography level="body-sm" sx={{ color: t.colors.textTertiary }}>
        Share an update, ask a question, or mention a teammate with @ and a task with #.
      </Typography>
    </Box>
  );
}

function DateDivider({ dateKey }: { dateKey: string }) {
  return (
    <Box role="separator" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, my: 2 }}>
      <Box sx={{ flex: 1, height: '1px', bgcolor: t.colors.borderSubtle }} />
      <Typography sx={{ fontSize: t.typography.fontSize.micro, fontWeight: 500, color: t.colors.textTertiary }}>
        {formatDayLabel(dateKey)}
      </Typography>
      <Box sx={{ flex: 1, height: '1px', bgcolor: t.colors.borderSubtle }} />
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
  issues,
  onOpenMember,
  onOpenIssue,
  onRetry,
  onDiscard,
}: {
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
  const member = message.message_by_uid ? members.find((m) => m.uid === message.message_by_uid) : null;
  const avatarUrl = member?.avatarUrl || member?.avatar_url || undefined;
  const time = formatTime(message.timestamp);

  return (
    <Box
      ref={isHighlighted ? highlightRef : undefined}
      sx={{
        position: 'relative',
        display: 'flex',
        gap: `${GUTTER}px`,
        px: 1,
        mx: -1,
        pt: startsGroup ? 1 : 0.25,
        pb: 0.25,
        mt: startsGroup ? 0.5 : 0,
        borderRadius: t.radii.sm,
        bgcolor: isHighlighted ? 'rgba(129, 140, 248, 0.09)' : 'transparent',
        boxShadow: isHighlighted ? 'inset 2px 0 0 rgba(129, 140, 248, 0.6)' : 'none',
        transition: 'background-color 0.6s ease-out',
        '&:hover': { bgcolor: isHighlighted ? 'rgba(129, 140, 248, 0.12)' : t.colors.hover },
        '&:hover .chat-gutter-time': { opacity: 1 },
      }}
    >
      {/* Left gutter: avatar on the first message of a group, time on hover for the rest */}
      <Box sx={{ width: AVATAR, flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
        {startsGroup ? (
          <Avatar
            src={avatarUrl}
            alt=""
            slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
            sx={{
              width: AVATAR,
              height: AVATAR,
              mt: '2px',
              fontSize: t.typography.fontSize.small,
              fontWeight: 600,
              bgcolor: t.colors.buttonInvertBg,
              color: t.colors.textSecondary,
            }}
          >
            {name.trim().charAt(0).toUpperCase()}
          </Avatar>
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
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap', mb: 0.25 }}>
            <Typography sx={{ fontSize: t.typography.fontSize.small, fontWeight: 600, color: t.colors.textPrimary }}>
              {name}
            </Typography>
            {message.title && (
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
          </Box>
        )}

        <Box
          sx={{
            fontSize: '0.875rem',
            lineHeight: 1.6,
            color: t.colors.textSecondary,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            opacity: pending && !pending.failed ? 0.55 : 1,
            transition: 'opacity 0.2s ease',
          }}
        >
          <MentionMessageText
            text={message.message}
            members={members}
            issues={issues}
            onClickMember={onOpenMember}
            onClickIssue={onOpenIssue}
          />
        </Box>

        {pending?.failed && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
            <Typography sx={{ fontSize: t.typography.fontSize.mini, color: t.colors.severity.critical.color }}>
              Not sent.
            </Typography>
            <Button size="sm" variant="plain" onClick={() => onRetry(pending.localId)} sx={inlineActionSx}>
              Retry
            </Button>
            <Button size="sm" variant="plain" onClick={() => onDiscard(pending.localId)} sx={inlineActionSx}>
              Discard
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}

const inlineActionSx = {
  minHeight: 0,
  px: 0.5,
  py: 0,
  fontSize: t.typography.fontSize.mini,
  fontWeight: 500,
  color: t.colors.textSecondary,
  '&:hover': { bgcolor: 'transparent', color: t.colors.textPrimary, textDecoration: 'underline' },
};

// ---------------------------------------------------------------------------
// Composer: a growing text box with @/# mention suggestions.

function Composer({
  placeholder,
  members,
  issues,
  currentUserId,
  onSend,
  resetKey,
}: {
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
  const suggestions = getMentionSuggestions(trigger, members, issues, currentUserId);

  useEffect(() => setMentionIndex(0), [trigger?.type, trigger?.query]);
  // A different channel starts with an empty box.
  useEffect(() => setText(''), [resetKey]);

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
    padding: '10px 12px',
    whiteSpace: 'pre-wrap' as const,
    overflowWrap: 'anywhere' as const,
    letterSpacing: 'normal',
  };

  return (
    <Box sx={{ flexShrink: 0, px: { xs: 1.5, md: 3 }, pb: 2, pt: 0.5, bgcolor: t.colors.canvas }}>
      <Box
        component="form"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          submit();
        }}
        sx={{ position: 'relative', maxWidth: 820, mx: 'auto' }}
      >
        <MentionAutocompletePopover
          trigger={trigger}
          members={members}
          issues={issues}
          currentUserId={currentUserId}
          activeIndex={mentionIndex}
          onSelect={(insertion) => {
            if (!trigger) return;
            setText((prev) => applyMentionSelection(prev, trigger, insertion));
            textareaRef.current?.focus();
          }}
        />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 0.5,
            pr: 0.75,
            pb: 0.75,
            bgcolor: t.colors.surface,
            border: `1px solid ${t.colors.borderSubtle}`,
            borderRadius: t.radii.r12,
            transition: 'border-color 0.15s ease',
            '&:hover': { borderColor: t.colors.borderMedium },
            '&:focus-within': { borderColor: t.colors.borderFocus },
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
              <MentionMessageText text={text} members={members} issues={issues} inlineOnly />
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
          <IconButton
            type="submit"
            size="sm"
            aria-label="Send message"
            disabled={!canSend}
            sx={{
              width: 30,
              height: 30,
              minWidth: 30,
              minHeight: 30,
              borderRadius: t.radii.rounded,
              bgcolor: canSend ? t.colors.buttonPrimaryBg : t.colors.buttonSecondaryBg,
              color: canSend ? t.colors.buttonPrimaryText : t.colors.textMuted,
              transition: 'background-color 0.15s ease, color 0.15s ease',
              '&:hover': { bgcolor: canSend ? t.colors.buttonPrimaryHover : t.colors.buttonSecondaryBg },
              '&.Mui-disabled': { bgcolor: t.colors.buttonSecondaryBg, color: t.colors.textQuaternary },
            }}
          >
            <ArrowUpwardRoundedIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </Box>
        <Typography
          sx={{
            mt: 0.75,
            px: 0.5,
            fontSize: t.typography.fontSize.micro,
            color: t.colors.textQuaternary,
            display: { xs: 'none', md: 'block' },
          }}
        >
          Enter to send, Shift + Enter for a new line. Type @ to mention someone or # for a task.
        </Typography>
      </Box>
    </Box>
  );
}

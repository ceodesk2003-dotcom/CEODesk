'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { PersonAvatar } from '../ui/People';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';
import { RowListSkeleton } from '../linear/ShimmerSkeleton';
import Chat from '../Chat';
import { startDirectConversation, type InboxConversation } from '../../lib/supabaseService';
import { useToast } from '../../contexts/ToastContext';

/**
 * Inbox: private conversations between two people. Everyone in the company on
 * the left (the people you talked with most recently at the top); a click
 * opens your conversation with them on the right. Only the two people can read
 * a conversation (migration 61). On phones, one side at a time.
 */
export default function InboxView({
  workspaceId,
  uid,
  members,
  conversations,
  status,
  onReload,
  openWith,
  onOpenWithUsed,
}: {
  workspaceId: string;
  uid: string;
  members: any[];
  conversations: InboxConversation[];
  status: 'loading' | 'ready' | 'error';
  onReload: () => void;
  /** Open the conversation with this person (from elsewhere in the app). */
  openWith?: string | null;
  onOpenWithUsed?: () => void;
}) {
  const toast = useToast();
  /** The person whose conversation is open. */
  const [openUid, setOpenUid] = useState<string | null>(null);
  /** A conversation just created, before the list has reloaded with it. */
  const [startedId, setStartedId] = useState<{ uid: string; id: string } | null>(null);
  const [starting, setStarting] = useState<string | null>(null);

  const byUid = useMemo(() => new Map(members.map((m: any) => [m.uid, m])), [members]);
  const nameOf = (id: string) => byUid.get(id)?.name || byUid.get(id)?.email || 'Someone who left';
  const convWith = useMemo(() => new Map(conversations.map((c) => [c.otherUserId, c])), [conversations]);

  // Everyone in the company: the people you talked with most recently first,
  // then everyone else by name. Someone who left stays while you share messages.
  const people = useMemo(() => {
    const talked = conversations
      .filter((c) => c.lastAt)
      .sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)))
      .map((c) => c.otherUserId);
    const talkedSet = new Set(talked);
    const rest = members
      .filter((m: any) => m.uid && m.uid !== uid && !talkedSet.has(m.uid))
      .sort((a: any, b: any) => String(a.name || a.email).localeCompare(String(b.name || b.email)))
      .map((m: any) => String(m.uid));
    return [...talked, ...rest];
  }, [conversations, members, uid]);

  const openConvId = openUid ? convWith.get(openUid)?.id || (startedId?.uid === openUid ? startedId.id : null) : null;

  const openPersonChat = async (otherUid: string) => {
    setOpenUid(otherUid);
    if (convWith.has(otherUid) || startedId?.uid === otherUid || starting) return;
    setStarting(otherUid);
    try {
      const id = await startDirectConversation(workspaceId, otherUid);
      setStartedId({ uid: otherUid, id });
      onReload();
    } catch (err) {
      toast.error(err, 'Couldn’t open the conversation.');
      setOpenUid(null);
    } finally {
      setStarting(null);
    }
  };

  // Opened from elsewhere with a person in mind.
  useEffect(() => {
    if (!openWith || status === 'loading') return;
    void openPersonChat(openWith);
    onOpenWithUsed?.();
    // Once per request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openWith, status]);

  const openName = openUid ? nameOf(openUid) : '';
  const openPerson = openUid ? byUid.get(openUid) : null;
  const open = Boolean(openUid);

  // Both columns start on the row of the page's "New task" button, so the
  // Inbox opens with no empty band above it (asked for 2026-12-30).
  const top = { xs: 4, md: 5 };
  const topOpen = { xs: 2, md: 5 };

  return (
    <Box sx={{ flex: 1, display: 'flex', minHeight: 0, height: '100%', overflow: 'hidden' }}>
      {/* The people */}
      <Box
        component="nav"
        aria-label="People"
        sx={{
          display: { xs: open ? 'none' : 'flex', md: 'flex' },
          flexDirection: 'column',
          width: { xs: '100%', md: 340 },
          flexShrink: 0,
          borderRight: { md: `1px solid ${t.colors.borderSubtle}` },
          minHeight: 0,
        }}
      >
        <Box sx={{ px: { xs: 2.5, md: 4 }, pt: top, pb: 2, flexShrink: 0 }}>
          <Typography
            component="h1"
            sx={{ fontSize: t.typography.fontSize.title2, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
          >
            Inbox
          </Typography>
          <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small, color: t.colors.textTertiary }}>
            Private conversations. Only the two people read them.
          </Typography>
        </Box>

        <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 1.5, md: 3 }, pb: 6 }}>
          {status === 'loading' ? (
            <Box sx={{ px: 1 }}>
              <RowListSkeleton rows={4} />
            </Box>
          ) : status === 'error' && conversations.length === 0 ? (
            <EmptyState sx={{ px: 1 }} actionLabel="Retry" onAction={onReload}>
              Couldn’t load your conversations.
            </EmptyState>
          ) : people.length === 0 ? (
            <EmptyState sx={{ px: 1 }}>No one else is in this workspace yet.</EmptyState>
          ) : (
            people.map((personUid) => {
              const c = convWith.get(personUid);
              const talked = Boolean(c?.lastAt);
              const unread = c?.unread || 0;
              const person = byUid.get(personUid);
              return (
                <ListButton
                  key={personUid}
                  onClick={() => openPersonChat(personUid)}
                  selected={personUid === openUid}
                  aria-current={personUid === openUid ? 'true' : undefined}
                >
                  <PersonAvatar uid={personUid} name={nameOf(personUid)} size={28} tooltip={false} />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                      <Line primary bold={unread > 0}>
                        {nameOf(personUid)}
                      </Line>
                      {talked && (
                        <Typography sx={{ ml: 'auto', flexShrink: 0, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                          {whenText(String(c!.lastAt))}
                        </Typography>
                      )}
                    </Box>
                    {(talked || person?.jobTitle) && (
                      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                        <Line bright={unread > 0}>
                          {talked && c?.lastMessage ? `${c.lastSenderId === uid ? 'You: ' : ''}${oneLine(c.lastMessage)}` : person?.jobTitle}
                        </Line>
                        {unread > 0 && (
                          <Typography
                            aria-label={`${unread} new`}
                            sx={{ ml: 'auto', flexShrink: 0, fontSize: t.typography.fontSize.small, color: t.colors.textPrimary, fontVariantNumeric: 'tabular-nums' }}
                          >
                            {unread > 99 ? '99+' : unread}
                          </Typography>
                        )}
                      </Box>
                    )}
                  </Box>
                </ListButton>
              );
            })
          )}
        </Box>
      </Box>

      {/* The open conversation */}
      <Box sx={{ flex: 1, display: { xs: open ? 'flex' : 'none', md: 'flex' }, flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        {open ? (
          <>
            <Box sx={{ px: { xs: 2.5, md: 6 }, pt: topOpen, pb: 1, flexShrink: 0 }}>
              <TextButton onClick={() => setOpenUid(null)} sx={{ display: { xs: 'inline-flex', md: 'none' }, ml: -1, mb: 1.5 }}>
                Everyone
              </TextButton>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <PersonAvatar uid={openUid} name={openName} size={32} tooltip={false} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    component="h2"
                    sx={{ fontSize: t.typography.fontSize.regular, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary, lineHeight: 1.3 }}
                  >
                    {openName}
                  </Typography>
                  {openPerson?.jobTitle && (
                    <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>{openPerson.jobTitle}</Typography>
                  )}
                </Box>
              </Box>
            </Box>
            <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', mt: 2 }}>
              {openConvId ? (
                <Chat key={openConvId} direct={{ conversationId: openConvId, name: openName }} workspaceId={workspaceId} gutter={{ xs: 2.5, md: 6 }} />
              ) : (
                <Box sx={{ px: { xs: 2.5, md: 6 } }}>
                  <RowListSkeleton rows={2} />
                </Box>
              )}
            </Box>
          </>
        ) : (
          <Box sx={{ px: 6, pt: top }}>
            {/* On the same line as the "Inbox" title: a line of the title's size, holding smaller words on its baseline. */}
            <Typography sx={{ fontSize: t.typography.fontSize.title2, letterSpacing: t.typography.tracking.title }}>
              <Box component="span" sx={{ fontSize: t.typography.fontSize.body, letterSpacing: t.typography.tracking.body, color: t.colors.textTertiary }}>
                Choose someone to message.
              </Box>
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

function ListButton({
  children,
  onClick,
  selected = false,
  disabled = false,
  ...rest
}: {
  children: React.ReactNode;
  onClick: () => void;
  selected?: boolean;
  disabled?: boolean;
} & Omit<React.HTMLAttributes<HTMLButtonElement>, 'onClick'>) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      disabled={disabled}
      {...rest}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        width: '100%',
        px: 1,
        py: 1.5,
        border: 'none',
        borderRadius: t.radii.sm,
        bgcolor: selected ? t.colors.subtle : 'transparent',
        color: 'inherit',
        font: 'inherit',
        textAlign: 'left',
        cursor: disabled ? 'default' : 'pointer',
        transition: `background-color ${t.motion.fast} ease`,
        '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.subtle } },
        '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
      }}
    >
      {children}
    </Box>
  );
}

function Line({ children, primary = false, bold = false, bright = false }: { children: React.ReactNode; primary?: boolean; bold?: boolean; bright?: boolean }) {
  return (
    <Typography
      sx={{
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        fontSize: primary ? t.typography.fontSize.body : t.typography.fontSize.small,
        letterSpacing: primary ? t.typography.tracking.body : t.typography.tracking.small,
        fontWeight: bold ? t.typography.weights.medium : t.typography.weights.normal,
        color: primary || bright ? t.colors.textPrimary : t.colors.textTertiary,
        lineHeight: 1.5,
      }}
    >
      {children}
    </Typography>
  );
}

/** The message on one line. */
function oneLine(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

/** "10:42" today, "Yesterday", or "18 Dec". */
function whenText(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (sameDay(d, now)) return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) });
}

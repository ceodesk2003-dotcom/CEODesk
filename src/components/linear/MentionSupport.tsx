'use client';

import React, { useMemo, useState } from 'react';
import {
  Box,
  Modal,
  ModalClose,
  ModalDialog,
  Typography,
} from '@mui/joy';
import { linearTokens } from '../../theme/linearTheme';
import { PersonAvatar } from '../ui/People';
import { openDocument, type LinkedDoc } from '../../lib/linkedDocs';
import { openInboxWith } from '../../lib/inboxEvents';
import { useAuth } from '../../contexts/AuthContext';
import TextButton from '../ui/TextButton';

/** Docs ride along with people under "@"; this marks which suggestions are docs. */
type DocSuggestion = LinkedDoc & { __doc: true };
const asDocSuggestion = (d: LinkedDoc): DocSuggestion => ({ ...d, __doc: true });
export const isDocSuggestion = (item: any): item is DocSuggestion => Boolean(item?.__doc);

export type MentionTrigger =
  | { type: 'user'; query: string; startIndex: number }
  | { type: 'issue'; query: string; startIndex: number }
  | null;

export function detectMentionTrigger(text: string): MentionTrigger {
  const match = text.match(/(?:^|\s)([@#])([^\s@#]*)$/);
  if (!match) return null;
  const symbol = match[1];
  const query = match[2] || '';
  const startIndex = text.lastIndexOf(symbol);
  return {
    type: symbol === '@' ? 'user' : 'issue',
    query: query.toLowerCase(),
    startIndex,
  };
}

export function applyMentionSelection(
  text: string,
  trigger: Exclude<MentionTrigger, null>,
  insertion: string
): string {
  const before = text.slice(0, trigger.startIndex);
  return `${before}${insertion} `;
}

export function getMentionSuggestions(
  trigger: MentionTrigger,
  members: any[],
  issues: any[],
  currentUserId?: string | null,
  docs: LinkedDoc[] = []
) {
  if (!trigger) return [];
  if (trigger.type === 'user') {
    const people = (members || [])
      .filter((m) => {
        if (currentUserId && m.uid === currentUserId) return false;
        const name = (m.name || '').toLowerCase();
        const email = (m.email || '').toLowerCase();
        const pos = (m.jobTitle || m.job_title || m.UsersTitle || '').toLowerCase();
        return !trigger.query || name.includes(trigger.query) || email.includes(trigger.query) || pos.includes(trigger.query);
      })
      .slice(0, 5);
    const matchingDocs = (docs || [])
      .filter((d) => !trigger.query || d.name.toLowerCase().includes(trigger.query))
      .slice(0, 4)
      .map(asDocSuggestion);
    return [...people, ...matchingDocs];
  }
  return (issues || [])
    .filter((iss) => {
      const key = (iss.issue_key || '').toLowerCase();
      const title = (iss.title || '').toLowerCase();
      return !trigger.query || key.includes(trigger.query) || title.includes(trigger.query);
    })
    .slice(0, 6);
}

export function getMentionInsertion(trigger: Exclude<MentionTrigger, null>, item: any): string {
  if (isDocSuggestion(item)) return `@${item.name}`;
  if (trigger.type === 'user') {
    return `@${item.name || item.email}`;
  }
  return `#${item.issue_key}`;
}

export function MentionAutocompletePopover({
  trigger,
  members,
  issues,
  currentUserId,
  activeIndex = 0,
  onSelect,
  docs = [],
}: {
  trigger: MentionTrigger;
  members: any[];
  issues: any[];
  currentUserId?: string | null;
  activeIndex?: number;
  onSelect: (insertion: string) => void;
  docs?: LinkedDoc[];
}) {
  const items = useMemo(
    () => getMentionSuggestions(trigger, members, issues, currentUserId, docs),
    [trigger, members, issues, currentUserId, docs]
  );

  if (!trigger || items.length === 0) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: '100%',
        left: 0,
        right: 0,
        mb: 0.75,
        bgcolor: linearTokens.colors.elevated,
        border: `1px solid ${linearTokens.colors.borderMedium}`,
        borderRadius: linearTokens.radii.md,
        boxShadow: linearTokens.shadows.commandMenu,
        overflow: 'hidden',
        zIndex: 1400,
        maxHeight: 220,
        overflowY: 'auto',
        animation: 'mentionPopIn 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
        '@keyframes mentionPopIn': {
          from: { opacity: 0, transform: 'translateY(4px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 0.6,
          borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
          bgcolor: linearTokens.colors.canvas,
        }}
      >
        <Typography
          level="body-xs"
          sx={{
            color: linearTokens.colors.textMuted,
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.04em',

          }}
        >
          {trigger.type === 'user' ? (docs.length ? 'Mention a person or a doc' : 'Mention a person') : 'Mention a task or error'}
        </Typography>
      </Box>

      {trigger.type === 'user'
        ? items.map((m, idx) => {
            if (isDocSuggestion(m)) {
              const isActive = idx === activeIndex;
              return (
                <Box
                  key={`doc-${m.id}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(`@${m.name}`);
                  }}
                  sx={{
                    px: 1.5,
                    py: 0.9,
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 1,
                    cursor: 'pointer',
                    bgcolor: isActive ? linearTokens.colors.active : 'transparent',
                    '&:hover': { bgcolor: isActive ? linearTokens.colors.active : linearTokens.colors.hover },
                  }}
                >
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {m.name}
                  </Typography>
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, flexShrink: 0 }}>
                    {m.isFolder ? 'Folder' : 'Doc'}
                  </Typography>
                </Box>
              );
            }
            const label = m.name || m.email;
            const pos = m.jobTitle || m.job_title || m.UsersTitle;
            const isActive = idx === activeIndex;
            return (
              <Box
                key={m.uid}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(`@${label}`);
                }}
                sx={{
                  px: 1.5,
                  py: 0.9,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  cursor: 'pointer',
                  bgcolor: isActive ? linearTokens.colors.active : 'transparent',
                  '&:hover': { bgcolor: isActive ? linearTokens.colors.active : linearTokens.colors.hover },
                }}
              >
                <PersonAvatar uid={m.uid} name={label || 'Someone'} size={22} />
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                  {label}
                </Typography>
                {pos && (
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                    · {pos}
                  </Typography>
                )}
              </Box>
            );
          })
        : items.map((iss, idx) => {
            const statusToken = linearTokens.colors.status[iss.status] || linearTokens.colors.status.todo;
            const typeToken = linearTokens.colors.issueType[iss.issue_type] || linearTokens.colors.issueType.feature;
            const isActive = idx === activeIndex;
            return (
              <Box
                key={iss.id}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(`#${iss.issue_key}`);
                }}
                sx={{
                  px: 1.5,
                  py: 0.9,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  cursor: 'pointer',
                  bgcolor: isActive ? linearTokens.colors.active : 'transparent',
                  '&:hover': { bgcolor: isActive ? linearTokens.colors.active : linearTokens.colors.hover },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                  <Typography
                    level="body-xs"
                    sx={{
                      color: linearTokens.colors.textTertiary,
                      fontVariantNumeric: 'tabular-nums',
                      flexShrink: 0,
                    }}
                  >
                    {iss.issue_key}
                  </Typography>
                  {iss.issue_type === 'bug' && (
                    <Typography level="body-xs" sx={{ color: typeToken.color, flexShrink: 0 }}>
                      {typeToken.label}
                    </Typography>
                  )}
                  <Typography
                    level="body-xs"
                    sx={{
                      color: linearTokens.colors.textPrimary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {iss.title}
                  </Typography>
                </Box>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, flexShrink: 0 }}>
                  {statusToken.label}
                </Typography>
              </Box>
            );
          })}
    </Box>
  );
}

export function MentionMessageText({
  text,
  members,
  issues,
  inlineOnly = false,
  onClickMember,
  onClickIssue,
  docs = [],
  onClickDoc = openDocument,
}: {
  text: string;
  members: any[];
  issues: any[];
  inlineOnly?: boolean;
  onClickMember?: (member: any) => void;
  onClickIssue?: (issue: any) => void;
  /** Docs this person can see; "@Doc name" becomes a link to it. */
  docs?: LinkedDoc[];
  onClickDoc?: (doc: LinkedDoc) => void;
}) {
  const parts = useMemo(() => {
    if (!text) return [];

    // Build regex matching known #ISSUE_KEY and @MemberName longest-first
    const issueKeys = (issues || []).map((i) => i.issue_key).filter(Boolean);
    // People and docs share "@"; longest names first so "Q3 plan v2" wins over "Q3 plan".
    const memberNames = [
      ...(members || []).map((m) => m.name || m.email),
      ...(docs || []).map((d) => d.name),
    ]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);

    const escapeRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tokens: string[] = [
      // A key ends where letters and digits end: "#CEO-1010" is not "#CEO-101" and a "0".
      ...issueKeys.map((k) => `#${escapeRx(k)}(?![A-Za-z0-9])`),
      ...memberNames.map((n) => `@${escapeRx(n)}`),
    ];

    if (tokens.length === 0) return [{ kind: 'text' as const, value: text }];

    const rx = new RegExp(`(${tokens.join('|')})`, 'gi');
    const out: Array<
      | { kind: 'text'; value: string }
      | { kind: 'user'; value: string; member: any }
      | { kind: 'issue'; value: string; issue: any }
      | { kind: 'doc'; value: string; doc: LinkedDoc }
    > = [];

    let lastIdx = 0;
    let match: RegExpExecArray | null;
    while ((match = rx.exec(text)) !== null) {
      if (match.index > lastIdx) {
        out.push({ kind: 'text', value: text.slice(lastIdx, match.index) });
      }
      const token = match[0];
      if (token.startsWith('#')) {
        const key = token.slice(1).toLowerCase();
        const foundIssue = (issues || []).find((i) => (i.issue_key || '').toLowerCase() === key);
        if (foundIssue) {
          out.push({ kind: 'issue', value: token, issue: foundIssue });
        } else {
          out.push({ kind: 'text', value: token });
        }
      } else if (token.startsWith('@')) {
        const nameVal = token.slice(1).toLowerCase();
        const foundMember = (members || []).find(
          (m) => (m.name || '').toLowerCase() === nameVal || (m.email || '').toLowerCase() === nameVal
        );
        const foundDoc = foundMember ? null : (docs || []).find((d) => d.name.toLowerCase() === nameVal);
        if (foundMember) {
          out.push({ kind: 'user', value: token, member: foundMember });
        } else if (foundDoc) {
          out.push({ kind: 'doc', value: token.slice(1), doc: foundDoc });
        } else {
          out.push({ kind: 'text', value: token });
        }
      }
      lastIdx = match.index + token.length;
    }
    if (lastIdx < text.length) {
      out.push({ kind: 'text', value: text.slice(lastIdx) });
    }
    return out;
  }, [text, members, issues, docs]);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.kind === 'doc') {
          // A doc reads as a link: its name, underlined, no "@".
          if (inlineOnly) {
            return (
              <Box key={idx} component="span" sx={{ color: linearTokens.colors.textPrimary, textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,0.3)', textUnderlineOffset: '3px' }}>
                {`@${part.value}`}
              </Box>
            );
          }
          return (
            <Box
              key={idx}
              component="button"
              type="button"
              title={`Open ${part.doc.name} in Docs`}
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                onClickDoc(part.doc);
              }}
              sx={{
                display: 'inline',
                p: 0,
                border: 'none',
                bgcolor: 'transparent',
                font: 'inherit',
                color: linearTokens.colors.textPrimary,
                textDecoration: 'underline',
                textDecorationColor: 'rgba(255,255,255,0.3)',
                textUnderlineOffset: '3px',
                cursor: 'pointer',
                transition: `text-decoration-color ${linearTokens.motion.fast} ease`,
                '@media (hover: hover)': { '&:hover': { textDecorationColor: 'currentColor' } },
                '&:focus-visible': { outline: `1px solid ${linearTokens.colors.focusRing}`, outlineOffset: 2, borderRadius: '2px' },
              }}
            >
              {part.value}
            </Box>
          );
        }
        if (part.kind === 'user') {
          const userColor = linearTokens.colors.status.todo.color;
          const userBg = linearTokens.colors.status.todo.bg;
          if (inlineOnly) {
            return (
              <Box
                key={idx}
                component="span"
                sx={{
                  color: userColor,
                  bgcolor: userBg,
                  borderRadius: '3px',
                }}
              >
                {part.value}
              </Box>
            );
          }
          return (
            <Box
              key={idx}
              component="span"
              onClick={(e) => {
                e.stopPropagation();
                if (onClickMember) onClickMember(part.member);
              }}
              sx={{
                display: 'inline-block',
                px: 0.75,
                py: 0.1,
                mx: 0.25,
                borderRadius: linearTokens.radii.r4,
                bgcolor: userBg,
                color: userColor,
                fontWeight: 600,
                fontSize: '0.9em',
                cursor: 'pointer',
                '&:hover': { opacity: 0.85 },
              }}
            >
              {part.value}
            </Box>
          );
        }
        if (part.kind === 'issue') {
          const typeToken = linearTokens.colors.issueType[part.issue.issue_type] || linearTokens.colors.issueType.feature;
          const issueColor = part.issue.issue_type === 'bug' ? typeToken.color : linearTokens.colors.status.in_progress.color;
          const issueBg = part.issue.issue_type === 'bug' ? typeToken.bg : linearTokens.colors.status.in_progress.bg;
          if (inlineOnly) {
            return (
              <Box
                key={idx}
                component="span"
                sx={{
                  color: issueColor,
                  bgcolor: issueBg,
                  borderRadius: '3px',
                }}
              >
                {part.value}
              </Box>
            );
          }
          return (
            <Box
              key={idx}
              component="span"
              onClick={(e) => {
                e.stopPropagation();
                if (onClickIssue) onClickIssue(part.issue);
              }}
              sx={{
                display: 'inline-block',
                px: 0.75,
                py: 0.1,
                mx: 0.25,
                borderRadius: linearTokens.radii.r4,
                bgcolor: issueBg,
                color: issueColor,
                fontFamily: linearTokens.typography.monoFont,
                fontWeight: 600,
                fontSize: '0.88em',
                cursor: 'pointer',
                '&:hover': { opacity: 0.85 },
              }}
            >
              {part.value}
            </Box>
          );
        }
        return <React.Fragment key={idx}>{part.value}</React.Fragment>;
      })}
    </>
  );
}

export function MentionDetailModal({
  detail,
  members,
  projects,
  departments,
  onClose,
}: {
  detail: { type: 'user'; data: any } | { type: 'issue'; data: any } | null;
  members: any[];
  projects: any[];
  departments: any[];
  onClose: () => void;
}) {
  const { currentUser } = useAuth();
  const myUid = currentUser?.uid || currentUser?.id || null;
  if (!detail) return null;

  const t = linearTokens;
  const labelSx = { fontSize: t.typography.fontSize.small, color: t.colors.textTertiary };
  const valueSx = { fontSize: t.typography.fontSize.regular, color: t.colors.textSecondary, overflowWrap: 'anywhere' as const };
  const facts = (rows: [string, React.ReactNode][]) => (
    <Box component="dl" sx={{ m: 0, mt: 3, display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 2, columnGap: 3 }}>
      {rows.map(([label, value]) => (
        <Box key={label}>
          <Box component="dt" sx={labelSx}>{label}</Box>
          <Box component="dd" sx={{ m: 0, mt: 0.25, ...valueSx }}>{value}</Box>
        </Box>
      ))}
    </Box>
  );
  const personLine = (p: any, fallback: string) =>
    p ? `${p.name || p.email}${p.jobTitle || p.job_title ? `, ${p.jobTitle || p.job_title}` : ''}` : fallback;

  return (
    <Modal open={Boolean(detail)} onClose={onClose}>
      <ModalDialog sx={{ width: 440, maxWidth: '92vw', p: 3, gap: 0 }}>
        <ModalClose sx={{ color: t.colors.textTertiary, top: 16, right: 16 }} />
        {detail.type === 'user' ? (
          (() => {
            const m = detail.data;
            const pos = m.jobTitle || m.job_title || m.UsersTitle || 'Team member';
            const teamNames = (m.departmentNames || []).join(', ') || m.departmentName || 'No team yet';
            return (
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, pr: 4 }}>
                  <PersonAvatar uid={m.uid} name={m.name || m.email || 'Someone'} size={40} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}>
                      {m.name || m.email}
                    </Typography>
                    <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>{pos}</Typography>
                  </Box>
                </Box>
                {facts([
                  ['Email', m.email || 'No email'],
                  ['Teams', teamNames],
                ])}
                {m.uid && m.uid !== myUid && (
                  <TextButton
                    onClick={() => {
                      onClose();
                      openInboxWith(m.uid);
                    }}
                    sx={{ mt: 3, ml: -1 }}
                  >
                    {`Message ${String(m.name || m.email || '').split(/\s+/)[0] || 'them'}`}
                  </TextButton>
                )}
              </Box>
            );
          })()
        ) : (
          (() => {
            const iss = detail.data;
            const statusToken = t.colors.status[iss.status] || t.colors.status.todo;
            const typeToken = t.colors.issueType[iss.issue_type] || t.colors.issueType.feature;
            const assignee = iss.assignee_id ? members.find((m) => m.uid === iss.assignee_id) : null;
            const creatorId = iss.reporter_id || iss.created_by;
            const creator = creatorId ? members.find((m) => m.uid === creatorId) : null;
            const proj = iss.project_id ? projects.find((p) => p.id === iss.project_id) : null;
            const dept = iss.department_id ? departments.find((d) => d.id === iss.department_id) : null;
            return (
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, pr: 4, fontSize: t.typography.fontSize.small }}>
                  <Box component="span" sx={{ color: t.colors.textTertiary, fontVariantNumeric: 'tabular-nums' }}>{iss.issue_key}</Box>
                  {iss.issue_type === 'bug' && <Box component="span" sx={{ color: typeToken.color }}>{typeToken.label}</Box>}
                  <Box component="span" sx={{ color: t.colors.textSecondary }}>{statusToken.label}</Box>
                </Box>
                <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, lineHeight: 1.35, color: t.colors.textPrimary }}>
                  {iss.title}
                </Typography>
                {iss.description && (
                  <Typography sx={{ mt: 1.5, fontSize: t.typography.fontSize.regular, lineHeight: 1.6, color: t.colors.textSecondary, whiteSpace: 'pre-wrap', display: '-webkit-box', WebkitLineClamp: 6, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {iss.description}
                  </Typography>
                )}
                {iss.issue_type === 'bug' && iss.error_snippet && (
                  <Box sx={{ mt: 1.5, p: 1.5, bgcolor: t.colors.canvas, borderRadius: t.radii.sm, fontFamily: t.typography.monoFont, fontSize: t.typography.fontSize.mini, lineHeight: 1.6, color: t.colors.textSecondary, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {iss.error_snippet}
                  </Box>
                )}
                {facts([
                  ['Assigned to', personLine(assignee, 'No one')],
                  ['Assigned by', personLine(creator, 'Unknown')],
                  ['Project', proj?.name || 'None'],
                  ['Team', dept?.name || 'None'],
                ])}
              </Box>
            );
          })()
        )}
      </ModalDialog>
    </Modal>
  );
}

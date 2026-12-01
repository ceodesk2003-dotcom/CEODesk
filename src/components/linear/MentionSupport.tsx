'use client';

import React, { useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Chip,
  Divider,
  Modal,
  ModalClose,
  ModalDialog,
  Typography,
} from '@mui/joy';
import { linearTokens } from '../../theme/linearTheme';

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
  currentUserId?: string | null
) {
  if (!trigger) return [];
  if (trigger.type === 'user') {
    return (members || [])
      .filter((m) => {
        if (currentUserId && m.uid === currentUserId) return false;
        const name = (m.name || '').toLowerCase();
        const email = (m.email || '').toLowerCase();
        const pos = (m.jobTitle || m.job_title || m.UsersTitle || '').toLowerCase();
        return !trigger.query || name.includes(trigger.query) || email.includes(trigger.query) || pos.includes(trigger.query);
      })
      .slice(0, 6);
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
}: {
  trigger: MentionTrigger;
  members: any[];
  issues: any[];
  currentUserId?: string | null;
  activeIndex?: number;
  onSelect: (insertion: string) => void;
}) {
  const items = useMemo(
    () => getMentionSuggestions(trigger, members, issues, currentUserId),
    [trigger, members, issues, currentUserId]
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
            textTransform: 'uppercase',
          }}
        >
          {trigger.type === 'user' ? 'Mention Person' : 'Mention Recent Task / Error'}
        </Typography>
      </Box>

      {trigger.type === 'user'
        ? items.map((m, idx) => {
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
                <Avatar
                  size="sm"
                  src={m.avatarUrl || m.avatar_url || undefined}
                  slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                  sx={{
                    width: 22,
                    height: 22,
                    fontSize: '10px',
                    bgcolor: linearTokens.colors.buttonInvertBg,
                    color: linearTokens.colors.textPrimary,
                  }}
                >
                  {(label || 'U').charAt(0).toUpperCase()}
                </Avatar>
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
                      fontFamily: linearTokens.typography.monoFont,
                      color: linearTokens.colors.textTertiary,
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {iss.issue_key}
                  </Typography>
                  <Chip
                    size="sm"
                    sx={{
                      bgcolor: typeToken.bg,
                      color: typeToken.color,
                      fontSize: '10px',
                      borderRadius: linearTokens.radii.r4,
                      flexShrink: 0,
                    }}
                  >
                    {typeToken.label}
                  </Chip>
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
                <Chip
                  size="sm"
                  sx={{
                    bgcolor: statusToken.bg,
                    color: statusToken.color,
                    fontSize: '10px',
                    borderRadius: linearTokens.radii.r4,
                    flexShrink: 0,
                  }}
                >
                  {statusToken.label}
                </Chip>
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
}: {
  text: string;
  members: any[];
  issues: any[];
  inlineOnly?: boolean;
  onClickMember?: (member: any) => void;
  onClickIssue?: (issue: any) => void;
}) {
  const parts = useMemo(() => {
    if (!text) return [];

    // Build regex matching known #ISSUE_KEY and @MemberName longest-first
    const issueKeys = (issues || []).map((i) => i.issue_key).filter(Boolean);
    const memberNames = (members || [])
      .map((m) => m.name || m.email)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);

    const escapeRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tokens: string[] = [
      ...issueKeys.map((k) => `#${escapeRx(k)}`),
      ...memberNames.map((n) => `@${escapeRx(n)}`),
    ];

    if (tokens.length === 0) return [{ kind: 'text' as const, value: text }];

    const rx = new RegExp(`(${tokens.join('|')})`, 'gi');
    const out: Array<
      | { kind: 'text'; value: string }
      | { kind: 'user'; value: string; member: any }
      | { kind: 'issue'; value: string; issue: any }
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
        if (foundMember) {
          out.push({ kind: 'user', value: token, member: foundMember });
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
  }, [text, members, issues]);

  return (
    <>
      {parts.map((part, idx) => {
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
  if (!detail) return null;

  return (
    <Modal open={Boolean(detail)} onClose={onClose}>
      <ModalDialog
        sx={{
          width: 440,
          maxWidth: '94vw',
          p: 2.5,
          bgcolor: linearTokens.colors.surface,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          boxShadow: linearTokens.shadows.commandMenu,
        }}
      >
        <ModalClose sx={{ color: linearTokens.colors.textTertiary }} />
        {detail.type === 'user' ? (
          (() => {
            const m = detail.data;
            const pos = m.jobTitle || m.job_title || m.UsersTitle || 'Team Member';
            const teamNames = (m.departmentNames || []).join(', ') || m.departmentName || 'No team assigned';
            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar
                    size="lg"
                    src={m.avatarUrl || m.avatar_url || undefined}
                    slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                    sx={{
                      width: 44,
                      height: 44,
                      bgcolor: linearTokens.colors.buttonInvertBg,
                      color: linearTokens.colors.textPrimary,
                      fontWeight: 600,
                    }}
                  >
                    {(m.name || m.email || 'U').charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                      {m.name || m.email}
                    </Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                      {pos}
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ bgcolor: linearTokens.colors.borderSubtle }} />
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
                  <Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>Email</Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, wordBreak: 'break-all' }}>
                      {m.email || '—'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>Teams</Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                      {teamNames}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })()
        ) : (
          (() => {
            const iss = detail.data;
            const statusToken = linearTokens.colors.status[iss.status] || linearTokens.colors.status.todo;
            const typeToken = linearTokens.colors.issueType[iss.issue_type] || linearTokens.colors.issueType.feature;
            const assignee = iss.assignee_id ? members.find((m) => m.uid === iss.assignee_id) : null;
            const creatorId = iss.reporter_id || iss.created_by;
            const creator = creatorId ? members.find((m) => m.uid === creatorId) : null;
            const proj = iss.project_id ? projects.find((p) => p.id === iss.project_id) : null;
            const dept = iss.department_id ? departments.find((d) => d.id === iss.department_id) : null;

            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography
                    level="body-xs"
                    sx={{ fontFamily: linearTokens.typography.monoFont, color: linearTokens.colors.textMuted, fontWeight: 600 }}
                  >
                    {iss.issue_key}
                  </Typography>
                  <Chip size="sm" sx={{ bgcolor: typeToken.bg, color: typeToken.color, fontSize: '10px', borderRadius: linearTokens.radii.r4 }}>
                    {typeToken.label}
                  </Chip>
                  <Chip size="sm" sx={{ bgcolor: statusToken.bg, color: statusToken.color, fontSize: '10px', borderRadius: linearTokens.radii.r4 }}>
                    {statusToken.label}
                  </Chip>
                </Box>
                <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                  {iss.title}
                </Typography>
                {iss.description && (
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, whiteSpace: 'pre-wrap' }}>
                    {iss.description}
                  </Typography>
                )}
                {iss.issue_type === 'bug' && iss.error_snippet && (
                  <Box
                    sx={{
                      p: 1,
                      bgcolor: linearTokens.colors.canvas,
                      border: `1px solid ${linearTokens.colors.borderSubtle}`,
                      borderRadius: linearTokens.radii.sm,
                      fontFamily: linearTokens.typography.monoFont,
                      fontSize: linearTokens.typography.fontSize.mini,
                      color: linearTokens.colors.severity.critical.color,
                    }}
                  >
                    {iss.error_snippet}
                  </Box>
                )}
                <Divider sx={{ bgcolor: linearTokens.colors.borderSubtle }} />
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
                  <Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>Assigned To</Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary }}>
                      {assignee ? `${assignee.name || assignee.email}${(assignee.jobTitle || assignee.job_title) ? ` · ${assignee.jobTitle || assignee.job_title}` : ''}` : 'Unassigned'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>Assigned By</Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                      {creator ? `${creator.name || creator.email}${(creator.jobTitle || creator.job_title) ? ` · ${creator.jobTitle || creator.job_title}` : ''}` : 'Unknown'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>Project</Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                      {proj?.name || 'None'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>Team</Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                      {dept?.name || 'None'}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })()
        )}
      </ModalDialog>
    </Modal>
  );
}

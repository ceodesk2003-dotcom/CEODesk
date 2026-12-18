'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/joy';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import ModeCommentOutlined from '@mui/icons-material/ModeCommentOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import { linearTokens as t } from '../../theme/linearTheme';
import { getIssueMentions, type IssueMention } from '../../lib/supabaseService';
import { openDocument, type WorkspaceDoc } from '../../lib/linkedDocs';
import { openTarget } from '../../lib/openTarget';
import TextButton from '../ui/TextButton';

const PER_KIND = 5;
const MOOD: Record<string, string> = { on_track: 'On track', at_risk: 'At risk', blocked: 'Blocked' };
const dayFmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
const dayFmtYear = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
function day(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return (d.getFullYear() === new Date().getFullYear() ? dayFmt : dayFmtYear).format(d);
}
const oneLine = (s: string | null) => (s || '').replace(/\s+/g, ' ').trim();

type Item = {
  key: string;
  kind: 'doc' | 'message' | 'comment' | 'report';
  label: string;
  quote?: string;
  meta?: string;
  open: () => void;
};
const ICON = { doc: DescriptionOutlined, message: ChatBubbleOutlineRounded, comment: ModeCommentOutlined, report: AssignmentOutlined };
const GROUPS: { kind: Item['kind']; label: string }[] = [
  { kind: 'doc', label: 'Docs' },
  { kind: 'message', label: 'Messages' },
  { kind: 'comment', label: 'Other tasks' },
  { kind: 'report', label: 'Daily reports' },
];

/** The docs named in a text with @, longest names first so "Plan v2" isn't also read as "Plan". */
function docsNamedIn(texts: string[], docs: WorkspaceDoc[]): WorkspaceDoc[] {
  let rest = texts.join('\n').toLowerCase();
  if (!rest.includes('@')) return [];
  const found: WorkspaceDoc[] = [];
  [...docs]
    .sort((a, b) => b.name.length - a.name.length)
    .forEach((d) => {
      const token = `@${d.name.toLowerCase()}`;
      if (rest.includes(token)) {
        found.push(d);
        rest = rest.split(token).join(' ');
      }
    });
  return found;
}

/**
 * "Mentioned in", on a task: docs named in it with @, and the messages, other
 * tasks' comments and daily reports that mention it by key (#CEO-101). Each
 * opens where it lives. Hidden when there's nothing.
 */
export default function MentionedIn({
  issueId,
  texts,
  docs,
  members,
  departments,
  projects,
  onLeave,
}: {
  issueId: string;
  /** The task's own description and comments, to find docs named with @. */
  texts: string[];
  docs: WorkspaceDoc[];
  members: any[];
  departments: any[];
  projects: any[];
  /** Close the task before going somewhere else; `then` runs once it has closed. */
  onLeave: (then?: () => void) => void;
}) {
  const [mentions, setMentions] = useState<IssueMention[] | null>(null);
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});

  // One request when the task opens; reopening it shows anything new.
  useEffect(() => {
    let live = true;
    setMentions(null);
    setShowAll({});
    getIssueMentions(issueId)
      .then((rows) => live && setMentions(rows))
      .catch((err) => {
        console.error('Mentioned in: couldn’t load', err);
        if (live) setMentions([]);
      });
    return () => {
      live = false;
    };
  }, [issueId]);

  const personName = (uid: string | null) => {
    const m = uid ? members.find((x) => x.uid === uid) : null;
    return m ? m.name || m.email : null;
  };
  const placeName = (teamId: string | null, projectId: string | null) =>
    (projectId && projects.find((p) => p.id === projectId)?.name) ||
    (teamId && departments.find((d) => d.id === teamId)?.name) ||
    'Company';

  const docKey = texts.join('\n');
  const namedDocs = useMemo(() => docsNamedIn(texts, docs), [docKey, docs]); // eslint-disable-line react-hooks/exhaustive-deps

  const items: Item[] = useMemo(() => {
    const leave = (go: () => void) => () => {
      onLeave();
      go();
    };
    // Another task replaces this one, so it opens only after this one has closed.
    const leaveFor = (go: () => void) => () => onLeave(go);
    const out: Item[] = namedDocs.map((d) => ({
      key: `doc-${d.id}`,
      kind: 'doc' as const,
      label: d.name,
      meta: d.isFolder ? 'Folder' : 'Opens in Google Drive',
      // A doc opens beside the task: there's no need to close it.
      open: () => (d.url ? window.open(d.url, '_blank', 'noopener,noreferrer') : leave(() => openDocument({ id: d.id, name: d.name }))()),
    }));
    (mentions || []).forEach((m) => {
      if (m.kind === 'message') {
        out.push({
          key: `message-${m.id}`,
          kind: 'message',
          label: `${personName(m.user_id) || m.title || 'Someone'} in ${placeName(m.department_id, m.project_id)}`,
          quote: oneLine(m.snippet),
          meta: day(m.ref_at),
          open: leave(() =>
            openTarget({ type: 'message', teamId: m.department_id, projectId: m.project_id, snippet: oneLine(m.snippet) })
          ),
        });
      } else if (m.kind === 'comment') {
        out.push({
          key: `comment-${m.id}`,
          kind: 'comment',
          label: m.title || 'Another task',
          quote: oneLine(m.snippet),
          meta: [personName(m.user_id), day(m.ref_at)].filter(Boolean).join(', '),
          open: leaveFor(() => m.issue_id && openTarget({ type: 'issue', issueId: m.issue_id })),
        });
      } else if (m.kind === 'report') {
        out.push({
          key: `report-${m.id}`,
          kind: 'report',
          label: `${personName(m.user_id) || 'Someone'}’s report`,
          quote: oneLine(m.snippet),
          meta: [day(m.ref_at), m.status ? MOOD[m.status] : ''].filter(Boolean).join(', '),
          open: leave(() =>
            openTarget({
              type: 'report',
              id: m.id,
              date: m.ref_at ? m.ref_at.slice(0, 10) : null,
              userId: m.user_id,
              departmentId: m.department_id,
            })
          ),
        });
      }
    });
    return out;
    // Names are read from the lists given in this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [namedDocs, mentions, members, departments, projects, onLeave]);

  // Nothing is shown until the mentions arrive, then only if there are any.
  if (mentions === null || items.length === 0) return null;

  return (
    <Box
      component="section"
      aria-label="Mentioned in"
      sx={{
        mt: 6,
        animation: 'mentionedIn 240ms ease both',
        '@keyframes mentionedIn': { from: { opacity: 0 }, to: { opacity: 1 } },
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <Typography
        component="h3"
        sx={{ fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small, color: t.colors.textTertiary, lineHeight: 1.5, mb: 1 }}
      >
        Mentioned in
      </Typography>

      {GROUPS.map(({ kind, label }) => {
        const group = items.filter((i) => i.kind === kind);
        if (group.length === 0) return null;
        const shown = showAll[kind] ? group : group.slice(0, PER_KIND);
        const Icon = ICON[kind];
        return (
          <Box key={kind} role="group" aria-label={label} sx={{ mt: 1 }}>
            {shown.map((item) => (
              <Box
                key={item.key}
                component="button"
                type="button"
                onClick={item.open}
                sx={{
                  all: 'unset',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 1.25,
                  width: 'calc(100% + 24px)',
                  mx: -1.5,
                  px: 1.5,
                  py: 1,
                  borderRadius: t.radii.r6,
                  cursor: 'pointer',
                  '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.subtle } },
                  '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                }}
              >
                <Box aria-hidden sx={{ display: 'flex', alignItems: 'center', height: '1.5em', fontSize: t.typography.fontSize.regular, flexShrink: 0 }}>
                  <Icon sx={{ fontSize: 16, color: t.colors.textTertiary }} />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography noWrap sx={{ fontSize: t.typography.fontSize.regular, letterSpacing: t.typography.tracking.regular, color: t.colors.textSecondary }}>
                    {item.label}
                  </Typography>
                  {item.quote && (
                    <Typography
                      sx={{
                        mt: 0.25,
                        fontSize: t.typography.fontSize.small,
                        color: t.colors.textTertiary,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {item.quote}
                    </Typography>
                  )}
                  {item.meta && (
                    <Typography noWrap sx={{ mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                      {item.meta}
                    </Typography>
                  )}
                </Box>
              </Box>
            ))}
            {group.length > PER_KIND && (
              <TextButton onClick={() => setShowAll((s) => ({ ...s, [kind]: !s[kind] }))} sx={{ ml: -1, mt: 0.5 }}>
                {showAll[kind] ? 'Show fewer' : `Show all ${group.length} ${label.toLowerCase()}`}
              </TextButton>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

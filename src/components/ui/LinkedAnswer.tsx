'use client';

import React, { useMemo } from 'react';
import { Box } from '@mui/joy';
import ReactMarkdown from 'react-markdown';
import { linearTokens as t } from '../../theme/linearTheme';
import { PersonName, usePeople } from './People';

/**
 * A linked phrase, as in the briefing: no underline, a shade brighter than
 * the text around it. On hover it lights up like a highlighter and the rest
 * of the text steps back (see `linkedTextSx`).
 */
export const sourceSx = {
  color: '#cfcfcf',
  borderRadius: '4px',
  mx: '-0.12em',
  px: '0.12em',
  boxDecorationBreak: 'clone',
  WebkitBoxDecorationBreak: 'clone',
  outline: 'none',
  transition: 'color 180ms ease, background-color 180ms ease',
  '&:hover, &:focus-visible': { color: t.colors.textPrimary, backgroundColor: 'rgba(255, 255, 255, 0.07)' },
  '&:focus-visible': { boxShadow: `0 0 0 2px ${t.colors.focusRing}` },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
};

/** Put on the text around links: pointing at one quiets the rest. */
export const linkedTextSx = {
  transition: 'color 180ms ease',
  '& strong, & em': { transition: 'color 180ms ease' },
  '&:has(.bsrc:hover, .bsrc:focus-visible)': {
    color: t.colors.textTertiary,
    '& strong:not(:has(.bsrc:hover, .bsrc:focus-visible)), & em:not(:has(.bsrc:hover, .bsrc:focus-visible))': { color: t.colors.textTertiary },
  },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none', '& strong, & em': { transition: 'none' } },
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TASK_KEY = /^[A-Z][A-Z0-9]{1,9}-\d+$/;

type Ctx = {
  re: RegExp | null;
  people: Map<string, string>;
  tasks: Map<string, any>;
  onOpenIssue?: (issueId: string) => void;
  seen: Set<string>;
};

function TaskLink({ issue, label, onOpen }: { issue: any; label: string; onOpen: (id: string) => void }) {
  return (
    <Box
      component="span"
      className="bsrc"
      role="button"
      tabIndex={0}
      title={issue.title || undefined}
      aria-label={`${label}${issue.title ? `: ${issue.title}` : ''}, open task`}
      onClick={() => onOpen(issue.id)}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(issue.id);
        }
      }}
      sx={{ ...sourceSx, cursor: 'pointer' }}
    >
      {label}
    </Box>
  );
}

/** Splits text into plain runs, people (hover for their card) and tasks (click to open). First mention only. */
function linkify(text: string, ctx: Ctx): React.ReactNode {
  if (!ctx.re || !text) return text;
  const out: React.ReactNode[] = [];
  let last = 0;
  ctx.re.lastIndex = 0;
  for (let m = ctx.re.exec(text); m; m = ctx.re.exec(text)) {
    const word = m[0];
    const uid = ctx.people.get(word);
    const issue = ctx.tasks.get(word);
    const key = uid ? `p:${uid}` : issue ? `t:${issue.id}` : '';
    if (!key || ctx.seen.has(key) || (issue && !ctx.onOpenIssue)) continue;
    ctx.seen.add(key);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      uid ? (
        <PersonName key={`${key}-${m.index}`} uid={uid} className="bsrc" sx={{ ...sourceSx, cursor: 'default' }}>
          {word}
        </PersonName>
      ) : (
        <TaskLink key={`${key}-${m.index}`} issue={issue} label={word} onOpen={ctx.onOpenIssue!} />
      )
    );
    last = m.index + word.length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function walk(children: React.ReactNode, ctx: Ctx): React.ReactNode {
  return React.Children.map(children, (child) => (typeof child === 'string' ? linkify(child, ctx) : child));
}

/**
 * A GodsEye answer (markdown) with the people and tasks it names linked, the
 * same way as in the briefing: hover a name for who they are and their job
 * title; click a task key (ERR-103) to open it. Only real people and tasks
 * the reader can see are linked; a name shared by two people is left alone.
 */
export default function LinkedAnswer({
  text,
  issues = [],
  onOpenIssue,
}: {
  text: string;
  /** Tasks the reader can see, for linking keys like ERR-103. */
  issues?: any[];
  onOpenIssue?: (issueId: string) => void;
}) {
  const directory = usePeople();

  const base = useMemo(() => {
    // Full names, and first names nobody else shares.
    const people = new Map<string, string>();
    const dupes = new Set<string>();
    const firsts = new Map<string, Set<string>>();
    for (const [uid, p] of directory) {
      const name = String(p?.name || '').trim();
      if (!name || name.length < 3) continue;
      if (people.has(name) && people.get(name) !== uid) dupes.add(name);
      else people.set(name, uid);
      const first = name.split(/\s+/)[0];
      if (first && first !== name && first.length >= 3) firsts.set(first, new Set([...(firsts.get(first) || []), uid]));
    }
    dupes.forEach((n) => people.delete(n));
    for (const [first, uids] of firsts) if (uids.size === 1 && !people.has(first) && !dupes.has(first)) people.set(first, [...uids][0]);

    const tasks = new Map<string, any>();
    for (const i of issues) if (i?.issue_key && TASK_KEY.test(i.issue_key)) tasks.set(i.issue_key, i);

    const words = [...people.keys(), ...tasks.keys()].sort((a, b) => b.length - a.length).map(escapeRe);
    const re = words.length ? new RegExp(`(?<![\\p{L}\\p{N}-])(?:${words.join('|')})(?![\\p{L}\\p{N}-])`, 'gu') : null;
    return { re, people, tasks };
  }, [directory, issues]);

  // A fresh "seen" for each render, so each person or task is linked once per answer.
  const ctx: Ctx = { ...base, onOpenIssue, seen: new Set() };
  const wrap =
    (Tag: any) =>
    // eslint-disable-next-line react/display-name
    ({ node: _node, children, ...props }: any) => <Tag {...props}>{walk(children, ctx)}</Tag>;
  const components = {
    p: wrap('p'),
    li: wrap('li'),
    strong: wrap('strong'),
    em: wrap('em'),
    h1: wrap('h1'),
    h2: wrap('h2'),
    h3: wrap('h3'),
    h4: wrap('h4'),
    td: wrap('td'),
  };

  return (
    <ReactMarkdown disallowedElements={['img']} unwrapDisallowed components={components}>
      {text}
    </ReactMarkdown>
  );
}

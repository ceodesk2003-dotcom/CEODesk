'use client';

/**
 * The workspace search, shared by ⌘K and Home: names as you type (typos
 * forgiven), then words inside tasks, comments, messages, reports and docs
 * from the server, plus matches close in meaning. Filter words ("blocked",
 * "my", a team's name, "last week") narrow it. Only what you can open is found.
 *
 * It returns grouped rows; each caller draws them its own way.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import type { ShortcutId } from '../keyboardShortcuts';
import { bestScore } from './match';

/** A page by its name, typos allowed; by its other words only when they really match ("priya" is not "private"). */
function placeScore(label: string, words: string[] | undefined, query: string): number {
  const byWords = bestScore(words || [], query);
  return Math.max(bestScore([label], query), byWords >= 70 ? byWords : 0);
}
import { parseSearch, type ParsedSearch, type SearchKind } from './filters';
import { driveUrlFor, useLinkedDocs } from '../linkedDocs';
import { searchWorkspace, searchWorkspaceMeaning, recordSearchMiss, type SearchRow } from '../supabaseService';

/** Where a search result leads. The app shell opens it. */
export type SearchTarget =
  | { type: 'team'; teamId: string; tab: 'tasks' | 'channel' | 'docs' | 'reports' | 'people' }
  | { type: 'project'; projectId: string; tab: 'tasks' | 'channel' | 'docs' | 'reports' | 'people' }
  | { type: 'issue'; issueId: string }
  | { type: 'message'; teamId: string | null; projectId: string | null; snippet: string }
  | { type: 'report'; id: string; date: string | null; userId: string | null; departmentId: string | null }
  | { type: 'doc'; id: string; name: string }
  | { type: 'person'; uid: string }
  /** send: ask it on the GodsEye page at once (from Home), not just fill the box. */
  | { type: 'ask'; question: string; send?: boolean };

/** What search can look through without asking the server: already on screen elsewhere. */
export type SearchData = {
  workspaceId?: string | null;
  uid?: string | null;
  issues: any[];
  people: any[];
  teams: any[];
  projects: any[];
  /**
   * Every person and team in the workspace, only to name the author or team of a
   * record you may read (a report by someone outside your own team). Never searched.
   */
  allPeople?: any[];
  allTeams?: any[];
};

/** What kind of thing a row is, shown as a small mark before the name. */
export type SearchRowIcon =
  | 'page'
  | 'newTask'
  | 'invite'
  | 'switch'
  | 'shortcuts'
  | 'ask'
  | 'task'
  | 'taskDone'
  | 'error'
  | 'person'
  | 'project'
  | 'team'
  | 'message'
  | 'report'
  | 'doc'
  | 'comment';

export type SearchResultRow = {
  key: string;
  label: string;
  /** Where it is, whose, when. */
  meta?: string;
  /** The matching passage, matched words marked. */
  snippet?: string | null;
  shortcut?: ShortcutId;
  icon: SearchRowIcon;
  run: () => void;
};
/** id says what the group holds: 'places' (strong page and action matches), 'more' (weaker ones), 'ask', or a record kind. */
export type SearchGroup = { title: string; rows: SearchResultRow[]; id?: string };

/** A page or action the caller offers (⌘K lists its own). */
export type SearchCommand = {
  id: string;
  label: string;
  words?: string[];
  shortcut?: ShortcutId;
  icon: SearchRowIcon;
  run: () => void;
};

const MARK_ON = '';
const MARK_OFF = '';
const STATUS_LABEL: Record<string, string> = {
  backlog: 'Backlog',
  todo: 'Pending',
  in_progress: 'In progress',
  blocked: 'Blocked',
  in_review: 'In review',
  done: 'Finished',
  canceled: 'Canceled',
};
const MOOD_LABEL: Record<string, string> = { on_track: 'On track', at_risk: 'At risk', blocked: 'Blocked' };
const dayText = (iso?: string | null) =>
  iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString([], { day: 'numeric', month: 'short' }) : '';
const isQuestion = (q: string) =>
  /\?\s*$/.test(q) || /^(who|what|why|how|when|where|which|is|are|did|does|do|can|should)\b/i.test(q.trim());

// Doc text read from HTML can keep its escapes ("&nbsp;"): show them as the characters.
const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: '’', '#39': '’' };
const plainText = (s: string) => s.replace(/&(nbsp|amp|lt|gt|quot|apos|#39);/g, (_, name: string) => ENTITIES[name]).replace(/\s+/g, ' ');

/** The passage with its matched words brighter. */
export function Snippet({ text }: { text: string }) {
  const parts = plainText(text).split(new RegExp(`(${MARK_ON}[^${MARK_OFF}]*${MARK_OFF})`));
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith(MARK_ON) ? (
          <Box key={i} component="mark" sx={{ bgcolor: 'transparent', color: t.colors.textPrimary }}>
            {part.slice(1, -1)}
          </Box>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

const NO_COMMANDS: SearchCommand[] = [];
const NO_HIDDEN: string[] = [];

export function useWorkspaceSearch({
  query: rawQuery,
  enabled,
  data,
  hidden = NO_HIDDEN,
  commands = NO_COMMANDS,
  canGodsEye = false,
  kinds,
  onOpen,
  onDone,
}: {
  query: string;
  /** Off: nothing is fetched (⌘K closed). */
  enabled: boolean;
  data: SearchData;
  /** Places that aren't open yet: not found. */
  hidden?: string[];
  commands?: SearchCommand[];
  /** Offer "Ask GodsEye about …" as the last row. */
  canGodsEye?: boolean;
  /** Only these kinds of things (Home: "docs about pricing" looks in docs only). */
  kinds?: SearchKind[];
  onOpen?: (target: SearchTarget) => void;
  /** Called before a row leads somewhere (⌘K closes). */
  onDone?: () => void;
}) {
  const query = rawQuery.trim();
  const teamName = (id?: string | null) => (id ? (data.allTeams || data.teams).find((d) => d.id === id)?.name : undefined);
  const projectName = (id?: string | null) => (id ? data.projects.find((p) => p.id === id)?.name : undefined);
  const personName = (uid?: string | null) => {
    const p = uid ? (data.allPeople || data.people).find((m) => m.uid === uid) : null;
    return p ? p.name || p.email : undefined;
  };
  const where = (teamId?: string | null, projectId?: string | null) => projectName(projectId) || teamName(teamId);

  // Doc rows open in Drive; the list of docs (and their addresses) loads once per session.
  const linkedDocs = useLinkedDocs(enabled ? data.workspaceId : null);
  const openTarget = (target: SearchTarget) => () => {
    onDone?.();
    onOpen?.(target);
  };

  const parsed: ParsedSearch = useMemo(() => {
    const p = parseSearch(query, {
      uid: data.uid,
      teams: data.teams.map((d) => ({ id: d.id, name: d.name })),
      projects: data.projects.map((p) => ({ id: p.id, name: p.name })),
      people: data.people.filter((m) => m.name).map((m) => ({ id: m.uid, name: m.name })),
    });
    return kinds && kinds.length ? { ...p, filters: { ...p.filters, kinds } } : p;
  }, [query, data.uid, data.teams, data.projects, data.people, kinds]);

  // ---- Words inside things, from the server ---------------------------------
  const [server, setServer] = useState<{ key: string; rows: SearchRow[]; failed?: boolean } | null>(null);
  const serverKey = JSON.stringify([parsed.text, parsed.filters]);
  const wantsServer = enabled && Boolean(data.workspaceId) && (parsed.text.length >= 2 || Object.keys(parsed.filters).length > 0);
  useEffect(() => {
    if (!wantsServer || !data.workspaceId) return;
    let live = true;
    // Wait for a pause in typing, so each word doesn't send a request.
    const timer = setTimeout(() => {
      searchWorkspace(data.workspaceId as string, parsed.text, parsed.filters)
        .then((rows) => live && setServer({ key: serverKey, rows }))
        .catch(() => live && setServer({ key: serverKey, rows: [], failed: true }));
    }, 200);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // serverKey stands for parsed.text and parsed.filters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsServer, serverKey, data.workspaceId]);
  const wordRows = wantsServer && server?.key === serverKey ? server.rows : [];

  // ---- Close in meaning ("payment problem" finds "checkout failing") ---------
  // Not for exact searches (quotes, -word, or), and only once a word or two is typed.
  const [meaning, setMeaning] = useState<{ key: string; rows: SearchRow[] } | null>(null);
  // Meaning needs a phrase: one word alone ("shortcuts") pulls in unrelated rows.
  // A task key ("CEO-114") is an exact name, not a phrase: meaning would pull in look-alikes.
  // A half-typed last word ("night c") is not meaning yet: wait for 3 letters (run 45 sent six wasted searches).
  const meaningWords = parsed.text.trim().split(/\s+/);
  const wantsMeaning =
    wantsServer &&
    meaningWords.length >= 2 &&
    meaningWords[meaningWords.length - 1].length >= 3 &&
    !/"|(^|\s)-\S|\sor\s/i.test(query) &&
    !/^\s*[a-z]{2,6}-?\d+\s*$/i.test(query);
  useEffect(() => {
    if (!wantsMeaning || !data.workspaceId) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchWorkspaceMeaning(data.workspaceId as string, parsed.text, parsed.filters, controller.signal)
        .then((rows) => setMeaning({ key: serverKey, rows }))
        .catch(() => {
          if (!controller.signal.aborted) setMeaning({ key: serverKey, rows: [] });
        });
    }, 350);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
    // serverKey stands for parsed.text and parsed.filters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsMeaning, serverKey, data.workspaceId]);
  const meaningRows = wantsMeaning && meaning?.key === serverKey ? meaning.rows : [];

  // Word matches and meaning matches become one list per kind (reciprocal rank
  // fusion): high in either list ranks high, high in both ranks highest. The
  // word match keeps its marked passage.
  const serverRows = useMemo(() => {
    if (!meaningRows.length) return wordRows;
    const fused = new Map<string, { row: SearchRow; score: number }>();
    const addList = (list: SearchRow[]) => {
      const rankInKind = new Map<string, number>();
      list.forEach((row) => {
        const rank = (rankInKind.get(row.kind) || 0) + 1;
        rankInKind.set(row.kind, rank);
        const key = `${row.kind}:${row.id}`;
        const prev = fused.get(key);
        fused.set(key, { row: prev?.row || row, score: (prev?.score || 0) + 10 / (60 + rank) });
      });
    };
    addList(wordRows);
    addList(meaningRows);
    return Array.from(fused.values())
      .sort((a, b) => b.score - a.score)
      .map(({ row, score }) => ({ ...row, score }));
  }, [wordRows, meaningRows]);
  const searching = (wantsServer && server?.key !== serverKey) || (wantsMeaning && meaning?.key !== serverKey);
  const failed = Boolean(wantsServer && server?.key === serverKey && server.failed);

  const groups: SearchGroup[] = useMemo(() => {
    if (!query) return commands.length ? [{ title: '', rows: commands.map((c) => ({ key: c.id, label: c.label, shortcut: c.shortcut, icon: c.icon, run: c.run })) }] : [];
    const only = kinds && kinds.length ? new Set<string>(kinds) : null;
    const wants = (kind: string) => !only || only.has(kind);
    const out: SearchGroup[] = [];
    const add = (title: string, rows: SearchResultRow[], id?: string) => rows.length && out.push({ title, rows, id });
    const lockedTeam = hidden.includes('teamview');
    const lockedProject = hidden.includes('projectview');

    // Pages and actions, including each team's and project's own parts.
    const tabs = [
      ['tasks', 'Tasks'],
      ['channel', 'Channel'],
      ['docs', 'Docs'],
      ['reports', 'Reports'],
      ['people', 'People'],
    ] as const;
    const places: { key: string; label: string; shortcut?: ShortcutId; icon: SearchRowIcon; run: () => void; score: number }[] = [];
    if (!only) {
      commands.forEach((c) => places.push({ key: c.id, label: c.label, shortcut: c.shortcut, icon: c.icon, run: c.run, score: placeScore(c.label, c.words, query) }));
      if (!lockedTeam) {
        data.teams.forEach((d) =>
          tabs.forEach(([tab, word]) => {
            const label = `${d.name} ${word.toLowerCase()}`;
            places.push({ key: `team-${d.id}-${tab}`, label, icon: 'page', run: openTarget({ type: 'team', teamId: d.id, tab }), score: bestScore([label], query) });
          })
        );
      }
      if (!lockedProject) {
        data.projects.forEach((p) =>
          tabs.forEach(([tab, word]) => {
            const label = `${p.name} ${word.toLowerCase()}`;
            places.push({ key: `project-${p.id}-${tab}`, label, icon: 'page', run: openTarget({ type: 'project', projectId: p.id, tab }), score: bestScore([label], query) });
          })
        );
      }
    }
    // A team's or project's tab only when its word was typed ("engineering channel");
    // the team or project itself is listed below.
    const pageRows = places
      .filter((p) => p.score >= 50 && (!p.key.includes('-') || p.score >= 70))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    // Tasks: by name here, by the words inside them from the server.
    const taskMap = new Map<string, { issue: any; score: number; snippet?: string | null }>();
    if (wants('task')) {
      data.issues.forEach((i) => {
        const score = bestScore([i.title, i.issue_key], query);
        if (score >= 50) taskMap.set(i.id, { issue: i, score: score / 100 });
      });
    }
    serverRows
      .filter((r) => r.kind === 'task')
      .forEach((r) => {
        const known = taskMap.get(r.id);
        const issue = known?.issue || data.issues.find((i) => i.id === r.id) || { id: r.id, title: r.title, status: r.status, department_id: r.department_id, project_id: r.project_id };
        // Only show the passage when it says more than the title.
        const snippet = r.snippet && r.snippet.replace(/[]/g, '').trim() !== (r.title || '').trim() ? r.snippet : null;
        taskMap.set(r.id, { issue, score: (known?.score || 0) + 0.5 + r.score, snippet });
      });
    const taskRows = Array.from(taskMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(({ issue: i, snippet }) => ({
        key: `task-${i.id}`,
        label: i.title || 'Untitled task',
        meta: [i.issue_key, STATUS_LABEL[i.status] || '', where(i.department_id || i.departmentId, i.project_id || i.projectId), personName(i.assignee_id)]
          .filter(Boolean)
          .join(', '),
        snippet,
        icon: (i.issue_type === 'bug' ? 'error' : i.status === 'done' ? 'taskDone' : 'task') as SearchRowIcon,
        run: openTarget({ type: 'issue', issueId: i.id }),
      }));

    const peopleRows = only
      ? []
      : data.people
          .map((m) => ({ m, score: bestScore([m.name, m.email?.split('@')[0], m.jobTitle || m.UsersTitle || m.job_title], query) }))
          .filter((x) => x.score >= 50)
          .sort((a, b) => b.score - a.score)
          .slice(0, 4)
          .map(({ m }) => ({
            key: `person-${m.uid}`,
            label: m.name || m.email,
            meta: [m.jobTitle || m.UsersTitle || m.job_title, (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).map((id: string) => teamName(id)).filter(Boolean).join(', ')]
              .filter(Boolean)
              .join(', '),
            icon: 'person' as const,
            run: openTarget({ type: 'person', uid: m.uid }),
          }));

    const projectRows =
      lockedProject || only
        ? []
        : data.projects
            .map((p) => ({ p, score: bestScore([p.name], query) }))
            .filter((x) => x.score >= 50)
            .sort((a, b) => b.score - a.score)
            .slice(0, 4)
            .map(({ p }) => ({
              key: `project-${p.id}`,
              label: p.name,
              meta: [teamName(p.department_id), p.status === 'completed' ? 'Finished' : ''].filter(Boolean).join(', '),
              icon: 'project' as const,
              run: openTarget({ type: 'project', projectId: p.id, tab: 'tasks' }),
            }));

    const teamRows =
      lockedTeam || only
        ? []
        : data.teams
            .map((d) => ({ d, score: bestScore([d.name], query) }))
            .filter((x) => x.score >= 50)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map(({ d }) => {
              const n = data.people.filter((m) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(d.id)).length;
              return { key: `team-${d.id}`, label: d.name, meta: `${n} ${n === 1 ? 'person' : 'people'}`, icon: 'team' as const, run: openTarget({ type: 'team', teamId: d.id, tab: 'tasks' }) };
            });

    const byKind = (kind: SearchRow['kind']) => (wants(kind) ? serverRows.filter((r) => r.kind === kind).slice(0, 5) : []);
    const messageRows = byKind('message').map((r) => ({
      key: `message-${r.id}`,
      label: r.title || 'Message',
      meta: [where(r.department_id, r.project_id) || 'Company', dayText(r.ref_at)].filter(Boolean).join(', '),
      snippet: r.snippet,
      icon: 'message' as const,
      run: openTarget({
        type: 'message',
        teamId: r.department_id,
        projectId: r.project_id,
        snippet: (r.snippet || '').replace(/[]/g, ''),
      }),
    }));
    const reportRows = byKind('report').map((r) => ({
      key: `report-${r.id}`,
      label: `${personName(r.user_id) || 'Someone'}’s report`,
      meta: [dayText(r.ref_at), r.status ? MOOD_LABEL[r.status] : '', teamName(r.department_id)].filter(Boolean).join(', '),
      snippet: r.snippet,
      icon: 'report' as const,
      run: openTarget({ type: 'report', id: r.id, date: r.ref_at ? r.ref_at.slice(0, 10) : null, userId: r.user_id, departmentId: r.department_id }),
    }));
    const seenDocs = new Set<string>();
    const docRows = byKind('doc')
      .filter((r) => {
        const name = (r.title || '').toLowerCase();
        if (seenDocs.has(name)) return false;
        seenDocs.add(name);
        return true;
      })
      .map((r) => ({
        key: `doc-${r.id}`,
        label: r.title || 'Document',
        meta: where(r.department_id, r.project_id) || 'Company',
        snippet: r.snippet && r.snippet.replace(/[]/g, '') !== r.title ? r.snippet : null,
        icon: 'doc' as const,
        run: (() => {
          // Like the Docs tab: the file opens in Drive. Without its address, Docs points it out.
          const url = driveUrlFor(data.workspaceId, { id: r.id, name: r.title || '' });
          if (!url) return openTarget({ type: 'doc', id: r.id, name: r.title || '' });
          return () => {
            onDone?.();
            window.open(url, '_blank', 'noopener,noreferrer');
          };
        })(),
      }));
    const commentRows = byKind('comment').map((r) => ({
      key: `comment-${r.id}`,
      label: `Comment on ${r.title || 'a task'}`,
      meta: [personName(r.user_id), dayText(r.ref_at)].filter(Boolean).join(', '),
      snippet: r.snippet,
      icon: 'comment' as const,
      run: openTarget({ type: 'issue', issueId: r.issue_id as string }),
    }));

    const strongPages = pageRows.filter((p) => p.score >= 80);
    add('Go to', strongPages, 'places');
    add('Tasks', taskRows, 'task');
    add('People', peopleRows, 'person');
    add('Projects', projectRows, 'project');
    add('Teams', teamRows, 'team');
    add('Messages', messageRows, 'message');
    add('Reports', reportRows, 'report');
    add('Docs', docRows, 'doc');
    add('Comments', commentRows, 'comment');
    add(strongPages.length ? 'More places' : 'Go to', pageRows.filter((p) => p.score < 80), 'more');
    if (canGodsEye && onOpen && query.length >= 3) {
      add('', [
        {
          key: 'ask',
          label: isQuestion(query) ? `Ask GodsEye: ${query}` : `Ask GodsEye about “${query}”`,
          icon: 'ask',
          run: openTarget({ type: 'ask', question: query }),
        },
      ], 'ask');
    }
    return out;
    // openTarget, where, teamName, projectName and personName read from props in this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, commands, data, serverRows, hidden, canGodsEye, onOpen, linkedDocs, kinds]);

  const rows = useMemo(() => groups.flatMap((g) => g.rows), [groups]);
  const resultCount = rows.filter((r) => r.key !== 'ask').length;

  // A search that found nothing: keep its words (not who searched), once,
  // after typing stops, so admins can see what information is missing.
  const recorded = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!enabled || !data.workspaceId || query.length < 3 || searching || resultCount > 0) return;
    const key = query.toLowerCase();
    if (recorded.current.has(key)) return;
    const timer = setTimeout(() => {
      recorded.current.add(key);
      recordSearchMiss(data.workspaceId as string, query).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [enabled, data.workspaceId, query, searching, resultCount]);

  return { parsed, groups, rows, resultCount, searching, failed };
}

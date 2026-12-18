'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Modal, ModalDialog, Input, Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { isEditableTarget, isModPressed, isOverlayOpen, type ShortcutId } from '../../lib/keyboardShortcuts';
import Kbd from '../ui/Kbd';
import WebAssetOutlined from '@mui/icons-material/WebAssetOutlined';
import AddRounded from '@mui/icons-material/AddRounded';
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined';
import SwapHorizRounded from '@mui/icons-material/SwapHorizRounded';
import KeyboardOutlined from '@mui/icons-material/KeyboardOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded';
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded';
import BugReportOutlined from '@mui/icons-material/BugReportOutlined';
import PersonOutlineRounded from '@mui/icons-material/PersonOutlineRounded';
import ViewKanbanOutlined from '@mui/icons-material/ViewKanbanOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import ModeCommentOutlined from '@mui/icons-material/ModeCommentOutlined';
import { bestScore } from '../../lib/search/match';
import { parseSearch } from '../../lib/search/filters';
import { driveUrlFor, useLinkedDocs } from '../../lib/linkedDocs';
import { SEARCH_EXAMPLES } from '../../lib/search/examples';
import { useTypedExamples } from '../../lib/search/useTypedExamples';
import { searchWorkspace, searchWorkspaceMeaning, recordSearchMiss, type SearchRow } from '../../lib/supabaseService';

/** Where a search result leads. The app shell opens it. */
export type SearchTarget =
  | { type: 'team'; teamId: string; tab: 'tasks' | 'channel' | 'docs' | 'reports' | 'people' }
  | { type: 'project'; projectId: string; tab: 'tasks' | 'channel' | 'docs' | 'reports' | 'people' }
  | { type: 'issue'; issueId: string }
  | { type: 'message'; teamId: string | null; projectId: string | null; snippet: string }
  | { type: 'report'; id: string; date: string | null; userId: string | null; departmentId: string | null }
  | { type: 'doc'; id: string; name: string }
  | { type: 'person'; uid: string }
  | { type: 'ask'; question: string };

/** What search can look through without asking the server: already on screen elsewhere. */
export type SearchData = {
  workspaceId?: string | null;
  uid?: string | null;
  issues: any[];
  people: any[];
  teams: any[];
  projects: any[];
};

type Command = {
  id: string;
  label: string;
  /** Other words people use for it ("files" for Docs). */
  words?: string[];
  shortcut?: ShortcutId;
  run: () => void;
  show?: boolean;
};

type Row = {
  key: string;
  label: string;
  /** Where it is, whose, when. */
  meta?: string;
  /** The matching passage, matched words marked. */
  snippet?: string | null;
  shortcut?: ShortcutId;
  /** What kind of thing it is, shown as a small mark before the name. */
  icon: RowIcon;
  run: () => void;
};
type Group = { title: string; rows: Row[] };

// One mark per kind, so a page, a doc and a person never look alike.
const ICONS = {
  page: WebAssetOutlined,
  newTask: AddRounded,
  invite: PersonAddAltOutlined,
  switch: SwapHorizRounded,
  shortcuts: KeyboardOutlined,
  ask: AutoAwesomeOutlined,
  task: RadioButtonUncheckedRounded,
  taskDone: CheckCircleOutlineRounded,
  error: BugReportOutlined,
  person: PersonOutlineRounded,
  project: ViewKanbanOutlined,
  team: GroupsOutlined,
  message: ChatBubbleOutlineRounded,
  report: AssignmentOutlined,
  doc: DescriptionOutlined,
  comment: ModeCommentOutlined,
} as const;
type RowIcon = keyof typeof ICONS;
// Actions have their own mark; every other command opens a page.
const COMMAND_ICON: Record<string, RowIcon> = {
  create_issue: 'newTask',
  invite: 'invite',
  switch: 'switch',
  shortcuts: 'shortcuts',
  godseye: 'ask',
};

const MARK_ON = '\uE000';
const MARK_OFF = '\uE001';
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
const NO_SEARCH_DATA: SearchData = { issues: [], people: [], teams: [], projects: [] };
const dayText = (iso?: string | null) =>
  iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString([], { day: 'numeric', month: 'short' }) : '';
const isQuestion = (q: string) =>
  /\?\s*$/.test(q) || /^(who|what|why|how|when|where|which|is|are|did|does|do|can|should)\b/i.test(q.trim());

// Doc text read from HTML can keep its escapes ("&nbsp;"): show them as the characters.
const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: '’', '#39': '’' };
const plainText = (s: string) =>
  s.replace(/&(nbsp|amp|lt|gt|quot|apos|#39);/g, (_, name: string) => ENTITIES[name]).replace(/\s+/g, ' ');

/** The passage with its matched words brighter. */
function Snippet({ text }: { text: string }) {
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

/**
 * ⌘K: search. Finds pages and actions, people, teams, projects and tasks by
 * name as you type (typos forgiven), then words inside tasks, comments,
 * messages, reports and docs from the server. Filter words ("blocked", "my",
 * a team's name, "last week") narrow it. Only what you can open is found.
 *
 * Global keys handled here:
 *   ⌘K / Shift+Space  open or close this palette
 *   C                 new task          ⌘E  report an error
 *   /                 Ask GodsEye
 *   ?                 Keyboard shortcuts
 *   ⌘O Home · ⌘U Notifications · ⌘I Tasks · ⌘G Teams
 *   ⌘P Projects · ⌘J Reports · ⌘D Docs
 *   (Ctrl instead of ⌘ on Windows and Linux.)
 */
const NO_HIDDEN: string[] = [];

export default function CommandPalette({
  open,
  onClose,
  onSelectView,
  onTriggerCreateIssue,
  onOpenInvite,
  onAskGodsEye,
  onSwitchWorkspace,
  onOpenShortcuts,
  hidden = NO_HIDDEN,
  data = NO_SEARCH_DATA,
  onOpen,
}: {
  open: boolean;
  onClose: (shouldOpen?: boolean) => void;
  onSelectView: (view: any) => void;
  onTriggerCreateIssue?: () => void;
  onOpenInvite?: () => void;
  onAskGodsEye?: () => void;
  onSwitchWorkspace?: () => void;
  onOpenShortcuts?: () => void;
  /** Places that aren't open yet (a new workspace's first steps): not listed, and their keys do nothing. */
  hidden?: string[];
  data?: SearchData;
  onOpen?: (target: SearchTarget) => void;
}) {
  const { capabilities } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const canCreate = Boolean(capabilities?.canCreateIssue) && !hidden.includes('issues');
  // Everyone has Projects in the sidebar; the page itself decides who may create or edit.
  const seesProjects = !hidden.includes('projects');
  const canGodsEye = Boolean(capabilities?.canUseGodsEye) && !hidden.includes('godseye');

  useEffect(() => {
    const go = (view: string) => {
      if (hidden.includes(view)) return;
      onClose(false);
      onSelectView(view);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const editable = isEditableTarget(e.target);

      // Open / close the palette
      if (isModPressed(e) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onClose(!open);
        return;
      }

      if (e.key === 'Escape' && open) {
        e.preventDefault();
        onClose(false);
        return;
      }

      if (open) return;

      if (isModPressed(e)) {
        const key = e.key.toLowerCase();
        // ⌘/ only opens the shortcut list over the page, so it's safe anywhere.
        if ((key === '/' || e.code === 'Slash') && onOpenShortcuts) {
          e.preventDefault();
          onOpenShortcuts();
          return;
        }
        // Everything else switches pages or opens a window. While someone is
        // typing, or a dialog or panel is open, leave the keys alone: ⌘B/I/U
        // stay bold/italic/underline and no draft is thrown away.
        if (editable || isOverlayOpen()) return;
        const key0 = e.key.toLowerCase();
        // A place that isn't open yet: the key does nothing (not the browser's
        // own action either, such as ⌘P print or ⌘J downloads).
        const lockedFor: Record<string, string> = { g: 'teams', j: 'eod', e: 'godseye', i: 'issues', a: 'issues', p: 'projects', u: 'notifications' };
        if (lockedFor[key0] && hidden.includes(lockedFor[key0])) {
          e.preventDefault();
          return;
        }
        if (key === 'e' && canGodsEye && onAskGodsEye) {
          e.preventDefault();
          onAskGodsEye();
        } else if (key === 'a' && canCreate && onTriggerCreateIssue) {
          // Outside text boxes only (checked above): in a box, ⌘A still selects all.
          e.preventDefault();
          onTriggerCreateIssue();
        } else if (key === 'o') {
          e.preventDefault();
          go('home');
        } else if (key === 'g') {
          e.preventDefault();
          go('teams');
        } else if (key === 'j') {
          e.preventDefault();
          go('eod');
        } else if (key === 'i') {
          e.preventDefault();
          go('issues');
        } else if (key === 'p' && seesProjects) {
          e.preventDefault();
          go('projects');
        } else if (key === 'd') {
          e.preventDefault();
          go('documents');
        } else if (key === 'u') {
          e.preventDefault();
          go('notifications');
        }
        return;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, onSelectView, onTriggerCreateIssue, onAskGodsEye, onOpenShortcuts, canCreate, seesProjects, canGodsEye, hidden]);

  const close = () => onClose(false);
  // Doc rows open in Drive; the list of docs (and their addresses) loads once per session.
  const linkedDocs = useLinkedDocs(open ? data.workspaceId : null);
  const openTarget = (target: SearchTarget) => () => {
    close();
    onOpen?.(target);
  };

  useEffect(() => {
    if (!open) setSearch('');
  }, [open]);

  const commands: Command[] = useMemo(() => {
    const view = (view: string) => () => {
      onClose(false);
      onSelectView(view);
    };
    const action = (fn?: () => void) => () => {
      onClose(false);
      fn?.();
    };
    const list: Command[] = [
      { id: 'home', label: 'Home', words: ['start', 'briefing', 'today', 'overview', 'dashboard'], shortcut: 'home', run: view('home') },
      { id: 'create_issue', label: 'New task', words: ['create task', 'add task', 'new issue', 'assign work'], shortcut: 'newTask', run: action(onTriggerCreateIssue), show: canCreate },
      { id: 'notifications', label: 'Notifications', words: ['alerts', 'inbox', 'mentions'], shortcut: 'notifications', run: view('notifications') },
      { id: 'issues', label: 'Tasks', words: ['issues', 'todo', 'work', 'my tasks', 'assigned'], shortcut: 'tasks', run: view('issues') },
      { id: 'bugs', label: 'Errors', words: ['bugs', 'crash', 'problems'], run: view('bugs') },
      { id: 'eod', label: 'My report', words: ['daily report', 'end of day', 'eod', 'daily update', 'standup', 'write report'], shortcut: 'reports', run: view('eod') },
      { id: 'company', label: 'Company channel', words: ['company', 'chat', 'everyone', 'announcements', 'general', 'messages'], run: view('company') },
      { id: 'teams', label: 'Teams', words: ['departments', 'groups'], shortcut: 'teams', run: view('teams') },
      { id: 'projects', label: 'Projects', words: ['all projects', 'new project', 'finished projects'], shortcut: 'projects', run: view('projects'), show: seesProjects },
      { id: 'documents', label: 'Docs', words: ['documents', 'files', 'drive', 'google drive', 'folders', 'upload'], shortcut: 'docs', run: view('documents') },
      { id: 'godseye', label: 'Ask GodsEye', words: ['ai', 'assistant', 'ask', 'question'], shortcut: 'godseye', run: action(onAskGodsEye), show: canGodsEye && Boolean(onAskGodsEye) },
      {
        id: 'team',
        label: capabilities?.isTopLevel ? 'People and workspace' : 'People',
        words: ['members', 'roles', 'admins', 'workspace settings', 'settings', 'delete workspace', 'remove member', 'searches that found nothing', 'missed searches'],
        run: view('team'),
        show: Boolean(capabilities?.canManageWorkspace),
      },
      { id: 'invite', label: 'Invite people', words: ['add people', 'add member', 'teammate', 'invite'], run: action(onOpenInvite), show: Boolean(capabilities?.canManageWorkspace || capabilities?.isLead) },
      { id: 'switch', label: 'Switch workspace', words: ['change workspace', 'other workspace', 'company'], run: action(onSwitchWorkspace), show: Boolean(onSwitchWorkspace) },
      { id: 'shortcuts', label: 'Keyboard shortcuts', words: ['keys', 'hotkeys', 'help'], shortcut: 'shortcuts', run: action(onOpenShortcuts), show: Boolean(onOpenShortcuts) },
    ];
    return list.filter((c) => c.show !== false && !hidden.includes(c.id));
  }, [hidden, onClose, onSelectView, onTriggerCreateIssue, onAskGodsEye, onOpenInvite, onSwitchWorkspace, canCreate, seesProjects, canGodsEye, capabilities?.canManageWorkspace, capabilities?.isTopLevel, capabilities?.isLead, onOpenShortcuts]);

  // ---- Names, as you type --------------------------------------------------
  const query = search.trim();
  const teamName = (id?: string | null) => (id ? data.teams.find((d) => d.id === id)?.name : undefined);
  const projectName = (id?: string | null) => (id ? data.projects.find((p) => p.id === id)?.name : undefined);
  const personName = (uid?: string | null) => {
    const p = uid ? data.people.find((m) => m.uid === uid) : null;
    return p ? p.name || p.email : undefined;
  };
  const where = (teamId?: string | null, projectId?: string | null) => projectName(projectId) || teamName(teamId);

  // While the box is empty, example searches type themselves into it, to show
  // what search can find. Typing anything stops them.
  const typedExample = useTypedExamples(SEARCH_EXAMPLES, open && !search);
  // The usual sentence shows until the first example starts, then never flashes back between examples.
  const [examplesStarted, setExamplesStarted] = useState(false);
  useEffect(() => {
    if (typedExample) setExamplesStarted(true);
  }, [typedExample]);
  useEffect(() => {
    if (!open) setExamplesStarted(false);
  }, [open]);

  const parsed = useMemo(
    () =>
      parseSearch(query, {
        uid: data.uid,
        teams: data.teams.map((d) => ({ id: d.id, name: d.name })),
        projects: data.projects.map((p) => ({ id: p.id, name: p.name })),
        people: data.people.filter((m) => m.name).map((m) => ({ id: m.uid, name: m.name })),
      }),
    [query, data.uid, data.teams, data.projects, data.people]
  );

  // ---- Words inside things, from the server ---------------------------------
  const [server, setServer] = useState<{ key: string; rows: SearchRow[]; failed?: boolean } | null>(null);
  const serverKey = JSON.stringify([parsed.text, parsed.filters]);
  const wantsServer = open && Boolean(data.workspaceId) && (parsed.text.length >= 2 || Object.keys(parsed.filters).length > 0);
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
  const wantsMeaning = wantsServer && parsed.text.trim().split(/\s+/).length >= 2 && !/"|(^|\s)-\S|\sor\s/i.test(query);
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

  const groups: Group[] = useMemo(() => {
    if (!query)
      return [{ title: '', rows: commands.map((c) => ({ key: c.id, label: c.label, shortcut: c.shortcut, icon: COMMAND_ICON[c.id] || 'page', run: c.run })) }];
    const out: Group[] = [];
    const add = (title: string, rows: Row[]) => rows.length && out.push({ title, rows });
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
    const places: { key: string; label: string; words?: string[]; shortcut?: ShortcutId; icon: RowIcon; run: () => void; score: number }[] = [];
    commands.forEach((c) => places.push({ ...c, key: c.id, icon: COMMAND_ICON[c.id] || 'page', score: bestScore([c.label, ...(c.words || [])], query) }));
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
    // A team's or project's tab only when its word was typed ("engineering channel");
    // the team or project itself is listed below.
    const pageRows = places
      .filter((p) => p.score >= 50 && (!p.key.includes('-') || p.score >= 70))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    // Tasks: by name here, by the words inside them from the server.
    const taskMap = new Map<string, { issue: any; score: number; snippet?: string | null }>();
    data.issues.forEach((i) => {
      const score = bestScore([i.title, i.issue_key], query);
      if (score >= 50) taskMap.set(i.id, { issue: i, score: score / 100 });
    });
    serverRows
      .filter((r) => r.kind === 'task')
      .forEach((r) => {
        const known = taskMap.get(r.id);
        const issue = known?.issue || data.issues.find((i) => i.id === r.id) || { id: r.id, title: r.title, status: r.status, department_id: r.department_id, project_id: r.project_id };
        // Only show the passage when it says more than the title.
        const snippet = r.snippet && r.snippet.replace(/[]/g, '').trim() !== (r.title || '').trim() ? r.snippet : null;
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
        icon: (i.issue_type === 'bug' ? 'error' : i.status === 'done' ? 'taskDone' : 'task') as RowIcon,
        run: openTarget({ type: 'issue', issueId: i.id }),
      }));

    const peopleRows = data.people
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

    const projectRows = lockedProject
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

    const teamRows = lockedTeam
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

    const byKind = (kind: SearchRow['kind']) => serverRows.filter((r) => r.kind === kind).slice(0, 5);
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
        snippet: (r.snippet || '').replace(/[]/g, ''),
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
        snippet: r.snippet && r.snippet.replace(/[]/g, '') !== r.title ? r.snippet : null,
        icon: 'doc' as const,
        run: (() => {
          // Like the Docs tab: the file opens in Drive. Without its address, Docs points it out.
          const url = driveUrlFor(data.workspaceId, { id: r.id, name: r.title || '' });
          if (!url) return openTarget({ type: 'doc', id: r.id, name: r.title || '' });
          return () => {
            close();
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
    add('Go to', strongPages);
    add('Tasks', taskRows);
    add('People', peopleRows);
    add('Projects', projectRows);
    add('Teams', teamRows);
    add('Messages', messageRows);
    add('Reports', reportRows);
    add('Docs', docRows);
    add('Comments', commentRows);
    add(strongPages.length ? 'More places' : 'Go to', pageRows.filter((p) => p.score < 80));
    if (canGodsEye && onOpen && query.length >= 3) {
      add('', [
        {
          key: 'ask',
          label: isQuestion(query) ? `Ask GodsEye: ${query}` : `Ask GodsEye about “${query}”`,
          icon: 'ask',
          run: openTarget({ type: 'ask', question: query }),
        },
      ]);
    }
    return out;
    // openTarget, where, teamName, projectName and personName read from props in this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, commands, data, serverRows, hidden, canGodsEye, onOpen, linkedDocs]);

  const rows = useMemo(() => groups.flatMap((g) => g.rows), [groups]);
  const resultCount = rows.filter((r) => r.key !== 'ask').length;

  useEffect(() => {
    setSelectedIndex(0);
  }, [search, open]);
  const listRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  // A search that found nothing: keep its words (not who searched), once,
  // after typing stops, so admins can see what information is missing.
  const recorded = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!open || !data.workspaceId || query.length < 3 || searching || resultCount > 0) return;
    const key = query.toLowerCase();
    if (recorded.current.has(key)) return;
    const timer = setTimeout(() => {
      recorded.current.add(key);
      recordSearchMiss(data.workspaceId as string, query).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [open, data.workspaceId, query, searching, resultCount]);

  let index = -1;
  return (
    // Opened from the keyboard many times a day: no entrance animation, it must feel instant.
    <Modal open={open} onClose={close} slotProps={{ backdrop: { sx: { animation: 'none' } } }}>
      <ModalDialog
        aria-label="Search"
        sx={{
          animation: 'none',
          width: 640,
          maxWidth: '94vw',
          maxHeight: '72vh',
          p: 0,
          overflow: 'hidden',
          top: '18vh',
          transform: 'translateX(-50%)',
        }}
      >
        <Input
          autoFocus
          variant="plain"
          placeholder={examplesStarted ? typedExample : 'Search tasks, people, messages, docs, or go to a page'}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              'aria-label': 'Search',
              role: 'combobox',
              'aria-expanded': true,
              'aria-controls': 'search-results',
              'aria-activedescendant': rows[selectedIndex] ? `search-${rows[selectedIndex].key}` : undefined,
            },
          }}
          onKeyDown={(e) => {
            if (!rows.length) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSelectedIndex((i) => (i + 1) % rows.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSelectedIndex((i) => (i - 1 + rows.length) % rows.length);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              (rows[selectedIndex] || rows[0]).run();
            }
          }}
          sx={{
            px: 2.5,
            py: 2,
            bgcolor: 'transparent',
            fontSize: t.typography.fontSize.body,
            letterSpacing: t.typography.tracking.body,
            // The box is part of the dialog, not a field inside it: no border or
            // rounded corners of its own, just a line under it.
            borderRadius: 0,
            border: 'none',
            borderBottom: `1px solid ${t.colors.borderSubtle}`,
            '--Input-focusedThickness': '0px',
            '&:hover, &.Mui-focused, &:focus-within': { borderColor: t.colors.borderSubtle },
            // Room for letters that hang below the line (g, p, y).
            '& input': { lineHeight: 1.5 },
          }}
        />
        {parsed.label && (
          <Typography sx={{ px: 2.5, pt: 1.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
            {parsed.label}
            {parsed.text ? ` with “${parsed.text}”` : ''}
          </Typography>
        )}
        <Box ref={listRef} id="search-results" role="listbox" aria-label="Results" sx={{ overflowY: 'auto', px: 1, pt: 1, pb: 1 }}>
          {resultCount === 0 && query ? (
            <Typography sx={{ px: 1.5, py: 1.5, fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
              {searching ? 'Searching…' : server?.failed ? 'Search didn’t finish. Check your connection and type again.' : `Nothing matches “${query}”.`}
            </Typography>
          ) : null}
          {groups.map((g, gi) => (
            <Box key={`${g.title}-${gi}`} role="group" aria-label={g.title || undefined} sx={{ mt: gi === 0 ? 0 : 1 }}>
              {g.title && (
                <Typography sx={{ px: 1.5, pt: 1, pb: 0.5, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
                  {g.title}
                </Typography>
              )}
              {g.rows.map((row) => {
                index += 1;
                const idx = index;
                const selected = idx === selectedIndex;
                const Icon = ICONS[row.icon];
                return (
                  <Box
                    key={row.key}
                    id={`search-${row.key}`}
                    role="option"
                    aria-selected={selected}
                    onClick={row.run}
                    onMouseMove={() => selectedIndex !== idx && setSelectedIndex(idx)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                      px: 1.5,
                      py: row.meta || row.snippet ? 0.875 : 0,
                      minHeight: 40,
                      borderRadius: t.radii.sm,
                      cursor: 'pointer',
                      bgcolor: selected ? t.colors.active : 'transparent',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, minWidth: 0 }}>
                      {/* Sits on the name's line, so rows with a passage keep it beside the name. */}
                      <Box aria-hidden sx={{ display: 'flex', alignItems: 'center', height: '1.5em', fontSize: t.typography.fontSize.regular, flexShrink: 0 }}>
                        <Icon sx={{ fontSize: 16, color: selected ? t.colors.textSecondary : t.colors.textTertiary }} />
                      </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: t.typography.fontSize.regular,
                          letterSpacing: t.typography.tracking.regular,
                          color: selected ? t.colors.textPrimary : t.colors.textSecondary,
                        }}
                      >
                        {row.label}
                      </Typography>
                      {row.snippet && (
                        <Typography
                          sx={{
                            mt: 0.25,
                            fontSize: t.typography.fontSize.small,
                            color: t.colors.textTertiary,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          <Snippet text={row.snippet} />
                        </Typography>
                      )}
                      {row.meta && (
                        <Typography noWrap sx={{ mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                          {row.meta}
                        </Typography>
                      )}
                    </Box>
                    </Box>
                    {row.shortcut && <Kbd id={row.shortcut} />}
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      </ModalDialog>
    </Modal>
  );
}

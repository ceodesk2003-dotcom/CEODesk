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
import { SEARCH_EXAMPLES } from '../../lib/search/examples';
import { useTypedExamples } from '../../lib/search/useTypedExamples';
import {
  Snippet,
  useWorkspaceSearch,
  type SearchCommand,
  type SearchData,
  type SearchRowIcon,
  type SearchTarget,
} from '../../lib/search/useWorkspaceSearch';

export type { SearchTarget, SearchData } from '../../lib/search/useWorkspaceSearch';

type Command = {
  id: string;
  label: string;
  /** Other words people use for it ("files" for Docs). */
  words?: string[];
  shortcut?: ShortcutId;
  run: () => void;
  show?: boolean;
};

// One mark per kind, so a page, a doc and a person never look alike.
const ICONS: Record<SearchRowIcon, typeof WebAssetOutlined> = {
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
};
// Actions have their own mark; every other command opens a page.
const COMMAND_ICON: Record<string, SearchRowIcon> = {
  create_issue: 'newTask',
  invite: 'invite',
  switch: 'switch',
  shortcuts: 'shortcuts',
  godseye: 'ask',
};
const NO_SEARCH_DATA: SearchData = { issues: [], people: [], teams: [], projects: [] };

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
      { id: 'inbox', label: 'Inbox', words: ['inbox', 'messages', 'direct message', 'dm', 'private', 'chat with', 'message someone'], run: view('inbox') },
      { id: 'notifications', label: 'Notifications', words: ['alerts', 'mentions'], shortcut: 'notifications', run: view('notifications') },
      { id: 'issues', label: 'Tasks', words: ['issues', 'work', 'my tasks', 'assigned'], shortcut: 'tasks', run: view('issues') },
      { id: 'todos', label: 'To-do', words: ['todo', 'todos', 'to-do', 'to-dos', 'my list', 'reminders'], run: view('todos') },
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

  const query = search.trim();
  const searchCommands: SearchCommand[] = useMemo(
    () => commands.map((c) => ({ id: c.id, label: c.label, words: c.words, shortcut: c.shortcut, icon: COMMAND_ICON[c.id] || 'page', run: c.run })),
    [commands]
  );
  const { parsed, groups, rows, resultCount, searching, failed } = useWorkspaceSearch({
    query: search,
    enabled: open,
    data,
    hidden,
    commands: searchCommands,
    canGodsEye,
    onOpen,
    onDone: close,
  });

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

  useEffect(() => {
    setSelectedIndex(0);
  }, [search, open]);
  const listRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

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
              {searching ? 'Searching…' : failed ? 'Search didn’t finish. Check your connection and type again.' : `Nothing matches “${query}”.`}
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

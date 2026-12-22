'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Box, Typography, Textarea } from '@mui/joy';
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
import SearchRounded from '@mui/icons-material/SearchRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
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
 * Search: a bar at the bottom of every main page. Finds pages and actions, people, teams, projects and tasks by
 * name as you type (typos forgiven), then words inside tasks, comments,
 * messages, reports and docs from the server. Filter words ("blocked", "my",
 * a team's name, "last week") narrow it. Only what you can open is found.
 *
 * Tapping the field (or ⌘K) lifts the bar above the keyboard, outlines the
 * field and grows the Search button in; results rise above it as you type.
 * Tapping anywhere else, or Esc, puts it back.
 *
 * Global keys handled here:
 *   ⌘K                open or close the search
 *   C                 new task          ⌘E  report an error
 *   /                 Ask GodsEye
 *   ?                 Keyboard shortcuts
 *   ⌘O Home · ⌘U Notifications · ⌘I Tasks · ⌘G Teams
 *   ⌘P Projects · ⌘J Reports · ⌘D Docs
 *   (Ctrl instead of ⌘ on Windows and Linux.)
 */
const NO_HIDDEN: string[] = [];
// One curve and one length for the whole morph, so the parts move as one.
const MORPH = '250ms cubic-bezier(0.23, 1, 0.32, 1)';
// How far the bar sits from the bottom edge, at rest.
const BAR_GAP = 16;

/** How much of the window the on-screen keyboard covers (0 with no keyboard), and the height left. */
function useKeyboardInset() {
  const [view, setView] = useState({ inset: 0, height: 0 });
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!vv) return;
    const measure = () =>
      setView({ inset: Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)), height: Math.round(vv.height) });
    measure();
    vv.addEventListener('resize', measure);
    vv.addEventListener('scroll', measure);
    return () => {
      vv.removeEventListener('resize', measure);
      vv.removeEventListener('scroll', measure);
    };
  }, []);
  return view;
}

export default function SearchBar({
  open,
  onOpenChange,
  value,
  onValueChange,
  onSearch,
  hiddenAtRest = false,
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
  /** The bar is in use: lifted, outlined, with its results showing. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onValueChange: (value: string) => void;
  /**
   * The Search button (or Enter with no result picked). Return true when the
   * page answered it itself (Home shows its answer); otherwise the top result opens.
   */
  onSearch?: (query: string) => boolean;
  /** Pages with their own message box at the bottom: the bar shows only while in use (⌘K). */
  hiddenAtRest?: boolean;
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
  const search = value;
  const setSearch = onValueChange;
  // -1: no result picked yet, so Enter searches. Arrow keys pick one; Enter then opens it.
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const pickedByKey = useRef(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const keyboard = useKeyboardInset();

  const canCreate = Boolean(capabilities?.canCreateIssue) && !hidden.includes('issues');
  // Everyone has Projects in the sidebar; the page itself decides who may create or edit.
  const seesProjects = !hidden.includes('projects');
  const canGodsEye = Boolean(capabilities?.canUseGodsEye) && !hidden.includes('godseye');

  // onOpenChange(false) is how every part of this file closes the bar.
  const onClose = useCallback((shouldOpen?: boolean) => onOpenChange(Boolean(shouldOpen)), [onOpenChange]);

  useEffect(() => {
    const go = (view: string) => {
      if (hidden.includes(view)) return;
      onClose(false);
      onSelectView(view);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const editable = isEditableTarget(e.target);

      // Open / close the search
      if (isModPressed(e) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onClose(!open);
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

  // A result leads somewhere: the bar settles and forgets the words.
  const close = useCallback(() => {
    onClose(false);
    setSearch('');
  }, [onClose, setSearch]);

  // In use: the field has the keyboard, and the results start at the top.
  // Put back: it lets go of it and shows the start of the words.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      if (listRef.current) listRef.current.scrollTop = 0;
    } else {
      inputRef.current?.blur();
      if (inputRef.current) inputRef.current.scrollTop = 0;
    }
  }, [open]);

  // Tapping anywhere else puts the bar back.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) onClose(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [open, onClose]);

  const commands: Command[] = useMemo(() => {
    const view = (view: string) => () => {
      close();
      onSelectView(view);
    };
    const action = (fn?: () => void) => () => {
      close();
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
      { id: 'invite', label: 'Invite people', words: ['add people', 'add member', 'teammate', 'invite'], run: action(onOpenInvite), show: Boolean(onOpenInvite) && Boolean(capabilities?.canManageWorkspace || capabilities?.isLead) },
      { id: 'switch', label: 'Switch workspace', words: ['change workspace', 'other workspace', 'company'], run: action(onSwitchWorkspace), show: Boolean(onSwitchWorkspace) },
      { id: 'shortcuts', label: 'Keyboard shortcuts', words: ['keys', 'hotkeys', 'help'], shortcut: 'shortcuts', run: action(onOpenShortcuts), show: Boolean(onOpenShortcuts) },
    ];
    return list.filter((c) => c.show !== false && !hidden.includes(c.id));
  }, [hidden, close, onSelectView, onTriggerCreateIssue, onAskGodsEye, onOpenInvite, onSwitchWorkspace, canCreate, seesProjects, canGodsEye, capabilities?.canManageWorkspace, capabilities?.isTopLevel, capabilities?.isLead, onOpenShortcuts]);

  const query = search.trim();
  const hasText = query.length > 0;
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

  // While the field is empty and in use, example searches type themselves into
  // it, to show what search can find. Typing anything stops them.
  const typedExample = useTypedExamples(SEARCH_EXAMPLES, open && !search);

  useEffect(() => {
    setSelectedIndex(-1);
    pickedByKey.current = false;
  }, [search, open]);
  useEffect(() => {
    if (pickedByKey.current) listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  // The Search button: the page answers it (Home), or the top result opens.
  const runSearch = () => {
    if (!hasText) return;
    if (onSearch?.(query)) {
      onClose(false);
      return;
    }
    rows[0]?.run();
  };

  // Lifted above the on-screen keyboard while in use; the results get the room left above it.
  const lift = open ? keyboard.inset : 0;
  const resultsMax = keyboard.height ? `min(56vh, ${Math.max(160, keyboard.height - keyboard.inset - 140)}px)` : '56vh';
  const shown = open || !hiddenAtRest;

  let index = -1;
  return (
    <>
      {/* The page fades into the bar: solid at the bottom, clear at the top, so lists soften as they pass under it. */}
      {!hiddenAtRest && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 112,
            zIndex: 4,
            pointerEvents: 'none',
            background: `linear-gradient(to top, ${t.colors.canvas} 0%, ${t.colors.canvas} 38%, rgba(14, 14, 16, 0) 100%)`,
          }}
        />
      )}
      <Box
        ref={barRef}
        role="search"
        aria-hidden={!shown || undefined}
        inert={!shown || undefined}
        onBlur={(e: React.FocusEvent) => {
          // Tabbing out of the bar puts it back too.
          if (open && e.relatedTarget && barRef.current && !barRef.current.contains(e.relatedTarget as Node)) onClose(false);
        }}
        sx={{
          position: 'absolute',
          left: '50%',
          bottom: BAR_GAP,
          width: { xs: 'calc(100% - 24px)', sm: 'min(680px, calc(100% - 48px))' },
          zIndex: 5,
          transform: `translate(-50%, ${-lift}px)`,
          opacity: shown ? 1 : 0,
          visibility: shown ? 'visible' : 'hidden',
          transition: `transform ${MORPH}, opacity ${MORPH}, visibility 0s linear ${shown ? '0s' : '250ms'}`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'opacity 150ms ease' },
        }}
      >
        {/* Results rise above the bar while it's in use. */}
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 'calc(100% + 8px)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: resultsMax,
            bgcolor: t.colors.elevated,
            border: `1px solid ${t.colors.borderSubtle}`,
            borderRadius: '14px',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
            overflow: 'hidden',
            opacity: open ? 1 : 0,
            transform: open ? 'none' : 'translateY(8px) scale(0.98)',
            transformOrigin: 'bottom center',
            visibility: open ? 'visible' : 'hidden',
            pointerEvents: open ? 'auto' : 'none',
            transition: `opacity ${MORPH}, transform ${MORPH}, visibility 0s linear ${open ? '0s' : '250ms'}`,
            '@media (prefers-reduced-motion: reduce)': { transform: 'none', transition: 'opacity 150ms ease' },
          }}
        >
          {parsed.label && (
            <Typography sx={{ px: 2.5, pt: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              {parsed.label}
              {parsed.text ? ` with “${parsed.text}”` : ''}
            </Typography>
          )}
          <Box
            ref={listRef}
            id="search-results"
            role="listbox"
            aria-label="Results"
            // Choosing a result keeps the keyboard on the field.
            onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
            sx={{ overflowY: 'auto', overscrollBehavior: 'contain', px: 1, py: 1 }}
          >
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
                      onMouseMove={() => {
                        if (selectedIndex === idx) return;
                        pickedByKey.current = false;
                        setSelectedIndex(idx);
                      }}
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
        </Box>

        {/* The bar: the field, and the Search button that grows in while it's in use. */}
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: open ? 1 : 0, transition: `gap ${MORPH}` }}>
          <Box
            onClick={() => !open && onClose(true)}
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1.25,
              px: 2,
              py: '11px',
              minHeight: 46,
              bgcolor: t.colors.elevated,
              borderRadius: '23px',
              border: '1px solid',
              borderColor: open ? t.colors.accentBorder : 'transparent',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
              cursor: 'text',
              transition: `border-color ${MORPH}`,
            }}
          >
            <SearchRounded aria-hidden sx={{ mt: '2px', fontSize: 18, flexShrink: 0, color: t.colors.textTertiary }} />
            <Textarea
              variant="plain"
              minRows={1}
              // In use it grows to four lines; at rest the words keep to one.
              maxRows={open ? 4 : 1}
              value={search}
              onChange={(e) => setSearch(e.target.value.replace(/\n/g, ' '))}
              onFocus={() => !open && onClose(true)}
              placeholder={open && typedExample ? typedExample : 'Search'}
              slotProps={{
                textarea: {
                  ref: inputRef,
                  'aria-label': 'Search tasks, people, messages, reports, docs and pages',
                  role: 'combobox',
                  'aria-expanded': open,
                  'aria-controls': 'search-results',
                  'aria-activedescendant': rows[selectedIndex] ? `search-${rows[selectedIndex].key}` : undefined,
                  enterKeyHint: 'search',
                  autoComplete: 'off',
                  autoCorrect: 'off',
                  spellCheck: false,
                } as any,
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  onClose(false);
                } else if (e.key === 'ArrowDown' && rows.length) {
                  e.preventDefault();
                  pickedByKey.current = true;
                  setSelectedIndex((i) => (i + 1) % rows.length);
                } else if (e.key === 'ArrowUp' && rows.length) {
                  e.preventDefault();
                  pickedByKey.current = true;
                  setSelectedIndex((i) => (i <= 0 ? rows.length - 1 : i - 1));
                } else if (e.key === 'Enter') {
                  // One line of words: Enter searches, or opens the result picked with the arrows.
                  e.preventDefault();
                  if (pickedByKey.current && rows[selectedIndex]) rows[selectedIndex].run();
                  else runSearch();
                }
              }}
              sx={{
                flex: 1,
                minWidth: 0,
                p: 0,
                minHeight: 0,
                bgcolor: 'transparent',
                boxShadow: 'none',
                fontSize: t.typography.fontSize.body,
                letterSpacing: t.typography.tracking.body,
                lineHeight: 1.45,
                color: t.colors.textPrimary,
                '--Textarea-focusedThickness': '0px',
                '--Textarea-paddingBlock': '0px',
                '--Textarea-paddingInline': '0px',
                '&:hover': { bgcolor: 'transparent' },
                '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
              }}
            />
            {/* At rest with words in it (Home's answer is showing): a × to clear them. */}
            {!open && hasText ? (
              <Box
                component="button"
                type="button"
                aria-label="Clear search"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  setSearch('');
                }}
                sx={{
                  all: 'unset',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  width: 24,
                  height: 24,
                  mt: '-1px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  color: t.colors.textTertiary,
                  transition: 'color 160ms ease, background-color 160ms ease',
                  '&:hover': { color: t.colors.textPrimary, bgcolor: t.colors.hover },
                  '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                }}
              >
                <CloseRounded sx={{ fontSize: 16 }} />
              </Box>
            ) : (
              // At rest, its shortcut; it fades out as the field comes into use.
              <Kbd
                id="palette"
                sx={{
                  mt: '1px',
                  flexShrink: 0,
                  opacity: open ? 0 : 1,
                  transform: open ? 'scale(0.9)' : 'none',
                  transition: `opacity ${MORPH}, transform ${MORPH}`,
                }}
              />
            )}
          </Box>
          {/* Grows in while the bar is in use; dim until there are words to search for. */}
          <Box
            aria-hidden={!open || undefined}
            inert={!open || undefined}
            sx={{
              flexShrink: 0,
              maxWidth: open ? 120 : 0,
              opacity: open ? 1 : 0,
              transform: open ? 'scale(1)' : 'scale(0.85)',
              transformOrigin: 'right center',
              overflow: 'hidden',
              transition: `max-width ${MORPH}, opacity ${MORPH}, transform ${MORPH}`,
              '@media (prefers-reduced-motion: reduce)': { transform: 'none', transition: 'opacity 150ms ease' },
            }}
          >
            <Box
              component="button"
              type="button"
              aria-disabled={!hasText || undefined}
              onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
              onClick={runSearch}
              sx={{
                all: 'unset',
                boxSizing: 'border-box',
                height: 48,
                px: 2.25,
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: '23px',
                whiteSpace: 'nowrap',
                fontSize: t.typography.fontSize.regular,
                letterSpacing: t.typography.tracking.regular,
                fontWeight: t.typography.weights.medium,
                cursor: hasText ? 'pointer' : 'default',
                bgcolor: hasText ? t.colors.buttonPrimaryBg : t.colors.elevated,
                color: hasText ? t.colors.buttonPrimaryText : t.colors.textTertiary,
                transition: `background-color ${MORPH}, color ${MORPH}`,
                '&:hover': hasText ? { bgcolor: t.colors.buttonPrimaryHover } : undefined,
                '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
              }}
            >
              Search
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
}

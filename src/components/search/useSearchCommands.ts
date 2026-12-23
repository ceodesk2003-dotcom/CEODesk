'use client';

import { useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import type { SearchCommand, SearchRowIcon } from '../../lib/search/useWorkspaceSearch';
import type { ShortcutId } from '../../lib/keyboardShortcuts';

/**
 * Everything a person can open or start, by its fixed name and the other words
 * people use for it. Search finds these on every page. Only what this person
 * may use is listed; a form always opens empty, as it does from its own page.
 */
type Entry = {
  id: string;
  label: string;
  words?: string[];
  shortcut?: ShortcutId;
  icon?: SearchRowIcon;
  run?: () => void;
  show?: boolean;
};

export function useSearchCommands({
  hidden,
  done,
  onSelectView,
  onNewTask,
  onNewError,
  onNewTodo,
  onNewProject,
  onNewTeam,
  onOpenInvite,
  onAskGodsEye,
  onSwitchWorkspace,
  onOpenShortcuts,
}: {
  /** Places that aren't open yet: not listed. */
  hidden: string[];
  /** A command leads somewhere: the search ends. */
  done: () => void;
  onSelectView: (view: any) => void;
  onNewTask?: () => void;
  onNewError?: () => void;
  onNewTodo?: () => void;
  onNewProject?: () => void;
  onNewTeam?: () => void;
  onOpenInvite?: () => void;
  onAskGodsEye?: () => void;
  onSwitchWorkspace?: () => void;
  onOpenShortcuts?: () => void;
}): SearchCommand[] {
  const { capabilities } = useAuth();
  const canCreate = Boolean(capabilities?.canCreateIssue) && !hidden.includes('issues');
  const seesProjects = !hidden.includes('projects');
  const canGodsEye = Boolean(capabilities?.canUseGodsEye) && !hidden.includes('godseye');

  return useMemo(() => {
    const view = (v: string) => () => {
      done();
      onSelectView(v);
    };
    const action = (fn?: () => void) => () => {
      done();
      fn?.();
    };
    const list: Entry[] = [
      // Actions: each opens its usual, empty form.
      { id: 'create_issue', label: 'New task', words: ['create task', 'add task', 'new issue', 'assign work', 'add work'], shortcut: 'newTask', icon: 'newTask', run: action(onNewTask), show: canCreate && Boolean(onNewTask) },
      { id: 'create_error', label: 'Report an error', words: ['new error', 'new bug', 'report bug', 'log bug', 'something broke', 'crash'], icon: 'error', run: action(onNewError), show: canCreate && Boolean(onNewError) },
      { id: 'create_todo', label: 'New to-do', words: ['add todo', 'add to-do', 'remind me', 'reminder', 'note for myself'], icon: 'newTask', run: action(onNewTodo), show: !hidden.includes('todos') && Boolean(onNewTodo) },
      { id: 'create_project', label: 'New project', words: ['create project', 'add project', 'start project', 'start a project'], icon: 'newTask', run: action(onNewProject), show: seesProjects && Boolean(onNewProject) },
      { id: 'create_team', label: 'New team', words: ['create team', 'add team', 'new department', 'add department'], icon: 'newTask', run: action(onNewTeam), show: !hidden.includes('teams') && Boolean(onNewTeam) },
      { id: 'invite', label: 'Invite people', words: ['add people', 'add member', 'add user', 'new user', 'teammate', 'invite'], icon: 'invite', run: action(onOpenInvite), show: Boolean(onOpenInvite) && Boolean(capabilities?.canManageWorkspace || capabilities?.isLead) },
      { id: 'write_report', label: 'Write my report', words: ['daily report', 'end of day', 'eod', 'daily update', 'standup', 'write report'], icon: 'newTask', run: view('eod'), show: !hidden.includes('eod') },
      // Pages.
      { id: 'home', label: 'Home', words: ['start', 'briefing', 'today', 'overview', 'dashboard'], shortcut: 'home', run: view('home') },
      { id: 'inbox', label: 'Inbox', words: ['inbox', 'messages', 'direct message', 'dm', 'private', 'chat with', 'message someone'], run: view('inbox') },
      { id: 'notifications', label: 'Notifications', words: ['alerts', 'mentions'], shortcut: 'notifications', run: view('notifications') },
      { id: 'issues', label: 'Tasks', words: ['issues', 'work', 'my tasks', 'assigned'], shortcut: 'tasks', run: view('issues') },
      { id: 'todos', label: 'To-do', words: ['todo', 'todos', 'to-do', 'to-dos', 'my list', 'reminders'], run: view('todos') },
      { id: 'bugs', label: 'Errors', words: ['bugs', 'crash', 'problems'], run: view('bugs') },
      { id: 'eod', label: 'My report', words: ['reports', 'my reports'], shortcut: 'reports', run: view('eod') },
      { id: 'company', label: 'Company channel', words: ['company', 'chat', 'everyone', 'announcements', 'general', 'messages'], run: view('company') },
      { id: 'teams', label: 'Teams', words: ['departments', 'groups'], shortcut: 'teams', run: view('teams') },
      { id: 'projects', label: 'Projects', words: ['all projects', 'finished projects'], shortcut: 'projects', run: view('projects'), show: seesProjects },
      { id: 'documents', label: 'Docs', words: ['documents', 'files', 'drive', 'google drive', 'folders', 'upload'], shortcut: 'docs', run: view('documents') },
      { id: 'godseye', label: 'Ask GodsEye', words: ['ai', 'assistant', 'ask', 'question'], shortcut: 'godseye', icon: 'ask', run: action(onAskGodsEye), show: canGodsEye && Boolean(onAskGodsEye) },
      {
        id: 'team',
        label: capabilities?.isTopLevel ? 'People and workspace' : 'People',
        words: ['members', 'roles', 'admins', 'workspace settings', 'settings', 'delete workspace', 'remove member', 'searches that found nothing', 'missed searches'],
        run: view('team'),
        show: Boolean(capabilities?.canManageWorkspace),
      },
      { id: 'switch', label: 'Switch workspace', words: ['change workspace', 'other workspace', 'company'], icon: 'switch', run: action(onSwitchWorkspace), show: Boolean(onSwitchWorkspace) },
      { id: 'shortcuts', label: 'Keyboard shortcuts', words: ['keys', 'hotkeys', 'help'], shortcut: 'shortcuts', icon: 'shortcuts', run: action(onOpenShortcuts), show: Boolean(onOpenShortcuts) },
    ];
    return list
      .filter((c) => c.show !== false && !hidden.includes(c.id))
      .map((c) => ({ id: c.id, label: c.label, words: c.words, shortcut: c.shortcut, icon: c.icon || 'page', run: c.run || (() => {}) }));
  }, [
    hidden,
    done,
    onSelectView,
    onNewTask,
    onNewError,
    onNewTodo,
    onNewProject,
    onNewTeam,
    onOpenInvite,
    onAskGodsEye,
    onSwitchWorkspace,
    onOpenShortcuts,
    canCreate,
    seesProjects,
    canGodsEye,
    capabilities?.canManageWorkspace,
    capabilities?.isTopLevel,
    capabilities?.isLead,
  ]);
}

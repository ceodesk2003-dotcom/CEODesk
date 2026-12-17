'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Modal, ModalDialog, Input, Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { isEditableTarget, isModPressed, isOverlayOpen, type ShortcutId } from '../../lib/keyboardShortcuts';
import Kbd from '../ui/Kbd';

type Command = {
  id: string;
  label: string;
  shortcut?: ShortcutId;
  run: () => void;
  show?: boolean;
};

/**
 * ⌘K: find any page or action.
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
  onTriggerReportBug,
  onOpenInvite,
  onAskGodsEye,
  onSwitchWorkspace,
  onOpenShortcuts,
  hidden = NO_HIDDEN,
}: {
  open: boolean;
  onClose: (shouldOpen?: boolean) => void;
  onSelectView: (view: any) => void;
  onTriggerCreateIssue?: () => void;
  onTriggerReportBug?: () => void;
  onOpenInvite?: () => void;
  onAskGodsEye?: () => void;
  onSwitchWorkspace?: () => void;
  onOpenShortcuts?: () => void;
  /** Places that aren't open yet (a new workspace's first steps): not listed, and their keys do nothing. */
  hidden?: string[];
}) {
  const { capabilities } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const canCreate = Boolean(capabilities?.canCreateIssue) && !hidden.includes('issues');
  const runsTeams = Boolean(capabilities?.isManager || capabilities?.isLead) && !hidden.includes('projects');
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
        const lockedFor: Record<string, string> = { g: 'teams', j: 'eod', e: 'godseye', i: 'issues', a: 'issues', b: 'issues', p: 'projects', u: 'notifications' };
        if (lockedFor[key0] && hidden.includes(lockedFor[key0])) {
          e.preventDefault();
          return;
        }
        if (key === 'b' && canCreate && onTriggerReportBug) {
          e.preventDefault();
          onTriggerReportBug();
        } else if (key === 'e' && canGodsEye && onAskGodsEye) {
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
        } else if (key === 'p' && runsTeams) {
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
  }, [open, onClose, onSelectView, onTriggerCreateIssue, onTriggerReportBug, onAskGodsEye, onOpenShortcuts, canCreate, runsTeams, canGodsEye, hidden]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search, open]);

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
      { id: 'home', label: 'Home', shortcut: 'home', run: view('home') },
      { id: 'create_issue', label: 'New task', shortcut: 'newTask', run: action(onTriggerCreateIssue), show: canCreate },
      { id: 'report_bug', label: 'Report an error', shortcut: 'reportError', run: action(onTriggerReportBug), show: canCreate },
      { id: 'notifications', label: 'Notifications', shortcut: 'notifications', run: view('notifications') },
      { id: 'teams', label: 'Teams', shortcut: 'teams', run: view('teams') },
      { id: 'issues', label: 'Tasks', shortcut: 'tasks', run: view('issues') },
      { id: 'channels', label: 'Channels', run: view('channels') },
      { id: 'projects', label: 'Projects', shortcut: 'projects', run: view('projects'), show: runsTeams },
      { id: 'eod', label: 'Reports', shortcut: 'reports', run: view('eod') },
      { id: 'documents', label: 'Docs', shortcut: 'docs', run: view('documents') },
      { id: 'godseye', label: 'Ask GodsEye', shortcut: 'godseye', run: action(onAskGodsEye), show: canGodsEye && Boolean(onAskGodsEye) },
      { id: 'team', label: 'People', run: view('team'), show: Boolean(capabilities?.canManageWorkspace) },
      { id: 'invite', label: 'Invite people', run: action(onOpenInvite), show: Boolean(capabilities?.canManageWorkspace) },
      { id: 'switch', label: 'Switch workspace', run: action(onSwitchWorkspace), show: Boolean(onSwitchWorkspace) },
      { id: 'shortcuts', label: 'Keyboard shortcuts', shortcut: 'shortcuts', run: action(onOpenShortcuts), show: Boolean(onOpenShortcuts) },
    ];
    return list.filter((c) => c.show !== false && !hidden.includes(c.id));
  }, [hidden, onClose, onSelectView, onTriggerCreateIssue, onTriggerReportBug, onAskGodsEye, onOpenInvite, onSwitchWorkspace, canCreate, runsTeams, canGodsEye, capabilities?.canManageWorkspace, onOpenShortcuts]);

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    // Opened from the keyboard many times a day: no entrance animation, it must feel instant.
    <Modal open={open} onClose={() => onClose(false)} slotProps={{ backdrop: { sx: { animation: 'none' } } }}>
      <ModalDialog
        aria-label="Go to"
        sx={{
          animation: 'none',
          width: 520,
          maxWidth: '92vw',
          maxHeight: '70vh',
          p: 0,
          overflow: 'hidden',
          top: '22vh',
          transform: 'translateX(-50%)',
        }}
      >
        <Input
          autoFocus
          variant="plain"
          placeholder="Go to or do…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{ input: { 'aria-label': 'Search pages and actions' } }}
          onKeyDown={(e) => {
            if (!filtered.length) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSelectedIndex((i) => (i + 1) % filtered.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              (filtered[selectedIndex] || filtered[0]).run();
            }
          }}
          sx={{
            px: 2.5,
            py: 2,
            bgcolor: 'transparent',
            fontSize: t.typography.fontSize.body,
            letterSpacing: t.typography.tracking.body,
            // The box is part of the dialog, not a field inside it: no border or
            // rounded corners of its own (they clashed with the dialog's curve),
            // just a line under it.
            borderRadius: 0,
            border: 'none',
            borderBottom: `1px solid ${t.colors.borderSubtle}`,
            '--Input-focusedThickness': '0px',
            '&:hover, &.Mui-focused, &:focus-within': { borderColor: t.colors.borderSubtle },
          }}
        />
        <Box role="listbox" sx={{ overflowY: 'auto', px: 1, pt: 1, pb: 1 }}>
          {filtered.length === 0 ? (
            <Typography sx={{ px: 1.5, py: 1.5, fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
              Nothing matches “{search}”.
            </Typography>
          ) : (
            filtered.map((cmd, idx) => (
              <Box
                key={cmd.id}
                role="option"
                aria-selected={idx === selectedIndex}
                onClick={cmd.run}
                onMouseEnter={() => setSelectedIndex(idx)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 1.5,
                  minHeight: 40,
                  borderRadius: t.radii.sm,
                  cursor: 'pointer',
                  fontSize: t.typography.fontSize.regular,
                  letterSpacing: t.typography.tracking.regular,
                  color: idx === selectedIndex ? t.colors.textPrimary : t.colors.textSecondary,
                  bgcolor: idx === selectedIndex ? t.colors.active : 'transparent',
                }}
              >
                <span>{cmd.label}</span>
                {cmd.shortcut && <Kbd id={cmd.shortcut} />}
              </Box>
            ))
          )}
        </Box>
      </ModalDialog>
    </Modal>
  );
}

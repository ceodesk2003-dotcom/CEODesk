'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Modal, ModalDialog, Input, Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { getModKeyLabel, isEditableTarget, isModPressed } from '../../lib/keyboardShortcuts';

type Command = {
  id: string;
  label: string;
  shortcut?: string;
  run: () => void;
  show?: boolean;
};

/**
 * ⌘K (or Shift + Space): find any page or action.
 *
 * Global keys handled here:
 *   ⌘K / Shift+Space  open or close this palette
 *   C                 new task          ⌘E  report an error
 *   G then H/N/T/I    Home, Notifications, Teams, Issues
 *   /                 Ask GodsEye
 *   ⌘J Reports · ⌘I Issues · ⌘P Projects · ⌘D Docs · ⌘U Notifications
 */
export default function CommandPalette({
  open,
  onClose,
  onSelectView,
  onTriggerCreateIssue,
  onTriggerReportBug,
  onOpenInvite,
  onAskGodsEye,
  onSwitchWorkspace,
}: {
  open: boolean;
  onClose: (shouldOpen?: boolean) => void;
  onSelectView: (view: any) => void;
  onTriggerCreateIssue?: () => void;
  onTriggerReportBug?: () => void;
  onOpenInvite?: () => void;
  onAskGodsEye?: () => void;
  onSwitchWorkspace?: () => void;
}) {
  const { capabilities } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mod, setMod] = useState<'⌘' | 'Ctrl+'>('⌘');
  const gPressedAt = useRef(0);

  useEffect(() => {
    setMod(getModKeyLabel() === 'Cmd' ? '⌘' : 'Ctrl+');
  }, []);

  const canCreate = Boolean(capabilities?.canCreateIssue);
  const runsTeams = Boolean(capabilities?.isManager || capabilities?.isLead);
  const canGodsEye = Boolean(capabilities?.canUseGodsEye);

  useEffect(() => {
    const go = (view: string) => {
      onClose(false);
      onSelectView(view);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const editable = isEditableTarget(e.target);
      const plain = !e.metaKey && !e.ctrlKey && !e.altKey;

      // Open / close the palette
      if (
        (isModPressed(e) && e.key.toLowerCase() === 'k') ||
        (e.shiftKey && e.code === 'Space' && plain && !editable)
      ) {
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
        if (key === 'e' && canCreate && onTriggerReportBug) {
          e.preventDefault();
          onTriggerReportBug();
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

      // Single keys: only when not typing.
      if (editable || !plain || e.shiftKey) return;
      const key = e.key.toLowerCase();

      if (Date.now() - gPressedAt.current < 900) {
        gPressedAt.current = 0;
        const target = { h: 'home', n: 'notifications', t: 'teams', i: 'issues' }[key];
        if (target) {
          e.preventDefault();
          go(target);
        }
        return;
      }
      if (key === 'g') {
        gPressedAt.current = Date.now();
        return;
      }
      if (key === 'c' && canCreate && onTriggerCreateIssue) {
        e.preventDefault();
        onTriggerCreateIssue();
        return;
      }
      if (e.key === '/' && canGodsEye && onAskGodsEye) {
        e.preventDefault();
        onAskGodsEye();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, onSelectView, onTriggerCreateIssue, onTriggerReportBug, onAskGodsEye, canCreate, runsTeams, canGodsEye]);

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
      { id: 'home', label: 'Home', shortcut: 'G H', run: view('home') },
      { id: 'create_issue', label: 'New task', shortcut: 'C', run: action(onTriggerCreateIssue), show: canCreate },
      { id: 'report_bug', label: 'Report an error', shortcut: `${mod}E`, run: action(onTriggerReportBug), show: canCreate },
      { id: 'notifications', label: 'Notifications', shortcut: 'G N', run: view('notifications') },
      { id: 'teams', label: 'Teams', shortcut: 'G T', run: view('teams') },
      { id: 'issues', label: 'Tasks', shortcut: 'G I', run: view('issues') },
      { id: 'projects', label: 'Projects', shortcut: `${mod}P`, run: view('projects'), show: runsTeams },
      { id: 'eod', label: 'Reports', shortcut: `${mod}J`, run: view('eod') },
      { id: 'documents', label: 'Docs', shortcut: `${mod}D`, run: view('documents') },
      { id: 'godseye', label: 'Ask GodsEye', shortcut: '/', run: action(onAskGodsEye), show: canGodsEye && Boolean(onAskGodsEye) },
      { id: 'team', label: 'People', run: view('team'), show: Boolean(capabilities?.canManageWorkspace) },
      { id: 'invite', label: 'Invite people', run: action(onOpenInvite), show: Boolean(capabilities?.canManageWorkspace) },
      { id: 'switch', label: 'Switch workspace', run: action(onSwitchWorkspace), show: Boolean(onSwitchWorkspace) },
    ];
    return list.filter((c) => c.show !== false);
  }, [onClose, onSelectView, onTriggerCreateIssue, onTriggerReportBug, onAskGodsEye, onOpenInvite, onSwitchWorkspace, canCreate, runsTeams, canGodsEye, capabilities?.canManageWorkspace, mod]);

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <Modal open={open} onClose={() => onClose(false)}>
      <ModalDialog
        aria-label="Go to"
        sx={{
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
            '&:hover, &.Mui-focused': { borderColor: 'transparent' },
          }}
        />
        <Box role="listbox" sx={{ overflowY: 'auto', px: 1, pb: 1 }}>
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
                {cmd.shortcut && (
                  <Typography
                    component="span"
                    sx={{ fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary, fontVariantNumeric: 'tabular-nums' }}
                  >
                    {cmd.shortcut}
                  </Typography>
                )}
              </Box>
            ))
          )}
        </Box>
      </ModalDialog>
    </Modal>
  );
}

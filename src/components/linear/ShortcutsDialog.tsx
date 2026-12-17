'use client';

import React from 'react';
import { Box, Modal, ModalClose, ModalDialog, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import Kbd from '../ui/Kbd';
import type { ShortcutId } from '../../lib/keyboardShortcuts';

type Entry = { id: ShortcutId; label: string; show?: boolean };

/** Every shortcut, in one list. Opened with "?" or from the account menu. */
export default function ShortcutsDialog({
  open,
  onClose,
  canCreate,
  runsTeams,
  canGodsEye,
  hidden = [],
}: {
  open: boolean;
  onClose: () => void;
  canCreate: boolean;
  runsTeams: boolean;
  canGodsEye: boolean;
  /** Places that aren't open yet (a new workspace's first steps). */
  hidden?: string[];
}) {
  const open_ = (view: string) => !hidden.includes(view);
  const all: { title: string; items: Entry[] }[] = [
    {
      title: 'Anywhere',
      items: [
        { id: 'palette', label: 'Search pages and actions' },
        { id: 'shortcuts', label: 'Show these shortcuts' },
      ],
    },
    {
      title: 'Go to',
      items: [
        { id: 'home', label: 'Home' },
        { id: 'notifications', label: 'Notifications', show: open_('notifications') },
        { id: 'tasks', label: 'Tasks', show: open_('issues') },
        { id: 'teams', label: 'Teams', show: open_('teams') },
        { id: 'projects', label: 'Projects', show: runsTeams && open_('projects') },
        { id: 'reports', label: 'Reports', show: open_('eod') },
        { id: 'docs', label: 'Docs' },
        { id: 'godseye', label: 'Ask GodsEye', show: canGodsEye && open_('godseye') },
      ],
    },
    {
      title: 'Create',
      items: [
        { id: 'newTask', label: 'New task', show: canCreate && open_('issues') },
        { id: 'reportError', label: 'Report an error', show: canCreate && open_('issues') },
      ],
    },
  ];
  const sections = all
    .map((s) => ({ ...s, items: s.items.filter((i) => i.show !== false) }))
    .filter((s) => s.items.length > 0);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalDialog aria-labelledby="shortcuts-title" sx={{ width: 420, maxWidth: '92vw', p: 4 }}>
        <ModalClose />
        <Typography
          id="shortcuts-title"
          component="h2"
          sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
        >
          Keyboard shortcuts
        </Typography>
        <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
          Single letters work when you’re not typing in a box.
        </Typography>
        <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 3.5, overflowY: 'auto' }}>
          {sections.map((s) => (
            <Box key={s.title} component="section" aria-label={s.title}>
              <Typography sx={{ mb: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>{s.title}</Typography>
              <Box component="dl" sx={{ m: 0 }}>
                {s.items.map((i) => (
                  <Box key={i.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3, minHeight: 34 }}>
                    <Box component="dt" sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textSecondary }}>{i.label}</Box>
                    <Box component="dd" sx={{ m: 0 }}><Kbd id={i.id} sx={{ '@media (hover: none)': {} }} /></Box>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </ModalDialog>
    </Modal>
  );
}

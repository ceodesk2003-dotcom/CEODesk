'use client';

import React, { useState } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../../theme/linearTheme';

export const DEMO_BAR_HEIGHT = 40;

export type DemoRole = 'ceo' | 'lead' | 'member';

const ROLE_TEXT: Record<DemoRole, string> = {
  ceo: 'You are the CEO.',
  lead: 'You lead Vision AI.',
  member: 'You are an engineer in Vision AI.',
};

const wordSx = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 32,
  px: 0.75,
  border: 0,
  bgcolor: 'transparent',
  font: 'inherit',
  fontSize: t.typography.fontSize.small,
  color: t.colors.textTertiary,
  cursor: 'pointer',
  borderRadius: '4px',
  transition: `color ${t.motion.fast} ease`,
  '@media (hover: hover)': { '&:hover:not(:disabled)': { color: t.colors.textPrimary } },
  '&:disabled': { cursor: 'default' },
  '&[aria-current="true"]': { color: t.colors.textPrimary },
  '&:focus-visible': { outline: `1px solid ${t.colors.textSecondary}`, outlineOffset: 1 },
} as const;

/**
 * The line above the demo company: what it is, the visitor's role, and the way
 * out. The role is fixed for the visit: there is no switching inside, so the
 * picture the visitor builds comes from one seat.
 */
export default function DemoBar({ current, onLeave }: { current: DemoRole | null; onLeave: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);

  const leave = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onLeave();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      component="aside"
      aria-label="Demo"
      sx={{
        height: DEMO_BAR_HEIGHT,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: { xs: 1.5, md: 3 },
        borderBottom: `1px solid ${t.colors.borderSubtle}`,
        bgcolor: t.colors.canvas,
        fontSize: t.typography.fontSize.small,
        whiteSpace: 'nowrap',
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}
    >
      <Typography sx={{ fontSize: 'inherit', color: t.colors.textSecondary, display: { xs: 'none', md: 'block' } }}>
        Demo company. Changes reset every night.
      </Typography>
      {current && (
        <Typography sx={{ fontSize: 'inherit', color: t.colors.textPrimary, ml: { md: 'auto' } }}>{ROLE_TEXT[current]}</Typography>
      )}
      <Box component="button" type="button" disabled={busy} onClick={() => void leave()} sx={{ ...wordSx, ml: { xs: 'auto', md: 0 } }}>
        Leave demo
      </Box>
    </Box>
  );
}

'use client';

import React, { useState } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../../theme/linearTheme';

export const DEMO_BAR_HEIGHT = 40;

export type DemoRole = 'ceo' | 'lead' | 'member';

const ROLES: { role: DemoRole; label: string }[] = [
  { role: 'ceo', label: 'CEO' },
  { role: 'lead', label: 'Team lead' },
  { role: 'member', label: 'Member' },
];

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
 * The line above the demo company: what it is, who you are in it, and the
 * way out. Switching person signs in as that person and reloads the app.
 */
export default function DemoBar({ current, onLeave }: { current: DemoRole | null; onLeave: () => Promise<void> }) {
  const [busy, setBusy] = useState<DemoRole | 'leave' | null>(null);
  const [error, setError] = useState('');

  const switchTo = async (role: DemoRole) => {
    if (busy || role === current) return;
    setBusy(role);
    setError('');
    try {
      const res = await fetch('/api/demo/enter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 401 && body?.needsPassword) {
        // The 8-hour pass ran out: ask for the password again.
        window.location.assign(`/demo?as=${role}`);
        return;
      }
      if (!res.ok || !body?.workspaceId) throw new Error(body?.error || 'The demo couldn’t switch. Try again.');
      window.sessionStorage.setItem('lastWorkspaceId', body.workspaceId);
      window.location.assign(`/workspace/${body.workspaceId}`);
    } catch (err: any) {
      setError(err?.message || 'The demo couldn’t switch. Try again.');
      setBusy(null);
    }
  };

  const leave = async () => {
    if (busy) return;
    setBusy('leave');
    try {
      await onLeave();
    } finally {
      setBusy(null);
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
      <Box role="group" aria-label="View as" sx={{ display: 'flex', alignItems: 'center', ml: { md: 'auto' } }}>
        <Typography sx={{ fontSize: 'inherit', color: t.colors.textTertiary, mr: 0.5 }}>View as</Typography>
        {ROLES.map(({ role, label }) => (
          <Box
            key={role}
            component="button"
            type="button"
            aria-current={role === current ? 'true' : undefined}
            disabled={Boolean(busy)}
            onClick={() => void switchTo(role)}
            sx={wordSx}
          >
            {busy === role ? 'Opening…' : label}
          </Box>
        ))}
      </Box>
      {error && (
        <Typography role="alert" sx={{ fontSize: 'inherit', color: t.colors.risk }}>
          {error}
        </Typography>
      )}
      <Box component="button" type="button" disabled={Boolean(busy)} onClick={() => void leave()} sx={{ ...wordSx, ml: { xs: 'auto', md: 0 } }}>
        {busy === 'leave' ? 'Leaving…' : 'Leave demo'}
      </Box>
    </Box>
  );
}

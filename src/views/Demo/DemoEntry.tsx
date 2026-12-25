'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, FormControl, FormLabel, Input, Typography } from '@mui/joy';
import { useNavigate } from '../../utils/navigation';
import AuthLayout from '../../components/auth/AuthLayout';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';

type Role = 'ceo' | 'lead' | 'member';

const PEOPLE: { role: Role; label: string; who: string }[] = [
  { role: 'ceo', label: 'CEO', who: 'Runs the company. Sees all of it.' },
  { role: 'lead', label: 'Team lead', who: 'Leads Vision AI. Sees the team and its projects.' },
  { role: 'member', label: 'Member', who: 'An engineer in Vision AI. Sees only their own work.' },
];

/**
 * The door to the demo company. Choose a role, give the demo password, and the
 * app opens in that role. The role is kept for the whole visit: there is no
 * switching inside, so the visitor's picture comes from one seat.
 */
export default function DemoEntry() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('ceo');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Coming back from the app to switch person (the pass ran out): keep the choice.
  useEffect(() => {
    const as = new URLSearchParams(window.location.search).get('as');
    if (as === 'ceo' || as === 'lead' || as === 'member') setRole(as);
  }, []);

  const open = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/demo/enter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, password }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body?.workspaceId) {
        setError(body?.error || 'The demo couldn’t open. Try again in a moment.');
        setBusy(false);
        return;
      }
      window.sessionStorage.setItem('lastWorkspaceId', body.workspaceId);
      // A full load, so the app starts fresh as the new person.
      window.location.assign(`/workspace/${body.workspaceId}`);
    } catch {
      setError('The demo couldn’t open. Check your connection and try again.');
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Try the demo"
      intro="Drishti Labs is a sample company of 12 people building camera software for traffic police. Use it as you would your own. Every change is undone at midnight, India time."
      error={error}
      onBack={() => navigate('/')}
      width={440}
    >
      <Box component="form" onSubmit={open} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Box role="radiogroup" aria-label="Open the demo as" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography sx={{ mb: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>Your role</Typography>
          {PEOPLE.map((p) => {
            const checked = role === p.role;
            return (
              <Box
                key={p.role}
                component="label"
                sx={{
                  display: 'flex',
                  gap: 1.5,
                  py: 1.25,
                  cursor: 'pointer',
                  '&:has(input:focus-visible)': { outline: `1px solid ${t.colors.textSecondary}`, outlineOffset: 4, borderRadius: '2px' },
                }}
              >
                <input
                  type="radio"
                  name="demo-role"
                  value={p.role}
                  checked={checked}
                  onChange={() => setRole(p.role)}
                  style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
                />
                <Box
                  aria-hidden
                  sx={{
                    mt: '7px',
                    width: 8,
                    height: 8,
                    flexShrink: 0,
                    borderRadius: '50%',
                    border: `1px solid ${checked ? t.colors.textPrimary : t.colors.textTertiary}`,
                    bgcolor: checked ? t.colors.textPrimary : 'transparent',
                    transition: `background-color ${t.motion.fast} ease, border-color ${t.motion.fast} ease`,
                  }}
                />
                <Box>
                  <Typography sx={{ fontSize: t.typography.fontSize.regular, color: checked ? t.colors.textPrimary : t.colors.textSecondary }}>
                    {p.label}
                  </Typography>
                  <Typography sx={{ mt: 0.25, fontSize: t.typography.fontSize.small, lineHeight: 1.5, color: t.colors.textTertiary }}>
                    {p.who}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>

        <FormControl>
          <FormLabel sx={{ mb: 1, fontSize: t.typography.fontSize.small, fontWeight: t.typography.weights.normal, color: t.colors.textTertiary }}>
            Demo password
          </FormLabel>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
            sx={{ minHeight: 44, fontSize: t.typography.fontSize.regular }}
          />
        </FormControl>

        <Button type="submit" loading={busy} fullWidth sx={{ ...primaryButtonSx, minHeight: 44, fontSize: t.typography.fontSize.regular }}>
          Open the demo
        </Button>
      </Box>
    </AuthLayout>
  );
}

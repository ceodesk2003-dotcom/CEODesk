'use client';

import React from 'react';
import Link from 'next/link';
import { Box, Button, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';

export type AuthNavItem = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

// Same grid as the landing page and Home: a nav column at the left edge,
// content starting a third of the way across. One column on small screens.
const NARROW = '@media (max-width: 960px)';
const PHONE = '@media (max-width: 520px)';

const navItemSx = {
  display: 'flex',
  alignItems: 'center',
  minHeight: 32,
  p: 0,
  border: 0,
  bgcolor: 'transparent',
  font: 'inherit',
  fontSize: 17,
  letterSpacing: '-0.013em',
  color: t.colors.textTertiary,
  cursor: 'pointer',
  textAlign: 'left',
  transition: `color ${t.motion.fast} ease`,
  '@media (hover: hover)': { '&:hover:not(:disabled)': { color: t.colors.textPrimary } },
  '&:disabled': { cursor: 'default', opacity: 0.6 },
  '&:focus-visible': { outline: `1px solid ${t.colors.textSecondary}`, outlineOffset: 4, borderRadius: '2px' },
  [NARROW]: { fontSize: 15, minHeight: 44 },
} as const;

/**
 * The frame for every screen before the app: signing in, signing up, setting
 * up a profile, creating or choosing a workspace. The name and a few words to
 * move on the left, one heading, one sentence, one action.
 */
export default function AuthLayout({
  title,
  intro,
  error,
  children,
  footer,
  onBack,
  navItems = [],
  width = 400,
  legal = false,
}: {
  title: string;
  intro?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onBack?: () => void;
  /** Extra words in the nav after Back, such as Sign out. */
  navItems?: AuthNavItem[];
  /** Width of the content column. */
  width?: number;
  /** Show that continuing means agreeing to the Terms and the Privacy Policy (sign-in, sign-up). */
  legal?: boolean;
}) {
  const items: AuthNavItem[] = [...(onBack ? [{ label: 'Back', onClick: onBack }] : []), ...navItems];
  return (
    <Box component="main" sx={{ minHeight: '100dvh', bgcolor: t.colors.canvas, color: t.colors.textPrimary }}>
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          position: 'fixed',
          top: 116,
          left: 80,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 2,
          [NARROW]: { position: 'static', flexDirection: 'row', alignItems: 'center', gap: 3, px: 4, pt: 4 },
          [PHONE]: { px: 3, pt: 2.5 },
        }}
      >
        <Typography
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            minHeight: 32,
            fontSize: 17,
            letterSpacing: '-0.013em',
            color: t.colors.textPrimary,
            [NARROW]: { mr: 'auto', fontSize: 15, minHeight: 44 },
          }}
        >
          <Box
            component="img"
            src="/ceodesk-logo.png"
            alt=""
            aria-hidden
            sx={{ width: 28, height: 28, borderRadius: '7px', flexShrink: 0, display: 'block' }}
          />
          CEODesk
        </Typography>
        {items.map((item) => (
          <Box key={item.label} component="button" type="button" onClick={item.onClick} disabled={item.disabled} sx={navItemSx}>
            {item.label}
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          ml: '34vw',
          pt: '120px',
          pr: 10,
          pb: 20,
          [NARROW]: { ml: 0, pt: 9, px: 4, pb: 15 },
          [PHONE]: { pt: 7, px: 3, pb: 12 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: width }}>
          <Typography
            component="h1"
            sx={{
              fontSize: 40,
              fontWeight: 380,
              letterSpacing: '-0.022em',
              lineHeight: 1.15,
              color: '#dddddd',
              textWrap: 'balance',
              [PHONE]: { fontSize: 28 },
            }}
          >
            {title}
          </Typography>
          {intro && (
            <Typography sx={{ mt: 2, fontSize: 17, lineHeight: 1.55, letterSpacing: '-0.013em', color: t.colors.textSecondary }}>
              {intro}
            </Typography>
          )}
          {error && (
            <Typography role="alert" sx={{ mt: 2, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.risk }}>
              {error}
            </Typography>
          )}
          <Box sx={{ mt: 5 }}>{children}</Box>
          {footer && (
            <Box sx={{ mt: 3, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              {footer}
            </Box>
          )}
          {legal && (
            <Typography
              sx={{
                mt: 6,
                fontSize: t.typography.fontSize.small,
                lineHeight: 1.6,
                color: t.colors.textTertiary,
                '& a': { color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 },
                '@media (hover: hover)': { '& a:hover': { color: t.colors.textPrimary } },
                '& a:focus-visible': { outline: `1px solid ${t.colors.textSecondary}`, outlineOffset: 2, borderRadius: '2px' },
              }}
            >
              By continuing with Google, you agree to the <Link href="/terms">Terms of Service</Link> and the{' '}
              <Link href="/privacy">Privacy Policy</Link>.
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}

/** The one way in: Google. */
export function GoogleButton({
  children,
  loading,
  disabled,
  onClick,
  plain,
}: {
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
  /** Same button without the Google mark, for a step that doesn't sign in. */
  plain?: boolean;
}) {
  return (
    <Button
      type="button"
      fullWidth
      loading={loading}
      disabled={disabled}
      onClick={onClick}
      startDecorator={!loading && !plain ? <img style={{ width: 16, height: 16 }} src="/google.png" alt="" /> : undefined}
      sx={{ ...primaryButtonSx, minHeight: 44, fontSize: t.typography.fontSize.regular, gap: 0.5 }}
    >
      {children}
    </Button>
  );
}

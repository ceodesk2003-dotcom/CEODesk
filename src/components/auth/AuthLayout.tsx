'use client';

import React from 'react';
import { Box, Button, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';

/**
 * The frame for signing in and signing up: the name, one heading, one
 * sentence, one action, and a way to the other screen.
 */
export default function AuthLayout({
  title,
  intro,
  error,
  children,
  footer,
  onBack,
}: {
  title: string;
  intro?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onBack?: () => void;
}) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: t.colors.canvas,
        px: { xs: 2.5, md: 6, lg: 10 },
        py: { xs: 2.5, md: 4 },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
        <Typography sx={{ fontSize: t.typography.fontSize.regular, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.regular, color: t.colors.textPrimary }}>
          CEODesk
        </Typography>
        {onBack && (
          <TextButton onClick={onBack} sx={{ mr: -1 }}>
            Back
          </TextButton>
        )}
      </Box>

      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', py: 6 }}>
        <Box sx={{ width: '100%', maxWidth: 400, mx: { xs: 0, sm: 'auto' } }}>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: '1.5rem', md: t.typography.fontSize.lead },
              fontWeight: t.typography.weights.normal,
              letterSpacing: t.typography.tracking.lead,
              lineHeight: t.typography.lineHeight.tight,
              color: t.colors.textPrimary,
            }}
          >
            {title}
          </Typography>
          {intro && (
            <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.regular, lineHeight: 1.55, color: t.colors.textTertiary }}>
              {intro}
            </Typography>
          )}
          {error && (
            <Typography role="alert" sx={{ mt: 2, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.risk }}>
              {error}
            </Typography>
          )}
          <Box sx={{ mt: 4 }}>{children}</Box>
          {footer && (
            <Box sx={{ mt: 3, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              {footer}
            </Box>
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
}: {
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      fullWidth
      loading={loading}
      disabled={disabled}
      onClick={onClick}
      startDecorator={!loading ? <img style={{ width: 16, height: 16 }} src="/google.png" alt="" /> : undefined}
      sx={{ ...primaryButtonSx, minHeight: 44, fontSize: t.typography.fontSize.regular, gap: 0.5 }}
    >
      {children}
    </Button>
  );
}

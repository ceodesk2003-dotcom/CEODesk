'use client';

import React from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import TextButton from './TextButton';

/**
 * One sentence about why the space is empty, and at most one next step.
 */
export default function EmptyState({
  children,
  actionLabel,
  onAction,
  sx,
}: {
  children: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  sx?: object;
}) {
  return (
    <Box sx={{ py: 1.5, ...sx }}>
      <Typography
        sx={{
          fontSize: t.typography.fontSize.body,
          letterSpacing: t.typography.tracking.body,
          color: t.colors.textTertiary,
        }}
      >
        {children}
      </Typography>
      {actionLabel && onAction && (
        <TextButton onClick={onAction} sx={{ mt: 1, ml: -1 }}>
          {actionLabel}
        </TextButton>
      )}
    </Box>
  );
}

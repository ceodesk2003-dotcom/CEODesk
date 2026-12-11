'use client';

import React from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';

/**
 * A quiet section: a small grey label, then its content. No box, no rule.
 * Space between sections does the separating.
 */
export default function Section({
  label,
  action,
  children,
  id,
  sx,
}: {
  label: React.ReactNode;
  /** Optional quiet action shown at the right of the label. */
  action?: React.ReactNode;
  children: React.ReactNode;
  id?: string;
  sx?: object;
}) {
  const headingId = id ? `${id}-label` : undefined;
  return (
    <Box component="section" aria-labelledby={headingId} sx={{ mt: { xs: 10, md: 14 }, ...sx }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 2 }}>
        <Typography
          id={headingId}
          component="h2"
          sx={{
            fontSize: t.typography.fontSize.regular,
            fontWeight: t.typography.weights.normal,
            letterSpacing: t.typography.tracking.regular,
            color: t.colors.textTertiary,
          }}
        >
          {label}
        </Typography>
        {action}
      </Box>
      {children}
    </Box>
  );
}

'use client';

import React from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';

export type RowMark = 'done' | 'reported' | 'risk' | 'plan' | 'none';

const markSx: Record<RowMark, object> = {
  done: { bgcolor: t.colors.done },
  reported: { border: `1px solid ${t.colors.textTertiary}` },
  risk: { bgcolor: t.colors.risk },
  plan: { bgcolor: t.colors.textIdle },
  none: { visibility: 'hidden' },
};

/**
 * One line of work: a small mark, a title, a grey line of facts, and an
 * optional word on the right. The whole row is one button.
 *
 * On wide screens the mark hangs in the margin so titles line up with the
 * text above them (set `hang`).
 */
export default function Row({
  mark = 'none',
  title,
  meta,
  side,
  onClick,
  hang = true,
  ariaLabel,
}: {
  mark?: RowMark;
  title: React.ReactNode;
  /** Short facts, shown in order with space between them. */
  meta?: React.ReactNode[];
  side?: React.ReactNode;
  onClick?: () => void;
  hang?: boolean;
  ariaLabel?: string;
}) {
  const facts = (meta || []).filter((m) => m !== null && m !== undefined && m !== false && m !== '');
  return (
    <Box
      component={onClick ? 'button' : 'div'}
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={ariaLabel}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '12px 1fr', sm: '12px 1fr auto' },
        alignItems: 'baseline',
        columnGap: 1.5,
        width: { xs: 'calc(100% + 32px)', md: hang ? 'calc(100% + 56px)' : 'calc(100% + 32px)' },
        ml: { xs: -2, md: hang ? -5 : -2 },
        px: 2,
        py: 2,
        border: 'none',
        borderRadius: t.radii.sm,
        bgcolor: 'transparent',
        color: 'inherit',
        font: 'inherit',
        textAlign: 'left',
        cursor: onClick ? 'pointer' : 'default',
        transition: `background-color ${t.motion.fast} ease`,
        '@media (hover: hover)': onClick ? { '&:hover': { bgcolor: t.colors.subtle } } : {},
        '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
      }}
    >
      <Box
        aria-hidden
        sx={{ width: 6, height: 6, borderRadius: '50%', transform: 'translateY(-2px)', ...markSx[mark] }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: t.typography.fontSize.body,
            letterSpacing: t.typography.tracking.body,
            lineHeight: 1.4,
            color: t.colors.textPrimary,
            overflowWrap: 'anywhere',
          }}
        >
          {title}
        </Typography>
        {facts.length > 0 && (
          <Box
            sx={{
              mt: 0.875,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              columnGap: 2.5,
              rowGap: 0.5,
              lineHeight: 1.5,
              fontSize: t.typography.fontSize.small,
              letterSpacing: t.typography.tracking.small,
              color: t.colors.textTertiary,
            }}
          >
            {facts.map((fact, i) => (
              <span key={i}>{fact}</span>
            ))}
          </Box>
        )}
      </Box>
      {side && (
        <Typography
          sx={{
            display: { xs: 'none', sm: 'block' },
            fontSize: t.typography.fontSize.small,
            letterSpacing: t.typography.tracking.small,
            color: t.colors.textTertiary,
            whiteSpace: 'nowrap',
          }}
        >
          {side}
        </Typography>
      )}
    </Box>
  );
}

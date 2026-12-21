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
 * With `actions` (small buttons such as "New date · Done"), the actions sit
 * where `side` would be, on top of the row: the row still opens on a click
 * anywhere else, and no button sits inside another. On phones they go under
 * the facts.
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
  actions,
}: {
  mark?: RowMark;
  title: React.ReactNode;
  /** Short facts, shown in order with space between them. */
  meta?: React.ReactNode[];
  side?: React.ReactNode;
  onClick?: () => void;
  hang?: boolean;
  ariaLabel?: string;
  /** Buttons for this row's own decisions. Replaces `side`. */
  actions?: React.ReactNode;
}) {
  const facts = (meta || []).filter((m) => m !== null && m !== undefined && m !== false && m !== '');
  if (actions) {
    return (
      <Box
        sx={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: { xs: '12px 1fr', sm: '12px 1fr auto' },
          alignItems: 'baseline',
          columnGap: 1.5,
          width: { xs: 'calc(100% + 32px)', md: hang ? 'calc(100% + 56px)' : 'calc(100% + 32px)' },
          ml: { xs: -2, md: hang ? -5 : -2 },
          px: 2,
          py: 2,
          borderRadius: t.radii.sm,
          transition: `background-color ${t.motion.fast} ease`,
          '@media (hover: hover)': onClick ? { '&:hover': { bgcolor: t.colors.subtle } } : {},
          '&:has(> div > button.row-open:focus-visible)': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
        }}
      >
        <Box aria-hidden sx={{ width: 6, height: 6, borderRadius: '50%', transform: 'translateY(-2px)', ...markSx[mark] }} />
        <Box sx={{ minWidth: 0 }}>
          <Box
            component={onClick ? 'button' : 'div'}
            type={onClick ? 'button' : undefined}
            className="row-open"
            onClick={onClick}
            aria-label={ariaLabel}
            sx={{
              display: 'block',
              width: '100%',
              p: 0,
              border: 'none',
              bgcolor: 'transparent',
              color: 'inherit',
              font: 'inherit',
              textAlign: 'left',
              cursor: onClick ? 'pointer' : 'default',
              outline: 'none',
              // The whole row opens it; the actions sit above this layer.
              '&::after': { content: '""', position: 'absolute', inset: 0, borderRadius: t.radii.sm },
            }}
          >
            {titleAndFacts(title, facts)}
          </Box>
        </Box>
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            gridColumn: { xs: 2, sm: 3 },
            mt: { xs: 1, sm: 0 },
            ml: { xs: -1, sm: 0 },
            mr: { sm: -1 },
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            whiteSpace: 'nowrap',
          }}
        >
          {actions}
        </Box>
      </Box>
    );
  }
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
      <Box sx={{ minWidth: 0 }}>{titleAndFacts(title, facts)}</Box>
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

function titleAndFacts(title: React.ReactNode, facts: React.ReactNode[]) {
  return (
    <>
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
    </>
  );
}

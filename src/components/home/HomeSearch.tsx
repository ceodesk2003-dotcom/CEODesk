'use client';

import React from 'react';
import { Box } from '@mui/joy';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { linearTokens as t } from '../../theme/linearTheme';
import Kbd from '../ui/Kbd';
import { useTypedExamples } from '../../lib/search/useTypedExamples';
import { SEARCH_EXAMPLES } from '../../lib/search/examples';

/**
 * Search, first thing on Home. It types out example searches ("blocked tasks",
 * "reports from yesterday") to show what it can find. Clicking it opens the
 * same search as ⌘K.
 */
export default function HomeSearch({
  paused,
  onOpen,
}: {
  /** True while the search is open, so the examples don't type behind it. */
  paused: boolean;
  onOpen: () => void;
}) {
  const typed = useTypedExamples(SEARCH_EXAMPLES, !paused);

  return (
    <Box
      component="button"
      type="button"
      onClick={onOpen}
      aria-label="Search tasks, people, messages, reports, docs and pages"
      sx={{
        all: 'unset',
        boxSizing: 'border-box',
        mt: { xs: 4, md: 5 },
        width: '100%',
        maxWidth: 640,
        height: 48,
        px: 0.5,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        cursor: 'text',
        borderBottom: `1px solid ${t.colors.borderSubtle}`,
        color: t.colors.textTertiary,
        transition: 'border-color 160ms ease',
        '&:hover': { borderColor: t.colors.borderMedium },
        '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 4, borderRadius: t.radii.r4 },
      }}
    >
      <SearchRounded aria-hidden sx={{ fontSize: 18, flexShrink: 0 }} />
      <Box
        component="span"
        aria-hidden
        sx={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          fontSize: t.typography.fontSize.body,
          letterSpacing: t.typography.tracking.body,
        }}
      >
        {typed || 'Search'}
        {/* A thin caret, as if someone were typing. */}
        <Box
          component="span"
          sx={{
            display: 'inline-block',
            width: '1px',
            height: '1.1em',
            ml: '2px',
            verticalAlign: '-0.15em',
            bgcolor: t.colors.textSecondary,
            animation: 'homeSearchCaret 1.1s steps(1) infinite',
            '@keyframes homeSearchCaret': { '0%, 50%': { opacity: 1 }, '50.01%, 100%': { opacity: 0 } },
            '@media (prefers-reduced-motion: reduce)': { display: 'none' },
          }}
        />
      </Box>
      <Kbd id="palette" />
    </Box>
  );
}

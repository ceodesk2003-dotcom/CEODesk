'use client';

import React, { useRef, useState } from 'react';
import { Box } from '@mui/joy';
import SearchRounded from '@mui/icons-material/SearchRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { linearTokens as t } from '../../theme/linearTheme';
import { useTypedExamples } from '../../lib/search/useTypedExamples';
import { SEARCH_EXAMPLES } from '../../lib/search/examples';

/**
 * Search, first thing on Home. You type here and the area below answers at
 * once — a task list, a button to create something, or an answer from GodsEye.
 * While it's empty it types out example searches ("blocked tasks", "reports
 * from yesterday") to show what it understands. Esc or the × clears it.
 */
export default function HomeSearch({
  value,
  onChange,
  onClear,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  /** Enter: a hook for a later layer; today the slot already answers live. */
  onSubmit?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Examples type themselves only while the box is empty and not in use.
  const typed = useTypedExamples(SEARCH_EXAMPLES, !value && !focused);
  const hasValue = value.length > 0;

  return (
    <Box
      onClick={() => inputRef.current?.focus()}
      sx={{
        mt: { xs: 4, md: 5 },
        width: '100%',
        maxWidth: 640,
        height: 48,
        px: 0.5,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        cursor: 'text',
        borderBottom: `1px solid ${focused ? t.colors.borderMedium : t.colors.borderSubtle}`,
        color: t.colors.textTertiary,
        transition: 'border-color 160ms ease',
        '&:hover': { borderColor: t.colors.borderMedium },
      }}
    >
      <SearchRounded aria-hidden sx={{ fontSize: 18, flexShrink: 0 }} />
      <Box
        component="input"
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'Escape' && hasValue) {
            e.preventDefault();
            e.stopPropagation();
            onClear();
          } else if (e.key === 'Enter') {
            e.preventDefault();
            onSubmit?.();
          }
        }}
        placeholder={typed ? `${typed}` : 'Search tasks, people, reports, docs…'}
        aria-label="Search tasks, people, messages, reports, docs and pages"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        sx={{
          all: 'unset',
          flex: 1,
          minWidth: 0,
          height: '100%',
          fontSize: t.typography.fontSize.body,
          letterSpacing: t.typography.tracking.body,
          color: t.colors.textPrimary,
          '&::placeholder': { color: t.colors.textTertiary, opacity: 1 },
        }}
      />
      {hasValue && (
        <Box
          component="button"
          type="button"
          aria-label="Clear search"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onClear();
            inputRef.current?.focus();
          }}
          sx={{
            all: 'unset',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            width: 24,
            height: 24,
            borderRadius: '50%',
            cursor: 'pointer',
            color: t.colors.textTertiary,
            transition: 'color 160ms ease, background-color 160ms ease',
            '&:hover': { color: t.colors.textPrimary, bgcolor: t.colors.hover },
            '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
          }}
        >
          <CloseRounded sx={{ fontSize: 16 }} />
        </Box>
      )}
    </Box>
  );
}

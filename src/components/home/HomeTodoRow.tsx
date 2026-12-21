'use client';

import React from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import type { PersonalTodo } from '../../lib/supabaseService';

/**
 * One of your own to-dos in Home's "Today": a round mark to tick it done, the
 * title (opens the To-do page), and its task if it has one. Laid out like the
 * other Home rows so the titles line up. A to-do ticked today stays for the
 * day, filled and struck through; a second click opens it again.
 */
export default function HomeTodoRow({
  todo,
  late,
  dateLabel,
  task,
  onToggle,
  onOpenList,
  onOpenTask,
}: {
  todo: PersonalTodo;
  late: boolean;
  dateLabel: string;
  task?: any;
  onToggle: () => void;
  onOpenList: () => void;
  onOpenTask: (task: any) => void;
}) {
  const done = Boolean(todo.done_at);
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '16px 1fr',
        alignItems: 'baseline',
        columnGap: 1.25,
        width: { xs: 'calc(100% + 32px)', md: 'calc(100% + 56px)' },
        ml: { xs: -2, md: '-42px' },
        px: 2,
        py: 2,
        borderRadius: t.radii.sm,
      }}
    >
      <Box
        component="button"
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? `Mark “${todo.title}” not done` : `Mark “${todo.title}” done`}
        onClick={onToggle}
        sx={{
          width: 14,
          height: 14,
          p: 0,
          borderRadius: '50%',
          border: `1.5px solid ${done ? t.colors.done : t.colors.textTertiary}`,
          bgcolor: done ? t.colors.done : 'transparent',
          cursor: 'pointer',
          transform: 'translateY(1px)',
          transition: 'border-color 120ms ease, background-color 120ms ease',
          '@media (hover: hover)': { '&:hover': { borderColor: t.colors.done } },
          '&:active': { transform: 'translateY(1px) scale(0.92)' },
          '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Box
          component="button"
          type="button"
          onClick={onOpenList}
          sx={{
            display: 'block',
            p: 0,
            border: 0,
            background: 'none',
            textAlign: 'left',
            cursor: 'pointer',
            font: 'inherit',
            fontSize: t.typography.fontSize.body,
            letterSpacing: t.typography.tracking.body,
            lineHeight: 1.4,
            color: done ? t.colors.textTertiary : t.colors.textPrimary,
            textDecoration: done ? 'line-through' : 'none',
            textDecorationColor: t.colors.textTertiary,
            overflowWrap: 'anywhere',
            transition: 'color 160ms ease',
            '@media (hover: hover)': done ? {} : { '&:hover': { textDecoration: 'underline', textDecorationColor: t.colors.textTertiary, textUnderlineOffset: 3 } },
            '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
          }}
        >
          {todo.title}
        </Box>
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
          <Typography component="span" sx={{ fontSize: 'inherit', letterSpacing: 'inherit', color: late ? t.colors.risk : 'inherit' }}>
            {dateLabel}
          </Typography>
          {task && (
            <TextButton
              onClick={() => onOpenTask(task)}
              sx={{ minHeight: 'auto', px: 0, fontSize: 'inherit', color: t.colors.textTertiary }}
            >
              {task.issue_key} {task.title}
            </TextButton>
          )}
        </Box>
      </Box>
    </Box>
  );
}

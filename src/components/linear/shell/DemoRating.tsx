'use client';

import React, { useState } from 'react';
import { Box, Button, Modal, ModalDialog, Textarea, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../../theme/linearTheme';
import { supabase } from '../../../lib/supabaseClient';
import TextButton from '../../ui/TextButton';
import type { DemoRole } from './DemoBar';

/**
 * Before leaving the demo: how clear did the company become? Stored with the
 * person they played and an optional note; the visitor's name is not stored.
 */
export default function DemoRating({
  open,
  name,
  role,
  onStay,
  onLeave,
}: {
  open: boolean;
  name: string;
  role: DemoRole;
  onStay: () => void;
  onLeave: () => Promise<void>;
}) {
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState<'send' | 'leave' | null>(null);
  const [error, setError] = useState('');
  const titleId = React.useId();

  const send = async () => {
    if (!rating || busy) return;
    setBusy('send');
    setError('');
    const note = comment.trim().slice(0, 1000);
    const { error: failed } = await supabase.from('demo_feedback').insert({ role, rating, comment: note || null });
    if (failed) {
      setError('Your rating didn’t send. Try again, or leave without rating.');
      setBusy(null);
      return;
    }
    await onLeave();
  };

  const leave = async () => {
    if (busy) return;
    setBusy('leave');
    await onLeave();
  };

  return (
    <Modal open={open} onClose={() => !busy && onStay()}>
      <ModalDialog aria-labelledby={titleId} sx={{ width: 460, maxWidth: '92vw', p: 3, gap: 0 }}>
        <Typography
          id={titleId}
          component="h2"
          sx={{
            fontSize: t.typography.fontSize.large,
            fontWeight: t.typography.weights.medium,
            letterSpacing: t.typography.tracking.title,
            color: t.colors.textPrimary,
          }}
        >
          {name ? `${name}, how clear is the picture now?` : 'How clear is the picture now?'}
        </Typography>
        <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.textSecondary }}>
          How well do you understand what is going on at Drishti Labs?
        </Typography>

        <Box role="radiogroup" aria-label="How clear, from 1 to 5" sx={{ mt: 2.5, display: 'flex', gap: 1 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Box
              key={n}
              component="button"
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n}${n === 1 ? ', not at all' : n === 5 ? ', completely' : ''}`}
              onClick={() => setRating(n)}
              disabled={Boolean(busy)}
              sx={{
                flex: 1,
                minHeight: 44,
                border: `1px solid ${rating === n ? t.colors.textPrimary : t.colors.borderSubtle}`,
                borderRadius: '6px',
                bgcolor: rating === n ? t.colors.textPrimary : 'transparent',
                color: rating === n ? t.colors.canvas : t.colors.textSecondary,
                font: 'inherit',
                fontSize: t.typography.fontSize.regular,
                cursor: 'pointer',
                transition: `background-color ${t.motion.fast} ease, color ${t.motion.fast} ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1)`,
                '&:active:not(:disabled)': { transform: 'scale(0.97)' },
                '@media (hover: hover)': { '&:hover:not(:disabled)': { color: rating === n ? t.colors.canvas : t.colors.textPrimary } },
                '&:focus-visible': { outline: `1px solid ${t.colors.textSecondary}`, outlineOffset: 2 },
              }}
            >
              {n}
            </Box>
          ))}
        </Box>
        <Box sx={{ mt: 0.75, display: 'flex', justifyContent: 'space-between', fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
          <span>Not at all</span>
          <span>Completely</span>
        </Box>

        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What was hard to find? (optional)"
          minRows={2}
          maxRows={5}
          disabled={Boolean(busy)}
          slotProps={{ textarea: { maxLength: 1000, 'aria-label': 'What was hard to find? (optional)' } }}
          sx={{ mt: 2.5, fontSize: t.typography.fontSize.regular }}
        />

        {error && (
          <Typography role="alert" sx={{ mt: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.risk }}>
            {error}
          </Typography>
        )}

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <TextButton disabled={Boolean(busy)} onClick={leave}>
            {busy === 'leave' ? 'Leaving…' : 'Leave without rating'}
          </TextButton>
          <Button disabled={!rating || Boolean(busy)} onClick={send} sx={{ ...primaryButtonSx, minHeight: 36, px: 2 }}>
            {busy === 'send' ? 'Sending…' : 'Send and leave'}
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

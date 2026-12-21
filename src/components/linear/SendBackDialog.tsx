'use client';

import React, { useEffect, useState } from 'react';
import { Modal, ModalDialog, Typography, Button, Box, Input } from '@mui/joy';
import { linearTokens as t, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import { isMenuEscape } from '../ui/menuEscape';

/**
 * Asks once, when a reviewer sends a task back: "What needs to change?". The
 * answer is required: the owner needs it to do the work. The due date can be
 * moved in the same step; it starts on the task's current date.
 */
export default function SendBackDialog({
  open,
  taskLabel,
  dueDate,
  minDate,
  onSendBack,
  onCancel,
}: {
  open: boolean;
  /** "CEO-3 Verify the reset email" */
  taskLabel: string;
  /** The task's due date now (YYYY-MM-DD). */
  dueDate: string | null;
  /** The earliest new date that can be chosen (today, in your time zone). */
  minDate: string;
  /** Called only with a reason. `newDue` is set only when the date changed. */
  onSendBack: (reason: string, newDue: string | null) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState('');
  const [due, setDue] = useState(dueDate || '');
  const [tried, setTried] = useState(false);
  const titleId = React.useId();
  const errorId = React.useId();
  const dateId = React.useId();
  useEffect(() => {
    if (open) {
      setReason('');
      setDue(dueDate || '');
      setTried(false);
    }
  }, [open, dueDate]);
  const missing = tried && !reason.trim();
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(due) && due <= '2199-12-31';

  return (
    <Modal open={open} onClose={(event, why) => !isMenuEscape(event, why) && onCancel()}>
      <ModalDialog aria-labelledby={titleId} sx={{ width: 440, maxWidth: '92vw', p: 3, gap: 0 }}>
        <Typography
          id={titleId}
          component="h2"
          sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
        >
          What needs to change?
        </Typography>
        <Typography sx={{ mt: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {taskLabel}
        </Typography>
        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            if (!reason.trim()) {
              setTried(true);
              return;
            }
            onSendBack(reason.trim(), dateOk && due !== (dueDate || '') ? due : null);
          }}
        >
          <Input
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="For example: the reset email still shows the old logo"
            slotProps={{ input: { 'aria-required': true, 'aria-invalid': missing, 'aria-describedby': missing ? errorId : undefined } }}
            sx={{ ...quietFieldSx, mt: 2.5, ...(missing ? { boxShadow: `inset 0 -1px 0 ${t.colors.risk}` } : {}) }}
          />
          {missing ? (
            <Typography id={errorId} role="alert" sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.risk }}>
              Write what needs to change.
            </Typography>
          ) : (
            <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              The owner is told, and it’s saved on the task.
            </Typography>
          )}
          <Box sx={{ mt: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography component="label" htmlFor={dateId} sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              Due
            </Typography>
            <Input
              type="date"
              variant="plain"
              size="sm"
              value={due}
              onChange={(e) => e.target.value && setDue(e.target.value)}
              slotProps={{ input: { id: dateId, min: minDate, max: '2199-12-31' } }}
              sx={{ ...quietFieldSx, width: 150, colorScheme: 'dark', fontSize: t.typography.fontSize.small }}
            />
          </Box>
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
            <TextButton onClick={onCancel}>Cancel</TextButton>
            <Button size="sm" type="submit" sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
              Send back
            </Button>
          </Box>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

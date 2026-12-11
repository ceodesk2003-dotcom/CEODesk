'use client';

import React from 'react';
import { Modal, ModalDialog, Typography, Button, Box } from '@mui/joy';
import { linearTokens } from '../theme/linearTheme';
import TextButton from './ui/TextButton';

type ConfirmDialogProps = {
  open: boolean;
  /** Short question or action, e.g. "Delete project?" */
  title: string;
  /** What will happen, in plain words. Mention if it can't be undone. */
  children: React.ReactNode;
  /** Names the action exactly, e.g. "Delete project" — never "OK" or "Yes". */
  confirmLabel: string;
  /** Shown while the action runs, e.g. "Deleting…" */
  busyLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Keeps the confirm button off until a condition is met (e.g. typing a name). */
  confirmDisabled?: boolean;
};

/**
 * Asks before a destructive action (delete, remove, disconnect).
 * Cancel gets focus first, so pressing Enter by accident does nothing harmful.
 */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  busyLabel,
  busy = false,
  onConfirm,
  onCancel,
  confirmDisabled = false,
}: ConfirmDialogProps) {
  const titleId = React.useId();
  const descId = React.useId();

  const t = linearTokens;
  return (
    <Modal open={open} onClose={() => !busy && onCancel()}>
      <ModalDialog
        role="alertdialog"
        aria-labelledby={titleId}
        aria-describedby={descId}
        sx={{ width: 420, maxWidth: '92vw', p: 3, gap: 0 }}
      >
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
          {title}
        </Typography>
        <Typography
          id={descId}
          component="div"
          sx={{ mt: 1, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.textSecondary }}
        >
          {children}
        </Typography>
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
          <TextButton autoFocus disabled={busy} onClick={onCancel}>
            Cancel
          </TextButton>
          <Button
            size="sm"
            disabled={busy || confirmDisabled}
            onClick={onConfirm}
            sx={{
              minHeight: 34,
              px: 2,
              bgcolor: t.colors.risk,
              color: t.colors.canvas,
              fontWeight: t.typography.weights.medium,
              '&:hover': { bgcolor: '#e86a62' },
              '&.Mui-disabled': { bgcolor: t.colors.active, color: t.colors.textTertiary },
            }}
          >
            {busy ? busyLabel || 'Working…' : confirmLabel}
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

/** Highlights the name of the thing being deleted inside a ConfirmDialog message. */
export function ConfirmTarget({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ color: linearTokens.colors.textPrimary, fontWeight: linearTokens.typography.weights.medium }}>
      {children}
    </Box>
  );
}

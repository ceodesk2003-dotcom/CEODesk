'use client';

import React from 'react';
import { Modal, ModalDialog, Typography, Button, Box } from '@mui/joy';
import { linearTokens } from '../theme/linearTheme';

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

const critical = linearTokens.colors.severity.critical;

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

  return (
    <Modal open={open} onClose={() => !busy && onCancel()}>
      <ModalDialog
        role="alertdialog"
        aria-labelledby={titleId}
        aria-describedby={descId}
        sx={{ width: 400, maxWidth: '92vw', p: 2.5 }}
      >
        <Typography
          id={titleId}
          level="title-md"
          sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.75 }}
        >
          {title}
        </Typography>
        <Typography
          id={descId}
          component="div"
          level="body-xs"
          sx={{ color: linearTokens.colors.textTertiary, mb: 2.5, lineHeight: 1.5 }}
        >
          {children}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button
            size="sm"
            variant="plain"
            autoFocus
            disabled={busy}
            onClick={onCancel}
            sx={{
              bgcolor: 'transparent',
              color: linearTokens.colors.textPrimary,
              '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
            }}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={busy || confirmDisabled}
            onClick={onConfirm}
            sx={{
              bgcolor: critical.bg,
              color: critical.color,
              border: `1px solid ${critical.color}`,
              fontWeight: 600,
              '&:hover': { bgcolor: critical.color, color: linearTokens.colors.buttonPrimaryText },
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
    <Box component="span" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
      {children}
    </Box>
  );
}

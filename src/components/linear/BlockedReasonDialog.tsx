'use client';

import React, { useEffect, useState } from 'react';
import { Modal, ModalDialog, Typography, Button, Box, Input } from '@mui/joy';
import { linearTokens as t, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import { addIssueComment } from '../../lib/supabaseService';

/** The comment that carries a task's block reason. The daily report reads it back. */
export const BLOCKED_PREFIX = 'Blocked: ';

/** The reason in a "Blocked: …" comment, or null if the comment is something else. */
export function blockedReasonOf(body: string | null | undefined): string | null {
  const text = String(body || '');
  return text.startsWith(BLOCKED_PREFIX) ? text.slice(BLOCKED_PREFIX.length).trim() || null : null;
}

/** Saves a block reason on the task, as its "Blocked: …" comment. Nothing is saved for an empty reason. */
export async function saveBlockedReason(params: {
  workspaceId: string;
  issueId: string;
  user: any;
  reason: string;
}): Promise<void> {
  const reason = params.reason.trim();
  if (!reason) return;
  await addIssueComment({
    workspaceId: params.workspaceId,
    issueId: params.issueId,
    authorId: params.user?.uid || params.user?.id || null,
    authorName: params.user?.name || params.user?.email || 'Member',
    authorTitle: params.user?.title || 'Member',
    body: `${BLOCKED_PREFIX}${reason}`,
  });
}

/**
 * Asks once, when a task is marked Blocked: "What's blocking it?". The answer
 * is required: the leads who are told need it to help. It is saved as a
 * comment on the task, so the people on the task, the daily report and
 * GodsEye see the same reason. Escape cancels the change.
 */
export default function BlockedReasonDialog({
  open,
  taskLabel,
  onBlock,
  onCancel,
}: {
  open: boolean;
  /** "CEO-3 Verify the reset email" */
  taskLabel: string;
  /** Called only with a reason. */
  onBlock: (reason: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const titleId = React.useId();
  const errorId = React.useId();
  useEffect(() => {
    if (open) {
      setReason('');
      setTried(false);
    }
  }, [open]);
  const missing = tried && !reason.trim();

  return (
    <Modal open={open} onClose={onCancel}>
      <ModalDialog aria-labelledby={titleId} sx={{ width: 440, maxWidth: '92vw', p: 3, gap: 0 }}>
        <Typography
          id={titleId}
          component="h2"
          sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
        >
          What’s blocking it?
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
            onBlock(reason.trim());
          }}
        >
          <Input
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="For example: waiting for access to the staging inbox"
            slotProps={{ input: { 'aria-required': true, 'aria-invalid': missing, 'aria-describedby': missing ? errorId : undefined } }}
            sx={{ ...quietFieldSx, mt: 2.5, ...(missing ? { boxShadow: `inset 0 -1px 0 ${t.colors.risk}` } : {}) }}
          />
          {missing ? (
            <Typography id={errorId} role="alert" sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.risk }}>
              Write what’s blocking it.
            </Typography>
          ) : (
            <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              Your team lead is told. Everyone on the task sees it, and it goes into your daily report.
            </Typography>
          )}
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
            <TextButton onClick={onCancel}>Cancel</TextButton>
            <Button size="sm" type="submit" sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
              Mark blocked
            </Button>
          </Box>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

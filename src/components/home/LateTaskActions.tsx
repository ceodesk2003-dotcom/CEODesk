'use client';

import React, { useRef, useState } from 'react';
import { Box, Input } from '@mui/joy';
import { linearTokens as t, quietFieldSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import { localDate } from '../../lib/dates';
import { sendForReview, setTaskDueDate, setTaskStatus, shortDate } from '../../lib/taskVerbs';
import { useToast } from '../../contexts/ToastContext';

/**
 * The two decisions a late task needs, on its Home row: finish it, or give
 * it a new date. "New date" opens a date field in place, set to tomorrow;
 * "Move" (or Enter) saves it and tells the task's creator. Escape closes the
 * field. The row leaves Home by itself once the task is no longer late.
 */
export default function LateTaskActions({
  issue,
  workspaceId,
  user,
  members,
  projects,
  timeZone,
  sendsForReview = false,
  onSaved,
}: {
  issue: any;
  workspaceId: string;
  user: any;
  members: any[];
  projects: any[];
  timeZone: string;
  /** The task needs a review and you can't approve it: "Done" sends it for review instead. */
  sendsForReview?: boolean;
  /** The fields just saved, so Home can show the change before the live list has it. */
  onSaved?: (fields: Record<string, any>) => void;
}) {
  const toast = useToast();
  const tomorrow = localDate(timeZone, 1);
  const [picking, setPicking] = useState(false);
  const [draft, setDraft] = useState(tomorrow);
  const [busy, setBusy] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const newDateRef = useRef<HTMLButtonElement>(null);
  const name = issue.issue_key || 'the task';
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(draft) && draft >= tomorrow && draft <= '2199-12-31';

  const finish = async () => {
    setBusy(true);
    try {
      if (sendsForReview) {
        await sendForReview({ workspaceId, issue, user });
        onSaved?.({ status: 'in_review' });
        toast.success(`${name} sent for review.`);
        return;
      }
      await setTaskStatus({
        workspaceId,
        issue,
        status: 'done',
        user,
        members,
        projects,
        onSideError: (err, message) => toast.error(err, message),
      });
      onSaved?.({ status: 'done' });
      toast.success(`${name} finished.`);
    } catch (err) {
      toast.error(err, 'Couldn’t change the status.');
      setBusy(false);
    }
  };

  const move = async () => {
    if (!validDate || busy) return;
    setBusy(true);
    try {
      await setTaskDueDate({ workspaceId, issue, to: draft, user });
      onSaved?.({ due_date: draft });
      toast.success(`${name} moved to ${shortDate(draft)}.`);
    } catch (err) {
      toast.error(err, 'Couldn’t change the due date.');
      setBusy(false);
    }
  };

  const close = (refocus: boolean) => {
    setPicking(false);
    setDraft(tomorrow);
    // After Escape, put the focus back on "New date", so the keyboard isn't lost.
    if (refocus) requestAnimationFrame(() => newDateRef.current?.focus());
  };

  if (!picking) {
    return (
      <>
        <TextButton ref={newDateRef as any} disabled={busy} onClick={() => setPicking(true)} aria-label={`Give ${name} a new due date`}>
          New date
        </TextButton>
        <TextButton disabled={busy} onClick={finish} aria-label={sendsForReview ? `Send ${name} for review` : `Mark ${name} as finished`}>
          {sendsForReview ? 'Send for review' : 'Done'}
        </TextButton>
      </>
    );
  }

  return (
    <Box
      ref={boxRef}
      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
      onKeyDown={(e) => {
        // One Escape closes the date field, nothing else.
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close(true);
        }
      }}
      onBlur={(e) => {
        // Leaving the field and its button without moving the date keeps the old date.
        if (!busy && !boxRef.current?.contains(e.relatedTarget as Node | null)) close(false);
      }}
    >
      <Input
        type="date"
        variant="plain"
        size="sm"
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            void move();
          }
        }}
        slotProps={{
          input: {
            min: tomorrow,
            max: '2199-12-31',
            'aria-label': `New due date for ${name}`,
          },
        }}
        sx={{
          ...quietFieldSx,
          width: 132,
          colorScheme: 'dark',
          fontSize: t.typography.fontSize.small,
          color: t.colors.textSecondary,
        }}
      />
      <TextButton disabled={!validDate || busy} onClick={move}>
        Move
      </TextButton>
    </Box>
  );
}

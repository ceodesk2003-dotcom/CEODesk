'use client';

import React, { useState } from 'react';
import TextButton from '../ui/TextButton';
import SendBackDialog from '../linear/SendBackDialog';
import { localDate } from '../../lib/dates';
import { approveTask, sendBackTask } from '../../lib/taskVerbs';
import { useToast } from '../../contexts/ToastContext';

/**
 * The two decisions a task waiting for your review needs, on its Home row:
 * approve it (it's finished), or send it back with what needs to change.
 * The row leaves Home by itself once the task is no longer in review.
 */
export default function ReviewActions({
  issue,
  workspaceId,
  user,
  timeZone,
  onSaved,
}: {
  issue: any;
  workspaceId: string;
  user: any;
  timeZone: string;
  /** The fields just saved, so Home can show the change before the live list has it. */
  onSaved?: (fields: Record<string, any>) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const name = issue.issue_key || 'the task';

  const run = async (verb: () => Promise<void>, fields: Record<string, any>, done: string, failText: string) => {
    setBusy(true);
    try {
      await verb();
      onSaved?.(fields);
      toast.success(done);
    } catch (err) {
      toast.error(err, failText);
      setBusy(false);
    }
  };

  return (
    <>
      <TextButton
        disabled={busy}
        onClick={() => run(() => approveTask({ workspaceId, issue, user }), { status: 'done' }, `${name} approved.`, 'Couldn’t approve it.')}
        aria-label={`Approve ${name}`}
      >
        Approve
      </TextButton>
      <TextButton disabled={busy} onClick={() => setAsking(true)} aria-label={`Send ${name} back`}>
        Send back
      </TextButton>
      <SendBackDialog
        open={asking}
        taskLabel={`${issue.issue_key || ''} ${issue.title || ''}`.trim()}
        dueDate={issue.due_date || null}
        minDate={localDate(timeZone, 0)}
        onCancel={() => setAsking(false)}
        onSendBack={(reason, newDue) => {
          setAsking(false);
          void run(
            () => sendBackTask({ workspaceId, issue, user, reason, newDue, onSideError: (err, message) => toast.error(err, message) }),
            newDue ? { status: 'in_progress', due_date: newDue } : { status: 'in_progress' },
            `${name} sent back.`,
            'Couldn’t send it back.'
          );
        }}
      />
    </>
  );
}

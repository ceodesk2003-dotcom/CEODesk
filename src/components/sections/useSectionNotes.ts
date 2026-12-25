'use client';

import { useEffect, useMemo, useState } from 'react';
import { getCommentNotes } from '../../lib/supabaseService';
import { BLOCKED_PREFIX } from '../linear/BlockedReasonDialog';

const CHANGES_PREFIX = 'Changes asked: ';
const NONE: Record<string, string> = {};

/**
 * The words people wrote about their tasks that sections show on rows:
 * why a task is blocked ("Blocked: …") and what a reviewer asked to change
 * ("Changes asked: …"). Home and search use the same notes.
 */
export function useSectionNotes(issues: any[], uid: string | null | undefined, enabled = true) {
  // Each list changes only when a task enters or leaves it, or gets a new note.
  const blockedKey = useMemo(
    () =>
      enabled
        ? issues
            .filter((i) => i.status === 'blocked')
            .map((i) => `${i.id}:${i.updated_at || ''}`)
            .sort()
            .join(',')
        : '',
    [issues, enabled]
  );
  const sentBackKey = useMemo(
    () =>
      enabled
        ? issues
            .filter((i) => i.assignee_id === uid && i.needs_review && i.changes_asked_at && i.status !== 'in_review')
            .map((i) => `${i.id}:${i.changes_asked_at}`)
            .sort()
            .join(',')
        : '',
    [issues, uid, enabled]
  );

  const blockedNotes = useNotes(blockedKey, BLOCKED_PREFIX);
  const reviewNotes = useNotes(sentBackKey, CHANGES_PREFIX);
  return { blockedNotes, reviewNotes };
}

function useNotes(key: string, prefix: string): Record<string, string> {
  const [notes, setNotes] = useState<{ key: string; notes: Record<string, string> }>({ key: '', notes: NONE });
  useEffect(() => {
    const ids = key ? key.split(',').map((k) => k.split(':')[0]) : [];
    if (ids.length === 0) {
      setNotes({ key, notes: NONE });
      return;
    }
    let stopped = false;
    // The comment is saved just after the status: look shortly after a change.
    const timer = setTimeout(() => {
      getCommentNotes(ids, prefix)
        .then((found) => !stopped && setNotes({ key, notes: found }))
        .catch(console.error);
    }, 600);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [key, prefix]);
  // Notes for an older list still fit the tasks they name.
  return notes.notes;
}

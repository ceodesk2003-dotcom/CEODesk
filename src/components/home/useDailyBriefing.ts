'use client';

import { useMemo } from 'react';
import { localDate } from '../../lib/dates';
import { renderBriefing, type BriefingSegment } from '../../lib/home/selectors';
import { useLiveResource } from '../../lib/liveStore';
import { briefingKey, briefingStarter } from '../../lib/liveResources';

export type DailyBriefing = { text: string; segments: BriefingSegment[] };

/**
 * The briefing written for this person overnight (supabase/functions/daily-briefings),
 * at 00:30 their time. Null when there isn't one: a quiet day, or before the first run.
 * A briefing from the last few days still reads right: its day is filled in
 * relative to today ("yesterday", "on Friday").
 * It is loaded once a day and kept, so coming back to Home costs no request.
 */
export function useDailyBriefing(workspaceId: string | undefined, uid: string | null, timeZone: string) {
  const today = localDate(timeZone, 0);
  const from = localDate(timeZone, -3);
  const key = briefingKey(workspaceId, uid, today);
  const starter = useMemo(() => briefingStarter(workspaceId as string, uid as string, from, today), [workspaceId, uid, from, today]);
  const { data, status } = useLiveResource(key, starter);

  return useMemo(() => {
    if (status === 'loading' || data === undefined) return { status: 'loading' as const, briefing: null as DailyBriefing | null };
    const briefing = data?.body && data.covers_date ? renderBriefing(data.body, data.covers_date, today, data.sources || {}) : null;
    return { status: 'ready' as const, briefing };
  }, [data, status, today]);
}

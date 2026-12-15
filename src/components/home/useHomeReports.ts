'use client';

import { useCallback, useMemo } from 'react';
import { localDate } from '../../lib/dates';
import { useLiveResource } from '../../lib/liveStore';
import { eodRangeKey, eodRangeStarter } from '../../lib/liveResources';

const NONE: any[] = [];

/**
 * EOD reports from the last week (enough for "yesterday", stuck reports and
 * today's plans), kept live. Shared with Reports' current week, and kept for a
 * few minutes after leaving Home, so coming back costs no request.
 */
export function useHomeReports(workspaceId: string | undefined, timeZone: string) {
  const from = localDate(timeZone, -7);
  const to = localDate(timeZone, 0);
  const key = eodRangeKey(workspaceId, from, to);
  const starter = useMemo(() => eodRangeStarter(workspaceId as string, from, to), [workspaceId, from, to]);
  const { data, status, reload } = useLiveResource(key, starter);
  const retry = useCallback(() => reload(), [reload]);
  return { reports: data || NONE, status, retry };
}

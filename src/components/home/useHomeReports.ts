'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { getEodReportsBetween } from '../../lib/supabaseService';
import { localDate } from '../../lib/dates';

/**
 * EOD reports from the last week (enough for "yesterday", stuck reports and
 * today's plans), kept live.
 */
export function useHomeReports(workspaceId: string | undefined, timeZone: string) {
  const [reports, setReports] = useState<any[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (!workspaceId) return;
    const id = ++requestId.current;
    try {
      const list = await getEodReportsBetween(workspaceId, localDate(timeZone, -7), localDate(timeZone, 0));
      if (id !== requestId.current) return;
      setReports(list);
      setStatus('ready');
    } catch {
      if (id !== requestId.current) return;
      setStatus((prev) => (prev === 'ready' ? 'ready' : 'error'));
    }
  }, [workspaceId, timeZone]);

  useEffect(() => {
    if (!workspaceId) return;
    setStatus('loading');
    load();
    const channel = supabase
      .channel(`home-eod-${workspaceId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'eod_reports', filter: `workspace_id=eq.${workspaceId}` },
        () => load()
      )
      .subscribe();
    return () => {
      requestId.current++;
      supabase.removeChannel(channel);
    };
  }, [workspaceId, load]);

  return { reports, status, retry: load };
}

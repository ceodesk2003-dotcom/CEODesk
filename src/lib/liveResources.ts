'use client';

import { supabase } from './supabaseClient';
import { getEodReportsBetween, getIssueStatusEvents, latestOnly, subscribeToGodsEyeChat } from './supabaseService';
import { uniqueTopic } from './realtimeTopic';
import { dateInTimeZone } from './dates';
import type { LiveStarter } from './liveStore';

/*
 * The live resources pages share through liveStore. Each key names everything
 * its starter depends on, so the same key always means the same data.
 */

// ---------------------------------------------------------------------------
// End-of-day reports for a span of days, kept live.
// Home (last 8 days) and Reports' current week use the same span, so they
// share one load and one subscription.
// ---------------------------------------------------------------------------
export const eodRangeKey = (workspaceId: string | undefined, from: string, to: string) =>
  workspaceId ? `eod:${workspaceId}:${from}:${to}` : null;

export function eodRangeStarter(workspaceId: string, from: string, to: string): LiveStarter<any[]> {
  return ({ set, fail }) => {
    let shown: any[] = [];
    const loader = latestOnly(
      () => getEodReportsBetween(workspaceId, from, to),
      (list: any[]) => {
        shown = list;
        set(list);
      },
      'end-of-day reports',
      () => fail()
    );
    loader.run();
    const channel = supabase
      .channel(uniqueTopic(`eod-${workspaceId}-${from}`))
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'eod_reports', filter: `workspace_id=eq.${workspaceId}` },
        () => loader.run()
      )
      // The projects ticked on a report (Phase 5).
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'eod_report_projects', filter: `workspace_id=eq.${workspaceId}` },
        () => loader.run()
      )
      // An unticked project: deletes can't be filtered, and they're rare, so reload.
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'eod_report_projects' }, () => loader.run())
      // Deletes can't be filtered by workspace; reload only for a report shown here.
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'eod_reports' }, (payload: any) => {
        const goneId = payload?.old?.id;
        if (goneId && shown.some((r) => r.id === goneId)) loader.run();
      })
      .subscribe();
    return {
      stop: () => {
        loader.stop();
        supabase.removeChannel(channel);
      },
      reload: () => loader.run(),
    };
  };
}

// ---------------------------------------------------------------------------
// Tasks finished in a span of local days (recorded status changes).
// There is no subscription: the page reloads it when its live task list shows
// a task was finished or reopened (see `finishedNeedsReload`).
// ---------------------------------------------------------------------------
export const finishedEventsKey = (workspaceId: string | undefined, from: string, to: string, timeZone: string) =>
  workspaceId ? `finished:${workspaceId}:${from}:${to}:${timeZone}` : null;

const finishedSeen = new Map<string, string>();

/**
 * Records which finished tasks the list was loaded against and says whether
 * that changed since (also while the page was closed).
 */
export function finishedNeedsReload(key: string | null, doneSignature: string) {
  if (!key) return false;
  const prev = finishedSeen.get(key);
  finishedSeen.set(key, doneSignature);
  return prev !== undefined && prev !== doneSignature;
}

export function finishedEventsStarter(workspaceId: string, from: string, to: string, timeZone: string): LiveStarter<any[]> {
  return ({ set, fail }) => {
    let active = true;
    // A day early and a day late, so local days at either end are complete.
    const sinceIso = new Date(Date.parse(`${from}T00:00:00Z`) - 86400000).toISOString();
    const untilIso = new Date(Date.parse(`${to}T00:00:00Z`) + 2 * 86400000).toISOString();
    getIssueStatusEvents(workspaceId, sinceIso, untilIso)
      .then((ev: any[]) => {
        if (!active) return;
        set(
          ev.filter((e: any) => {
            if (e.to_status !== 'done') return false;
            const day = dateInTimeZone(new Date(e.created_at), timeZone);
            return day >= from && day <= to;
          })
        );
      })
      .catch(() => active && fail());
    return { stop: () => (active = false) };
  };
}

// ---------------------------------------------------------------------------
// The newest nightly briefing for one person. It is written once a night, so
// one load per day is enough; if none exists yet, look again every 10 minutes.
// ---------------------------------------------------------------------------
export type BriefingRow = { body: string | null; covers_date: string | null; status: string; sources: any } | null;

export const briefingKey = (workspaceId: string | undefined, uid: string | null, today: string) =>
  workspaceId && uid ? `briefing:${workspaceId}:${uid}:${today}` : null;

export function briefingStarter(workspaceId: string, uid: string, from: string, today: string): LiveStarter<BriefingRow> {
  return ({ set }) => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const load = () =>
      supabase
        .from('daily_briefings')
        .select('body, covers_date, status, sources')
        .eq('workspace_id', workspaceId)
        .eq('user_id', uid)
        .in('status', ['written', 'reused', 'quiet'])
        .gte('briefing_date', from)
        .lte('briefing_date', today)
        .order('briefing_date', { ascending: false })
        .limit(1)
        .maybeSingle()
        .then(({ data, error }) => {
          if (!active) return;
          // A "quiet" row (nothing to say) is an answer too; only a missing row is looked for again.
          const row = !error && data ? (data as BriefingRow) : null;
          set(row);
          if (!row) timer = setTimeout(load, 10 * 60 * 1000);
        });
    load();
    return {
      stop: () => {
        active = false;
        if (timer) clearTimeout(timer);
      },
    };
  };
}

// ---------------------------------------------------------------------------
// One person's GodsEye conversation, kept live.
// ---------------------------------------------------------------------------
export const godsEyeHistoryKey = (workspaceId: string | undefined, uid: string | undefined) =>
  workspaceId && uid ? `godseye:${workspaceId}:${uid}` : null;

export function godsEyeHistoryStarter(workspaceId: string, uid: string): LiveStarter<any[]> {
  return ({ set, fail }) => {
    const unsubscribe = subscribeToGodsEyeChat(workspaceId, uid, (msgs: any[]) => set(msgs), () => fail());
    return { stop: () => (typeof unsubscribe === 'function' ? unsubscribe() : undefined) };
  };
}

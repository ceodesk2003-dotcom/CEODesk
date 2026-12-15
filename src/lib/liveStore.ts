'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';

/**
 * Shared, live data that outlives the page showing it.
 *
 * A page asks for a resource by key. The first page to ask starts it: the
 * resource loads its data and, if it can, keeps it current itself (usually
 * with a realtime subscription). When the last page using it closes, the
 * resource keeps running for KEEP_ALIVE_MS, so coming back to the page shows
 * current data at once and costs no request. After that it stops, and its
 * last data is kept only to show while it loads again.
 */

const KEEP_ALIVE_MS = 5 * 60 * 1000;

export type LiveStatus = 'loading' | 'ready' | 'error';

export type LiveSnapshot<T> = { data: T | undefined; status: LiveStatus };

type Controls<T> = {
  /** New data from the source. */
  set: (data: T) => void;
  /** The source failed. Data already on screen stays. */
  fail: () => void;
};

/**
 * Starts a resource and returns how to stop it. `reload` (optional) loads
 * again on demand, e.g. after a failure or a change the source can't hear.
 */
export type LiveStarter<T> = (controls: Controls<T>) => { stop: () => void; reload?: () => void };

type Entry<T> = {
  snapshot: LiveSnapshot<T>;
  listeners: Set<() => void>;
  users: number;
  running: { stop: () => void; reload?: () => void } | null;
  releaseTimer: ReturnType<typeof setTimeout> | null;
  /** Ends the current run's updates; a stopped run must not write. */
  generation: number;
};

const entries = new Map<string, Entry<any>>();

function entryFor<T>(key: string): Entry<T> {
  let entry = entries.get(key);
  if (!entry) {
    entry = {
      snapshot: { data: undefined, status: 'loading' },
      listeners: new Set(),
      users: 0,
      running: null,
      releaseTimer: null,
      generation: 0,
    };
    entries.set(key, entry);
  }
  return entry;
}

function publish<T>(entry: Entry<T>, snapshot: LiveSnapshot<T>) {
  entry.snapshot = snapshot;
  entry.listeners.forEach((l) => l());
}

function start<T>(entry: Entry<T>, starter: LiveStarter<T>) {
  const generation = ++entry.generation;
  const live = () => entry.generation === generation;
  if (entry.snapshot.status !== 'loading' && entry.snapshot.data === undefined) {
    publish(entry, { data: undefined, status: 'loading' });
  }
  entry.running = starter({
    set: (data) => live() && publish(entry, { data, status: 'ready' }),
    fail: () => live() && publish(entry, { data: entry.snapshot.data, status: entry.snapshot.data === undefined ? 'error' : 'ready' }),
  });
}

function stop(entry: Entry<any>) {
  entry.generation++;
  entry.running?.stop();
  entry.running = null;
}

/** Stops everything and forgets all data (sign-out, workspace change). */
export function clearLiveStore() {
  entries.forEach((entry) => {
    if (entry.releaseTimer) clearTimeout(entry.releaseTimer);
    stop(entry);
  });
  entries.clear();
}

const EMPTY: LiveSnapshot<any> = { data: undefined, status: 'loading' };
const noopSubscribe = () => () => {};

/**
 * Use a live resource. `key` must name everything the starter depends on;
 * pass null to wait (e.g. until the workspace is known).
 */
export function useLiveResource<T>(key: string | null, starter: LiveStarter<T>): LiveSnapshot<T> & { reload: () => void } {
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!key) return () => {};
      const entry = entryFor<T>(key);
      entry.listeners.add(listener);
      return () => entry.listeners.delete(listener);
    },
    [key]
  );
  const getSnapshot = useCallback(() => (key ? entryFor<T>(key).snapshot : EMPTY), [key]);
  const snapshot = useSyncExternalStore(key ? subscribe : noopSubscribe, getSnapshot, () => EMPTY);

  useEffect(() => {
    if (!key) return;
    const entry = entryFor<T>(key);
    entry.users++;
    if (entry.releaseTimer) {
      clearTimeout(entry.releaseTimer);
      entry.releaseTimer = null;
    }
    if (!entry.running) start(entry, starter);
    return () => {
      entry.users--;
      if (entry.users > 0) return;
      entry.releaseTimer = setTimeout(() => {
        entry.releaseTimer = null;
        if (entry.users === 0) stop(entry);
      }, KEEP_ALIVE_MS);
    };
    // The key names everything the starter depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => {
    if (!key) return;
    const entry = entryFor<T>(key);
    if (entry.running?.reload) entry.running.reload();
    else if (entry.running) {
      stop(entry);
      start(entry, starter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { ...snapshot, reload };
}

/** The data a resource holds now, without starting it (e.g. for a first render). */
export function peekLiveResource<T>(key: string | null): T | undefined {
  return key ? (entries.get(key)?.snapshot.data as T | undefined) : undefined;
}

/** Changes a resource's data in place (e.g. right after saving). */
export function updateLiveResource<T>(key: string | null, update: (prev: T | undefined) => T) {
  if (!key) return;
  const entry = entries.get(key);
  if (!entry) return;
  publish(entry, { data: update(entry.snapshot.data), status: 'ready' });
}

'use client';

import { useSyncExternalStore } from 'react';
import type { LinkedDriveItem } from '../components/linear/drive/driveShared';

/**
 * Docs a demo visitor adds during their visit (asked for 2026-12-30). They show
 * in Docs like any other link, but live only in this browser tab: nothing is
 * saved to the database, other visitors never see them, and GodsEye never reads
 * them. Leaving the demo (or closing the tab) forgets them.
 */

const KEY = 'ceodesk-demo-docs';
const listeners = new Set<() => void>();
const EMPTY: LinkedDriveItem[] = [];
let cache: { raw: string | null; list: LinkedDriveItem[] } = { raw: null, list: EMPTY };

/** A link added this visit: its id says so, so nothing sends it to the server. */
export const isVisitDocId = (id?: string | null) => Boolean(id && id.startsWith('visit-'));

function read(): LinkedDriveItem[] {
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(KEY);
  } catch {
    // No storage (some private modes): the list lives until the page reloads.
  }
  if (raw === cache.raw) return cache.list;
  let list: LinkedDriveItem[] = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    list = Array.isArray(parsed) ? parsed.filter((l) => l && isVisitDocId(l.id)) : EMPTY;
  } catch {
    list = EMPTY;
  }
  cache = { raw, list };
  return list;
}

function write(list: LinkedDriveItem[]) {
  const raw = JSON.stringify(list);
  try {
    window.sessionStorage.setItem(KEY, raw);
  } catch {
    // Kept in memory only.
  }
  cache = { raw, list };
  listeners.forEach((l) => l());
}

export function addDemoVisitDoc(item: Omit<LinkedDriveItem, 'id' | 'created_at'>): LinkedDriveItem {
  const doc: LinkedDriveItem = { ...item, id: `visit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, created_at: new Date().toISOString() };
  write([...read(), doc]);
  return doc;
}

/** Changes who can see a doc this visitor added (in this browser only). */
export function updateDemoVisitDoc(
  id: string,
  change: Pick<LinkedDriveItem, 'scope' | 'visibility' | 'department_id' | 'project_id'>
) {
  write(read().map((l) => (l.id === id ? { ...l, ...change } : l)));
}

export function removeDemoVisitDoc(id: string) {
  write(read().filter((l) => l.id !== id));
}

/** Leaving the demo: the next visitor in this tab starts with none. */
export function forgetDemoVisitDocs() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing stored.
  }
  cache = { raw: null, list: EMPTY };
  listeners.forEach((l) => l());
}

/** This visit's own docs, or none outside the demo. */
export function useDemoVisitDocs(enabled: boolean): LinkedDriveItem[] {
  const list = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => EMPTY
  );
  return enabled ? list : EMPTY;
}

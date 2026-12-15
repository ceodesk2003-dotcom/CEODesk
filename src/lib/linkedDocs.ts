'use client';

import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

/** A doc linked in CEODesk, as far as mentions need it. */
export type LinkedDoc = { id: string; name: string; isFolder: boolean };

// One request per workspace per session; every chat box shares it.
const cache: Record<string, LinkedDoc[]> = {};
const inflight: Record<string, Promise<LinkedDoc[]>> = {};

async function fetchDocs(workspaceId: string): Promise<LinkedDoc[]> {
  const headers: Record<string, string> = {};
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`;
  } catch {
    // The request still carries the cookie session.
  }
  const res = await fetch(`/api/google-drive/status?workspaceId=${encodeURIComponent(workspaceId)}`, {
    headers,
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) return [];
  const body = await res.json().catch(() => ({}));
  // The server already leaves out docs this person isn't allowed to see.
  return (Array.isArray(body.links) ? body.links : [])
    .filter((l: any) => l?.id && l?.name)
    .map((l: any) => ({ id: String(l.id), name: String(l.name), isFolder: Boolean(l.is_folder) }));
}

/** The docs you can see in this workspace, for @-mentions. Empty until loaded. */
export function useLinkedDocs(workspaceId?: string | null): LinkedDoc[] {
  const [docs, setDocs] = useState<LinkedDoc[]>(() => (workspaceId && cache[workspaceId]) || []);
  useEffect(() => {
    if (!workspaceId) return;
    if (cache[workspaceId]) {
      setDocs(cache[workspaceId]);
      return;
    }
    let live = true;
    inflight[workspaceId] ||= fetchDocs(workspaceId)
      .then((list) => (cache[workspaceId] = list))
      .catch(() => [])
      .finally(() => delete inflight[workspaceId]);
    inflight[workspaceId].then((list) => live && setDocs(list));
    return () => {
      live = false;
    };
  }, [workspaceId]);
  return docs;
}

/** Forget the list after docs are added or removed, so mentions pick up the change. */
export function forgetLinkedDocs(workspaceId?: string | null) {
  if (workspaceId) delete cache[workspaceId];
}

export const OPEN_DOC_EVENT = 'ceodesk:open-doc';

/** Go to Docs and point out this doc. The app shell listens for it. */
export function openDocument(doc: { id: string; name: string }) {
  window.dispatchEvent(new CustomEvent(OPEN_DOC_EVENT, { detail: { id: doc.id, name: doc.name } }));
}

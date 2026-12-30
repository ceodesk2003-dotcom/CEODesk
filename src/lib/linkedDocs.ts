'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { setWorkspaceCacheField } from './sessionCache';

/** A doc linked in CEODesk, as far as mentions need it. */
export type LinkedDoc = { id: string; name: string; isFolder: boolean };

/** A doc as the Docs tab of a team or project shows it. */
export type WorkspaceDoc = LinkedDoc & {
  url: string | null;
  mimeType: string | null;
  visibility: string;
  departmentId: string | null;
  projectId: string | null;
  addedBy: string | null;
  addedById: string | null;
  addedAt: string | null;
};

/** Everything one request returns: the docs you may see, and where you may file new ones. */
type DocsPayload = {
  docs: WorkspaceDoc[];
  myTeamIds: string[];
  myProjectIds: string[];
  /** May file docs under any team or project. */
  isAdmin: boolean;
};

// One request per workspace per session; every screen that lists docs shares it.
const cache: Record<string, DocsPayload> = {};
const inflight: Record<string, Promise<DocsPayload>> = {};
const listeners: Record<string, Set<(p: DocsPayload) => void>> = {};

async function fetchDocs(workspaceId: string): Promise<DocsPayload> {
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
  if (!res.ok) throw new Error('Docs didn’t load.');
  const body = await res.json().catch(() => ({}));
  // The server already leaves out docs this person isn't allowed to see.
  const docs: WorkspaceDoc[] = (Array.isArray(body.links) ? body.links : [])
    .filter((l: any) => l?.id && l?.name)
    .map((l: any) => ({
      id: String(l.id),
      name: String(l.name),
      isFolder: Boolean(l.is_folder),
      url: l.web_view_link || null,
      mimeType: l.mime_type || null,
      visibility: l.visibility || 'company',
      departmentId: l.department_id || null,
      projectId: l.project_id || null,
      addedBy: l.uploader_name || null,
      addedById: l.user_id || null,
      addedAt: l.created_at || null,
    }));
  return {
    docs,
    myTeamIds: Array.isArray(body.userDepartmentIds) ? body.userDepartmentIds.map(String) : [],
    myProjectIds: Array.isArray(body.userProjectIds) ? body.userProjectIds.map(String) : [],
    isAdmin: Boolean(body.isAdmin),
  };
}

function load(workspaceId: string): Promise<DocsPayload> {
  if (cache[workspaceId]) return Promise.resolve(cache[workspaceId]);
  inflight[workspaceId] ||= fetchDocs(workspaceId)
    .then((payload) => {
      cache[workspaceId] = payload;
      listeners[workspaceId]?.forEach((fn) => fn(payload));
      return payload;
    })
    .finally(() => delete inflight[workspaceId]);
  return inflight[workspaceId];
}

function useDocsPayload(workspaceId?: string | null) {
  const [payload, setPayload] = useState<DocsPayload | null>(() => (workspaceId && cache[workspaceId]) || null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!workspaceId) return;
    let live = true;
    const onChange = (p: DocsPayload) => {
      if (!live) return;
      setPayload(p);
      setFailed(false);
    };
    (listeners[workspaceId] ||= new Set()).add(onChange);
    setPayload(cache[workspaceId] || null);
    setFailed(false);
    load(workspaceId)
      .then(onChange)
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      listeners[workspaceId]?.delete(onChange);
    };
  }, [workspaceId]);

  const retry = useCallback(() => {
    if (!workspaceId) return;
    setFailed(false);
    load(workspaceId).catch(() => setFailed(true));
  }, [workspaceId]);

  return { payload, failed, retry };
}

/** The docs you can see in this workspace, for @-mentions. Empty until loaded. */
export function useLinkedDocs(workspaceId?: string | null): WorkspaceDoc[] {
  const { payload } = useDocsPayload(workspaceId);
  return payload?.docs || EMPTY;
}
const EMPTY: WorkspaceDoc[] = [];

/** The docs you can see, with where you may file new ones; for a team's or project's Docs tab. */
export function useWorkspaceDocs(workspaceId?: string | null) {
  const { payload, failed, retry } = useDocsPayload(workspaceId);
  return {
    status: payload ? ('ready' as const) : failed ? ('error' as const) : ('loading' as const),
    docs: payload?.docs || EMPTY,
    myTeamIds: payload?.myTeamIds || [],
    myProjectIds: payload?.myProjectIds || [],
    isAdmin: payload?.isAdmin || false,
    retry,
  };
}

/** Forget the list after docs are added or removed, so mentions pick up the change. */
export function forgetLinkedDocs(workspaceId?: string | null) {
  if (workspaceId) delete cache[workspaceId];
}

/** Load the list again now and update every screen showing it (after a doc is added here). */
export function reloadWorkspaceDocs(workspaceId?: string | null): Promise<void> {
  if (!workspaceId) return Promise.resolve();
  delete cache[workspaceId];
  // The Docs page keeps its own copy for a couple of minutes: drop it so the new doc shows there too.
  setWorkspaceCacheField(workspaceId, 'drive', undefined);
  return load(workspaceId).then(
    () => undefined,
    () => undefined
  );
}

/**
 * The Drive address of a doc you can see, from the list already loaded, or
 * null. Search rows may carry the id of the read copy, so the name also counts.
 */
export function driveUrlFor(workspaceId: string | null | undefined, doc: { id: string; name: string }): string | null {
  const docs = (workspaceId && cache[workspaceId]?.docs) || [];
  const name = doc.name.trim().toLowerCase();
  const found = docs.find((d) => d.id === doc.id) || docs.find((d) => d.name.trim().toLowerCase() === name);
  return found?.url || null;
}

export const OPEN_DOC_EVENT = 'ceodesk:open-doc';

/** Go to Docs and point out this doc. The app shell listens for it. */
export function openDocument(doc: { id: string; name: string }) {
  window.dispatchEvent(new CustomEvent(OPEN_DOC_EVENT, { detail: { id: doc.id, name: doc.name } }));
}

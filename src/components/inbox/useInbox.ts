'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getDirectInbox, subscribeToDirectInbox, type InboxConversation } from '../../lib/supabaseService';
import { CHANNEL_READ_EVENT } from '../../lib/channelReads';
import { isNetworkError } from '../../contexts/ToastContext';

/**
 * Your private conversations, kept live: a new message, an edit, a delete or
 * a new conversation reloads the list shortly after, and so does coming back
 * to the window. Reading a conversation clears its count at once.
 */
export function useInbox(workspaceId: string | null | undefined, uid: string | null | undefined) {
  const [conversations, setConversations] = useState<InboxConversation[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const loadRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!workspaceId || !uid) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    // Waits before the next try after the network dropped: 5 s, 10 s, … up to 60 s.
    let retryIn = 5000;
    setStatus('loading');
    setConversations([]);
    const later = (fn: () => void, ms: number) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
    const fetchNow = () => {
      // Offline: the "online" event below loads again when the network is back.
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      return getDirectInbox(workspaceId)
        .then((rows) => {
          if (stopped) return;
          retryIn = 5000;
          setConversations(rows);
          setStatus('ready');
        })
        .catch((err) => {
          if (stopped) return;
          if (isNetworkError(err)) {
            // A dropped connection (sleep, Wi-Fi change) is not a fault: keep
            // the counts shown and try again quietly.
            later(fetchNow, retryIn);
            retryIn = Math.min(retryIn * 2, 60000);
            return;
          }
          console.error(err);
          setStatus((s) => (s === 'ready' ? s : 'error'));
        });
    };
    const load = () => later(fetchNow, 300);
    loadRef.current = fetchNow;
    void fetchNow();
    const unsub = subscribeToDirectInbox(workspaceId, load);
    const onRead = (e: Event) => {
      const channel = (e as CustomEvent<{ channel: string }>).detail?.channel || '';
      if (!channel.startsWith('dm:')) return;
      const id = channel.slice(3);
      setConversations((prev) => prev.map((c) => (c.id === id && c.unread ? { ...c, unread: 0 } : c)));
    };
    window.addEventListener(CHANNEL_READ_EVENT, onRead);
    // A window in the background can lose its live connection and miss a
    // change (a deleted message, for example). Reload when it comes back, and
    // when the network comes back after being offline.
    const onBack = () => {
      if (document.visibilityState === 'visible') load();
    };
    const onOnline = () => {
      retryIn = 5000;
      // A moment for the connection to settle after waking up.
      later(fetchNow, 1000);
    };
    document.addEventListener('visibilitychange', onBack);
    window.addEventListener('focus', onBack);
    window.addEventListener('online', onOnline);
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      unsub();
      window.removeEventListener(CHANNEL_READ_EVENT, onRead);
      document.removeEventListener('visibilitychange', onBack);
      window.removeEventListener('focus', onBack);
      window.removeEventListener('online', onOnline);
    };
  }, [workspaceId, uid]);

  const reload = useCallback(() => loadRef.current(), []);
  const unread = conversations.reduce((n, c) => n + c.unread, 0);
  return { conversations, status, unread, reload };
}

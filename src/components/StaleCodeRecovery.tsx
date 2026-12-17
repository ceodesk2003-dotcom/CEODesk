'use client';

import { useEffect } from 'react';
import { isStaleCodeError, reloadForFreshCode } from '../lib/staleCode';

/**
 * Catches stale-code errors that happen outside rendering (a lazy-loaded
 * screen or library that fails to load after an update) and reloads once.
 * Errors during rendering are handled by app/error.tsx and app/global-error.tsx.
 */
export default function StaleCodeRecovery() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      if (isStaleCodeError(event.error ?? event.message)) reloadForFreshCode();
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      if (isStaleCodeError(event.reason)) reloadForFreshCode();
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return null;
}

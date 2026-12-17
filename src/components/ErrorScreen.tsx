'use client';

import { useEffect, useState } from 'react';
import * as Sentry from '@sentry/nextjs';
import { isStaleCodeError, reloadForFreshCode } from '../lib/staleCode';

/**
 * What people see when a screen fails. A stale-code error (the browser has an
 * older copy of the app) reloads once by itself; anything else says what
 * happened and offers Try again and Reload. Plain styles, so it also works in
 * global-error, which renders without the app's theme.
 */
export default function ErrorScreen({ error, retry }: { error: unknown; retry?: () => void }) {
  const stale = isStaleCodeError(error);
  // True while the automatic reload is on its way.
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (stale && reloadForFreshCode()) {
      setReloading(true);
      return;
    }
    Sentry.captureException(error);
    console.error(error);
  }, [error, stale]);

  const button = {
    font: 'inherit',
    fontSize: 14,
    padding: '8px 14px',
    borderRadius: 6,
    cursor: 'pointer',
    border: 'none',
  } as const;

  return (
    <main
      role="alert"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: '#0e0e10',
        color: '#e6e6e6',
        fontFamily: 'var(--font-inter), Inter, system-ui, sans-serif',
      }}
    >
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 400, letterSpacing: '-0.01em' }}>
          {reloading ? 'Updating CEODesk…' : stale ? 'CEODesk was updated.' : 'This screen didn’t load.'}
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.6, color: '#aaaaaa' }}>
          {reloading
            ? 'Loading the latest version. This takes a second.'
            : stale
            ? 'Reload the page to get the latest version. Your work is saved.'
            : 'Something went wrong on our side. Try again, or reload the page. Your work is saved.'}
        </p>
        {!reloading && (
          <div style={{ marginTop: 24, display: 'flex', gap: 8 }}>
            {!stale && retry && (
              <button type="button" onClick={() => retry()} style={{ ...button, background: '#e6e6e6', color: '#0e0e10' }}>
                Try again
              </button>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={
                !stale && retry
                  ? { ...button, background: 'transparent', color: '#aaaaaa' }
                  : { ...button, background: '#e6e6e6', color: '#0e0e10' }
              }
            >
              Reload page
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

import React from 'react';
import Link from 'next/link';
import { linearTokens as t } from '../theme/linearTheme';

// A server component on purpose: Next sends the root not-found with every page.
export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: t.colors.canvas,
        color: t.colors.textPrimary,
        padding: 'clamp(20px, 5vw, 80px)',
        boxSizing: 'border-box',
      }}
    >
      <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10, fontSize: t.typography.fontSize.regular, fontWeight: 500 }}>
        <img src="/ceodesk-logo.png" alt="" aria-hidden style={{ width: 26, height: 26, borderRadius: 7, display: 'block' }} />
        CEODesk
      </p>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <div style={{ width: '100%', maxWidth: 400, margin: '0 auto' }}>
          <h1
            style={{
              margin: 0,
              fontSize: t.typography.fontSize.lead,
              fontWeight: 400,
              letterSpacing: t.typography.tracking.lead,
              lineHeight: 1.2,
            }}
          >
            This page doesn’t exist.
          </h1>
          <p style={{ margin: '8px 0 32px', fontSize: t.typography.fontSize.regular, lineHeight: 1.55, color: t.colors.textTertiary }}>
            The link may be old, or the page may have moved.
          </p>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 44,
              padding: '0 20px',
              borderRadius: 6,
              backgroundColor: t.colors.buttonPrimaryBg,
              color: t.colors.canvas,
              fontSize: t.typography.fontSize.regular,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Go to CEODesk
          </Link>
        </div>
      </div>
    </main>
  );
}

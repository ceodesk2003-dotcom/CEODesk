import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#08090a',
        color: '#f7f8f8',
        fontFamily: '"Inter Variable", "SF Pro Display", -apple-system, sans-serif',
        textAlign: 'center',
        padding: '24px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          backgroundColor: '#141517',
          border: '0.5px solid rgba(255, 255, 255, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '20px',
          fontSize: '13px',
          fontWeight: 700,
          fontFamily: 'monospace',
          color: '#ffffff',
        }}
      >
        404
      </div>
      <h1
        style={{
          fontSize: '22px',
          fontWeight: 600,
          margin: '0 0 8px 0',
          letterSpacing: '-0.02em',
        }}
      >
        Page not found
      </h1>
      <p
        style={{
          fontSize: '13px',
          color: '#8a8f98',
          margin: '0 0 24px 0',
        }}
      >
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/auth/welcome"
        style={{
          display: 'inline-block',
          backgroundColor: '#ffffff',
          color: '#08090a',
          fontSize: '13px',
          fontWeight: 600,
          padding: '8px 20px',
          borderRadius: '20px',
          textDecoration: 'none',
          transition: 'all 0.16s ease',
        }}
      >
        Return home
      </Link>
    </div>
  );
}

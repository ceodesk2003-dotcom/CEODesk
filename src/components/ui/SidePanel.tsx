'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import TextButton from './TextButton';

/**
 * A panel that slides in from the right for a quick look at one record.
 * Closes on Esc, on the backdrop, and on "Close"; returns focus to where it was.
 */
export default function SidePanel({
  open,
  onClose,
  title,
  children,
  width = 480,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  width?: number;
}) {
  const closeRef = useRef<HTMLElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  // After the first paint only: the server has no page to draw into.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || !mounted) return;
    returnTo.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      returnTo.current?.focus?.();
    };
  }, [open, onClose, mounted]);

  // Drawn at the top of the page, so no moved or layered container around it
  // can shift it or show through it (a page's "New task" button did).
  if (!mounted) return null;
  return createPortal(
    <>
      <Box
        onClick={onClose}
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 1300,
          bgcolor: 'rgba(0, 0, 0, 0.4)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: `opacity ${t.motion.base} ease`,
        }}
      />
      <Box
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        inert={!open || undefined}
        sx={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          zIndex: 1301,
          width: `min(${width}px, 100vw)`,
          bgcolor: t.colors.elevated,
          px: { xs: 3.5, sm: 6 },
          pt: { xs: 8, sm: 9 },
          pb: 6,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          transform: open ? 'none' : 'translateX(100%)',
          transition: `transform ${t.motion.slow} ${t.motion.ease}`,
        }}
      >
        <TextButton ref={closeRef} onClick={onClose} sx={{ position: 'absolute', top: 20, right: 24 }}>
          Close
        </TextButton>
        <Typography
          component="h2"
          sx={{
            fontSize: t.typography.fontSize.title2,
            fontWeight: t.typography.weights.normal,
            letterSpacing: t.typography.tracking.title,
            lineHeight: t.typography.lineHeight.tight,
            color: t.colors.textPrimary,
            textWrap: 'balance',
          }}
        >
          {title}
        </Typography>
        {children}
      </Box>
    </>,
    document.body
  );
}

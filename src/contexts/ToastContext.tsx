'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Snackbar } from '@mui/joy';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { linearTokens } from '../theme/linearTheme';

type ToastKind = 'error' | 'success';
type Toast = { id: number; kind: ToastKind; message: string };

type ToastApi = {
  /**
   * Show a failure. Pass the caught error and a plain sentence saying what
   * didn't happen, e.g. toast.error(err, "Couldn't delete the project.").
   * The error is also logged to the console for debugging.
   */
  error: (err: unknown, fallback: string) => void;
  /** Show a confirmation that something worked, e.g. "Project deleted." */
  success: (message: string) => void;
  /**
   * Show a problem the user can fix themselves, word for word,
   * e.g. "Only PDF files can be shared." No error object involved.
   */
  warn: (message: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const NETWORK_PATTERN = /failed to fetch|networkerror|load failed|network request failed/i;
const PERMISSION_PATTERN = /row-level security|permission denied|not authorized|jwt/i;

/**
 * Turns a caught error into a sentence a user can act on. Technical messages
 * (SQL, stack traces) are replaced with the caller's fallback.
 */
export function describeError(err: unknown, fallback: string): string {
  const e = err as { message?: string; code?: string } | null;
  const message = typeof e?.message === 'string' ? e.message : '';

  if ((typeof navigator !== 'undefined' && navigator.onLine === false) || NETWORK_PATTERN.test(message)) {
    return `${fallback} Couldn't reach the server. Check your connection and try again.`;
  }
  if (PERMISSION_PATTERN.test(message)) {
    return `${fallback} You don't have permission to do that. Ask a workspace admin.`;
  }
  // Messages raised on purpose by our database functions are written for users.
  if (message && (e?.code === 'P0001' || e?.code === 'P0002' || e?.code === '42501')) {
    return message;
  }
  return `${fallback} Try again.`;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);

  const error = useCallback((err: unknown, fallback: string) => {
    console.error(fallback, err);
    setToast({ id: Date.now(), kind: 'error', message: describeError(err, fallback) });
  }, []);

  const success = useCallback((message: string) => {
    setToast({ id: Date.now(), kind: 'success', message });
  }, []);

  const warn = useCallback((message: string) => {
    setToast({ id: Date.now(), kind: 'error', message });
  }, []);

  const api = useMemo(() => ({ error, success, warn }), [error, success, warn]);
  const isError = toast?.kind === 'error';

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Snackbar
        key={toast?.id}
        open={Boolean(toast)}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setToast(null);
        }}
        autoHideDuration={isError ? 7000 : 3500}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        variant="outlined"
        startDecorator={
          isError ? (
            <ErrorOutlineRoundedIcon sx={{ fontSize: 18, color: linearTokens.colors.status.blocked.color }} />
          ) : (
            <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: linearTokens.colors.status.done.color }} />
          )
        }
        // Errors interrupt screen readers; confirmations wait their turn.
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        sx={{
          bgcolor: linearTokens.colors.elevated,
          borderColor: isError ? linearTokens.colors.status.blocked.color : linearTokens.colors.borderMedium,
          color: linearTokens.colors.textPrimary,
          fontSize: linearTokens.typography.fontSize.small,
          boxShadow: linearTokens.shadows.elevated,
          maxWidth: 'min(480px, calc(100vw - 32px))',
        }}
      >
        {toast?.message}
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside <ToastProvider> (see app/layout.tsx).');
  }
  return ctx;
}

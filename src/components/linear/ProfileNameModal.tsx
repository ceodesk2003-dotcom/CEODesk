'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, FormControl, FormLabel, Input, Modal, ModalDialog, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { updateMyName } from '../../lib/supabaseService';

const MAX = 60;

/**
 * Change your own name. Everyone in your workspaces sees the new name: on
 * tasks, People, mentions and new messages. Messages already sent keep the
 * name they were sent with.
 */
export default function ProfileNameModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  /** Reload whatever lists show people, so the new name appears there too. */
  onSaved?: () => void | Promise<void>;
}) {
  const { currentUser, setCurrentUser, setUserProfile } = useAuth() as any;
  const toast = useToast();
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Start from the current name each time it opens.
  useEffect(() => {
    if (!open) return;
    const parts = String(currentUser?.name || '').trim().split(/\s+/);
    setFirst(String(currentUser?.firstname || parts[0] || ''));
    setLast(String(currentUser?.lastname || parts.slice(1).join(' ') || ''));
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it opens
  }, [open]);

  const uid = currentUser?.uid || currentUser?.id;
  const unchanged =
    first.trim() === String(currentUser?.firstname || '').trim() && last.trim() === String(currentUser?.lastname || '').trim();
  const canSave = Boolean(uid && first.trim()) && !unchanged && !saving;

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await updateMyName(uid, first, last);
      setCurrentUser((prev: any) => (prev ? { ...prev, name: saved.name, firstname: saved.firstName, lastname: saved.lastName } : prev));
      setUserProfile?.((prev: any) => (prev ? { ...prev, first_name: saved.firstName, last_name: saved.lastName, name: saved.name } : prev));
      onClose();
      toast.success(`Your name is now ${saved.name}.`);
      await onSaved?.();
    } catch (err: any) {
      setError(err?.message || 'Your name wasn’t saved. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const field = (label: string, value: string, set: (v: string) => void, autoFocus = false, autoComplete = '') => (
    <FormControl sx={{ flex: 1, minWidth: 0 }}>
      <FormLabel sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>{label}</FormLabel>
      <Input
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => set(e.target.value.slice(0, MAX))}
        disabled={saving}
      />
    </FormControl>
  );

  return (
    <Modal open={open} onClose={() => !saving && onClose()}>
      <ModalDialog component="form" onSubmit={save} aria-labelledby="profile-name-title" sx={{ width: 440, maxWidth: '92vw', p: 3 }}>
        <Typography id="profile-name-title" component="h2" sx={{ fontSize: t.typography.fontSize.body, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}>
          Your name
        </Typography>
        <Typography sx={{ mt: 0.5, mb: 2.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
          Everyone in your workspaces sees it on tasks, People and new messages.
        </Typography>

        <Box sx={{ display: 'flex', gap: 1.5, flexDirection: { xs: 'column', sm: 'row' } }}>
          {field('First name', first, setFirst, true, 'given-name')}
          {field('Last name', last, setLast, false, 'family-name')}
        </Box>

        {error && (
          <Typography role="alert" sx={{ mt: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.risk }}>
            {error}
          </Typography>
        )}

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button
            size="sm"
            variant="plain"
            disabled={saving}
            onClick={onClose}
            sx={{ color: t.colors.textSecondary, '&:hover': { bgcolor: t.colors.hover, color: t.colors.textPrimary } }}
          >
            Cancel
          </Button>
          <Button size="sm" type="submit" disabled={!canSave} sx={primaryButtonSx}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

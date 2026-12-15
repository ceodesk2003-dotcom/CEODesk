'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Box, Textarea, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import TextButton from './TextButton';

/** How long after posting a comment or message can still be edited. */
export const EDIT_WINDOW_MS = 5 * 60 * 1000;

/** Whether a post written at `createdAt` is still inside the edit window. */
export function withinEditWindow(createdAt: string | null | undefined, now = Date.now()): boolean {
  if (!createdAt) return false;
  const at = new Date(createdAt).getTime();
  return Number.isFinite(at) && now - at < EDIT_WINDOW_MS;
}

/**
 * True while `createdAt` is inside the edit window; flips to false the moment
 * it closes, so "Edit" disappears on time without polling.
 */
export function useEditWindow(createdAt: string | null | undefined, enabled: boolean): boolean {
  const [open, setOpen] = useState(() => enabled && withinEditWindow(createdAt));
  useEffect(() => {
    if (!enabled || !createdAt) {
      setOpen(false);
      return;
    }
    const left = new Date(createdAt).getTime() + EDIT_WINDOW_MS - Date.now();
    if (!(left > 0)) {
      setOpen(false);
      return;
    }
    setOpen(true);
    const timer = setTimeout(() => setOpen(false), left);
    return () => clearTimeout(timer);
  }, [createdAt, enabled]);
  return open;
}

/** A quiet "(edited)" after the time. */
export function EditedMark({ editedAt }: { editedAt?: string | null }) {
  if (!editedAt) return null;
  return (
    <Typography
      component="span"
      title={`Edited ${new Date(editedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`}
      sx={{ fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}
    >
      (edited)
    </Typography>
  );
}

/**
 * Edits a comment or message in place: the text becomes a box with Save and
 * Cancel. Enter saves, Shift+Enter adds a line, Escape cancels.
 */
export default function InlineEdit({
  initial,
  onSave,
  onCancel,
  label,
}: {
  initial: string;
  /** Resolves when saved; throws to keep the box open with the text. */
  onSave: (text: string) => Promise<void>;
  onCancel: () => void;
  label: string;
}) {
  const [text, setText] = useState(initial);
  const [saving, setSaving] = useState(false);
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  const unchanged = text.trim() === initial.trim();
  const save = async () => {
    if (saving) return;
    if (!text.trim()) return;
    if (unchanged) return onCancel();
    setSaving(true);
    try {
      await onSave(text.trim());
    } catch {
      setSaving(false); // the caller says what went wrong; the text stays
    }
  };

  return (
    <Box>
      <Textarea
        minRows={1}
        maxRows={8}
        value={text}
        disabled={saving}
        onChange={(e) => setText(e.target.value)}
        aria-label={label}
        slotProps={{ textarea: { ref } }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation(); // cancel the edit, don't close the panel around it
            onCancel();
          } else if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            save();
          }
        }}
        variant="plain"
        sx={{
          width: '100%',
          fontFamily: t.typography.fontFamily,
          fontSize: t.typography.fontSize.regular,
          letterSpacing: t.typography.tracking.regular,
          lineHeight: 1.6,
          color: t.colors.textPrimary,
          bgcolor: t.colors.canvas,
          borderRadius: t.radii.sm,
          px: 1.25,
          py: 0.75,
          '--Textarea-focusedThickness': '0px',
          '&:focus-within': { boxShadow: `inset 0 0 0 1px ${t.colors.borderMedium}` },
        }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.75, ml: -1 }}>
        <TextButton onClick={save} disabled={saving || !text.trim()} sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textPrimary }}>
          {saving ? 'Saving' : 'Save'}
        </TextButton>
        <TextButton onClick={onCancel} disabled={saving} sx={{ fontSize: t.typography.fontSize.small }}>
          Cancel
        </TextButton>
        <Typography sx={{ ml: 1, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
          Enter to save, Esc to cancel
        </Typography>
      </Box>
    </Box>
  );
}

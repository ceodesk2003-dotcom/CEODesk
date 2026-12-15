'use client';

import React, { useState } from 'react';
import { Box, Textarea } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import Kbd from './Kbd';
import type { ShortcutId } from '../../lib/keyboardShortcuts';

/**
 * The pieces of asking GodsEye, shared by Home and the GodsEye page so both
 * look and behave the same:
 * - AskLine: where you type. Light type, no box or rule. At rest a caret
 *   blinks where you'd type; the key hint names the next key to press.
 * - AskSuggestions: a few questions to start from; one click asks.
 * - askType / thinkingSx / settle: your question's type, the shimmer while
 *   GodsEye works, and the way an answer settles in.
 */

export const askType = {
  fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.375rem' },
  lineHeight: 1.45,
  fontWeight: t.typography.weights.display,
  letterSpacing: t.typography.tracking.lead,
};

/** A soft light passing over your question while GodsEye works on it. */
export const thinkingSx = {
  backgroundImage: `linear-gradient(90deg, ${t.colors.textTertiary} 0%, ${t.colors.textTertiary} 35%, ${t.colors.textPrimary} 50%, ${t.colors.textTertiary} 65%, ${t.colors.textTertiary} 100%)`,
  backgroundSize: '250% 100%',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  animation: 'askShimmer 1.6s linear infinite',
  '@keyframes askShimmer': { from: { backgroundPosition: '100% 0' }, to: { backgroundPosition: '-150% 0' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none', backgroundImage: 'none', color: t.colors.textTertiary },
};

/** Settles in from just below; `delay` staggers a group. */
export const settle = (delay = 0) => ({
  animation: `askSettle 420ms cubic-bezier(0.23, 1, 0.32, 1) ${delay}ms both`,
  '@keyframes askSettle': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

export const srOnly = { position: 'absolute', width: '1px', height: '1px', m: '-1px', p: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 } as const;

export function AskLine({
  value,
  onChange,
  onSubmit,
  placeholder,
  disabled = false,
  inputRef,
  shortcut,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  disabled?: boolean;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  /** The shortcut that brings you here, shown at rest. */
  shortcut?: ShortcutId;
  id?: string;
}) {
  const [focused, setFocused] = useState(false);
  const idle = !value && !focused && !disabled;
  const hasText = Boolean(value.trim());

  return (
    <Box
      component="form"
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault();
        if (hasText) onSubmit();
      }}
      sx={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: 2 }}
    >
      {/* A caret waiting where you'd type. Gone once the real caret is there. */}
      {idle && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: 0,
            top: '0.18em',
            width: '2px',
            height: '1.1em',
            ...askType,
            bgcolor: t.colors.textTertiary,
            pointerEvents: 'none',
            animation: 'askCaret 1.1s steps(1) infinite',
            '@keyframes askCaret': { '50%': { opacity: 0 } },
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        />
      )}
      <Textarea
        minRows={1}
        maxRows={6}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
        slotProps={{ textarea: { id, ref: inputRef, 'aria-label': 'Ask GodsEye', enterKeyHint: 'send', autoComplete: 'off' } as any }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (hasText) onSubmit();
          } else if (e.key === 'Escape' && value) {
            e.preventDefault();
            onChange('');
          }
        }}
        variant="plain"
        sx={{
          flex: 1,
          minWidth: 0,
          p: 0,
          pl: idle ? 1.75 : 0,
          bgcolor: 'transparent',
          border: 'none',
          boxShadow: 'none',
          fontFamily: t.typography.fontFamily,
          ...askType,
          transition: `padding-left ${t.motion.fast} ease`,
          '--Textarea-focusedThickness': '0px',
          '--Textarea-focusedHighlight': 'transparent',
          '&:hover, &.Mui-focused, &.Mui-disabled': { bgcolor: 'transparent' },
          '& textarea': { color: t.colors.textPrimary, caretColor: t.colors.textPrimary },
          '& textarea::placeholder': { color: t.colors.textTertiary, opacity: focused ? 0.55 : 1, transition: `opacity ${t.motion.fast} ease` },
        }}
      />
      {/* The next key to press: the shortcut at rest, Enter once there's a question. */}
      <Box sx={{ display: { xs: hasText ? 'flex' : 'none', sm: 'flex' }, minWidth: 28, justifyContent: 'flex-end', pt: '0.35em', whiteSpace: 'nowrap' }}>
        {hasText ? (
          <SendKey label="Ask" word="Click" />
        ) : (
          shortcut &&
          !focused && (
            // "Click ⌘ E": click it, or press the keys, to start asking.
            <Box
              component="button"
              type="button"
              aria-label="Start asking"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.form?.querySelector('textarea')?.focus()}
              sx={keyHintSx}
            >
              <Box component="span" sx={wordSx}>Click</Box>
              <Kbd id={shortcut} />
              <Box component="span" sx={{ ...wordSx, ml: 0.75, mr: 0 }}>to activate</Box>
            </Box>
          )
        )}
      </Box>
    </Box>
  );
}

export function AskSuggestions({ items, onAsk, disabled = false }: { items: string[]; onAsk: (q: string) => void; disabled?: boolean }) {
  if (!items.length) return null;
  return (
    <Box component="ul" aria-label="Suggested questions" sx={{ listStyle: 'none', p: 0, m: 0, mt: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
      {items.map((s, i) => (
        <Box component="li" key={s} sx={settle(80 + i * 60)}>
          <Box
            component="button"
            type="button"
            disabled={disabled}
            onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
            onClick={() => onAsk(s)}
            sx={{
              border: 0,
              p: 0,
              bgcolor: 'transparent',
              font: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: t.typography.fontSize.regular,
              letterSpacing: t.typography.tracking.regular,
              lineHeight: 1.6,
              color: t.colors.textTertiary,
              transition: `color ${t.motion.fast} ease`,
              '@media (hover: hover)': { '&:hover': { color: t.colors.textPrimary } },
              '&:focus-visible': { color: t.colors.textPrimary, outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 3, borderRadius: '2px' },
            }}
          >
            {s}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/**
 * The send button everywhere you write: the Enter key itself, shown once
 * there's something to send. On touch screens, where there are no keys, it
 * reads as a word (`label`).
 */
export function SendKey({
  label = 'Send',
  word,
  disabled = false,
  sx,
}: {
  label?: string;
  /** A word before the key, e.g. "Click", so it reads as an instruction. */
  word?: string;
  disabled?: boolean;
  sx?: object;
}) {
  return (
    <Box
      component="button"
      type="submit"
      disabled={disabled}
      aria-label={label}
      title={`${label} (Enter)`}
      sx={{
        border: 0,
        p: 0,
        bgcolor: 'transparent',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        borderRadius: '4px',
        ...settle(0),
        '&:disabled': { opacity: 0.4, cursor: 'default' },
        '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 3 },
        '@media (hover: none)': { '&::after': { content: `"${label}"`, fontSize: t.typography.fontSize.regular, color: t.colors.textPrimary } },
        ...sx,
      }}
    >
      {word && (
        <Box component="span" sx={{ ...wordSx, '@media (hover: none)': { display: 'none' } }}>
          {word}
        </Box>
      )}
      <Kbd keys={['Enter']} />
    </Box>
  );
}

const wordSx = { fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, mr: 0.75, whiteSpace: 'nowrap' as const };

const keyHintSx = {
  border: 0,
  p: 0,
  bgcolor: 'transparent',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  font: 'inherit',
  borderRadius: '4px',
  '@media (hover: none)': { display: 'none' },
  '@media (hover: hover)': { '&:hover span:first-of-type': { color: t.colors.textPrimary } },
  '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 3 },
};

'use client';

import React from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';

/**
 * A word that does something. No fill, no border, but never mistaken for text:
 *
 * - An action ("and 9 more", "Retry", "Edit") is underlined faintly, and the
 *   line brightens on hover. Underlined means "this does something".
 * - One option of a set (Mine / Everyone, tabs, On track / At risk), marked by
 *   aria-pressed, aria-selected, aria-checked or role tab/radio, isn't
 *   underlined at rest; the chosen one carries a solid line instead, so the
 *   set reads as a switch.
 */
type TextButtonProps = {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  href?: string;
  /** For links (with href): open in a new tab safely. */
  target?: string;
  rel?: string;
  sx?: object;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>;

// Joy passes `ownerState` when this is used as a slot (e.g. a MenuButton root); keep it off the DOM.
const TextButton = React.forwardRef<HTMLElement, TextButtonProps>(function TextButton(
  {
    children,
    onClick,
    href,
    sx,
    ownerState: _ownerState,
    component: _component,
    ...rest
  }: TextButtonProps & { ownerState?: unknown; component?: unknown },
  ref
) {
  const r = rest as any;
  const isOption =
    r['aria-pressed'] !== undefined ||
    r['aria-selected'] !== undefined ||
    r['aria-checked'] !== undefined ||
    r.role === 'tab' ||
    r.role === 'radio';
  const chosen = isOption && [r['aria-pressed'], r['aria-selected'], r['aria-checked']].some((v) => v === true || v === 'true');
  const lineSx = isOption
    ? {
        textDecorationLine: chosen ? 'underline' : 'none',
        textDecorationThickness: '1.5px',
        textUnderlineOffset: '7px',
        textDecorationColor: 'currentColor',
      }
    : {
        textDecorationLine: 'underline',
        textDecorationThickness: '1px',
        textUnderlineOffset: '4px',
        textDecorationColor: 'rgba(255, 255, 255, 0.22)',
      };
  return (
    <Box
      {...rest}
      // After the spread: a wrapper (Joy's Tooltip passes component={undefined})
      // must never turn the link or button into a plain div.
      ref={ref as any}
      component={href ? 'a' : 'button'}
      type={href ? undefined : r.type || 'button'}
      href={href}
      onClick={onClick}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: { xs: 44, md: 32 },
        px: 1,
        border: 'none',
        borderRadius: t.radii.sm,
        bgcolor: 'transparent',
        color: isOption ? t.colors.textTertiary : t.colors.textSecondary,
        font: 'inherit',
        fontSize: t.typography.fontSize.small,
        letterSpacing: t.typography.tracking.small,
        ...lineSx,
        cursor: 'pointer',
        transition: `color ${t.motion.fast} ease, text-decoration-color ${t.motion.fast} ease, opacity 100ms ease`,
        // Dims while pressed, so the click is felt.
        '&:active:not(:disabled)': { opacity: 0.7 },
        // A menu trigger stays lit while its menu is open.
        '&[aria-expanded="true"]': { color: t.colors.textPrimary, textDecorationColor: 'currentColor' },
        '@media (hover: hover)': {
          '&:hover:not(:disabled)': { color: t.colors.textPrimary, textDecorationColor: isOption && !chosen ? 'transparent' : 'currentColor' },
        },
        '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
        '&:disabled': { opacity: 0.5, cursor: 'default' },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
});

export default TextButton;

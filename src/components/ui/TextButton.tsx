'use client';

import React from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';

/**
 * A word that does something: grey at rest, bright on hover. No fill, no border.
 * Use for secondary actions ("and 9 more", "Retry", "Close").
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
  { children, onClick, href, sx, ownerState: _ownerState, ...rest }: TextButtonProps & { ownerState?: unknown },
  ref
) {
  return (
    <Box
      ref={ref as any}
      component={href ? 'a' : 'button'}
      type={href ? undefined : 'button'}
      href={href}
      onClick={onClick}
      {...rest}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: { xs: 44, md: 32 },
        px: 1,
        border: 'none',
        borderRadius: t.radii.sm,
        bgcolor: 'transparent',
        color: t.colors.textTertiary,
        font: 'inherit',
        fontSize: t.typography.fontSize.small,
        letterSpacing: t.typography.tracking.small,
        textDecoration: 'none',
        cursor: 'pointer',
        transition: `color ${t.motion.fast} ease`,
        '@media (hover: hover)': { '&:hover': { color: t.colors.textPrimary } },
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

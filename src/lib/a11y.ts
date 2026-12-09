import type { KeyboardEvent } from 'react';

type PressableOptions = {
  /** Toggle buttons and filter pills: is this option currently on? */
  pressed?: boolean;
  /** Disclosure buttons (accordions, "show more"): is the section open? */
  expanded?: boolean;
  /** Navigation items: is this the page or item currently shown? */
  current?: boolean;
  /** Use 'link' for things that take you to another page. */
  role?: 'button' | 'link';
};

/**
 * Makes a non-button element (Box, Typography, …) usable without a mouse:
 * it can be reached with Tab, is announced as a button (or link), and
 * Enter or Space triggers its existing onClick.
 *
 * Spread it on the element next to its onClick:
 *   <Box onClick={open} {...pressable({ current: isActive })}>
 *
 * Prefer a real <Button>/<Link> for new code; this is for existing
 * styled elements that would otherwise need restyling.
 */
export function pressable(options: PressableOptions = {}) {
  const role = options.role ?? 'button';
  return {
    role,
    tabIndex: 0,
    'aria-pressed': options.pressed,
    'aria-expanded': options.expanded,
    'aria-current': options.current ? (role === 'link' ? ('page' as const) : true) : undefined,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      // Ignore keys typed into inputs or buttons nested inside the element.
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || (role === 'button' && e.key === ' ')) {
        e.preventDefault();
        e.currentTarget.click();
      }
    },
  };
}

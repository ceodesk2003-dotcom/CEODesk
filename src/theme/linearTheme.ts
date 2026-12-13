/**
 * CEODesk design tokens.
 *
 * Quiet, flat, dark. Hierarchy comes from type, spacing and contrast, not from
 * boxes, borders or effects. The palette follows the approved Home design
 * (design/home-minimal.html). Every text colour meets 4.5:1 on the canvas.
 */

export const linearTokens = {
  colors: {
    // Surfaces: one flat canvas; raised layers only for things that float.
    canvas: '#0e0e10',
    surface: '#0e0e10',             // Panels sit on the canvas, not on a colour of their own
    subtle: '#141417',              // Inputs and controls
    cardSurface: 'transparent',
    elevated: '#18181b',            // Menus, dialogs, side panels
    hover: 'rgba(255, 255, 255, 0.035)',
    active: 'rgba(255, 255, 255, 0.06)',
    focusRing: 'rgba(255, 255, 255, 0.35)',

    // Primary action: light on dark, one per screen.
    buttonPrimaryBg: '#e6e6e6',
    buttonPrimaryText: '#0e0e10',
    buttonPrimaryHover: '#ffffff',

    // Quiet actions
    buttonInvertBg: '#1c1c1f',
    buttonInvertHover: '#232327',
    buttonSecondaryBg: 'rgba(255, 255, 255, 0.05)',
    buttonSecondaryHover: 'rgba(255, 255, 255, 0.08)',

    // Lines: rare, and barely there.
    borderHairline: '1px',
    borderSubtle: '#202023',
    borderMedium: '#2a2a2e',
    borderFocus: 'rgba(255, 255, 255, 0.35)',

    // Text contrast on the canvas: 15.4 / 8.3 / 5.4 / 5.4 / 5.1 (all ≥ 4.5 on elevated too)
    textPrimary: '#e6e6e6',
    textSecondary: '#aaaaaa',
    textTertiary: '#888888',
    textMuted: '#888888',
    textQuaternary: '#848488',
    textIdle: '#4b4b4e',            // Not for text: small marks and dividers only

    // Accent stays neutral
    accent: '#e6e6e6',
    accentHover: '#ffffff',
    accentSubtle: 'rgba(255, 255, 255, 0.06)',
    accentBorder: 'rgba(255, 255, 255, 0.16)',

    // Signals: used sparingly, always next to a word.
    done: '#5d9e7c',
    risk: '#e0574f',
    warn: '#d8b64a',

    kbdBg: '#1c1c1f',
    kbdText: '#aaaaaa',

    status: {
      backlog: { id: 'backlog', label: 'Backlog', color: '#888888', bg: 'rgba(136, 136, 136, 0.10)' },
      todo: { id: 'todo', label: 'Pending', color: '#d8b64a', bg: 'rgba(216, 182, 74, 0.10)' },
      in_progress: { id: 'in_progress', label: 'In Progress', color: '#d5823a', bg: 'rgba(213, 130, 58, 0.10)' },
      blocked: { id: 'blocked', label: 'Blocked', color: '#e0574f', bg: 'rgba(224, 87, 79, 0.10)' },
      in_review: { id: 'in_review', label: 'In Review', color: '#aaaaaa', bg: 'rgba(170, 170, 170, 0.10)' },
      done: { id: 'done', label: 'Finished', color: '#5d9e7c', bg: 'rgba(93, 158, 124, 0.10)' },
      canceled: { id: 'canceled', label: 'Canceled', color: '#7d7d81', bg: 'rgba(125, 125, 129, 0.10)' },
    },

    issueType: {
      feature: { id: 'feature', label: 'Task', color: '#aaaaaa', bg: 'rgba(170, 170, 170, 0.08)' },
      bug: { id: 'bug', label: 'Error', color: '#e0574f', bg: 'rgba(224, 87, 79, 0.10)' },
      todo: { id: 'todo', label: 'Todo', color: '#888888', bg: 'rgba(136, 136, 136, 0.10)' },
    },

    priority: {
      urgent: { id: 'urgent', label: 'Urgent', color: '#e0574f', icon: '!' },
      high: { id: 'high', label: 'High', color: '#d5823a', icon: 'III' },
      medium: { id: 'medium', label: 'Medium', color: '#d8b64a', icon: 'II' },
      low: { id: 'low', label: 'Low', color: '#888888', icon: 'I' },
      none: { id: 'none', label: 'No Priority', color: '#7d7d81', icon: '-' },
    },

    severity: {
      critical: { id: 'critical', label: 'Critical Defect', color: '#e0574f', bg: 'rgba(224, 87, 79, 0.10)' },
      high: { id: 'high', label: 'High Severity', color: '#d5823a', bg: 'rgba(213, 130, 58, 0.10)' },
      medium: { id: 'medium', label: 'Medium', color: '#d8b64a', bg: 'rgba(216, 182, 74, 0.10)' },
      low: { id: 'low', label: 'Minor / Low', color: '#5d9e7c', bg: 'rgba(93, 158, 124, 0.10)' },
    }
  },

  typography: {
    // --font-inter is set on <html> by next/font in app/layout.tsx.
    fontFamily: 'var(--font-inter), "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    monoFont: '"Berkeley Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    // Light text on dark reads heavier, so weights stay low.
    weights: {
      light: 300,
      display: 380,
      normal: 400,
      medium: 500,
      semibold: 560,
      bold: 600,
    },
    fontSize: {
      micro: '0.6875rem',  // 11px
      mini: '0.75rem',      // 12px
      small: '0.8125rem',   // 13px
      regular: '0.9375rem', // 15px
      large: '1.125rem',    // 18px
      title3: '1.25rem',    // 20px
      title2: '1.5rem',     // 24px
      title1: '2.25rem',    // 36px
      // Home and page-level type
      body: '1.0625rem',    // 17px
      lead: '1.6875rem',    // 27px  (briefings, page intros)
      display: '4rem',      // 64px  (the greeting)
    },
    // Inter "dynamic metrics": tighter tracking as size grows.
    tracking: {
      display: '-0.022em',
      lead: '-0.021em',
      title: '-0.019em',
      body: '-0.013em',
      regular: '-0.009em',
      small: '-0.006em',
      micro: '0em',
    },
    lineHeight: {
      display: 1.1,
      lead: 1.44,
      body: 1.5,
      tight: 1.3,
    }
  },

  radii: {
    r4: '4px',
    r6: '6px',
    r8: '8px',
    r12: '12px',
    r16: '16px',
    r24: '24px',
    r32: '32px',
    rounded: '9999px',
    // Compatibility aliases
    xs: '4px',
    sm: '6px',
    md: '8px',
    lg: '12px',
    full: '9999px',
  },

  dimensions: {
    headerHeight: '48px',
    sidebarWidth: '240px',
    rowHeight: '44px',
    paddingInline: '24px',
    buttonHeightMini: '24px',
    buttonHeightSmall: '32px',
    buttonHeightMedium: '40px',
    buttonHeightLarge: '44px',
  },

  // Only floating layers cast a shadow, and a soft one.
  shadows: {
    low: 'none',
    medium: '0 8px 24px rgba(0, 0, 0, 0.35)',
    high: '0 16px 40px rgba(0, 0, 0, 0.45)',
    elevated: '0 16px 40px rgba(0, 0, 0, 0.45)',
    stackLow: 'none',
    glow: 'none',
    commandMenu: '0 24px 64px rgba(0, 0, 0, 0.55)',
  },

  motion: {
    fast: '120ms',
    base: '180ms',
    slow: '250ms',
    ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  }
};

/**
 * The primary action: a flat, light button. One per screen.
 * Spread into a Joy Button's sx and add size tweaks after it.
 */
export const primaryButtonSx = {
  bgcolor: '#e6e6e6',
  color: '#0e0e10',
  fontWeight: 500,
  borderRadius: '6px',
  border: 'none',
  boxShadow: 'none',
  transition: 'background-color 120ms ease, opacity 120ms ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1)',
  '&:hover': { bgcolor: '#ffffff' },
  // Gives way slightly under the finger; just dims when motion is reduced.
  '&:active:not(:disabled)': { transform: 'scale(0.97)' },
  '@media (prefers-reduced-motion: reduce)': { '&:active:not(:disabled)': { transform: 'none', opacity: 0.85 } },
  '&.Mui-disabled': { bgcolor: '#2a2a2e', color: '#7d7d81' },
} as const;

/** A quiet text action: no fill until hovered. */
export const quietButtonSx = {
  bgcolor: 'transparent',
  color: '#aaaaaa',
  fontWeight: 400,
  borderRadius: '6px',
  transition: 'background-color 120ms ease, color 120ms ease',
  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.035)', color: '#e6e6e6' },
} as const;

/**
 * A field that reads as plain text until you point at it: for inline values
 * such as a task's status or owner. Spread into a Joy Select/Input sx.
 */
export const quietFieldSx = {
  bgcolor: 'transparent',
  borderColor: 'transparent',
  boxShadow: 'none',
  minHeight: 32,
  px: 1,
  ml: -1,
  color: '#e6e6e6',
  fontSize: '0.875rem',
  letterSpacing: '-0.006em',
  transition: 'background-color 120ms ease',
  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.035)' },
  '&.Mui-focused, &:focus-within': { bgcolor: '#141417' },
  '& .MuiSelect-indicator': { opacity: 0, transition: 'opacity 120ms ease' },
  '&:hover .MuiSelect-indicator, &.Mui-focused .MuiSelect-indicator': { opacity: 0.6 },
} as const;

// Old names kept so existing screens keep working; all are flat now.
export const neumorphicLightButtonSx = primaryButtonSx;

export const neumorphicLightCardSx = {
  bgcolor: '#141417',
  color: '#e6e6e6',
  borderRadius: '8px',
  border: 'none',
  boxShadow: 'none',
} as const;

export const neumorphicRecessedSocketSx = {
  bgcolor: 'rgba(14, 14, 16, 0.08)',
  color: 'inherit',
  borderRadius: '9999px',
  boxShadow: 'none',
} as const;

export default linearTokens;

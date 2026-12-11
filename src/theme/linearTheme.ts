/**
 * Authentic Linear Design System Tokens
 * Extracted directly from https://linear.app production stylesheets.
 */

export const linearTokens = {
  colors: {
    // Canvas & backgrounds (Pure monochrome dark architecture)
    canvas: '#08090a',              // Deep obsidian canvas
    surface: '#0f1011',             // Panel / sidebar / drawers
    subtle: '#151618',              // Inputs, selects, and interactive controls only
    cardSurface: 'transparent',     // Frameless borderless lists & sections on #08090a (no grey filled cards, no borders at all)
    elevated: '#1a1b1e',            // Popovers, dialogs, dropdown menus
    hover: 'rgba(255, 255, 255, 0.04)',
    active: 'rgba(255, 255, 255, 0.08)',
    focusRing: 'rgba(255, 255, 255, 0.3)',

    // Primary CTA Button (Linear's signature white-on-dark invert button)
    buttonPrimaryBg: '#ffffff',
    buttonPrimaryText: '#08090a',
    buttonPrimaryHover: '#e6e6e6',

    // Invert / Secondary button colors
    buttonInvertBg: '#282a30',
    buttonInvertHover: '#1f2024',
    buttonSecondaryBg: 'rgba(255, 255, 255, 0.06)',
    buttonSecondaryHover: 'rgba(255, 255, 255, 0.1)',

    // Borders & hairlines (Zero colorful borders)
    borderHairline: '0.5px',
    borderSubtle: 'rgba(255, 255, 255, 0.08)',
    borderMedium: 'rgba(255, 255, 255, 0.14)',
    borderFocus: 'rgba(255, 255, 255, 0.4)',

    // Typography (Pure monochrome neutral)
    textPrimary: '#f7f8f8',
    textSecondary: '#d0d6e0',
    textTertiary: '#8a8f98',
    textMuted: '#6f6e77',
    textQuaternary: '#464850',

    // Neutral Accent (Monochrome)
    accent: '#ffffff',
    accentHover: '#e6e6e6',
    accentSubtle: 'rgba(255, 255, 255, 0.08)',
    accentBorder: 'rgba(255, 255, 255, 0.2)',

    // Keyboard shortcut badge
    kbdBg: '#282a30',
    kbdText: '#f7f8f8',

    // Semantic Statuses (Muted workflow indicators)
    status: {
      backlog: { id: 'backlog', label: 'Backlog', color: '#8a8f98', bg: 'rgba(138, 143, 152, 0.12)' },
      todo: { id: 'todo', label: 'Pending', color: '#f0bf00', bg: 'rgba(240, 191, 0, 0.12)' },
      in_progress: { id: 'in_progress', label: 'In Progress', color: '#fc7840', bg: 'rgba(252, 120, 64, 0.12)' },
      blocked: { id: 'blocked', label: 'Blocked', color: '#eb5757', bg: 'rgba(235, 87, 87, 0.12)' },
      in_review: { id: 'in_review', label: 'In Review', color: '#d0d6e0', bg: 'rgba(208, 214, 224, 0.12)' },
      done: { id: 'done', label: 'Finished', color: '#27a644', bg: 'rgba(39, 166, 68, 0.12)' },
      canceled: { id: 'canceled', label: 'Canceled', color: '#6f6e77', bg: 'rgba(111, 110, 119, 0.12)' },
    },

    // Issue Types
    issueType: {
      feature: { id: 'feature', label: 'Feature', color: '#d0d6e0', bg: 'rgba(208, 214, 224, 0.10)' },
      bug: { id: 'bug', label: 'Error', color: '#eb5757', bg: 'rgba(235, 87, 87, 0.12)' },
      todo: { id: 'todo', label: 'Todo', color: '#8a8f98', bg: 'rgba(138, 143, 152, 0.12)' },
    },

    // Priority System
    priority: {
      urgent: { id: 'urgent', label: 'Urgent', color: '#eb5757', icon: '!' },
      high: { id: 'high', label: 'High', color: '#fc7840', icon: 'III' },
      medium: { id: 'medium', label: 'Medium', color: '#f0bf00', icon: 'II' },
      low: { id: 'low', label: 'Low', color: '#8a8f98', icon: 'I' },
      none: { id: 'none', label: 'No Priority', color: '#6f6e77', icon: '-' },
    },

    // Bug & Error Severities
    severity: {
      critical: { id: 'critical', label: 'Critical Defect', color: '#eb5757', bg: 'rgba(235, 87, 87, 0.12)' },
      high: { id: 'high', label: 'High Severity', color: '#fc7840', bg: 'rgba(252, 120, 64, 0.12)' },
      medium: { id: 'medium', label: 'Medium', color: '#f0bf00', bg: 'rgba(240, 191, 0, 0.12)' },
      low: { id: 'low', label: 'Minor / Low', color: '#27a644', bg: 'rgba(39, 166, 68, 0.12)' },
    }
  },

  typography: {
    // --font-inter is set on <html> by next/font in app/layout.tsx.
    fontFamily: 'var(--font-inter), "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    monoFont: '"Berkeley Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    weights: {
      light: 300,
      normal: 400,
      medium: 510,
      semibold: 590,
      bold: 680,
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

  shadows: {
    low: '0px 1px 4px -1px rgba(0, 0, 0, 0.3)',
    medium: '0px 3px 12px rgba(0, 0, 0, 0.5)',
    high: '0px 7px 24px rgba(0, 0, 0, 0.7)',
    elevated: '0px 7px 24px rgba(0, 0, 0, 0.7)',
    stackLow: '0px -1px 1px 0px rgba(0,0,0,0.1) inset, 0 1px 2px rgba(0,0,0,0.4)',
    glow: 'none',
    commandMenu: '0 20px 50px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.1)',
  }
};

/**
 * Tactile, soft-3D neumorphic surface for light buttons on high-contrast surfaces.
 * Features overhead rim lighting, soft elevation, and a physical pressed state.
 */
export const neumorphicLightButtonSx = {
  background: 'linear-gradient(180deg, #ffffff 0%, #eff1f5 100%)',
  bgcolor: '#f7f8fa',
  color: '#111114',
  fontWeight: 600,
  borderRadius: '9999px',
  border: '1px solid rgba(0, 0, 0, 0.08)',
  borderBottomColor: 'rgba(0, 0, 0, 0.16)',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.22), 0 1px 3px rgba(0, 0, 0, 0.12)',
  transition: 'transform 120ms ease, box-shadow 140ms ease, background 140ms ease',
  '&:hover': {
    background: 'linear-gradient(180deg, #ffffff 0%, #f5f6f9 100%)',
    bgcolor: '#ffffff',
    transform: 'translateY(-0.5px)',
    boxShadow:
      'inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(0, 0, 0, 0.06), 0 6px 16px rgba(0, 0, 0, 0.26), 0 2px 4px rgba(0, 0, 0, 0.14)',
  },
  '&:active': {
    transform: 'translateY(1px)',
    background: 'linear-gradient(180deg, #e5e7ec 0%, #f1f2f6 100%)',
    borderTopColor: 'rgba(0, 0, 0, 0.14)',
    borderBottomColor: 'rgba(0, 0, 0, 0.06)',
    boxShadow:
      'inset 0 2px 5px rgba(0, 0, 0, 0.18), inset 0 1px 2px rgba(0, 0, 0, 0.12)',
  },
  '&.Mui-disabled': {
    background: 'linear-gradient(180deg, #e2e4e8 0%, #d5d8de 100%)',
    color: 'rgba(17, 17, 20, 0.45)',
    boxShadow: 'none',
    transform: 'none',
  },
} as const;

/**
 * Tactile, soft-3D neumorphic surface for light squircle cards.
 */
export const neumorphicLightCardSx = {
  background: 'linear-gradient(180deg, #ffffff 0%, #f1f3f7 100%)',
  bgcolor: '#f8f9fb',
  color: '#111114',
  borderRadius: '16px',
  border: '1px solid rgba(0, 0, 0, 0.07)',
  borderBottomColor: 'rgba(0, 0, 0, 0.14)',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(0, 0, 0, 0.05), 0 6px 18px rgba(0, 0, 0, 0.16), 0 2px 4px rgba(0, 0, 0, 0.08)',
  transition: 'transform 140ms ease, box-shadow 140ms ease',
} as const;

/**
 * Recessed inner socket for icons, badges, or toggles placed inside a light neumorphic button/card.
 */
export const neumorphicRecessedSocketSx = {
  background: 'linear-gradient(180deg, #e2e5eb 0%, #eef0f4 100%)',
  color: '#111114',
  borderRadius: '9999px',
  boxShadow:
    'inset 0 1.5px 3px rgba(0, 0, 0, 0.16), 0 1px 0 rgba(255, 255, 255, 0.85)',
} as const;

/**
 * Style for the white, high-contrast primary button (the main action on a screen).
 * Spread it into a Joy Button's sx and add any size tweaks after it.
 */
export const primaryButtonSx = neumorphicLightButtonSx;

export default linearTokens;

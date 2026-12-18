import { extendTheme } from '@mui/joy/styles';
import { linearTokens } from './theme/linearTheme';

const c = linearTokens.colors;
const motion = `${linearTokens.motion.fast} ease`;

// Dark only. Joy needs both schemes defined, so both use the same palette.
const palette = {
  mode: 'dark',
  primary: {
    50: '#ffffff',
    100: '#f2f2f2',
    200: '#e6e6e6',
    300: '#cccccc',
    400: '#aaaaaa',
    500: '#e6e6e6',
    600: '#ffffff',
    700: '#cccccc',
    800: '#888888',
    900: '#4b4b4e',
    solidBg: c.buttonPrimaryBg,
    solidColor: c.buttonPrimaryText,
    solidHoverBg: c.buttonPrimaryHover,
    solidActiveBg: '#cccccc',
    solidDisabledBg: c.borderMedium,
    solidDisabledColor: c.textQuaternary,
    plainColor: c.textSecondary,
    plainHoverBg: c.hover,
    plainActiveBg: c.active,
    softColor: c.textPrimary,
    softBg: c.buttonSecondaryBg,
    softHoverBg: c.buttonSecondaryHover,
    softActiveBg: c.active,
    outlinedColor: c.textSecondary,
    outlinedBorder: c.borderMedium,
    outlinedHoverBg: c.hover,
    outlinedHoverBorder: c.borderMedium,
  },
  neutral: {
    plainColor: c.textSecondary,
    plainHoverColor: c.textPrimary,
    plainHoverBg: c.hover,
    plainActiveBg: c.active,
    softColor: c.textSecondary,
    softBg: c.buttonSecondaryBg,
    softHoverBg: c.buttonSecondaryHover,
    outlinedColor: c.textSecondary,
    outlinedBorder: c.borderMedium,
    outlinedHoverBg: c.hover,
  },
  danger: {
    500: c.risk,
    solidBg: c.risk,
    solidHoverBg: '#e86b64',
    plainColor: c.risk,
    plainHoverBg: 'rgba(224, 87, 79, 0.08)',
    softColor: c.risk,
    softBg: 'rgba(224, 87, 79, 0.10)',
    softHoverBg: 'rgba(224, 87, 79, 0.16)',
  },
  background: {
    body: c.canvas,
    surface: c.canvas,
    level1: c.canvas,
    level2: c.subtle,
    level3: c.elevated,
    popup: c.elevated,
    tooltip: c.elevated,
  },
  text: {
    primary: c.textPrimary,
    secondary: c.textSecondary,
    tertiary: c.textTertiary,
    icon: c.textTertiary,
  },
  divider: c.borderSubtle,
  focusVisible: c.focusRing,
};

const fieldRoot = (prefix: 'Input' | 'Textarea' | 'Select') => ({
  borderRadius: linearTokens.radii.sm,
  backgroundColor: c.subtle,
  borderColor: 'transparent',
  color: c.textPrimary,
  boxShadow: 'none',
  transition: `border-color ${motion}`,
  [`--${prefix}-focusedThickness`]: '1px',
  [`--${prefix}-focusedHighlight`]: c.borderFocus,
  [`--${prefix}-placeholderColor`]: c.textQuaternary,
  [`--${prefix}-placeholderOpacity`]: 1,
  '&:hover': { borderColor: c.borderMedium },
  '&.Mui-focused, &:focus-within': {
    borderColor: c.borderFocus,
    boxShadow: 'none',
    outline: 'none',
  },
});

// Motion. One ease-out for things arriving; durations stay short because
// these surfaces are used many times a day. Exits are instant.
const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
const reduced = '@media (prefers-reduced-motion: reduce)';

// A popup grows out of the side next to whatever opened it. `scale` (not
// `transform`) so it never fights the positioning transform Joy sets.
const popIn = (ms: number) => ({
  animation: `ceodeskPopIn ${ms}ms ${easeOut}`,
  '@keyframes ceodeskPopIn': { from: { opacity: 0, scale: '0.97' }, to: { opacity: 1, scale: '1' } },
  transformOrigin: 'top center',
  '&[data-popper-placement^="top"]': { transformOrigin: 'bottom center' },
  '&[data-popper-placement^="bottom-end"]': { transformOrigin: 'top right' },
  '&[data-popper-placement^="bottom-start"]': { transformOrigin: 'top left' },
  '&[data-popper-placement^="top-end"]': { transformOrigin: 'bottom right' },
  '&[data-popper-placement^="top-start"]': { transformOrigin: 'bottom left' },
  [reduced]: { animationName: 'ceodeskFadeIn', '@keyframes ceodeskFadeIn': { from: { opacity: 0 }, to: { opacity: 1 } } },
});

const popupSurface = {
  backgroundColor: c.elevated,
  border: 'none',
  borderRadius: linearTokens.radii.md,
  boxShadow: linearTokens.shadows.elevated,
  padding: '4px',
  ...popIn(150),
};

// Pressing a solid button gives way slightly under the finger.
const pressable = {
  transition: `background-color ${motion}, color ${motion}, opacity ${motion}, transform 160ms ${easeOut}`,
  '&:active:not(:disabled)': { transform: 'scale(0.97)' },
  [reduced]: { '&:active:not(:disabled)': { transform: 'none', opacity: 0.85 } },
};

const listItem = {
  borderRadius: linearTokens.radii.xs,
  color: c.textSecondary,
  fontSize: linearTokens.typography.fontSize.small,
  '&:hover': {
    backgroundColor: c.hover,
    color: c.textPrimary,
  },
};

const theme = extendTheme({
  defaultMode: 'dark',
  cssVarPrefix: 'joy',
  // Dropdown lists, menus and dialogs open in their own layer at the page
  // level. Joy's defaults (1000 and 1300) are under the side panels (task
  // details, 1301), so a Status list or a "Delete comment?" dialog opened from
  // a panel was hidden behind it. Dialogs 1310: above panels. Lists and menus
  // 1350: above dialogs too. Both under toasts (1400) and tooltips (1500).
  zIndex: {
    badge: 1,
    table: 10,
    popup: 1350,
    modal: 1310,
    snackbar: 1400,
    tooltip: 1500,
  },
  colorSchemes: {
    light: { palette },
    dark: { palette },
  },
  fontFamily: {
    body: linearTokens.typography.fontFamily,
    display: linearTokens.typography.fontFamily,
    code: linearTokens.typography.monoFont,
  },
  fontWeight: {
    sm: 400,
    md: 500,
    lg: 560,
    xl: 600,
  },
  components: {
    JoyButton: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.sm,
          fontWeight: 500,
          boxShadow: 'none',
          ...pressable,
        },
      },
    },
    JoyIconButton: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.sm,
          ...pressable,
        },
      },
    },
    JoyCard: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.md,
          border: 'none',
          backgroundColor: 'transparent',
          boxShadow: 'none',
        },
      },
    },
    JoyChip: {
      styleOverrides: {
        root: {
          fontWeight: 400,
          borderRadius: linearTokens.radii.xs,
        },
      },
    },
    JoyInput: {
      styleOverrides: {
        root: {
          ...fieldRoot('Input'),
          '& input:focus': { outline: 'none' },
        },
      },
    },
    JoyTextarea: {
      styleOverrides: {
        root: {
          ...fieldRoot('Textarea'),
          '& textarea:focus': { outline: 'none' },
        },
      },
    },
    JoySelect: {
      styleOverrides: {
        root: {
          ...fieldRoot('Select'),
          color: c.textSecondary,
        },
        listbox: popupSurface,
      },
    },
    JoyOption: {
      styleOverrides: {
        root: {
          ...listItem,
          '&[aria-selected="true"]': {
            backgroundColor: c.active,
            color: c.textPrimary,
            fontWeight: 500,
          },
        },
      },
    },
    JoyModal: {
      styleOverrides: {
        backdrop: {
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'none',
          animation: `ceodeskBackdropIn 200ms ease`,
          '@keyframes ceodeskBackdropIn': { from: { opacity: 0 }, to: { opacity: 1 } },
        },
      },
    },
    JoyModalDialog: {
      styleOverrides: {
        root: {
          backgroundColor: c.elevated,
          border: 'none',
          borderRadius: linearTokens.radii.lg,
          boxShadow: linearTokens.shadows.commandMenu,
          color: c.textPrimary,
          // Dialogs settle in from slightly smaller. (The ⌘K palette opts out.)
          animation: `ceodeskDialogIn 200ms ${easeOut}`,
          '@keyframes ceodeskDialogIn': { from: { opacity: 0, scale: '0.96' }, to: { opacity: 1, scale: '1' } },
          [reduced]: { animationName: 'ceodeskDialogFade', '@keyframes ceodeskDialogFade': { from: { opacity: 0 }, to: { opacity: 1 } } },
        },
      },
    },
    JoyMenu: {
      styleOverrides: {
        root: popupSurface,
      },
    },
    JoyMenuItem: {
      styleOverrides: {
        root: listItem,
      },
    },
    JoyDivider: {
      styleOverrides: {
        root: {
          '--Divider-lineColor': c.borderSubtle,
        },
      },
    },
    JoyTooltip: {
      styleOverrides: {
        root: {
          backgroundColor: c.elevated,
          color: c.textSecondary,
          boxShadow: linearTokens.shadows.medium,
          fontSize: linearTokens.typography.fontSize.mini,
          ...popIn(125),
        },
      },
    },
  },
} as any);

export default theme;

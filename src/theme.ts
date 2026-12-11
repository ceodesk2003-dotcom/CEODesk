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

const popupSurface = {
  backgroundColor: c.elevated,
  border: 'none',
  borderRadius: linearTokens.radii.md,
  boxShadow: linearTokens.shadows.elevated,
  padding: '4px',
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
          transition: `background-color ${motion}, color ${motion}, opacity ${motion}`,
          '&:active': { opacity: 0.85 },
        },
      },
    },
    JoyIconButton: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.sm,
          transition: `background-color ${motion}, color ${motion}`,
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
        },
      },
    },
  },
} as any);

export default theme;

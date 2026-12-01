import { extendTheme } from '@mui/joy/styles';
import { linearTokens } from './theme/linearTheme';

const theme = extendTheme({
  defaultMode: 'dark',
  cssVarPrefix: 'joy',
  colorSchemes: {
    light: {
      palette: {
        mode: 'dark',
        primary: {
          50: '#ffffff',
          100: '#f7f8f8',
          200: '#eceeed',
          300: '#d0d6e0',
          400: '#8a8f98',
          500: '#ffffff',
          600: '#e6e6e6',
          700: '#cccccc',
          800: '#999999',
          900: '#666666',
        },
        background: {
          body: '#08090a',
          surface: '#0f1011',
          level1: '#08090a',
          level2: '#0f1011',
          level3: '#151618',
          popup: '#1a1b1e',
        },
        text: {
          primary: '#f7f8f8',
          secondary: '#d0d6e0',
          tertiary: '#8a8f98',
        },
        divider: 'rgba(255, 255, 255, 0.08)',
        border: 'rgba(255, 255, 255, 0.08)',
      },
    },
    dark: {
      palette: {
        mode: 'dark',
        primary: {
          50: '#ffffff',
          100: '#f7f8f8',
          200: '#eceeed',
          300: '#d0d6e0',
          400: '#8a8f98',
          500: '#ffffff',
          600: '#e6e6e6',
          700: '#cccccc',
          800: '#999999',
          900: '#666666',
        },
        background: {
          body: '#08090a',
          surface: '#0f1011',
          level1: '#08090a',
          level2: '#0f1011',
          level3: '#151618',
          popup: '#1a1b1e',
        },
        text: {
          primary: '#f7f8f8',
          secondary: '#d0d6e0',
          tertiary: '#8a8f98',
        },
        divider: 'rgba(255, 255, 255, 0.08)',
        border: 'rgba(255, 255, 255, 0.08)',
      },
    },
  },
  fontFamily: {
    body: '"Inter Variable", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    display: '"Inter Variable", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    code: '"Berkeley Mono", ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  },
  components: {
    JoyButton: {
      styleOverrides: {
        root: {
          borderRadius: '6px',
          fontWeight: 510,
          transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          '&:active': {
            transform: 'scale(0.97)',
          },
        },
      },
    },
    JoyCard: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          backgroundColor: '#151618',
        },
      },
    },
    JoyInput: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.sm,
          backgroundColor: linearTokens.colors.subtle,
          borderColor: linearTokens.colors.borderSubtle,
          color: linearTokens.colors.textPrimary,
          '--Input-focusedThickness': '0px',
          '--Input-focusedHighlight': 'transparent',
          '&:hover': {
            borderColor: linearTokens.colors.borderMedium,
          },
          '&.Mui-focused': {
            borderColor: linearTokens.colors.borderSubtle,
            boxShadow: 'none',
            outline: 'none',
          },
          '& input:focus': {
            outline: 'none',
          },
        },
      },
    },
    JoyTextarea: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.sm,
          backgroundColor: linearTokens.colors.subtle,
          borderColor: linearTokens.colors.borderSubtle,
          color: linearTokens.colors.textPrimary,
          '--Textarea-focusedThickness': '0px',
          '--Textarea-focusedHighlight': 'transparent',
          '&:hover': {
            borderColor: linearTokens.colors.borderMedium,
          },
          '&.Mui-focused': {
            borderColor: linearTokens.colors.borderSubtle,
            boxShadow: 'none',
            outline: 'none',
          },
          '& textarea:focus': {
            outline: 'none',
          },
        },
      },
    },
    JoyModal: {
      styleOverrides: {
        backdrop: {
          backgroundColor: 'rgba(8, 9, 10, 0.72)',
          backdropFilter: 'blur(4px)',
        },
      },
    },
    JoyModalDialog: {
      styleOverrides: {
        root: {
          backgroundColor: linearTokens.colors.elevated,
          borderColor: linearTokens.colors.borderMedium,
          borderRadius: linearTokens.radii.lg,
          boxShadow: linearTokens.shadows.commandMenu,
          color: linearTokens.colors.textPrimary,
        },
      },
    },
    JoyMenu: {
      styleOverrides: {
        root: {
          backgroundColor: linearTokens.colors.elevated,
          borderColor: linearTokens.colors.borderMedium,
          borderRadius: linearTokens.radii.md,
          boxShadow: linearTokens.shadows.elevated,
          padding: '4px',
        },
      },
    },
    JoyMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.xs,
          color: linearTokens.colors.textSecondary,
          fontSize: linearTokens.typography.fontSize.small,
          '&:hover': {
            backgroundColor: linearTokens.colors.hover,
            color: linearTokens.colors.textPrimary,
          },
        },
      },
    },
    JoySelect: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.sm,
          backgroundColor: linearTokens.colors.subtle,
          borderColor: linearTokens.colors.borderSubtle,
          color: linearTokens.colors.textSecondary,
          outline: 'none',
          '&:hover': {
            borderColor: linearTokens.colors.borderMedium,
          },
          '&:focus-within, &.Mui-focused': {
            borderColor: linearTokens.colors.borderSubtle,
            boxShadow: 'none',
            outline: 'none',
          },
        },
        listbox: {
          backgroundColor: linearTokens.colors.elevated,
          borderColor: linearTokens.colors.borderMedium,
          borderRadius: linearTokens.radii.md,
          boxShadow: linearTokens.shadows.elevated,
          padding: '4px',
        },
      },
    },
    JoyOption: {
      styleOverrides: {
        root: {
          borderRadius: linearTokens.radii.xs,
          color: linearTokens.colors.textSecondary,
          fontSize: linearTokens.typography.fontSize.small,
          '&:hover': {
            backgroundColor: linearTokens.colors.hover,
            color: linearTokens.colors.textPrimary,
          },
          '&[aria-selected="true"]': {
            backgroundColor: linearTokens.colors.active,
            color: linearTokens.colors.textPrimary,
            fontWeight: 600,
          },
        },
      },
    },
  },
} as any);

export default theme;

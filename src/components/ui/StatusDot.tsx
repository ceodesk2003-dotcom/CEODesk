import Box from '@mui/joy/Box';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';

/**
 * The small coloured dot next to a task's status. While a change is being
 * saved (`saving`), it breathes slowly: the new status shows at once, and the
 * dot says it isn't stored yet. With reduced motion, it is dimmed instead.
 */
export default function StatusDot({ color, saving = false }: { color: string; saving?: boolean }) {
  return (
    <Box
      aria-hidden
      component="span"
      sx={{
        width: 6,
        height: 6,
        borderRadius: '50%',
        bgcolor: color,
        flexShrink: 0,
        ...(saving && {
          animation: 'ceodeskStatusSaving 900ms ease-in-out infinite alternate',
          '@keyframes ceodeskStatusSaving': { from: { opacity: 1 }, to: { opacity: 0.25 } },
          '@media (prefers-reduced-motion: reduce)': { animation: 'none', opacity: 0.4 },
        }),
      }}
    />
  );
}

/** Read by screen readers next to a status that is being saved. */
export const savingText = (
  <Box
    component="span"
    sx={{
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      clip: 'rect(0 0 0 0)',
      whiteSpace: 'nowrap',
    }}
  >
    Saving
  </Box>
);

/**
 * The arrow on a status menu. It shows only where the status can be changed:
 * people who can't change a task see the status as plain text, with no menu
 * and no arrow. It turns over while the menu is open.
 */
export const statusMenuArrow = <KeyboardArrowDownRounded aria-hidden sx={{ fontSize: 16 }} />;

/** Styles for a status menu that carries `statusMenuArrow`. */
export const statusMenuArrowSx = {
  '& .MuiSelect-indicator': {
    opacity: 0.6,
    ml: 0.25,
    transition: 'transform 150ms ease, opacity 120ms ease',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  '&:hover .MuiSelect-indicator, &.Mui-focused .MuiSelect-indicator': { opacity: 1 },
  '&.Mui-expanded .MuiSelect-indicator': { transform: 'rotate(180deg)' },
} as const;

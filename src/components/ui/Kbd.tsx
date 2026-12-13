'use client';

import React, { useEffect, useState } from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { isMacOS, shortcutFor, shortcutText, type ShortcutId } from '../../lib/keyboardShortcuts';

/** True on a Mac. Starts false on the server, then settles on the first render. */
export function useIsMac() {
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(isMacOS()), []);
  return mac;
}

/**
 * A shortcut shown as small keys. Hidden on touch screens, where there's no
 * keyboard to press them on. Pass `id` for an app shortcut, or `keys`.
 */
export default function Kbd({
  id,
  keys: keysProp,
  then: thenProp,
  compact,
  className,
  sx,
}: {
  id?: ShortcutId;
  keys?: string[];
  then?: boolean;
  /** Leave out the word "then" between keys, where space is tight. */
  compact?: boolean;
  className?: string;
  sx?: any;
}) {
  const mac = useIsMac();
  const s = id ? shortcutFor(id, mac) : { keys: keysProp || [], then: thenProp };
  return (
    <Box
      component="span"
      className={className}
      aria-label={`Shortcut: ${shortcutText(s)}`}
      title={shortcutText(s)}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.375,
        flexShrink: 0,
        '@media (hover: none)': { display: 'none' },
        ...sx,
      }}
    >
      {s.keys.map((k, i) => (
        <React.Fragment key={i}>
          {s.then && !compact && i > 0 && (
            <Box component="span" aria-hidden sx={{ fontSize: 10, color: t.colors.textTertiary, px: 0.125 }}>
              then
            </Box>
          )}
          <Box
            component="kbd"
            aria-hidden
            sx={{
              minWidth: 18,
              height: 18,
              px: 0.5,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
              bgcolor: t.colors.kbdBg,
              color: t.colors.kbdText,
              fontFamily: 'inherit',
              fontSize: 11,
              fontWeight: t.typography.weights.normal,
              lineHeight: 1,
              letterSpacing: 0,
            }}
          >
            {k}
          </Box>
        </React.Fragment>
      ))}
    </Box>
  );
}

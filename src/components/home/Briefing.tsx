'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { BRIEFING_HIGHLIGHT } from '../../lib/home/selectors';

/**
 * The briefing, typed out once. A click or any key shows it all at once; with
 * reduced motion it simply appears. Later changes (live updates) swap in place
 * without retyping. The part that needs the person is brighter.
 */
export default function Briefing({
  text,
  onDone,
  animate = true,
}: {
  text: string;
  onDone?: () => void;
  /** False shows the sentence at once (e.g. it was already typed out today). */
  animate?: boolean;
}) {
  const [shown, setShown] = useState(animate ? 0 : text.length);
  const typed = useRef(!animate);

  useEffect(() => {
    const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typed.current) {
      typed.current = true;
      setShown(text.length);
      onDone?.();
      return;
    }
    setShown(0);
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      typed.current = true;
      clearTimeout(timer);
      setShown(text.length);
      onDone?.();
    };
    const tick = () => {
      i += 1;
      setShown(i);
      if (i >= text.length) return finish();
      const ch = text[i - 1];
      timer = setTimeout(tick, ch === '.' || ch === ',' || ch === ':' ? 170 : 20);
    };
    timer = setTimeout(tick, 120);
    window.addEventListener('pointerdown', finish, { once: true });
    window.addEventListener('keydown', finish, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', finish);
      window.removeEventListener('keydown', finish);
    };
    // onDone is a notification only; restarting on its identity would retype.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const visible = text.slice(0, shown);
  const match = BRIEFING_HIGHLIGHT.exec(text);
  let content: React.ReactNode = visible;
  if (match) {
    const start = match.index;
    const end = start + match[0].length;
    content = (
      <>
        {visible.slice(0, start)}
        <Box component="strong" sx={{ fontWeight: 'inherit', color: t.colors.textPrimary }}>
          {visible.slice(start, end)}
        </Box>
        {visible.slice(end)}
      </>
    );
  }
  const typing = shown < text.length;

  return (
    <Box
      component="p"
      sx={{
        position: 'relative',
        m: 0,
        mt: 3,
        maxWidth: '24em',
        fontSize: { xs: '1.25rem', sm: '1.375rem', md: t.typography.fontSize.lead },
        lineHeight: t.typography.lineHeight.lead,
        fontWeight: t.typography.weights.display,
        letterSpacing: t.typography.tracking.lead,
        color: t.colors.textSecondary,
        textWrap: 'pretty',
        minHeight: '1.44em',
      }}
    >
      {/* Screen readers get the whole sentence once, not letter by letter. (In sx a bare 1 means 100%, so sizes are in px.) */}
      <Box component="span" sx={{ position: 'absolute', width: '1px', height: '1px', m: '-1px', p: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>
        {text}
      </Box>
      <Box component="span" aria-hidden>
        {content}
        {typing && (
          <Box
            component="span"
            sx={{
              display: 'inline-block',
              width: '2px',
              height: '1.05em',
              ml: '2px',
              verticalAlign: '-0.15em',
              bgcolor: t.colors.textTertiary,
              animation: 'briefingCaret 1s steps(1) infinite',
              '@keyframes briefingCaret': { '50%': { opacity: 0 } },
            }}
          />
        )}
      </Box>
    </Box>
  );
}

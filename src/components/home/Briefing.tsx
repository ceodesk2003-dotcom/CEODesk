'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { PersonName } from '../ui/People';
import { sourceSx } from '../ui/LinkedAnswer';
import type { BriefingSegment, BriefingSource } from '../../lib/home/selectors';

/**
 * The briefing, typed out once. A click or any key shows it all at once; with
 * reduced motion it simply appears. The part that needs the person (marked by
 * the writer) is brighter. Once it is shown, names show who the person is on
 * hover, and tasks and reports open where they live.
 */
export default function Briefing({
  text,
  segments,
  onOpenSource,
  onDone,
  animate = true,
}: {
  text: string;
  segments: BriefingSegment[];
  /** Opens a task or report the briefing mentions. */
  onOpenSource?: (source: BriefingSource) => void;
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

  const typing = shown < text.length;

  // While typing, the pieces are plain text (a click then only finishes the
  // typing, it never opens something by accident).
  let left = shown;
  const content = segments.map((seg, i) => {
    if (left <= 0) return null;
    const part = seg.text.slice(0, left);
    left -= seg.text.length;
    const brightSx = seg.bright ? { color: t.colors.textPrimary } : null;
    if (typing || !seg.source) {
      return (
        <Box key={i} component="span" className="bseg" sx={brightSx || undefined}>
          {part}
        </Box>
      );
    }
    const source = seg.source;
    if (source.type === 'person') {
      return (
        <PersonName key={i} uid={source.uid} className="bsrc" sx={{ ...sourceSx, cursor: 'default' }}>
          {part}
        </PersonName>
      );
    }
    const open = () => onOpenSource?.(source);
    // A span, not a <button>: a button lays out as a block and breaks the line.
    return (
      <Box
        key={i}
        component="span"
        className="bsrc"
        role="button"
        tabIndex={0}
        onClick={open}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        }}
        aria-label={`${part}, open ${source.type === 'issue' ? 'task' : 'report'}`}
        sx={{ ...sourceSx, cursor: 'pointer' }}
      >
        {part}
      </Box>
    );
  });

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
        // Pointing at a source quiets everything else, so the phrase stands alone.
        '& .bseg, & .bsrc': { transition: 'color 180ms ease, background-color 180ms ease' },
        '&:has(.bsrc:hover, .bsrc:focus-visible) .bseg, &:has(.bsrc:hover, .bsrc:focus-visible) .bsrc:not(:hover):not(:focus-visible)': {
          color: t.colors.textTertiary,
        },
        '@media (prefers-reduced-motion: reduce)': { '& .bseg, & .bsrc': { transition: 'none' } },
      }}
    >
      {/* While typing, screen readers get the whole sentence once, not letter by letter. (In sx a bare 1 means 100%, so sizes are in px.) */}
      {typing && (
        <Box component="span" sx={{ position: 'absolute', width: '1px', height: '1px', m: '-1px', p: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>
          {text}
        </Box>
      )}
      <Box component="span" aria-hidden={typing || undefined}>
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


'use client';

import { useEffect, useState } from 'react';

/**
 * Types each example out, holds it, erases it, then moves to the next, as if
 * someone were typing into the empty box. With reduced motion the examples
 * change whole every few seconds. It waits while the tab is hidden or `active`
 * is false, and returns '' then.
 */
export function useTypedExamples(examples: string[], active: boolean): string {
  const [text, setText] = useState('');
  // Restart only when the examples really change, not on every new array.
  const key = examples.join('\n');

  useEffect(() => {
    const list = key ? key.split('\n') : [];
    if (!active || list.length === 0) {
      setText('');
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = Math.floor(Math.random() * list.length);
    let pos = 0;
    let phase: 'type' | 'hold' | 'erase' = 'type';
    let timer: ReturnType<typeof setTimeout>;
    const later = (ms: number) => {
      timer = setTimeout(tick, ms);
    };

    function tick() {
      if (document.hidden) return later(600);
      const example = list[i];
      if (reduce) {
        setText(example);
        i = (i + 1) % list.length;
        return later(3500);
      }
      if (phase === 'type') {
        pos += 1;
        setText(example.slice(0, pos));
        if (pos < example.length) return later(45 + Math.random() * 45);
        phase = 'hold';
        return later(2000);
      }
      if (phase === 'hold') {
        phase = 'erase';
        return later(0);
      }
      pos -= 1;
      setText(example.slice(0, pos));
      if (pos > 0) return later(18);
      phase = 'type';
      i = (i + 1) % list.length;
      later(400);
    }

    later(500);
    return () => clearTimeout(timer);
  }, [key, active]);

  return active ? text : '';
}

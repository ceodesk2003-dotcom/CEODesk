'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Input } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../../theme/linearTheme';
import type { DemoRole } from './DemoBar';
import { forgetDemoVisitDocs } from '../../../lib/demoDocsVisit';

/**
 * Arriving in the demo: the visitor gives their name, then is handed a seat in
 * the company and a few questions to find the answers to. The answers are not
 * given: the point is to see how quickly the app lets them connect the dots.
 * Next, what CEODesk does for them, then Walk in (as the mobile app). Typed out
 * over the whole app, in the middle of the screen, with a soft key click.
 */

type Line = { text: string; kind: 'title' | 'body' | 'ask' };

function storyFor(role: DemoRole, name: string): Line[] {
  const real =
    'Drishti Labs makes camera software for traffic police. Everything inside comes from a real company’s work: its tasks, conversations and daily reports, with names changed to protect the people in it.';
  const end = { text: 'When the picture is clear, press Leave demo at the top and tell us how clear it became.', kind: 'body' as const };
  if (role === 'ceo') {
    return [
      { text: `Welcome to Drishti Labs, ${name}.`, kind: 'title' },
      { text: 'From this moment, you are its CEO.', kind: 'body' },
      { text: real, kind: 'body' },
      { text: 'You have just walked in, and no one will brief you. Your three teams have been busy for months, and not everything is going well. Find out:', kind: 'body' },
      { text: 'What needs you today?', kind: 'ask' },
      { text: 'Which team is stuck, and on what?', kind: 'ask' },
      { text: 'What is the company betting on next?', kind: 'ask' },
      end,
    ];
  }
  if (role === 'lead') {
    return [
      { text: `Welcome to Drishti Labs, ${name}.`, kind: 'title' },
      { text: 'From this moment, you lead Vision AI, the team that trains the models.', kind: 'body' },
      { text: real, kind: 'body' },
      { text: 'You have just walked in, and no one will brief you. Your team has been busy for months, and not everything is going well. Find out:', kind: 'body' },
      { text: 'Who on your team is stuck, and why?', kind: 'ask' },
      { text: 'What is late, and what is it waiting on?', kind: 'ask' },
      { text: 'What does your CEO need from you?', kind: 'ask' },
      end,
    ];
  }
  return [
    { text: `Welcome to Drishti Labs, ${name}.`, kind: 'title' },
    { text: 'From this moment, you are an engineer in Vision AI.', kind: 'body' },
    { text: real, kind: 'body' },
    { text: 'You have just walked in, and no one will brief you. Your team has been busy for months. Find out:', kind: 'body' },
    { text: 'What is on your plate today?', kind: 'ask' },
    { text: 'Who is waiting on you?', kind: 'ask' },
    { text: 'What should you finish first?', kind: 'ask' },
    end,
  ];
}

/** After the seat, before walking in (asked for 2026-12-26, as the mobile app's demoPromise). */
const PROMISE: Line[] = [
  { text: 'You won’t have to go looking.', kind: 'title' },
  {
    text: 'Most tools make you dig through chats, boards and reports to learn what is going on. CEODesk turns that around: it brings the information to you.',
    kind: 'body',
  },
  { text: 'Open it, and what needs you is already waiting. Ask the search what you want to know, and the answer comes to you.', kind: 'body' },
  { text: 'No noise, no distractions: your whole team sees what needs their attention, and the work keeps moving forward.', kind: 'body' },
  { text: 'Every minute you don’t spend searching is a minute you get back. That is how we buy you time.', kind: 'body' },
];

const ASK_NAME: Line[] = [
  { text: 'Before you walk in,', kind: 'title' },
  { text: 'what should we call you?', kind: 'body' },
];

// --- The visitor's name: kept in this browser tab only, never stored by the app ---------------

const NAME_KEY = 'ceodesk-demo-visitor';
const NAME_EVENT = 'ceodesk-demo-visitor';

function readName(): string {
  try {
    return window.sessionStorage.getItem(NAME_KEY) || '';
  } catch {
    return '';
  }
}
function saveName(name: string) {
  try {
    window.sessionStorage.setItem(NAME_KEY, name);
  } catch {
    // No storage (some private modes): it is asked again next time.
  }
  window.dispatchEvent(new Event(NAME_EVENT));
}

/** Leaving the demo forgets the visitor's name, so the next person in this tab is asked again. */
export function forgetDemoVisitor() {
  try {
    window.sessionStorage.removeItem(NAME_KEY);
    ['ceo', 'lead', 'member'].forEach((r) => window.sessionStorage.removeItem(`ceodesk-demo-welcome-${r}`));
  } catch {
    // Nothing stored.
  }
  // And the docs they added this visit.
  forgetDemoVisitDocs();
}

/** The name the demo visitor gave, or '' (empty until they give it). */
export function useDemoVisitorName(enabled = true): string {
  // Read at once (not after the first paint), so Home never shows the demo account's name first.
  const [name, setName] = useState(() => (enabled && typeof window !== 'undefined' ? readName() : ''));
  useEffect(() => {
    if (!enabled) return;
    setName(readName());
    const update = () => setName(readName());
    window.addEventListener(NAME_EVENT, update);
    return () => window.removeEventListener(NAME_EVENT, update);
  }, [enabled]);
  return name;
}

const seenKey = (role: DemoRole) => `ceodesk-demo-welcome-${role}`;

/** Shown once per person per browser session (switching person shows that person's). */
export function useDemoWelcome(role: DemoRole | null) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!role) return;
    try {
      if (!window.sessionStorage.getItem(seenKey(role))) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [role]);
  const close = useCallback(() => {
    if (role) {
      try {
        window.sessionStorage.setItem(seenKey(role), '1');
      } catch {
        // Private mode without storage: it simply shows again next time.
      }
    }
    setOpen(false);
  }, [role]);
  return { open, close };
}

// --- The key click ------------------------------------------------------------------------------

/**
 * A soft key click, made in the browser (no sound file): a few milliseconds of
 * filtered noise, quiet. Sound is started as the welcome opens, so the name
 * screen clicks too: Chrome and Edge allow it because the visitor has just
 * pressed Open demo on this site. Browsers that wait for a key or a click on
 * this page itself (Safari, Firefox) start clicking from that key or click.
 */
let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function soundContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audio) {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return null;
    try {
      audio = new Ctx();
    } catch {
      return null;
    }
  }
  return audio;
}

/** Called on a key or a click: lets the clicks be heard from then on. */
function allowSound() {
  const ctx = soundContext();
  if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => {});
}

function keyClick() {
  const ctx = audio;
  if (!ctx || ctx.state !== 'running') return;
  if (!noise) {
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  // A little different each time, like real keys.
  src.playbackRate.value = 0.9 + Math.random() * 0.25;
  const tone = ctx.createBiquadFilter();
  tone.type = 'bandpass';
  tone.frequency.value = 2400;
  tone.Q.value = 1.2;
  const level = ctx.createGain();
  level.gain.setValueAtTime(0.0001, now);
  level.gain.exponentialRampToValueAtTime(0.09, now + 0.002);
  level.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
  src.connect(tone).connect(level).connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.03);
}

/** Types lines out like a reply being written: quick letters, a breath after each sentence, a key click as they appear. */
function useTyping(lines: Line[]) {
  const total = useMemo(() => lines.reduce((n, l) => n + l.text.length, 0), [lines]);
  // The count belongs to its lines: new lines start from nothing in the same paint,
  // so a shorter screen after a longer one never shows as finished for a frame.
  const [count, setCount] = useState<{ lines: Line[]; n: number }>({ lines, n: 0 });
  const shown = count.lines === lines ? count.n : 0;
  const setShown = useCallback((n: number) => setCount({ lines, n }), [lines]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(total);
      return;
    }
    setShown(0);
    // Where each line ends, so the pause between lines is longer.
    const ends = new Set<number>();
    lines.reduce((n, l) => {
      ends.add(n + l.text.length);
      return n + l.text.length;
    }, 0);
    const flat = lines.map((l) => l.text).join('');
    let i = 0;
    let sinceClick = 70; // ms of writing since the last click: no faster than quick typing
    const tick = () => {
      i += 1;
      setShown(i);
      if (i >= total) return;
      const ch = flat[i - 1];
      if (ch.trim() && sinceClick >= 70) {
        sinceClick = 0;
        keyClick();
      }
      const ms = ends.has(i) ? 320 : ch === '.' || ch === '?' || ch === ':' ? 200 : ch === ',' ? 90 : 16;
      sinceClick += ms;
      timer.current = setTimeout(tick, ms);
    };
    timer.current = setTimeout(tick, 400);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [lines, total, setShown]);
  // Showing it all stops the typing too, so the next letter can't wind it back.
  const finish = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setShown(total);
  }, [total, setShown]);
  return { shown, done: shown >= total, finish };
}

export default function DemoWelcome({ role, onClose }: { role: DemoRole; onClose: () => void }) {
  const [name, setName] = useState(() => (typeof window === 'undefined' ? '' : readName()));
  const [draft, setDraft] = useState('');
  const [leaving, setLeaving] = useState(false);
  /** Past the seat: what CEODesk does for you, then Walk in. */
  const [promising, setPromising] = useState(false);
  const asking = !name;
  const lines = useMemo(() => (asking ? ASK_NAME : promising ? PROMISE : storyFor(role, name)), [asking, promising, role, name]);
  const { shown, done, finish } = useTyping(lines);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const leave = useCallback(() => {
    setLeaving(true);
    setTimeout(onClose, 200);
  }, [onClose]);

  const submitName = () => {
    const clean = draft.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!clean) return;
    saveName(clean);
    setName(clean);
  };

  // While it types, a key or a click shows it all. Then Enter presses the button
  // (Next, then Walk in), and Escape walks in from either.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      allowSound();
      if (!done) {
        e.preventDefault();
        finish();
      } else if (!asking && e.key === 'Escape') {
        e.preventDefault();
        leave();
      } else if (!asking && e.key === 'Enter') {
        e.preventDefault();
        if (promising) leave();
        else setPromising(true);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [done, asking, promising, finish, leave]);

  useEffect(() => {
    allowSound();
    window.addEventListener('pointerdown', allowSound, true);
    return () => window.removeEventListener('pointerdown', allowSound, true);
  }, []);

  useEffect(() => {
    if (!done) return;
    if (asking) inputRef.current?.focus();
    else buttonRef.current?.focus();
  }, [done, asking, promising]);

  // The text so far, line by line, with a caret where it is typing.
  let left = shown;
  const typed = lines.map((l) => {
    const part = l.text.slice(0, Math.max(0, left));
    left -= l.text.length;
    return part;
  });
  const typingAt = typed.findIndex((part, i) => part.length < lines[i].text.length);

  return (
    <Box
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-welcome-text"
      onClick={() => !done && finish()}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 1400,
        bgcolor: t.colors.canvas,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 3, sm: 6 },
        py: 6,
        overflowY: 'auto',
        opacity: leaving ? 0 : 1,
        transition: 'opacity 200ms ease',
        animation: 'demoWelcomeIn 300ms ease both',
        '@keyframes demoWelcomeIn': { from: { opacity: 0 }, to: { opacity: 1 } },
      }}
    >
      {/* The whole text, read once by screen readers; the typing is only for the eye. */}
      <Box id="demo-welcome-text" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        {lines.map((l) => l.text).join(' ')}
      </Box>
      <Box key={asking ? 'name' : promising ? 'promise' : 'story'} sx={{ width: '100%', maxWidth: 600, my: 'auto' }}>
        {/* Holds the finished text's height, so the words don't move the page as they arrive. */}
        <Box aria-hidden sx={{ position: 'relative' }}>
          <Box sx={{ visibility: 'hidden' }}>
            {lines.map((l, i) => (
              <LineText key={i} line={l} prev={lines[i - 1]}>
                {l.text}
              </LineText>
            ))}
          </Box>
          <Box sx={{ position: 'absolute', inset: 0 }}>
            {lines.map((l, i) =>
              typed[i] || i === typingAt ? (
                <LineText key={i} line={l} prev={lines[i - 1]}>
                  {typed[i]}
                  {!done && i === typingAt && <Caret />}
                </LineText>
              ) : null
            )}
          </Box>
        </Box>
        <Box
          sx={{
            mt: asking ? 3 : 5,
            opacity: done ? 1 : 0,
            transform: done ? 'none' : 'translateY(4px)',
            transition: 'opacity 300ms ease, transform 300ms cubic-bezier(0.23, 1, 0.32, 1)',
            pointerEvents: done ? 'auto' : 'none',
          }}
          aria-hidden={done ? undefined : true}
          inert={!done}
        >
          {asking ? (
            <Box
              component="form"
              onSubmit={(e: React.FormEvent) => {
                e.preventDefault();
                submitName();
              }}
              sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}
            >
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submitName();
                  }
                }}
                placeholder="Your first name"
                autoComplete="given-name"
                slotProps={{ input: { ref: inputRef, maxLength: 40, 'aria-label': 'Your first name', tabIndex: done ? 0 : -1 } }}
                sx={{ flex: '1 1 240px', maxWidth: 320, minHeight: 40, fontSize: t.typography.fontSize.body }}
              />
              <Button type="submit" disabled={!draft.trim()} tabIndex={done ? 0 : -1} sx={{ ...primaryButtonSx, minHeight: 40, px: 2.5 }}>
                Continue
              </Button>
            </Box>
          ) : (
            <Button
              key={promising ? 'walk-in' : 'next'}
              ref={buttonRef}
              tabIndex={done ? 0 : -1}
              onClick={promising ? leave : () => setPromising(true)}
              sx={{ ...primaryButtonSx, minHeight: 40, px: 2.5 }}
            >
              {promising ? 'Walk in' : 'Next'}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}

function Caret() {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        width: '0.5em',
        height: '1em',
        ml: '2px',
        verticalAlign: '-0.12em',
        bgcolor: t.colors.textSecondary,
        animation: 'demoCaret 1s steps(1) infinite',
        '@keyframes demoCaret': { '50%': { opacity: 0 } },
      }}
    />
  );
}

function LineText({ line, prev, children }: { line: Line; prev?: Line; children: React.ReactNode }) {
  const title = line.kind === 'title';
  const ask = line.kind === 'ask';
  return (
    <Box
      component="p"
      sx={{
        m: 0,
        // The questions sit close together, as one list.
        mt: !prev ? 0 : ask && prev.kind === 'ask' ? 1 : prev.kind === 'title' && line.kind === 'body' && !title ? 1.5 : 2.5,
        pl: ask ? 2 : 0,
        borderLeft: ask ? `1px solid ${t.colors.borderSubtle}` : 'none',
        fontSize: title ? { xs: '1.75rem', sm: '2rem' } : { xs: t.typography.fontSize.body, sm: '1.125rem' },
        lineHeight: title ? 1.2 : 1.6,
        fontWeight: title ? t.typography.weights.display : t.typography.weights.normal,
        letterSpacing: title ? t.typography.tracking.display : t.typography.tracking.body,
        color: title || ask ? t.colors.textPrimary : t.colors.textSecondary,
        textWrap: 'pretty',
      }}
    >
      {children}
    </Box>
  );
}

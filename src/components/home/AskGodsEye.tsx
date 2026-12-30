'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { isModPressed, isOverlayOpen } from '../../lib/keyboardShortcuts';
import { supabase } from '../../lib/supabaseClient';
import { addGodsEyeChatMessage } from '../../lib/supabaseService';
import { addDemoVisitMessage, demoVisitHistory, demoVisitKey, demoVisitMessages } from '../../lib/demoGodsEyeVisit';
import { useAuth } from '../../contexts/AuthContext';
import TextButton from '../ui/TextButton';
import LinkedAnswer, { linkedTextSx } from '../ui/LinkedAnswer';
import { AskLine, AskSuggestions, askType, settle, srOnly, thinkingSx } from '../ui/AskLine';
import { useDemoSeat } from '../linear/shell/DemoSeatNames';

type Exchange = { q: string; status: 'thinking' | 'done' | 'error'; answer?: string; error?: string };

/**
 * Ask GodsEye, on Home. At rest the briefing's caret blinks where you'd type
 * and a few questions drawn from today's work sit underneath: pick one or
 * write your own. The key hint says what to do next ("Click ⌘ E" to start, Enter to
 * ask). While GodsEye works, your question shimmers; the answer then settles
 * in below it.
 */
export default function AskGodsEye({
  workspaceId,
  ready,
  suggestions,
  onContinue,
  issues,
  onOpenIssue,
}: {
  workspaceId?: string;
  /** False until the briefing has finished; the line stays inert before that. */
  ready: boolean;
  /** Questions drawn from what Home shows today. */
  suggestions: string[];
  onContinue: () => void;
  /** Tasks the reader can see, so task keys in answers can be opened. */
  issues?: any[];
  onOpenIssue?: (issueId: string) => void;
}) {
  const [question, setQuestion] = useState('');
  const [exchange, setExchange] = useState<Exchange | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const request = useRef(0);
  const { currentUser, currentWorkspace } = useAuth();
  // In the demo, a question naming the visitor asks about their seat (see lib/demoSeat).
  const seat = useDemoSeat();
  const uid: string | undefined = currentUser?.uid || currentUser?.id;
  // The demo saves nothing (its visitors share accounts): this visit's conversation stays in the tab.
  const visitKey = currentWorkspace?.isDemo ? demoVisitKey(workspaceId, uid) : null;

  // ⌘E / Ctrl+E on Home jumps to this line (elsewhere it opens the GodsEye page).
  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (!isModPressed(e) || e.key.toLowerCase() !== 'e' || e.shiftKey || e.altKey || isOverlayOpen()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (exchange && exchange.status !== 'thinking') setExchange(null);
      setTimeout(() => inputRef.current?.focus(), 0);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [ready, exchange]);

  const ask = async (raw: string, retry = false) => {
    const q = raw.trim();
    if (!q || !workspaceId || exchange?.status === 'thinking') return;
    const id = ++request.current;
    setExchange({ q, status: 'thinking' });
    setQuestion('');
    // Saved to the person's GodsEye history, exactly as on the GodsEye page, so
    // "Continue in GodsEye" picks up here and follow-ups know what was asked.
    // Saving is best effort: a failed save never blocks the answer.
    const askedIn = workspaceId;
    const dateKey = new Date().toLocaleDateString('en-CA'); // local day, as on the GodsEye page
    const visitHistory = visitKey ? demoVisitHistory(demoVisitMessages(visitKey)) : undefined;
    const save = (message: Record<string, any>) => {
      if (visitKey) return Promise.resolve(addDemoVisitMessage(visitKey, message));
      if (!uid) return Promise.resolve();
      return addGodsEyeChatMessage(askedIn, uid, dateKey, message).catch((err: unknown) =>
        console.error('GodsEye: couldn’t save to history', err)
      );
    };
    // A retry asks the same saved question again; it isn't saved twice.
    if (!retry) await save({ id: Date.now(), text: q, sender: 'user', timestamp: new Date().toISOString() });
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      const res = await fetch('/api/godseye', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        credentials: 'include',
        body: JSON.stringify({ query: seat ? seat.toSeat(q) : q, workspaceId: askedIn, history: seat && visitHistory ? visitHistory.map((m) => ({ ...m, text: seat.toSeat(m.text) })) : visitHistory }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || 'GodsEye couldn’t answer that.');
      const full = String(json?.response || '').trim() || 'GodsEye didn’t return an answer. Try rephrasing your question.';
      const answer = full.replace(/\n*\*Generated by GodsEye[^*]*\*\s*$/i, '').trim();
      if (id === request.current) setExchange({ q, status: 'done', answer: answer || 'GodsEye found nothing to say about that.' });
      // The answer is saved even if the person has moved on, as on the GodsEye page.
      save({
        id: Date.now() + 1,
        text: full,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        sources: Array.isArray(json?.sources) ? json.sources : [],
      });
    } catch (err: any) {
      // Errors aren't saved: they're about this attempt, not part of the conversation.
      if (id === request.current) setExchange({ q, status: 'error', error: err?.message || 'GodsEye couldn’t answer that.' });
    }
  };

  const askAnother = () => {
    request.current++;
    setExchange(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  return (
    <Box component="section" aria-label="Ask GodsEye" sx={{ mt: { xs: 7, md: 9 }, maxWidth: 640 }}>
      <Typography
        component="h2"
        sx={{ fontSize: t.typography.fontSize.regular, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.regular, color: t.colors.textTertiary, mb: 1.5 }}
      >
        Ask GodsEye
      </Typography>

      {!exchange ? (
        <>
          <AskLine
            id="home-ask"
            value={question}
            onChange={setQuestion}
            onSubmit={() => ask(question)}
            placeholder="Ask about any task, person or report"
            disabled={!ready}
            inputRef={inputRef}
            shortcut="godseye"
          />
          {/* Places to start, from today's work. One click asks it. */}
          {!question && <AskSuggestions items={suggestions} onAsk={(q) => ask(q)} disabled={!ready} />}
        </>
      ) : (
        <Box>
          {/* Your question stays in view; it shimmers while GodsEye works. */}
          <Typography
            sx={{
              ...askType,
              color: t.colors.textPrimary,
              overflowWrap: 'anywhere',
              ...(exchange.status === 'thinking' ? thinkingSx : {}),
            }}
          >
            {exchange.q}
          </Typography>

          <Box aria-live="polite" aria-busy={exchange.status === 'thinking'}>
            {exchange.status === 'thinking' && <Box component="span" sx={srOnly}>GodsEye is looking into it.</Box>}

            {exchange.status === 'error' && (
              <Box sx={{ mt: 2, ...settle(0) }}>
                <Typography sx={{ fontSize: t.typography.fontSize.body, color: t.colors.risk }}>{exchange.error}</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1.5, ml: -1 }}>
                  <TextButton onClick={() => ask(exchange.q, true)}>Try again</TextButton>
                  <TextButton onClick={askAnother}>Ask something else</TextButton>
                </Box>
              </Box>
            )}

            {exchange.status === 'done' && (
              <>
                <Box
                  sx={{
                    mt: 2.5,
                    fontSize: t.typography.fontSize.body,
                    lineHeight: 1.65,
                    letterSpacing: t.typography.tracking.body,
                    color: t.colors.textSecondary,
                    '& p': { m: 0, mb: 1.5 },
                    '& ul, & ol': { pl: 2.5, m: 0, mb: 1.5 },
                    '& li': { mb: 0.5 },
                    '& strong': { fontWeight: 500, color: t.colors.textPrimary },
                    '& a': { color: t.colors.textPrimary },
                    ...linkedTextSx,
                    // Each paragraph settles in a moment after the one before.
                    ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`& > *:nth-of-type(${i + 1})`, settle(i * 70)])),
                  }}
                >
                  <LinkedAnswer text={exchange.answer || ''} issues={issues} onOpenIssue={onOpenIssue} />
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, ml: -1, ...settle(300) }}>
                  <TextButton onClick={askAnother}>Ask another</TextButton>
                  <TextButton onClick={onContinue}>Continue in GodsEye</TextButton>
                </Box>
              </>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
}

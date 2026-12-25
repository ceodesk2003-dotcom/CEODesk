'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { normalize } from '../../lib/search/match';
import { classifyHome, MAX_WIDGETS, type HomeIntentContext, type HomeResult } from '../../lib/home/intent';
import { meaningIntents, pickByMeaning, type MeaningScore } from '../../lib/sections/catalog';
import { scoreSearchMeaning } from '../../lib/supabaseService';

/** Wait this long after the last key before asking the AI. */
const PAUSE_MS = 200;
/** Give up on the AI after this long and keep the rules' view. */
const GIVE_UP_MS = 2500;
const MAX_CACHED = 300;

// Answers last the session: the same words show the same view at once.
const cache = new Map<string, HomeResult>();
// Meaning scores, by role and words: the same words are understood the same way at once.
const meaningCache = new Map<string, MeaningScore[] | null>();
/** Wait this long after the last key before comparing meanings (a short call, no AI). */
const MEANING_PAUSE_MS = 150;
const MEANING_GIVE_UP_MS = 2500;
// Workspaces whose sign-in check is done (once per page load), so the first search isn't slow.
const warmed = new Set<string>();

async function authHeader(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
const remember = (key: string, intent: HomeResult) => {
  if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value as string);
  cache.set(key, intent);
};

export type HomeIntentState = {
  /** The widgets to show, most relevant first. */
  result: HomeResult;
  /** The AI is reading the words; the rules' view shows meanwhile. */
  waiting: boolean;
};

/**
 * Which widgets the search page should show, decided in three steps:
 * 1. Rules, on the first key: exact things (a task key, a name, "create a task", a page).
 *    When they are sure, their answer stands.
 * 2. Meaning: when the rules are unsure, the words are compared in meaning with every
 *    section's example questions (search-embed, gte-small; no AI, no company data). A clear
 *    match shows that section ("things i need to finish today" → Today, with any wording).
 * 3. Gemini Decision 2: a close call, when the person presses Search. It picks the lists and
 *    sections. If it fails or is slow, the rules' widgets stay.
 */
export function useHomeIntent(
  query: string,
  ctx: HomeIntentContext & {
    workspaceId?: string | null;
    /** Projects as the AI should see them: their team and whether they're finished. */
    projectTeams?: Record<string, { teamId?: string | null; finished?: boolean }>;
    /** Job titles, so "the designer" can find someone. */
    jobTitles?: Record<string, string>;
  },
  /** The person pressed Search (or Enter) on these words: the AI may now read them. Typing alone never asks it. */
  allowAI = false
): HomeIntentState {
  const rules = useMemo(
    () => classifyHome(query, ctx),
    // The lists change rarely; their lengths and ids stand for them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, ctx.uid, ctx.role, ctx.teams, ctx.projects, ctx.people, ctx.timeZone, ctx.canUseGodsEye, ctx.canInvite, ctx.canCreateTask, ctx.canCreateTeam, ctx.canCreateProject, ctx.hiddenPages]
  );

  const words = normalize(query);
  const key = `${ctx.workspaceId || ''}|${ctx.uid || ''}|${ctx.role || ''}|${words}`;
  const [answer, setAnswer] = useState<{ key: string; intent: HomeResult | null } | null>(null);

  // 2. Meaning, only when the rules are unsure.
  const meaningKey = `${ctx.role || ''}|${words}`;
  const wantsMeaning = rules.confidence === 'low' && words.length >= 3 && Boolean(ctx.workspaceId);
  const [meaning, setMeaning] = useState<{ key: string; scores: MeaningScore[] | null } | null>(null);
  useEffect(() => {
    if (!wantsMeaning || meaningCache.has(meaningKey)) return;
    const controller = new AbortController();
    let cancelled = false;
    const giveUp = setTimeout(() => controller.abort(), MEANING_PAUSE_MS + MEANING_GIVE_UP_MS);
    const timer = setTimeout(async () => {
      const scores = await scoreSearchMeaning(query.trim(), meaningIntents(ctx.role), controller.signal).catch(() => null);
      clearTimeout(giveUp);
      // A failed call is not remembered: the next search tries again.
      if (scores) meaningCache.set(meaningKey, scores);
      if (meaningCache.size > MAX_CACHED) meaningCache.delete(meaningCache.keys().next().value as string);
      if (!cancelled) setMeaning({ key: meaningKey, scores });
    }, MEANING_PAUSE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(giveUp);
      controller.abort();
    };
    // meaningKey stands for the words and the role.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meaningKey, wantsMeaning]);
  const meaningSettled = !wantsMeaning || meaningCache.has(meaningKey) || meaning?.key === meaningKey;
  const scores = meaningCache.get(meaningKey) ?? (meaning?.key === meaningKey ? meaning.scores : null);
  const picked = wantsMeaning ? pickByMeaning(scores, ctx.role) : null;

  // Before the first search: the server checks who this is, so that search answers fast.
  useEffect(() => {
    const ws = ctx.workspaceId;
    if (!ws || warmed.has(ws)) return;
    warmed.add(ws);
    void authHeader()
      .then((headers) =>
        fetch('/api/home/intent', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', ...headers },
          body: JSON.stringify({ warm: true, workspaceId: ws }),
        })
      )
      .catch(() => warmed.delete(ws));
  }, [ctx.workspaceId]);

  // The rules are sure (a name, "blocked tasks", "new team"): their answer stands, and the AI
  // is asked only when they are guessing. In the 24th retest the AI made sure answers worse.
  // A clear meaning needs no AI; a close call goes to Gemini once the meaning step has spoken.
  const ask = allowAI && rules.confidence === 'low' && meaningSettled && !picked;

  useEffect(() => {
    if (!ask || !ctx.workspaceId || words.length < 2) return;
    const cached = cache.get(key);
    if (cached) {
      setAnswer({ key, intent: cached });
      return;
    }
    // Asking again (an earlier try failed): wait for this answer, don't show the old guess.
    setAnswer((a) => (a?.key === key ? null : a));
    const controller = new AbortController();
    // New words or leaving Home: drop this answer (a slow one keeps the rules' view instead).
    let cancelled = false;
    const giveUp = setTimeout(() => controller.abort(), PAUSE_MS + GIVE_UP_MS);
    const timer = setTimeout(async () => {
      try {
        const headers = await authHeader();
        const res = await fetch('/api/home/intent', {
          method: 'POST',
          signal: controller.signal,
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', ...headers },
          body: JSON.stringify({
            query: query.trim(),
            workspaceId: ctx.workspaceId,
            timeZone: ctx.timeZone,
            canUseGodsEye: ctx.canUseGodsEye,
            canInvite: ctx.canInvite,
            canCreateTask: ctx.canCreateTask,
            canCreateTeam: ctx.canCreateTeam,
            canCreateProject: ctx.canCreateProject,
            hiddenPages: ctx.hiddenPages || [],
            people: ctx.people.map((p) => ({ id: p.id, name: p.name, extra: ctx.jobTitles?.[p.id] || undefined })),
            teams: ctx.teams,
            projects: ctx.projects.map((p) => {
              const info = ctx.projectTeams?.[p.id];
              return { id: p.id, name: p.name, extra: `${info?.teamId || ''}${info?.finished ? '|finished' : ''}` || undefined };
            }),
          }),
        });
        const json = await res.json().catch(() => null);
        const intent: HomeResult | null =
          res.ok && Array.isArray(json?.result?.widgets) && json.result.widgets.length
            ? { ...json.result, widgets: json.result.widgets.slice(0, MAX_WIDGETS) }
            : null;
        if (intent) remember(key, intent);
        if (!cancelled) setAnswer({ key, intent });
      } catch {
        // Too slow or offline: the rules' view stays.
        if (!cancelled) setAnswer({ key, intent: null });
      } finally {
        clearTimeout(giveUp);
      }
    }, PAUSE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(giveUp);
      controller.abort();
    };
    // key stands for the words, the workspace and the person.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ask]);

  if (picked) return { result: { widgets: [{ kind: 'section', id: picked }], confidence: 'high', source: 'meaning' }, waiting: false };
  // Pressed Search while the meaning step is still out: the AI follows it, so this is waiting too.
  if (!ask) return { result: rules, waiting: allowAI && !meaningSettled };
  const settled = answer?.key === key;
  const ai = settled ? answer?.intent : cache.get(key) || null;
  if (ai) return { result: ai, waiting: false };
  // The AI hasn't answered (or was too slow): the rules' view stays on the page, never a blank.
  const waiting = !settled && words.length >= 2 && Boolean(ctx.workspaceId);
  return { result: rules, waiting };
}

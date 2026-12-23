'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { normalize } from '../../lib/search/match';
import { classifyHome, MAX_WIDGETS, type HomeIntentContext, type HomeResult } from '../../lib/home/intent';

/** Wait this long after the last key before asking the AI. */
const PAUSE_MS = 200;
/** Give up on the AI after this long and keep the rules' view. */
const GIVE_UP_MS = 2500;
const MAX_CACHED = 300;

// Answers last the session: the same words show the same view at once.
const cache = new Map<string, HomeResult>();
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
 * Which widgets the search page should show. Rules answer on the first key.
 * When they are only guessing and the person presses Search, Gemini Decision 2
 * reads the words and its order takes over. If it fails or is slow, the rules' widgets stay.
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
    [query, ctx.uid, ctx.teams, ctx.projects, ctx.people, ctx.timeZone, ctx.canUseGodsEye, ctx.canInvite, ctx.canCreateTask, ctx.canCreateTeam, ctx.canCreateProject, ctx.hiddenPages]
  );

  const words = normalize(query);
  const key = `${ctx.workspaceId || ''}|${ctx.uid || ''}|${words}`;
  const [answer, setAnswer] = useState<{ key: string; intent: HomeResult | null } | null>(null);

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
  const ask = allowAI && rules.confidence === 'low';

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

  if (!ask) return { result: rules, waiting: false };
  const settled = answer?.key === key;
  const ai = settled ? answer?.intent : cache.get(key) || null;
  if (ai) return { result: ai, waiting: false };
  // The AI hasn't answered (or was too slow): the rules' view stays on the page, never a blank.
  const waiting = !settled && words.length >= 2 && Boolean(ctx.workspaceId);
  return { result: rules, waiting };
}

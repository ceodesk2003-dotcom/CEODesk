// GodsEye on Supabase: the web's /api/godseye (src/app/api/godseye/route.ts)
// as an Edge Function, so the mobile app asks GodsEye without the web
// server. Same checks, limits, words and answer; the logic is the web's own
// code, copied by scripts/sync-godseye.mjs into ./lib.
//
// POST { query, workspaceId } with the person's session token.
// -> { response, sources, ... } as the web route returns, or { error }.

import { runGodsEyeAgent } from './lib/godseyeAgent.ts';
import { getUserWorkspaceAccessContext } from './lib/ai/retrieveDocuments.ts';
import { catchUpWorkspaceMemory } from './lib/ai/memoryWorker.ts';
import { supabaseAdmin } from './lib/supabaseAdmin.ts';

/** Far above normal use (a busy person asks a few dozen questions an hour). */
const ANSWERS_PER_HOUR = 60;
/** A question, not a document: long pastes cost a lot and belong in Docs. */
const MAX_QUESTION_CHARS = 4000;
/** The demo company's questions for the whole company, per day. */
const DEMO_QUESTIONS_PER_DAY = 50;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

/** Midnight in India (UTC+5:30, no daylight saving), when the demo is rebuilt. */
function startOfIndiaDay(now = new Date()): Date {
  const offset = 330 * 60 * 1000;
  const india = new Date(now.getTime() + offset);
  india.setUTCHours(0, 0, 0, 0);
  return new Date(india.getTime() - offset);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  try {
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const { data: auth } = token ? await supabaseAdmin.auth.getUser(token) : { data: null };
    const user = auth?.user;
    if (!user) return reply({ error: 'Unauthorized' }, 401);

    const { query, workspaceId, history } = await req.json().catch(() => ({}));
    if (typeof query !== 'string' || !query.trim() || !workspaceId) {
      return reply({ error: 'Missing query or workspaceId' }, 400);
    }

    const accessCtx = await getUserWorkspaceAccessContext(workspaceId, user.id);
    if (!accessCtx.isMember) {
      return reply({ error: 'Forbidden: you are not a member of this workspace.' }, 403);
    }
    // Managers ask about the whole workspace; team leads about the teams they belong to.
    if (!accessCtx.isCeo && !accessCtx.isLead) {
      return reply({ error: 'GodsEye is available to the master admin, CEO, admins and team leads.' }, 403);
    }

    if (query.length > MAX_QUESTION_CHARS) {
      return reply(
        {
          error: `That question is too long. Keep it under ${MAX_QUESTION_CHARS.toLocaleString('en-US')} characters, or add the text to Docs and ask about it.`,
        },
        413
      );
    }

    const { count: recentAnswers } = await supabaseAdmin
      .from('ai_usage_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('operation_type', 'chat_answer')
      .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString());
    if ((recentAnswers || 0) >= ANSWERS_PER_HOUR) {
      return reply({ error: 'You’ve asked GodsEye a lot in the last hour. Try again in a few minutes.' }, 429);
    }

    // The demo company shares DEMO_QUESTIONS_PER_DAY among all its visitors (India day).
    const { data: ws } = await supabaseAdmin.from('workspaces').select('is_demo').eq('id', workspaceId).maybeSingle();
    if (ws?.is_demo) {
      const { count: todaysAnswers } = await supabaseAdmin
        .from('ai_usage_logs')
        .select('id', { count: 'exact', head: true })
        .eq('workspace_id', workspaceId)
        .eq('operation_type', 'chat_answer')
        .gte('created_at', startOfIndiaDay().toISOString());
      if ((todaysAnswers || 0) >= DEMO_QUESTIONS_PER_DAY) {
        return reply({ error: 'The demo’s questions for today are used up. They come back at midnight, India time.' }, 429);
      }
    }

    // Add new chats, comments and reports to GodsEye's memory first, so the
    // answer can find older conversations by meaning (see memoryWorker).
    await catchUpWorkspaceMemory(workspaceId);

    const result = await runGodsEyeAgent(query, {
      workspaceId,
      userId: user.id,
      // The demo saves no conversation (its visitors share accounts): follow-ups use only
      // this visit's messages, sent by the app, never another visitor's.
      visitHistory: ws?.is_demo ? visitHistoryFrom(history) : undefined,
    });
    return reply(result);
  } catch (error) {
    // Details stay in the function log; people get a plain sentence.
    console.error('[GodsEye function] Error:', error);
    return reply({ error: 'GodsEye couldn’t answer that. Try again in a moment.' }, 500);
  }
});

/** This visit's last few messages, as the app sent them (demo only): plain text, nothing else trusted. */
function visitHistoryFrom(raw: unknown): { role: 'user' | 'assistant'; content: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => m && typeof m.text === 'string' && m.text.trim())
    .slice(-6)
    .map((m) => ({ role: m.sender === 'user' ? ('user' as const) : ('assistant' as const), content: String(m.text).slice(0, 4000) }));
}

import { NextRequest, NextResponse } from 'next/server';
import { runGodsEyeAgent } from '@/lib/godseyeAgent';
import { getAuthenticatedSupabaseUser } from '@/lib/googleDriveServer';
import { getUserWorkspaceAccessContext } from '@/lib/ai/retrieveDocuments';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { catchUpWorkspaceMemory } from '@/lib/ai/memoryWorker';

/** Far above normal use (a busy person asks a few dozen questions an hour). */
const ANSWERS_PER_HOUR = 60;
/** A question, not a document: long pastes cost a lot and belong in Docs. */
const MAX_QUESTION_CHARS = 4000;

/** The demo company's questions for the whole company, per day. */
const DEMO_QUESTIONS_PER_DAY = 50;

/** Midnight in India (UTC+5:30, no daylight saving), when the demo is rebuilt. */
function startOfIndiaDay(now = new Date()): Date {
  const offset = 330 * 60 * 1000;
  const india = new Date(now.getTime() + offset);
  india.setUTCHours(0, 0, 0, 0);
  return new Date(india.getTime() - offset);
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query, workspaceId, history } = await req.json();
    if (typeof query !== 'string' || !query.trim() || !workspaceId) {
      return NextResponse.json(
        { error: 'Missing query or workspaceId' },
        { status: 400 }
      );
    }

    const accessCtx = await getUserWorkspaceAccessContext(workspaceId, user.id);
    if (!accessCtx.isMember) {
      return NextResponse.json(
        { error: 'Forbidden: you are not a member of this workspace.' },
        { status: 403 }
      );
    }
    // Managers ask about the whole workspace; team leads about the teams they belong to.
    if (!accessCtx.isCeo && !accessCtx.isLead) {
      return NextResponse.json(
        { error: 'GodsEye is available to the master admin, CEO, admins and team leads.' },
        { status: 403 }
      );
    }

    if (query.length > MAX_QUESTION_CHARS) {
      return NextResponse.json(
        { error: `That question is too long. Keep it under ${MAX_QUESTION_CHARS.toLocaleString('en-US')} characters, or add the text to Docs and ask about it.` },
        { status: 413 }
      );
    }

    const { count: recentAnswers } = await supabaseAdmin
      .from('ai_usage_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('operation_type', 'chat_answer')
      .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString());
    if ((recentAnswers || 0) >= ANSWERS_PER_HOUR) {
      return NextResponse.json(
        { error: 'You’ve asked GodsEye a lot in the last hour. Try again in a few minutes.' },
        { status: 429 }
      );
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
        return NextResponse.json(
          { error: 'The demo’s questions for today are used up. They come back at midnight, India time.' },
          { status: 429 }
        );
      }
    }

    // Add new chats, comments and reports to GodsEye's memory first, so the
    // answer can find older conversations by meaning (see memoryWorker).
    await catchUpWorkspaceMemory(workspaceId);

    const result = await runGodsEyeAgent(query, {
      workspaceId,
      userId: user.id,
      // The demo saves no conversation (its visitors share accounts): follow-ups use only
      // this visit's messages, sent by the browser, never another visitor's.
      visitHistory: ws?.is_demo ? visitHistoryFrom(history) : undefined,
    });
    return NextResponse.json(result);
  } catch (error: any) {
    // Details stay in the server log; people get a plain sentence.
    console.error('[GodsEye API] Error:', error);
    return NextResponse.json(
      { error: 'GodsEye couldn’t answer that. Try again in a moment.' },
      { status: 500 }
    );
  }
}

/** This visit's last few messages, as the browser sent them (demo only): plain text, nothing else trusted. */
function visitHistoryFrom(raw: unknown): { role: 'user' | 'assistant'; content: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => m && typeof m.text === 'string' && m.text.trim())
    .slice(-6)
    .map((m) => ({ role: m.sender === 'user' ? ('user' as const) : ('assistant' as const), content: String(m.text).slice(0, 4000) }));
}

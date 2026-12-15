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

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { query, workspaceId } = await req.json();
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

    // Add new chats, comments and reports to GodsEye's memory first, so the
    // answer can find older conversations by meaning (see memoryWorker).
    await catchUpWorkspaceMemory(workspaceId);

    const result = await runGodsEyeAgent(query, {
      workspaceId,
      userId: user.id,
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

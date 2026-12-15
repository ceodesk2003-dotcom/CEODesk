import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { deleteWorkspaceVectors } from '@/lib/ai/zilliz';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Permanently deletes a workspace, then what the AI keeps about it in Zilliz.
 *
 * The delete runs as the signed-in person, so the database's own rules decide
 * who may do it (master admin or CEO). Deleting the workspace removes its data
 * in Supabase, including the AI tables (migration 38). Zilliz is outside the
 * database, so it is cleaned here, only after the workspace is really gone.
 */
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!accessToken) {
    return NextResponse.json({ error: 'Sign in to delete a workspace.' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const workspaceId = typeof body?.workspaceId === 'string' ? body.workspaceId.trim() : '';
  if (!UUID_RE.test(workspaceId)) {
    return NextResponse.json({ error: 'That workspace doesn’t exist.' }, { status: 400 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    }
  );

  const { error, count } = await supabase
    .from('workspaces')
    .delete({ count: 'exact' })
    .eq('id', workspaceId);
  if (error) {
    console.error('[workspaces/delete] Delete failed:', error.message);
    return NextResponse.json({ error: 'Couldn’t delete the workspace. Try again.' }, { status: 500 });
  }
  if (!count) {
    return NextResponse.json({ error: 'Only the master admin or the CEO can delete this workspace.' }, { status: 403 });
  }

  // The workspace is gone. Its Zilliz data can no longer be found by anyone
  // (searches are limited to a live workspace and checked against Supabase),
  // so a failure here leaves unused data behind, not a leak.
  let aiCleaned = true;
  try {
    await deleteWorkspaceVectors(workspaceId);
  } catch (err: any) {
    aiCleaned = false;
    console.error('[workspaces/delete] Zilliz cleanup failed for', workspaceId, err?.message || err);
  }

  return NextResponse.json({ deleted: true, aiCleaned });
}

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSupabaseUser } from '@/lib/googleDriveServer';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { processPendingMemoryQueue } from '@/lib/ai/memoryWorker';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function isAuthorizedWorkerCaller(
  request: NextRequest,
  workspaceId?: string | null
): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const headerSecret = request.headers.get('x-cron-secret')?.trim();
  const authHeader = request.headers.get('authorization')?.trim();

  if (cronSecret) {
    if (headerSecret === cronSecret || authHeader === `Bearer ${cronSecret}`) {
      return true;
    }
  }

  // Allow authenticated workspace CEO/Admin to trigger in development or for their own workspace
  const user = await getAuthenticatedSupabaseUser(request);
  if (!user) return false;

  if (!workspaceId) {
    return process.env.NODE_ENV !== 'production';
  }

  const [{ data: ws }, { data: member }] = await Promise.all([
    supabaseAdmin
      .from('workspaces')
      .select('ceo_id')
      .eq('id', workspaceId)
      .maybeSingle(),
    supabaseAdmin
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', workspaceId)
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  return Boolean(
    ws?.ceo_id === user.id ||
      member?.role === 'ceo' ||
      member?.role === 'owner' ||
      member?.role === 'admin'
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const workspaceId = body.workspaceId ? String(body.workspaceId) : null;
    const limit = body.limit ? Number(body.limit) : 50;
    const ignoreDebounce = Boolean(body.ignoreDebounce);

    const authorized = await isAuthorizedWorkerCaller(request, workspaceId);
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await processPendingMemoryQueue({
      workspaceId,
      limit,
      ignoreDebounce,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err: any) {
    console.error('[ai/memory/process POST] Error:', err?.message || err);
    return NextResponse.json(
      { error: err?.message || 'Failed to process conversation memory queue.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const authorized = await isAuthorizedWorkerCaller(request, null);
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await processPendingMemoryQueue({ limit: 50 });
    return NextResponse.json({ ok: true, ...result });
  } catch (err: any) {
    console.error('[ai/memory/process GET] Error:', err?.message || err);
    return NextResponse.json(
      { error: err?.message || 'Failed to process conversation memory queue.' },
      { status: 500 }
    );
  }
}

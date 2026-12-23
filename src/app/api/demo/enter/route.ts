import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { createSupabaseServerClient } from '@/lib/supabaseServer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** The demo company (migration 64/65). */
const DEMO_WORKSPACE_ID = 'd5000000-0000-4000-8000-000000000001';
/** After the right password, switching person doesn't ask again for this long. */
const PASS_COOKIE = 'ceodesk_demo';
const PASS_HOURS = 8;
const ROLES = new Set(['ceo', 'lead', 'member']);

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  return (forwarded.split(',')[0] || req.headers.get('x-real-ip') || '').trim().slice(0, 64);
}

/**
 * Opens the demo company as one of its three people: the CEO, a team lead or
 * a member. The first time it needs the demo password; after that a pass
 * (an httpOnly cookie, 8 hours) is enough to switch person.
 *
 * The phone app (`client: 'app'`) has no cookies: it sends its pass in the
 * body, gets the pass back to keep, and signs in itself with the one-time
 * token instead of the server setting session cookies.
 */
export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const role = String(body?.role || '');
  const password = typeof body?.password === 'string' ? body.password : '';
  const app = body?.client === 'app';
  if (!ROLES.has(role)) {
    return NextResponse.json({ error: 'Choose who to be in the demo.' }, { status: 400 });
  }

  const cookieStore = await cookies();
  try {
    let passOk = false;
    let pass = app
      ? typeof body?.pass === 'string'
        ? body.pass.slice(0, 200)
        : ''
      : cookieStore.get(PASS_COOKIE)?.value || '';
    if (pass) {
      const { data } = await supabaseAdmin.rpc('check_demo_pass', { p_token: pass });
      passOk = data === true;
    }

    if (!passOk) {
      if (!password) {
        return NextResponse.json({ error: 'Enter the demo password.', needsPassword: true }, { status: 401 });
      }
      const { data: result, error } = await supabaseAdmin.rpc('check_demo_password', {
        p_password: password.slice(0, 200),
        p_ip: clientIp(req),
      });
      if (error) throw error;
      const answer = String(result || '');
      if (answer === 'wrong') {
        return NextResponse.json({ error: 'That password isn’t right.', needsPassword: true }, { status: 401 });
      }
      if (answer === 'wait') {
        return NextResponse.json({ error: 'Too many tries. Wait 15 minutes and try again.', needsPassword: true }, { status: 429 });
      }
      if (!answer.startsWith('ok:')) {
        return NextResponse.json({ error: 'The demo isn’t open right now.' }, { status: 503 });
      }
      pass = answer.slice(3);
      if (!app) cookieStore.set(PASS_COOKIE, pass, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: PASS_HOURS * 60 * 60,
      });
    }

    const { data: email, error: emailError } = await supabaseAdmin.rpc('demo_account_email', { p_role: role });
    if (emailError || !email) throw emailError || new Error('No demo person for that role.');

    // A one-time sign-in link made on the server and used right away: nothing is emailed.
    const { data: link, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: String(email),
    });
    const tokenHash = link?.properties?.hashed_token;
    if (linkError || !tokenHash) throw linkError || new Error('No sign-in link.');

    // The phone signs in with the token itself and keeps the pass.
    if (app) {
      return NextResponse.json({ workspaceId: DEMO_WORKSPACE_ID, tokenHash, pass, passHours: PASS_HOURS });
    }

    // Sets the session cookies on this response.
    const supabase = await createSupabaseServerClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({ type: 'magiclink', token_hash: tokenHash });
    if (verifyError) throw verifyError;

    return NextResponse.json({ workspaceId: DEMO_WORKSPACE_ID });
  } catch (error) {
    console.error('[demo/enter] Error:', error);
    return NextResponse.json({ error: 'The demo couldn’t open. Try again in a moment.' }, { status: 500 });
  }
}

/** Leave the demo: forget the pass. (Signing out is done by the app.) */
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(PASS_COOKIE);
  return NextResponse.json({ ok: true });
}

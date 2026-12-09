import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  // Only follow same-site paths. "//evil.com" or "/\evil.com" would leave the site.
  const requestedNext = searchParams.get('next') || '';
  const next =
    requestedNext.startsWith('/') && !requestedNext.startsWith('//') && !requestedNext.startsWith('/\\')
      ? requestedNext
      : '/workspace/selection';

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          get(name) {
            return cookieStore.get(name)?.value;
          },
          set(name, value, options) {
            cookieStore.set({ name, value, ...options });
          },
          remove(name, options) {
            cookieStore.delete({ name, ...options });
          },
        },
      }
    );

    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && user) {
      // Ensure user profile exists
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

      if (!existingProfile) {
        const meta = user.user_metadata || {};
        const fullName = meta.full_name || meta.name || '';
        const [firstName, ...rest] = fullName.split(' ');
        await supabase.from('profiles').insert({
          id: user.id,
          email: user.email,
          first_name: meta.first_name || firstName || user.email?.split('@')[0] || '',
          last_name: meta.last_name || rest.join(' ') || '',
        });
      }

      // Check if user has workspaces
      const { data: memberships } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id);

      // If user has no workspaces, route to onboarding flow
      if (!memberships || memberships.length === 0) {
        return NextResponse.redirect(`${origin}/workspace/create`);
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Fallback on error
  return NextResponse.redirect(`${origin}/auth/signin?error=oauth`);
}

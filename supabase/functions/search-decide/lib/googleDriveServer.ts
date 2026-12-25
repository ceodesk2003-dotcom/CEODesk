// Stand-in for the web's getAuthenticatedSupabaseUser: on Supabase the app
// always sends its session as `Authorization: Bearer <token>` (no cookies).

import { supabaseAdmin } from '../../godseye/lib/supabaseAdmin.ts';

export async function getAuthenticatedSupabaseUser(request: Request) {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;
  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    return !error && data?.user ? data.user : null;
  } catch {
    return null;
  }
}

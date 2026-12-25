// The admin client for GodsEye on Supabase (the web's src/lib/supabaseAdmin.ts
// reads Next.js settings; a function has its own). Server only: it reads
// every workspace, so every query in the copied code checks access first,
// as on the web.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

function serviceKey(): string {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (key) return key;
  try {
    return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || '';
  } catch {
    return '';
  }
}

let adminClient: SupabaseClient | null = null;

export function getSupabaseAdminClient(): SupabaseClient {
  if (!adminClient) {
    adminClient = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey(), {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return adminClient;
}

// deno-lint-ignore no-explicit-any
export const supabaseAdmin: any = getSupabaseAdminClient();
export default supabaseAdmin;

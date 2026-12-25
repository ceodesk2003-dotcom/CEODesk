// The search brain on Supabase: the web's /api/home/intent
// (src/app/api/home/intent/route.ts, Gemini Decision 2) as an Edge Function,
// so the mobile app's search needs no web server. The route file is the
// web's own, copied by scripts/sync-godseye.mjs into ./lib/route.ts.
//
// POST the same body the web's search sends, with the person's session token.
// -> { result } (HomeResult), 204 for { warm: true }, or { error }.

import { POST } from './lib/route.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: CORS });
  const res = await POST(req);
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, headers });
});

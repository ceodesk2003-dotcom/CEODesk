// Meaning search with Supabase's built-in gte-small model (384 numbers per text,
// English). No outside service: company text never leaves Supabase.
//
// Three jobs:
//   { mode: 'query', workspaceId, text, filters }  (signed-in person)
//     The words become a vector here; the database then finds what is close in
//     meaning, as that person, so their access rules decide what comes back.
//   { mode: 'intent', text, intents: [{ id, examples }] }  (signed-in person)
//     How close the words are in meaning to each intent's example questions
//     (search's sections: "Needs you", "Stuck", …). The app sends its own
//     catalog, so a new section is understood without changing this function.
//     Reads no company data: only the words and the examples.
//   { mode: 'drain' }  (pg_cron, every minute while rows wait)
//     Gives vectors to new or changed tasks, comments, messages, reports and
//     doc passages. Calling it only works through the waiting list, so it needs
//     no secret; the database functions it uses are for the service role only.

import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const model = new Supabase.ai.Session('gte-small');

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY =
  Deno.env.get('SUPABASE_ANON_KEY') ||
  (() => {
    try {
      return JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}').default || '';
    } catch {
      return '';
    }
  })();
const SERVICE_KEY =
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ||
  (() => {
    try {
      return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || '';
    } catch {
      return '';
    }
  })();

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const uuidOrNull = (v: unknown) => (typeof v === 'string' && UUID_RE.test(v) ? v : null);
const listOrNull = (v: unknown) =>
  Array.isArray(v) && v.length && v.every((x) => typeof x === 'string' && x.length < 40) ? (v as string[]) : null;

async function embed(text: string): Promise<number[]> {
  // gte-small reads about 512 tokens; longer text only costs CPU.
  const out = await model.run(text.trim().slice(0, 2000) || 'empty', { mean_pool: true, normalize: true });
  return Array.from(out as ArrayLike<number>);
}

// The same search typed again soon costs nothing (kept while this instance lives).
const queryCache = new Map<string, number[]>();

async function search(req: Request, body: any) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const workspaceId = uuidOrNull(body?.workspaceId);
  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 200) : '';
  if (!token) return json({ error: 'Sign in to search.' }, 401);
  if (!workspaceId || text.length < 2) return json({ rows: [] });

  // Everything below runs as the person searching.
  const supabase = createClient(SB_URL, ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData } = await supabase.auth.getUser(token);
  if (!userData?.user) return json({ error: 'Sign in to search.' }, 401);

  const key = text.toLowerCase();
  let vector = queryCache.get(key);
  if (!vector) {
    vector = await embed(text);
    queryCache.set(key, vector);
    if (queryCache.size > 500) queryCache.delete(queryCache.keys().next().value as string);
  }

  const f = body?.filters || {};
  const { data, error } = await supabase.rpc('search_workspace_meaning', {
    p_workspace_id: workspaceId,
    p_embedding: JSON.stringify(vector),
    p_kinds: listOrNull(f.kinds),
    p_status: listOrNull(f.status),
    p_issue_type: typeof f.issueType === 'string' ? f.issueType : null,
    p_assignee: uuidOrNull(f.assignee),
    p_department: uuidOrNull(f.department),
    p_project: uuidOrNull(f.project),
    p_since: typeof f.since === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f.since) ? f.since : null,
  });
  if (error) {
    console.error('[search-embed] search failed:', error.message);
    return json({ rows: [], unavailable: true });
  }
  return json({ rows: data || [] });
}

// Example questions change only with the app. Their vectors are worked out once and kept in
// search_intent_vectors (and here while this instance lives): a search then only reads its own
// words, well inside the CPU limit. A call works out at most NEW_PER_CALL missing examples; until
// all are kept it answers { warming: true } and the app lets Gemini decide instead.
const exampleCache = new Map<string, number[]>();
const MAX_INTENTS = 16;
const MAX_EXAMPLES = 12;
const NEW_PER_CALL = 2;

async function exampleVectors(texts: string[]): Promise<{ vectors: Map<string, number[]>; missing: number }> {
  const vectors = new Map<string, number[]>();
  const wanted = texts.filter((t) => {
    const hit = exampleCache.get(t);
    if (hit) vectors.set(t, hit);
    return !hit;
  });
  if (!wanted.length) return { vectors, missing: 0 };
  const admin = createClient(SB_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await admin.from('search_intent_vectors').select('text, embedding').in('text', wanted);
  if (error) console.error('[search-embed] intent vectors read failed:', error.message);
  for (const row of (data as { text: string; embedding: number[] }[] | null) || []) {
    vectors.set(row.text, row.embedding);
    exampleCache.set(row.text, row.embedding);
  }
  const missing = wanted.filter((t) => !vectors.has(t));
  const made: { text: string; embedding: number[] }[] = [];
  for (const t of missing.slice(0, NEW_PER_CALL)) {
    const v = await embed(t);
    vectors.set(t, v);
    exampleCache.set(t, v);
    made.push({ text: t, embedding: v });
  }
  if (made.length) {
    const { error: saveError } = await admin.from('search_intent_vectors').upsert(made);
    if (saveError) console.error('[search-embed] intent vectors save failed:', saveError.message);
  }
  if (exampleCache.size > 400) exampleCache.delete(exampleCache.keys().next().value as string);
  return { vectors, missing: missing.length - made.length };
}

async function intent(req: Request, body: any) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return json({ error: 'Sign in to search.' }, 401);
  const supabase = createClient(SB_URL, ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData } = await supabase.auth.getUser(token);
  if (!userData?.user) return json({ error: 'Sign in to search.' }, 401);

  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 200) : '';
  const intents = (Array.isArray(body?.intents) ? body.intents : [])
    .filter((x: any) => x && typeof x.id === 'string' && x.id.length < 40 && Array.isArray(x.examples))
    .slice(0, MAX_INTENTS)
    .map((x: any) => ({
      id: x.id as string,
      examples: (x.examples as unknown[])
        .filter((e): e is string => typeof e === 'string' && e.trim().length > 0)
        .slice(0, MAX_EXAMPLES)
        .map((e) => e.trim().toLowerCase().slice(0, 160)),
    }))
    .filter((x: { examples: string[] }) => x.examples.length);
  if (text.length < 2 || !intents.length) return json({ scores: [] });

  const { vectors, missing } = await exampleVectors([...new Set(intents.flatMap((x: { examples: string[] }) => x.examples))] as string[]);
  if (missing > 0) return json({ scores: [], warming: true });

  const key = text.toLowerCase();
  let vector = queryCache.get(key);
  if (!vector) {
    vector = await embed(text);
    queryCache.set(key, vector);
    if (queryCache.size > 500) queryCache.delete(queryCache.keys().next().value as string);
  }
  const dot = (a: number[], b: number[]) => {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  };
  const scores = intents
    .map((it: { id: string; examples: string[] }) => ({
      id: it.id,
      score: Math.round(Math.max(...it.examples.map((ex) => dot(vector!, vectors.get(ex)!))) * 10000) / 10000,
    }))
    .sort((a: { score: number }, b: { score: number }) => b.score - a.score);
  return json({ scores });
}

// Each request may use about 2 s of CPU (Supabase limit). The model's work
// grows with text length, so a call takes rows one at a time and takes another
// only while it has read under 500 characters: several short items, or one
// long doc passage (at most about 2,500 characters in all). The cron job sends
// several calls when many rows wait.
const MORE_UNDER = 500;

async function drain(limit: number) {
  const admin = createClient(SB_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  let used = 0;
  let saved = 0;
  for (let i = 0; i < limit && used < MORE_UNDER; i++) {
    const { data: rows, error } = await admin.rpc('search_embed_take', { p_limit: 1 });
    if (error) {
      console.error('[search-embed] take failed:', error.message);
      break;
    }
    const r = (rows as any[] | null)?.[0];
    if (!r) break;
    const text = String(r.body || '').trim().slice(0, 2000);
    used += text.length;
    // Nothing to read (an empty message): it leaves the list without a vector.
    const row = text
      ? { kind: r.kind, ref_id: r.ref_id, workspace_id: r.workspace_id, queued_at: r.queued_at, embedding: await embed(text) }
      : { kind: r.kind, ref_id: r.ref_id, queued_at: r.queued_at, skip: true };
    const { data: count, error: saveError } = await admin.rpc('search_embed_save', { p_rows: [row] });
    if (saveError) {
      console.error('[search-embed] save failed:', saveError.message);
      break;
    }
    saved += Number(count) || 0;
  }
  return json({ saved });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  const body = await req.json().catch(() => ({}));
  try {
    if (body?.mode === 'drain') return await drain(Math.min(Math.max(Number(body?.limit) || 6, 1), 12));
    if (body?.mode === 'intent') return await intent(req, body);
    return await search(req, body);
  } catch (err) {
    console.error('[search-embed]', (err as Error)?.message || err);
    return json({ rows: [], scores: [], unavailable: true });
  }
});

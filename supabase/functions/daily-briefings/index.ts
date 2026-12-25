// Nightly Home briefings.
//
// Woken by pg_cron (public.dispatch_daily_briefings) when someone reaches 00:30
// in their own time zone. For each person who is due it works out what Home
// lists for them (the same code Home runs: ../_shared/home.ts), then:
//   - nothing happened and nothing is waiting  -> stored as quiet, no model call
//   - the same facts as their last briefing    -> last text reused, no model call
//   - the same facts as someone else tonight   -> written once, shared
//   - otherwise                                -> written by Gemini, a few people per call
// Thinking is off and the input is a compact digest, so a call costs a few
// hundred tokens per person.

import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';
import {
  buildHome,
  briefingInput,
  briefingPeople,
  isQuiet,
  linkBriefing,
  stableKey,
  type BriefingInput,
  type BriefingSources,
  type HomeRole,
} from '../_shared/home.ts';
import { isValidTimeZone, localDate, FALLBACK_TIMEZONE } from '../_shared/dates.ts';

declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };

const MODEL = Deno.env.get('BRIEFINGS_MODEL')?.trim() || 'gemini-3.8-flash';
const GEMINI_KEY = (Deno.env.get('GEMINI_API_KEY') || '').trim();
const BATCH = 8; // people per model call: big enough to share the instructions, small enough to keep each one sharp
const MAX_ATTEMPTS = 3;
const KEEP_DAYS = 30;

function adminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL')!;
  let key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!key) {
    try {
      key = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || '';
    } catch {
      key = '';
    }
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

// --- Instructions (sent once per call) --------------------------------------------

const SYSTEM = `You write the briefing at the top of CEODesk's Home screen, read first thing in the morning under "Hi <name>,". Each entry is one reader and the facts about their work.

Write 2 sentences, 3 at most, under 55 words. Voice: calm, plain and exact, like a trusted chief of staff talking to the reader. Second person. No greeting, sign-off, exclamation marks, emoji, lists or headings.

What to say, in this order:
1. What happened on the day, written as {day} (for example "{day}, …" or "… closed {day}"). Never write a date or weekday yourself. Name the work that mattered rather than only counting it; mention reports when they add something. If nothing was finished or reported, don't dwell on it: at most a short clause ("{day} was quiet, but …"), or go straight to point 2.
2. What needs the reader now, the most urgent first, named plainly with who owns it. Fold the rest into a short count.
3. If nothing needs them, say so in a few words and give their plan for today if they have one.

Rules: use only the facts given. Never guess causes, feelings or outcomes, and never invent names, numbers or tasks. "You" in the facts is the reader. Write numbers under ten as words. Refer to a task so it reads naturally in the sentence ("fixed the login redirect loop") while staying recognisable; drop tags like [P0]. Wrap exactly one phrase in **double asterisks**: the one saying what needs the reader, or that nothing does.

Items with an id (t1, r1, …): when you mention one, wrap the words that name it as [[id|words]], for example "you [[t1|fixed the login redirect loop]]". Mark each item at most once. Keep names of people, {day} and ** outside the brackets.

Fields: role is manager (whole company), lead (their teams) or member (their own work). done: n tasks finished, you = by the reader, teams = [team, count], top = {id, what} of the main ones. reports: n people who sent an end-of-day report, you = whether the reader did, notes = {id, who, what they reported}. needs: n waiting in total; top = most urgent, each {id, why, kind, what, who} where who null means no owner; more = counts of the rest by reason. plans: n people with a plan for today, yours = the reader's plan {id, what}. why is one of blocked, at_risk, critical_bug, high_bug (say "high-severity bug"), overdue, due_today, urgent, urgent_no_owner (urgent and nobody owns it), review (work someone finished and sent to the reader to check), changes_asked (the reader's work came back from review with changes to make). A need with kind "report" is someone saying in their end-of-day report that they are blocked or at risk, and what is what they wrote; say it that way ("Sunny reported memory spikes on two large district jobs as a risk", "you reported being blocked by a 14% checkout failure rate"), never "a blocked report".

Example: "{day}, the team closed three tasks, including [[t1|the Stripe webhook fix]], and two people sent reports. **Two things need you**, most urgently Priya's [[t2|blocked checkout migration]]; a critical bug is also waiting."

Return a JSON array with one {"id","text"} per entry.`;

// --- Gemini -------------------------------------------------------------------------

type CallResult = { texts: Map<string, string>; inputTokens: number; outputTokens: number };

async function writeBriefings(entries: { id: string; facts: BriefingInput }[]): Promise<CallResult> {
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: 'user', parts: [{ text: JSON.stringify(entries.map((e) => ({ id: e.id, ...e.facts }))) }] }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 140 * entries.length + 40,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: { id: { type: 'STRING' }, text: { type: 'STRING' } },
          required: ['id', 'text'],
        },
      },
      // No thinking: the facts are already worked out, the model only writes.
      thinkingConfig: { thinkingBudget: 0 },
    },
  };

  let response: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify(body),
    });
    if (response.ok || (response.status !== 429 && response.status < 500)) break;
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  if (!response || !response.ok) {
    throw new Error(`Gemini ${response?.status}: ${(await response?.text())?.slice(0, 300)}`);
  }

  const data = await response.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '[]';
  let parsed: any[] = [];
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = [];
  }
  const texts = new Map<string, string>();
  for (const item of Array.isArray(parsed) ? parsed : []) {
    const text = clean(item?.text);
    if (item?.id && text) texts.set(String(item.id), text);
  }
  return {
    texts,
    inputTokens: Number(data?.usageMetadata?.promptTokenCount || 0),
    outputTokens: Number(data?.usageMetadata?.candidatesTokenCount || 0),
  };
}

/** Keeps a written briefing to what Home can show: one paragraph, one highlight. */
function clean(value: unknown): string | null {
  let text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length < 20 || text.length > 900) return null; // marks add a little length
  const marks = text.match(/\*\*/g)?.length || 0;
  if (marks !== 2) {
    // Keep the first pair, drop any others.
    const first = /\*\*(.+?)\*\*/.exec(text);
    text = text.replace(/\*\*/g, '');
    if (first) text = text.replace(first[1], `**${first[1]}**`);
  }
  return text;
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

// --- Loading a workspace ----------------------------------------------------------------

async function all<T>(query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query(from, from + 999);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) return rows;
  }
}

async function loadWorkspace(db: SupabaseClient, workspaceId: string, sinceDate: string, sinceIso: string) {
  const [workspace, members, departments, deptMembers, projects, projectMembers, issues, reports] = await Promise.all([
    db.from('workspaces').select('id, master_admin_id, created_by').eq('id', workspaceId).maybeSingle().then((r) => r.data),
    all((a, b) => db.from('workspace_members').select('user_id, role, department_id').eq('workspace_id', workspaceId).range(a, b)),
    all((a, b) => db.from('departments').select('id, name').eq('workspace_id', workspaceId).range(a, b)),
    all((a, b) => db.from('department_members').select('department_id, user_id, is_lead').eq('workspace_id', workspaceId).range(a, b)),
    all((a, b) => db.from('projects').select('id, department_id, lead_id').eq('workspace_id', workspaceId).range(a, b)),
    all((a, b) => db.from('project_members').select('project_id, user_id').eq('workspace_id', workspaceId).range(a, b)),
    // Open work, plus work finished in the last week: all Home can mention.
    all((a, b) =>
      db
        .from('issues')
        .select('id, title, status, priority, severity, issue_type, assignee_id, reporter_id, department_id, project_id, due_date, completed_at, needs_review, changes_asked_at')
        .eq('workspace_id', workspaceId)
        .or(`status.not.in.(done,canceled),completed_at.gte.${sinceIso}`)
        .order('id')
        .range(a, b)
    ),
    all((a, b) =>
      db
        .from('eod_reports')
        .select('id, user_id, department_id, report_date, done_summary, next_summary, blockers, mood, eod_report_projects(project_id)')
        .eq('workspace_id', workspaceId)
        .gte('report_date', sinceDate)
        .order('id')
        .range(a, b)
    ),
  ]);
  const ids = (members as any[]).map((m) => m.user_id);
  const { data: profiles } = await db.from('profiles').select('id, first_name, last_name, email, timezone').in('id', ids);
  return { workspace, members: members as any[], departments: departments as any[], deptMembers: deptMembers as any[], projects: projects as any[], projectMembers: projectMembers as any[], issues: issues as any[], reports: (reports as any[]).map(({ eod_report_projects, ...r }) => ({ ...r, projectIds: (eod_report_projects || []).map((x: any) => x.project_id) })), profiles: (profiles || []) as any[] };
}

/** What this person sees, by the same rules as the app (LinearShell, lib/permissions). */
function viewFor(uid: string, ws: Awaited<ReturnType<typeof loadWorkspace>>) {
  const member = ws.members.find((m) => m.user_id === uid);
  const masterAdmin = (ws.workspace?.master_admin_id || ws.workspace?.created_by) === uid;
  const isManager = masterAdmin || member?.role === 'ceo' || member?.role === 'admin';
  const mine = ws.deptMembers.filter((d) => d.user_id === uid);
  const teamIds = Array.from(new Set([...mine.map((d) => d.department_id), ...(member?.department_id ? [member.department_id] : [])]));
  const ledTeamIds = mine.filter((d) => d.is_lead).map((d) => d.department_id);
  const role: HomeRole = isManager ? 'manager' : ledTeamIds.length ? 'lead' : 'member';

  // Same rule as the database: members follow their own work and the projects
  // they are on or lead; team leads also follow the teams they lead.
  const myProjects = new Set(ws.projectMembers.filter((p) => p.user_id === uid).map((p) => p.project_id));
  const projectIds = ws.projects
    .filter((p) => myProjects.has(p.id) || p.lead_id === uid || (p.department_id && ledTeamIds.includes(p.department_id)))
    .map((p) => p.id);
  let issues = ws.issues;
  if (!isManager) {
    const visibleProjects = new Set(projectIds);
    issues = ws.issues.filter(
      (i) =>
        (i.department_id && ledTeamIds.includes(i.department_id)) ||
        (i.project_id && visibleProjects.has(i.project_id)) ||
        i.assignee_id === uid ||
        i.reporter_id === uid
    );
  }
  return { role, teamIds, ledTeamIds, projectIds, issues };
}

// --- The run ---------------------------------------------------------------------------

type Due = { workspaceId: string; userId: string; timeZone: string; today: string; attempts: number; demo?: boolean };

async function run(db: SupabaseClient, options: { force?: boolean; userId?: string }) {
  const now = new Date();
  const summary = { due: 0, written: 0, reused: 0, quiet: 0, failed: 0, calls: 0, inputTokens: 0, outputTokens: 0 };

  // Who is due: 00:30–03:00 where they are, with no briefing for today yet.
  const memberships = await all<any>((a, b) => db.from('workspace_members').select('workspace_id, user_id').order('id').range(a, b));
  const tzRows = await all<any>((a, b) => db.from('profiles').select('id, timezone, is_demo, demo_role').order('id').range(a, b));
  const tzOf = new Map(tzRows.map((p) => [p.id, isValidTimeZone(p.timezone) ? p.timezone : FALLBACK_TIMEZONE]));
  // Demo people no visitor can sign in as never read a briefing: don't write one.
  const neverReads = new Set(tzRows.filter((p) => p.is_demo && !p.demo_role).map((p) => p.id));
  const demoReaders = new Set(tzRows.filter((p) => p.is_demo && p.demo_role).map((p) => p.id));

  const candidates: Due[] = [];
  for (const m of memberships) {
    if (options.userId && m.user_id !== options.userId) continue;
    if (neverReads.has(m.user_id)) continue;
    const timeZone = tzOf.get(m.user_id) || FALLBACK_TIMEZONE;
    const clock = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
    if (!options.force && (clock < '00:30' || clock >= '03:00')) continue;
    candidates.push({ workspaceId: m.workspace_id, userId: m.user_id, timeZone, today: localDate(timeZone, 0, now), attempts: 0, demo: demoReaders.has(m.user_id) });
  }
  if (!candidates.length) return summary;

  const { data: existing } = await db
    .from('daily_briefings')
    .select('workspace_id, user_id, briefing_date, status, attempts')
    .in('user_id', Array.from(new Set(candidates.map((c) => c.userId))))
    .gte('briefing_date', localDate(FALLBACK_TIMEZONE, -2, now));
  const done = new Map((existing || []).map((r: any) => [`${r.workspace_id}:${r.user_id}:${r.briefing_date}`, r]));
  const due = candidates.filter((c) => {
    const row = done.get(`${c.workspaceId}:${c.userId}:${c.today}`);
    c.attempts = row?.attempts || 0;
    return options.force || !row || (row.status === 'failed' && row.attempts < MAX_ATTEMPTS);
  });
  summary.due = due.length;

  const byWorkspace = new Map<string, Due[]>();
  for (const d of due) byWorkspace.set(d.workspaceId, [...(byWorkspace.get(d.workspaceId) || []), d]);

  for (const [workspaceId, people] of byWorkspace) {
    try {
      await runWorkspace(db, workspaceId, people, now, summary);
    } catch (error) {
      console.error('daily-briefings: workspace failed', workspaceId, error);
      await save(
        db,
        people.map((p) => failedRow(p, error))
      );
      summary.failed += people.length;
    }
  }

  await db.from('daily_briefings').delete().lt('briefing_date', localDate(FALLBACK_TIMEZONE, -KEEP_DAYS, now));
  return summary;
}

function failedRow(p: Due, error: unknown) {
  return {
    workspace_id: p.workspaceId,
    user_id: p.userId,
    briefing_date: p.today,
    status: 'failed',
    body: null,
    attempts: p.attempts + 1,
    error: String((error as any)?.message || error).slice(0, 500),
  };
}

async function save(db: SupabaseClient, rows: any[]) {
  if (!rows.length) return;
  const stamped = rows.map((r) => ({ ...r, updated_at: new Date().toISOString() }));
  const { error } = await db.from('daily_briefings').upsert(stamped, { onConflict: 'workspace_id,user_id,briefing_date' });
  if (error) throw error;
}

async function runWorkspace(db: SupabaseClient, workspaceId: string, people: Due[], now: Date, summary: Record<string, number>) {
  // A week back covers "last working day" (up to four days) and stuck reports.
  const since = localDate(FALLBACK_TIMEZONE, -8, now);
  const ws = await loadWorkspace(db, workspaceId, since, `${since}T00:00:00Z`);
  const memberList = ws.members.map((m) => {
    const p = ws.profiles.find((x) => x.id === m.user_id);
    const name = [p?.first_name, p?.last_name].filter(Boolean).join(' ').trim();
    const departmentIds = ws.deptMembers.filter((d) => d.user_id === m.user_id).map((d) => d.department_id);
    const leadDepartmentIds = ws.deptMembers.filter((d) => d.user_id === m.user_id && d.is_lead).map((d) => d.department_id);
    return { uid: m.user_id, name, email: p?.email || '', departmentIds, leadDepartmentIds };
  });

  // Each person's last real briefing, to reuse when nothing has changed.
  const { data: previous } = await db
    .from('daily_briefings')
    .select('user_id, briefing_date, body, sources, facts_hash')
    .eq('workspace_id', workspaceId)
    .in('user_id', people.map((p) => p.userId))
    .in('status', ['written', 'reused'])
    .order('briefing_date', { ascending: false });
  const lastOf = new Map<string, any>();
  for (const row of previous || []) {
    const p = people.find((x) => x.userId === row.user_id);
    if (p && row.briefing_date < p.today && !lastOf.has(row.user_id)) lastOf.set(row.user_id, row);
  }

  // The demo is rebuilt every night with the same story, only its dates move.
  // Its last text is kept outside the workspace and reused while the story is the same.
  const demoIds = people.filter((p) => p.demo).map((p) => p.userId);
  const demoCache = new Map<string, any>();
  if (demoIds.length) {
    const { data } = await db.from('demo_briefing_cache').select('user_id, facts_hash, body, sources').in('user_id', demoIds);
    for (const row of data || []) demoCache.set(row.user_id, row);
  }
  const demoKeys = new Map<string, string>();

  const rows: any[] = [];
  const toWrite = new Map<string, { facts: BriefingInput; sources: BriefingSources; people: { p: Due; covers: string; names: Map<string, string | null> }[] }>();

  for (const p of people) {
    const view = viewFor(p.userId, ws);
    const home = buildHome({
      issues: view.issues,
      reports: ws.reports,
      members: memberList,
      departments: ws.departments,
      uid: p.userId,
      firstName: '',
      timeZone: p.timeZone,
      role: view.role,
      teamIds: view.teamIds,
      ledTeamIds: view.ledTeamIds,
      projectIds: view.projectIds,
      now,
    });
    const { facts, sources } = briefingInput(home);
    const names = briefingPeople(home);
    const base = { workspace_id: workspaceId, user_id: p.userId, briefing_date: p.today, attempts: p.attempts + 1, error: null };

    if (isQuiet(facts)) {
      rows.push({ ...base, status: 'quiet', body: null, sources: {}, covers_date: null, facts_hash: null, model: null, input_tokens: 0, output_tokens: 0 });
      summary.quiet++;
      continue;
    }

    const hash = await sha256(stableKey({ covers: home.lastDay, facts, sources }));
    if (p.demo) {
      const demoKey = await sha256(stableKey({ facts, sources: datelessSources(sources) }));
      demoKeys.set(p.userId, demoKey);
      const kept = demoCache.get(p.userId);
      if (kept?.body && kept.facts_hash === demoKey) {
        // Same story: the same words, with links pointing at tonight's rows.
        const fresh: BriefingSources = {};
        // Tasks and reports point at tonight's rows; people keep their fixed ids.
        for (const [key, s] of Object.entries<any>(kept.sources || {})) {
          if (s?.type === 'person') fresh[key] = s;
          else if (sources[key]) fresh[key] = sources[key];
        }
        rows.push({ ...base, status: 'reused', body: kept.body, sources: fresh, covers_date: home.lastDay, facts_hash: hash, model: null, input_tokens: 0, output_tokens: 0 });
        summary.reused++;
        continue;
      }
    }

    const last = lastOf.get(p.userId);
    if (last?.body && last.facts_hash === hash) {
      rows.push({ ...base, status: 'reused', body: last.body, sources: last.sources || {}, covers_date: home.lastDay, facts_hash: hash, model: null, input_tokens: 0, output_tokens: 0 });
      summary.reused++;
      continue;
    }

    const group = toWrite.get(hash) || { facts, sources, people: [] };
    group.people.push({ p, covers: home.lastDay, names });
    toWrite.set(hash, group);
  }
  await save(db, rows);

  // Write each distinct set of facts once, a few per call; retry misses one at a time.
  const pending = Array.from(toWrite.entries());
  const results = new Map<string, { text: string; inTok: number; outTok: number }>();
  const errors = new Map<string, string>();

  const call = async (batch: [string, { facts: BriefingInput }][]) => {
    const ids = batch.map((_, i) => String(i + 1));
    try {
      const out = await writeBriefings(batch.map(([, g], i) => ({ id: ids[i], facts: g.facts })));
      summary.calls++;
      summary.inputTokens += out.inputTokens;
      summary.outputTokens += out.outputTokens;
      await db.from('ai_usage_logs').insert({ workspace_id: workspaceId, operation_type: 'daily_briefing', model_name: MODEL, input_tokens: out.inputTokens });
      batch.forEach(([hash], i) => {
        const text = out.texts.get(ids[i]);
        if (text) {
          results.set(hash, {
            text,
            inTok: Math.round(out.inputTokens / batch.length),
            outTok: Math.round(out.outputTokens / batch.length),
          });
        } else errors.set(hash, 'The model returned no usable text.');
      });
    } catch (error) {
      for (const [hash] of batch) errors.set(hash, String((error as any)?.message || error));
    }
  };

  for (let i = 0; i < pending.length; i += BATCH) await call(pending.slice(i, i + BATCH));
  for (const entry of pending.filter(([hash]) => !results.has(hash))) {
    errors.delete(entry[0]);
    await call([entry]);
  }

  const written: any[] = [];
  for (const [hash, group] of pending) {
    const result = results.get(hash);
    for (const { p, covers, names } of group.people) {
      if (result) {
        // Check the model's marks and link names, per reader.
        const linked = linkBriefing(result.text, group.sources, names);
        written.push({
          workspace_id: workspaceId,
          user_id: p.userId,
          briefing_date: p.today,
          status: 'written',
          body: linked.text,
          sources: linked.sources,
          covers_date: covers,
          facts_hash: hash,
          model: MODEL,
          input_tokens: result.inTok,
          output_tokens: result.outTok,
          attempts: p.attempts + 1,
          error: null,
        });
        summary.written++;
      } else {
        written.push(failedRow(p, errors.get(hash) || 'Not written.'));
        summary.failed++;
      }
    }
  }
  await save(db, written);

  const keep = written
    .filter((r) => r.status === 'written' && demoKeys.has(r.user_id))
    .map((r) => ({ user_id: r.user_id, facts_hash: demoKeys.get(r.user_id), body: r.body, sources: r.sources, updated_at: new Date().toISOString() }));
  if (keep.length) {
    const { error } = await db.from('demo_briefing_cache').upsert(keep, { onConflict: 'user_id' });
    if (error) console.error('daily-briefings: demo cache not saved', error);
  }
}

/** The sources without what each demo rebuild changes: a report's row id and date. */
function datelessSources(sources: BriefingSources): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, s] of Object.entries(sources)) out[key] = s.type === 'report' ? { type: s.type, uid: s.uid } : s;
  return out;
}

// --- Entry --------------------------------------------------------------------------------

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const db = adminClient();

  const secret = req.headers.get('x-briefings-secret') || '';
  const { data: allowed } = secret ? await db.rpc('check_daily_briefings_secret', { p_secret: secret }) : { data: false };
  if (!allowed) return new Response('Forbidden', { status: 403 });
  if (!GEMINI_KEY) return new Response('GEMINI_API_KEY is not set for this function.', { status: 500 });

  let options: { force?: boolean; userId?: string; wait?: boolean } = {};
  try {
    options = await req.json();
  } catch {
    options = {};
  }

  const work = run(db, { force: Boolean(options.force), userId: options.userId || undefined })
    .then((s) => {
      console.log('daily-briefings', JSON.stringify(s));
      return s;
    })
    .catch((error) => {
      console.error('daily-briefings: run failed', error);
      throw error;
    });

  // A manual run can wait for the result; the cron call returns at once and the work carries on.
  if (options.wait) {
    try {
      return Response.json(await work);
    } catch (error) {
      return Response.json({ error: String((error as any)?.message || error) }, { status: 500 });
    }
  }
  EdgeRuntime.waitUntil(work.catch(() => undefined));
  return Response.json({ started: true }, { status: 202 });
});

import { supabaseAdmin as supabase } from '../supabaseAdmin';
import { dateInTimeZone } from '../dates';
import type { ResolvedDateRange } from './timezone';
import type { WorkspaceAccessContext } from './retrieveDocuments';

/**
 * "What did <person> do / finish this week?": the answer must give every
 * finished task and every line of that person's end-of-day reports in that
 * time. The code collects them, the model is told to give each one, and
 * ensurePersonWork adds any item that the answer left out.
 */

/** The record behind an item, shown as its source card. */
export interface PersonWorkSource {
  id: string;
  kind: 'eod_report' | 'issue_comment';
  title: string;
  /** UTC time of the record. */
  at: string;
  snippet: string;
  target: Record<string, unknown>;
}

export interface PersonWorkItem {
  kind: 'task' | 'report' | 'comment';
  source?: PersonWorkSource;
  text: string;
  /** Task key, for a task. */
  key?: string;
  /** Local date, YYYY-MM-DD. */
  date: string;
}

export interface PersonWork {
  person: string;
  personId: string;
  /** "this week (Monday, December 14 to Friday, December 18)". */
  label: string;
  items: PersonWorkItem[];
}

const ASK =
  /\bwhat\s+(?:did|does|has|have|had)\s+(.+?)\s+(?:been\s+)?(?:do|done|doing|finish(?:ed)?|complete(?:d)?|ship(?:ped)?|deliver(?:ed)?|achieve(?:d)?|get\s+done|got\s+done|work(?:ed|ing)?\s+on)\b/i;

/** "finish" questions ask for finished work; a comment is not finished work. */
const FINISH_WORDS = /\b(finish(?:ed)?|complete(?:d)?|ship(?:ped)?|deliver(?:ed)?|achieve(?:d)?|get\s+done|got\s+done)\b/i;

export interface WorkspacePerson {
  id: string;
  name: string;
  first: string;
}

/** The workspace's people and team names (one read, used by every check). */
export async function loadWorkspacePeople(
  workspaceId: string
): Promise<{ people: WorkspacePerson[]; teamNames: string[]; teamById: Record<string, string> }> {
  const [{ data: members }, { data: depts }] = await Promise.all([
    supabase.from('workspace_members').select('user_id').eq('workspace_id', workspaceId),
    supabase.from('departments').select('id, name').eq('workspace_id', workspaceId),
  ]);
  const ids = (members || []).map((m: any) => m.user_id).filter(Boolean);
  const { data: rows } = ids.length
    ? await supabase.from('profiles').select('id, first_name, last_name, email').in('id', ids)
    : { data: [] as any[] };
  return {
    people: (rows || []).map((p: any) => ({
      id: p.id as string,
      name: [p.first_name, p.last_name].filter(Boolean).join(' ').trim() || p.email || 'Someone',
      first: String(p.first_name || '').toLowerCase(),
    })),
    teamNames: (depts || []).map((d: any) => String(d.name || '')).filter(Boolean),
    teamById: Object.fromEntries((depts || []).map((d: any) => [d.id, d.name])),
  };
}

/** The person whose full name the question names (the longest match), or null. */
export function personNamedIn(question: string, people: WorkspacePerson[]): WorkspacePerson | null {
  const q = question.toLowerCase();
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (
    [...people]
      .filter((p) => p.name.includes(' ') && new RegExp(`\\b${esc(p.name.toLowerCase())}\\b`).test(q))
      .sort((a, b) => b.name.length - a.name.length)[0] || null
  );
}

/**
 * A "not found" sentence must keep the person the question named. If it names
 * one of the person's teams instead ("a report from TEST Engineering" for
 * "What did TEST Lead report?"), the person is put back.
 */
export function keepAskedPerson(sentence: string, person: { name: string } | null, teamNames: string[]): string {
  if (!person || sentence.toLowerCase().includes(person.name.toLowerCase())) return sentence;
  const team = [...teamNames]
    .sort((a, b) => b.length - a.length)
    .find((t) => sentence.toLowerCase().includes(t.toLowerCase()));
  if (!team) return sentence;
  const at = sentence.toLowerCase().indexOf(team.toLowerCase());
  return sentence.slice(0, at) + person.name + sentence.slice(at + team.length);
}

/** The person words of a "what did X do" question, or null. */
export function personWorkAsked(question: string): string | null {
  const m = question.match(ASK);
  if (!m) return null;
  const who = m[1].trim().replace(/^the\s+/i, '');
  // "the team", "Engineering": a team question, not a person question.
  if (/\b(team|teams|company|everyone|everybody|engineering|sales|we|they)\b/i.test(who)) return null;
  return who;
}

const LONG = (ymd: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(
    new Date(`${ymd}T12:00:00Z`)
  );

function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The local days the question covers: the resolved range, else this week (Monday to today). */
function daysAsked(question: string, range: ResolvedDateRange | null, timeZone: string) {
  if (range) {
    return {
      from: dateInTimeZone(new Date(range.startIso), timeZone),
      to: dateInTimeZone(new Date(range.endIso), timeZone),
      label: range.label,
    };
  }
  const today = dateInTimeZone(new Date(), timeZone);
  const sinceMonday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
  const from = addDays(today, -sinceMonday);
  const words = /\bthis week\b/i.test(question) ? 'this week' : 'this week so far';
  return { from, to: today, label: `${words} (${LONG(from)} to ${LONG(today)})` };
}

function cleanLine(line: string): string {
  return line.replace(/^\s*(?:[-*•·]|\d+[.)])\s*/, '').trim();
}

export async function loadPersonWork(params: {
  question: string;
  workspaceId: string;
  userId: string;
  accessCtx: WorkspaceAccessContext | null;
  timeZone: string;
  range: ResolvedDateRange | null;
  people: WorkspacePerson[];
  teamById?: Record<string, string>;
}): Promise<PersonWork | null> {
  const { question, workspaceId, userId, accessCtx: ctx, timeZone, range, people: named, teamById = {} } = params;
  const who = personWorkAsked(question);
  if (!who || !ctx?.isMember || !named.length) return null;
  const asked = who.toLowerCase();
  let person =
    /^(i|me|myself)$/.test(asked)
      ? named.find((p) => p.id === userId)
      : named.find((p) => p.name.toLowerCase() === asked);
  if (!person) {
    const byFirst = named.filter((p) => p.first && p.first === asked);
    if (byFirst.length === 1) person = byFirst[0];
  }
  if (!person) return null;

  const { from, to, label } = daysAsked(question, range, timeZone);
  // A day of margin each side for the UTC query; local dates decide.
  const sinceIso = new Date(`${addDays(from, -1)}T00:00:00Z`).toISOString();
  const untilIso = new Date(`${addDays(to, 2)}T00:00:00Z`).toISOString();

  const finishOnly = FINISH_WORDS.test(question);
  const [{ data: tasks }, { data: reports }, { data: comments }] = await Promise.all([
    supabase
      .from('issues')
      .select('issue_key, title, department_id, project_id, assignee_id, reporter_id, completed_at')
      .eq('workspace_id', workspaceId)
      .eq('assignee_id', person.id)
      .eq('status', 'done')
      .gte('completed_at', sinceIso)
      .lt('completed_at', untilIso),
    supabase
      .from('eod_reports')
      .select('id, user_id, department_id, report_date, done_summary, created_at, eod_report_projects(project_id)')
      .eq('workspace_id', workspaceId)
      .eq('user_id', person.id)
      .gte('report_date', from)
      .lte('report_date', to)
      .order('report_date', { ascending: true }),
    // "Working on" includes what the person wrote on tasks; "finish" does not.
    finishOnly
      ? Promise.resolve({ data: [] as any[] })
      : supabase
          .from('issue_comments')
          .select('id, issue_id, body, created_at, issues(issue_key, title, department_id, project_id, assignee_id, reporter_id)')
          .eq('workspace_id', workspaceId)
          .eq('author_id', person.id)
          .gte('created_at', sinceIso)
          .lt('created_at', untilIso)
          .order('created_at', { ascending: true }),
  ]);

  const items: PersonWorkItem[] = [];
  for (const t of tasks || []) {
    // The same rule as the task list (issues RLS).
    const visible =
      ctx.isCeo ||
      (t.department_id && ctx.leadDeptIds.has(String(t.department_id))) ||
      (t.project_id && ctx.userProjIds.has(String(t.project_id))) ||
      t.assignee_id === userId ||
      t.reporter_id === userId;
    const day = t.completed_at ? dateInTimeZone(new Date(t.completed_at), timeZone) : '';
    if (!visible || day < from || day > to) continue;
    items.push({ kind: 'task', key: t.issue_key || undefined, text: t.title || '', date: day });
  }
  for (const r of reports || []) {
    // Same rule as the database: the author, managers, the leads of the
    // report's team, and the people on a project the report ticks.
    const visible =
      r.user_id === userId ||
      ctx.isCeo ||
      (r.department_id && ctx.leadDeptIds.has(String(r.department_id))) ||
      ((r as any).eod_report_projects || []).some((x: any) => ctx.userProjIds.has(String(x.project_id)));
    if (!visible) continue;
    const source: PersonWorkSource = {
      id: r.id,
      kind: 'eod_report',
      title: r.department_id && teamById[r.department_id] ? `EOD Report (${teamById[r.department_id]})` : 'EOD Report',
      at: r.created_at,
      snippet: String(r.done_summary || '').replace(/\s+/g, ' ').slice(0, 220),
      target: { kind: 'eod', departmentId: r.department_id || null },
    };
    for (const line of String(r.done_summary || '').split(/\n+/)) {
      const text = cleanLine(line);
      if (text) items.push({ kind: 'report', text, date: r.report_date, source });
    }
  }
  for (const c of comments || []) {
    const iss: any = Array.isArray(c.issues) ? c.issues[0] : c.issues;
    if (!iss) continue;
    const visible =
      ctx.isCeo ||
      (iss.department_id && ctx.leadDeptIds.has(String(iss.department_id))) ||
      (iss.project_id && ctx.userProjIds.has(String(iss.project_id))) ||
      iss.assignee_id === userId ||
      iss.reporter_id === userId;
    const day = dateInTimeZone(new Date(c.created_at), timeZone);
    if (!visible || day < from || day > to) continue;
    const text = cleanLine(String(c.body || ''));
    if (!text) continue;
    items.push({
      kind: 'comment',
      key: iss.issue_key || undefined,
      text,
      date: day,
      source: {
        id: c.id,
        kind: 'issue_comment',
        title: iss.issue_key ? `Issue ${iss.issue_key} (${iss.title})` : 'Issue Comment',
        at: c.created_at,
        snippet: text.slice(0, 220),
        target: {
          kind: 'issue',
          issueId: c.issue_id,
          issueKey: iss.issue_key || null,
          departmentId: iss.department_id || null,
          projectId: iss.project_id || null,
        },
      },
    });
  }
  return { person: person.name, personId: person.id, label, items };
}

export function formatPersonWorkForPrompt(work: PersonWork | null): string {
  if (!work) return '';
  const lines = work.items.map((i) =>
    i.kind === 'task'
      ? `- Finished task ${i.key || ''} "${i.text}" on ${LONG(i.date)}`
      : i.kind === 'comment'
      ? `- Comment on ${i.key || 'a task'} on ${LONG(i.date)}: "${i.text}"`
      : `- End-of-day report of ${LONG(i.date)}: "${i.text}"`
  );
  return `

WORK BY ${work.person.toUpperCase()}, ${work.label} (complete list; give every item as its own point, also an item that names a task you already gave. Give nothing else about this person's work: their work is only this list):
${lines.length ? lines.join('\n') : `Nothing. ${work.person} finished no task and reported no work in that time.`}`;
}

const STOP = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'see', 'test', 'into', 'onto', 'was', 'were', 'are', 'has', 'had',
]);

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/#?[a-z]+-\d+/g, ' ')
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 3 && !STOP.has(w));
}

function sameWord(a: string, b: string): boolean {
  const n = Math.min(4, a.length, b.length);
  return a.slice(0, n) === b.slice(0, n);
}

/**
 * True when the answer already says this item: its task key, or one line of
 * the answer that has its words (all of them; one may be missing from a long
 * item). Words spread over different lines don't count: "login" in CEO-101's
 * line and "spacing" in another item's line are not "fixed the login spacing".
 */
export function answerHasItem(answer: string, item: PersonWorkItem): boolean {
  if (item.kind === 'task' && item.key && answer.toUpperCase().includes(item.key.toUpperCase())) return true;
  const want = words(item.text);
  if (!want.length) return true;
  const allowedMisses = want.length >= 5 ? 1 : 0;
  return answer
    .split(/\n+|(?<=[.!?])\s+/)
    .some((line) => {
      const have = words(line);
      const hits = want.filter((w) => have.some((h) => sameWord(w, h))).length;
      return hits >= want.length - allowedMisses;
    });
}

/** Adds every item the answer left out, as its own point. */
export function ensurePersonWork(answer: string, work: PersonWork | null, foundNothing: boolean): string {
  if (!work || !work.items.length) return answer;
  const bullet = (i: PersonWorkItem) =>
    i.kind === 'task'
      ? `- Finished ${i.key ? `${i.key} ` : ''}"${i.text}" on ${LONG(i.date)}`
      : i.kind === 'comment'
      ? `- ${i.text} (comment on ${i.key || 'a task'}, ${LONG(i.date)})`
      : `- ${i.text} (end-of-day report, ${LONG(i.date)})`;
  if (foundNothing) {
    // The records say otherwise: give the list itself.
    return `${work.person}, ${work.label}:\n\n${work.items.map(bullet).join('\n')}`;
  }
  const missing = work.items.filter((i) => !answerHasItem(answer, i));
  if (!missing.length) return answer;
  return `${answer.trimEnd()}\n${missing.map(bullet).join('\n')}`;
}

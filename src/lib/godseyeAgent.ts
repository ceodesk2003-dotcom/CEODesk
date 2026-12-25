import { supabaseAdmin as supabase } from './supabaseAdmin';
import Fuse from 'fuse.js';
import { StateGraph, START, END } from '@langchain/langgraph';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage } from '@langchain/core/messages';
import { generateEmbedding, getGeminiChatModel } from './ai/gemini';
import {
  canSeeReport,
  canSeeTask,
  canUserAccessDocument,
  getUserWorkspaceAccessContext,
  normalizeDocumentName,
  quotedDocumentNames,
  retrieveDocuments,
  RetrievedDocumentChunk,
  WorkspaceAccessContext,
} from './ai/retrieveDocuments';
import {
  retrieveHybridConversationMemory,
  HybridMemoryResult,
} from './ai/retrieveMemory';
import { logAiUsage } from './ai/memoryWorker';
import { DEFAULT_TIMEZONE, formatTimestampInTimezone, getUserTimezone, resolveRelativeDateRange, type ResolvedDateRange } from './ai/timezone';
import { dateInTimeZone, isOnLocalDate } from './dates';
import { plainDates } from './plainDates';
import {
  ensurePersonWork,
  formatPersonWorkForPrompt,
  keepAskedPerson,
  loadPersonWork,
  loadWorkspacePeople,
  personNamedIn,
  type PersonWork,
} from './ai/personWork';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY2 || process.env.GEMINI_API_KEY;

/**
 * Same model and settings as before; only failure handling changes: a failed
 * call is retried at most twice (LangChain's default is six, so one question
 * could be billed seven times and hang for minutes during an outage).
 */
function chatModel(temperature: number) {
  return new ChatGoogleGenerativeAI({
    apiKey: GEMINI_API_KEY,
    model: getGeminiChatModel(),
    temperature,
    maxRetries: 2,
  });
}


const CONVERSATIONAL_PROMPT = `
You are GodsEye, an executive assistant AI for CEODesk. Write clean, uncluttered, plain-language answers.

STYLE & CLARITY RULES:
1. Be concise and direct: lead with a 1–2 sentence takeaway, followed by short, scannable bullets only if needed. Avoid long paragraphs or wordy parentheticals.
2. Use simple, everyday language so anyone can understand without technical, marketing, or finance knowledge (translate jargon into what it actually means for customers, deadlines, or the business).
3. Keep helpful anchors: **people's names** (bold), *team/project names* (italics), and task IDs (e.g., ERR-103, CEO-105).
4. Do NOT repeat inline "(Source, Date, Time)" citations on every bullet—clickable source cards appear right below your reply. Only include exact dates/times inline when the user asks "when" something happened or when a deadline matters.

ACCURACY RULES:
5. Use only the records below: LIVE TASKS, team records, conversation memory and documents. Earlier GodsEye answers in the conversation history are not records. They can be out of date or wrong, so never repeat a fact from them that the records don't support.
6. LIVE TASKS is the current truth for tasks: key, type, status, severity, owner, team, project and due date. Name a task's owner only as written there. "No owner" means nobody owns it. Use each status word exactly as written: "Pending" means not started yet; never add a stage such as "review" unless the status is "In Review".
7. Never invent decisions, reasons, dates, numbers or people. A task's title is not a decision and not a reason. If the records don't answer the question, say so plainly first, naming what was asked about (for example: "I don't find a report from TEST Lead for yesterday." or "I don't find who approved the marketing budget."). Name the kind of record that was asked about (a report, a message, a task, a decision), not only the person. Then stop: write nothing more, because no record backs it. When the question describes a document loosely ("the sales document", "our pricing file"), answer from the retrieved document that matches the description and name it (for example: "TEST Scope Sales says …"). Don't say that you don't find a document with that name: a description is not a name.
8. For questions about errors, risks or urgent work, check LIVE TASKS for errors and their severity, blocked tasks and overdue due dates.
9. Tasks are activity. If LIVE TASKS has tasks for a team, never say that the team had no activity or no updates. If there are no messages or reports, say that, and then give the tasks. This rule never applies to an answer that does not find what was asked (rule 7): that answer is one sentence. When someone asks what a person did or finished, give their finished tasks and also each item from that person's end-of-day reports, as its own point, even when the item names a task you already gave.
10. A person is "at risk" or "blocked" only if they sent an end-of-day report with that mood. Describe a risky task (a critical error, a blocked or overdue task) as a task risk, with its owner. Never say that its owner is at risk.
11. Never add closing filler ("Is there anything else I can help you with?") or AI signatures.
12. Days and dates: the app has already worked out the date of a day named in a record and written it in brackets, for example "Friday [= Friday, December 18, 2026]". Use that date exactly; never count days yourself. If an earlier GodsEye answer gave a different date, that answer was wrong: give the date in brackets. A day without brackets: give it as the record wrote it, with no date, or find it in the CALENDAR.
13. When a Resolved Date/Time Filter is given, use only records from inside that range, and name the range with its dates the first time (for example: "Last week (Monday, December 7 to Sunday, December 13), …"). If no record is inside the range, say "I don't find <what was asked about> for <the range with its dates>." and stop.
`;

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/** The record's calendar day in the user's time zone, as a UTC-noon Date (safe for adding days). */
function localDay(iso: string, timeZone: string): Date | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  const day = new Date(`${parts}T12:00:00Z`);
  return Number.isNaN(day.getTime()) ? null : day;
}

const longDate = (d: Date) =>
  d.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

/**
 * Writes the date next to each day a record names ("Friday" in a message from
 * Tuesday 15 December becomes "Friday [= Friday, December 18, 2026]"), so the
 * answer never depends on the model counting days. A day counts from the
 * record's own time: the line's own timestamp, else the record's.
 */
export function datesForDayWords(text: string, recordIso: string | null | undefined, timeZone: string): string {
  let current = recordIso || null;
  return String(text || '')
    .split('\n')
    .map((line) => {
      const stamp = line.match(/^\[(\d{4}-\d{2}-\d{2}T[^\]]+)\]/);
      if (stamp) {
        current = stamp[1];
        return line;
      }
      const base = current ? localDay(current, timeZone) : null;
      if (!base) return line;
      return line.replace(
        /(?<!\[= )\b(next |last |this )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|today|tomorrow|yesterday)\b(?!\s*\[=)/gi,
        (whole, before: string | undefined, word: string) => {
          const w = word.toLowerCase();
          const prefix = (before || '').trim().toLowerCase();
          let offset: number;
          if (w === 'today') offset = 0;
          else if (w === 'tomorrow') offset = 1;
          else if (w === 'yesterday') offset = -1;
          else {
            const ahead = (WEEKDAYS.indexOf(w) - base.getUTCDay() + 7) % 7;
            if (prefix === 'last') offset = ahead === 0 ? -7 : ahead - 7;
            else if (prefix === 'next') return whole; // "next Friday" is read two ways; leave it as written.
            else offset = ahead;
          }
          if (prefix && ['today', 'tomorrow', 'yesterday'].includes(w)) return whole;
          const date = new Date(base.getTime() + offset * 86400000);
          return `${whole} [= ${longDate(date)}]`;
        }
      );
    })
    .join('\n');
}

/**
 * The days around today, each with its weekday, so the model looks dates up
 * instead of counting ("Friday" in a Tuesday message is the Friday after it).
 */
function calendarForPrompt(timeZone: string): string {
  const days: string[] = [];
  for (let offset = -14; offset <= 7; offset++) {
    const d = new Date(Date.now() + offset * 86400000);
    const label = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
    days.push(offset === 0 ? `${label} (today)` : label);
  }
  return days.join('\n');
}

async function getAccessibleDepartments(
  workspaceId: string,
  userId?: string,
  knownCtx?: WorkspaceAccessContext | null
) {
  if (!workspaceId) return [];
  try {
    const [{ data, error }, accessCtx] = await Promise.all([
      supabase
        .from('departments')
        .select('id, name, workspace_id')
        .eq('workspace_id', workspaceId),
      knownCtx
        ? Promise.resolve(knownCtx)
        : userId
        ? getUserWorkspaceAccessContext(workspaceId, userId)
        : Promise.resolve(null),
    ]);
    if (error) throw error;
    const allDepts = data || [];
    if (!accessCtx) return [];
    if (!accessCtx.isMember) return [];
    if (accessCtx.isCeo) return allDepts;
    return allDepts.filter((d: any) => accessCtx.userDeptIds.has(String(d.id)));
  } catch (error: any) {
    console.error('[getAccessibleDepartments] Error:', error.message || error);
    return [];
  }
}

function findDepartmentByName(departmentName: string, depts: any[]) {
  try {
    if (!depts.length) return null;
    const fuse = new Fuse(depts, { keys: ['name'], threshold: 0.3, includeScore: true });
    const results = fuse.search(departmentName);
    if (results.length) {
      return results[0].item;
    }
    return null;
  } catch (error: any) {
    console.error('[findDepartmentByName] Error:', error.message || error);
    return null;
  }
}

async function retrieveChatsFromDB(
  departmentName: string,
  date: string,
  workspaceId: string,
  timeZone: string,
  depts: any[]
) {
  if (!workspaceId) return [];
  try {
    const dept: any = findDepartmentByName(departmentName, depts);
    if (!dept) return [];
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('department_id', dept.id)
      .eq('date_key', date)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return (data || []).map((msg: any) => {
      const localTime = formatTimestampInTimezone(msg.created_at, timeZone);
      return `[${localTime}] ${msg.sender_name}: ${datesForDayWords(msg.message, msg.created_at, timeZone)}`;
    });
  } catch (error: any) {
    console.error('[retrieveChatsFromDB] Error:', error.message || error);
    return [];
  }
}

/** Names for people, by id. profiles has first_name and last_name (there is no name column). */
async function loadPersonNames(ids: string[]): Promise<Record<string, string>> {
  const names: Record<string, string> = {};
  if (!ids.length) return names;
  const { data: people, error } = await supabase.from('profiles').select('id, first_name, last_name, email').in('id', ids);
  if (error) console.warn('[GodsEye] names not loaded:', error.message);
  for (const p of people || []) {
    names[p.id] = [p.first_name, p.last_name].filter(Boolean).join(' ').trim() || p.email || 'Someone';
  }
  return names;
}

// The words the app shows for each status.
const STATUS_WORDS: Record<string, string> = {
  backlog: 'Backlog',
  todo: 'Pending',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  in_review: 'In Review',
  done: 'Finished',
  canceled: 'Canceled',
};

const TYPE_WORDS: Record<string, string> = { feature: 'task', bug: 'error', todo: 'todo' };

/**
 * The tasks this person can see right now, by the same rule as the database
 * (issues RLS): managers see every task; others see their teams' and projects'
 * tasks and the ones they own or created. Open tasks, plus tasks finished in
 * the last 7 days. GodsEye gets these on every question, however it is worded,
 * so it never answers about work it wasn't shown.
 */
async function retrieveLiveTasks(
  workspaceId: string,
  userId: string,
  ctx: WorkspaceAccessContext | null,
  timeZone: string,
  range: ResolvedDateRange | null = null,
  openOnly = false
): Promise<string[]> {
  if (!workspaceId || !userId || !ctx?.isMember) return [];
  try {
    // A question about a time that is over ("last week", "yesterday") gets only
    // the tasks added or finished in that time; the current list would be read
    // as that time's activity.
    const pastRange = range && range.endMs < Date.now() ? range : null;
    const weekAgoMs = Date.now() - 7 * 86400000;
    const weekAgo = new Date(pastRange ? Math.min(weekAgoMs, pastRange.startMs) : weekAgoMs).toISOString();
    const [{ data: rows, error }, { data: depts }, { data: projects }] = await Promise.all([
      supabase
        .from('issues')
        .select('id, issue_key, title, issue_type, status, priority, severity, department_id, project_id, assignee_id, reporter_id, due_date, completed_at, updated_at, created_at')
        .eq('workspace_id', workspaceId)
        .or(`status.not.in.(done,canceled),completed_at.gte."${weekAgo}"`)
        .order('updated_at', { ascending: false })
        .limit(400),
      supabase.from('departments').select('id, name').eq('workspace_id', workspaceId),
      supabase.from('projects').select('id, name').eq('workspace_id', workspaceId),
    ]);
    if (error) throw error;

    const inPast = (iso: string | null) => {
      if (!pastRange || !iso) return false;
      const t = new Date(iso).getTime();
      return t >= pastRange.startMs && t <= pastRange.endMs;
    };
    const visible = (rows || []).filter(
      (i: any) =>
        (ctx.isCeo ||
          (i.department_id && ctx.leadDeptIds.has(String(i.department_id))) ||
          (i.project_id && ctx.userProjIds.has(String(i.project_id))) ||
          i.assignee_id === userId ||
          i.reporter_id === userId) &&
        (!pastRange || inPast(i.created_at) || inPast(i.completed_at))
    );
    if (!visible.length) {
      return pastRange ? [`No task was added or finished in ${pastRange.label}.`] : [];
    }

    const personIds = Array.from(new Set(visible.map((i: any) => i.assignee_id).filter(Boolean)));
    const names: Record<string, string> = {};
    if (personIds.length) {
      Object.assign(names, await loadPersonNames(personIds as string[]));
    }
    const deptName: Record<string, string> = {};
    (depts || []).forEach((d: any) => (deptName[d.id] = d.name));
    const projName: Record<string, string> = {};
    (projects || []).forEach((p: any) => (projName[p.id] = p.name));
    const today = dateInTimeZone(new Date(), timeZone);

    // Two groups, open and finished, under their own headings, so a finished
    // task can't be read as open work. A question about open work gets only
    // the open group.
    const isClosed = (i: any) => ['done', 'canceled'].includes(i.status);
    const open = visible.filter((i: any) => !isClosed(i));
    const closed = openOnly ? [] : visible.filter(isClosed);

    const line = (i: any) => {
      const parts = [
        `${i.issue_key || 'Task'} "${i.title}"`,
        `type ${TYPE_WORDS[i.issue_type] || i.issue_type || 'task'}`,
        `status ${STATUS_WORDS[i.status] || i.status}`,
        i.issue_type === 'bug' && i.severity ? `severity ${i.severity}` : `priority ${i.priority || 'none'}`,
        `owner ${i.assignee_id ? names[i.assignee_id] || 'Someone' : 'No owner'}`,
        `team ${i.department_id ? deptName[i.department_id] || 'a team' : 'none'}`,
      ];
      if (i.project_id) parts.push(`project ${projName[i.project_id] || 'a project'}`);
      if (i.due_date) parts.push(`due ${i.due_date}${i.due_date < today && !['done', 'canceled'].includes(i.status) ? ' (overdue)' : ''}`);
      if (i.created_at) parts.push(`added ${dateInTimeZone(new Date(i.created_at), timeZone)}`);
      if (i.status === 'done' && i.completed_at) parts.push(`finished ${dateInTimeZone(new Date(i.completed_at), timeZone)}`);
      return `- ${parts.join(', ')}`;
    };
    const shownOpen = open.slice(0, 150);
    const shownClosed = closed.slice(0, Math.max(0, 150 - shownOpen.length));
    return [
      'OPEN (not finished):',
      ...(shownOpen.length ? shownOpen.map(line) : ['- None.']),
      ...(openOnly
        ? []
        : ['FINISHED OR CANCELED (not open work):', ...(shownClosed.length ? shownClosed.map(line) : ['- None.'])]),
    ];
  } catch (error: any) {
    console.error('[retrieveLiveTasks] Error:', error.message || error);
    return [];
  }
}

/**
 * "last week" in an answer gets its dates the first time, unless the answer
 * already gives them: "last week (Monday, December 7 to Sunday, December 13, 2026)".
 */
export function withRangeDates(text: string, range: { label: string } | null): string {
  const m = range?.label.match(/^(.+?) \((.+) to (.+)\)$/);
  if (!m) return text;
  const [, words, from] = m;
  const fromDay = from.split(', ').pop() || from; // "December 7"
  if (text.includes(fromDay)) return text;
  const rx = new RegExp(`\\b${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  return text.replace(rx, (w) => `${w} (${range!.label.slice(words.length + 2, -1)})`);
}

/** "What is open / pending / left?": only open tasks answer it. */
export function asksOpenWork(question: string): boolean {
  return /\b(open|pending|outstanding|remaining|unfinished|in progress|backlog|not (?:yet )?(?:done|finished)|still to do|left to do|what(?:'s| is) left)\b/i.test(
    question
  );
}

/** The first sentence of a text ("I don't find …" answers are one sentence). */
export function firstSentence(text: string): string {
  const m = text.trim().match(/^[\s\S]*?[.!?](?=\s|$)/);
  return (m ? m[0] : text.split('\n')[0]).trim();
}

/** Letters to change to turn one word into the other (small words only). */
function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return prev[b.length];
}

/**
 * People's names exactly as the records spell them. The model sometimes
 * misspells half of a full name ("Meers Pillai" for Meera Pillai, retest 40).
 * When one half matches a person exactly and the other half is one or two
 * letters off, the record's spelling is used. Anything else is left alone.
 */
export function fixPersonNames(text: string, fullNames: string[]): string {
  let out = text;
  for (const full of fullNames) {
    const parts = full.trim().split(/\s+/);
    if (parts.length !== 2) continue;
    const [first, last] = parts;
    if (first.length < 3 || last.length < 3) continue;
    const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const fix = (re: RegExp, keep: 'first' | 'last') =>
      (out = out.replace(re, (whole, word: string) => {
        const target = keep === 'first' ? last : first;
        if (word === target) return whole;
        const d = editDistance(word.toLowerCase(), target.toLowerCase());
        if (d > (target.length >= 6 ? 2 : 1)) return whole;
        // Another real person with that spelling: not a typo.
        if (fullNames.some((n) => n === (keep === 'first' ? `${first} ${word}` : `${word} ${last}`))) return whole;
        return full.trim();
      }));
    fix(new RegExp(`\\b${esc(first)}\\s+(\\p{L}+)`, 'gu'), 'first');
    fix(new RegExp(`(\\p{L}+)\\s+${esc(last)}\\b`, 'gu'), 'last');
  }
  return out;
}

/**
 * The checks the code makes on every answer, so they never depend on the model:
 * plain dates, the dates of "last week", a "not found" answer is one sentence,
 * and a "what did <person> finish" answer gives every item of their work.
 */
export function finishAnswer(
  raw: string,
  range: { label: string } | null,
  foundNothing: boolean,
  work: PersonWork | null,
  askedPerson: { name: string } | null = null,
  teamNames: string[] = []
): string {
  const text = withRangeDates(plainDates(raw), range);
  // The person did no work in that time: one sentence says so; a list would
  // only repeat it.
  if (work && !work.items.length) {
    return keepAskedPerson(firstSentence(text), askedPerson, teamNames);
  }
  if (foundNothing) {
    return work && work.items.length
      ? ensurePersonWork(text, work, true)
      : keepAskedPerson(firstSentence(text), askedPerson, teamNames);
  }
  return ensurePersonWork(text, work, false);
}

function formatLiveTasksForPrompt(lines: string[] | null | undefined): string {
  return lines && lines.length
    ? lines.join('\n')
    : 'No open or recently finished tasks that this person can see.';
}

/**
 * Work for one team on one local calendar day: tasks finished that day, tasks
 * still open, and the day's EOD reports. (Replaces the retired daily_tasks table.)
 */
async function retrieveTasksFromDB(
  departmentName: string,
  date: string,
  workspaceId: string,
  depts: any[],
  timeZone: string = DEFAULT_TIMEZONE,
  access?: { ctx: WorkspaceAccessContext | null; userId: string | null }
) {
  if (!workspaceId) return [];
  // Read with the service key, so apply the database's rule here: a member
  // sees only their own and their projects' work in a team, a team lead all of it.
  if (!access?.ctx || !access.userId) return [];
  const { ctx, userId } = access;
  try {
    const dept: any = findDepartmentByName(departmentName, depts);
    if (!dept) return [];

    const [issuesRes, reportsRes] = await Promise.all([
      supabase
        .from('issues')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('department_id', dept.id)
        .order('updated_at', { ascending: false })
        .limit(300),
      supabase
        .from('eod_reports')
        .select('*, eod_report_projects(project_id)')
        .eq('workspace_id', workspaceId)
        .eq('department_id', dept.id)
        .eq('report_date', date),
    ]);
    if (issuesRes.error) throw issuesRes.error;
    if (reportsRes.error) throw reportsRes.error;

    const issues = (issuesRes.data || []).filter((i: any) => canSeeTask(ctx, userId, i));
    const reports = (reportsRes.data || []).filter((r: any) =>
      canSeeReport(ctx, userId, { ...r, projectIds: (r.eod_report_projects || []).map((x: any) => x.project_id) })
    );
    const personIds = Array.from(
      new Set([...issues.map((i: any) => i.assignee_id), ...reports.map((r: any) => r.user_id)].filter(Boolean))
    );
    const names: Record<string, string> = {};
    if (personIds.length) {
      Object.assign(names, await loadPersonNames(personIds));
    }
    const who = (id?: string | null) => (id ? names[id] || 'Someone' : 'No owner');

    const lines: string[] = [];
    for (const issue of issues) {
      // completed_at exists after migration 23; before that, updated_at is the best guess.
      const finishedAt = issue.completed_at || (issue.status === 'done' ? issue.updated_at : null);
      const finishedThatDay = finishedAt && isOnLocalDate(finishedAt, date, timeZone);
      const open = !['done', 'canceled'].includes(issue.status);
      if (!finishedThatDay && !open) continue;
      const due = issue.due_date ? ` (due ${issue.due_date})` : '';
      lines.push(
        `- Task ${issue.issue_key || ''} "${issue.title}": ${finishedThatDay ? `finished on ${date}` : STATUS_WORDS[issue.status] || issue.status}, priority ${issue.priority}${due}, owner ${who(issue.assignee_id)}`
      );
    }
    for (const r of reports) {
      lines.push(
        `- EOD report from ${who(r.user_id)} for ${r.report_date} (${String(r.mood).replace('_', ' ')}): did "${r.done_summary}"${r.next_summary ? `; next "${r.next_summary}"` : ''}${r.blockers ? `; blockers "${r.blockers}"` : ''}`
      );
    }
    return lines;
  } catch (error: any) {
    console.error('[retrieveTasksFromDB] Error:', error.message || error);
    return [];
  }
}

async function getRecentChatHistory(workspaceId: string, userId: string) {
  if (!workspaceId || !userId) return [];
  try {
    const { data, error } = await supabase
      .from('godseye_chats')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      // Enough for a follow-up question ("and who owns it?"). Older answers are
      // left out: they are not records and can carry an old mistake forward.
      .limit(6);

    if (error) throw error;

    return (data || []).reverse().map((msg: any) => ({
      role: msg.sender === 'GodsEye' || msg.sender === 'ai' ? 'assistant' : 'user',
      content: msg.message,
      timestamp: msg.created_at,
      documentIds: documentIdsOfSavedAnswer(msg.metadata),
    }));
  } catch (error: any) {
    console.error('[getRecentChatHistory] Error:', error.message || error);
    return [];
  }
}

/** The documents an earlier answer read: every one it was given (saved since
 *  2026-12-17) plus the document sources shown under it (older answers). */
function documentIdsOfSavedAnswer(metadata: any): string[] {
  const ids = new Set<string>();
  if (Array.isArray(metadata?.documentIds)) {
    metadata.documentIds.forEach((id: unknown) => typeof id === 'string' && id && ids.add(id));
  }
  if (Array.isArray(metadata?.sources)) {
    metadata.sources.forEach((src: any) => {
      const id = src?.target?.kind === 'document' ? src.target.documentId : null;
      if (typeof id === 'string' && id) ids.add(id);
    });
  }
  return [...ids];
}

const WITHHELD_ANSWER =
  '(This earlier answer used a document you can no longer see, or one GodsEye no longer reads. It was left out.)';

/**
 * Earlier answers are sent back to the model for follow-up questions. An
 * answer that quoted a document must not outlive the person's access to it:
 * if the document was removed from GodsEye, or its access changed so this
 * person can't see it, the answer is replaced by a note. The check uses the
 * live ai_documents rows, the same rule as document search.
 */
async function withholdAnswersFromLostDocuments(
  history: any[],
  workspaceId: string,
  userId: string,
  accessCtx: WorkspaceAccessContext
) {
  const allIds = [
    ...new Set(
      history.flatMap((msg: any) => (msg.role === 'assistant' ? msg.documentIds || [] : []))
    ),
  ];
  if (!allIds.length) return history;

  const { data, error } = await supabase
    .from('ai_documents')
    .select('id, workspace_id, owner_id, visibility, department_id, project_id, indexing_status')
    .in('id', allIds);
  // If the check can't run, leave out every answer that used a document.
  const rows = error ? [] : data || [];
  const visible = new Set(
    rows
      .filter(
        (doc: any) =>
          doc.indexing_status === 'indexed' &&
          canUserAccessDocument(doc, workspaceId, userId, accessCtx)
      )
      .map((doc: any) => doc.id)
  );

  // A left-out answer also loses its document list: its text never reaches
  // the AI, so a new answer must not inherit those documents (see documentIds
  // in runGodsEyeAgent). Before, they were passed on, and one deleted document
  // made every later answer look like it used that document.
  return history.map((msg: any) =>
    msg.role === 'assistant' && (msg.documentIds || []).some((id: string) => !visible.has(id))
      ? { ...msg, content: WITHHELD_ANSWER, documentIds: [] }
      : msg
  );
}

// --- Questions that only point back at the conversation ----------------------
// "Say your last answer again" or "who owns it?" names no topic, so searching
// with its own words finds unrelated documents, and those were shown as the
// answer's sources. Such a question searches with the earlier question's topic
// instead, so its sources come from the same place as the answer it repeats.
// Access is checked again by the search itself: nothing the person has lost
// access to comes back.

const REPEAT_WORDS =
  /\b(again|repeat|rephrase|reword|restate|last answer|previous answer|your answer|same answer|what you (just )?said|you (just )?said|say (that|it|this)|shorter|simpler|in short|in simple words|explain (that|it|this)|more detail)\b/i;
const POINTING_WORDS = /\b(it|that|this|they|them|those|these|he|she|him|her|its|their|his)\b/i;
const NOT_A_TOPIC = new Set([
  'the', 'and', 'for', 'are', 'was', 'were', 'has', 'have', 'had', 'did', 'does', 'can', 'could', 'will',
  'would', 'should', 'how', 'what', 'when', 'where', 'which', 'who', 'whom', 'why', 'with', 'from', 'about',
  'this', 'that', 'these', 'those', 'they', 'them', 'their', 'your', 'you', 'please', 'again', 'repeat',
  'say', 'said', 'just', 'last', 'answer', 'previous', 'same', 'tell', 'explain', 'more', 'detail', 'details',
  'shorter', 'simpler', 'short', 'simple', 'words', 'rephrase', 'reword', 'restate', 'its', 'his', 'her',
  'him', 'she', 'owns', 'own', 'owner', 'then', 'also', 'now', 'there', 'here', 'one', 'ones',
]);
const topicWords = (q: string) =>
  q.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !NOT_A_TOPIC.has(w));
const sameQuestion = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** What to search the documents and records with for this question. */
export function searchQueryFor(question: string, history: { role: string; content: string }[]): string {
  const q = String(question || '').trim();
  const isRepeat = REPEAT_WORDS.test(q) && topicWords(q).length <= 1;
  const isPointer = !isRepeat && q.split(/\s+/).length <= 7 && POINTING_WORDS.test(q) && topicWords(q).length <= 2;
  if (!isRepeat && !isPointer) return q;

  // The latest earlier question with a topic of its own. The question being
  // answered may already be saved in the history; it is skipped.
  const earlier = [...(history || [])]
    .reverse()
    .filter((m) => m.role === 'user' && m.content && !sameQuestion(m.content, q))
    .map((m) => String(m.content).trim())
    .find((c) => !(REPEAT_WORDS.test(c) && topicWords(c).length <= 1));
  if (!earlier) return q;
  return isRepeat ? earlier : `${earlier} ${q}`;
}

function parseDate(query: string) {
  try {
    const isoMatch = query.match(/\d{4}-\d{2}-\d{2}/);
    if (isoMatch) return isoMatch[0];
    return new Date().toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

function formatDate(isoDate: string) {
  try {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

function isDepartmentQuery(query: string) {
  const dataQueries = [
    'status', 'update', 'report', 'summary', 'activities',
    "what's happening", 'what is happening', 'progress', 'news',
    'today', 'yesterday', 'department', 'team', 'activity',
    'going on', 'briefing',
  ];
  const historyQueries = [
    'remember', 'what did i', 'previous', 'last time', 'earlier',
    'before', 'first question', 'earlier question', 'previous question',
    'what was i', 'what have we', 'our conversation', 'our discussion',
    'who mentioned', 'when was', 'show me the exact', 'around ',
  ];
  const lowerQuery = query.toLowerCase();
  if (historyQueries.some((term) => lowerQuery.includes(term))) {
    return false;
  }
  return dataQueries.some((term) => lowerQuery.includes(term));
}

function formatRetrievedDocsForPrompt(chunks: RetrievedDocumentChunk[]): string {
  if (!chunks || chunks.length === 0) {
    return 'No matching indexed company documents were retrieved for this query.';
  }
  return chunks
    .map((c, idx) => {
      const structuredJson = c.structuredContent
        ? JSON.stringify(c.structuredContent)
        : '';
      return `[Document Chunk ${idx + 1}]
Source: ${c.documentName} | Page ${c.pageNumber} | Element: ${c.elementType} | Similarity: ${c.score.toFixed(3)}
Extracted Text:
${c.contentText}
${structuredJson ? `Structured Data (JSON):\n${structuredJson}` : ''}`;
    })
    .join('\n\n---\n\n');
}

function formatMemoryForPrompt(memory: HybridMemoryResult | null): string {
  if (!memory || !memory.items.length) {
    return 'No matching historical or recent conversation records found in this workspace.';
  }
  const rangeNote = memory.resolvedRange
    ? `Resolved Date/Time Filter (${memory.timeZone}): "${memory.resolvedRange.label}" (${memory.resolvedRange.startIso} to ${memory.resolvedRange.endIso})`
    : `User Timezone: ${memory.timeZone}`;

  const lines = memory.items.map((item, idx) => {
    const srcTag =
      item.retrievalSource === 'supabase_sql'
        ? 'EXACT_SQL_RECORD'
        : `SEMANTIC_MEMORY (score: ${item.score?.toFixed(3) ?? 'n/a'})`;
    return `[Memory ${idx + 1}] [${srcTag}]
Time (${memory.timeZone}): ${item.createdAtLocal} (UTC: ${item.createdAtUtc})
Author: ${item.authorName} | Channel/Source: ${item.channelLabel}
Content:
${datesForDayWords(item.content, item.createdAtUtc, memory.timeZone)}`;
  });

  return `${rangeNote}\n\n${lines.join('\n\n---\n\n')}`;
}

const agentState = {
  ceo_query: { value: null },
  workspace_id: { value: null },
  user_id: { value: null },
  chat_history: { value: null },
  /** The demo's conversation for this visit, sent by the browser; null reads the saved history. */
  visit_history: { value: null },
  /** What the documents and records are searched with (see searchQueryFor). */
  search_query: { value: null },
  retrieved_docs: { value: null },
  retrieved_memory: { value: null },
  is_data_query: { value: null },
  parsed_departments: { value: null },
  parsed_date: { value: null },
  chat_logs: { value: null },
  task_data: { value: null },
  llm_summary: { value: null },
  final_response: { value: null },
  error_message: { value: null },
  history_available: { value: null },
  access_ctx: { value: null },
  accessible_depts: { value: null },
  live_tasks: { value: null },
  person_work: { value: null },
  /** The person the question names, and the team names (the subject check). */
  asked_person: { value: null },
  team_names: { value: null },
  missing_named_document: { value: null },
};

async function get_chat_history_node(state: any) {
  try {
    const history = Array.isArray(state.visit_history)
      ? state.visit_history.map((m: any) => ({ ...m, documentIds: [] }))
      : await getRecentChatHistory(state.workspace_id, state.user_id);
    return {
      chat_history: history,
      history_available: history && history.length > 0,
      search_query: searchQueryFor(state.ceo_query, history),
      error_message: null,
    };
  } catch (error: any) {
    return { chat_history: [], history_available: false, search_query: state.ceo_query, error_message: error.message };
  }
}

async function retrieve_context_node(state: any) {
  if (!state.workspace_id || !state.user_id) {
    return { retrieved_docs: [], retrieved_memory: null };
  }

  // One access check and one embedding of the question, shared by both
  // searches (each used to make its own; the results are identical).
  const accessCtx = await getUserWorkspaceAccessContext(state.workspace_id, state.user_id);
  // A question that only points back ("say that again") searches with the
  // earlier question's topic; its own words find unrelated things.
  const searchQuery = state.search_query || state.ceo_query;
  const queryVector = generateEmbedding(searchQuery, 'RETRIEVAL_QUERY');
  queryVector.catch(() => {}); // each search handles a failed embedding itself

  const tzPromise = getUserTimezone(state.user_id).catch(() => DEFAULT_TIMEZONE);
  const tasksPromise = tzPromise.then((tz) =>
    retrieveLiveTasks(
      state.workspace_id,
      state.user_id,
      accessCtx,
      tz,
      resolveRelativeDateRange(searchQuery, tz),
      asksOpenWork(searchQuery)
    )
  );
  const peoplePromise = loadWorkspacePeople(state.workspace_id).catch(() => ({
    people: [] as { id: string; name: string; first: string }[],
    teamNames: [] as string[],
    teamById: {} as Record<string, string>,
  }));
  // "What did <person> finish?": every finished task and report line, checked after the answer.
  const workPromise: Promise<PersonWork | null> = Promise.all([tzPromise, peoplePromise])
    .then(([tz, { people, teamById }]) =>
      loadPersonWork({
        question: searchQuery,
        workspaceId: state.workspace_id,
        userId: state.user_id,
        accessCtx,
        timeZone: tz,
        range: resolveRelativeDateRange(searchQuery, tz),
        people,
        teamById,
      })
    )
    .catch((err) => {
      console.warn('[GodsEye person work] skipped:', err?.message || err);
      return null;
    });

  const [docs, memory, liveTasks, checkedHistory, personWork, { people, teamNames }] = await Promise.all([
    retrieveDocuments({
      question: searchQuery,
      workspaceId: state.workspace_id,
      userId: state.user_id,
      topK: 5,
      accessCtx,
      queryVector,
    }).catch((err) => {
      console.warn('[GodsEye retrieveDocuments] skipped:', err?.message || err);
      return [] as RetrievedDocumentChunk[];
    }),
    retrieveHybridConversationMemory({
      question: searchQuery,
      workspaceId: state.workspace_id,
      userId: state.user_id,
      topK: 6,
      accessCtx,
      queryVector,
    }).catch((err) => {
      console.warn('[GodsEye retrieveHybridConversationMemory] skipped:', err?.message || err);
      return null;
    }),
    tasksPromise,
    withholdAnswersFromLostDocuments(
      state.chat_history || [],
      state.workspace_id,
      state.user_id,
      accessCtx
    ).catch((err) => {
      // Never fall back to the unchecked history: send none instead.
      console.warn('[GodsEye history check] failed:', err?.message || err);
      return [];
    }),
    workPromise,
    peoplePromise,
  ]);

  // A document named in quotes that search did not return: this person can't
  // see it, or it isn't in GodsEye. Search always includes a named document
  // that the person can see (retrieveDocuments), so this is a reliable "no".
  const foundNames = new Set(
    (docs || []).map((d: RetrievedDocumentChunk) => normalizeDocumentName(d.documentName))
  );
  // Lenient on purpose: “Sales” for "TEST Scope Sales" counts as found, so a
  // short name never gets a wrong "not found".
  const isFound = (name: string) => {
    const asked = normalizeDocumentName(name);
    return [...foundNames].some((found) => found.includes(asked) || asked.includes(found));
  };
  const missingNamedDocument =
    quotedDocumentNames(state.ceo_query).find((name) => !isFound(name)) || null;

  return {
    retrieved_docs: docs,
    retrieved_memory: memory,
    access_ctx: accessCtx,
    live_tasks: liveTasks,
    person_work: personWork,
    asked_person: personWork ? { name: personWork.person } : personNamedIn(searchQuery, people),
    team_names: teamNames,
    chat_history: checkedHistory,
    missing_named_document: missingNamedDocument,
  };
}

async function determine_query_type_node(state: any) {
  return {
    is_data_query: !state.missing_named_document && isDepartmentQuery(state.ceo_query),
    error_message: null,
  };
}

async function conversational_response_node(state: any) {
  // A fixed answer, without the AI: asked to "say only that", the AI still
  // added details from other documents (eighth retest, Z6.2). The same words
  // are used for a document that doesn't exist and for one this person can't
  // see, so the answer doesn't tell whether a hidden document exists.
  if (state.missing_named_document) {
    return {
      final_response: `I don't find the document “${state.missing_named_document}” among the documents you can see in GodsEye.`,
      retrieved_docs: [],
      retrieved_memory: null,
      error_message: null,
    };
  }
  try {
    const query = state.ceo_query;
    const history = state.chat_history || [];
    const retrievedDocs: RetrievedDocumentChunk[] = state.retrieved_docs || [];
    const retrievedMemory: HybridMemoryResult | null = state.retrieved_memory || null;

    const formattedHistory =
      history.length > 0
        ? history
            .map(
              (msg: any, index: number) =>
                `[Message ${index + 1}] ${msg.role === 'user' ? 'CEO' : 'GodsEye'}: ${msg.content}`
            )
            .join('\n\n')
        : 'No previous conversation history available.';

    const docsContext = formatRetrievedDocsForPrompt(retrievedDocs);
    const memoryContext = formatMemoryForPrompt(retrievedMemory);

    const prompt = `${CONVERSATIONAL_PROMPT}

CURRENT TIME (UTC): ${new Date().toISOString()}
USER TIMEZONE: ${retrievedMemory?.timeZone || DEFAULT_TIMEZONE}

CALENDAR (user timezone):
${calendarForPrompt(retrievedMemory?.timeZone || DEFAULT_TIMEZONE)}

CONVERSATION HISTORY (earlier answers are not records; see rule 5):
${formattedHistory}

LIVE TASKS (current, from the task list):
${formatLiveTasksForPrompt(state.live_tasks)}${formatPersonWorkForPrompt(state.person_work)}

COMPANY CONVERSATION MEMORY (Hybrid Supabase SQL + Zilliz Semantic):
${memoryContext}

RETRIEVED COMPANY DOCUMENTS (from Zilliz + Supabase):
${docsContext}

CURRENT QUERY:
CEO: ${query}`;

    const modelName = getGeminiChatModel();
    const resp = await chatModel(0.25).invoke([new HumanMessage(prompt)]);

    if (state.workspace_id) {
      await logAiUsage({
        workspaceId: state.workspace_id,
        userId: state.user_id,
        operationType: 'chat_answer',
        modelName,
        inputTokens: Math.ceil(prompt.length / 4),
      });
    }

    const response = (resp.content as any).toString().trim();
    return { final_response: response, error_message: null };
  } catch (error: any) {
    // A failure is reported as an error, never as an answer: answers are saved
    // to the chat history and read back as context for later questions.
    throw new GodsEyeAnswerError(error?.message || 'Answer failed');
  }
}

async function parse_query_node(state: any) {
  try {
    const query = state.ceo_query;
    const depts = await getAccessibleDepartments(state.workspace_id, state.user_id, state.access_ctx);
    const deptNames = depts.map((d: any) => d.name);
    if (!deptNames.length) {
      return { parsed_departments: [], parsed_date: parseDate(query), accessible_depts: depts, error_message: null };
    }
    // The teams named in the question, else every team this person can see.
    // (This used to be a separate AI call; a plain name match is faster, free,
    // and can't pick a team that wasn't asked about.)
    const lowerQuery = String(query || '').toLowerCase();
    const wordsOf = (n: string) => String(n || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    // A word that appears in more than one team name ("test" in "TEST Sales"
    // and "TEST Engineering") doesn't point to one team, so it doesn't count.
    const wordUse: Record<string, number> = {};
    deptNames.forEach((n: string) => new Set(wordsOf(n)).forEach((w) => (wordUse[w] = (wordUse[w] || 0) + 1)));
    const queryWords = new Set(wordsOf(lowerQuery));
    const fullMatches = deptNames.filter((n: string) => {
      const name = String(n || '').toLowerCase().trim();
      return Boolean(name) && lowerQuery.includes(name);
    });
    const named = fullMatches.length
      ? fullMatches
      : deptNames.filter((n: string) => wordsOf(n).some((w) => wordUse[w] === 1 && queryWords.has(w)));
    const date = parseDate(query);
    const chosen = named.length ? named : deptNames;
    return { parsed_departments: chosen, parsed_date: date, accessible_depts: depts, error_message: null };
  } catch (error: any) {
    return { parsed_departments: null, parsed_date: null, error_message: error.message };
  }
}

async function retrieve_data_node(state: any) {
  try {
    const { parsed_departments, workspace_id, retrieved_memory, ceo_query } = state;
    if (!parsed_departments) throw new Error('No departments parsed');
    const tz = retrieved_memory?.timeZone || DEFAULT_TIMEZONE;
    const depts = state.accessible_depts || [];
    // Everything uses the person's own calendar day: chat date keys, tasks and
    // EOD reports are all stored by local day. (startIso is that day's midnight
    // expressed in UTC, so its UTC date can be the day before; and "today" in
    // UTC is still yesterday in India before 05:30.)
    const explicitDate = ceo_query.match(/\d{4}-\d{2}-\d{2}/)?.[0];
    const localTarget = retrieved_memory?.resolvedRange
      ? dateInTimeZone(new Date(retrieved_memory.resolvedRange.startIso), tz)
      : explicitDate || dateInTimeZone(new Date(), tz);
    const chatLogs: Record<string, any> = {};
    const taskData: Record<string, any> = {};
    await Promise.all(
      parsed_departments.map(async (dept: string) => {
        const [chats, tasks] = await Promise.all([
          retrieveChatsFromDB(dept, localTarget, workspace_id, tz, depts),
          retrieveTasksFromDB(dept, localTarget, workspace_id, depts, tz, { ctx: state.access_ctx, userId: state.user_id }),
        ]);
        chatLogs[dept] = chats;
        taskData[dept] = tasks;
      })
    );
    return { chat_logs: chatLogs, task_data: taskData, parsed_date: localTarget, error_message: null };
  } catch (error: any) {
    return { chat_logs: null, task_data: null, error_message: error.message };
  }
}

/**
 * Collects each team's records for the day as plain lines: chat messages,
 * tasks and end-of-day reports. There is no AI step here. An AI summary per
 * team used to sit between the records and the answer; it saw the question
 * but not the accuracy rules, and wrote claims that no record supports (for
 * example a TV ad "put on hold" for a deck task). The answer now reads the
 * records themselves.
 */
const MAX_CHAT_LINES_PER_TEAM = 60;

async function summarize_data_node(state: any) {
  try {
    const { chat_logs, task_data } = state;
    const records: Record<string, string> = {};
    for (const dept of Object.keys(chat_logs || {})) {
      const logs: string[] = chat_logs[dept] || [];
      const tasks: string[] = task_data?.[dept] || [];
      if (!logs.length && !tasks.length) {
        records[dept] = 'No messages, tasks or end-of-day reports for this day.';
        continue;
      }
      // The newest messages, if the day was long.
      const shown = logs.slice(-MAX_CHAT_LINES_PER_TEAM);
      const skipped = logs.length - shown.length;
      records[dept] = [
        'Messages:',
        shown.length ? shown.join('\n') : 'No messages this day.',
        skipped > 0 ? `(${skipped} earlier messages this day are not shown.)` : '',
        'Tasks and end-of-day reports:',
        tasks.length ? tasks.join('\n') : 'No tasks or end-of-day reports for this day.',
      ]
        .filter(Boolean)
        .join('\n');
    }
    return { llm_summary: records, error_message: null };
  } catch (error: any) {
    return { llm_summary: null, error_message: error.message };
  }
}

async function format_response_node(state: any) {
  try {
    const { llm_summary, parsed_date, ceo_query, retrieved_docs, retrieved_memory } = state;
    const formattedDate = formatDate(parsed_date);
    const docsContext = formatRetrievedDocsForPrompt(retrieved_docs || []);
    const memoryContext = formatMemoryForPrompt(retrieved_memory || null);

    const prompt = `${CONVERSATIONAL_PROMPT}

CURRENT TIME (UTC): ${new Date().toISOString()}
USER TIMEZONE: ${retrieved_memory?.timeZone || DEFAULT_TIMEZONE}

CALENDAR (user timezone):
${calendarForPrompt(retrieved_memory?.timeZone || DEFAULT_TIMEZONE)}

CEO: ${ceo_query}

LIVE TASKS (current, from the task list):
${formatLiveTasksForPrompt(state.live_tasks)}${formatPersonWorkForPrompt(state.person_work)}

TEAM RECORDS FOR ${formattedDate} (the records themselves; nothing here is a summary):
${Object.entries(llm_summary || {}).map(([dept, text]) => `## ${dept}\n${text}`).join('\n\n') || 'No team records found.'}

COMPANY CONVERSATION MEMORY (Hybrid Supabase SQL + Zilliz Semantic):
${memoryContext}

RETRIEVED COMPANY DOCUMENTS (from Zilliz + Supabase):
${docsContext}`;

    const modelName = getGeminiChatModel();
    const resp = await chatModel(0.3).invoke([new HumanMessage(prompt)]);

    if (state.workspace_id) {
      await logAiUsage({
        workspaceId: state.workspace_id,
        userId: state.user_id,
        operationType: 'chat_answer',
        modelName,
        inputTokens: Math.ceil(prompt.length / 4),
      });
    }

    const response = (resp.content as any).toString().trim();
    return { final_response: response };
  } catch (error: any) {
    throw new GodsEyeAnswerError(error?.message || 'Answer failed');
  }
}

async function handle_error_node(state: any): Promise<never> {
  throw new GodsEyeAnswerError(state.error_message || 'Unknown error');
}

/** Raised when GodsEye couldn't produce an answer; the API turns it into an error response. */
export class GodsEyeAnswerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GodsEyeAnswerError';
  }
}

let compiledGraph: any = null;

function getGraph() {
  if (compiledGraph) return compiledGraph;
  const workflow: any = new StateGraph({ channels: agentState } as any);
  workflow.addNode('get_chat_history', get_chat_history_node);
  workflow.addNode('retrieve_context', retrieve_context_node);
  workflow.addNode('determine_query_type', determine_query_type_node);
  workflow.addNode('conversational_response', conversational_response_node);
  workflow.addNode('parse_query', parse_query_node);
  workflow.addNode('retrieve_data', retrieve_data_node);
  workflow.addNode('summarize_data', summarize_data_node);
  workflow.addNode('format_response', format_response_node);
  workflow.addNode('handle_error', handle_error_node);

  workflow.addEdge(START, 'get_chat_history');
  workflow.addEdge('get_chat_history', 'retrieve_context');
  workflow.addEdge('retrieve_context', 'determine_query_type');
  workflow.addConditionalEdges(
    'determine_query_type',
    (s: any) => (s.is_data_query ? 'data_path' : 'conversation_path'),
    { data_path: 'parse_query', conversation_path: 'conversational_response' }
  );
  workflow.addConditionalEdges(
    'parse_query',
    (s: any) => (s.error_message ? 'error' : 'continue'),
    { continue: 'retrieve_data', error: 'handle_error' }
  );
  workflow.addConditionalEdges(
    'retrieve_data',
    (s: any) => (s.error_message ? 'error' : 'continue'),
    { continue: 'summarize_data', error: 'handle_error' }
  );
  workflow.addConditionalEdges(
    'summarize_data',
    (s: any) => (s.error_message ? 'error' : 'continue'),
    { continue: 'format_response', error: 'handle_error' }
  );
  workflow.addEdge('format_response', END);
  workflow.addEdge('conversational_response', END);
  workflow.addEdge('handle_error', END);

  compiledGraph = workflow.compile();
  return compiledGraph;
}

export async function runGodsEyeAgent(
  query: string,
  context: {
    workspaceId: string;
    userId: string;
    /** The demo's conversation for this visit (nothing is saved there); otherwise the saved history is read. */
    visitHistory?: { role: 'user' | 'assistant'; content: string }[];
  }
) {
  const graph = getGraph();
  const finalState = await graph.invoke({
    ceo_query: query,
    workspace_id: context.workspaceId,
    user_id: context.userId,
    visit_history: context.visitHistory ?? null,
  });
  // Sources are matched against what was searched (the earlier question's topic
  // for "say that again"), so they describe the answer actually given.
  const queryLower = String(finalState.search_query || query).toLowerCase();
  const isBroadQuery =
    Boolean(finalState.retrieved_memory?.resolvedRange) ||
    /\b(overview|status|summary|summarize|blockers?|progress|happening|all teams|today|yesterday|recent|last|week|monday|updates?)\b/i.test(
      queryLower
    );

  const STOPWORDS = new Set([
    'the', 'and', 'for', 'are', 'was', 'were', 'has', 'have', 'had', 'did', 'does',
    'can', 'could', 'will', 'would', 'should', 'may', 'might', 'must', 'how', 'what',
    'when', 'where', 'which', 'who', 'whom', 'why', 'with', 'from', 'into', 'onto',
    'about', 'this', 'that', 'these', 'those', 'they', 'them', 'their', 'our', 'your',
    'been', 'being', 'there', 'here', 'not', 'but', 'all', 'any', 'some', 'more',
    'team', 'things', 'moving', 'implemented', 'implement', 'explain', 'tell', 'show',
  ]);

  const queryTerms = queryLower
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

  const countTermHits = (text: string): number => {
    const hay = text.toLowerCase();
    let hits = 0;
    for (const term of queryTerms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(hay)) {
        hits++;
      }
    }
    return hits;
  };

  const memoryItems = (finalState.retrieved_memory?.items || [])
    .filter((m: any) => m.sourceType !== 'godseye_chat')
    .map((m: any) => {
      const termHits = countTermHits(`${m.channelLabel || ''} ${m.content || ''}`);
      const semanticScore = m.retrievalSource === 'zilliz_semantic' ? Number(m.score || 0) : 0;
      return {
        item: m,
        termHits,
        semanticScore,
        relevance: termHits * 2 + semanticScore,
      };
    })
    .filter((entry: any) => {
      if (isBroadQuery) return true;
      return entry.termHits > 0 || entry.semanticScore >= 0.68;
    })
    .sort((a: any, b: any) => {
      if (b.relevance !== a.relevance) return b.relevance - a.relevance;
      const aTime = new Date(a.item.createdAtUtc || 0).getTime();
      const bTime = new Date(b.item.createdAtUtc || 0).getTime();
      return bTime - aTime;
    });

  const formatShortLocalTime = (rawLocal: string, utcFallback?: string): string => {
    if (utcFallback) {
      try {
        const d = new Date(utcFallback);
        if (!isNaN(d.getTime())) {
          return d.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          });
        }
      } catch {
        // fallback below
      }
    }
    return String(rawLocal || '')
      .replace(/\s*GMT[+-]\d{1,2}:\d{2}/g, '')
      .split('–')[0]
      .trim();
  };

  const cleanMemorySnippet = (raw: string): { snippet: string; extractedChannel?: string; extractedAuthor?: string } => {
    const text = String(raw || '').trim();
    const channelMatch = text.match(/\[Channel:\s*([^\]]+)\]/);
    const authorMatch = text.match(/\[Author:\s*([^\]]+)\]/);
    const cleaned = text
      .replace(/\[\d{4}-\d{2}-\d{2}T[^\]]+\]\s*/g, '')
      .replace(/\[Author:\s*([^\]]+)\]\s*/g, '')
      .replace(/\[Channel:\s*[^\]]+\]\s*/g, '')
      .replace(/Report Date:\s*[^|]+\|\s*Mood:\s*[^|]+\|\s*/gi, '')
      .replace(/\s*\|\s*/g, ' · ')
      .trim();
    return {
      snippet: cleaned.slice(0, 220),
      extractedChannel: channelMatch?.[1]?.trim(),
      extractedAuthor: authorMatch?.[1]?.trim(),
    };
  };

  const toMemorySource = ({ item: m, relevance }: any) => {
    const { snippet, extractedChannel, extractedAuthor } = cleanMemorySnippet(m.content);
    const rawTitle = String(m.channelLabel || '');
    const isInternalKey = /^(dept|proj|issue|eod|godseye|workspace):/i.test(rawTitle);
    const title = isInternalKey && extractedChannel ? extractedChannel : rawTitle;
    const authorName =
      m.authorName === 'Historical Conversation' && extractedAuthor
        ? extractedAuthor
        : m.authorName;

    return {
      id: m.id,
      kind: m.sourceType as 'chat_message' | 'issue_comment' | 'eod_report',
      title,
      authorName,
      timestampLocal: formatShortLocalTime(m.createdAtLocal, m.createdAtUtc),
      snippet,
      target: m.target || null,
      _relevance: relevance,
      _at: m.createdAtUtc || null,
    };
  };
  const memorySources = memoryItems.slice(0, 6).map(toMemorySource);

  // A task the answer names (CEO-130) is one of its sources, however few of the
  // question's words its records share: one card for each, so every point can be checked.
  const namedKeys = Array.from(
    new Set((String(finalState.final_response || '').match(/\b[A-Z]{2,6}-\d+\b/g) || []).map((k) => k.toUpperCase()))
  );
  const namedSources = namedKeys
    .map((key) => {
      const hasKey = new RegExp(`\\b${key}\\b`, 'i');
      const found = (finalState.retrieved_memory?.items || [])
        .filter((m: any) => m.sourceType !== 'godseye_chat' && hasKey.test(String(m.channelLabel || '')))
        // The newest record of that task says where it stands now.
        .sort((a: any, b: any) => new Date(b.createdAtUtc || 0).getTime() - new Date(a.createdAtUtc || 0).getTime())[0];
      return found ? toMemorySource({ item: found, relevance: 0 }) : null;
    })
    .filter(Boolean) as any[];

  const cleanDocSnippet = (raw: string): string => {
    return String(raw || '')
      .replace(/^Document:\s*[^|]+\|\s*Section\s*\d+\s*/i, '')
      .replace(/&?nbsp;/gi, ' ')
      .replace(/\\([#*_`~>])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220);
  };

  const docSources = (finalState.retrieved_docs || [])
    .map((d: RetrievedDocumentChunk) => {
      const termHits = countTermHits(`${d.documentName} ${d.contentText}`);
      return {
        doc: d,
        termHits,
        nameHit: countTermHits(String(d.documentName || '').replace(/[^a-z0-9]+/gi, ' ')) > 0,
        relevance: termHits * 2 + Number(d.score || 0),
      };
    })
    .filter((entry: any) => {
      if (isBroadQuery) return entry.doc.score >= 0.45 || entry.termHits > 0;
      return entry.doc.score >= 0.48 || entry.termHits > 0;
    })
    .slice(0, 4)
    .map(({ doc: d, relevance, nameHit }: any) => ({
      id: `${d.documentId}-p${d.pageNumber}`,
      kind: 'document' as const,
      title: d.documentName,
      authorName: null,
      timestampLocal: `Page ${d.pageNumber}`,
      pageNumber: d.pageNumber,
      score: d.score,
      snippet: cleanDocSnippet(d.contentText),
      target: {
        kind: 'document' as const,
        documentId: d.documentId,
      },
      _relevance: relevance,
      _nameHit: nameHit,
    }));

  // A narrow question has one answer: leave out sources far weaker than the
  // best one (a doc that only shares a common word such as "start").
  // A question about a time ("yesterday") is answered from records of that
  // time: other records, and docs it doesn't name, are not its sources.
  const range = finalState.retrieved_memory?.resolvedRange || null;
  const inRange = (src: any) => {
    if (!range) return true;
    if (src.kind === 'document') return Boolean(src._nameHit);
    const at = src._at ? new Date(src._at).getTime() : NaN;
    return !Number.isNaN(at) && at >= new Date(range.startIso).getTime() && at <= new Date(range.endIso).getTime();
  };
  const ranked = [...docSources, ...memorySources]
    .filter(inRange)
    .sort((a: any, b: any) => (b._relevance || 0) - (a._relevance || 0));
  const best = ranked[0]?._relevance || 0;
  // "I don't find …": nothing backs that answer, so it shows no sources.
  const foundNothing = /^\s*I\s+(?:don['’]t|do not|can['’]t|cannot|couldn['’]t|could not)\s+find\b/i.test(String(finalState.final_response || ''));
  // "What did <person> do?": the sources are that person's own records, one
  // card for each report or comment on the list, so every point can be checked.
  const work: PersonWork | null = finalState.person_work || null;
  const workTz = finalState.retrieved_memory?.timeZone || DEFAULT_TIMEZONE;
  const workSources = work
    ? Array.from(
        new Map(
          work.items
            .filter((i) => i.source)
            .map((i) => [i.source!.id, i.source!] as const)
        ).values()
      ).map((src) => ({
        id: src.id,
        kind: src.kind,
        title: src.title,
        authorName: work.person,
        timestampLocal: formatShortLocalTime(formatTimestampInTimezone(src.at, workTz), src.at),
        snippet: src.snippet,
        target: src.target,
      }))
    : [];
  const combinedSources = workSources.length
    ? workSources
    : foundNothing
    ? []
    : Array.from(
        new Map(
          [...namedSources, ...ranked.filter((src: any) => isBroadQuery || (src._relevance || 0) >= best * 0.6)].map(
            (src: any) => [src.id, src] as const
          )
        ).values()
      )
        .slice(0, Math.max(6, namedSources.length))
        .map(({ _relevance, _at, _nameHit, ...rest }: any) => rest);

  // People's names as the records spell them.
  const { data: memberRows } = await supabase
    .from('workspace_members')
    .select('profiles(first_name, last_name)')
    .eq('workspace_id', context.workspaceId);
  const fullNames = (memberRows || [])
    .map((r: any) => [r.profiles?.first_name, r.profiles?.last_name].filter(Boolean).join(' ').trim())
    .filter(Boolean);

  return {
    response: fixPersonNames(
      finishAnswer(
        String(finalState.final_response || ''),
        range,
        foundNothing,
        finalState.person_work || null,
        finalState.asked_person || null,
        finalState.team_names || []
      ),
      fullNames
    ),
    sources: combinedSources,
    // Every document the answer was given, shown as a source or not, plus
    // the documents behind the earlier answers it was given (a follow-up can
    // repeat them). Saved with the answer, so the answer is left out of later
    // history if this person loses access to one of them.
    documentIds: [
      ...new Set([
        ...(finalState.retrieved_docs || []).map((d: RetrievedDocumentChunk) => d.documentId),
        ...(finalState.chat_history || []).flatMap((msg: any) =>
          msg.role === 'assistant' ? msg.documentIds || [] : []
        ),
      ]),
    ],
    memoryCount: finalState.retrieved_memory?.items?.length || 0,
  };
}

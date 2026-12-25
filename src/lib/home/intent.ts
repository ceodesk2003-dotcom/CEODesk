/**
 * Home search: which WIDGETS to show for what someone typed.
 *
 * Nothing here produces words for the screen. A search becomes a short list
 * (at most 3) of the app's own widgets, each with its settings:
 *   lists:   tasks · reports · people · projects · teams · search results
 *   buttons: new task · new team · new project · write report · invite ·
 *            open a page · ask GodsEye
 *
 * Two layers read the words:
 *   1. classifyHome (here): simple rules, instant and free.
 *   2. /api/home/intent: Gemini Decision 2 picks widgets and settings from
 *      fixed choices (it cannot write text). Its answer replaces the rules'.
 *
 * The filters (filterTasks, filterReports, …) run in the browser on what the
 * person can already see, so neither layer can show anything beyond their access.
 */
import { parseSearch, type SearchKind } from '../search/filters';
import { normalize } from '../search/match';
import { dateInTimeZone } from '../dates';
import { matchSection, sectionById, type SectionId } from '../sections/catalog';
import type { HomeRole } from './selectors';

// --- Vocabulary ------------------------------------------------------------------

export const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'blocked', 'in_review', 'done', 'canceled'] as const;
export const OPEN_STATUSES: string[] = ['backlog', 'todo', 'in_progress', 'blocked', 'in_review'];
// To-dos are personal and not tasks: they live on the To-do page.
export const TASK_TYPES = ['feature', 'bug'] as const;
export const PRIORITIES = ['urgent', 'high', 'medium', 'low'] as const;
export const MOODS = ['on_track', 'at_risk', 'blocked'] as const;
export const ROLES = ['admin', 'lead', 'member'] as const;
export const HOME_ACTIONS = ['create_task', 'create_todo', 'create_team', 'create_project', 'write_report', 'invite'] as const;
export const HOME_PAGES = ['notifications', 'inbox', 'issues', 'eod', 'todos', 'teams', 'projects', 'documents', 'company', 'team', 'godseye'] as const;
export const DATE_RANGES = ['today', 'yesterday', 'this_week', 'last_week', 'last_7_days', 'this_month', 'last_month', 'last_30_days', 'next_7_days'] as const;
export const DATE_FIELDS = ['created', 'finished', 'due'] as const;

export type TaskType = (typeof TASK_TYPES)[number];
export type Mood = (typeof MOODS)[number];
export type HomeAction = (typeof HOME_ACTIONS)[number];
export type HomePage = (typeof HOME_PAGES)[number];
export type DateRange = (typeof DATE_RANGES)[number];
export type DateField = (typeof DATE_FIELDS)[number];

/** Every field narrows; an empty field means "any". */
export type TaskQuery = {
  statuses?: string[];
  types?: TaskType[];
  assigneeIds?: string[];
  unassigned?: boolean;
  creatorIds?: string[];
  teamIds?: string[];
  projectIds?: string[];
  priorities?: string[];
  overdue?: boolean;
  date?: { field: DateField; range: DateRange };
  /** Words that must all appear in the key, title or description. */
  text?: string;
};

export type ReportQuery = {
  personIds?: string[];
  teamIds?: string[];
  projectIds?: string[];
  moods?: Mood[];
  /** Always set: the days to show. */
  range: DateRange;
  withBlockers?: boolean;
  text?: string;
};

export type PeopleQuery = { teamIds?: string[]; projectIds?: string[]; roles?: string[]; personIds?: string[]; text?: string };
export type ProjectQuery = { teamIds?: string[]; leadIds?: string[]; memberIds?: string[]; status?: 'active' | 'finished'; text?: string };
export type TeamQuery = { memberIds?: string[]; leadIds?: string[]; text?: string };

export type TaskPrefill = {
  type?: TaskType;
  title?: string;
  assigneeId?: string | null;
  departmentId?: string | null;
  projectId?: string | null;
};

export type HomeWidget =
  | { kind: 'tasks'; q: TaskQuery }
  | { kind: 'reports'; q: ReportQuery }
  | { kind: 'people'; q: PeopleQuery }
  | { kind: 'projects'; q: ProjectQuery }
  | { kind: 'teams'; q: TeamQuery }
  /** A section from the catalog (src/lib/sections/catalog.ts), e.g. "Needs you". */
  | { kind: 'section'; id: SectionId }
  | { kind: 'search'; text: string; kinds?: SearchKind[] }
  | { kind: 'action'; action: HomeAction; task?: TaskPrefill }
  | { kind: 'page'; page: HomePage }
  | { kind: 'ask'; question: string };

/** Words that read as a question: they want an answer, not every record holding the words. */
export const isQuestionText = (words: string) => /\?\s*$/.test(words.trim()) || QUESTION_START_RE.test(words.trim().toLowerCase());

/** Every related component, most related first (the search page shows them all). */
export const MAX_WIDGETS = 6;

export type HomeResult = {
  /** Most relevant first; at most MAX_WIDGETS. */
  widgets: HomeWidget[];
  /** Rules are sure (high) or guessing (low: wait briefly for the AI instead of showing a guess). */
  confidence: 'high' | 'low';
  source: 'rules' | 'meaning' | 'ai';
};

export type Named = { id: string; name: string };

export type HomeIntentContext = {
  uid?: string | null;
  teams: Named[];
  projects: Named[];
  people: Named[];
  timeZone: string;
  canUseGodsEye: boolean;
  canInvite: boolean;
  canCreateTask: boolean;
  canCreateTeam: boolean;
  canCreateProject: boolean;
  /** Pages the person can't open (not allowed, or not set up yet). */
  hiddenPages?: string[];
  /** Which sections of the catalog they may see. */
  role?: HomeRole;
  now?: Date;
};

// --- Dates -------------------------------------------------------------------------

/** The local day (YYYY-MM-DD) a timestamp or date falls on. */
export function dayOf(value: string | null | undefined, timeZone: string): string | null {
  if (!value) return null;
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return dateInTimeZone(d, timeZone);
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The first and last day of a range, counted from today (weeks start on Monday). */
export function rangeDays(range: DateRange, today: string, forward = false): { from: string; to: string } {
  const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const monday = addDays(today, -weekday);
  const monthStart = `${today.slice(0, 8)}01`;
  const nextMonthStart = (() => {
    const d = new Date(`${monthStart}T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + 1);
    return d.toISOString().slice(0, 10);
  })();
  const lastMonthStart = (() => {
    const d = new Date(`${monthStart}T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return d.toISOString().slice(0, 10);
  })();
  switch (range) {
    case 'today':
      return { from: today, to: today };
    case 'yesterday':
      return { from: addDays(today, -1), to: addDays(today, -1) };
    case 'this_week':
      return forward ? { from: today, to: addDays(monday, 6) } : { from: monday, to: today };
    case 'last_week':
      return { from: addDays(monday, -7), to: addDays(monday, -1) };
    case 'last_7_days':
      return { from: addDays(today, -6), to: today };
    case 'this_month':
      return forward ? { from: today, to: addDays(nextMonthStart, -1) } : { from: monthStart, to: today };
    case 'last_month':
      return { from: lastMonthStart, to: addDays(monthStart, -1) };
    case 'last_30_days':
      return { from: addDays(today, -29), to: today };
    case 'next_7_days':
      return { from: today, to: addDays(today, 6) };
  }
}

/** Ranges that look back (reports, created, finished) vs. ahead (due dates). */
export const PAST_RANGES: DateRange[] = ['today', 'yesterday', 'this_week', 'last_week', 'last_7_days', 'this_month', 'last_month', 'last_30_days'];
export const DUE_RANGES: DateRange[] = ['today', 'this_week', 'next_7_days', 'this_month'];

const inRange = (day: string | null, from?: string, to?: string) => {
  if (!from && !to) return true;
  if (!day) return false;
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
};

const words = (text?: string) => (text ? normalize(text).split(' ').filter(Boolean) : []);
const hasAll = (hay: string, needles: string[]) => {
  if (!needles.length) return true;
  const h = normalize(hay);
  return needles.every((w) => h.includes(w));
};
const any = (list?: unknown[]) => Array.isArray(list) && list.length > 0;

// --- Filters (run on what the person can see) ----------------------------------------

export function filterTasks(issues: any[], q: TaskQuery, timeZone: string): any[] {
  const today = dateInTimeZone(new Date(), timeZone);
  const needles = words(q.text);
  const span = q.date ? rangeDays(q.date.range, today, q.date.field === 'due') : null;
  return (issues || []).filter((i) => {
    if (any(q.statuses) && !q.statuses!.includes(i.status)) return false;
    if (any(q.types) && !q.types!.includes((i.issue_type || 'feature') as TaskType)) return false;
    if (q.unassigned && i.assignee_id) return false;
    if (any(q.assigneeIds) && !q.assigneeIds!.includes(i.assignee_id)) return false;
    if (any(q.creatorIds) && !q.creatorIds!.includes(i.reporter_id)) return false;
    if (any(q.teamIds) && !q.teamIds!.includes(i.department_id || i.departmentId)) return false;
    if (any(q.projectIds) && !q.projectIds!.includes(i.project_id || i.projectId)) return false;
    if (any(q.priorities) && !q.priorities!.includes(i.priority)) return false;
    const due = dayOf(i.due_date, timeZone);
    if (q.overdue && !(due && due < today && OPEN_STATUSES.includes(i.status))) return false;
    if (span && q.date) {
      if (q.date.field === 'finished' && i.status !== 'done') return false;
      const day =
        q.date.field === 'due' ? due : q.date.field === 'finished' ? dayOf(i.completed_at || i.updated_at, timeZone) : dayOf(i.created_at, timeZone);
      if (!inRange(day, span.from, span.to)) return false;
    }
    return hasAll(`${i.issue_key || ''} ${i.title || ''} ${i.description || ''}`, needles);
  });
}

const reportProjects = (r: any): string[] =>
  r.projectIds || (Array.isArray(r.eod_report_projects) ? r.eod_report_projects.map((x: any) => x.project_id) : []);

export function filterReports(reports: any[], q: ReportQuery, timeZone: string): any[] {
  const needles = words(q.text);
  const span = rangeDays(q.range, dateInTimeZone(new Date(), timeZone));
  return (reports || []).filter((r) => {
    if (any(q.personIds) && !q.personIds!.includes(r.user_id)) return false;
    if (any(q.teamIds) && !q.teamIds!.includes(r.department_id)) return false;
    if (any(q.projectIds) && !reportProjects(r).some((id) => q.projectIds!.includes(id))) return false;
    if (any(q.moods) && !q.moods!.includes(r.mood)) return false;
    if (q.withBlockers && !String(r.blockers || '').trim()) return false;
    if (!inRange(r.report_date, span.from, span.to)) return false;
    return hasAll(`${r.done_summary || ''} ${r.next_summary || ''} ${r.blockers || ''}`, needles);
  });
}

const teamsOf = (m: any): string[] => m.departmentIds || (m.departmentId ? [m.departmentId] : []);

export function filterPeople(members: any[], projects: any[], q: PeopleQuery): any[] {
  const needles = words(q.text);
  const inProjects = any(q.projectIds)
    ? new Set(projects.filter((p) => q.projectIds!.includes(p.id)).flatMap((p) => [...(p.memberIds || []), p.lead_id].filter(Boolean)))
    : null;
  return (members || []).filter((m) => {
    if (any(q.personIds) && !q.personIds!.includes(m.uid)) return false;
    if (any(q.teamIds) && !teamsOf(m).some((id) => q.teamIds!.includes(id))) return false;
    if (inProjects && !inProjects.has(m.uid)) return false;
    if (any(q.roles)) {
      const leads: string[] = m.leadDepartmentIds || [];
      const isLead = any(q.teamIds) ? leads.some((id) => q.teamIds!.includes(id)) : leads.length > 0;
      const isAdmin = m.role === 'admin' || m.role === 'ceo';
      const ok = q.roles!.some((role) => (role === 'admin' ? isAdmin : role === 'lead' ? isLead : !isAdmin && !isLead));
      if (!ok) return false;
    }
    return hasAll(`${m.name || ''} ${m.jobTitle || ''} ${m.email || ''}`, needles);
  });
}

export function filterProjects(projects: any[], q: ProjectQuery): any[] {
  const needles = words(q.text);
  return (projects || []).filter((p) => {
    if (any(q.teamIds) && !q.teamIds!.includes(p.department_id)) return false;
    if (any(q.leadIds) && !q.leadIds!.includes(p.lead_id)) return false;
    if (any(q.memberIds) && !q.memberIds!.some((id) => (p.memberIds || []).includes(id) || p.lead_id === id)) return false;
    if (q.status === 'finished' && p.status !== 'completed') return false;
    if (q.status === 'active' && p.status === 'completed') return false;
    return hasAll(`${p.name || ''} ${p.description || ''}`, needles);
  });
}

export function filterTeams(teams: any[], members: any[], q: TeamQuery): any[] {
  const needles = words(q.text);
  return (teams || []).filter((d) => {
    if (any(q.memberIds) && !members.some((m) => q.memberIds!.includes(m.uid) && teamsOf(m).includes(d.id))) return false;
    if (any(q.leadIds) && !members.some((m) => q.leadIds!.includes(m.uid) && (m.leadDepartmentIds || []).includes(d.id))) return false;
    return hasAll(d.name || '', needles);
  });
}

// --- Layer 1: rules -------------------------------------------------------------------

const INVITE_RE = /\b(invite|add (a |an |new )?(person|people|teammate|team-?mate|member|colleague|someone|somebody|employee))\b/;
const WRITE_REPORT_RE =
  /\b(write|submit|send|file|do|log|fill(?: in)?|post|add) (my |today'?s |the |a )?(daily |eod |end of day )?(report|update|eod|standup|stand-up)\b|^(my )?(eod|daily report|end of day report)$/;
const CREATE_TEAM_RE = /^(new|create|add|make|start|set up) (a |an |new )*team\b/;
const CREATE_PROJECT_RE = /^(new|create|add|make|start|set up) (a |an |new )*project\b/;
const CREATE_VERB_RE = /^(create|add|new|make|log|raise|file|open a|start a|assign)\b/;
const REPORT_A_BUG_RE = /^(report|log|raise|file|open) (a |an )?(bug|error|crash|defect|problem|issue)\b/;
const BUG_RE = /\b(bug|error|crash|defect)\b/;
const TODO_RE = /\b(to-?do|todos?)\b/;
export const QUESTION_START_RE =
  /^(why|how|what|whats|when|who|whom|whose|where|should|shall|is|are|am|do|does|did|can|could|would|will|which|has|have|had|was|were|summari[sz]e|explain|tell me)\b/;
const WHO_RE = /^(who|whos|who's)\s+(leads?|runs?|manages?|heads?|is in|are in|is on|are on|works? (in|on)|belongs? to)\b/;
const PEOPLE_RE = /\b(people|members|teammates|team members|who is in|who'?s in|who works|staff|employees)\b/;
const PROJECTS_RE = /\bprojects?\b/;
const TEAMS_RE = /\bteams\b|^team$/;
const REASONING_RE = /^(why|how come|how is|how are|how's|explain|summari[sz]e|give me a summary|should|what should|what do you think|is it|are we|will we)\b/;
const OVERDUE_RE = /\b(overdue|late|past due)\b/;
const UNASSIGNED_RE = /\b(unassigned|no owner|nobody owns|not assigned)\b/;
const URGENT_RE = /\b(urgent|high priority|critical)\b/;

const PAGE_WORDS: Record<string, HomePage> = {
  notifications: 'notifications',
  notification: 'notifications',
  inbox: 'inbox',
  messages: 'inbox',
  'direct messages': 'inbox',
  alerts: 'notifications',
  docs: 'documents',
  documents: 'documents',
  files: 'documents',
  drive: 'documents',
  'company channel': 'company',
  company: 'company',
  'reports page': 'eod',
  settings: 'team',
  'workspace settings': 'team',
  godseye: 'godseye',
  'ask godseye': 'godseye',
  todo: 'todos',
  todos: 'todos',
  'to-do': 'todos',
  'to-dos': 'todos',
  'to do': 'todos',
  'to-do list': 'todos',
  'todo list': 'todos',
};

/** The words for a date range in a search, newest phrases first. */
const RANGE_WORDS: [RegExp, DateRange][] = [
  [/\btoday\b/, 'today'],
  [/\byesterday\b/, 'yesterday'],
  [/\bthis week\b/, 'this_week'],
  [/\blast week\b/, 'last_week'],
  [/\b(last|past) 7 days\b/, 'last_7_days'],
  [/\bthis month\b/, 'this_month'],
  [/\blast month\b/, 'last_month'],
  [/\b(last|past) 30 days\b/, 'last_30_days'],
  [/\bnext (7 days|week)\b/, 'next_7_days'],
];
export function rangeIn(lower: string): DateRange | undefined {
  return RANGE_WORDS.find(([re]) => re.test(lower))?.[1];
}

/** "for <whole name>" in the words: that person, and the words to take out of the title. */
function ownerNamed(query: string, people: Named[]): { id: string; phrase: RegExp } | null {
  const lower = normalize(query);
  const hit = [...people]
    .sort((a, b) => b.name.length - a.name.length)
    .find((p) => new RegExp(`\\b(for|to|assign(ed)? to)\\s+${escapeRe(normalize(p.name))}\\b`).test(lower));
  if (!hit) return null;
  const words = hit.name.trim().split(/\s+/).map(escapeRe).join('\\s+');
  return { id: hit.id, phrase: new RegExp(`\\s*\\b(for|to|assign(ed)? to)\\s+${words}\\b`, 'i') };
}
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A word of someone's name is in the query ("for Ravi"): who the task is for needs reading. */
function namesSomeone(query: string, people: Named[]): boolean {
  const said = new Set(normalize(query).split(' '));
  return parsedNameWords(people).some((w) => said.has(w));
}
const parsedNameWords = (people: Named[]) =>
  people.flatMap((p) => normalize(p.name).split(' ')).filter((w) => w.length >= 3 && !/^(test|the|and)$/.test(w));

/** The query, in whole, is one name in the list (full name, or a word only it has). */
function wholeName(query: string, list: Named[]): Named | null {
  const nq = normalize(query);
  if (!nq) return null;
  for (const p of list) if (p.name && normalize(p.name) === nq) return p;
  if (!nq.includes(' ') && nq.length >= 3) {
    const owners = list.filter((p) => p.name && normalize(p.name).split(' ').includes(nq));
    if (owners.length === 1) return owners[0];
  }
  return null;
}

/** "create a task to fix the login page" → "Fix the login page". The person's own words, never generated. */
export function createTitleOf(query: string): string {
  const t = query
    .replace(/^\s*(please\s+)?(create|add|new|make|log|raise|file|open|start|assign|report)\b\s*/i, '')
    .replace(/^\s*(a |an |the )?\s*(new\s+)?(task|bug|error|crash|defect|to-?do|todo|item|ticket|issue|problem)\b\s*/i, '')
    .replace(/^\s*(called|titled|named|for|to|about|:|-|–|—)\s*/i, '')
    .replace(/^["'“]|["'”]$/g, '')
    .trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
}

/** The words left once names, filter words and filler are taken out: what the items should be about. */
export function topicWords(query: string, ctx: Pick<HomeIntentContext, 'uid' | 'teams' | 'projects' | 'people'>): string {
  const parsed = parseSearch(query, { uid: ctx.uid, teams: ctx.teams, projects: ctx.projects, people: ctx.people });
  const names = new Set(
    [...ctx.people, ...ctx.teams, ...ctx.projects].flatMap((n) => normalize(n.name).split(' ')).filter((w) => w.length >= 3)
  );
  const noise =
    /^(tasks?|issues?|bugs?|errors?|to-?dos?|todos|reports?|updates?|plans?|planned|people|members|projects?|teams?|docs?|documents?|messages?|show|me|my|mine|all|open|blocked|stuck|done|finished|pending|overdue|late|urgent|unassigned|today|yesterday|this|last|next|week|month|days|at|risk|on|track|for|in|of|by|from|with|about|the|a|an|and|what|which|who|whom|whose|why|how|when|where|is|are|am|be|been|did|do|does|has|have|was|were|will|would|should|could|can|it|its|there|any|some|please)$/;
  return parsed.text
    .split(' ')
    .filter((w) => w && !names.has(w) && !noise.test(w) && !/^\d+$/.test(w))
    .join(' ');
}

const one = (view: HomeWidget, confidence: 'high' | 'low' = 'high'): HomeResult => ({ widgets: [view], confidence, source: 'rules' });
export const NO_RESULT: HomeResult = { widgets: [], confidence: 'high', source: 'rules' };

/**
 * Layer 1. Pure, cheap, safe to run on every keystroke. Sure answers are
 * marked high; anything that needs reading as a sentence is marked low so the
 * screen waits briefly for the AI instead of flashing a wrong guess.
 */
export function classifyHome(raw: string, ctx: HomeIntentContext): HomeResult {
  const query = (raw || '').trim();
  if (!query) return NO_RESULT;
  const lower = query.toLowerCase().replace(/\s+/g, ' ');
  const bare = lower.replace(/^(open|go to|goto|show|show me|take me to|view)\s+/, '').replace(/^(my|the)\s+/, '').trim();
  const isQuestion = /\?\s*$/.test(query) || QUESTION_START_RE.test(lower);
  const range = rangeIn(lower);

  // A task's key ("CEO-114") names one task exactly: its record, no AI (run 46 check: the AI buried it under a list).
  if (/^[a-z]{2,6}-?\d+$/i.test(query)) return one({ kind: 'search', text: query, kinds: ['task'] });

  // --- Do something: a button that opens the usual form ---------------------------
  if (ctx.canInvite && INVITE_RE.test(lower)) return one({ kind: 'action', action: 'invite' });
  if (WRITE_REPORT_RE.test(lower)) return one({ kind: 'action', action: 'write_report' });
  if (ctx.canCreateTeam && CREATE_TEAM_RE.test(lower)) return one({ kind: 'action', action: 'create_team' });
  if (ctx.canCreateProject && CREATE_PROJECT_RE.test(lower)) return one({ kind: 'action', action: 'create_project' });
  const createsGroup = CREATE_TEAM_RE.test(lower) || CREATE_PROJECT_RE.test(lower);
  // A personal to-do: anyone may add one; it opens their To-do page with the words.
  if (!createsGroup && CREATE_VERB_RE.test(lower) && TODO_RE.test(lower)) {
    return one({ kind: 'action', action: 'create_todo', task: { title: createTitleOf(query) } });
  }
  if (ctx.canCreateTask && !createsGroup && (CREATE_VERB_RE.test(lower) || REPORT_A_BUG_RE.test(lower))) {
    const type: TaskType = REPORT_A_BUG_RE.test(lower) || BUG_RE.test(lower) ? 'bug' : 'feature';
    const parsed = parseSearch(query, { uid: ctx.uid, teams: ctx.teams, projects: ctx.projects, people: ctx.people });
    // A team or project is set only when its whole name is in the words ("pilot" alone is not "RT23 Pilot demo").
    const said = (list: Named[], id?: string) => {
      const name = id ? list.find((x) => x.id === id)?.name : undefined;
      return name && normalize(query).includes(normalize(name)) ? id! : null;
    };
    // A whole name after "for" ("… for TEST Developer") is the owner, at once and without the AI;
    // the name leaves the title. Only part of a name ("for Ravi") is left to the AI to read.
    const owner = ownerNamed(query, ctx.people);
    const title = owner ? createTitleOf(query.replace(owner.phrase, ' ')) : createTitleOf(query);
    return one(
      {
        kind: 'action',
        action: 'create_task',
        task: {
          type,
          title,
          ...(owner ? { assigneeId: owner.id } : {}),
          departmentId: said(ctx.teams, parsed.filters.department),
          projectId: said(ctx.projects, parsed.filters.project),
        },
      },
      owner || !namesSomeone(query, ctx.people) ? 'high' : 'low'
    );
  }

  // --- A place to open ---------------------------------------------------------------
  const page = PAGE_WORDS[bare] || PAGE_WORDS[lower];
  if (page && !(ctx.hiddenPages || []).includes(page) && !(page === 'godseye' && !ctx.canUseGodsEye)) return one({ kind: 'page', page });

  // --- A name alone: everything about that person, team or project ---------------------
  const person = wholeName(query, ctx.people);
  if (person) {
    return {
      widgets: [
        { kind: 'tasks', q: { assigneeIds: [person.id], statuses: OPEN_STATUSES } },
        { kind: 'reports', q: { personIds: [person.id], range: 'last_7_days' } },
      ],
      confidence: 'high',
      source: 'rules',
    };
  }
  const team = wholeName(query, ctx.teams);
  if (team) {
    return {
      widgets: [
        { kind: 'tasks', q: { teamIds: [team.id], statuses: OPEN_STATUSES } },
        { kind: 'people', q: { teamIds: [team.id] } },
        { kind: 'reports', q: { teamIds: [team.id], range: 'last_7_days' } },
      ],
      confidence: 'high',
      source: 'rules',
    };
  }
  const project = wholeName(query, ctx.projects);
  if (project) {
    return {
      widgets: [
        { kind: 'tasks', q: { projectIds: [project.id] } },
        { kind: 'people', q: { projectIds: [project.id] } },
        { kind: 'reports', q: { projectIds: [project.id], range: 'last_7_days' } },
      ],
      confidence: 'high',
      source: 'rules',
    };
  }

  // --- A section of the catalog ("what needs me", "who is stuck") --------------------------
  const section = matchSection(query, ctx.role);
  if (section) return one({ kind: 'section', id: section.id });

  // "who leads engineering", "who is in sales": the People list answers it.
  if (WHO_RE.test(lower)) {
    const named = parseSearch(query, { uid: ctx.uid, teams: ctx.teams, projects: ctx.projects, people: ctx.people }).filters;
    if (named.department || named.project) {
      const leads = /^(who|whos|who's)\s+(leads?|runs?|manages?|heads?)\b/.test(lower);
      return one(
        { kind: 'people', q: { teamIds: named.department ? [named.department] : undefined, projectIds: named.project ? [named.project] : undefined, roles: leads ? ['lead'] : undefined } },
        'high'
      );
    }
  }

  // A reason, a summary or advice: no list shows that.
  if (REASONING_RE.test(lower)) {
    return ctx.canUseGodsEye ? one({ kind: 'ask', question: query }, 'low') : one({ kind: 'search', text: query }, 'low');
  }

  const parsed = parseSearch(query, { uid: ctx.uid, teams: ctx.teams, projects: ctx.projects, people: ctx.people, now: ctx.now });
  const f = parsed.filters;
  const topic = topicWords(query, ctx);
  const sure = !topic && !isQuestion ? 'high' : 'low';
  const namesTasks = /\b(tasks?|issues?|bugs?|errors?|to-?dos?)\b/.test(lower);
  const ids = (id?: string) => (id ? [id] : undefined);

  // --- People, projects, teams --------------------------------------------------------
  if (PEOPLE_RE.test(lower)) {
    const roles = /\bleads?\b/.test(lower) ? ['lead'] : /\badmins?\b/.test(lower) ? ['admin'] : undefined;
    return one({ kind: 'people', q: { teamIds: ids(f.department), projectIds: ids(f.project), roles } }, sure);
  }
  if (PROJECTS_RE.test(lower) && !namesTasks && !(f.kinds || []).some((k) => k !== 'task')) {
    const finished = /\b(finished|completed|done|closed)\b/.test(lower);
    const led = /\b(led|lead|leads|leading|run|runs)\b/.test(lower);
    return one(
      {
        kind: 'projects',
        q: {
          teamIds: ids(f.department),
          leadIds: f.assignee && led ? [f.assignee] : undefined,
          memberIds: f.assignee && !led ? [f.assignee] : undefined,
          status: finished ? 'finished' : /\b(active|open|running|current)\b/.test(lower) ? 'active' : undefined,
        },
      },
      sure
    );
  }
  if (TEAMS_RE.test(lower) && !namesTasks && !f.kinds) {
    const who = /\b(my|mine)\b/.test(lower) ? ctx.uid || undefined : f.assignee;
    return one({ kind: 'teams', q: { memberIds: who ? [who] : undefined } }, sure);
  }

  // --- Reports ----------------------------------------------------------------------------
  const kinds = f.kinds || [];
  if (kinds.includes('report')) {
    const moods: Mood[] = /\bat risk\b/.test(lower) ? ['at_risk'] : /\b(blocked|stuck)\b/.test(lower) ? ['blocked'] : /\bon track\b/.test(lower) ? ['on_track'] : [];
    return one(
      {
        kind: 'reports',
        q: {
          range: range && PAST_RANGES.includes(range) ? range : 'last_7_days',
          personIds: ids(f.assignee),
          teamIds: ids(f.department),
          projectIds: ids(f.project),
          moods: moods.length ? moods : undefined,
          withBlockers: /\bblockers?\b/.test(lower) || undefined,
          text: topic || undefined,
        },
      },
      sure
    );
  }

  // --- Docs, messages, comments: words inside things ------------------------------------
  if (kinds.length && !kinds.includes('task')) return one({ kind: 'search', text: parsed.text || query, kinds: kinds as SearchKind[] }, sure);

  // --- Tasks --------------------------------------------------------------------------------
  const overdue = OVERDUE_RE.test(lower);
  const unassigned = UNASSIGNED_RE.test(lower);
  const urgent = URGENT_RE.test(lower);
  const due = /\bdue\b/.test(lower);
  const taskish =
    kinds.includes('task') || Boolean(f.status) || Boolean(f.issueType) || Boolean(f.assignee) || overdue || unassigned || urgent || due ||
    ((Boolean(f.department) || Boolean(f.project) || Boolean(range)) && !isQuestion);
  if (taskish) {
    const done = (f.status || []).length === 1 && f.status![0] === 'done';
    const field: DateField = due ? 'due' : done ? 'finished' : 'created';
    const usable = range && (field === 'due' ? DUE_RANGES.includes(range) : PAST_RANGES.includes(range));
    return one(
      {
        kind: 'tasks',
        q: {
          statuses: f.status || (overdue ? OPEN_STATUSES : undefined),
          types: f.issueType === 'bug' || f.issueType === 'feature' ? [f.issueType] : undefined,
          assigneeIds: ids(f.assignee),
          unassigned: unassigned || undefined,
          teamIds: ids(f.department),
          projectIds: ids(f.project),
          priorities: urgent ? ['urgent', 'high'] : undefined,
          overdue: overdue || undefined,
          date: usable ? { field, range: range! } : undefined,
          text: topic || undefined,
        },
      },
      sure
    );
  }

  // --- A question ----------------------------------------------------------------------------
  if (isQuestion && ctx.canUseGodsEye) return one({ kind: 'ask', question: query }, 'low');

  // --- Anything else: find the words, everywhere ---------------------------------------------
  return one({ kind: 'search', text: query }, 'low');
}

/** May the person see or use this widget? Used on AI answers too. */
export function allowedWidget(
  w: HomeWidget,
  ctx: Pick<HomeIntentContext, 'canUseGodsEye' | 'canInvite' | 'canCreateTask' | 'canCreateTeam' | 'canCreateProject' | 'hiddenPages' | 'role'>
): boolean {
  if (w.kind === 'ask') return ctx.canUseGodsEye;
  if (w.kind === 'section') {
    const def = sectionById(w.id);
    return Boolean(def) && (!ctx.role || def!.roles.includes(ctx.role));
  }
  if (w.kind === 'page') return !(ctx.hiddenPages || []).includes(w.page) && (w.page !== 'godseye' || ctx.canUseGodsEye);
  if (w.kind !== 'action') return true;
  switch (w.action) {
    case 'invite':
      return ctx.canInvite;
    case 'create_task':
      return ctx.canCreateTask;
    case 'create_team':
      return ctx.canCreateTeam;
    case 'create_project':
      return ctx.canCreateProject;
    default:
      return true;
  }
}

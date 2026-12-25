import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSupabaseUser } from '@/lib/googleDriveServer';
import { getUserWorkspaceAccessContext } from '@/lib/ai/retrieveDocuments';
import { getGeminiApiKey } from '@/lib/ai/gemini';
import { logAiUsage } from '@/lib/ai/memoryWorker';
import { isValidTimeZone, dateInTimeZone } from '@/lib/dates';
import { normalize } from '@/lib/search/match';
import {
  DUE_RANGES,
  HOME_ACTIONS,
  HOME_PAGES,
  MAX_WIDGETS,
  OPEN_STATUSES,
  PAST_RANGES,
  allowedWidget,
  createTitleOf,
  topicWords,
  type DateField,
  type DateRange,
  type HomeAction,
  type HomePage,
  type HomeResult,
  type HomeWidget,
  type Mood,
  type Named,
  type TaskType,
} from '@/lib/home/intent';
import { sectionsFor, type SectionId } from '@/lib/sections/catalog';
import type { HomeRole } from '@/lib/home/selectors';

/**
 * Reads a Home search and picks the widgets to show (HomeResult).
 *
 * Uses Gemini Decision 2 (the Decisions API): every question has fixed
 * answers (yes/no, or one of a list), and the model returns only which
 * answer and how sure it is. It cannot write text, so nothing it returns can
 * appear on screen as words.
 *
 * The browser sends the names it can see. The model picks among them by short
 * keys (u0, t1, p1); anything else is dropped. The browser then filters its
 * own data, so nothing outside the person's access can show.
 *
 * Speed: this runs on every pause in typing, so the sign-in and workspace
 * checks are remembered for a minute and the per-person limit is kept in
 * memory, leaving one network call: the decision itself.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MODEL = process.env.HOME_INTENT_MODEL?.trim() || 'gemini-decision-2';
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/decisions';
const MAX_QUERY_CHARS = 300;
/** Far above real use: one per pause in typing. */
const SEARCHES_PER_HOUR = 600;
/** A choice question takes at most 255 options; one is "none". */
const MAX_OPTIONS = 254;
/** The AI usually answers in well under a second; past this the rules' answer is better than waiting. */
const TIMEOUT_MS = 2300;
const REMEMBER_MS = 60_000;
/** Below this, a list widget or action isn't shown. */
const SHOW_AT = 0.5;
/** Below this, a chosen filter value is ignored. */
const PICK_AT = 0.45;

// --- Remembered checks (per server process) ------------------------------------------

const signedIn = new Map<string, { userId: string; at: number }>();
const access = new Map<string, { member: boolean; godseye: boolean; role: HomeRole; at: number }>();
const recent = new Map<string, number[]>();

function trim<K, V extends { at: number }>(map: Map<K, V>) {
  if (map.size < 2000) return;
  const now = Date.now();
  for (const [k, v] of map) if (now - v.at > REMEMBER_MS) map.delete(k);
}

async function whoIsAsking(req: NextRequest): Promise<string | null> {
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const hit = token ? signedIn.get(token) : undefined;
  if (hit && Date.now() - hit.at < REMEMBER_MS) return hit.userId;
  const user = await getAuthenticatedSupabaseUser(req);
  if (!user) return null;
  if (token) {
    trim(signedIn);
    signedIn.set(token, { userId: user.id, at: Date.now() });
  }
  return user.id;
}

async function accessOf(workspaceId: string, userId: string) {
  const key = `${userId}|${workspaceId}`;
  const hit = access.get(key);
  if (hit && Date.now() - hit.at < REMEMBER_MS) return hit;
  const ctx = await getUserWorkspaceAccessContext(workspaceId, userId);
  const value = {
    member: Boolean(ctx.isMember),
    godseye: Boolean(ctx.isCeo || ctx.isLead),
    role: (ctx.isCeo ? 'manager' : ctx.isLead ? 'lead' : 'member') as HomeRole,
    at: Date.now(),
  };
  trim(access);
  access.set(key, value);
  return value;
}

function tooMany(userId: string): boolean {
  const now = Date.now();
  const list = (recent.get(userId) || []).filter((t) => now - t < 60 * 60 * 1000);
  list.push(now);
  recent.set(userId, list);
  return list.length > SEARCHES_PER_HOUR;
}

// --- Request ---------------------------------------------------------------------------------

type NamedIn = Named & { extra?: string };
const clean = (s: unknown, max = 80) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
function listIn(raw: unknown): NamedIn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x) => x && typeof x.id === 'string' && typeof x.name === 'string' && x.name.trim())
    .slice(0, 1000)
    .map((x) => ({ id: x.id, name: clean(x.name), extra: x.extra ? clean(x.extra, 60) : undefined }));
}

export async function POST(req: NextRequest) {
  const started = Date.now();
  try {
    const userId = await whoIsAsking(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    if (body?.warm === true && typeof body?.workspaceId === 'string') {
      await accessOf(body.workspaceId, userId);
      return new NextResponse(null, { status: 204 });
    }
    const query = typeof body?.query === 'string' ? body.query.trim() : '';
    const workspaceId = typeof body?.workspaceId === 'string' ? body.workspaceId : '';
    if (!query || !workspaceId) return NextResponse.json({ error: 'Missing query or workspaceId' }, { status: 400 });
    if (query.length > MAX_QUERY_CHARS) return NextResponse.json({ error: 'Search is too long.' }, { status: 413 });

    const who = await accessOf(workspaceId, userId);
    if (!who.member) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (tooMany(userId)) return NextResponse.json({ error: 'Too many searches. Try again in a few minutes.' }, { status: 429 });
    const checked = Date.now();

    // What the person may do: GodsEye from the server; the rest only shapes buttons.
    const perms = {
      canUseGodsEye: who.godseye && body?.canUseGodsEye !== false,
      canInvite: Boolean(body?.canInvite),
      canCreateTask: Boolean(body?.canCreateTask),
      canCreateTeam: Boolean(body?.canCreateTeam),
      canCreateProject: Boolean(body?.canCreateProject),
      hiddenPages: Array.isArray(body?.hiddenPages) ? body.hiddenPages.filter((p: unknown) => typeof p === 'string') : [],
      // Which sections they may see: from the server, never the browser.
      role: who.role,
    };
    const timeZone = isValidTimeZone(body?.timeZone) ? body.timeZone : 'Asia/Kolkata';
    const today = dateInTimeZone(new Date(), timeZone);
    const weekday = new Date(`${today}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });

    const people = listIn(body?.people);
    const teams = listIn(body?.teams);
    const projects = listIn(body?.projects);
    const asked = buildQuestions({ query, today, weekday, perms, people, teams, projects, userId });

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getGeminiApiKey() },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({ model: MODEL, input: asked.input, questions: asked.questions }),
    });
    if (!res.ok) {
      console.error('[Home intent] Decisions', res.status, (await res.text()).slice(0, 300));
      return NextResponse.json({ error: 'Couldn’t read that search.' }, { status: 502 });
    }
    const data = await res.json();
    const answers: Record<string, Answer> = data?.answers || {};
    if (!Object.keys(answers).length) {
      // Blocked by a safety filter, or nothing came back: the rules' widgets stay.
      return NextResponse.json({ error: 'No answer.' }, { status: 502 });
    }

    const tokens = Number(data?.usage?.total_input_tokens) || 0;
    void logAiUsage({ workspaceId, operationType: 'home_intent', modelName: MODEL, inputTokens: tokens, estimatedCost: (tokens * 0.1) / 1_000_000, userId });

    const result = toResult(answers, { query, perms, refs: asked.refs, people, teams, projects, userId });
    const done = Date.now();
    return NextResponse.json({ result }, { headers: { 'Server-Timing': `checks;dur=${checked - started}, decide;dur=${done - checked}` } });
  } catch (error: any) {
    console.error('[Home intent] Error:', error?.name === 'TimeoutError' ? 'timed out' : error);
    return NextResponse.json({ error: 'Couldn’t read that search.' }, { status: 500 });
  }
}

// --- Questions ---------------------------------------------------------------------------------

type Question =
  | { type: 'noul'; instructions: string; criteria?: { true_description: string; false_description: string } }
  | { type: 'choice'; instructions: string; criteria: Record<string, string> };
type Answer = { type: string; noul?: number; choice?: string; probabilities?: Record<string, number>; confidence?: number };

const WIDGETS: Record<string, [string, string, string]> = {
  show_tasks: [
    'Should Home show a list of tasks, errors (bugs) or to-dos for this search?',
    'The search asks to see work items, their status, owners, deadlines, or a person, team or project whose work they want to see.',
    'The search is not about seeing work items.',
  ],
  show_reports: [
    'Should Home show end-of-day reports people wrote (what they did, their plans, blockers, at risk)?',
    'The search asks about reports, updates, what someone did or plans, or who is at risk or blocked in their reports.',
    'The search is not about daily reports.',
  ],
  show_people: [
    'Should Home show a list of people?',
    'The search asks who is in a team or project, who leads, who the admins are, or wants to see people.',
    'The search is not about seeing a list of people.',
  ],
  show_projects: [
    'Should Home show a list of projects?',
    'The search asks to see projects (by team, leader, member or whether finished).',
    'The search is not about a list of projects.',
  ],
  show_teams: [
    'Should Home show a list of teams?',
    'The search asks to see teams (which teams exist, someone’s teams, teams someone leads).',
    'The search is not about a list of teams.',
  ],
  show_search: [
    'Should Home show search results from inside docs, messages and comments?',
    'The search looks for a document, a file, a message, a conversation, or words written somewhere.',
    'The search is about tasks, reports, people, projects, teams, an action or a page instead.',
  ],
};
const ACTIONS: Record<HomeAction, [string, string]> = {
  create_task: ['Does the person want to create a new task or error report now?', 'They give a command to create, add, log or assign a new work item for the team.'],
  create_todo: ['Does the person want to add a personal to-do (a private reminder for themselves) now?', 'They say to-do, todo, remind me, or note for myself.'],
  create_team: ['Does the person want to create a new team now?', 'They give a command to create or add a team.'],
  create_project: ['Does the person want to start a new project now?', 'They give a command to create or start a project.'],
  write_report: ['Does the person want to write their own end-of-day report now?', 'They want to write, send or fill in their daily report.'],
  invite: ['Does the person want to invite someone to the workspace now?', 'They want to invite or add a new person to the workspace.'],
};
const PAGE_TEXT: Record<HomePage, string> = {
  notifications: 'Notifications (alerts, mentions)',
  inbox: 'Inbox (their private one-to-one conversations)',
  issues: 'The full Tasks page',
  eod: 'The Reports page',
  todos: 'Their own private to-do list',
  teams: 'The Teams page',
  projects: 'The Projects page',
  documents: 'Docs (Google Drive files)',
  company: 'The company channel (company-wide chat)',
  team: 'People and workspace settings',
  godseye: 'The GodsEye chat',
};
const RANGE_TEXT: Record<DateRange, string> = {
  today: 'Today',
  yesterday: 'Yesterday only',
  this_week: 'This week (Monday to Sunday of the current week)',
  last_week: 'Last week (the previous Monday to Sunday)',
  last_7_days: 'The last 7 days',
  this_month: 'This month',
  last_month: 'Last month (the previous calendar month)',
  last_30_days: 'The last 30 days',
  next_7_days: 'The next 7 days',
};

const choiceOf = (instructions: string, options: Record<string, string>): Question => ({ type: 'choice', instructions, criteria: options });
const yesNo = (instructions: string, yes: string, no: string): Question => ({
  type: 'noul',
  instructions,
  criteria: { true_description: yes, false_description: no },
});

function buildQuestions(a: {
  query: string;
  today: string;
  weekday: string;
  perms: Parameters<typeof allowedWidget>[1];
  people: NamedIn[];
  teams: NamedIn[];
  projects: NamedIn[];
  userId: string;
}) {
  const refs = new Map<string, string>();
  const named = (prefix: string, list: NamedIn[], describe: (n: NamedIn) => string) => {
    const options: Record<string, string> = { none: 'No particular one' };
    list.slice(0, MAX_OPTIONS).forEach((n, i) => {
      const key = `${prefix}${i}`;
      refs.set(key, n.id);
      options[key] = describe(n);
    });
    return options;
  };

  const input = [
    'A search typed on the Home page of CEODesk, a work app with tasks, end-of-day reports, teams, projects, docs and messages.',
    `Search: ${JSON.stringify(a.query)}`,
    `Today is ${a.weekday}, ${a.today}. Weeks start on Monday.`,
  ]
    .filter(Boolean)
    .join('\n');

  const questions: Record<string, Question> = {};
  for (const [key, [ins, yes, no]] of Object.entries(WIDGETS)) questions[key] = yesNo(ins, yes, no);
  // Every section of the catalog the person may see, in its own words: a new section is offered here with no change.
  for (const s of sectionsFor(a.perms.role)) {
    questions[`section_${s.id}`] = yesNo(
      `Should Home show the section "${s.name}"? It holds: ${s.meaning}`,
      `The search asks for exactly this, like: ${s.examples.map((e) => JSON.stringify(e)).join(', ')}.`,
      'The search asks for something else, or for particular items by name, status, team, project or date.'
    );
  }
  for (const action of HOME_ACTIONS) {
    if (!allowedWidget({ kind: 'action', action }, a.perms)) continue;
    questions[`do_${action}`] = yesNo(ACTIONS[action][0], ACTIONS[action][1], 'They want to see or find something, not do this.');
  }
  const pages = HOME_PAGES.filter((p) => allowedWidget({ kind: 'page', page: p }, a.perms));
  if (pages.length >= 2) {
    questions.open_page = yesNo(
      'Does the person only want to open a place in the app, naming nothing to narrow it (no person, team, status or date)?',
      'They name a place to go to, such as notifications, docs, settings or the company channel.',
      'They want particular items, an action, or an answer.'
    );
    questions.which_page = choiceOf('If they want to open a place, which one?', Object.fromEntries(pages.map((p) => [p, PAGE_TEXT[p]])));
  }
  if (a.perms.canUseGodsEye) {
    questions.ask_godseye = yesNo(
      'Does the person want an explanation, a reason, a summary, a judgement or advice that no list of items can show?',
      'For example "why is the launch late", "summarize this week", "how is the Android beta going", "should we hire".',
      'A list of tasks, reports, people, projects or teams would show what they want, or they want to do something.'
    );
  }

  // Filters.
  // The searcher is never one of the named choices: "my", "mine" and "I" pick `me`.
  const others = a.people.filter((p) => p.id !== a.userId);
  refs.set('me', a.userId);
  if (a.people.length) {
    questions.person = choiceOf(
      'Which one person is the search about? Match first names, nicknames and misspellings to the closest name. Pick "me" only for my, mine, I or myself.',
      { me: 'The person searching (my, mine, I, myself)', ...named('u', others.slice(0, MAX_OPTIONS - 1), (n) => `${n.name}${n.extra ? ` (${n.extra})` : ''}`) }
    );
    questions.person_role = choiceOf('How is that person related to what they want to see?', {
      owner: 'Owns or is assigned the work',
      creator: 'Created or reported the work',
      author: 'Wrote the reports',
      lead: 'Leads the project or team',
      member: 'Is a member of the project or team',
    });
  }
  if (a.teams.length) questions.team = choiceOf('Which team is the search about?', named('t', a.teams, (n) => n.name));
  if (a.projects.length) questions.project = choiceOf('Which project is the search about?', named('p', a.projects, (n) => n.name));
  questions.status = choiceOf('Which task status do they want?', {
    any: 'Any status, or not about tasks',
    open: 'Not finished yet (open, remaining, pending work)',
    backlog: 'Backlog',
    todo: 'Pending / to do, not started',
    in_progress: 'In progress, being worked on',
    blocked: 'Blocked or stuck',
    in_review: 'In review',
    done: 'Finished, done, completed, closed',
    canceled: 'Canceled',
  });
  questions.priority = choiceOf('Which priority?', { any: 'Any, or not said', urgent_high: 'Urgent or important (high priority)', urgent: 'Only urgent', low: 'Low priority' });
  questions.overdue = yesNo('Do they want only work that is past its due date?', 'Overdue, late, past due.', 'Due dates are not the point.');
  questions.unassigned = yesNo('Do they want only work nobody owns?', 'Unassigned, no owner.', 'Owners are not the point, or a person is named.');
  questions.when = choiceOf('Which time period does the search name?', { none: 'No time period', ...RANGE_TEXT });
  questions.date_field = choiceOf('What does that time period refer to?', {
    created: 'When items were created or raised, or when reports were written',
    finished: 'When work was finished',
    due: 'When work is due (deadline)',
  });
  questions.mood = choiceOf('For reports: which status did people mark?', { any: 'Any, or not about reports', at_risk: 'At risk', blocked: 'Blocked', on_track: 'On track' });
  questions.with_blockers = yesNo('For reports: do they want only reports that mention blockers?', 'Blockers, what is blocking people.', 'Blockers are not the point.');
  questions.people_role = choiceOf('For people: which kind of people?', { any: 'Anyone', admin: 'Admins', lead: 'Team leads', member: 'Members who are not leads or admins' });
  questions.project_status = choiceOf('For projects: active or finished?', { any: 'Either', active: 'Active, running', finished: 'Finished, completed' });
  questions.search_kind = choiceOf('For search results: where should it look?', { any: 'Everywhere', doc: 'Docs and files', message: 'Messages and chats', comment: 'Comments on tasks' });
  questions.has_topic = yesNo(
    'Besides names, statuses, kinds and dates, does the search name a topic the items should be about (like "login" or "pricing")?',
    'A subject word the items must mention.',
    'Only names, statuses, kinds, dates or commands.'
  );

  return { input, questions, refs };
}

// --- Answers → widgets ---------------------------------------------------------------------------

const LISTS = new Set<HomeWidget['kind']>(['tasks', 'reports', 'people', 'projects', 'teams', 'section', 'search']);

const typedIn = (query: string) => (list: NamedIn[], id?: string): string | null => {
  const name = id ? list.find((x) => x.id === id)?.name : undefined;
  return name && normalize(query).includes(normalize(name)) ? id! : null;
};

function toResult(
  answers: Record<string, Answer>,
  c: {
    query: string;
    perms: Parameters<typeof allowedWidget>[1];
    refs: Map<string, string>;
    people: NamedIn[];
    teams: NamedIn[];
    projects: NamedIn[];
    userId: string;
  }
): HomeResult {
  const yes = (key: string) => (typeof answers[key]?.noul === 'number' ? (answers[key].noul as number) : 0);
  const pick = (key: string): string | undefined => {
    const a = answers[key];
    if (!a?.choice) return undefined;
    const p = a.probabilities?.[a.choice] ?? a.confidence ?? 0;
    if (p < PICK_AT || a.choice === 'none' || a.choice === 'any') return undefined;
    return a.choice;
  };
  const ref = (key: string) => {
    const k = pick(key);
    return k ? c.refs.get(k) : undefined;
  };
  const ids = (id?: string) => (id ? [id] : undefined);
  const typed = typedIn(c.query);

  // "my" and "mine" always mean the searcher, whatever the AI picked.
  const person = /\b(my|mine)\b/i.test(c.query) ? c.userId : ref('person');
  const role = pick('person_role');
  const team = ref('team');
  const project = ref('project');
  const status = pick('status');
  const statuses = status === 'open' ? OPEN_STATUSES : status ? [status] : undefined;
  // The kind comes from the person's own words, never from the AI (it read "tasks" as to-dos).
  const typePick: TaskType | undefined = /\b(bugs?|errors?|crash\w*|defects?)\b/i.test(c.query)
    ? 'bug'
    : undefined;
  const priority = pick('priority');
  const priorities = priority === 'urgent_high' ? ['urgent', 'high'] : priority ? [priority] : undefined;
  const overdue = yes('overdue') >= SHOW_AT;
  const range = pick('when') as DateRange | undefined;
  const field = (pick('date_field') as DateField | undefined) || (status === 'done' ? 'finished' : 'created');
  const mood = pick('mood') as Mood | undefined;
  const peopleRole = pick('people_role');
  const projectStatus = pick('project_status') as 'active' | 'finished' | undefined;
  const searchKind = pick('search_kind') as 'doc' | 'message' | 'comment' | undefined;
  const topic = yes('has_topic') >= SHOW_AT ? topicWords(c.query, { uid: c.userId, people: c.people, teams: c.teams, projects: c.projects }) : '';

  const candidates: { w: HomeWidget; p: number }[] = [];
  const add = (w: HomeWidget, p: number) => {
    if (allowedWidget(w, c.perms)) candidates.push({ w, p });
  };

  add(
    {
      kind: 'tasks',
      q: {
        statuses: statuses || (overdue ? OPEN_STATUSES : undefined),
        types: typePick ? [typePick] : undefined,
        assigneeIds: person && role !== 'creator' ? [person] : undefined,
        creatorIds: person && role === 'creator' ? [person] : undefined,
        unassigned: (yes('unassigned') >= SHOW_AT && !person) || undefined,
        teamIds: ids(team),
        projectIds: ids(project),
        priorities,
        overdue: overdue || undefined,
        date: range && (field === 'due' ? DUE_RANGES.includes(range) : PAST_RANGES.includes(range)) ? { field, range } : undefined,
        text: topic || undefined,
      },
    },
    yes('show_tasks')
  );
  add(
    {
      kind: 'reports',
      q: {
        range: range && PAST_RANGES.includes(range) ? range : 'last_7_days',
        personIds: ids(person),
        teamIds: ids(team),
        projectIds: ids(project),
        moods: mood ? [mood] : undefined,
        // "Blocked" reports already have blockers: no second control saying so.
        withBlockers: (mood !== 'blocked' && yes('with_blockers') >= SHOW_AT) || undefined,
        text: topic || undefined,
      },
    },
    yes('show_reports')
  );
  add({ kind: 'people', q: { teamIds: ids(team), projectIds: ids(project), roles: peopleRole ? [peopleRole] : undefined } }, yes('show_people'));
  add(
    {
      kind: 'projects',
      q: {
        teamIds: ids(team),
        leadIds: person && role === 'lead' ? [person] : undefined,
        memberIds: person && role !== 'lead' ? [person] : undefined,
        status: projectStatus,
      },
    },
    yes('show_projects')
  );
  add(
    { kind: 'teams', q: { leadIds: person && role === 'lead' ? [person] : undefined, memberIds: person && role !== 'lead' ? [person] : undefined } },
    yes('show_teams')
  );
  add({ kind: 'search', text: c.query, kinds: searchKind ? [searchKind] : undefined }, yes('show_search'));
  for (const s of sectionsFor(c.perms.role)) add({ kind: 'section', id: s.id as SectionId }, yes(`section_${s.id}`));
  for (const action of HOME_ACTIONS) {
    const p = yes(`do_${action}`);
    if (!p) continue;
    if (action === 'create_todo') {
      add({ kind: 'action', action, task: { title: createTitleOf(c.query) } }, p);
      continue;
    }
    add(
      action === 'create_task'
        ? {
            kind: 'action',
            action,
            task: {
              type: typePick || 'feature',
              // The person's own words, never generated.
              title: createTitleOf(c.query),
              assigneeId: person && role !== 'creator' ? person : null,
              // Only a team or project whose whole name was typed ("pilot" is not "RT23 Pilot demo").
              departmentId: typed(c.teams, team),
              projectId: typed(c.projects, project),
            },
          }
        : { kind: 'action', action },
      p
    );
  }
  const page = pick('which_page') as HomePage | undefined;
  if (page) add({ kind: 'page', page }, yes('open_page'));
  if (c.perms.canUseGodsEye) add({ kind: 'ask', question: c.query }, yes('ask_godseye'));

  candidates.sort((x, y) => y.p - x.p);
  let widgets = candidates.filter((x) => x.p >= SHOW_AT).map((x) => x.w);
  // A question for GodsEye is answered there: only its button, after any section that shows the facts.
  if (widgets[0]?.kind === 'ask') {
    const sections = widgets.filter((w) => w.kind === 'section');
    return { widgets: [...sections, widgets[0]].slice(0, MAX_WIDGETS), confidence: 'high', source: 'ai' };
  }
  // A list already shows the place: no "Open …" button under it.
  if (widgets.some((w) => LISTS.has(w.kind))) widgets = widgets.filter((w) => w.kind !== 'page');
  widgets = widgets.slice(0, MAX_WIDGETS);
  // Unsure about everything: the likeliest one, or a plain search.
  if (!widgets.length) widgets = candidates[0] && candidates[0].p >= 0.2 ? [candidates[0].w] : [{ kind: 'search', text: c.query }];
  return { widgets, confidence: 'high', source: 'ai' };
}

/**
 * The catalog of sections: every named list the app shows ("Needs you",
 * "Today", "Stuck", …) is defined here once.
 *
 * Each section says:
 *   - what it means, in plain words (the search AI reads this),
 *   - example questions it answers (the search rules and the check in
 *     catalog.test.ts use them),
 *   - who may see it,
 *   - how its items are found, from the person's own data only.
 *
 * Home shows the sections that have a `home` place. Search can show any of
 * them: the rules match `phrases`, and the AI is offered every section with
 * its meaning and examples. A new section added here is on both at once; the
 * check fails if its examples don't bring it up.
 *
 * Pure: no React, no network. Runs in the browser, on the server and in tests.
 */
import {
  buildHome,
  firstLine,
  latestReportPerPerson,
  namesFor,
  visibleReportsFor,
  type HomeData,
  type HomeInput,
  type HomeItem,
  type HomeRole,
} from '../home/selectors';

export const SECTION_IDS = ['needs_you', 'stuck', 'today', 'last_day', 'ahead'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export type SectionInput = HomeInput & {
  /** Projects the person can see. */
  projects?: any[];
};

export type SectionItem = HomeItem & {
  /** A project row: opens the project. */
  projectId?: string;
  /** The heading this row sits under, in the order first met (a team, or a kind of item). */
  group?: string;
};

export type SectionResult = {
  /** The section's heading. */
  title: string;
  items: SectionItem[];
  /** A line under the rows that opens another section. */
  more?: { label: string; section: SectionId };
};

export type SectionContext = {
  input: SectionInput;
  /** Worked out once, shared by every section. */
  home: HomeData;
};

export type SectionDef = {
  id: SectionId;
  /** Its heading, the app's own words. */
  name: string;
  /** What it holds, in plain words, for the search AI. */
  meaning: string;
  /** Questions it answers. Each must bring this section up (catalog.test.ts). */
  examples: string[];
  /** Instant matches for the search rules, on lower-case words. */
  phrases: RegExp[];
  /** Who may see it. Its items are always only what that person may see. */
  roles: HomeRole[];
  /** Shown when there is nothing. */
  empty: string;
  /** Rows show the team unless they are already grouped by it. */
  showTeam: boolean;
  build: (c: SectionContext) => SectionResult;
  /** On Home: where, and what (Home can leave out what another of its sections shows). */
  home?: { order: number; build: (c: SectionContext) => SectionResult; empty: string };
};

const ALL_ROLES: HomeRole[] = ['manager', 'lead', 'member'];
const OPEN = (status: string) => status !== 'done' && status !== 'canceled';
const deptOf = (x: any): string | null => x?.department_id || x?.departmentId || null;

/** The tasks a section may list: everything for the CEO, the led teams' and their own for a lead, their own for a member. */
function inScope(i: any, input: SectionInput): boolean {
  if (input.role === 'manager') return true;
  if (input.uid && i.assignee_id === input.uid) return true;
  const dept = deptOf(i);
  return input.role === 'lead' && Boolean(dept) && input.ledTeamIds.includes(dept!);
}

/** The reports a section may list, by the same rule. */
function reportsInScope(input: SectionInput): any[] {
  return visibleReportsFor(input).filter(
    (r) =>
      input.role === 'manager' ||
      r.user_id === input.uid ||
      (input.role === 'lead' && Boolean(r.department_id) && input.ledTeamIds.includes(r.department_id))
  );
}

function dueLabel(day: string | null | undefined, today: string): string | undefined {
  if (!day) return undefined;
  if (day < today) return 'Overdue';
  if (day === today) return 'Due today';
  const [y, m, d] = day.split('-').map(Number);
  return `Due ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d, 12)))}`;
}

const blockedTasksLine = (n: number) => `${n} blocked ${n === 1 ? 'task is' : 'tasks are'} with ${n === 1 ? 'its team lead' : 'their team leads'}`;

// --- The sections -------------------------------------------------------------------------

const needsYou: SectionDef = {
  id: 'needs_you',
  name: 'Needs you',
  meaning:
    'Things waiting for the person searching to act on: work waiting for their review, their own late, urgent or blocked work, critical bugs, urgent work nobody owns, and reports from people who are stuck that only they can help with.',
  examples: ['What needs you today?', 'what needs me', 'what is waiting on me', 'what needs my attention today', 'anything waiting for me'],
  phrases: [/\bneeds? (me|you|my|your)\b(?! (review|approval))/, /\bwaiting (on|for) (me|you)\b/, /\b(my|your) attention\b/],
  roles: ALL_ROLES,
  empty: 'Nothing needs you right now.',
  showTeam: true,
  build: ({ input, home }) => ({
    title: 'Needs you',
    items: home.allNeeds,
    ...(input.role === 'manager' && home.blockedWithLeads > 0 ? { more: { label: blockedTasksLine(home.blockedWithLeads), section: 'stuck' as const } } : {}),
  }),
  home: {
    order: 2,
    empty: 'Nothing needs you right now.',
    // Your own work due today is on Home's "Today" instead.
    build: ({ input, home }) => ({
      title: 'Needs you',
      items: home.needs,
      ...(input.role === 'manager' && home.blockedWithLeads > 0 ? { more: { label: blockedTasksLine(home.blockedWithLeads), section: 'stuck' as const } } : {}),
    }),
  },
};

const stuck: SectionDef = {
  id: 'stuck',
  name: 'Stuck',
  meaning:
    'Where work is stuck: blocked tasks and people whose latest report says they are blocked or at risk, grouped by team, each with the reason they gave.',
  examples: ['which team is stuck, and on what?', 'who is stuck', 'what is blocking us', 'where are we stuck', 'which teams are blocked'],
  phrases: [
    /\b(who|whos|which teams?|what teams?|where)\b[^?]*\b(stuck|blocked)\b/,
    /\bwhat('s| is)? (blocking|holding (us |them |the team )?(up|back))\b/,
    /\bstuck on what\b/,
  ],
  roles: ALL_ROLES,
  empty: 'Nothing is stuck.',
  showTeam: false,
  build: ({ input }) => {
    const { who, team, issueTeam } = namesFor(input);
    const items: SectionItem[] = (input.issues || [])
      .filter((i) => i.status === 'blocked' && inScope(i, input))
      .map((i) => ({
        key: `stuck-${i.id}`,
        mark: 'risk' as const,
        title: String(i.title || '').trim() || 'Untitled task',
        who: who(i.assignee_id) || 'No owner',
        whoId: i.assignee_id || null,
        team: issueTeam(i),
        flag: 'Blocked',
        reason: 'blocked',
        ...(input.blockedNotes?.[i.id] ? { note: input.blockedNotes[i.id] } : {}),
        side: 'Task',
        issueId: i.id,
      }));
    for (const r of latestReportPerPerson(reportsInScope(input))) {
      if (r.mood !== 'blocked' && r.mood !== 'at_risk') continue;
      const blocker = firstLine(r.blockers);
      // One problem, one row: someone whose task is already listed as blocked is stuck on that.
      // Their report adds its words to the task when the task has none of its own.
      const task = items.find((n) => n.issueId && n.whoId === r.user_id);
      if (task) {
        if (!task.note && blocker) task.note = blocker;
        continue;
      }
      items.push({
        key: `stuck-report-${r.id}`,
        mark: 'risk',
        title: blocker || firstLine(r.done_summary) || 'No details given',
        who: who(r.user_id),
        whoId: r.user_id || null,
        team: team(r.department_id),
        flag: r.mood === 'blocked' ? 'Blocked' : 'At risk',
        reason: r.mood === 'blocked' ? 'blocked' : 'at risk',
        side: 'Report',
        report: r,
      });
    }
    // By team (no team last), blocked before at risk.
    const rank = (n: SectionItem) => (n.flag === 'Blocked' ? 0 : 1);
    items.sort((a, b) => (a.team ? 0 : 1) - (b.team ? 0 : 1) || String(a.team || '').localeCompare(String(b.team || '')) || rank(a) - rank(b));
    return { title: 'Stuck', items: items.map((n) => ({ ...n, group: n.team || 'No team' })) };
  },
};

const today: SectionDef = {
  id: 'today',
  name: 'Today',
  meaning: 'The person’s own day: their tasks due today and the plan they wrote for today in their last report.',
  examples: ['my day', 'what is my plan for today', 'what is on my plate today', 'what am i doing today'],
  phrases: [/\bmy day\b/, /\b(my|your) plan (for )?today\b/, /\bplan for today\b/, /\bon (my|your) plate\b/, /\bwhat (am i|are you) (doing|working on) today\b/, /\btoday'?s plan\b/],
  roles: ALL_ROLES,
  empty: 'Nothing planned for today.',
  showTeam: true,
  build: ({ home }) => ({ title: 'Today', items: [...home.todayTasks, ...home.planned] }),
  home: { order: 1, empty: 'Nothing planned for today.', build: ({ home }) => ({ title: 'Today', items: [...home.todayTasks, ...home.planned] }) },
};

const lastDay: SectionDef = {
  id: 'last_day',
  name: 'Yesterday',
  meaning: 'What happened on the last working day: tasks finished and what people reported they did.',
  examples: ['what happened yesterday', 'what got done yesterday', 'what did the team finish yesterday', 'what happened'],
  phrases: [/\bwhat happened\b/, /\bwhat (got|was|were) (done|finished|completed)\b/, /\bwhat did (we|the team|the company|everyone|people|my team) (do|finish|get done|complete)\b/],
  roles: ALL_ROLES,
  empty: 'Nothing was finished or reported.',
  showTeam: true,
  build: ({ home }) => ({ title: home.lastDayLabel, items: home.yesterday }),
};

const ahead: SectionDef = {
  id: 'ahead',
  name: 'Ahead',
  meaning:
    'What the company is working toward next: its active projects and the important work coming up (urgent or high-priority tasks that are not bugs and not finished).',
  examples: ['What is the company betting on next?', 'what is next for the company', 'what is coming up', 'what are we working toward', 'roadmap'],
  phrases: [
    /\bbett?(ing)? on\b/,
    /\bwhat('s| is) (next|coming up|ahead)\b/,
    /\bcoming up\b/,
    /\bupcoming\b/,
    /\broadmap\b/,
    /\bworking towards?\b/,
  ],
  roles: ALL_ROLES,
  empty: 'No active projects or important work coming up.',
  showTeam: true,
  build: ({ input, home }) => {
    const { who, team, issueTeam } = namesFor(input);
    const issues = input.issues || [];
    const projects: SectionItem[] = (input.projects || [])
      .filter((p) => p?.id && p.status !== 'completed' && p.status !== 'canceled' && p.status !== 'archived')
      .map((p) => {
        const open = issues.filter((i) => (i.project_id || i.projectId) === p.id && OPEN(i.status)).length;
        return {
          key: `ahead-project-${p.id}`,
          mark: 'plan' as const,
          title: String(p.name || '').trim() || 'Untitled project',
          who: p.lead_id ? who(p.lead_id) : null,
          whoId: p.lead_id || null,
          team: team(p.department_id),
          ...(firstLine(p.description) ? { note: firstLine(p.description, 120) } : {}),
          side: `${open} open`,
          projectId: p.id,
          group: 'Active projects',
        };
      });
    const priority = (i: any) => (i.priority === 'urgent' ? 0 : 1);
    const work: SectionItem[] = issues
      .filter(
        (i) =>
          inScope(i, input) &&
          OPEN(i.status) &&
          i.status !== 'blocked' &&
          i.status !== 'in_review' &&
          (i.issue_type || 'feature') !== 'bug' &&
          (i.priority === 'urgent' || i.priority === 'high')
      )
      .sort((a, b) => priority(a) - priority(b) || String(a.due_date || '9999').localeCompare(String(b.due_date || '9999')))
      .map((i) => ({
        key: `ahead-task-${i.id}`,
        mark: 'plan' as const,
        title: String(i.title || '').trim() || 'Untitled task',
        who: who(i.assignee_id) || 'No owner',
        whoId: i.assignee_id || null,
        team: issueTeam(i),
        ...(i.priority === 'urgent' ? { flag: 'Urgent' } : {}),
        side: dueLabel(i.due_date, home.today),
        issueId: i.id,
        group: 'Important work coming up',
      }));
    return { title: 'Ahead', items: [...projects, ...work] };
  },
};

/** Every section, in the order the search rules try them (the most specific phrases first). */
export const SECTIONS: SectionDef[] = [needsYou, stuck, today, lastDay, ahead];

export const sectionById = (id: string): SectionDef | undefined => SECTIONS.find((s) => s.id === id);

/** The sections this person may see. */
export const sectionsFor = (role?: HomeRole | null): SectionDef[] => (role ? SECTIONS.filter((s) => s.roles.includes(role)) : SECTIONS);

/** Home's sections, in order. */
export const homeSections = (role: HomeRole) =>
  sectionsFor(role)
    .filter((s) => s.home)
    .sort((a, b) => a.home!.order - b.home!.order);

/** The first section whose phrases match these words (lower case), if any. */
export function matchSection(words: string, role?: HomeRole | null): SectionDef | null {
  const lower = words.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  return sectionsFor(role).find((s) => s.phrases.some((re) => re.test(lower))) || null;
}

/** Works out the shared data once; pass it to `runSection`. */
export function sectionContext(input: SectionInput): SectionContext {
  return { input, home: buildHome(input) };
}

export function runSection(id: SectionId, c: SectionContext, where: 'search' | 'home' = 'search'): SectionResult {
  const def = sectionById(id);
  if (!def || !def.roles.includes(c.input.role)) return { title: def?.name || '', items: [] };
  return where === 'home' && def.home ? def.home.build(c) : def.build(c);
}

/** The words that bring a section up in search: its first example. */
export const searchWordsFor = (id: SectionId): string => sectionById(id)?.examples[0] || '';

/**
 * True when every task a list would show is already a row in one of these sections.
 * Search then hides the list: the section says the same thing with more (why, who, when).
 * An empty list is not a repeat; it has its own empty rules.
 */
export function repeatsSections(taskIds: string[], results: SectionResult[]): boolean {
  if (!taskIds.length) return false;
  const shown = new Set<string>();
  for (const r of results) for (const item of r.items) if (item.issueId) shown.add(item.issueId);
  return taskIds.every((id) => shown.has(id));
}

// --- Understanding by meaning ------------------------------------------------------------------
//
// When the rules are unsure, the words are compared in meaning (gte-small, in the search-embed
// Edge Function) with every section's example questions. These limits were set on real
// questions: the clear ones ("where is the company heading?", "any blockers?", "what did we ship
// yesterday", "who is waiting for my reply", "anything urgent for me") scored 0.884 to 0.921 and
// led the next section by 0.06 or more; plain searches ("show me the plates dataset", "GPU budget",
// "tasks due today") stayed under 0.88 or within 0.05 of a second section. Anything in between is
// a close call, and Gemini decides it.

/** The closest section must be at least this close… */
export const MEANING_SURE = 0.88;
/** …and this much closer than the next one… */
export const MEANING_GAP = 0.05;
/**
 * …unless it is this close: then it wins even with a close second ("things i nned to finish
 * today?": Today 0.903, Needs you 0.884; both would list the same task). Plain searches stayed
 * under it: "tasks i created today" 0.894, "tasks due today" 0.879, "show me the plates dataset" 0.851.
 */
export const MEANING_STRONG = 0.9;

export type MeaningScore = { id: string; score: number };

/** What search sends to be understood: each section this person may see, with its example questions. */
export function meaningIntents(role?: HomeRole | null): { id: SectionId; examples: string[] }[] {
  return sectionsFor(role).map((s) => ({ id: s.id, examples: s.examples }));
}

/** The section the meaning clearly points to, or null for a close call (Gemini decides) or no match. */
export function pickByMeaning(scores: MeaningScore[] | null | undefined, role?: HomeRole | null): SectionId | null {
  if (!scores?.length) return null;
  const allowed = new Set<string>(sectionsFor(role).map((s) => s.id));
  const ranked = scores.filter((s) => allowed.has(s.id) && Number.isFinite(s.score)).sort((a, b) => b.score - a.score);
  const [first, second] = ranked;
  if (!first || first.score < MEANING_SURE) return null;
  if (second && first.score < MEANING_STRONG && first.score - second.score < MEANING_GAP) return null;
  return first.id as SectionId;
}

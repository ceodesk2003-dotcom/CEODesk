/**
 * What Home shows, worked out from real records only: tasks (issues) and EOD
 * reports the person is allowed to see. Nothing here is invented; an empty
 * list means there was nothing to show.
 *
 * Pure functions, so they behave the same in the browser and in tests.
 */

import { isOnLocalDate, localDate } from '../dates';

export type HomeRole = 'manager' | 'lead' | 'member';

export type HomeItem = {
  key: string;
  /** done = finished task, reported = from an EOD report, risk = needs attention, plan = planned work, mine = assigned to you */
  mark: 'done' | 'reported' | 'risk' | 'plan';
  title: string;
  who: string | null;
  /** The person's id, for their photo. */
  whoId?: string | null;
  team: string | null;
  /** A short red word in front of the facts, e.g. "Blocked". */
  flag?: string;
  /** Why it needs attention, as words that fit "… is {reason}". Needs only. */
  reason?: string;
  side?: string;
  issueId?: string;
  report?: any;
};

/** Why something needs attention. */
export type NeedCategory =
  | 'blocked'
  | 'at_risk'
  | 'critical_bug'
  | 'high_bug'
  | 'overdue'
  | 'due_today'
  | 'urgent'
  | 'urgent_no_owner';

export type NeedFact = {
  kind: 'task' | 'report';
  category: NeedCategory;
  /** Task title without tags, or the first point of the report. */
  title: string;
  who: string | null;
  yours: boolean;
  noOwner: boolean;
};

/** Everything the briefing sentence may say. It says nothing else. */
export type HomeFacts = {
  firstName: string;
  role: HomeRole;
  lastDayLabel: string;
  doneCount: number;
  doneByYou: number;
  doneByTeam: { team: string; count: number }[];
  /** People who sent a report about the last day, and whether you were one. */
  reporters: number;
  youReported: boolean;
  needsCount: number;
  first: NeedFact | null;
  rest: Pick<NeedFact, 'kind' | 'category' | 'yours'>[];
  plannedCount: number;
  yourPlan: string | null;
};

export type HomeData = {
  today: string;
  lastDay: string;
  lastDayLabel: string;
  yesterday: HomeItem[];
  needs: HomeItem[];
  planned: HomeItem[];
  facts: HomeFacts;
};

type Input = {
  issues: any[];
  reports: any[];
  members: any[];
  departments: any[];
  uid: string | null;
  firstName: string;
  timeZone: string;
  role: HomeRole;
  /** Teams the person belongs to, and the ones they lead. */
  teamIds: string[];
  ledTeamIds: string[];
  now?: Date;
};

const OPEN = (status: string) => status !== 'done' && status !== 'canceled';

export function firstLine(text: string | null | undefined, max = 140): string {
  const line = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s\-*•\d.)]+/, '').trim())
    .find(Boolean) || '';
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
}

/** A title for a sentence: without leading tags like "[P0]" or "[Backend]". */
export function sentenceTitle(title: string): string {
  const clean = title
    .replace(/^\s*(\[[^\]]*\]\s*)+/, '') // [P0] [Backend]
    .replace(/^\s*[A-Z]{3,}:\s*/, '') // CRITICAL:
    .trim();
  return clean || title.trim();
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function dayLabel(day: string, yesterday: string, timeZone: string): string {
  if (day === yesterday) return 'Yesterday';
  const [y, m, d] = day.split('-').map(Number);
  // Noon UTC never crosses a date line for a weekday name.
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

export function buildHome(input: Input): HomeData {
  const { issues, reports, members, departments, uid, timeZone, role, teamIds, ledTeamIds } = input;
  const now = input.now || new Date();
  const today = localDate(timeZone, 0, now);
  const yesterday = localDate(timeZone, -1, now);

  // Two people can share a name; the label tells them apart.
  // Plain names: rows show the face and hovering says the job title.
  const nameOf = new Map<string, string>();
  for (const m of members || []) if (m?.uid) nameOf.set(m.uid, (m.name || '').trim() || (m.email ? String(m.email).split('@')[0] : 'Someone'));
  const teamOf = new Map<string, string>();
  for (const d of departments) if (d?.id) teamOf.set(d.id, d.name);

  const who = (id?: string | null) => (id ? (id === uid ? 'You' : nameOf.get(id) || 'Someone') : null);
  const team = (id?: string | null) => (id ? teamOf.get(id) || null : null);
  const issueTeam = (i: any) => team(i.department_id || i.departmentId);

  // Reports this person may see on Home: everyone's for managers, their teams' (and their own) otherwise.
  const visibleReports = reports.filter(
    (r) => role === 'manager' || r.user_id === uid || (r.department_id && teamIds.includes(r.department_id))
  );

  // --- The last working day -------------------------------------------------
  // "Yesterday", or the most recent day with activity in the last four (so a
  // Monday shows Friday rather than an empty Sunday).
  const finishedOn = (day: string) =>
    issues.filter((i) => i.status === 'done' && i.completed_at && isOnLocalDate(i.completed_at, day, timeZone));
  let lastDay = yesterday;
  for (let back = 1; back <= 4; back++) {
    const day = localDate(timeZone, -back, now);
    if (finishedOn(day).length || visibleReports.some((r) => r.report_date === day && firstLine(r.done_summary))) {
      lastDay = day;
      break;
    }
  }
  const lastDayLabel = dayLabel(lastDay, yesterday, timeZone);

  // --- What happened ----------------------------------------------------------
  const doneIssues = finishedOn(lastDay).sort(
    (a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
  );
  const doneTitles = new Set(doneIssues.map((i) => normalize(i.title || '')));
  const yesterdayItems: HomeItem[] = [
    ...doneIssues.map((i) => ({
      key: `done-${i.id}`,
      mark: 'done' as const,
      title: String(i.title || '').trim() || 'Untitled task',
      who: who(i.assignee_id),
      whoId: i.assignee_id || null,
      team: issueTeam(i),
      side: 'Task done',
      issueId: i.id,
    })),
    ...visibleReports
      .filter((r) => r.report_date === lastDay && firstLine(r.done_summary))
      // A report line that just repeats a finished task's title adds nothing.
      .filter((r) => !doneTitles.has(normalize(firstLine(r.done_summary))))
      .map((r) => ({
        key: `reported-${r.id}`,
        mark: 'reported' as const,
        title: firstLine(r.done_summary),
        who: who(r.user_id),
        whoId: r.user_id || null,
        team: team(r.department_id),
        side: 'Reported',
        report: r,
      })),
  ];

  // --- What needs attention ---------------------------------------------------
  const needsScope = (i: any) => {
    if (role === 'manager') return true;
    if (i.assignee_id === uid) return true;
    const dept = i.department_id || i.departmentId;
    return role === 'lead' && Boolean(dept) && ledTeamIds.includes(dept);
  };

  const issueNeeds: (HomeItem & { rank: number; due: string })[] = [];
  for (const i of issues) {
    if (!OPEN(i.status) || !needsScope(i)) continue;
    const mine = i.assignee_id === uid;
    const due: string | null = i.due_date || null;
    const overdue = Boolean(due && due < today);
    const dueToday = due === today;
    const blocked = i.status === 'blocked';
    const severeBug = i.issue_type === 'bug' && (i.severity === 'critical' || i.severity === 'high');
    const urgentNoOwner = i.priority === 'urgent' && !i.assignee_id;

    let rank = -1;
    let flag: string | undefined;
    let reason = '';
    if (mine && (blocked || overdue || dueToday || i.priority === 'urgent' || (severeBug && i.severity === 'critical'))) {
      rank = 0;
      [flag, reason] = blocked
        ? ['Blocked', 'blocked']
        : i.severity === 'critical' && severeBug
          ? ['Critical bug', 'a critical bug']
          : overdue
            ? ['Overdue', 'overdue']
            : dueToday
              ? ['Due today', 'due today']
              : ['Urgent', 'urgent'];
    } else if (blocked) {
      rank = 1;
      [flag, reason] = ['Blocked', 'blocked'];
    } else if (severeBug && i.severity === 'critical') {
      rank = 2;
      [flag, reason] = ['Critical bug', 'a critical bug'];
    } else if (urgentNoOwner) {
      rank = 3;
      [flag, reason] = ['Urgent', 'urgent and has no owner'];
    } else if (severeBug) {
      rank = 4;
      [flag, reason] = ['High-severity bug', 'a high-severity bug'];
    }
    if (rank < 0) continue;

    issueNeeds.push({
      key: `need-${i.id}`,
      mark: 'risk',
      title: String(i.title || '').trim() || 'Untitled task',
      who: who(i.assignee_id) || 'No owner',
      whoId: i.assignee_id || null,
      team: issueTeam(i),
      flag,
      reason,
      side: mine ? (overdue ? 'Overdue' : dueToday ? 'Due today' : 'Yours') : !i.assignee_id ? 'No owner' : overdue ? 'Overdue' : dueToday ? 'Due today' : undefined,
      issueId: i.id,
      rank,
      due: due || '9999-12-31',
    });
  }
  issueNeeds.sort((a, b) => a.rank - b.rank || a.due.localeCompare(b.due));

  // Each person's latest report (of the week loaded) that says they're stuck.
  // It stays here until they file a newer one, so a Friday "blocked" is still
  // on Monday's Home.
  const latestByPerson = new Map<string, any>();
  for (const r of visibleReports) {
    const prev = latestByPerson.get(r.user_id);
    if (!prev || r.report_date > prev.report_date) latestByPerson.set(r.user_id, r);
  }
  const reportNeeds: HomeItem[] = [];
  for (const r of latestByPerson.values()) {
    if (r.mood !== 'blocked' && r.mood !== 'at_risk') continue;
    if (role === 'member' && r.user_id !== uid) continue;
    reportNeeds.push({
      key: `report-risk-${r.id}`,
      mark: 'risk',
      title: firstLine(r.blockers) || firstLine(r.done_summary) || 'No details given',
      who: who(r.user_id),
      whoId: r.user_id || null,
      team: team(r.department_id),
      flag: r.mood === 'blocked' ? 'Blocked' : 'At risk',
      reason: r.mood === 'blocked' ? 'blocked' : 'at risk',
      side: r.report_date === today ? 'From report' : `Report, ${dayLabel(r.report_date, yesterday, timeZone)}`,
      report: r,
    });
  }

  // Your own report first, then "blocked" before "at risk", newest first.
  reportNeeds.sort(
    (a, b) =>
      Number(b.who === 'You') - Number(a.who === 'You') ||
      Number(b.flag === 'Blocked') - Number(a.flag === 'Blocked') ||
      String(b.report?.report_date).localeCompare(String(a.report?.report_date))
  );

  // Your own items first, then blocked work and stuck reports, then bugs and the rest.
  const needs: HomeItem[] = [
    ...issueNeeds.filter((n) => n.rank <= 1),
    ...reportNeeds,
    ...issueNeeds.filter((n) => n.rank > 1),
  ].map(({ rank, due, ...item }: any) => item);

  // --- What's planned ----------------------------------------------------------
  // Each person's most recent report before today: its "next" is today's plan.
  const planFrom = localDate(timeZone, -4, now);
  const latestBeforeToday = new Map<string, any>();
  for (const r of visibleReports) {
    if (r.report_date >= today || r.report_date < planFrom || !firstLine(r.next_summary)) continue;
    const prev = latestBeforeToday.get(r.user_id);
    if (!prev || r.report_date > prev.report_date) latestBeforeToday.set(r.user_id, r);
  }
  const planned: HomeItem[] = Array.from(latestBeforeToday.values())
    .sort((a, b) => (a.user_id === uid ? -1 : b.user_id === uid ? 1 : 0))
    .map((r) => ({
      key: `plan-${r.id}`,
      mark: 'plan' as const,
      title: firstLine(r.next_summary),
      who: who(r.user_id),
      whoId: r.user_id || null,
      team: team(r.department_id),
      side: 'Planned',
      report: r,
    }));

  // --- Facts for the briefing ----------------------------------------------------
  const byTeam = new Map<string, number>();
  for (const i of doneIssues) {
    const t = issueTeam(i);
    if (t) byTeam.set(t, (byTeam.get(t) || 0) + 1);
  }
  const reportersOnLastDay = new Set(
    visibleReports.filter((r) => r.report_date === lastDay && firstLine(r.done_summary)).map((r) => r.user_id)
  );
  const toFact = (n: HomeItem): NeedFact => ({
    kind: n.report ? 'report' : 'task',
    category: categoryOf(n),
    title: n.report ? reportPoint(n.title) : sentenceTitle(n.title),
    who: n.who === 'No owner' ? null : n.who,
    yours: n.who === 'You',
    noOwner: n.who === 'No owner',
  });
  const yourPlan = planned.find((p) => p.who === 'You');

  return {
    today,
    lastDay,
    lastDayLabel,
    yesterday: yesterdayItems,
    needs,
    planned,
    facts: {
      firstName: input.firstName,
      role,
      lastDayLabel,
      doneCount: doneIssues.length,
      doneByYou: doneIssues.filter((i) => uid && i.assignee_id === uid).length,
      doneByTeam: Array.from(byTeam.entries())
        .map(([t, count]) => ({ team: t, count }))
        .sort((a, b) => b.count - a.count),
      reporters: reportersOnLastDay.size,
      youReported: Boolean(uid && reportersOnLastDay.has(uid)),
      needsCount: needs.length,
      first: needs[0] ? toFact(needs[0]) : null,
      rest: needs.slice(1).map((n) => ({
        kind: n.report ? ('report' as const) : ('task' as const),
        category: categoryOf(n),
        yours: n.who === 'You',
      })),
      plannedCount: planned.length,
      yourPlan: yourPlan ? reportPoint(yourPlan.title) : null,
    },
  };
}

function categoryOf(n: HomeItem): NeedCategory {
  switch (n.flag) {
    case 'Blocked':
      return 'blocked';
    case 'At risk':
      return 'at_risk';
    case 'Critical bug':
      return 'critical_bug';
    case 'High-severity bug':
      return 'high_bug';
    case 'Overdue':
      return 'overdue';
    case 'Due today':
      return 'due_today';
    default:
      return n.who === 'No owner' ? 'urgent_no_owner' : 'urgent';
  }
}

/** The first point of something a person wrote, ready to sit mid-sentence. */
function reportPoint(text: string): string {
  const whole = sentenceTitle(text).trim();
  // First point, unless that leaves nothing ("; done" → whole text).
  let point = whole.split(/;|\s[—–-]\s/).map((p) => p.trim()).find(Boolean) || whole;
  // "Moderate memory spikes" → "moderate memory spikes"; leaves "API", "PgBouncer" alone.
  if (/^[A-Z][a-z]/.test(point)) point = point[0].toLowerCase() + point.slice(1);
  return point.replace(/[\s.;:,]+$/, '');
}

// --- The briefing: written from the facts by rules, never by a model ---------------

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const num = (n: number) => (n <= 10 ? NUMBERS[n] : String(n));
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const an = (phrase: string) => `${/^[aeiou]/i.test(phrase) ? 'an' : 'a'} ${phrase}`;
const joinList = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
const clean = (s: string) => s.replace(/[\s.;:,]+$/, '');

/** What the first need is, as a noun phrase: "a critical bug that's yours". */
function needPhrase(n: NeedFact): string {
  if (n.kind === 'report') {
    const state = n.category === 'blocked' ? 'blocked' : 'at risk';
    const who = !n.who || n.who === 'Someone' ? 'a former teammate' : n.who;
    return n.yours ? `your own report, which says you're ${state}` : `${who}, who reported being ${state}`;
  }
  const base: Record<NeedCategory, string> = {
    blocked: 'a blocked task',
    at_risk: 'a task at risk',
    critical_bug: 'a critical bug',
    high_bug: 'a high-severity bug',
    overdue: 'an overdue task',
    due_today: 'a task due today',
    urgent: 'an urgent task',
    urgent_no_owner: 'an urgent task with no owner',
  };
  const owner = n.yours
    ? " that's yours"
    : n.noOwner
      ? n.category === 'urgent_no_owner' ? '' : ' with no owner'
      : n.who
        ? ` owned by ${n.who === 'Someone' ? 'someone no longer in the workspace' : n.who}`
        : '';
  return base[n.category] + owner;
}

/** The kind of the other needs, for "Also waiting: …": [one, many]. */
function restNoun(kind: 'task' | 'report', c: NeedCategory): [string, string] {
  if (kind === 'report') return c === 'blocked' ? ['blocked report', 'blocked reports'] : ['at-risk report', 'at-risk reports'];
  const nouns: Record<NeedCategory, [string, string]> = {
    blocked: ['blocked task', 'blocked tasks'],
    at_risk: ['task at risk', 'tasks at risk'],
    critical_bug: ['critical bug', 'critical bugs'],
    high_bug: ['high-severity bug', 'high-severity bugs'],
    overdue: ['overdue task', 'overdue tasks'],
    due_today: ['task due today', 'tasks due today'],
    urgent: ['urgent task', 'urgent tasks'],
    urgent_no_owner: ['urgent task', 'urgent tasks'],
  };
  return nouns[c];
}

function pastSentence(f: HomeFacts): string {
  const yesterday = f.lastDayLabel === 'Yesterday';
  const when = yesterday ? 'yesterday' : `on ${f.lastDayLabel}`;
  const others = f.reporters - (f.youReported ? 1 : 0);

  if (f.doneCount > 0) {
    let s: string;
    let detail = '';
    if (f.doneByYou === f.doneCount) {
      s = `You finished ${f.doneCount === 1 ? 'a task' : `${num(f.doneCount)} tasks`} ${when}`;
    } else {
      s = `${cap(num(f.doneCount))} ${f.doneCount === 1 ? 'task was' : 'tasks were'} finished ${when}`;
      const teams = f.doneByTeam;
      if (f.doneByYou > 0) detail = `, ${num(f.doneByYou)} of them by you`;
      else if (teams.length === 1 && teams[0].count === f.doneCount) detail = ` in ${teams[0].team}`;
      else if (teams.length > 1 && teams[0].count * 2 > f.doneCount) detail = `, most in ${teams[0].team}`;
      else if (teams.length > 1) detail = `, across ${num(teams.length)} teams`;
    }
    // Reports are worth a word only when the sentence still has room.
    const reports = !detail && others > 0 ? `, and ${num(others)} ${others === 1 ? 'teammate' : 'teammates'} sent a report` : '';
    return `${s}${detail}${reports}.`;
  }

  if (f.reporters > 0) {
    if (others === 0) return `No tasks were closed ${when}, but you sent a progress report.`;
    const people = `${num(f.reporters)} ${f.reporters === 1 ? 'person' : 'people'}`;
    return `No tasks were closed ${when}, but ${people} reported progress${f.youReported ? ', you among them' : ''}.`;
  }
  return `${yesterday ? 'Yesterday' : f.lastDayLabel} was quiet, with no tasks closed and no reports.`;
}

function needsSentences(f: HomeFacts): string[] {
  if (!f.first || f.needsCount === 0) {
    const plan = f.yourPlan
      ? ` Your plan for today: ${f.yourPlan}.`
      : f.plannedCount > 0
        ? ` ${cap(num(f.plannedCount))} ${f.plannedCount === 1 ? 'person has' : 'people have'} a plan for today.`
        : '';
    return [`Nothing needs you right now.${plan}`];
  }

  // A blank title adds nothing, so the dash goes too.
  const title = clean(f.first.title);
  const what = title ? `${needPhrase(f.first)} — ${title}` : needPhrase(f.first);
  const lead =
    f.needsCount === 1 ? `One thing needs you: ${what}.` : `${cap(num(f.needsCount))} things need you, most urgently ${what}.`;

  // The rest, grouped by kind in the order they appear.
  // Yours and other people's stay apart: "your blocked report", "two critical bugs".
  const groups = new Map<string, { one: string; many: string; count: number; yours: boolean }>();
  for (const r of f.rest) {
    const [one, many] = restNoun(r.kind, r.category);
    const key = `${r.yours ? 'yours' : 'other'}:${one}`;
    const g = groups.get(key) || { one, many, count: 0, yours: r.yours };
    g.count += 1;
    groups.set(key, g);
  }
  if (!groups.size) return [lead];
  const parts = Array.from(groups.values()).map((g) =>
    g.yours
      ? g.count === 1 ? `your ${g.one}` : `${num(g.count)} ${g.many} of yours`
      : g.count === 1 ? an(g.one) : `${num(g.count)} ${g.many}`
  );
  return [lead, `Also waiting: ${joinList(parts)}.`];
}

/**
 * The briefing under the greeting: what happened on the last working day,
 * then what needs the person. Built from the facts by rules, so every word is
 * true to the data and it shows instantly.
 */
export function plainBriefing(f: HomeFacts): string {
  return [pastSentence(f), ...needsSentences(f)].join(' ');
}

/** The phrase to brighten in a briefing, if it has one. */
export const BRIEFING_HIGHLIGHT = /\b((?:no|one|two|three|four|five|six|seven|eight|nine|ten|\d+) things? needs? you|nothing needs you right now)\b/i;

/**
 * What Home shows, worked out from real records only: tasks (issues) and EOD
 * reports the person is allowed to see. Nothing here is invented; an empty
 * list means there was nothing to show.
 *
 * Pure functions, so they behave the same in the browser and in tests.
 */

import { isOnLocalDate, localDate } from './dates.ts';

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
  /** The person's own words about it, e.g. the blocker from their report. */
  note?: string;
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
  | 'urgent_no_owner'
  | 'review'
  | 'changes_asked';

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
  /** What needs you, without your own tasks due today (those are in `todayTasks`). */
  needs: HomeItem[];
  /** Your own open tasks due today, shown under "Today". */
  todayTasks: HomeItem[];
  /** Everything that needs you, due today included: what the briefing reads. */
  allNeeds: HomeItem[];
  /** Only your own plan for today: other people's plans are theirs, not your priority. */
  planned: HomeItem[];
  /** For the CEO: blocked tasks their team leads are handling, not listed on Home (searchable). */
  blockedWithLeads: number;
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
  /** Projects the person is on or leads (or that belong to a team they lead). */
  projectIds?: string[];
  /** What the reviewer asked to change, per task (its latest "Changes asked: …" comment). */
  reviewNotes?: Record<string, string>;
  /** Why each blocked task is blocked, per task (its latest "Blocked: …" comment). */
  blockedNotes?: Record<string, string>;
  now?: Date;
};

export type HomeInput = Input;

/** Names for people and teams as Home shows them: "You" for the person, plain names otherwise. */
export function namesFor(input: Pick<Input, 'members' | 'departments' | 'uid'>) {
  const nameOf = new Map<string, string>();
  for (const m of input.members || []) if (m?.uid) nameOf.set(m.uid, (m.name || '').trim() || (m.email ? String(m.email).split('@')[0] : 'Someone'));
  const teamOf = new Map<string, string>();
  for (const d of input.departments || []) if (d?.id) teamOf.set(d.id, d.name);
  const who = (id?: string | null) => (id ? (id === input.uid ? 'You' : nameOf.get(id) || 'Someone') : null);
  const team = (id?: string | null) => (id ? teamOf.get(id) || null : null);
  const issueTeam = (i: any) => team(i.department_id || i.departmentId);
  return { who, team, issueTeam };
}

/** Members of the teams someone leads. */
function ledMembersOf(members: any[], ledTeamIds: string[]): Set<string> {
  return new Set(
    (members || [])
      .filter((m: any) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).some((d: string) => ledTeamIds.includes(d)))
      .map((m: any) => m.uid || m.id)
  );
}

/**
 * Reports this person may see on Home, by the database's rule: everyone's for
 * managers; otherwise your own, the teams you lead, and reports that tick a
 * project you are on. Teammates' other reports are not your work.
 */
export function visibleReportsFor(input: Pick<Input, 'reports' | 'members' | 'uid' | 'role' | 'ledTeamIds' | 'projectIds'>): any[] {
  const { reports, members, uid, role, ledTeamIds } = input;
  const projectIds = input.projectIds || [];
  const ledMemberIds = ledMembersOf(members, ledTeamIds);
  return (reports || []).filter(
    (r) =>
      role === 'manager' ||
      r.user_id === uid ||
      (r.department_id && ledTeamIds.includes(r.department_id)) ||
      ledMemberIds.has(r.user_id) ||
      (r.projectIds || []).some((id: string) => projectIds.includes(id))
  );
}

/** Each person's latest report among these. */
export function latestReportPerPerson(reports: any[]): any[] {
  const latest = new Map<string, any>();
  for (const r of reports) {
    const prev = latest.get(r.user_id);
    if (!prev || r.report_date > prev.report_date) latest.set(r.user_id, r);
  }
  return [...latest.values()];
}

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
  const { issues, members, uid, timeZone, role, ledTeamIds } = input;
  // Who leads each team, so the CEO's list holds only what a lead can't solve.
  const leadsOf = new Map<string, Set<string>>();
  for (const m of members || []) {
    for (const d of m?.leadDepartmentIds || []) {
      if (!leadsOf.has(d)) leadsOf.set(d, new Set());
      leadsOf.get(d)!.add(m.uid || m.id);
    }
  }
  const isLeadAnywhere = (id?: string | null) => Boolean(id) && [...leadsOf.values()].some((s) => s.has(id!));
  const now = input.now || new Date();
  const today = localDate(timeZone, 0, now);
  const yesterday = localDate(timeZone, -1, now);

  // Two people can share a name; the label tells them apart.
  // Plain names: rows show the face and hovering says the job title.
  const { who, team, issueTeam } = namesFor(input);

  const visibleReports = visibleReportsFor(input);

  // A member's Home is their own work only: what they finished and reported,
  // and their own plan. Leads and managers also see their teams.
  const ownOnly = role === 'member';
  const homeReports = ownOnly ? visibleReports.filter((r) => r.user_id === uid) : visibleReports;

  // --- The last working day -------------------------------------------------
  // "Yesterday", or the most recent day with activity in the last four (so a
  // Monday shows Friday rather than an empty Sunday).
  const finishedOn = (day: string) =>
    issues.filter(
      (i) => i.status === 'done' && i.completed_at && (!ownOnly || i.assignee_id === uid) && isOnLocalDate(i.completed_at, day, timeZone)
    );
  let lastDay = yesterday;
  for (let back = 1; back <= 4; back++) {
    const day = localDate(timeZone, -back, now);
    if (finishedOn(day).length || homeReports.some((r) => r.report_date === day && firstLine(r.done_summary))) {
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
    ...homeReports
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
    // Work you gave someone, waiting for your review.
    if (i.reporter_id === uid && i.needs_review && i.status === 'in_review') return true;
    const dept = i.department_id || i.departmentId;
    return role === 'lead' && Boolean(dept) && ledTeamIds.includes(dept);
  };

  const issueNeeds: (HomeItem & { rank: number; due: string })[] = [];
  let blockedWithLeads = 0;
  for (const i of issues) {
    if (!OPEN(i.status) || !needsScope(i)) continue;
    const mine = i.assignee_id === uid;
    const due: string | null = i.due_date || null;
    const overdue = Boolean(due && due < today);
    const dueToday = due === today;
    const blocked = i.status === 'blocked';
    const severeBug = i.issue_type === 'bug' && (i.severity === 'critical' || i.severity === 'high');
    const urgentNoOwner = i.priority === 'urgent' && !i.assignee_id;

    // Review (migration 62): the work waits for the person who gave it, or
    // came back to its owner with changes to make.
    const reviewed = Boolean(i.needs_review && i.assignee_id && i.assignee_id !== i.reporter_id);
    const waitsForMyReview = reviewed && i.status === 'in_review' && i.reporter_id === uid;
    const changesAsked = reviewed && mine && Boolean(i.changes_asked_at) && i.status !== 'in_review';

    let rank = -1;
    let flag: string | undefined;
    let reason = '';
    let note: string | undefined;
    if (waitsForMyReview) {
      rank = 0;
      [flag, reason] = ['Waiting for your review', 'waiting for your review'];
    } else if (changesAsked && !blocked) {
      rank = 0;
      [flag, reason] = ['Changes asked', 'sent back with changes to make'];
      note = input.reviewNotes?.[i.id] || undefined;
    } else if (mine && (blocked || overdue || dueToday || i.priority === 'urgent' || (severeBug && i.severity === 'critical'))) {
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

    // The CEO's Home is what only the CEO can move: their own work and reviews,
    // critical bugs, urgent work nobody owns, and blocked work no lead can
    // unblock (a lead is the one stuck, nobody owns it, or the team has no lead).
    // The rest is the leads' to handle: counted in one line, found by search.
    if (role === 'manager' && rank > 0) {
      const dept = i.department_id || i.departmentId;
      const teamLeads = dept ? leadsOf.get(dept) : undefined;
      const reachesCeo =
        rank === 2 ||
        rank === 3 ||
        (blocked && (!i.assignee_id || !teamLeads?.size || teamLeads.has(i.assignee_id)));
      if (!reachesCeo) {
        if (blocked) blockedWithLeads += 1;
        continue;
      }
    }

    issueNeeds.push({
      key: `need-${i.id}`,
      mark: 'risk',
      title: String(i.title || '').trim() || 'Untitled task',
      who: who(i.assignee_id) || 'No owner',
      whoId: i.assignee_id || null,
      team: issueTeam(i),
      flag,
      reason,
      ...(note ? { note } : blocked && input.blockedNotes?.[i.id] ? { note: input.blockedNotes[i.id] } : {}),
      side: waitsForMyReview ? 'To review' : mine ? (overdue ? 'Overdue' : dueToday ? 'Due today' : 'Yours') : !i.assignee_id ? 'No owner' : overdue ? 'Overdue' : dueToday ? 'Due today' : undefined,
      issueId: i.id,
      rank,
      due: due || '9999-12-31',
    });
  }
  issueNeeds.sort((a, b) => a.rank - b.rank || a.due.localeCompare(b.due));

  // Each person's latest report (of the week loaded) that says they're stuck.
  // It stays here until they file a newer one, so a Friday "blocked" is still
  // on Monday's Home.
  const reportNeeds: HomeItem[] = [];
  for (const r of latestReportPerPerson(visibleReports)) {
    if (r.mood !== 'blocked' && r.mood !== 'at_risk') continue;
    if (role === 'member' && r.user_id !== uid) continue;
    // The CEO hears it from the team leads; a member's report is their lead's to act on.
    if (role === 'manager' && r.user_id !== uid && !isLeadAnywhere(r.user_id)) continue;
    // A lead acts for the teams they lead, the same rule as for tasks above.
    if (role === 'lead' && r.user_id !== uid && !(r.department_id && ledTeamIds.includes(r.department_id))) continue;
    // One problem, one row: a "blocked" report from someone whose task is
    // already listed as blocked adds its words to that task's row.
    // (Its task may already carry its own reason, from its "Blocked: …" comment: then that stays.)
    const blockedTask = r.mood === 'blocked' ? issueNeeds.find((n) => n.flag === 'Blocked' && n.whoId === r.user_id) : null;
    if (blockedTask) {
      if (!blockedTask.note) blockedTask.note = firstLine(r.blockers) || undefined;
      continue;
    }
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
  for (const r of homeReports) {
    if (r.report_date >= today || r.report_date < planFrom || !firstLine(r.next_summary)) continue;
    const prev = latestBeforeToday.get(r.user_id);
    if (!prev || r.report_date > prev.report_date) latestBeforeToday.set(r.user_id, r);
  }
  // Only your own plan: what others planned is theirs to do, not your priority.
  const planned: HomeItem[] = Array.from(latestBeforeToday.values())
    .filter((r) => r.user_id === uid)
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
    homeReports.filter((r) => r.report_date === lastDay && firstLine(r.done_summary)).map((r) => r.user_id)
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

  // Your own work due today belongs to your day, not to what needs attention.
  const isTodayTask = (n: HomeItem) => n.flag === 'Due today' && n.who === 'You';
  const todayTasks = needs.filter(isTodayTask).map(({ flag, reason, ...n }) => ({ ...n, mark: 'plan' as const }));

  return {
    today,
    lastDay,
    lastDayLabel,
    yesterday: yesterdayItems,
    needs: needs.filter((n) => !isTodayTask(n)),
    todayTasks,
    allNeeds: needs,
    planned,
    blockedWithLeads,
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
    case 'Waiting for your review':
      return 'review';
    case 'Changes asked':
      return 'changes_asked';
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

// --- The briefing ---------------------------------------------------------------
// Written each night by the daily-briefings job (supabase/functions/daily-briefings)
// from `briefingInput`, which holds only what Home lists for this person. Home
// shows the stored text with `renderBriefing`.

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

/** Everything the briefing may say, kept small: it is what the model reads. */
export type BriefingInput = {
  /** manager: the whole company; lead: their teams; member: their own work. */
  role: HomeRole;
  /** Tasks finished on the last working day. `top`: up to three, yours first. */
  done: { n: number; you: number; teams: [string, number][]; top: { id: string; what: string }[] };
  /** People who reported on that day, and up to two things they reported that aren't tasks. */
  reports: { n: number; you: boolean; notes: { id: string; who: string; what: string }[] };
  /** What needs the person now, most urgent first. `more` counts the rest by reason. */
  needs: {
    n: number;
    top: { id: string; why: NeedCategory; kind: 'task' | 'report'; what: string; who: string | null }[];
    more: Record<string, number>;
  };
  /** People with a plan for today, and the person's own plan. */
  plans: { n: number; yours: { id: string; what: string } | null };
};

/** What a marked phrase in a briefing points to. */
export type BriefingSource =
  | { type: 'issue'; id: string }
  | { type: 'report'; id: string; uid: string | null; date: string }
  | { type: 'person'; uid: string };

export type BriefingSources = Record<string, BriefingSource>;

/**
 * The model's input, and what each item id in it points to. Items get short
 * ids (t1 for tasks, r1 for reports) that the model uses to mark the words it
 * writes for them; the ids never reach the reader.
 */
export function briefingInput(home: HomeData): { facts: BriefingInput; sources: BriefingSources } {
  const f = home.facts;
  const sources: BriefingSources = {};
  let tasks = 0;
  let reports = 0;
  const ref = (item: HomeItem): string => {
    if (item.issueId) {
      const id = `t${++tasks}`;
      sources[id] = { type: 'issue', id: item.issueId };
      return id;
    }
    const id = `r${++reports}`;
    sources[id] = { type: 'report', id: item.report?.id, uid: item.report?.user_id || null, date: item.report?.report_date || '' };
    return id;
  };

  const doneTasks = home.yesterday.filter((i) => i.mark === 'done');
  const top = [...doneTasks.filter((i) => i.who === 'You'), ...doneTasks.filter((i) => i.who !== 'You')]
    .slice(0, 3)
    .map((i) => ({ id: ref(i), what: clip(sentenceTitle(i.title), 70) }));
  const notes = home.yesterday
    .filter((i) => i.mark === 'reported')
    .slice(0, 2)
    .map((i) => ({ id: ref(i), who: i.who || 'Someone', what: clip(i.title, 80) }));

  const needTop = home.allNeeds.slice(0, 2).map((n) => ({
    id: ref(n),
    why: categoryOf(n),
    kind: (n.report ? 'report' : 'task') as 'task' | 'report',
    what: clip(n.report ? reportPoint(n.title) : sentenceTitle(n.title), 80),
    who: n.who === 'No owner' ? null : n.who,
  }));
  const more: Record<string, number> = {};
  for (const n of home.allNeeds.slice(2)) {
    const key = `${n.who === 'You' ? 'yours ' : ''}${n.report ? 'report ' : ''}${categoryOf(n)}`;
    more[key] = (more[key] || 0) + 1;
  }
  const yourPlan = home.planned.find((p) => p.who === 'You');

  return {
    facts: {
      role: f.role,
      done: {
        n: f.doneCount,
        you: f.doneByYou,
        teams: f.doneByTeam.slice(0, 3).map((t) => [t.team, t.count] as [string, number]),
        top,
      },
      reports: { n: f.reporters, you: f.youReported, notes },
      needs: { n: f.needsCount, top: needTop, more },
      plans: { n: f.plannedCount, yours: yourPlan && f.yourPlan ? { id: ref(yourPlan), what: clip(f.yourPlan, 90) } : null },
    },
    sources,
  };
}

/** The people a briefing may name, by display name, for linking names to their card. */
export function briefingPeople(home: HomeData): Map<string, string | null> {
  // A name used by two different people maps to null: it can't be linked safely.
  const people = new Map<string, string | null>();
  const add = (name: string | null | undefined, uid: string | null | undefined) => {
    if (!name || !uid || name === 'You' || name === 'Someone' || name === 'No owner') return;
    const prev = people.get(name);
    people.set(name, prev === undefined || prev === uid ? uid : null);
  };
  for (const i of [...home.yesterday, ...home.needs, ...home.planned]) add(i.who, i.whoId);
  return people;
}

const MARK = /\[\[([a-z]\d+)\|([^\]]+?)\]\]/g;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Checks the model's marks against the sources (unknown ids keep their words,
 * lose the mark) and marks people's names, so they show their card on hover.
 * Full names first; a first name alone only when no one else shares it.
 */
export function linkBriefing(
  text: string,
  sources: BriefingSources,
  people: Map<string, string | null>
): { text: string; sources: BriefingSources } {
  const used: BriefingSources = {};
  // Valid marks are set aside while stray brackets from a broken mark are dropped.
  const kept: string[] = [];
  let out = text
    .replace(MARK, (_m, id: string, words: string) => {
      if (!sources[id] || sources[id].type === 'person') return words;
      used[id] = sources[id];
      kept.push(`[[${id}|${words}]]`);
      return `\u0000${kept.length - 1}\u0000`;
    })
    .replace(/\[\[|\]\]/g, '')
    .replace(/\u0000(\d+)\u0000/g, (_m, i: string) => kept[Number(i)]);

  const names: { name: string; uid: string }[] = [];
  const firstNames = new Map<string, Set<string>>();
  for (const [name, uid] of people) {
    if (!uid) continue;
    names.push({ name, uid });
    const first = name.split(/\s+/)[0];
    if (first && first !== name) firstNames.set(first, new Set([...(firstNames.get(first) || []), uid]));
  }
  for (const [first, uids] of firstNames) {
    // Two different people's first names, or a first name that is also someone's whole name: skip.
    if (uids.size === 1 && !people.has(first)) names.push({ name: first, uid: [...uids][0] });
  }
  names.sort((a, b) => b.name.length - a.name.length);

  let p = 0;
  const pidOf = new Map<string, string>();
  for (const { name, uid } of names) {
    // Only outside existing marks.
    const parts = out.split(/(\[\[[a-z]\d+\|[^\]]+?\]\])/);
    let changed = false;
    for (let i = 0; i < parts.length; i += 2) {
      const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${escapeRe(name)})(?![\\p{L}\\p{N}])`, 'u');
      const m = re.exec(parts[i]);
      if (!m) continue;
      let pid = pidOf.get(uid);
      if (!pid) {
        pid = `p${++p}`;
        pidOf.set(uid, pid);
        used[pid] = { type: 'person', uid };
      }
      // The first mention only: a name linked once is enough.
      parts[i] = parts[i].slice(0, m.index) + m[1] + `[[${pid}|${m[2]}]]` + parts[i].slice(m.index + m[0].length);
      changed = true;
      break;
    }
    if (changed) out = parts.join('');
  }
  return { text: out, sources: used };
}

/** Nothing happened and nothing is waiting: there is nothing worth a model call. */
export function isQuiet(input: BriefingInput): boolean {
  return input.done.n === 0 && input.reports.n === 0 && input.needs.n === 0 && input.plans.n === 0;
}

/** A stable key for "the same facts", so an unchanged day reuses last night's text. */
export function stableKey(value: unknown): string {
  const sort = (v: any): any =>
    Array.isArray(v)
      ? v.map(sort)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])]))
        : v;
  return JSON.stringify(sort(value));
}

/** The token the model writes for the day it describes; filled in when shown. */
export const DAY_TOKEN = '{day}';

/** "yesterday", "on Friday" or "on Dec 3": the covered day as seen from `today`. */
export function dayPhrase(coversDate: string, today: string): string {
  const toUtc = (d: string) => {
    const [y, m, day] = d.split('-').map(Number);
    return Date.UTC(y, m - 1, day, 12);
  };
  const daysAgo = Math.round((toUtc(today) - toUtc(coversDate)) / 86400000);
  if (daysAgo === 1) return 'yesterday';
  if (daysAgo === 0) return 'today';
  const date = new Date(toUtc(coversDate));
  if (daysAgo > 1 && daysAgo < 7) {
    return `on ${new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(date)}`;
  }
  return `on ${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date)}`;
}

/** One run of a shown briefing: plain, brighter, or pointing to a source. */
export type BriefingSegment = { text: string; bright?: boolean; source?: BriefingSource };

/**
 * A stored briefing ready to show: the day filled in, split into pieces. The
 * phrase the model marked with **…** is bright; marked tasks, reports and
 * people carry what they point to.
 */
export function renderBriefing(
  raw: string,
  coversDate: string,
  today: string,
  sources: BriefingSources = {}
): { text: string; segments: BriefingSegment[] } {
  const phrase = dayPhrase(coversDate, today);
  const plainBefore = (s: string) => s.replace(MARK, '$2').replace(/\*\*/g, '').trimEnd();
  const body = raw.replace(/\s+/g, ' ').trim().replace(/\{day\}/g, (_m, offset: number, whole: string) => {
    const before = plainBefore(whole.slice(0, offset));
    const startsSentence = !before || /[.!?:]$/.test(before);
    return startsSentence ? phrase[0].toUpperCase() + phrase.slice(1) : phrase;
  });

  const segments: BriefingSegment[] = [];
  let bright = false;
  let last = 0;
  const push = (text: string, source?: BriefingSource) => {
    if (!text) return;
    segments.push({ text, ...(bright ? { bright: true } : {}), ...(source ? { source } : {}) });
  };
  const token = /\*\*|\[\[([a-z]\d+)\|([^\]]+?)\]\]/g;
  for (let m = token.exec(body); m; m = token.exec(body)) {
    push(body.slice(last, m.index));
    if (m[0] === '**') bright = !bright;
    else push(m[2], sources[m[1]]);
    last = m.index + m[0].length;
  }
  push(body.slice(last));
  // An unpaired ** would leave the rest bright: then nothing is.
  if (bright) segments.forEach((s) => delete s.bright);
  return { text: segments.map((s) => s.text).join(''), segments };
}

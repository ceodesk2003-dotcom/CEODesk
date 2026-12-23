'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import IssuesWorkspace from '../linear/IssuesWorkspace';
import { RowListSkeleton } from '../linear/ShimmerSkeleton';
import EmptyState from '../ui/EmptyState';
import Row from '../ui/Row';
import Section from '../ui/Section';
import TextButton from '../ui/TextButton';
import { PersonChip } from '../ui/People';
import { getEodReportsBetween } from '../../lib/supabaseService';
import { dateInTimeZone } from '../../lib/dates';
import type { SearchTarget } from '../../lib/search/useWorkspaceSearch';
import {
  OPEN_STATUSES,
  addDays,
  filterPeople,
  filterProjects,
  filterReports,
  filterTasks,
  filterTeams,
  rangeDays,
  type HomePage,
  type HomeWidget,
  type PeopleQuery,
  type ProjectQuery,
  type ReportQuery,
  type TaskQuery,
  type TeamQuery,
} from '../../lib/home/intent';
import { FilterChips, MOOD_LABEL, peopleChips, projectChips, reportChips, taskChips, teamChips, type Names } from '../home/HomeFilters';

const LIST_LIMIT = 40;

/** The app's own names for its pages, used on "Open …" buttons. */
export const PAGE_NAME: Record<HomePage, string> = {
  notifications: 'Notifications',
  inbox: 'Inbox',
  issues: 'Tasks',
  eod: 'My report',
  todos: 'To-do',
  teams: 'Teams',
  projects: 'Projects',
  documents: 'Docs',
  company: 'Company',
  team: 'People',
  godseye: 'GodsEye',
};

export type ButtonWidget = Extract<HomeWidget, { kind: 'action' | 'page' | 'ask' }>;
export const isButton = (w: HomeWidget): w is ButtonWidget => w.kind === 'action' || w.kind === 'page' || w.kind === 'ask';

/**
 * What every list widget gets. The lists it shows come from what the person
 * may see (issues, projects, people, teams); members and departments are the
 * whole workspace, only to name who and which team.
 */
export type WidgetShared = {
  issues: any[];
  projects: any[];
  people: any[];
  teams: any[];
  departments: any[];
  members: any[];
  names: Names;
  timeZone: string;
  hidden: string[];
  teamName: (id?: string | null) => string | undefined;
  personName: (uid?: string | null) => string | undefined;
  onOpenPage: (page: HomePage) => void;
  onOpenTarget: (target: SearchTarget) => void;
  /** Something else on the page has results: an empty list stays out of the way. */
  hideIfEmpty?: boolean;
};

export const buttonKey = (w: ButtonWidget) => (w.kind === 'action' ? `${w.action}:${w.task?.type || ''}` : w.kind === 'page' ? `page:${w.page}` : 'ask');

/** The app's own name for a button: never written by the AI. */
export function buttonText(w: ButtonWidget): string {
  if (w.kind === 'ask') return 'Ask GodsEye';
  if (w.kind === 'page') return w.page === 'godseye' ? 'Ask GodsEye' : `Open ${PAGE_NAME[w.page]}`;
  switch (w.action) {
    case 'create_task':
      return w.task?.type === 'bug' ? 'New error' : 'New task';
    case 'create_todo':
      return 'New to-do';
    case 'create_team':
      return 'New team';
    case 'create_project':
      return 'New project';
    case 'write_report':
      return 'Write report';
    case 'invite':
      return 'Invite someone';
  }
}

/** How many rows a list widget starts with (null: it loads its own, like reports). */
export function widgetCount(w: HomeWidget, s: WidgetShared): number | null {
  switch (w.kind) {
    case 'tasks':
      return filterTasks(s.issues, w.q, s.timeZone).length;
    case 'people':
      return filterPeople(s.people, s.projects, w.q).length;
    case 'projects':
      return filterProjects(s.projects, w.q).length;
    case 'teams':
      return filterTeams(s.teams, s.members, w.q).length;
    default:
      return null;
  }
}

const openCount = (list: any[]) => list.filter((i) => OPEN_STATUSES.includes(i.status)).length;

// --- Widgets ------------------------------------------------------------------------------

export function TasksWidget({ initial, issues, projects, departments, members, names, timeZone, hideIfEmpty }: WidgetShared & { initial: TaskQuery }) {
  const [q, setQ] = useState(initial);
  const tasks = useMemo(() => filterTasks(issues, q, timeZone), [issues, q, timeZone]);
  if (hideIfEmpty && tasks.length === 0) return null;
  return (
    <Section label="Tasks" sx={{ mt: 0 }}>
      <FilterChips chips={taskChips(q, setQ, names)} />
      {tasks.length === 0 ? (
        <EmptyState>No tasks</EmptyState>
      ) : (
        <IssuesWorkspace
          embedded
          bare
          title=""
          initialScope="all"
          initialTypeFilter="all"
          projects={projects}
          departments={departments}
          members={members}
          externalIssues={tasks}
        />
      )}
    </Section>
  );
}

export function ReportsWidget({
  initial,
  workspaceId,
  onOpenReport,
  names,
  timeZone,
  hidden,
  teamName,
  personName,
  onOpenPage,
  hideIfEmpty,
  onCount,
}: WidgetShared & { initial: ReportQuery; workspaceId?: string; onOpenReport: (report: any) => void; onCount?: (n: number | null) => void }) {
  const [q, setQ] = useState(initial);
  const reports = useReports(workspaceId, q, timeZone);
  const shown = useMemo(() => (reports.rows ? filterReports(reports.rows, q, timeZone) : []), [reports.rows, q, timeZone]);
  // The page needs to know when this list has rows (it loads its own).
  const count = reports.rows ? shown.length : null;
  useEffect(() => {
    onCount?.(count);
  }, [count, onCount]);
  // Still loading, or nothing found, while other things on the page have results: stay out of the way.
  if (hideIfEmpty && (shown.length === 0 || !reports.rows)) return null;
  const byDay = groupBy(shown.slice(0, LIST_LIMIT), (r) => r.report_date);
  return (
    <Section label="Reports" sx={{ mt: 0 }}>
      <FilterChips chips={reportChips(q, setQ, names)} />
      {!reports.rows && !reports.failed && <RowListSkeleton rows={3} avatar={false} />}
      {reports.failed && (
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <EmptyState>Reports didn’t load</EmptyState>
          <TextButton onClick={reports.retry}>Retry</TextButton>
        </Box>
      )}
      {reports.rows && shown.length === 0 && <EmptyState>No reports</EmptyState>}
      {byDay.map(([day, list], i) => (
        <Box key={day} sx={{ mt: i === 0 ? 0 : 3 }}>
          <Box sx={{ mb: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>{dayLabel(day, timeZone)}</Box>
          {list.map((r) => (
            <Row
              key={r.id}
              mark={r.mood === 'on_track' ? 'reported' : 'risk'}
              title={firstLine(r.done_summary) || firstLine(r.next_summary) || 'Report'}
              meta={[
                r.mood !== 'on_track' ? (
                  <Box component="span" sx={{ color: t.colors.risk }}>
                    {MOOD_LABEL[r.mood as keyof typeof MOOD_LABEL] || r.mood}
                  </Box>
                ) : null,
                <PersonChip key="who" uid={r.user_id} name={personName(r.user_id)} size={16} />,
                teamName(r.department_id),
                String(r.blockers || '').trim() ? `Blocker: ${firstLine(r.blockers)}` : null,
              ]}
              onClick={() => onOpenReport(r)}
            />
          ))}
        </Box>
      ))}
      {shown.length > LIST_LIMIT && <More n={shown.length - LIST_LIMIT} onClick={hidden.includes('eod') ? undefined : () => onOpenPage('eod')} />}
    </Section>
  );
}

export function PeopleWidget({ initial, issues, people: visible, projects, names, teamName, onOpenTarget, hideIfEmpty }: WidgetShared & { initial: PeopleQuery }) {
  const [q, setQ] = useState(initial);
  const people = useMemo(() => filterPeople(visible, projects, q), [visible, projects, q]);
  if (hideIfEmpty && people.length === 0) return null;
  return (
    <Section label="People" sx={{ mt: 0 }}>
      <FilterChips chips={peopleChips(q, setQ, names)} />
      {people.length === 0 ? (
        <EmptyState>No one</EmptyState>
      ) : (
        people.slice(0, LIST_LIMIT).map((m) => {
          const teams: string[] = m.departmentIds || [];
          const leads: string[] = m.leadDepartmentIds || [];
          return (
            <Row
              key={m.uid}
              title={<PersonChip uid={m.uid} name={m.name} size={20} tooltip={false} />}
              meta={[
                m.jobTitle,
                teams
                  .map((id) => (teamName(id) ? `${teamName(id)}${leads.includes(id) ? ' (lead)' : ''}` : ''))
                  .filter(Boolean)
                  .join(', '),
                m.role === 'admin' || m.role === 'ceo' ? 'Admin' : null,
              ]}
              side={`${openCount(issues.filter((i) => i.assignee_id === m.uid))} open`}
              onClick={() => onOpenTarget({ type: 'person', uid: m.uid })}
            />
          );
        })
      )}
      {people.length > LIST_LIMIT && <More n={people.length - LIST_LIMIT} />}
    </Section>
  );
}

export function ProjectsWidget({ initial, issues, projects, names, teamName, personName, onOpenTarget, hideIfEmpty }: WidgetShared & { initial: ProjectQuery }) {
  const [q, setQ] = useState(initial);
  const list = useMemo(() => filterProjects(projects, q), [projects, q]);
  if (hideIfEmpty && list.length === 0) return null;
  return (
    <Section label="Projects" sx={{ mt: 0 }}>
      <FilterChips chips={projectChips(q, setQ, names)} />
      {list.length === 0 ? (
        <EmptyState>No projects</EmptyState>
      ) : (
        list.slice(0, LIST_LIMIT).map((p) => {
          const own = issues.filter((i) => (i.project_id || i.projectId) === p.id);
          const blocked = own.filter((i) => i.status === 'blocked').length;
          return (
            <Row
              key={p.id}
              mark={p.status === 'completed' ? 'done' : blocked ? 'risk' : 'none'}
              title={p.name}
              meta={[
                teamName(p.department_id),
                p.lead_id && personName(p.lead_id) ? `Led by ${personName(p.lead_id)}` : null,
                p.status === 'completed' ? 'Finished' : null,
                blocked ? (
                  <Box component="span" sx={{ color: t.colors.risk }}>
                    {blocked} blocked
                  </Box>
                ) : null,
              ]}
              side={`${openCount(own)} open`}
              onClick={() => onOpenTarget({ type: 'project', projectId: p.id, tab: 'tasks' })}
            />
          );
        })
      )}
      {list.length > LIST_LIMIT && <More n={list.length - LIST_LIMIT} />}
    </Section>
  );
}

export function TeamsWidget({ initial, issues, teams, members, names, onOpenTarget, hideIfEmpty }: WidgetShared & { initial: TeamQuery }) {
  const [q, setQ] = useState(initial);
  const list = useMemo(() => filterTeams(teams, members, q), [teams, members, q]);
  if (hideIfEmpty && list.length === 0) return null;
  return (
    <Section label="Teams" sx={{ mt: 0 }}>
      <FilterChips chips={teamChips(q, setQ, names)} />
      {list.length === 0 ? (
        <EmptyState>No teams</EmptyState>
      ) : (
        list.map((d) => {
          const inTeam = members.filter((m) => (m.departmentIds || []).includes(d.id));
          const leads = inTeam.filter((m) => (m.leadDepartmentIds || []).includes(d.id)).map((m) => m.name);
          return (
            <Row
              key={d.id}
              title={d.name}
              meta={[`${inTeam.length} ${inTeam.length === 1 ? 'person' : 'people'}`, leads.length ? `Led by ${leads.join(', ')}` : null]}
              side={`${openCount(issues.filter((i) => (i.department_id || i.departmentId) === d.id))} open`}
              onClick={() => onOpenTarget({ type: 'team', teamId: d.id, tab: 'tasks' })}
            />
          );
        })
      )}
    </Section>
  );
}

// --- Pieces -------------------------------------------------------------------------------

/** A widget settles in, so a swap doesn't snap. Its key decides when this plays. */
export function Slot({ children, sx }: { children: React.ReactNode; sx?: object }) {
  return (
    <Box
      sx={{
        animation: 'homeSlotIn 180ms cubic-bezier(0.23, 1, 0.32, 1) both',
        '@keyframes homeSlotIn': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
        '@media (prefers-reduced-motion: reduce)': {
          animation: 'homeSlotFade 120ms ease both',
          '@keyframes homeSlotFade': { from: { opacity: 0 }, to: { opacity: 1 } },
        },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

function More({ n, onClick }: { n: number; onClick?: () => void }) {
  return onClick ? (
    <TextButton onClick={onClick} sx={{ mt: 1, ml: -1 }}>
      and {n} more
    </TextButton>
  ) : (
    <Box sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>and {n} more</Box>
  );
}

const firstLine = (s?: string | null) =>
  String(s || '')
    .split('\n')
    .map((x) => x.replace(/^[-•*\d.)\s]+/, '').trim())
    .find(Boolean) || '';

function groupBy<T>(list: T[], keyOf: (x: T) => string): [string, T[]][] {
  const map = new Map<string, T[]>();
  list.forEach((x) => {
    const k = keyOf(x);
    map.set(k, [...(map.get(k) || []), x]);
  });
  return Array.from(map.entries());
}

function dayLabel(day: string, timeZone: string): string {
  const today = dateInTimeZone(new Date(), timeZone);
  if (day === today) return 'Today';
  if (day === addDays(today, -1)) return 'Yesterday';
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short', ...(day.slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}) });
}

// --- Reports for a range of days (loaded only when asked for) -------------------------------

const reportCache = new Map<string, { at: number; rows: any[] }>();
const REPORT_FRESH_MS = 60_000;

function useReports(workspaceId: string | undefined, q: ReportQuery, timeZone: string) {
  const { from, to } = rangeDays(q.range, dateInTimeZone(new Date(), timeZone));
  const key = workspaceId ? `${workspaceId}|${from}|${to}` : '';
  const [state, setState] = useState<{ key: string; rows: any[] | null; failed: boolean }>({ key: '', rows: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!key || !workspaceId) return;
    const cached = reportCache.get(key);
    if (cached) setState({ key, rows: cached.rows, failed: false });
    if (cached && Date.now() - cached.at < REPORT_FRESH_MS) return;
    let live = true;
    getEodReportsBetween(workspaceId, from, to)
      .then((rows: any[]) => {
        const shaped = (rows || []).map((r) => ({
          ...r,
          projectIds: Array.isArray(r.eod_report_projects) ? r.eod_report_projects.map((x: any) => x.project_id) : [],
        }));
        reportCache.set(key, { at: Date.now(), rows: shaped });
        if (live) setState({ key, rows: shaped, failed: false });
      })
      .catch(() => {
        if (live && !cached) setState({ key, rows: null, failed: true });
      });
    return () => {
      live = false;
    };
    // key stands for the workspace and the days.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);
  const current = state.key === key ? state : { rows: null, failed: false };
  return { rows: current.rows, failed: current.failed, retry: () => setAttempt((n) => n + 1) };
}

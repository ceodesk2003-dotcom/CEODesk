'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import IssuesWorkspace from '../linear/IssuesWorkspace';
import { RowListSkeleton } from '../linear/ShimmerSkeleton';
import EmptyState from '../ui/EmptyState';
import Row from '../ui/Row';
import Section from '../ui/Section';
import TextButton from '../ui/TextButton';
import { PersonChip } from '../ui/People';
import { getEodReportsBetween } from '../../lib/supabaseService';
import { dateInTimeZone } from '../../lib/dates';
import { Snippet, useWorkspaceSearch, type SearchData, type SearchTarget } from '../../lib/search/useWorkspaceSearch';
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
  type HomeResult,
  type HomeWidget,
  type PeopleQuery,
  type ProjectQuery,
  type ReportQuery,
  type TaskPrefill,
  type TaskQuery,
  type TeamQuery,
} from '../../lib/home/intent';
import { FilterChips, MOOD_LABEL, peopleChips, projectChips, reportChips, taskChips, teamChips, type Names } from './HomeFilters';

export type { TaskPrefill } from '../../lib/home/intent';

const LIST_LIMIT = 40;

/** The app's own names for its pages, used on "Open …" buttons. */
const PAGE_NAME: Record<HomePage, string> = {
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

type ButtonWidget = Extract<HomeWidget, { kind: 'action' | 'page' | 'ask' }>;
const isButton = (w: HomeWidget): w is ButtonWidget => w.kind === 'action' || w.kind === 'page' || w.kind === 'ask';

type Shared = {
  issues: any[];
  projects: any[];
  departments: any[];
  members: any[];
  names: Names;
  timeZone: string;
  hidden: string[];
  teamName: (id?: string | null) => string | undefined;
  personName: (uid?: string | null) => string | undefined;
  onOpenPage: (page: HomePage) => void;
  onOpenTarget: (target: SearchTarget) => void;
};

/**
 * What Home shows while there are words in the search: up to three of the
 * app's own widgets, chosen from the words. Nothing is written for the person:
 * each widget carries its fixed name, its settings as controls they can change
 * or remove, and the records. Actions are plain buttons that open the usual form.
 *
 * `submitRef` receives what Enter does.
 */
export default function HomeDynamicSlot({
  query,
  uid,
  result,
  waiting,
  issues,
  projects,
  departments,
  members,
  workspaceId,
  timeZone,
  searchData,
  hidden,
  submitRef,
  onAddTask,
  onAddTodo,
  onCreateTeam,
  onCreateProject,
  onInvite,
  onOpenPage,
  onOpenTarget,
  onOpenReport,
}: {
  query: string;
  uid?: string | null;
  result: HomeResult;
  waiting: boolean;
  issues: any[];
  projects: any[];
  departments: any[];
  members: any[];
  workspaceId?: string;
  timeZone: string;
  searchData: SearchData;
  hidden: string[];
  submitRef: React.MutableRefObject<(() => void) | null>;
  onAddTask: (prefill?: TaskPrefill) => void;
  /** Opens the To-do page with these words in its add box. */
  onAddTodo: (title: string) => void;
  onCreateTeam: () => void;
  onCreateProject?: () => void;
  onInvite?: () => void;
  onOpenPage: (page: HomePage) => void;
  onOpenTarget: (target: SearchTarget) => void;
  /** Opens a report in Home's side panel. */
  onOpenReport: (report: any) => void;
}) {
  const widgets = result.widgets;
  const names = useMemo<Names>(
    () => ({
      teams: departments.map((d) => ({ id: d.id, name: d.name })).filter((x) => x.id && x.name),
      projects: projects.map((p) => ({ id: p.id, name: p.name })).filter((x) => x.id && x.name),
      people: members.map((m) => ({ id: m.uid, name: m.name })).filter((x) => x.id && x.name),
      me: uid,
    }),
    [departments, projects, members, uid]
  );
  const shared: Shared = {
    issues,
    projects,
    departments,
    members,
    names,
    timeZone,
    hidden,
    teamName: (id) => (id ? departments.find((d) => d.id === id)?.name : undefined),
    personName: (uid) => (uid ? members.find((m) => m.uid === uid)?.name : undefined),
    onOpenPage,
    onOpenTarget,
  };

  // One search at a time: the first search widget, if any.
  const searchWidget = widgets.find((w): w is Extract<HomeWidget, { kind: 'search' }> => w.kind === 'search');
  const search = useWorkspaceSearch({
    query: searchWidget ? searchWidget.text || query : '',
    // Runs while the AI reads too: if the AI keeps the search, the results are already there.
    enabled: Boolean(searchWidget),
    data: searchData,
    hidden,
    kinds: searchWidget?.kinds,
    onOpen: onOpenTarget,
  });

  const run = (w: ButtonWidget) => () => {
    if (w.kind === 'page') return onOpenPage(w.page);
    if (w.kind === 'ask') return onOpenTarget({ type: 'ask', question: w.question || query, send: true });
    if (w.action === 'create_task') onAddTask(w.task);
    else if (w.action === 'create_todo') onAddTodo(w.task?.title || '');
    else if (w.action === 'create_team') onCreateTeam();
    else if (w.action === 'create_project') onCreateProject?.();
    else if (w.action === 'write_report') onOpenPage('eod');
    else if (w.action === 'invite') onInvite?.();
  };

  // --- What Enter does: the first widget's main thing, if it has exactly one ----------------
  const first = widgets[0];
  submitRef.current =
    waiting || !first
      ? null
      : isButton(first)
        ? run(first)
        : first.kind === 'search'
          ? search.rows[0]?.run || null
          : singleTarget(first, shared);

  if (waiting) {
    return (
      <Slot>
        <RowListSkeleton rows={3} avatar={false} />
      </Slot>
    );
  }

  // Buttons next to each other share one row.
  const blocks: (HomeWidget | ButtonWidget[])[] = [];
  widgets.forEach((w) => {
    const last = blocks[blocks.length - 1];
    if (isButton(w) && Array.isArray(last)) last.push(w);
    else blocks.push(isButton(w) ? [w] : w);
  });

  return (
    <Box sx={{ mt: 3, maxWidth: 760 }}>
      {blocks.map((b, i) => {
        const gap = { mt: i === 0 ? 0 : 6 };
        if (Array.isArray(b)) {
          return (
            <Slot key={`buttons:${b.map(buttonKey).join(',')}`} sx={gap}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
                {b.map((w, j) =>
                  j === 0 ? (
                    <Button key={buttonKey(w)} onClick={run(w)} sx={primaryButtonSx}>
                      {buttonText(w, PAGE_NAME)}
                    </Button>
                  ) : (
                    <TextButton key={buttonKey(w)} onClick={run(w)}>
                      {buttonText(w, PAGE_NAME)}
                    </TextButton>
                  )
                )}
              </Box>
            </Slot>
          );
        }
        // Keyed by kind and place, so the widget settles in once and not on every keystroke.
        // The inner key resets the widget's controls when the search asks for something else.
        const key = `${i}:${b.kind}`;
        switch (b.kind) {
          case 'tasks':
            return (
              <Slot key={key} sx={gap}>
                <TasksWidget key={JSON.stringify(b.q)} initial={b.q} {...shared} />
              </Slot>
            );
          case 'reports':
            return (
              <Slot key={key} sx={gap}>
                <ReportsWidget key={JSON.stringify(b.q)} initial={b.q} workspaceId={workspaceId} onOpenReport={onOpenReport} {...shared} />
              </Slot>
            );
          case 'people':
            return (
              <Slot key={key} sx={gap}>
                <PeopleWidget key={JSON.stringify(b.q)} initial={b.q} {...shared} />
              </Slot>
            );
          case 'projects':
            return (
              <Slot key={key} sx={gap}>
                <ProjectsWidget key={JSON.stringify(b.q)} initial={b.q} {...shared} />
              </Slot>
            );
          case 'teams':
            return (
              <Slot key={key} sx={gap}>
                <TeamsWidget key={JSON.stringify(b.q)} initial={b.q} {...shared} />
              </Slot>
            );
          case 'search':
            return (
              <Slot key={key} sx={gap}>
                <SearchWidget search={search} kinds={b.kinds} />
              </Slot>
            );
          default:
            return null;
        }
      })}
    </Box>
  );
}

const buttonKey = (w: ButtonWidget) => (w.kind === 'action' ? `${w.action}:${w.task?.type || ''}` : w.kind === 'page' ? `page:${w.page}` : 'ask');

function buttonText(w: ButtonWidget, pageName: Record<HomePage, string>): string {
  if (w.kind === 'ask') return 'Ask GodsEye';
  if (w.kind === 'page') return w.page === 'godseye' ? 'Ask GodsEye' : `Open ${pageName[w.page]}`;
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

/** Enter on a list opens its only row (as first asked for), and does nothing otherwise. */
function singleTarget(w: HomeWidget, s: Shared): (() => void) | null {
  if (w.kind === 'people') {
    const list = filterPeople(s.members, s.projects, w.q);
    return list.length === 1 ? () => s.onOpenTarget({ type: 'person', uid: list[0].uid }) : null;
  }
  if (w.kind === 'projects') {
    const list = filterProjects(s.projects, w.q);
    return list.length === 1 ? () => s.onOpenTarget({ type: 'project', projectId: list[0].id, tab: 'tasks' }) : null;
  }
  if (w.kind === 'teams') {
    const list = filterTeams(s.departments, s.members, w.q);
    return list.length === 1 ? () => s.onOpenTarget({ type: 'team', teamId: list[0].id, tab: 'tasks' }) : null;
  }
  return null;
}

const openCount = (list: any[]) => list.filter((i) => OPEN_STATUSES.includes(i.status)).length;

// --- Widgets ------------------------------------------------------------------------------

function TasksWidget({ initial, issues, projects, departments, members, names, timeZone }: Shared & { initial: TaskQuery }) {
  const [q, setQ] = useState(initial);
  const tasks = useMemo(() => filterTasks(issues, q, timeZone), [issues, q, timeZone]);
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

function ReportsWidget({
  initial,
  workspaceId,
  onOpenReport,
  names,
  timeZone,
  hidden,
  teamName,
  personName,
  onOpenPage,
}: Shared & { initial: ReportQuery; workspaceId?: string; onOpenReport: (report: any) => void }) {
  const [q, setQ] = useState(initial);
  const reports = useReports(workspaceId, q, timeZone);
  const shown = useMemo(() => (reports.rows ? filterReports(reports.rows, q, timeZone) : []), [reports.rows, q, timeZone]);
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

function PeopleWidget({ initial, issues, members, projects, names, teamName, onOpenTarget }: Shared & { initial: PeopleQuery }) {
  const [q, setQ] = useState(initial);
  const people = useMemo(() => filterPeople(members, projects, q), [members, projects, q]);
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

function ProjectsWidget({ initial, issues, projects, names, teamName, personName, onOpenTarget }: Shared & { initial: ProjectQuery }) {
  const [q, setQ] = useState(initial);
  const list = useMemo(() => filterProjects(projects, q), [projects, q]);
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

function TeamsWidget({ initial, issues, departments, members, names, onOpenTarget }: Shared & { initial: TeamQuery }) {
  const [q, setQ] = useState(initial);
  const list = useMemo(() => filterTeams(departments, members, q), [departments, members, q]);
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

const SEARCH_NAME: Record<string, string> = { doc: 'Docs', message: 'Messages', comment: 'Comments', report: 'Reports', task: 'Tasks' };

function SearchWidget({ search, kinds }: { search: ReturnType<typeof useWorkspaceSearch>; kinds?: string[] }) {
  const name = kinds?.length === 1 ? SEARCH_NAME[kinds[0]] || 'Results' : 'Results';
  const nothing = !search.searching && search.resultCount === 0;
  if (search.searching && search.resultCount === 0) {
    return (
      <Section label={name} sx={{ mt: 0 }}>
        <RowListSkeleton rows={3} avatar={false} />
      </Section>
    );
  }
  if (nothing) {
    return (
      <Section label={name} sx={{ mt: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <EmptyState>{search.failed ? 'Search didn’t finish' : 'Nothing found'}</EmptyState>
        </Box>
      </Section>
    );
  }
  return (
    <>
      {search.groups.map((g, gi) => (
        <Section key={`${g.title}-${gi}`} label={g.title || name} sx={{ mt: gi === 0 ? 0 : 4 }}>
          {g.rows.map((row) => (
            <Row
              key={row.key}
              title={
                <>
                  {row.label}
                  {row.snippet ? (
                    <Box component="span" sx={{ display: 'block', mt: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                      <Snippet text={row.snippet} />
                    </Box>
                  ) : null}
                </>
              }
              meta={[row.meta]}
              onClick={row.run}
            />
          ))}
        </Section>
      ))}
    </>
  );
}

// --- Pieces -------------------------------------------------------------------------------

/** A widget settles in, so a swap doesn't snap. Its key decides when this plays. */
function Slot({ children, sx }: { children: React.ReactNode; sx?: object }) {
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

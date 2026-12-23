'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { isEditableTarget, isOverlayOpen } from '../../lib/keyboardShortcuts';
import Kbd from '../ui/Kbd';
import Row from '../ui/Row';
import Section from '../ui/Section';
import { RowListSkeleton } from '../linear/ShimmerSkeleton';
import WebAssetOutlined from '@mui/icons-material/WebAssetOutlined';
import AddRounded from '@mui/icons-material/AddRounded';
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined';
import SwapHorizRounded from '@mui/icons-material/SwapHorizRounded';
import KeyboardOutlined from '@mui/icons-material/KeyboardOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded';
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded';
import BugReportOutlined from '@mui/icons-material/BugReportOutlined';
import PersonOutlineRounded from '@mui/icons-material/PersonOutlineRounded';
import ViewKanbanOutlined from '@mui/icons-material/ViewKanbanOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import ModeCommentOutlined from '@mui/icons-material/ModeCommentOutlined';
import {
  Snippet,
  useWorkspaceSearch,
  type SearchCommand,
  type SearchData,
  type SearchResultRow,
  type SearchRowIcon,
  type SearchTarget,
} from '../../lib/search/useWorkspaceSearch';
import { useHomeIntent } from '../home/useHomeIntent';
import type { HomePage, HomeWidget } from '../../lib/home/intent';
import type { Names } from '../home/HomeFilters';
import {
  ProjectsWidget,
  PeopleWidget,
  ReportsWidget,
  Slot,
  TasksWidget,
  TeamsWidget,
  isButton,
  widgetCount,
  type ButtonWidget,
  type WidgetShared,
} from './SearchWidgets';

// One mark per kind, so a page, a doc and a person never look alike.
const ICONS: Record<SearchRowIcon, typeof WebAssetOutlined> = {
  page: WebAssetOutlined,
  newTask: AddRounded,
  invite: PersonAddAltOutlined,
  switch: SwapHorizRounded,
  shortcuts: KeyboardOutlined,
  ask: AutoAwesomeOutlined,
  task: RadioButtonUncheckedRounded,
  taskDone: CheckCircleOutlineRounded,
  error: BugReportOutlined,
  person: PersonOutlineRounded,
  project: ViewKanbanOutlined,
  team: GroupsOutlined,
  message: ChatBubbleOutlineRounded,
  report: AssignmentOutlined,
  doc: DescriptionOutlined,
  comment: ModeCommentOutlined,
};

// A list widget and the search group that shows the same kind of thing.
const LIST_GROUP: Partial<Record<HomeWidget['kind'], string>> = {
  tasks: 'task',
  people: 'person',
  projects: 'project',
  teams: 'team',
  reports: 'report',
};

/** The command a Home button stands for, so both open the same, empty form. */
function commandIdOf(w: ButtonWidget): string | null {
  if (w.kind === 'ask') return null;
  if (w.kind === 'page') return w.page;
  switch (w.action) {
    case 'create_task':
      return w.task?.type === 'bug' ? 'create_error' : 'create_issue';
    case 'create_todo':
      return 'create_todo';
    case 'create_team':
      return 'create_team';
    case 'create_project':
      return 'create_project';
    case 'write_report':
      return 'write_report';
    case 'invite':
      return 'invite';
  }
}

/**
 * The search page. While there are words in the search bar it takes the place
 * of the page the person is on, and brings them every related thing, most
 * related first: the actions and pages they may use (each opens as it does from
 * its own page, empty), the app's own lists with the understood filters as
 * removable controls, and the matching records. Nothing on it is written by the
 * AI: it only chooses and orders the app's own components.
 *
 * Rules and word search answer as you type. Pressing Search (`submitted`) lets
 * Gemini Decision 2 order the lists when the rules were only guessing; if it is
 * slow or fails, what was already showing stays.
 */
export default function SearchResultsView({
  query,
  submitted,
  data,
  commands,
  hidden,
  homeHidden,
  canGodsEye,
  canInvite,
  canCreateTask,
  canCreateTeam,
  canCreateProject,
  issues,
  projects,
  people,
  teams,
  members,
  departments,
  uid,
  workspaceId,
  timeZone,
  onOpenTarget,
  onOpenPage,
  onOpenReport,
  done,
}: {
  query: string;
  /** The person pressed Search on these words. */
  submitted: boolean;
  data: SearchData;
  commands: SearchCommand[];
  /** Places not open yet. */
  hidden: string[];
  /** Pages the lists' buttons must never offer. */
  homeHidden: string[];
  canGodsEye: boolean;
  canInvite: boolean;
  canCreateTask: boolean;
  canCreateTeam: boolean;
  canCreateProject: boolean;
  /** What the person may see. */
  issues: any[];
  projects: any[];
  people: any[];
  teams: any[];
  /** The whole workspace, only to name who and which team. */
  members: any[];
  departments: any[];
  uid?: string | null;
  workspaceId?: string;
  timeZone: string;
  onOpenTarget: (target: SearchTarget) => void;
  onOpenPage: (page: HomePage) => void;
  onOpenReport: (report: any) => void;
  /** Ends the search: the page the person was on comes back. */
  done: () => void;
}) {
  const words = query.trim();

  // Escape anywhere on the page (not in a form or a dialog) ends the search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || isOverlayOpen() || isEditableTarget(e.target)) return;
      e.preventDefault();
      done();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done]);

  // No onDone here: onOpenTarget decides (a task opens over this page; anything else ends the search).
  const search = useWorkspaceSearch({ query, enabled: true, data, hidden, commands, canGodsEye, onOpen: onOpenTarget });

  // What the lists understand: only names this person can see.
  const named = useMemo(
    () => ({
      teams: teams.map((d: any) => ({ id: d.id, name: d.name })).filter((x: any) => x.id && x.name),
      projects: projects.map((p: any) => ({ id: p.id, name: p.name })).filter((x: any) => x.id && x.name),
      people: people
        .map((m: any) => ({ id: m.uid || m.id, name: m.name || `${m.firstname || ''} ${m.lastname || ''}`.trim() }))
        .filter((m: any) => m.id && m.name),
      projectTeams: Object.fromEntries(projects.map((p: any) => [p.id, { teamId: p.department_id || null, finished: p.status === 'completed' }])),
      jobTitles: Object.fromEntries(people.filter((m: any) => m.jobTitle).map((m: any) => [m.uid, String(m.jobTitle)])),
    }),
    [teams, projects, people]
  );
  const { result } = useHomeIntent(
    words,
    { ...named, uid, workspaceId, timeZone, canUseGodsEye: canGodsEye, canInvite, canCreateTask, canCreateTeam, canCreateProject, hiddenPages: homeHidden },
    submitted
  );

  const names = useMemo<Names>(() => ({ teams: named.teams, projects: named.projects, people: named.people, me: uid }), [named, uid]);
  const shared: WidgetShared = {
    issues,
    projects,
    people,
    teams,
    departments,
    members,
    names,
    timeZone,
    hidden: homeHidden,
    teamName: (id) => (id ? departments.find((d: any) => d.id === id)?.name : undefined),
    personName: (id) => (id ? members.find((m: any) => m.uid === id)?.name : undefined),
    onOpenPage,
    onOpenTarget,
  };

  // --- What the page shows, in order -------------------------------------------------------
  const widgets = result.widgets;
  const groupById = (id: string) => search.groups.find((g) => g.id === id);
  const commandRow = (id: string) => groupById('places')?.rows.find((r) => r.key === id) || groupById('more')?.rows.find((r) => r.key === id);
  const commandById = (id: string) => commands.find((c) => c.id === id);
  const askRow = groupById('ask')?.rows[0];

  // 1. Actions and pages: the ones the words ask for, then the ones they name.
  const top: SearchResultRow[] = [];
  const seen = new Set<string>();
  const push = (row?: SearchResultRow | null) => {
    if (!row || seen.has(row.key)) return;
    seen.add(row.key);
    top.push(row);
  };
  widgets.filter(isButton).forEach((w) => {
    if (w.kind === 'ask') return push(askRow);
    const id = commandIdOf(w);
    const c = id ? commandById(id) : null;
    if (c) push(commandRow(c.id) || { key: c.id, label: c.label, shortcut: c.shortcut, icon: c.icon, run: c.run });
  });
  (groupById('places')?.rows || []).forEach(push);

  // 2. The app's own lists, with what was understood as removable controls.
  const lists = widgets.filter((w) => !isButton(w) && w.kind !== 'search');
  const counts = lists.map((w) => widgetCount(w, shared));
  const [reportCount, setReportCount] = useState<number | null>(null);
  const reportsKey = JSON.stringify(lists.find((w) => w.kind === 'reports') || null);
  useEffect(() => setReportCount(null), [reportsKey]);
  // A list with rows stands in for the records of its kind: one "Tasks" section, not two.
  const covered = new Set(
    lists
      .map((w, i) => ((w.kind === 'reports' ? reportCount : counts[i]) ? LIST_GROUP[w.kind] : null))
      .filter(Boolean) as string[]
  );

  // 3. Matching records, the kinds the words asked for first. A kind a list already shows is left out.
  const searchWidget = widgets.find((w): w is Extract<HomeWidget, { kind: 'search' }> => w.kind === 'search');
  const asked = new Set<string>(searchWidget?.kinds || []);
  const records = search.groups
    .filter((g) => g.id && !['places', 'more', 'ask'].includes(g.id) && !covered.has(g.id))
    .sort((a, b) => Number(asked.has(b.id as string)) - Number(asked.has(a.id as string)));
  const more = (groupById('more')?.rows || []).filter((r) => !seen.has(r.key));
  const askAtEnd = askRow && !seen.has(askRow.key) ? askRow : null;

  const recordCount = records.reduce((n, g) => n + g.rows.length, 0);
  const listsWithRows = counts.filter((n) => (n || 0) > 0).length + (reportCount ? 1 : 0);
  // Something else has results: an empty list steps aside instead of saying "No tasks" next to them.
  const anyResults = top.filter((r) => r.key !== 'ask').length + recordCount + listsWithRows + more.length > 0;
  const nothing = !anyResults && !lists.length;

  return (
    <Box
      id="search-page"
      role="region"
      aria-label={`Search results for ${words}`}
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        bgcolor: t.colors.canvas,
        overflowY: 'auto',
        animation: 'searchPageIn 180ms cubic-bezier(0.23, 1, 0.32, 1) both',
        '@keyframes searchPageIn': { from: { opacity: 0 }, to: { opacity: 1 } },
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <Box
        sx={{
          pt: { xs: 4, md: 13 },
          // Room for the search bar, so the last row can scroll above it.
          pb: 22,
          pl: { xs: 2.5, sm: 5, md: '10vw', lg: '16vw' },
          pr: { xs: 2.5, sm: 5, md: 8 },
          maxWidth: { md: 'calc(10vw + 760px)', lg: 'calc(16vw + 760px)' },
        }}
      >
        {top.length > 0 && (
          <Slot key={`top:${top.map((r) => r.key).join(',')}`}>
            <Box sx={{ ml: { xs: -2, md: -2 } }}>
              {top.map((row) => (
                <PlaceRow key={row.key} row={row} />
              ))}
            </Box>
          </Slot>
        )}

        {lists.map((w, i) => {
          const gap = { mt: top.length || i > 0 ? 6 : 0 };
          const hideIfEmpty = anyResults;
          const key = `${i}:${w.kind}:${JSON.stringify((w as any).q)}`;
          switch (w.kind) {
            case 'tasks':
              return counts[i] === 0 && hideIfEmpty ? null : (
                <Slot key={key} sx={gap}>
                  <TasksWidget initial={w.q} {...shared} hideIfEmpty={hideIfEmpty} />
                </Slot>
              );
            case 'reports': {
              // Loads its own rows: hidden (with no space kept) until it has some, when other things have results.
              const reportsHide = top.length + recordCount + counts.filter((n) => (n || 0) > 0).length + more.length > 0;
              return (
                <Slot key={key} sx={reportsHide && !reportCount ? undefined : gap}>
                  <ReportsWidget
                    initial={w.q}
                    workspaceId={workspaceId}
                    onOpenReport={onOpenReport}
                    onCount={setReportCount}
                    {...shared}
                    hideIfEmpty={reportsHide}
                  />
                </Slot>
              );
            }
            case 'people':
              return counts[i] === 0 && hideIfEmpty ? null : (
                <Slot key={key} sx={gap}>
                  <PeopleWidget initial={w.q} {...shared} hideIfEmpty={hideIfEmpty} />
                </Slot>
              );
            case 'projects':
              return counts[i] === 0 && hideIfEmpty ? null : (
                <Slot key={key} sx={gap}>
                  <ProjectsWidget initial={w.q} {...shared} hideIfEmpty={hideIfEmpty} />
                </Slot>
              );
            case 'teams':
              return counts[i] === 0 && hideIfEmpty ? null : (
                <Slot key={key} sx={gap}>
                  <TeamsWidget initial={w.q} {...shared} hideIfEmpty={hideIfEmpty} />
                </Slot>
              );
            default:
              return null;
          }
        })}

        {records.map((g, gi) => (
          <Section key={g.id} label={g.title} sx={{ mt: top.length || lists.length || gi > 0 ? 6 : 0 }}>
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

        {search.searching && recordCount === 0 && (
          <Box sx={{ mt: top.length || lists.length ? 6 : 0 }}>
            <RowListSkeleton rows={3} avatar={false} />
          </Box>
        )}

        {nothing && !search.searching && (
          <Typography sx={{ fontSize: t.typography.fontSize.body, color: t.colors.textTertiary }}>
            {search.failed ? 'Search didn’t finish. Check your connection and search again.' : `Nothing matches “${words}”.`}
          </Typography>
        )}

        {(more.length > 0 || askAtEnd) && (
          <Box sx={{ mt: 6, ml: -2 }}>
            {more.map((row) => (
              <PlaceRow key={row.key} row={row} quiet />
            ))}
            {askAtEnd && <PlaceRow row={askAtEnd} quiet />}
          </Box>
        )}
      </Box>
    </Box>
  );
}

/** A page or an action: its mark, its fixed name, its keys. */
function PlaceRow({ row, quiet }: { row: SearchResultRow; quiet?: boolean }) {
  const Icon = ICONS[row.icon];
  return (
    <Box
      component="button"
      type="button"
      onClick={row.run}
      sx={{
        all: 'unset',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        width: '100%',
        minHeight: 44,
        px: 2,
        borderRadius: t.radii.sm,
        cursor: 'pointer',
        color: quiet ? t.colors.textSecondary : t.colors.textPrimary,
        transition: 'background-color 120ms ease, color 120ms ease',
        '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.hover, color: t.colors.textPrimary } },
        '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: -2 },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
        <Icon aria-hidden sx={{ fontSize: 18, flexShrink: 0, color: t.colors.textTertiary }} />
        <Typography noWrap sx={{ color: 'inherit', fontSize: t.typography.fontSize.body, letterSpacing: t.typography.tracking.body }}>
          {row.label}
        </Typography>
      </Box>
      {row.shortcut && <Kbd id={row.shortcut} />}
    </Box>
  );
}

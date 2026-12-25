'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { isEditableTarget, isOverlayOpen } from '../../lib/keyboardShortcuts';
import Kbd from '../ui/Kbd';
import Row from '../ui/Row';
import Section from '../ui/Section';
import { RowListSkeleton } from '../linear/ShimmerSkeleton';
import ReportPanel from '../reports/ReportPanel';
import { getEodReportById } from '../../lib/supabaseService';
import SearchCompose, { type TaskFormPrefill } from './SearchCompose';
import { composeFor, commandOfCompose } from '../../lib/search/compose';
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
import { useHomeReports } from '../home/useHomeReports';
import { filterTasks, isQuestionText, type HomePage, type HomeWidget } from '../../lib/home/intent';
import type { HomeRole } from '../../lib/home/selectors';
import { repeatsSections, runSection, sectionById, sectionContext, searchWordsFor, type SectionItem, type SectionResult } from '../../lib/sections/catalog';
import SectionList from '../sections/SectionList';
import { useSectionNotes } from '../sections/useSectionNotes';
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
  role,
  teamIds,
  ledTeamIds,
  onOpenTarget,
  onOpenPage,
  onOpenReport,
  onSearch,
  onOpenTaskForm,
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
  /** Which catalog sections they may see, and whose work is theirs to see in them. */
  role: HomeRole;
  teamIds: string[];
  ledTeamIds: string[];
  onOpenTarget: (target: SearchTarget) => void;
  onOpenPage: (page: HomePage) => void;
  onOpenReport: (report: any) => void;
  /** Searches for other words (a section's "more" line). */
  onSearch: (words: string) => void;
  /** The full New task window, filled in from a search form. */
  onOpenTaskForm: (prefill: TaskFormPrefill) => void;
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

  // A report opens in a panel over this page, like a task, so the search stays.
  // "Show in Reports" in the panel goes to its team's page (and ends the search).
  const [reportShown, setReportShown] = useState<any | null>(null);
  // The panel takes the keyboard: the search bar lets go of it first, so the two never pull focus from each other.
  const setPanelReport = (report: any | null) => {
    if (report && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setReportShown(report);
  };
  const panelReport = reportShown;
  const openTarget = (target: SearchTarget) => {
    if (target.type !== 'report') return onOpenTarget(target);
    getEodReportById(target.id)
      .then((row) => (row ? setPanelReport(row) : onOpenReport({ id: target.id, report_date: target.date, user_id: target.userId, department_id: target.departmentId })))
      .catch(() => onOpenReport({ id: target.id, report_date: target.date, user_id: target.userId, department_id: target.departmentId }));
  };

  // No onDone here: openTarget decides (a task or a report opens over this page; anything else ends the search).
  const search = useWorkspaceSearch({ query, enabled: true, data, hidden, commands, canGodsEye, onOpen: openTarget });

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
    { ...named, uid, workspaceId, timeZone, role, canUseGodsEye: canGodsEye, canInvite, canCreateTask, canCreateTeam, canCreateProject, hiddenPages: homeHidden },
    submitted
  );

  // Catalog sections ("Needs you", "Stuck", …): worked out from the same data and code as Home.
  const wantsSection = result.widgets.some((w) => w.kind === 'section');
  const { reports: sectionReports, status: sectionReportStatus } = useHomeReports(wantsSection ? workspaceId : undefined, timeZone);
  const notes = useSectionNotes(issues, uid, wantsSection);
  const sections = useMemo(() => {
    const out = new Map<string, SectionResult>();
    if (!wantsSection) return out;
    const c = sectionContext({
      issues,
      reports: sectionReports,
      members,
      departments,
      uid: uid || null,
      firstName: '',
      timeZone,
      role,
      teamIds,
      ledTeamIds,
      projectIds: projects.map((p: any) => p.id),
      projects,
      reviewNotes: notes.reviewNotes,
      blockedNotes: notes.blockedNotes,
    });
    for (const w of result.widgets) if (w.kind === 'section') out.set(w.id, runSection(w.id, c));
    return out;
  }, [wantsSection, result.widgets, issues, sectionReports, members, departments, uid, timeZone, role, teamIds, ledTeamIds, projects, notes]);
  // Sections read reports too: until they arrive, a section waits rather than showing half its rows.
  const sectionsReady = !wantsSection || sectionReportStatus !== 'loading';
  const openSectionItem = (item: SectionItem) => {
    if (item.issueId) return onOpenTarget({ type: 'issue', issueId: item.issueId });
    if (item.report) return setPanelReport(item.report);
    if (item.projectId) return onOpenTarget({ type: 'project', projectId: item.projectId, tab: 'tasks' });
  };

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

  // 0. Something to write ("report", "new task", "add a to-do …"): the form itself, in place of its button.
  const compose = composeFor(words, widgets, { writeReport: !homeHidden.includes('eod'), createTask: canCreateTask });

  // 1. Actions and pages: the ones the words ask for, then the ones they name.
  const top: SearchResultRow[] = [];
  const seen = new Set<string>(compose ? [commandOfCompose(compose)] : []);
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
  // A Tasks list whose every task a section on this page already shows is left out: the section says
  // the same with more ("things i need to finish today?" gave a Tasks list and Today with one task).
  // While sections load, such a list waits too, so it never shows and then vanishes.
  const sectionResults = Array.from(sections.values());
  const repeatsASection = (w: HomeWidget) =>
    w.kind === 'tasks' && wantsSection && (!sectionsReady || repeatsSections(filterTasks(issues, w.q, timeZone).map((i: any) => i.id), sectionResults));
  const lists = widgets.filter((w) => !isButton(w) && w.kind !== 'search' && !repeatsASection(w));
  const counts = lists.map((w) =>
    w.kind === 'section' ? (sectionsReady ? (sections.get(w.id)?.items.length ?? 0) + (sections.get(w.id)?.more ? 1 : 0) : null) : widgetCount(w, shared)
  );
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
  // A question already answered (by a list or section with rows, or by GodsEye) wants that
  // answer, not every record that happens to share a word with it (retest 52 stress test).
  const answered =
    counts.some((n) => (n || 0) > 0) || Boolean(reportCount) || widgets.some((w) => w.kind === 'ask') || (wantsSection && !sectionsReady);
  // A section with rows is an answer too, question mark or not ("my day", retest 53 C5).
  const sectionAnswered = lists.some((w, i) => w.kind === 'section' && (counts[i] || 0) > 0) || (wantsSection && !sectionsReady);
  const wordMatchesWanted = Boolean(searchWidget) || !answered || (!isQuestionText(words) && !sectionAnswered);
  const records = !wordMatchesWanted
    ? []
    : search.groups
        .filter((g) => g.id && !['places', 'more', 'ask'].includes(g.id) && !covered.has(g.id))
        .sort((a, b) => Number(asked.has(b.id as string)) - Number(asked.has(a.id as string)));
  const more = (groupById('more')?.rows || []).filter((r) => !seen.has(r.key));
  const askAtEnd = askRow && !seen.has(askRow.key) ? askRow : null;

  const recordCount = records.reduce((n, g) => n + g.rows.length, 0);
  const listsWithRows = counts.filter((n) => (n || 0) > 0).length + (reportCount ? 1 : 0);
  // Something else has results: an empty list steps aside instead of saying "No tasks" next to them.
  const anyResults = top.filter((r) => r.key !== 'ask').length + recordCount + listsWithRows + more.length > 0;
  const nothing = !anyResults && !lists.length && !compose;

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
        {compose && (
          <Slot key={`compose:${compose.kind}${compose.kind === 'task' ? `:${compose.type}` : ''}`} sx={{ mb: top.length || lists.length || records.length ? 6 : 0 }}>
            <SearchCompose
              compose={compose}
              workspaceId={workspaceId}
              uid={uid}
              timeZone={timeZone}
              projects={projects}
              teams={teams}
              people={people}
              members={members}
              onOpenIssue={(issueId) => onOpenTarget({ type: 'issue', issueId })}
              onOpenPage={onOpenPage}
              onOpenTaskForm={onOpenTaskForm}
            />
          </Slot>
        )}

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
                    onOpenReport={setPanelReport}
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
            case 'section': {
              const def = sectionById(w.id);
              const res = sections.get(w.id);
              if (!def) return null;
              if (!sectionsReady || !res)
                return (
                  <Box key={`${i}:section:${w.id}`} sx={gap}>
                    <RowListSkeleton rows={3} avatar={false} />
                  </Box>
                );
              return counts[i] === 0 && hideIfEmpty ? null : (
                <Slot key={`${i}:section:${w.id}`} sx={gap}>
                  <SectionList
                    def={def}
                    result={res}
                    limit={8}
                    sx={{ mt: 0 }}
                    onOpenItem={openSectionItem}
                    onOpenMore={(more) => onSearch(searchWordsFor(more.section))}
                  />
                </Slot>
              );
            }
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
      <ReportPanel
        report={panelReport}
        onClose={() => setPanelReport(null)}
        members={members}
        departments={departments}
        onShowInReports={onOpenReport}
      />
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

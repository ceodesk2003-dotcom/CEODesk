'use client';

import { BriefingSkeleton, RowListSkeleton } from '../linear/ShimmerSkeleton';
import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Button } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { HomeItem, HomeRole, type BriefingSource, type BriefingSegment } from '../../lib/home/selectors';
import { homeSections, runSection, sectionContext, searchWordsFor } from '../../lib/sections/catalog';
import SectionList from '../sections/SectionList';
import { useSectionNotes } from '../sections/useSectionNotes';
import { SETUP_STEPS, newestOtherMember, type SetupStep } from '../../lib/home/setup';
import TextButton from '../ui/TextButton';
import ReportPanel from '../reports/ReportPanel';
import Briefing from './Briefing';
import AskGodsEye from './AskGodsEye';
import type { HomePage } from '../../lib/home/intent';
import { askSuggestionsFor } from '../../lib/home/askSuggestions';
import { useHomeReports } from './useHomeReports';
import { useDailyBriefing } from './useDailyBriefing';
import HomeTodoRow from './HomeTodoRow';
import LateTaskActions from './LateTaskActions';
import ReviewActions from './ReviewActions';
import { useDemoVisitorName } from '../linear/shell/DemoWelcome';
import { canChangeTask, isTaskReviewer, needsReviewFrom } from '../../lib/permissions';
import { useMyTodos } from '../todos/useMyTodos';
import { dateInTimeZone, isOnLocalDate } from '../../lib/dates';
import { useToast } from '../../contexts/ToastContext';

const LIST_LIMIT = 5;


/**
 * Home: a greeting, a short briefing, then what happened, what needs you, and
 * what's planned. Every row is a real task or report you can open.
 */
export default function HomeView({
  issues: liveIssues,
  loadingIssues,
  issuesFresh,
  members,
  departments,
  projects = [],
  role,
  teamIds,
  ledTeamIds,
  canUseGodsEye,
  canCreateTeam = false,
  canCreateTask = true,
  canCreateProject = false,
  hiddenPages = [],
  setup,
  setupLoading = false,
  onCreateTeam,
  onAddTask,
  onOpenIssue,
  onOpenView,
  onOpenReport,
  onInvite,
  onCreateProject,
  onOpenPage,
  onSearch,
}: {
  issues: any[];
  loadingIssues: boolean;
  /** The live task list has arrived (not just the copy saved in the browser). */
  issuesFresh: boolean;
  members: any[];
  departments: any[];
  /** Projects the person can see, for the search to name and filter by. */
  projects?: any[];
  role: HomeRole;
  teamIds: string[];
  ledTeamIds: string[];
  canUseGodsEye: boolean;
  /** The person may create teams: the search offers it as a button. */
  canCreateTeam?: boolean;
  /** The person may create tasks: the search offers it as a button. */
  canCreateTask?: boolean;
  /** The person may start projects: the search offers it as a button. */
  canCreateProject?: boolean;
  /** Pages the person can't open (not allowed, or not set up yet): search never offers them. */
  hiddenPages?: string[];
  /** The new workspace's next first step, for the people who run it; null once set up. */
  setup: Exclude<SetupStep, 'done'> | null;
  /** The workspace's first steps aren't known yet: show nothing below the greeting rather than guess. */
  setupLoading?: boolean;
  onCreateTeam: () => void;
  /** Opens the new-task form (the first-steps guide). */
  onAddTask: () => void;
  onOpenIssue: (issueId: string) => void;
  onOpenView: (view: 'issues' | 'eod' | 'godseye') => void;
  /** Opens the Reports page at this report and points it out. */
  onOpenReport: (report: { id: string; date: string; userId?: string | null; departmentId?: string | null; projectIds?: string[] }) => void;
  /** Opens the invite form; given only to people who may invite. */
  onInvite?: () => void;
  onCreateProject?: () => void;
  /** Opens a page of the app. */
  onOpenPage: (page: HomePage) => void;
  /** Shows the search page for these words (what Home leaves out is found there). */
  onSearch?: (words: string) => void;
}) {
  const { currentWorkspace, currentUser, timeZone, capabilities } = useAuth();
  const uid = currentUser?.uid || currentUser?.id || null;
  // In the demo, greet the visitor by the name they gave, not the shared demo account's.
  // Until the workspace has loaded it isn't known yet; a stored visitor name exists only in a demo visit.
  const visitorName = useDemoVisitorName(currentWorkspace ? Boolean(currentWorkspace.isDemo) : true);
  const firstName =
    visitorName || String(currentUser?.firstname || currentUser?.name || '').trim().split(/\s+/)[0] || 'there';
  const workspaceId = currentWorkspace?.id;
  const { reports, status: reportStatus, retry } = useHomeReports(workspaceId, timeZone);
  const toast = useToast();

  // A decision made on a row (new date, done, approve, send back) shows at
  // once: the saved fields cover the task until the live list has them too,
  // so the row never waits on the live connection. Kept 15 s at most.
  const [saved, setSaved] = useState<Record<string, Record<string, any>>>({});
  const savedOnRow = (issueId: string, fields: Record<string, any>) => {
    setSaved((all) => ({ ...all, [issueId]: fields }));
    setTimeout(() => setSaved((all) => (all[issueId] === fields ? dropKey(all, issueId) : all)), 15000);
  };
  useEffect(() => {
    setSaved((all) => {
      let next = all;
      for (const [id, fields] of Object.entries(all)) {
        const row = liveIssues.find((i) => i.id === id);
        if (!row || Object.entries(fields).every(([k, v]) => (row[k] ?? null) === v)) next = dropKey(next, id);
      }
      return next;
    });
  }, [liveIssues]);
  const issues = useMemo(
    () => (Object.keys(saved).length === 0 ? liveIssues : liveIssues.map((i) => (saved[i.id] ? { ...i, ...saved[i.id] } : i))),
    [liveIssues, saved]
  );

  // Your own to-dos due today or late lead "Today". Only you see them; the
  // briefing and search never read them. Undated ones stay on the To-do page.
  // One you tick today stays, struck through, so you see what you got done;
  // it leaves tomorrow.
  const { todos, status: todoStatus, toggle: toggleTodo } = useMyTodos(workspaceId, uid);
  const todayLocal = dateInTimeZone(new Date(), timeZone);
  const dueTodos = useMemo(
    () =>
      todos
        .filter((x) => x.due_date && x.due_date <= todayLocal && (!x.done_at || isOnLocalDate(x.done_at, todayLocal, timeZone)))
        .sort((a, b) => (a.due_date || '').localeCompare(b.due_date || '') || a.created_at.localeCompare(b.created_at)),
    [todos, todayLocal, timeZone]
  );
  const todoDateLabel = (due: string) =>
    due === todayLocal
      ? 'Today'
      : `Due ${new Date(`${due}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })}`;

  // What reviewers asked to change on your tasks that came back, and why blocked tasks are
  // blocked: shown under their rows (search shows the same notes).
  const { reviewNotes, blockedNotes } = useSectionNotes(issues, uid);

  // Home's sections come from the catalog (src/lib/sections/catalog.ts), worked out once.
  const sections = useMemo(
    () =>
      sectionContext({
        issues,
        reports,
        members,
        departments,
        uid,
        firstName,
        timeZone,
        role,
        teamIds,
        ledTeamIds,
        projectIds: projects.map((p: any) => p.id),
        projects,
        reviewNotes,
        blockedNotes,
      }),
    [issues, reports, members, departments, uid, firstName, timeZone, role, teamIds, ledTeamIds, projects, reviewNotes, blockedNotes]
  );
  const home = sections.home;

  // --- Briefing: written overnight by the daily-briefings job ---------------
  // The lists below stay live; the briefing is last night's read of the day.
  const daily = useDailyBriefing(workspaceId, uid, timeZone);
  const briefing = daily.briefing;
  // The lists wait for live tasks and reports, so they never flash "nothing".
  const listsReady = !loadingIssues && issuesFresh && reportStatus !== 'loading' && (todoStatus !== 'loading' || !uid || !workspaceId);
  const [revealed, setRevealed] = useState(false);
  // The sentence types itself out once a day; later visits that day show it at once.
  const typedKey = `ceodesk:briefing-typed:${uid || 'anon'}:${home.today}`;
  const [animateBriefing] = useState(() => {
    try {
      return typeof window === 'undefined' || window.localStorage.getItem(typedKey) !== '1';
    } catch {
      return true;
    }
  });
  const markTyped = () => {
    try {
      window.localStorage.setItem(typedKey, '1');
    } catch {
      // storage blocked: it just types again next time
    }
  };
  // No briefing (a quiet day, or before the first night): show the lists at once.
  useEffect(() => {
    if (daily.status === 'ready' && !daily.briefing) setRevealed(true);
  }, [daily.status, daily.briefing]);

  // --- The guide: what to do next, written out like the briefing -------------
  // Fixed sentences, not AI: one step at a time, with one button that appears
  // once the sentence is written. A new workspace gets its first steps; later,
  // on a day without a briefing, it asks for the daily report.
  const workspaceName = currentWorkspace?.companyName || currentWorkspace?.name || 'your workspace';
  type Guide = { key: string; segments: BriefingSegment[]; action: string; run: () => void; step?: number };
  const guide: Guide | null = useMemo(() => {
    const seg = (text: string, bright = false): BriefingSegment => (bright ? { text, bright } : { text });
    const step = setup ? SETUP_STEPS.indexOf(setup) + 1 : undefined;
    if (setup === 'invite' && onInvite) {
      return {
        key: 'invite',
        step,
        segments: [
          seg(`Welcome to ${workspaceName}. It’s only you here for now, so I’ve kept things simple. `),
          seg('Invite the first person', true),
          seg(', and I’ll open the rest as your team arrives.'),
        ],
        action: 'Invite your team',
        run: onInvite,
      };
    }
    if (setup === 'team') {
      const joined = newestOtherMember(members, uid);
      const joinedName = String(joined?.firstname || joined?.name || '').trim().split(/\s+/)[0];
      return {
        key: joined ? 'team-joined' : 'team-waiting',
        step,
        segments: joined
          ? [seg(`${joinedName || 'Someone'} has joined. Next, `), seg('create a team', true), seg(', so people and their work have a home.')]
          : [
              seg('Your invite is on its way. While you wait, '),
              seg('create your first team', true),
              seg(', so people and their work have a home when they arrive.'),
            ],
        action: 'Create a team',
        run: onCreateTeam,
      };
    }
    if (setup === 'task') {
      const team = departments[0]?.name;
      return {
        key: 'task',
        step,
        segments: [
          seg(team ? `${team} is ready. Now ` : 'Your team is ready. Now '),
          seg('add the first task', true),
          seg(' and assign it to someone. Everyone will see what’s theirs, right here.'),
        ],
        action: 'Add a task',
        run: onAddTask,
      };
    }
    if (setupLoading) return null;
    if (setup || daily.status !== 'ready' || briefing || reportStatus !== 'ready') return null;
    // Set up, and no briefing today: the daily report is what fills this page.
    if (role === 'manager') {
      if (reports.length > 0) return null;
      return {
        key: 'report-first',
        segments: [
          seg('You’re set. Each evening, people send a two-minute report. The next morning, '),
          seg('I’ll turn those reports into your briefing', true),
          seg(', right here.'),
        ],
        action: 'Write today’s report',
        run: () => onOpenView('eod'),
      };
    }
    if (reports.some((r: any) => r.user_id === uid)) return null;
    return {
      key: 'report',
      segments: [
        seg('Before you finish today, '),
        seg('send a two-minute report', true),
        seg('. It’s how your team knows where things stand, and how I write tomorrow’s briefing.'),
      ],
      action: 'Write today’s report',
      run: () => onOpenView('eod'),
    };
  }, [setup, setupLoading, onInvite, onCreateTeam, onAddTask, onOpenView, workspaceName, members, uid, departments, daily.status, briefing, reportStatus, role, reports]);

  // Each message is written out once; after that it's simply there.
  const guideTypedKey = guide ? `ceodesk:guide-typed:${uid || 'anon'}:${workspaceId || ''}:${guide.key}` : null;
  const guideAnimate = useMemo(() => {
    if (!guideTypedKey) return false;
    try {
      return window.localStorage.getItem(guideTypedKey) !== '1';
    } catch {
      return true;
    }
  }, [guideTypedKey]);
  const [guideDoneKey, setGuideDoneKey] = useState<string | null>(null);
  const guideDone = Boolean(guide && guideDoneKey === guide.key);
  const finishGuide = () => {
    if (!guide || !guideTypedKey) return;
    setGuideDoneKey(guide.key);
    try {
      window.localStorage.setItem(guideTypedKey, '1');
    } catch {
      // storage blocked: it's written out again next time
    }
  };
  // While there's a step to take, the rest waits for it; empty lists don't show at all.
  const homeResults = useMemo(
    () => homeSections(role).map((def) => ({ def, result: runSection(def.id, sections, 'home') })),
    [role, sections]
  );
  const sectionEmpty = (r: { result: { items: unknown[]; more?: unknown } }) => r.result.items.length === 0 && !r.result.more;
  const todayEmpty = dueTodos.length === 0 && homeResults.every((r) => r.def.id !== 'today' || sectionEmpty(r));
  const listsEmpty = dueTodos.length === 0 && homeResults.every(sectionEmpty);
  const showLists = !setup && !setupLoading && !(guide && listsReady && listsEmpty);
  const shown = guide ? guideDone : revealed;

  // --- Panels and GodsEye ---------------------------------------------------
  const [openReport, setOpenReport] = useState<any | null>(null);
  // A task or report the briefing mentions: tasks open in their panel; reports
  // open here when they're among this week's, otherwise on the Reports page.
  const openSource = (source: BriefingSource) => {
    if (source.type === 'issue') onOpenIssue(source.id);
    else if (source.type === 'report') {
      const report = reports.find((r) => r.id === source.id);
      if (report) setOpenReport(report);
      else onOpenReport({ id: source.id, date: source.date });
    }
  };
  const openItem = (item: HomeItem & { projectId?: string }) => {
    if (item.issueId) onOpenIssue(item.issueId);
    else if (item.report) setOpenReport(item.report);
    else if (item.projectId) onOpenPage('projects');
  };

  // Places to start asking: general questions that fit the role.
  const askSuggestions = useMemo(() => askSuggestionsFor(role), [role]);

  // --- Layout ------------------------------------------------------------------
  const fade = (on: boolean, delay = 0) => ({
    opacity: on ? 1 : 0,
    transform: on ? 'none' : 'translateY(6px)',
    // The staggered reveal belongs to the first, typed visit of the day.
    transition: animateBriefing ? `opacity 600ms ease ${delay}ms, transform 600ms ease ${delay}ms` : 'none',
  });

  // A late task of yours gets its two decisions on the row: a new date, or done.
  const lateTask = (item: HomeItem) => {
    if (item.flag !== 'Overdue' || !item.issueId || !workspaceId) return null;
    const issue = issues.find((i) => i.id === item.issueId);
    return issue && canChangeTask(issue, uid, capabilities, projects) ? issue : null;
  };
  // Work waiting for your review gets its two decisions: approve, or send back.
  const reviewTask = (item: HomeItem) => {
    if (item.flag !== 'Waiting for your review' || !item.issueId || !workspaceId) return null;
    const issue = issues.find((i) => i.id === item.issueId);
    return issue && isTaskReviewer(issue, uid, capabilities, projects) ? issue : null;
  };

  // A row's own decisions: a late task of yours gets a new date or done; work waiting for your review gets approve or send back.
  const rowActions = (item: HomeItem) => {
    const late = lateTask(item);
    if (late && workspaceId)
      return (
        <LateTaskActions
          issue={late}
          workspaceId={workspaceId}
          user={currentUser}
          members={members}
          projects={projects}
          timeZone={timeZone}
          sendsForReview={needsReviewFrom(late) && !isTaskReviewer(late, uid, capabilities, projects)}
          onSaved={(fields) => savedOnRow(late.id, fields)}
        />
      );
    const toReview = reviewTask(item);
    if (toReview && workspaceId)
      return (
        <ReviewActions issue={toReview} workspaceId={workspaceId} user={currentUser} timeZone={timeZone} onSaved={(fields) => savedOnRow(toReview.id, fields)} />
      );
    return null;
  };

  // Your own to-dos lead "Today". Only you see them; search and the briefing never read them.
  const todoRows = (
    <>
      {dueTodos.slice(0, LIST_LIMIT).map((todo) => (
        <HomeTodoRow
          key={todo.id}
          todo={todo}
          late={!todo.done_at && (todo.due_date || '') < todayLocal}
          dateLabel={todoDateLabel(todo.due_date || todayLocal)}
          task={todo.issue_id ? issues.find((i) => i.id === todo.issue_id) : undefined}
          onToggle={() => toggleTodo(todo).catch((e) => toast.error(e, 'Couldn’t save that.'))}
          onOpenList={() => onOpenPage('todos')}
          onOpenTask={(task) => onOpenIssue(task.id)}
        />
      ))}
      {dueTodos.length > LIST_LIMIT && (
        <TextButton onClick={() => onOpenPage('todos')} sx={{ mt: 1, mb: 1, ml: -1 }}>
          {`and ${dueTodos.length - LIST_LIMIT} more to-dos`}
        </TextButton>
      )}
    </>
  );

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
      <Box
        sx={{
          pt: { xs: 5, md: 13 },
          pb: 20,
          pl: { xs: 2.5, sm: 5, md: '10vw', lg: '16vw' },
          pr: { xs: 2.5, sm: 5, md: 8 },
          maxWidth: { md: 'calc(10vw + 760px)', lg: 'calc(16vw + 760px)' },
        }}
      >
        <Typography
          component="h1"
          sx={{
            fontSize: { xs: '2.5rem', sm: '3rem', md: t.typography.fontSize.display },
            lineHeight: t.typography.lineHeight.display,
            fontWeight: t.typography.weights.display,
            letterSpacing: t.typography.tracking.display,
            color: t.colors.textPrimary,
            textWrap: 'balance',
            animation: animateBriefing ? 'homeGreeting 800ms ease both' : 'none',
            '@keyframes homeGreeting': { from: { opacity: 0 }, to: { opacity: 1 } },
          }}
        >
          Hi {firstName},
        </Typography>

        {!guide && !setup && !setupLoading && daily.status === 'loading' && <BriefingSkeleton />}
        {guide && (
          <>
            <Briefing
              key={guide.key}
              text={guide.segments.map((g) => g.text).join('')}
              segments={guide.segments}
              animate={guideAnimate}
              onDone={finishGuide}
            />
            <Box
              aria-hidden={!guideDone}
              inert={!guideDone || undefined}
              sx={{
                mt: 5,
                display: 'flex',
                alignItems: 'center',
                gap: 2.5,
                opacity: guideDone ? 1 : 0,
                transform: guideDone ? 'none' : 'translateY(6px)',
                transition: guideAnimate ? 'opacity 500ms cubic-bezier(0.23, 1, 0.32, 1), transform 500ms cubic-bezier(0.23, 1, 0.32, 1)' : 'none',
                '@media (prefers-reduced-motion: reduce)': { transform: 'none', transition: 'opacity 200ms ease' },
              }}
            >
              <Button onClick={guide.run} sx={primaryButtonSx}>
                {guide.action}
              </Button>
              {guide.step && (
                <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, fontVariantNumeric: 'tabular-nums' }}>
                  Step {guide.step} of {SETUP_STEPS.length}
                </Typography>
              )}
            </Box>
          </>
        )}
        {!guide && !setupLoading && briefing && (
          <Briefing
            text={briefing.text}
            segments={briefing.segments}
            onOpenSource={openSource}
            animate={animateBriefing}
            onDone={() => {
              markTyped();
              setRevealed(true);
            }}
          />
        )}

        {canUseGodsEye && !setup && !setupLoading && (
          <Box sx={fade(shown)} aria-hidden={!shown}>
            <AskGodsEye workspaceId={workspaceId} ready={shown} suggestions={askSuggestions} onContinue={() => onOpenView('godseye')} issues={issues} onOpenIssue={onOpenIssue} />
          </Box>
        )}

        {showLists && (
        <Box aria-hidden={!shown} sx={{ maxWidth: 680 }}>
          {shown && !listsReady && <Box sx={{ mt: 6 }}><RowListSkeleton rows={3} avatar={false} /></Box>}
          {/* Only what is yours to act on: your day, then what needs you. The rest (others' plans,
              what was finished) is in the briefing's sentence and in search. */}
          {homeResults.map(({ def, result }, index) => (
            <Box key={def.id} sx={{ ...fade(shown && listsReady, index * 220), display: listsReady ? 'block' : 'none' }}>
              <SectionList
                id={def.id === 'needs_you' ? 'home-needs' : `home-${def.id}`}
                def={def}
                result={result}
                limit={LIST_LIMIT}
                empty={def.home?.empty}
                before={def.id === 'today' && dueTodos.length > 0 ? todoRows : undefined}
                after={
                  def.id === 'today' && todayEmpty ? (
                    <TextButton onClick={() => onOpenPage('todos')} sx={{ ml: -1 }}>
                      Add a to-do
                    </TextButton>
                  ) : undefined
                }
                actions={rowActions}
                onOpenItem={openItem}
                onOpenMore={(more) => onSearch?.(searchWordsFor(more.section))}
              />
            </Box>
          ))}

          {reportStatus === 'error' && (
            <Box sx={{ mt: 6, display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
                Daily reports didn’t load, so your plan and reported problems are missing.
              </Typography>
              <TextButton onClick={retry}>Retry</TextButton>
            </Box>
          )}
        </Box>
        )}
      </Box>

      <ReportPanel
        report={openReport}
        onClose={() => setOpenReport(null)}
        members={members}
        departments={departments}
        onShowInReports={(r) =>
          onOpenReport({ id: r.id, date: r.report_date, userId: r.user_id, departmentId: r.department_id, projectIds: r.projectIds })
        }
      />
    </Box>
  );
}

/** A copy of the object without one key. */
function dropKey<T>(all: Record<string, T>, key: string): Record<string, T> {
  const { [key]: _gone, ...rest } = all;
  return rest;
}

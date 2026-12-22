'use client';

import { BriefingSkeleton, RowListSkeleton } from '../linear/ShimmerSkeleton';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography, Button } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { buildHome, HomeItem, HomeRole, type BriefingSource, type BriefingSegment } from '../../lib/home/selectors';
import { SETUP_STEPS, newestOtherMember, type SetupStep } from '../../lib/home/setup';
import Section from '../ui/Section';
import Row from '../ui/Row';
import { PersonChip } from '../ui/People';
import EmptyState from '../ui/EmptyState';
import TextButton from '../ui/TextButton';
import SidePanel from '../ui/SidePanel';
import Briefing from './Briefing';
import AskGodsEye from './AskGodsEye';
import HomeDynamicSlot from './HomeDynamicSlot';
import { useHomeIntent } from './useHomeIntent';
import type { HomePage, TaskPrefill } from '../../lib/home/intent';
import type { SearchData, SearchTarget } from '../../lib/search/useWorkspaceSearch';
import { askSuggestionsFor } from '../../lib/home/askSuggestions';
import { useHomeReports } from './useHomeReports';
import { useDailyBriefing } from './useDailyBriefing';
import HomeTodoRow from './HomeTodoRow';
import LateTaskActions from './LateTaskActions';
import ReviewActions from './ReviewActions';
import { getChangesAskedNotes } from '../../lib/supabaseService';
import { canChangeTask, isTaskReviewer, needsReviewFrom } from '../../lib/permissions';
import { useMyTodos } from '../todos/useMyTodos';
import { dateInTimeZone, isOnLocalDate } from '../../lib/dates';
import { useToast } from '../../contexts/ToastContext';

const LIST_LIMIT = 5;

const MOOD_LABEL: Record<string, string> = { on_track: 'On track', at_risk: 'At risk', blocked: 'Blocked' };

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
  searchData,
  setup,
  setupLoading = false,
  onCreateTeam,
  onAddTask,
  onAddTodo,
  onOpenIssue,
  onOpenView,
  onOpenReport,
  onInvite,
  onCreateProject,
  onOpenPage,
  onOpenTarget,
  searchQuery = '',
  searchSubmitRef,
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
  /** What the search looks through: the tasks, people, teams and projects the person can see. */
  searchData: SearchData;
  /** The new workspace's next first step, for the people who run it; null once set up. */
  setup: Exclude<SetupStep, 'done'> | null;
  /** The workspace's first steps aren't known yet: show nothing below the greeting rather than guess. */
  setupLoading?: boolean;
  onCreateTeam: () => void;
  /** Opens the new-task form, optionally seeded from the search. */
  onAddTask: (prefill?: TaskPrefill) => void;
  /** Opens the To-do page with these words ready to add. */
  onAddTodo: (title: string) => void;
  onOpenIssue: (issueId: string) => void;
  onOpenView: (view: 'issues' | 'eod' | 'godseye') => void;
  /** Opens the Reports page at this report and points it out. */
  onOpenReport: (report: { id: string; date: string; userId?: string | null; departmentId?: string | null; projectIds?: string[] }) => void;
  /** Opens the invite form; given only to people who may invite. */
  onInvite?: () => void;
  onCreateProject?: () => void;
  /** Opens a page of the app. */
  onOpenPage: (page: HomePage) => void;
  /** Opens a task, person, team, project, message, report, doc, or GodsEye with a question. */
  onOpenTarget: (target: SearchTarget) => void;
  /** Words searched from the bar at the bottom: Home answers them in place of the briefing. */
  searchQuery?: string;
  /** Filled with Home's action for that answer (Search pressed again on the same words). */
  searchSubmitRef?: React.MutableRefObject<(() => void) | null>;
}) {
  const { currentWorkspace, currentUser, timeZone, capabilities } = useAuth();
  const uid = currentUser?.uid || currentUser?.id || null;
  const firstName = String(currentUser?.firstname || currentUser?.name || '').trim().split(/\s+/)[0] || 'there';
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

  // --- Search: words searched from the bar replace the briefing area below ----
  // Rules show a first view at once; the AI reads the words as soon as they arrive.
  const query = searchQuery;
  const active = query.trim().length > 0;
  const named = useMemo(
    () => ({
      teams: departments.map((d: any) => ({ id: d.id, name: d.name })),
      projects: projects.map((p: any) => ({ id: p.id, name: p.name })),
      people: members
        .map((m: any) => ({ id: m.uid || m.id, name: m.name || `${m.firstname || ''} ${m.lastname || ''}`.trim() }))
        .filter((m: any) => m.id && m.name),
      projectTeams: Object.fromEntries(projects.map((p: any) => [p.id, { teamId: p.department_id || null, finished: p.status === 'completed' }])),
      jobTitles: Object.fromEntries(members.filter((m: any) => m.jobTitle).map((m: any) => [m.uid, String(m.jobTitle)])),
    }),
    [departments, projects, members]
  );
  const { result, waiting } = useHomeIntent(query, {
    ...named,
    uid,
    workspaceId,
    timeZone,
    canUseGodsEye,
    canInvite: Boolean(onInvite),
    canCreateTask,
    canCreateTeam,
    canCreateProject: canCreateProject && Boolean(onCreateProject),
    hiddenPages,
  });
  const submitRef = useRef<(() => void) | null>(null);
  // Enter pressed while the AI is still reading: act as soon as it answers.
  const enterPending = useRef(false);
  const submit = () => {
    if (waiting) enterPending.current = true;
    else submitRef.current?.();
  };
  useEffect(() => {
    enterPending.current = false;
  }, [query]);
  useEffect(() => {
    if (waiting || !enterPending.current) return;
    enterPending.current = false;
    submitRef.current?.();
  }, [waiting, result]);
  useEffect(() => {
    if (!searchSubmitRef) return;
    searchSubmitRef.current = submit;
    return () => {
      searchSubmitRef.current = null;
    };
  });

  // What reviewers asked to change on your tasks that came back: shown under their rows.
  const sentBackIds = useMemo(
    () =>
      issues
        .filter((i: any) => i.assignee_id === uid && i.needs_review && i.changes_asked_at && i.status !== 'in_review')
        .map((i: any) => `${i.id}:${i.changes_asked_at}`)
        .sort()
        .join(','),
    [issues, uid]
  );
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  useEffect(() => {
    const ids = sentBackIds ? sentBackIds.split(',').map((k) => k.split(':')[0]) : [];
    if (ids.length === 0) {
      setReviewNotes({});
      return;
    }
    let stopped = false;
    // The comment is saved just after the status: look again shortly after a send-back.
    const timer = setTimeout(() => {
      getChangesAskedNotes(ids)
        .then((notes) => !stopped && setReviewNotes(notes))
        .catch(console.error);
    }, 600);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [sentBackIds]);

  const home = useMemo(
    () =>
      buildHome({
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
        reviewNotes,
      }),
    [issues, reports, members, departments, uid, firstName, timeZone, role, teamIds, ledTeamIds, projects, reviewNotes]
  );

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
  const todayEmpty = dueTodos.length === 0 && home.todayTasks.length === 0 && home.planned.length === 0;
  const listsEmpty = home.yesterday.length === 0 && home.needs.length === 0 && todayEmpty;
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
  const openItem = (item: HomeItem) => {
    if (item.issueId) onOpenIssue(item.issueId);
    else if (item.report) setOpenReport(item.report);
  };

  // Places to start asking: general questions that fit the role.
  const askSuggestions = useMemo(() => askSuggestionsFor(role), [role]);

  // --- Layout ------------------------------------------------------------------
  const when = home.lastDayLabel === 'Yesterday' ? 'yesterday' : `on ${home.lastDayLabel}`;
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

  // "and N more" opens the rest of that list right here: another page would
  // filter differently and could show other rows (retest 40, H1 and H2).
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const list = (items: HomeItem[], more: { label: (n: number) => string; key: string }, empty: string) =>
    items.length === 0 ? (
      <EmptyState>{empty}</EmptyState>
    ) : (
      <>
        {(expanded[more.key] ? items : items.slice(0, LIST_LIMIT)).map((item) => {
          const late = lateTask(item);
          const toReview = late ? null : reviewTask(item);
          return (
            <Row
              key={item.key}
            mark={item.mark}
            title={item.title}
            meta={[
              item.flag ? (
                <Box component="span" sx={{ color: t.colors.risk }}>
                  {item.flag}
                </Box>
              ) : null,
              item.who && item.whoId ? <PersonChip uid={item.whoId} name={item.who} size={16} /> : item.who,
              item.team,
              item.note ? `“${item.note}”` : null,
            ]}
            side={item.side}
            actions={
              late && workspaceId ? (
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
              ) : toReview && workspaceId ? (
                <ReviewActions
                  issue={toReview}
                  workspaceId={workspaceId}
                  user={currentUser}
                  timeZone={timeZone}
                  onSaved={(fields) => savedOnRow(toReview.id, fields)}
                />
              ) : undefined
            }
            onClick={() => openItem(item)}
          />
          );
        })}
        {items.length > LIST_LIMIT && (
          <TextButton
            aria-expanded={Boolean(expanded[more.key])}
            onClick={() => setExpanded((prev) => ({ ...prev, [more.key]: !prev[more.key] }))}
            sx={{ mt: 1, ml: -1 }}
          >
            {expanded[more.key] ? 'Show fewer' : more.label(items.length - LIST_LIMIT)}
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

        {active ? (
          <Box sx={{ mt: { xs: 4, md: 5 } }}>
          <HomeDynamicSlot
            query={query}
            uid={uid}
            result={result}
            waiting={waiting}
            issues={issues}
            projects={projects}
            departments={departments}
            members={members}
            workspaceId={workspaceId}
            timeZone={timeZone}
            searchData={searchData}
            hidden={hiddenPages}
            submitRef={submitRef}
            onAddTask={onAddTask}
            onAddTodo={onAddTodo}
            onCreateTeam={onCreateTeam}
            onCreateProject={onCreateProject}
            onInvite={onInvite}
            onOpenPage={onOpenPage}
            onOpenTarget={onOpenTarget}
            onOpenReport={(report) => setOpenReport(report)}
          />
          </Box>
        ) : (
          <>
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
          {/* Your day first, for everyone: then what needs you, then the last day. */}
          <Box sx={{ ...fade(shown && listsReady, 0), display: listsReady ? 'block' : 'none' }}>
            <Section id="home-today" label="Today">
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
              {home.todayTasks.length > 0 && list(home.todayTasks, { label: (n) => `and ${n} more due today`, key: 'todayTasks' }, '')}
              {home.planned.length > 0 &&
                list(
                  home.planned,
                  { label: (n) => `and ${n} more ${n === 1 ? 'person' : 'people'} shared plans`, key: 'planned' },
                  ''
                )}
              {todayEmpty && (
                <>
                  <EmptyState>Nothing planned for today.</EmptyState>
                  <TextButton onClick={() => onOpenPage('todos')} sx={{ ml: -1 }}>
                    Add a to-do
                  </TextButton>
                </>
              )}
            </Section>
          </Box>
          <Box sx={{ ...fade(shown && listsReady, 220), display: listsReady ? 'block' : 'none' }}>
            <Section id="home-needs" label="Needs you">
              {list(home.needs, { label: (n) => `and ${n} more waiting`, key: 'needs' }, 'Nothing needs you right now.')}
            </Section>
          </Box>
          <Box sx={{ ...fade(shown && listsReady, 440), display: listsReady ? 'block' : 'none' }}>
            <Section id="home-yesterday" label={home.lastDayLabel}>
              {list(home.yesterday, { label: (n) => `and ${n} more`, key: 'yesterday' }, `Nothing was finished or reported ${when}.`)}
            </Section>
          </Box>

          {reportStatus === 'error' && (
            <Box sx={{ mt: 6, display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
                Daily reports didn’t load, so reported work and plans are missing.
              </Typography>
              <TextButton onClick={retry}>Retry</TextButton>
            </Box>
          )}
        </Box>
        )}
          </>
        )}
      </Box>

      <SidePanel
        open={Boolean(openReport)}
        onClose={() => setOpenReport(null)}
        title={openReport ? `${members.find((m) => m.uid === openReport.user_id)?.name || 'Someone'}’s report` : ''}
      >
        {openReport && (
          <>
            <Box
              component="dl"
              sx={{
                mt: 4,
                display: 'grid',
                gridTemplateColumns: '96px 1fr',
                rowGap: 1.75,
                columnGap: 2,
                fontSize: t.typography.fontSize.regular,
                '& dt': { color: t.colors.textTertiary },
                '& dd': { m: 0, color: t.colors.textSecondary },
              }}
            >
              <dt>Date</dt>
              <dd>{openReport.report_date}</dd>
              <dt>Status</dt>
              <Box component="dd" sx={{ color: openReport.mood === 'on_track' ? undefined : `${t.colors.risk} !important` }}>
                {MOOD_LABEL[openReport.mood] || openReport.mood}
              </Box>
              <dt>Team</dt>
              <dd>{departments.find((d) => d.id === openReport.department_id)?.name || 'No team'}</dd>
            </Box>
            {[
              ['Done', openReport.done_summary],
              ['Next', openReport.next_summary],
              ['Blockers', openReport.blockers],
            ]
              .filter(([, v]) => String(v || '').trim())
              .map(([label, value]) => (
                <Box key={label} sx={{ mt: 4 }}>
                  <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary, mb: 1 }}>{label}</Typography>
                  <Typography sx={{ fontSize: t.typography.fontSize.body, lineHeight: 1.6, color: t.colors.textSecondary, whiteSpace: 'pre-wrap' }}>
                    {value}
                  </Typography>
                </Box>
              ))}
            <Button
              onClick={() => {
                setOpenReport(null);
                onOpenReport({
                  id: openReport.id,
                  date: openReport.report_date,
                  userId: openReport.user_id,
                  departmentId: openReport.department_id,
                  projectIds: openReport.projectIds,
                });
              }}
              sx={{ ...primaryButtonSx, mt: 5 }}
            >
              Show in Reports
            </Button>
          </>
        )}
      </SidePanel>
    </Box>
  );
}

/** A copy of the object without one key. */
function dropKey<T>(all: Record<string, T>, key: string): Record<string, T> {
  const { [key]: _gone, ...rest } = all;
  return rest;
}

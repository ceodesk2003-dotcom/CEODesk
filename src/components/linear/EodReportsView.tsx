'use client';

import { ReportsSkeleton } from './ShimmerSkeleton';
import { AvatarStack, PersonAvatar, PersonChip } from '../ui/People';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Modal, ModalDialog, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { deleteEodReport, getEodReportsBetween, getLatestEodReportDate, getWorkspaceEodReports } from '../../lib/supabaseService';
import { matchesHighlightSnippet } from '../../lib/highlightMatch';
import { dateInTimeZone, localDate } from '../../lib/dates';
import ReportComposer, { MOODS, dayLabel, daysBetween, type ReportsScope } from '../reports/ReportComposer';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';
import { useLiveResource, updateLiveResource, type LiveStatus } from '../../lib/liveStore';
import { eodRangeKey, eodRangeStarter, finishedEventsKey, finishedEventsStarter, finishedNeedsReload } from '../../lib/liveResources';

const moodOf = (m?: string) => MOODS.find((x) => x.id === m) || MOODS[0];

const NONE: any[] = [];

/**
 * Reports and finished tasks for a span of days, kept live.
 * Finished tasks come from recorded status changes (verified), not from what
 * people wrote.
 * Both are kept for a few minutes after leaving the page (liveStore), so
 * coming back costs no request. Reports are loaded from a day before the span,
 * which makes the current week the same load Home uses.
 */
function useWeek(workspaceId: string | undefined, from: string, to: string, timeZone: string, issues: any[]) {
  const reportsFrom = useMemo(() => new Date(Date.parse(`${from}T00:00:00Z`) - 86400000).toISOString().slice(0, 10), [from]);
  const reportsKey = eodRangeKey(workspaceId, reportsFrom, to);
  const reportsStarter = useMemo(() => eodRangeStarter(workspaceId as string, reportsFrom, to), [workspaceId, reportsFrom, to]);
  const reportsRes = useLiveResource(reportsKey, reportsStarter);

  const eventsKey = finishedEventsKey(workspaceId, from, to, timeZone);
  const eventsStarter = useMemo(() => finishedEventsStarter(workspaceId as string, from, to, timeZone), [workspaceId, from, to, timeZone]);
  const eventsRes = useLiveResource(eventsKey, eventsStarter);

  // The task list is live; when a task is finished or reopened, the finished
  // list is loaded again (also if that happened while the page was closed).
  const doneSignature = useMemo(
    () =>
      issues
        .filter((i) => i.status === 'done')
        .map((i) => `${i.id}:${i.completed_at || ''}`)
        .sort()
        .join('|'),
    [issues]
  );
  const reloadEvents = eventsRes.reload;
  useEffect(() => {
    if (finishedNeedsReload(eventsKey, doneSignature)) reloadEvents();
  }, [eventsKey, doneSignature, reloadEvents]);

  const reports = useMemo(() => (reportsRes.data || NONE).filter((r: any) => r.report_date >= from), [reportsRes.data, from]);
  const setReports = useCallback(
    (update: (prev: any[]) => any[]) => updateLiveResource<any[]>(reportsKey, (prev) => update(prev || [])),
    [reportsKey]
  );
  const status: LiveStatus =
    reportsRes.status === 'error' || eventsRes.status === 'error'
      ? 'error'
      : reportsRes.status === 'ready' && eventsRes.status === 'ready'
        ? 'ready'
        : 'loading';
  const reloadReports = reportsRes.reload;
  const reload = useCallback(() => {
    reloadReports();
    reloadEvents();
  }, [reloadReports, reloadEvents]);

  return { reports, setReports, events: eventsRes.data || NONE, status, reload };
}

/** Reports shown inside a team page (its people's reports) or a project page (reports ticked for it). */
export type { ReportsScope };

export default function EodReportsView({
  departments = [],
  members = [],
  allMembers,
  issues = [],
  projects = [],
  myProjects = [],
  scope,
  onOpenIssue,
  highlightSnippet = null,
  highlightReportId = null,
  highlightReportDate = null,
  onHighlightShown,
}: {
  departments?: any[];
  members?: any[];
  /**
   * Everyone in the workspace, used only to find who to alert. `members` is
   * scoped to the viewer's teams, which usually leaves out the CEO and admins.
   */
  allMembers?: any[];
  /** Tasks this person may see; finished ones are shown per day. */
  issues?: any[];
  /** Projects this person can see, to name the ones a report was about. */
  projects?: any[];
  /** The projects this person is on: the ones they can tick in their update. */
  myProjects?: any[];
  /** Inside a team or project page: only its reports, and no form or page title. */
  scope?: ReportsScope;
  onOpenIssue?: (issueId: string) => void;
  highlightSnippet?: string | null;
  /** A report to point out (from Home): open its week, scroll to it if needed, light it up. */
  highlightReportId?: string | null;
  highlightReportDate?: string | null;
  onHighlightShown?: () => void;
}) {
  const { currentWorkspace, currentUser, timeZone } = useAuth();
  const toast = useToast();
  const uid = currentUser?.uid || currentUser?.id;

  // The person's own calendar day, not the UTC day.
  const todayStr = useMemo(() => localDate(timeZone), [timeZone]);
  const [weeksBack, setWeeksBack] = useState(0);
  const to = useMemo(() => localDate(timeZone, -7 * weeksBack), [timeZone, weeksBack]);
  const from = useMemo(() => localDate(timeZone, -7 * weeksBack - 6), [timeZone, weeksBack]);
  const { reports, setReports, events, status, reload } = useWeek(currentWorkspace?.id, from, to, timeZone, issues);

  const scopeTeam = scope && 'teamId' in scope ? scope : null;
  const scopeProject = scope && 'projectId' in scope ? scope : null;
  const [editingReport, setEditingReport] = useState<any | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  // True only right after a new update is sent, so the confirmation animates then and not on page load.
  const [justSent, setJustSent] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const highlightedRef = useRef<HTMLDivElement | null>(null);

  // Today's own report, looked up on its own so it's known whichever week is on
  // screen. undefined = still checking, null = not written yet.
  const [myTodayReport, setMyTodayReport] = useState<any | null | undefined>(undefined);
  // The current week already includes today, so this is only asked for when
  // another week is open first (a link to an old report) or the week failed.
  const needTodayLookup = myTodayReport === undefined && (weeksBack !== 0 || status === 'error');
  useEffect(() => {
    if (!currentWorkspace?.id || !uid || !needTodayLookup) return;
    let live = true;
    getEodReportsBetween(currentWorkspace.id, todayStr, todayStr)
      .then((rows: any[]) => live && setMyTodayReport((rows || []).find((r) => r.user_id === uid) || null))
      .catch(() => live && setMyTodayReport((prev: any) => (prev === undefined ? null : prev)));
    return () => {
      live = false;
    };
  }, [currentWorkspace?.id, uid, todayStr, needTodayLookup]);
  // Keep it current while this week is on screen (edits, deletes, live updates).
  useEffect(() => {
    if (weeksBack === 0 && status === 'ready') {
      setMyTodayReport(reports.find((r) => r.user_id === uid && r.report_date === todayStr) || null);
    }
  }, [reports, uid, todayStr, weeksBack, status]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => (map[m.uid] = m));
    return map;
  }, [members]);
  const deptMap = useMemo(() => {
    const map: Record<string, any> = {};
    departments.forEach((d) => (map[d.id] = d));
    return map;
  }, [departments]);
  const projectMap = useMemo(() => {
    const map: Record<string, any> = {};
    projects.forEach((p) => (map[p.id] = p));
    myProjects.forEach((p) => (map[p.id] = map[p.id] || p));
    return map;
  }, [projects, myProjects]);
  const issueMap = useMemo(() => {
    const map: Record<string, any> = {};
    issues.forEach((i) => (map[i.id] = i));
    return map;
  }, [issues]);

  // A report Home pointed to: show its week, with every team.
  useEffect(() => {
    if (!highlightReportId || !highlightReportDate) return;
    setWeeksBack(Math.max(0, Math.floor(daysBetween(highlightReportDate, todayStr) / 7)));
  }, [highlightReportId, highlightReportDate, todayStr]);

  // A report GodsEye pointed to may be in an earlier week: go to that week.
  useEffect(() => {
    if (!highlightSnippet || !currentWorkspace?.id) return;
    let cancelled = false;
    getWorkspaceEodReports(currentWorkspace.id).then((recent) => {
      if (cancelled) return;
      const hit = recent.find((r: any) =>
        matchesHighlightSnippet([r.done_summary, r.next_summary, r.blockers].filter(Boolean).join(' '), highlightSnippet)
      );
      if (hit?.report_date) setWeeksBack(Math.max(0, Math.floor(daysBetween(hit.report_date, todayStr) / 7)));
    });
    return () => {
      cancelled = true;
    };
  }, [highlightSnippet, currentWorkspace?.id, todayStr]);

  useEffect(() => {
    if ((!highlightSnippet && !highlightReportId) || status !== 'ready') return;
    const timer = setTimeout(() => {
      const el = highlightedRef.current;
      if (!el) return;
      // Scroll only when it isn't already in full view.
      const rect = el.getBoundingClientRect();
      const box = (el.closest('[data-eod-scroll]') as HTMLElement | null)?.getBoundingClientRect();
      const top = box ? box.top : 0;
      const bottom = box ? box.bottom : window.innerHeight;
      if (rect.top < top || rect.bottom > bottom) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }
      onHighlightShown?.();
    }, 80);
    return () => clearTimeout(timer);
  }, [highlightSnippet, highlightReportId, status, reports, onHighlightShown]);

  const startEdit = (report: any) => {
    setEditingReport(report);
    setComposerOpen(true);
    if (weeksBack !== 0 && report.report_date === todayStr) setWeeksBack(0);
  };

  const closeComposer = () => {
    setEditingReport(null);
    setComposerOpen(false);
  };

  // Saved from the form: shown at once, before the live list catches up.
  const handleSent = (isNew: boolean, shown: any) => {
    if (shown) {
      setReports((prev) => [
        shown,
        ...prev.filter((r) => r.id !== shown.id && !(r.user_id === shown.user_id && r.report_date === shown.report_date)),
      ]);
      if (shown.report_date === todayStr) setMyTodayReport(shown);
    }
    setJustSent(isNew);
    closeComposer();
  };

  const confirmDelete = async () => {
    if (!reportToDelete?.id || deleting) return;
    setDeleting(true);
    try {
      const deletedId = reportToDelete.id;
      await deleteEodReport(deletedId);
      setReports((prev) => prev.filter((r) => r.id !== deletedId));
      if (myTodayReport?.id === deletedId) setMyTodayReport(null);
      if (editingReport?.id === deletedId) closeComposer();
      setReportToDelete(null);
      toast.success('Update deleted.');
    } catch (err) {
      toast.error(err, "Couldn't delete the update.");
    } finally {
      setDeleting(false);
    }
  };

  // Everyone except managers sees reports from their own teams, and their own.
  // A team page shows its people's reports (and older ones filed under the team);
  // a project page shows the reports ticked for that project, from any team.
  const visibleReports = useMemo(
    () =>
      reports.filter((r) => {
        if (scopeProject) return (r.projectIds || []).includes(scopeProject.projectId);
        if (scopeTeam) return r.department_id === scopeTeam.teamId || scopeTeam.memberUids.includes(r.user_id);
        // My report: only your own. Others' updates are in their team's and project's Reports.
        return r.user_id === uid;
      }),
    [reports, uid, scopeProject, scopeTeam]
  );

  // Finished tasks per day: recorded status changes, plus completion times on tasks
  // (for work finished before history was kept). Only tasks this person can see.
  const finished = useMemo(() => {
    const seen = new Set<string>();
    const out: { day: string; issue: any }[] = [];
    const add = (issueId: string, day: string) => {
      const issue = issueMap[issueId];
      if (!issue) return;
      if (scopeProject && issue.project_id !== scopeProject.projectId) return;
      if (scopeTeam && issue.department_id !== scopeTeam.teamId && !scopeTeam.memberUids.includes(issue.assignee_id)) return;
      // My report: the tasks you finished.
      if (!scope && issue.assignee_id !== uid) return;
      const key = `${issueId}:${day}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ day, issue });
    };
    // A task counts as finished only while it is still Finished, on the day it
    // was last finished. A task that was reopened is not counted. The recorded
    // changes are a fallback for finished tasks with no completion time.
    events.forEach((e) => {
      const issue = issueMap[e.issue_id];
      if (!issue || issue.status !== 'done' || issue.completed_at) return;
      add(e.issue_id, dateInTimeZone(new Date(e.created_at), timeZone));
    });
    issues.forEach((i) => {
      if (i.status !== 'done' || !i.completed_at) return;
      const day = dateInTimeZone(new Date(i.completed_at), timeZone);
      if (day >= from && day <= to) add(i.id, day);
    });
    return out;
  }, [events, issues, issueMap, timeZone, from, to, scope, scopeProject, scopeTeam, uid]);

  const days = useMemo(() => {
    const list: string[] = [];
    for (let k = 0; k < 7; k++) {
      const d = localDate(timeZone, -7 * weeksBack - k);
      if (d <= todayStr) list.push(d);
    }
    return list
      .map((day) => {
        const dayReports = visibleReports.filter((r) => r.report_date === day);
        const dayDone = finished.filter((f) => f.day === day);
        const teamIds = Array.from(
          new Set([...dayReports.map((r) => r.department_id || ''), ...dayDone.map((f) => f.issue.department_id || '')])
        ).sort((a, b) => (deptMap[a]?.name || '~').localeCompare(deptMap[b]?.name || '~'));
        return {
          day,
          reportCount: dayReports.length,
          doneCount: dayDone.length,
          teams: teamIds.map((id) => ({
            id,
            name: id ? deptMap[id]?.name || 'Other team' : 'No team',
            reports: dayReports
              .filter((r) => (r.department_id || '') === id)
              .sort((a, b) => (a.user_id === uid ? -1 : b.user_id === uid ? 1 : 0)),
            done: dayDone.filter((f) => (f.issue.department_id || '') === id),
          })),
        };
      })
      .filter((d) => d.reportCount > 0 || d.doneCount > 0);
  }, [timeZone, weeksBack, todayStr, visibleReports, finished, deptMap, uid]);

  // Everyone writes their own update, the CEO included, from any week of the page.
  // A team's or project's Reports tab shows it too, to the people in it.
  const canWriteHere = !scope || (scopeTeam ? scopeTeam.memberUids.includes(uid) : myProjects.some((p) => p.id === scopeProject?.projectId));
  const showComposer = canWriteHere && (composerOpen || myTodayReport === null);

  // An empty week isn't a dead end: on arrival, open the latest week that has
  // updates and say so, instead of making people page back to find them.
  const [jumpedFrom, setJumpedFrom] = useState<string | null>(null);
  const triedJump = useRef(false);
  useEffect(() => {
    if (scope || triedJump.current || status !== 'ready' || weeksBack !== 0 || days.length > 0 || !currentWorkspace?.id) return;
    triedJump.current = true;
    getLatestEodReportDate(currentWorkspace.id, from, scope ? undefined : uid).then((latest) => {
      if (!latest) return;
      setWeeksBack(Math.max(1, Math.floor(daysBetween(latest, todayStr) / 7)));
      setJumpedFrom(latest);
    });
  }, [scope, status, weeksBack, days.length, currentWorkspace?.id, from, todayStr, uid]);

  const weekLabel =
    weeksBack === 0
      ? 'This week'
      : `${new Date(`${from}T12:00:00Z`).toLocaleDateString([], { month: 'short', day: 'numeric', timeZone: 'UTC' })} to ${new Date(`${to}T12:00:00Z`).toLocaleDateString([], { month: 'short', day: 'numeric', timeZone: 'UTC' })}`;

  return (
    <Box data-eod-scroll sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: scope ? { xs: 3, md: 5 } : { xs: 4, md: 9 }, pb: 12 }}>
      <Box sx={{ maxWidth: 760 }}>
        {!scope && (
          <Typography
            component="h1"
            sx={{ fontSize: t.typography.fontSize.title2, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
          >
            My report
          </Typography>
        )}

        {/* Your update */}
        {canWriteHere && !showComposer && myTodayReport && (
          <Box
            sx={{
              mt: 1, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1,
              ...(justSent && {
                animation: 'ceodeskSentIn 300ms cubic-bezier(0.23, 1, 0.32, 1)',
                '@keyframes ceodeskSentIn': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
                '@media (prefers-reduced-motion: reduce)': { animation: 'ceodeskSentFade 200ms ease', '@keyframes ceodeskSentFade': { from: { opacity: 0 }, to: { opacity: 1 } } },
              }),
            }}
          >
            {justSent && (
              <Box
                aria-hidden
                sx={{
                  width: 6, height: 6, borderRadius: '50%', bgcolor: t.colors.done, alignSelf: 'center',
                  animation: 'ceodeskDotPop 400ms cubic-bezier(0.34, 1.56, 0.64, 1) 120ms both',
                  '@keyframes ceodeskDotPop': { from: { opacity: 0, transform: 'scale(0.3)' }, to: { opacity: 1, transform: 'scale(1)' } },
                  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                }}
              />
            )}
            <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
              You sent today’s update.
            </Typography>
            <TextButton onClick={() => startEdit(myTodayReport)}>Edit it</TextButton>
          </Box>
        )}
        {showComposer && (
          <ReportComposer
            key={editingReport?.id || 'new'}
            scope={scope}
            editing={editingReport}
            autofocus={Boolean(editingReport)}
            onCancel={editingReport || composerOpen ? closeComposer : undefined}
            onSent={handleSent}
            todayReport={myTodayReport}
            members={members}
            allMembers={allMembers}
            projects={projects}
            myProjects={myProjects}
            sx={{ mt: scope ? 0 : 4 }}
          />
        )}

        {/* The week */}
        {/* Below the title and form on My report; at the top of a team's or project's tab. */}
        <Box
          component="section"
          aria-labelledby="eod-week-title"
          sx={{ mt: !scope ? { xs: 10, md: 14 } : canWriteHere && myTodayReport !== undefined ? { xs: 6, md: 8 } : 0 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <Typography id="eod-week-title" component="h2" sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
              {weekLabel}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mr: -1 }}>
              <TextButton onClick={() => { setJumpedFrom(null); setWeeksBack((w) => w + 1); }}>Earlier</TextButton>
              {weeksBack > 0 && <TextButton onClick={() => { setJumpedFrom(null); setWeeksBack((w) => Math.max(0, w - 1)); }}>Later</TextButton>}
            </Box>
          </Box>
          {jumpedFrom && (
            <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              {scope
                ? 'Nothing was shared in the last seven days, so this is the latest week with updates.'
                : 'You sent nothing in the last seven days, so this is your latest week with updates.'}
            </Typography>
          )}

          <Box sx={{ mt: 3 }}>
            {status === 'loading' && reports.length === 0 ? (
              <ReportsSkeleton />
            ) : status === 'error' ? (
              <EmptyState actionLabel="Try again" onAction={reload}>Reports didn’t load.</EmptyState>
            ) : days.length === 0 ? (
              <EmptyState>
                {scopeProject
                  ? 'No updates about this project in these days. People tick it in their daily update.'
                  : scopeTeam
                    ? 'Nothing from this team in these days.'
                    : 'You haven’t sent an update or finished a task in these days.'}
              </EmptyState>
            ) : (
              days.map((d) => (
                <Box component="section" key={d.day} aria-label={dayLabel(d.day, todayStr)} sx={{ mb: 8 }}>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 2 }}>
                    <Typography component="h3" sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}>
                      {dayLabel(d.day, todayStr)}
                    </Typography>
                    <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                      {[
                        d.reportCount ? `${d.reportCount} ${d.reportCount === 1 ? 'update' : 'updates'}` : null,
                        d.doneCount ? `${d.doneCount} ${d.doneCount === 1 ? 'task' : 'tasks'} finished` : null,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </Typography>
                  </Box>

                  {d.teams.map((team) => (
                    <Box key={team.id || 'none'} sx={{ mt: 3 }}>
                      {scopeProject && (departments.length > 1 || !team.id) && (
                        <Typography component="h4" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                          {team.name}
                          <AvatarStack uids={team.reports.map((r) => r.user_id)} size={18} />
                        </Typography>
                      )}

                      {team.done.length > 0 && (
                        <Box sx={{ mb: 1.5 }}>
                          {team.done.map(({ issue }) => {
                            const owner = issue.assignee_id ? memberMap[issue.assignee_id] : null;
                            return (
                              <Box
                                key={`${issue.id}-${d.day}`}
                                component={onOpenIssue ? 'button' : 'div'}
                                type={onOpenIssue ? 'button' : undefined}
                                onClick={onOpenIssue ? () => onOpenIssue(issue.id) : undefined}
                                sx={{
                                  display: 'grid',
                                  gridTemplateColumns: '12px minmax(0, 1fr)',
                                  alignItems: 'baseline',
                                  columnGap: 1.5,
                                  width: 'calc(100% + 32px)',
                                  mx: -2,
                                  px: 2,
                                  py: 1.25,
                                  border: 'none',
                                  bgcolor: 'transparent',
                                  font: 'inherit',
                                  color: 'inherit',
                                  textAlign: 'left',
                                  borderRadius: t.radii.sm,
                                  cursor: onOpenIssue ? 'pointer' : 'default',
                                  '@media (hover: hover)': onOpenIssue ? { '&:hover': { bgcolor: t.colors.subtle } } : {},
                                  '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                                }}
                              >
                                <Box aria-hidden sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: t.colors.done, transform: 'translateY(-2px)' }} />
                                <Typography sx={{ fontSize: t.typography.fontSize.regular, letterSpacing: t.typography.tracking.regular, color: t.colors.textPrimary }}>
                                  {issue.title}
                                  <Box component="span" sx={{ ml: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                                    {owner ? <PersonChip person={owner} name={owner.name || owner.email} size={16} /> : 'Not assigned'}
                                  </Box>
                                </Typography>
                              </Box>
                            );
                          })}
                        </Box>
                      )}

                      {team.reports.map((r) => {
                        const author = memberMap[r.user_id];
                        const m = moodOf(r.mood);
                        const isOwn = r.user_id === uid;
                        const highlighted =
                          (Boolean(highlightReportId) && r.id === highlightReportId) ||
                          matchesHighlightSnippet([r.done_summary, r.next_summary, r.blockers].filter(Boolean).join(' '), highlightSnippet);
                        const textSx = {
                          fontSize: t.typography.fontSize.regular,
                          letterSpacing: t.typography.tracking.regular,
                          lineHeight: 1.6,
                          whiteSpace: 'pre-wrap' as const,
                          overflowWrap: 'anywhere' as const,
                        };
                        return (
                          <Box
                            key={r.id}
                            ref={highlighted ? highlightedRef : undefined}
                            component="article"
                            aria-label={`Update from ${author?.name || author?.email || 'a teammate'}`}
                            sx={{
                              mx: -2,
                              px: 2,
                              py: 2.25,
                              borderRadius: t.radii.sm,
                              bgcolor: highlighted ? t.colors.active : 'transparent',
                              transition: 'background-color 600ms ease-out',
                              '@media (hover: hover)': {
                                '& .eod-actions': { opacity: 0 },
                                '&:hover .eod-actions, &:focus-within .eod-actions': { opacity: 1 },
                              },
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5 }}>
                              <Typography component="div" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontSize: t.typography.fontSize.regular, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}>
                                <PersonAvatar uid={r.user_id} name={author?.name || author?.email || 'Former member'} size={24} />
                                {author?.name || author?.email || 'Former member'}
                                {isOwn && <Box component="span" sx={{ fontWeight: t.typography.weights.normal, color: t.colors.textTertiary }}> (you)</Box>}
                              </Typography>
                              {r.mood && r.mood !== 'on_track' && (
                                <Typography sx={{ fontSize: t.typography.fontSize.small, color: m.color }}>{m.label}</Typography>
                              )}
                              {(r.projectIds || []).some((id: string) => projectMap[id]) && (
                                <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                                  {(r.projectIds || [])
                                    .map((id: string) => projectMap[id]?.name)
                                    .filter(Boolean)
                                    .join(', ')}
                                </Typography>
                              )}
                              {isOwn && canWriteHere && (
                                <Box className="eod-actions" sx={{ display: 'flex', ml: 'auto', mr: -1, transition: `opacity ${t.motion.fast} ease` }}>
                                  <TextButton onClick={() => startEdit(r)}>Edit</TextButton>
                                  <TextButton onClick={() => setReportToDelete(r)} sx={{ '@media (hover: hover)': { '&:hover': { color: t.colors.risk } } }}>
                                    Delete
                                  </TextButton>
                                </Box>
                              )}
                            </Box>
                            <Typography sx={{ ...textSx, mt: 1, pl: { sm: 4 }, color: t.colors.textSecondary }}>{r.done_summary}</Typography>
                            {r.next_summary && (
                              <Typography sx={{ ...textSx, mt: 1.5, pl: { sm: 4 }, color: t.colors.textTertiary }}>
                                <Box component="span" sx={{ color: t.colors.textSecondary }}>Next </Box>
                                {r.next_summary}
                              </Typography>
                            )}
                            {r.blockers && (
                              <Typography sx={{ ...textSx, mt: 1.5, pl: { sm: 4 }, color: t.colors.textTertiary }}>
                                <Box component="span" sx={{ color: t.colors.risk }}>In the way </Box>
                                {r.blockers}
                              </Typography>
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  ))}
                </Box>
              ))
            )}
          </Box>
        </Box>
      </Box>

      <Modal open={Boolean(reportToDelete)} onClose={() => !deleting && setReportToDelete(null)}>
        <ModalDialog aria-labelledby="eod-delete-title" sx={{ width: 420, maxWidth: '92vw', p: 3, gap: 0 }}>
          <Typography id="eod-delete-title" component="h2" sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}>
            Delete this update?
          </Typography>
          <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color: t.colors.textSecondary }}>
            Your update for{' '}
            {reportToDelete
              ? new Date(`${reportToDelete.report_date}T12:00:00Z`).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' })
              : ''}{' '}
            will be removed for everyone.
          </Typography>
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
            <TextButton disabled={deleting} onClick={() => setReportToDelete(null)}>Cancel</TextButton>
            <Button size="sm" disabled={deleting} onClick={confirmDelete} sx={{ bgcolor: t.colors.risk, color: t.colors.canvas, fontWeight: t.typography.weights.medium, '&:hover': { bgcolor: '#e86a62' } }}>
              {deleting ? 'Deleting' : 'Delete update'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
  );
}

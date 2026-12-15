'use client';

import { BriefingSkeleton, RowListSkeleton } from '../linear/ShimmerSkeleton';
import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Button } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { buildHome, HomeItem, HomeRole, type BriefingSource } from '../../lib/home/selectors';
import Section from '../ui/Section';
import Row from '../ui/Row';
import { PersonChip } from '../ui/People';
import EmptyState from '../ui/EmptyState';
import TextButton from '../ui/TextButton';
import SidePanel from '../ui/SidePanel';
import Briefing from './Briefing';
import AskGodsEye from './AskGodsEye';
import { askSuggestionsFor } from '../../lib/home/askSuggestions';
import { useHomeReports } from './useHomeReports';
import { useDailyBriefing } from './useDailyBriefing';

const LIST_LIMIT = 5;

const MOOD_LABEL: Record<string, string> = { on_track: 'On track', at_risk: 'At risk', blocked: 'Blocked' };

/**
 * Home: a greeting, a short briefing, then what happened, what needs you, and
 * what's planned. Every row is a real task or report you can open.
 */
export default function HomeView({
  issues,
  loadingIssues,
  issuesFresh,
  members,
  departments,
  role,
  teamIds,
  ledTeamIds,
  canUseGodsEye,
  onOpenIssue,
  onOpenView,
  onOpenReport,
  onInvite,
}: {
  issues: any[];
  loadingIssues: boolean;
  /** The live task list has arrived (not just the copy saved in the browser). */
  issuesFresh: boolean;
  members: any[];
  departments: any[];
  role: HomeRole;
  teamIds: string[];
  ledTeamIds: string[];
  canUseGodsEye: boolean;
  onOpenIssue: (issueId: string) => void;
  onOpenView: (view: 'issues' | 'eod' | 'godseye') => void;
  /** Opens the Reports page at this report and points it out. */
  onOpenReport: (report: { id: string; date: string }) => void;
  /** Opens the invite form; given only to people who may invite. */
  onInvite?: () => void;
}) {
  const { currentWorkspace, currentUser, timeZone } = useAuth();
  const uid = currentUser?.uid || currentUser?.id || null;
  const firstName = String(currentUser?.firstname || currentUser?.name || '').trim().split(/\s+/)[0] || 'there';
  const workspaceId = currentWorkspace?.id;
  const { reports, status: reportStatus, retry } = useHomeReports(workspaceId, timeZone);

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
      }),
    [issues, reports, members, departments, uid, firstName, timeZone, role, teamIds, ledTeamIds]
  );

  // --- Briefing: written overnight by the daily-briefings job ---------------
  // The lists below stay live; the briefing is last night's read of the day.
  const daily = useDailyBriefing(workspaceId, uid, timeZone);
  const briefing = daily.briefing;
  // The lists wait for live tasks and reports, so they never flash "nothing".
  const listsReady = !loadingIssues && issuesFresh && reportStatus !== 'loading';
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

  const list = (items: HomeItem[], more: { label: (n: number) => string; view: 'issues' | 'eod' }, empty: string) =>
    items.length === 0 ? (
      <EmptyState>{empty}</EmptyState>
    ) : (
      <>
        {items.slice(0, LIST_LIMIT).map((item) => (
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
            ]}
            side={item.side}
            onClick={() => openItem(item)}
          />
        ))}
        {items.length > LIST_LIMIT && (
          <TextButton onClick={() => onOpenView(more.view)} sx={{ mt: 1, ml: -1 }}>
            {more.label(items.length - LIST_LIMIT)}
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

        {daily.status === 'loading' && <BriefingSkeleton />}
        {briefing && (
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

        {canUseGodsEye && (
          <Box sx={fade(revealed)} aria-hidden={!revealed}>
            <AskGodsEye workspaceId={workspaceId} ready={revealed} suggestions={askSuggestions} onContinue={() => onOpenView('godseye')} issues={issues} onOpenIssue={onOpenIssue} />
          </Box>
        )}

        <Box aria-hidden={!revealed} sx={{ maxWidth: 680 }}>
          {revealed && !listsReady && <Box sx={{ mt: 6 }}><RowListSkeleton rows={3} avatar={false} /></Box>}
          {onInvite && members.length <= 1 && (
            <Box sx={{ mt: 6, ...fade(revealed, 0) }}>
              <Typography sx={{ fontSize: t.typography.fontSize.body, lineHeight: 1.6, letterSpacing: t.typography.tracking.body, color: t.colors.textSecondary }}>
                You’re the only one here. This page fills up once your team joins and starts sharing what they did.
              </Typography>
              <TextButton onClick={onInvite} sx={{ mt: 1, ml: -1, color: t.colors.textPrimary }}>
                Invite your team
              </TextButton>
            </Box>
          )}
          <Box sx={{ ...fade(revealed && listsReady, 0), display: listsReady ? 'block' : 'none' }}>
            <Section id="home-yesterday" label={home.lastDayLabel}>
              {list(home.yesterday, { label: (n) => `and ${n} more`, view: 'eod' }, `Nothing was finished or reported ${when}.`)}
            </Section>
          </Box>
          <Box sx={{ ...fade(revealed && listsReady, 220), display: listsReady ? 'block' : 'none' }}>
            <Section id="home-needs" label="Needs you">
              {list(home.needs, { label: (n) => `and ${n} more waiting`, view: 'issues' }, 'Nothing needs you right now.')}
            </Section>
          </Box>
          <Box sx={{ ...fade(revealed && listsReady, 440), display: listsReady ? 'block' : 'none' }}>
            <Section id="home-today" label="Today">
              {list(
                home.planned,
                { label: (n) => `and ${n} more ${n === 1 ? 'person' : 'people'} shared plans`, view: 'eod' },
                'No plans shared yet. They appear when people send their daily report.'
              )}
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
                onOpenReport({ id: openReport.id, date: openReport.report_date });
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

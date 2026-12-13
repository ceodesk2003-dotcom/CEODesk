'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography, Button } from '@mui/joy';
import ReactMarkdown from 'react-markdown';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { buildHome, plainBriefing, HomeItem, HomeRole } from '../../lib/home/selectors';
import Section from '../ui/Section';
import Row from '../ui/Row';
import { PersonChip } from '../ui/People';
import EmptyState from '../ui/EmptyState';
import TextButton from '../ui/TextButton';
import SidePanel from '../ui/SidePanel';
import Briefing from './Briefing';
import { useHomeReports } from './useHomeReports';
import Kbd from '../ui/Kbd';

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
  /** Opens the invite form; given only to people who may invite. */
  onInvite?: () => void;
}) {
  const { currentWorkspace, currentUser, timeZone } = useAuth();
  const uid = currentUser?.uid || currentUser?.id || null;
  const firstName = String(currentUser?.firstname || currentUser?.name || '').trim().split(/\s+/)[0] || 'there';
  const workspaceId = currentWorkspace?.id;
  const { reports, status: reportStatus, retry } = useHomeReports(workspaceId, timeZone);

  // The briefing is written once per visit, so it waits for live tasks: a saved
  // copy can be out of date (e.g. a task reopened elsewhere).
  const ready = !loadingIssues && issuesFresh && reportStatus !== 'loading';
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

  // --- Briefing: written from the facts by rules (lib/home/selectors) -------
  // Waits for live data, then follows it: when a task or report changes, the
  // sentence changes with the lists (in place, without retyping), so the two
  // never disagree.
  const [briefing, setBriefing] = useState<string | null>(null);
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
  useEffect(() => {
    if (ready) setBriefing(plainBriefing(home.facts));
  }, [ready, home.facts]);

  // --- Panels and GodsEye ---------------------------------------------------
  const [openReport, setOpenReport] = useState<any | null>(null);
  const openItem = (item: HomeItem) => {
    if (item.issueId) onOpenIssue(item.issueId);
    else if (item.report) setOpenReport(item.report);
  };

  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [askError, setAskError] = useState<string | null>(null);
  const askRef = useRef<HTMLInputElement>(null);

  // "/" anywhere on Home jumps to the question box.
  useEffect(() => {
    if (!canUseGodsEye || !revealed) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        askRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [canUseGodsEye, revealed]);

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || asking || !workspaceId) return;
    setAsking(true);
    setAnswer(null);
    setAskError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      const res = await fetch('/api/godseye', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        credentials: 'include',
        body: JSON.stringify({ query: q, workspaceId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || 'GodsEye couldn’t answer that.');
      setAnswer(String(json?.response || '').replace(/\n*\*Generated by GodsEye[^*]*\*\s*$/i, '').trim());
    } catch (err: any) {
      setAskError(err?.message || 'GodsEye couldn’t answer that. Try again.');
    } finally {
      setAsking(false);
    }
  };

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

        {briefing && (
          <Briefing
            text={briefing}
            animate={animateBriefing}
            onDone={() => {
              markTyped();
              setRevealed(true);
            }}
          />
        )}

        {canUseGodsEye && (
          <Box sx={{ maxWidth: 640, ...fade(revealed) }} aria-hidden={!revealed}>
            <Box
              component="form"
              onSubmit={ask}
              sx={{ mt: 5, display: 'flex', alignItems: 'baseline', gap: 1.75, flexDirection: { xs: 'column', sm: 'row' } }}
            >
              <Box
                component="label"
                htmlFor="home-ask"
                sx={{ fontSize: t.typography.fontSize.regular, letterSpacing: t.typography.tracking.regular, color: t.colors.textTertiary, whiteSpace: 'nowrap' }}
              >
                Ask GodsEye
              </Box>
              <Box
                component="input"
                id="home-ask"
                ref={askRef}
                autoComplete="off"
                value={question}
                disabled={!revealed}
                onChange={(e: any) => setQuestion(e.target.value)}
                placeholder={asking ? 'Thinking…' : 'What’s blocking us this week?'}
                sx={{
                  flex: 1,
                  width: '100%',
                  py: 1,
                  border: 'none',
                  borderBottom: `1px solid ${t.colors.borderSubtle}`,
                  bgcolor: 'transparent',
                  color: t.colors.textPrimary,
                  font: 'inherit',
                  fontSize: t.typography.fontSize.body,
                  letterSpacing: t.typography.tracking.body,
                  outline: 'none',
                  transition: `border-color ${t.motion.fast} ease`,
                  '&::placeholder': { color: t.colors.textTertiary, opacity: 1 },
                  '&:focus': { borderColor: t.colors.textTertiary },
                }}
              />
              {/* Says how to get here without the mouse; gone once you're in the box. */}
              {!question && <Kbd id="godseye" sx={{ alignSelf: 'center', display: { xs: 'none', sm: 'inline-flex' } }} />}
            </Box>
            {(answer || askError) && (
              <Box aria-live="polite" sx={{ mt: 3 }}>
                {askError ? (
                  <Typography sx={{ fontSize: t.typography.fontSize.body, color: t.colors.risk }}>{askError}</Typography>
                ) : (
                  <Box
                    sx={{
                      fontSize: t.typography.fontSize.body,
                      lineHeight: 1.6,
                      letterSpacing: t.typography.tracking.body,
                      color: t.colors.textSecondary,
                      '& p': { m: 0, mb: 1.5 },
                      '& ul, & ol': { pl: 2.5, m: 0, mb: 1.5 },
                      '& strong': { fontWeight: 500, color: t.colors.textPrimary },
                      '& a': { color: t.colors.textPrimary },
                    }}
                  >
                    <ReactMarkdown disallowedElements={['img']} unwrapDisallowed>
                      {answer || ''}
                    </ReactMarkdown>
                  </Box>
                )}
                <TextButton onClick={() => onOpenView('godseye')} sx={{ ml: -1 }}>
                  Continue in GodsEye
                </TextButton>
              </Box>
            )}
          </Box>
        )}

        <Box aria-hidden={!revealed} sx={{ maxWidth: 680 }}>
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
          <Box sx={fade(revealed, 0)}>
            <Section id="home-yesterday" label={home.lastDayLabel}>
              {list(home.yesterday, { label: (n) => `and ${n} more`, view: 'eod' }, `Nothing was finished or reported ${when}.`)}
            </Section>
          </Box>
          <Box sx={fade(revealed, 220)}>
            <Section id="home-needs" label="Needs you">
              {list(home.needs, { label: (n) => `and ${n} more waiting`, view: 'issues' }, 'Nothing needs you right now.')}
            </Section>
          </Box>
          <Box sx={fade(revealed, 440)}>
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
                onOpenView('eod');
              }}
              sx={{ ...primaryButtonSx, mt: 5 }}
            >
              Open reports
            </Button>
          </>
        )}
      </SidePanel>
    </Box>
  );
}

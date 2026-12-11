'use client';

import React, { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Typography,
} from '@mui/joy';
import { useNavigate } from '../../utils/navigation';
import RedirectIfAuthenticated from '../../components/RedirectIfAuthenticated';
import { LandingDashboardPreview } from '../../components/linear/LandingDashboardPreview';
import { BackgroundRippleEffect } from '../../components/ui/background-ripple-effect';
import { linearTokens } from '../../theme/linearTheme';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import { pressable } from '@/lib/a11y';

const VALUE_PROPS = [
  {
    fig: 'FIG 0.1',
    title: 'Clarity without chasing',
    body: 'Leaders see what is on track, blocked, or finished—without interrupting anyone’s flow or calling another status meeting.',
  },
  {
    fig: 'FIG 0.2',
    title: 'Accountability with trust',
    body: 'Every task, error, and project has a clear owner, creator, and discussion thread so nothing quietly falls through the cracks.',
  },
  {
    fig: 'FIG 0.3',
    title: 'Two-minute daily pulse',
    body: 'Replace hour-long check-ins with crisp End-of-Day updates that surface real blockers before they turn into Friday surprises.',
  },
];

const CHANGELOG_ITEMS = [
  {
    date: 'NOV 30, 2026',
    title: 'Real-time Notifications & Banners',
    body: 'Instant top-right alerts when tasks are assigned to you, you are @mentioned, or an EOD is flagged Blocked—with auto-read inbox.',
    active: true,
  },
  {
    date: 'NOV 29, 2026',
    title: 'End-of-Day (EOD) Reports',
    body: 'A three-field daily update for what shipped, what is next, and any blockers—giving managers visibility in seconds.',
    active: false,
  },
  {
    date: 'NOV 29, 2026',
    title: '@Person & #Task Mentions',
    body: 'Mention teammates or link recent tasks directly in channels and issue threads. Click any pill to inspect full context.',
    active: false,
  },
  {
    date: 'NOV 29, 2026',
    title: 'OS-Aware Shortcuts & Quick Find',
    body: 'Press Shift + Space anywhere to jump across teams, EODs, and issues, or Cmd/Ctrl + K and E to log tasks and errors fast.',
    active: false,
  },
];

function ExpandableFeatureList({
  items,
}: {
  items: Array<{ title: string; detail: string }>;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        gap: 2,
        mt: 4,
        pt: 3,
        borderTop: `1px solid ${linearTokens.colors.borderSubtle}`,
      }}
    >
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <Box key={item.title}
            {...pressable({ expanded: isOpen })}
            onClick={() => setOpenIdx(isOpen ? null : idx)}
            sx={{
              py: 1.25,
              px: 1.5,
              borderRadius: linearTokens.radii.sm,
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
              '&:hover': { bgcolor: linearTokens.colors.hover },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
              <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                {item.title}
              </Typography>
              {isOpen ? (
                <RemoveIcon sx={{ fontSize: 16, color: linearTokens.colors.textTertiary }} />
              ) : (
                <AddIcon sx={{ fontSize: 16, color: linearTokens.colors.textTertiary }} />
              )}
            </Box>
            {isOpen && (
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mt: 0.75, lineHeight: 1.6 }}>
                {item.detail}
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

export default function Welcome() {
  const navigate = useNavigate();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <RedirectIfAuthenticated>
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          bgcolor: linearTokens.colors.canvas,
          color: linearTokens.colors.textPrimary,
          display: 'flex',
          flexDirection: 'column',
          overflowX: 'hidden',
          fontFamily: linearTokens.typography.fontFamily,
          position: 'relative',
        }}
      >
        {/* Sticky Top Navigation Bar (Linear pattern) */}
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 100,
              height: '52px',
              borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
              backdropFilter: 'blur(14px)',
              bgcolor: 'rgba(14, 14, 16, 0.82)',
            }}
          >
            <Container
              maxWidth="xl"
              sx={{
                maxWidth: '1440px',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: { xs: 2, sm: 3, md: 4 },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Box {...pressable()}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.2, cursor: 'pointer' }}
                >
                  <Box
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: '6px',
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography sx={{ color: linearTokens.colors.textPrimary, fontSize: '11px', fontWeight: 800, fontFamily: 'monospace' }}>
                      C
                    </Typography>
                  </Box>
                  <Typography level="title-sm" sx={{ fontWeight: 600, color: linearTokens.colors.textPrimary, letterSpacing: '-0.02em' }}>
                    CEODesk
                  </Typography>
                </Box>

                <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 3 }}>
                  {[
                    { label: 'Overview', id: 'story' },
                    { label: 'Tasks & Errors', id: 'workflows' },
                    { label: 'EOD Reports', id: 'eod' },
                    { label: 'Channels', id: 'channels' },
                    { label: 'Updates', id: 'changelog' },
                  ].map((nav) => (
                    <Typography key={nav.id}
                      {...pressable()}
                      level="body-xs"
                      onClick={() => scrollTo(nav.id)}
                      sx={{
                        color: linearTokens.colors.textTertiary,
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: 500,
                        transition: 'color 0.15s ease',
                        '&:hover': { color: linearTokens.colors.textPrimary },
                      }}
                    >
                      {nav.label}
                    </Typography>
                  ))}
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Button
                  variant="plain"
                  size="sm"
                  onClick={() => navigate('/auth/signin')}
                  sx={{
                    color: linearTokens.colors.textTertiary,
                    fontSize: '13px',
                    fontWeight: 500,
                    '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: 'transparent' },
                  }}
                >
                  Log in
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate('/auth/signup')}
                  sx={{
                    bgcolor: linearTokens.colors.buttonPrimaryBg,
                    color: linearTokens.colors.buttonPrimaryText,
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '999px',
                    px: 2,
                    '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                  }}
                >
                  Sign up
                </Button>
              </Box>
            </Container>
          </Box>

          {/* SECTION 1: HERO (Above the Fold) with Interactive Background Ripple Effect */}
          <Box sx={{ position: 'relative', overflow: 'hidden', width: '100%' }}>
            <BackgroundRippleEffect
              rows={16}
              cols={30}
              cellSize={56}
              borderColor="rgba(255, 255, 255, 0.08)"
              rippleColor="rgba(94, 106, 210, 0.4)"
              interactive={true}
            >
              <Container maxWidth="xl" sx={{ maxWidth: '1440px', pt: { xs: 6, md: 10 }, pb: { xs: 6, md: 9 }, px: { xs: 2, sm: 3, md: 4 } }}>
                <Typography
                  level="h1"
                  sx={{
                    fontSize: { xs: '2.35rem', sm: '3.25rem', md: '4.1rem' },
                    fontWeight: 600,
                    letterSpacing: '-0.035em',
                    lineHeight: 1.06,
                    color: linearTokens.colors.textPrimary,
                    maxWidth: 820,
                    mb: 3,
                  }}
                >
                  The operating system for calm, aligned companies
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 2,
                    mb: 5,
                  }}
                >
                  <Typography
                    level="body-lg"
                    sx={{
                      color: linearTokens.colors.textTertiary,
                      maxWidth: 540,
                      fontSize: { xs: '1rem', md: '1.15rem' },
                      lineHeight: 1.55,
                    }}
                  >
                    Purpose-built for founders, team leads, and builders. Less chasing, less guessing—so work speaks for itself.
                  </Typography>

                  <Box {...pressable()}
                    onClick={() => scrollTo('eod')}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 1,
                      cursor: 'pointer',
                      px: 1.5,
                      py: 0.75,
                      borderRadius: '999px',
                      border: `1px solid ${linearTokens.colors.borderSubtle}`,
                      bgcolor: linearTokens.colors.surface,
                      '&:hover': { bgcolor: linearTokens.colors.hover },
                    }}
                  >
                    <Chip
                      size="sm"
                      sx={{
                        bgcolor: linearTokens.colors.status.done.bg,
                        color: linearTokens.colors.status.done.color,
                        fontSize: '10px',
                        fontWeight: 600,
                      }}
                    >
                      New
                    </Chip>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, fontWeight: 500 }}>
                      EOD Reports & Live Alerts
                    </Typography>
                    <ArrowForwardIcon sx={{ fontSize: 13, color: linearTokens.colors.textTertiary }} />
                  </Box>
                </Box>

                {/* Hero App Preview Mockup */}
                <LandingDashboardPreview />
              </Container>
            </BackgroundRippleEffect>
          </Box>

          {/* SECTION 2: EMOTIONAL B2B INTRO (Two-Tone Statement) */}
          <Box id="story" sx={{ borderTop: `1px solid ${linearTokens.colors.borderSubtle}`, py: { xs: 8, md: 12 } }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Typography
                level="body-xs"
                sx={{
                  fontFamily: linearTokens.typography.monoFont,
                  color: linearTokens.colors.textMuted,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  mb: 2,
                }}
              >
                BUILT FOR COMPANIES TIRED OF FLYING BLIND
              </Typography>
              <Typography
                level="h2"
                sx={{
                  fontSize: { xs: '1.75rem', md: '2.75rem' },
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.2,
                  maxWidth: 900,
                }}
              >
                <Box component="span" sx={{ color: linearTokens.colors.textPrimary }}>
                  A calmer way to run your company.{' '}
                </Box>
                <Box component="span" sx={{ color: linearTokens.colors.textTertiary }}>
                  Most teams don’t slow down because people aren’t working hard. They slow down because the truth gets lost between chat threads, spreadsheets, and Friday status calls.
                </Box>
              </Typography>
            </Container>
          </Box>

          {/* SECTION 3: 3-COLUMN VALUE PROPS (FIG 0.1 - 0.3) */}
          <Box sx={{ borderTop: `1px solid ${linearTokens.colors.borderSubtle}`, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                }}
              >
                {VALUE_PROPS.map((item, idx) => (
                  <Box
                    key={item.fig}
                    sx={{
                      py: { xs: 4, md: 6 },
                      px: { xs: 0, md: idx === 0 ? 0 : 4 },
                      pr: { md: idx === 2 ? 0 : 4 },
                      borderRight: { md: idx < 2 ? `1px solid ${linearTokens.colors.borderSubtle}` : 'none' },
                      borderBottom: { xs: idx < 2 ? `1px solid ${linearTokens.colors.borderSubtle}` : 'none', md: 'none' },
                    }}
                  >
                    <Typography
                      level="body-xs"
                      sx={{ fontFamily: linearTokens.typography.monoFont, color: linearTokens.colors.textMuted, mb: 2 }}
                    >
                      {item.fig}
                    </Typography>
                    <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 1 }}>
                      {item.title}
                    </Typography>
                    <Typography level="body-sm" sx={{ color: linearTokens.colors.textTertiary, lineHeight: 1.6 }}>
                      {item.body}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Container>
          </Box>

          {/* SECTION 4: PRODUCT SHOWCASE PILLARS */}
          {/* Pillar 1: Tasks, Errors & Ownership */}
          <Box id="workflows" sx={{ py: { xs: 8, md: 12 }, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, mb: 5 }}>
                <Typography level="h2" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, fontWeight: 600, letterSpacing: '-0.03em' }}>
                  Tasks, errors, and ownership
                </Typography>
                <Box>
                  <Typography level="body-md" sx={{ color: linearTokens.colors.textTertiary, lineHeight: 1.6, mb: 2 }}>
                    When something breaks, everyone shouldn’t have to guess who owns it. Log features, todos, and error snippets with clear Assigned To and Assigned By roles—so assignees update status in one click while leaders stay informed.
                  </Typography>
                  <Typography {...pressable({ role: 'link' })}
                    level="body-xs"
                    onClick={() => navigate('/auth/signup')}
                    sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                  >
                    Start organizing work <ArrowForwardIcon sx={{ fontSize: 13 }} />
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {[
                  { key: 'ERR-101', type: 'Error', title: 'Crop Data labelling mismatch', by: 'Jordan Brooks', to: 'Ethan Cole', status: 'Finished', statusColor: linearTokens.colors.status.done },
                  { key: 'CEO-102', type: 'Feature', title: 'Automate daily insurance verification sync', by: 'Jordan Brooks', to: 'Ethan Cole', status: 'In Progress', statusColor: linearTokens.colors.status.in_progress },
                  { key: 'CEO-103', type: 'Todo', title: 'Review Q4 partner onboarding checklist', by: 'Jordan Brooks', to: 'Jordan Brooks', status: 'Pending', statusColor: linearTokens.colors.status.todo },
                ].map((row) => (
                  <Box
                    key={row.key}
                    sx={{
                      py: 1.5,
                      px: 1.5,
                      borderRadius: linearTokens.radii.sm,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                      flexWrap: 'wrap',
                      '&:hover': { bgcolor: linearTokens.colors.hover },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                      <Typography level="body-xs" sx={{ fontFamily: 'monospace', color: linearTokens.colors.textMuted, width: 64 }}>
                        {row.key}
                      </Typography>
                      <Chip
                        size="sm"
                        sx={{
                          bgcolor: row.type === 'Error' ? linearTokens.colors.severity.critical.bg : linearTokens.colors.active,
                          color: row.type === 'Error' ? linearTokens.colors.severity.critical.color : linearTokens.colors.textSecondary,
                          fontSize: '10px',
                        }}
                      >
                        {row.type}
                      </Chip>
                      <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                        {row.title}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                        {row.by} → {row.to}
                      </Typography>
                      <Chip size="sm" sx={{ bgcolor: row.statusColor.bg, color: row.statusColor.color, fontSize: '11px' }}>
                        {row.status}
                      </Chip>
                    </Box>
                  </Box>
                ))}
              </Box>

              <ExpandableFeatureList
                items={[
                  { title: 'Status-only lock for assignees', detail: 'Assigned members can focus on updating Pending, In Progress, Blocked, or Finished without accidentally altering ownership or scope.' },
                  { title: 'Built-in Error Snippets', detail: 'Attach stack traces or error logs directly to bug tickets so engineers have immediate context.' },
                  { title: 'Role-aware views', detail: 'CEOs, Team Leads, and Members each see the exact level of detail they need—zero clutter.' },
                  { title: 'Keyboard-first speed', detail: 'Press Cmd/Ctrl + K to create a task, Cmd/Ctrl + E to report an error, and Shift + Space to quick-find anything.' },
                ]}
              />
            </Container>
          </Box>

          {/* Pillar 2: EOD Reports */}
          <Box id="eod" sx={{ py: { xs: 8, md: 12 }, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, mb: 5 }}>
                <Typography level="h2" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, fontWeight: 600, letterSpacing: '-0.03em' }}>
                  End-of-Day updates that replace meetings
                </Typography>
                <Box>
                  <Typography level="body-md" sx={{ color: linearTokens.colors.textTertiary, lineHeight: 1.6, mb: 2 }}>
                    Founders shouldn’t have to micromanage out of anxiety, and builders shouldn’t have to sit in hour-long check-ins to prove they’re working. A two-minute EOD update keeps the entire company in sync.
                  </Typography>
                  <Typography {...pressable({ role: 'link' })}
                    level="body-xs"
                    onClick={() => navigate('/auth/signup')}
                    sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                  >
                    Try EOD Reports <ArrowForwardIcon sx={{ fontSize: 13 }} />
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                {[
                  {
                    name: 'Ethan Cole',
                    role: 'ML Developer',
                    mood: linearTokens.colors.status.done,
                    moodLabel: 'On Track',
                    done: 'Resolved image label mismatch (#ERR-101) and deployed validation script.',
                    next: 'Benchmark inference latency on staging dataset.',
                  },
                  {
                    name: 'Jordan Brooks',
                    role: 'Product Designer',
                    mood: linearTokens.colors.status.todo,
                    moodLabel: 'At Risk',
                    done: 'Finalized team onboarding flow and invite acceptance screens.',
                    next: 'Need final sign-off on enterprise billing copy.',
                  },
                ].map((eod) => (
                  <Box
                    key={eod.name}
                    sx={{
                      p: 2.5,
                      borderRadius: linearTokens.radii.md,
                      border: `1px solid ${linearTokens.colors.borderSubtle}`,
                      bgcolor: linearTokens.colors.surface,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar size="sm" sx={{ width: 26, height: 26, fontSize: '11px', bgcolor: linearTokens.colors.buttonInvertBg, color: linearTokens.colors.textPrimary }}>
                          {eod.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                            {eod.name}
                          </Typography>
                          <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontSize: '11px' }}>
                            {eod.role}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip size="sm" sx={{ bgcolor: eod.mood.bg, color: eod.mood.color, fontSize: '11px' }}>
                        {eod.moodLabel}
                      </Chip>
                    </Box>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, lineHeight: 1.6, mb: 1 }}>
                      {eod.done}
                    </Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                      Next: {eod.next}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <ExpandableFeatureList
                items={[
                  { title: 'One clean EOD per day', detail: 'Each teammate submits or edits today’s update without cluttering the feed with duplicates.' },
                  { title: 'Manager blocker alerts', detail: 'Only At-Risk or Blocked EODs trigger instant manager notifications—zero noise for routine updates.' },
                  { title: 'Team & date filtering', detail: 'Filter by Today or All Recent across every team in one click.' },
                  { title: 'Edit history transparency', detail: 'Subtle (edited) indicator keeps updates honest and up to date.' },
                ]}
              />
            </Container>
          </Box>

          {/* Pillar 3: Channels, Mentions & Notifications */}
          <Box id="channels" sx={{ py: { xs: 8, md: 12 }, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, mb: 5 }}>
                <Typography level="h2" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, fontWeight: 600, letterSpacing: '-0.03em' }}>
                  Conversations tied to real work
                </Typography>
                <Box>
                  <Typography level="body-md" sx={{ color: linearTokens.colors.textTertiary, lineHeight: 1.6, mb: 2 }}>
                    Keep team discussions connected to the tasks they’re about. Mention teammates with @ and link recent tasks with #—and click any mention to inspect full details without leaving the chat.
                  </Typography>
                </Box>
              </Box>

              <ExpandableFeatureList
                items={[
                  { title: '@Person & #Task autocomplete', detail: 'Use arrow keys and Enter to mention teammates or link recent issues right inside any channel or thread.' },
                  { title: 'Click-to-inspect detail popups', detail: 'Click a mentioned person or task pill to see their position, email, status, and owner immediately.' },
                  { title: 'Live top-right notification banner', detail: 'Non-intrusive Obsidian alert slides in when you are assigned a task or mentioned.' },
                  { title: 'Auto-read inbox', detail: 'Opening Notifications clears unread badges automatically and jumps straight to the relevant item.' },
                ]}
              />
            </Container>
          </Box>

          {/* SECTION 5: CHANGELOG */}
          <Box id="changelog" sx={{ py: { xs: 8, md: 12 }, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Typography level="h2" sx={{ fontSize: { xs: '1.85rem', md: '2.4rem' }, fontWeight: 600, letterSpacing: '-0.03em', mb: 5 }}>
                Changelog
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 3 }}>
                {CHANGELOG_ITEMS.map((item) => (
                  <Box key={item.title} sx={{ pt: 2, borderTop: `1px solid ${linearTokens.colors.borderSubtle}`, position: 'relative' }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: item.active ? linearTokens.colors.status.in_progress.color : linearTokens.colors.textQuaternary,
                        position: 'absolute',
                        top: -4.5,
                        left: 0,
                      }}
                    />
                    <Typography level="title-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 1 }}>
                      {item.title}
                    </Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, lineHeight: 1.6, mb: 2 }}>
                      {item.body}
                    </Typography>
                    <Typography level="body-xs" sx={{ fontFamily: 'monospace', color: linearTokens.colors.textMuted, fontSize: '10px' }}>
                      {item.date}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Container>
          </Box>

          {/* SECTION 6: HIGH-CONTRAST QUOTE CARDS (Linear pattern) */}
          <Box sx={{ py: { xs: 8, md: 12 }, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                <Box
                  sx={{
                    p: { xs: 3.5, md: 5 },
                    borderRadius: linearTokens.radii.lg,
                    background: 'linear-gradient(135deg, #b8c2ff 0%, #8f9eff 100%)',
                    color: '#0e0e10',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 240,
                  }}
                >
                  <Typography sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, fontWeight: 600, lineHeight: 1.35, color: '#0e0e10' }}>
                    “You stop waking up wondering what’s broken—and start waking up knowing your team has it handled.”
                  </Typography>
                  <Box sx={{ mt: 4 }}>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#0e0e10' }}>
                      For Founders & CEOs
                    </Typography>
                    <Typography sx={{ fontSize: '12px', color: 'rgba(14, 14, 16, 0.7)' }}>
                      Clarity without interrupting the people doing the work
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: { xs: 3.5, md: 5 },
                    borderRadius: linearTokens.radii.lg,
                    bgcolor: '#e4f248',
                    color: '#0e0e10',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 240,
                  }}
                >
                  <Typography sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' }, fontWeight: 600, lineHeight: 1.35, color: '#0e0e10' }}>
                    “When your work speaks for itself in one calm place, you spend your day building instead of proving progress.”
                  </Typography>
                  <Box sx={{ mt: 4 }}>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#0e0e10' }}>
                      For Builders & Team Leads
                    </Typography>
                    <Typography sx={{ fontSize: '12px', color: 'rgba(14, 14, 16, 0.7)' }}>
                      Fewer status meetings, faster decisions, visible ownership
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Container>
          </Box>

          {/* SECTION 7: BOTTOM CTA WITH INTERACTIVE RIPPLE GRID */}
          <Box sx={{ position: 'relative', overflow: 'hidden', borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
            <BackgroundRippleEffect
              rows={8}
              cols={26}
              cellSize={54}
              rippleColor="rgba(94, 106, 210, 0.35)"
              borderColor="rgba(255, 255, 255, 0.08)"
            >
              <Box sx={{ py: { xs: 10, md: 14 }, textAlign: 'center', pointerEvents: 'auto' }}>
                <Container maxWidth="md" sx={{ px: { xs: 2.5, md: 4 } }}>
                  <Typography
                    level="h2"
                    sx={{
                      fontSize: { xs: '2rem', md: '3.25rem' },
                      fontWeight: 600,
                      letterSpacing: '-0.03em',
                      lineHeight: 1.1,
                      color: linearTokens.colors.textPrimary,
                      mb: 4,
                    }}
                  >
                    Built for clarity. Available today.
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                    <Button
                      size="lg"
                      onClick={() => navigate('/auth/signup')}
                      sx={{
                        bgcolor: linearTokens.colors.buttonPrimaryBg,
                        color: linearTokens.colors.buttonPrimaryText,
                        fontWeight: 600,
                        borderRadius: '999px',
                        px: 3.5,
                        '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                      }}
                    >
                      Get started
                    </Button>
                    <Button
                      size="lg"
                      variant="plain"
                      onClick={() => navigate('/auth/signin')}
                      sx={{
                        bgcolor: linearTokens.colors.buttonSecondaryBg,
                        color: linearTokens.colors.textPrimary,
                        border: `1px solid ${linearTokens.colors.borderMedium}`,
                        borderRadius: '999px',
                        px: 3.5,
                        '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover },
                      }}
                    >
                      Log in
                    </Button>
                  </Box>
                </Container>
              </Box>
            </BackgroundRippleEffect>
          </Box>

          {/* SECTION 8: FOOTER */}
          <Box sx={{ py: 6 }}>
            <Container maxWidth="xl" sx={{ maxWidth: '1440px', px: { xs: 2, sm: 3, md: 4 } }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '5px',
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography sx={{ color: linearTokens.colors.textPrimary, fontSize: '10px', fontWeight: 800, fontFamily: 'monospace' }}>
                      C
                    </Typography>
                  </Box>
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                    © {new Date().getFullYear()} CEODesk · Less chasing. Less guessing. More work that matters.
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Typography {...pressable({ role: 'link' })} level="body-xs" onClick={() => navigate('/auth/signin')} sx={{ color: linearTokens.colors.textTertiary, cursor: 'pointer', '&:hover': { color: linearTokens.colors.textPrimary } }}>
                    Log in
                  </Typography>
                  <Typography {...pressable({ role: 'link' })} level="body-xs" onClick={() => navigate('/auth/signup')} sx={{ color: linearTokens.colors.textTertiary, cursor: 'pointer', '&:hover': { color: linearTokens.colors.textPrimary } }}>
                    Sign up
                  </Typography>
                </Box>
              </Box>
            </Container>
          </Box>
        </Box>
      </RedirectIfAuthenticated>
  );
}

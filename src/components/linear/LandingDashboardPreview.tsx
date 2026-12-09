import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/joy';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { linearTokens } from '../../theme/linearTheme';
import { pressable } from '@/lib/a11y';

type PreviewTab = 'issues' | 'projects' | 'eod' | 'notifications' | 'team' | 'documents';
type IssueFilterScope = 'all' | 'mine';
type IssueFilterType = 'all' | 'feature' | 'error' | 'todo';

interface MockIssue {
  id: string;
  key: string;
  title: string;
  type: 'feature' | 'error' | 'todo';
  status: 'pending' | 'finished';
  priority: 'urgent' | 'high' | 'medium';
  project: string;
  team: string;
  assignedBy: { name: string; role: string; initial: string };
  assignedTo: { name: string; role: string; initial: string };
  description: string;
  errorSnippet?: string;
  comments: Array<{
    id: string;
    author: string;
    role: string;
    initial: string;
    time: string;
    parts: Array<{ type: 'text' | 'mention' | 'task'; value: string }>;
  }>;
}

const INITIAL_ISSUES: MockIssue[] = [
  {
    id: '1',
    key: 'ERR-101',
    title: 'Crop Data labelling mismatch',
    type: 'error',
    status: 'finished',
    priority: 'urgent',
    project: 'Crop Survey',
    team: 'Crop Survey Backend',
    assignedBy: { name: 'Jordan Brooks', role: 'Product Designer', initial: 'J' },
    assignedTo: { name: 'Ethan Cole', role: 'ML Developer', initial: 'E' },
    description:
      'Polygon label IDs from field export were shifted by +1 index during batch ingestion into the training pipeline.',
    errorSnippet:
      'ValueError: class_id 14 out of bounds for taxonomy_v3 (expected 0..13) at crop_survey/ingest.py:142',
    comments: [
      {
        id: 'c1',
        author: 'Jordan Brooks',
        role: 'Product Designer',
        initial: 'J',
        time: '14m ago',
        parts: [
          { type: 'text', value: 'Did ' },
          { type: 'mention', value: '@Ethan Cole' },
          { type: 'text', value: ' finish ' },
          { type: 'task', value: '#ERR-101' },
          { type: 'text', value: ' before the nightly export?' },
        ],
      },
      {
        id: 'c2',
        author: 'Ethan Cole',
        role: 'ML Developer',
        initial: 'E',
        time: '4m ago',
        parts: [
          {
            type: 'text',
            value: 'Patched the mapper and re-verified 1,240 polygons. Marked Finished — ready for review.',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    key: 'CEO-102',
    title: 'Wire real-time EOD rollup digest for executive leads',
    type: 'feature',
    status: 'pending',
    priority: 'high',
    project: 'Crop Survey',
    team: 'Crop Survey Backend',
    assignedBy: { name: 'Jordan Brooks', role: 'Product Designer', initial: 'J' },
    assignedTo: { name: 'Ethan Cole', role: 'ML Developer', initial: 'E' },
    description:
      'Aggregate daily EOD updates with On Track / At Risk / Blocked badges so founders never need status meetings.',
    comments: [
      {
        id: 'c3',
        author: 'Jordan Brooks',
        role: 'Product Designer',
        initial: 'J',
        time: '1h ago',
        parts: [
          { type: 'text', value: 'Priority for today — keep ' },
          { type: 'mention', value: '@Ethan Cole' },
          { type: 'text', value: ' synced with ' },
          { type: 'task', value: '#ERR-101' },
          { type: 'text', value: '.' },
        ],
      },
    ],
  },
  {
    id: '3',
    key: 'CEO-103',
    title: 'Audit field-team offline sync queue retry backoff',
    type: 'todo',
    status: 'pending',
    priority: 'medium',
    project: 'Crop Survey',
    team: 'Crop Survey Backend',
    assignedBy: { name: 'Jordan Brooks', role: 'Product Designer', initial: 'J' },
    assignedTo: { name: 'Aarav Mehta', role: 'Backend Engineer', initial: 'A' },
    description:
      'Ensure queued telemetry packets recover cleanly when rural LTE reconnects after >30 minutes.',
    comments: [],
  },
  {
    id: '4',
    key: 'CEO-104',
    title: 'Publish Q4 sensor calibration checklist',
    type: 'todo',
    status: 'finished',
    priority: 'medium',
    project: 'Field Ops Rollout',
    team: 'Crop Survey Backend',
    assignedBy: { name: 'Jordan Brooks', role: 'Product Designer', initial: 'J' },
    assignedTo: { name: 'Maya Nair', role: 'Operations Lead', initial: 'M' },
    description: 'Signed off by all 4 regional hubs ahead of Monday dispatch.',
    comments: [],
  },
];

const MOCK_EODS = [
  {
    id: 'e1',
    author: 'Ethan Cole',
    role: 'ML Developer',
    initial: 'E',
    status: 'on_track' as const,
    time: 'Today · 6:15 PM',
    summary:
      'Resolved #ERR-101 class index offset and validated 1,240 polygon labels against taxonomy_v3.',
    next: 'Complete EOD digest rollup query (#CEO-102) tomorrow morning.',
  },
  {
    id: 'e2',
    author: 'Aarav Mehta',
    role: 'Backend Engineer',
    initial: 'A',
    status: 'at_risk' as const,
    time: 'Today · 5:50 PM',
    summary:
      'Testing exponential backoff on offline sync queue (#CEO-103); waiting on staging LTE throttle logs.',
    next: 'Pair with @Maya Nair at 10 AM to confirm device retry window.',
  },
  {
    id: 'e3',
    author: 'Maya Nair',
    role: 'Operations Lead',
    initial: 'M',
    status: 'on_track' as const,
    time: 'Today · 5:20 PM',
    summary: 'Finalized Q4 sensor calibration checklist (#CEO-104) across all 4 regional hubs.',
    next: 'Begin onboarding 6 new field surveyors.',
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    unread: true,
    time: '4m ago',
    title: 'Ethan Cole marked ERR-101 as Finished',
    subtitle: 'Crop Data labelling mismatch · Crop Survey',
    issueId: '1',
  },
  {
    id: 'n2',
    unread: true,
    time: '14m ago',
    title: 'Jordan Brooks mentioned @Ethan Cole in ERR-101',
    subtitle: 'Did @Ethan Cole finish #ERR-101 before the nightly export?',
    issueId: '1',
  },
  {
    id: 'n3',
    unread: false,
    time: '1h ago',
    title: 'Jordan Brooks assigned CEO-102 to Ethan Cole',
    subtitle: 'Wire real-time EOD rollup digest for executive leads',
    issueId: '2',
  },
  {
    id: 'n4',
    unread: false,
    time: '3h ago',
    title: 'Aarav Mehta submitted EOD Report (At Risk)',
    subtitle: 'Waiting on staging LTE throttle logs for #CEO-103',
    issueId: '3',
  },
];

const TEAM_MEMBERS = [
  { name: 'Jordan Brooks', role: 'Product Designer · CEO', initial: 'J', online: true },
  { name: 'Ethan Cole', role: 'ML Developer', initial: 'E', online: true },
  { name: 'Aarav Mehta', role: 'Backend Engineer', initial: 'A', online: true },
  { name: 'Maya Nair', role: 'Operations Lead', initial: 'M', online: false },
];

const GodseyeIcon: React.FC<{ color?: string }> = ({ color = 'currentColor' }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path
      d="M12 3C8.2 6.8 6.5 9.8 6.5 12C6.5 14.2 8.2 17.2 12 21C15.8 17.2 17.5 14.2 17.5 12C17.5 9.8 15.8 6.8 12 3Z"
      stroke={color}
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="2.4" stroke={color} strokeWidth="1.7" />
  </svg>
);

export const LandingDashboardPreview: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('issues');
  const [issues, setIssues] = useState<MockIssue[]>(INITIAL_ISSUES);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>('1');
  const [scope, setScope] = useState<IssueFilterScope>('all');
  const [typeFilter, setTypeFilter] = useState<IssueFilterType>('all');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const selectedIssue = issues.find((i) => i.id === selectedIssueId) ?? null;
  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredIssues = issues.filter((item) => {
    if (scope === 'mine' && item.assignedTo.name !== 'Ethan Cole') return false;
    if (typeFilter !== 'all' && item.type !== typeFilter) return false;
    return true;
  });

  const handleToggleIssueStatus = (issueId: string) => {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === issueId
          ? { ...item, status: item.status === 'finished' ? 'pending' : 'finished' }
          : item
      )
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const headerTitle: Record<PreviewTab, string> = {
    issues: 'Issues & Tasks',
    projects: 'Projects & Rollup',
    eod: 'EOD Reports',
    notifications: 'Notifications',
    team: '# Crop Survey Backend',
    documents: 'Workspace Documents',
  };

  const getTypeMeta = (type: MockIssue['type']) => {
    if (type === 'error') return linearTokens.colors.issueType.bug;
    if (type === 'feature') return linearTokens.colors.issueType.feature;
    return linearTokens.colors.issueType.todo;
  };

  const renderSidebarContent = () => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: linearTokens.colors.surface,
      }}
    >
      {/* Workspace Header */}
      <Box
        sx={{
          height: 52,
          px: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '6px',
              bgcolor: linearTokens.colors.buttonPrimaryBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: linearTokens.colors.buttonPrimaryText,
              fontSize: '0.72rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            CE
          </Box>
          <Typography
            sx={{
              fontSize: '0.86rem',
              fontWeight: 600,
              color: linearTokens.colors.textPrimary,
              letterSpacing: '-0.01em',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            CEODesk
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title="Quick Search (Cmd + K)">
            <IconButton
              size="sm"
              variant="plain"
              sx={{
                color: linearTokens.colors.textTertiary,
                minWidth: 28,
                minHeight: 28,
                borderRadius: linearTokens.radii.sm,
                '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
              }}
            >
              <SearchRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Create Issue">
            <IconButton
              size="sm"
              variant="plain"
              onClick={() => setActiveTab('issues')}
              sx={{
                color: linearTokens.colors.textTertiary,
                minWidth: 28,
                minHeight: 28,
                borderRadius: linearTokens.radii.sm,
                '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
              }}
            >
              <AddRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Nav */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1.75 }}>
        {[
          {
            id: 'notifications' as PreviewTab,
            label: 'Notifications',
            icon: <NotificationsNoneRoundedIcon sx={{ fontSize: 17 }} />,
            badge: unreadCount > 0 ? unreadCount : undefined,
            shortcut: '⌘U',
          },
          {
            id: 'projects' as PreviewTab,
            label: 'Projects & Rollup',
            icon: <FolderOutlinedIcon sx={{ fontSize: 17 }} />,
            shortcut: '⌘P',
          },
          {
            id: 'issues' as PreviewTab,
            label: 'Issues & Tasks',
            icon: <AssignmentOutlinedIcon sx={{ fontSize: 17 }} />,
            shortcut: '⌘I',
          },
          {
            id: 'eod' as PreviewTab,
            label: 'EOD Reports',
            icon: <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 17 }} />,
            shortcut: '⌘J',
          },
        ].map((item) => {
          const active = activeTab === item.id;
          return (
            <Box {...pressable({ current: active })}
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 1.25,
                py: 0.85,
                mb: 0.5,
                borderRadius: linearTokens.radii.sm,
                cursor: 'pointer',
                bgcolor: active ? linearTokens.colors.active : 'transparent',
                color: active
                  ? linearTokens.colors.textPrimary
                  : linearTokens.colors.textSecondary,
                transition: 'background-color 140ms ease, color 140ms ease',
                '&:hover': {
                  bgcolor: active ? linearTokens.colors.active : linearTokens.colors.hover,
                  color: linearTokens.colors.textPrimary,
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: active ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                }}
              >
                {item.icon}
              </Box>
              <Typography
                sx={{
                  fontSize: '0.81rem',
                  fontWeight: active ? 510 : 400,
                  color: 'inherit',
                  flex: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </Typography>
              {item.badge !== undefined ? (
                <Box
                  sx={{
                    px: 0.7,
                    py: 0.15,
                    borderRadius: '999px',
                    bgcolor: linearTokens.colors.severity.critical.bg,
                    color: linearTokens.colors.severity.critical.color,
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  {item.badge}
                </Box>
              ) : (
                <Typography
                  sx={{
                    fontSize: '0.65rem',
                    color: linearTokens.colors.textMuted,
                    fontFamily: linearTokens.typography.monoFont,
                  }}
                >
                  {item.shortcut}
                </Typography>
              )}
            </Box>
          );
        })}

        {/* Disabled GodsEye AI item */}
        <Tooltip title="Coming soon" placement="right">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 1.25,
              py: 0.85,
              mb: 0.5,
              borderRadius: linearTokens.radii.sm,
              opacity: 0.45,
              cursor: 'not-allowed',
              color: linearTokens.colors.textTertiary,
            }}
          >
            <GodseyeIcon />
            <Typography sx={{ fontSize: '0.81rem', color: 'inherit', flex: 1, whiteSpace: 'nowrap' }}>
              GodsEye (CEO AI)
            </Typography>
          </Box>
        </Tooltip>

        {/* TEAMS section */}
        <Typography
          sx={{
            mt: 2.75,
            mb: 0.85,
            px: 1.25,
            fontSize: '0.64rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            color: linearTokens.colors.textTertiary,
            textTransform: 'uppercase',
          }}
        >
          TEAMS
        </Typography>
        <Box {...pressable()}
          onClick={() => {
            setActiveTab('team');
            setMobileMenuOpen(false);
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            px: 1.25,
            py: 0.8,
            mb: 0.5,
            borderRadius: linearTokens.radii.sm,
            cursor: 'pointer',
            bgcolor: activeTab === 'team' ? linearTokens.colors.active : 'transparent',
            color:
              activeTab === 'team'
                ? linearTokens.colors.textPrimary
                : linearTokens.colors.textSecondary,
            '&:hover': {
              bgcolor: linearTokens.colors.hover,
              color: linearTokens.colors.textPrimary,
            },
          }}
        >
          <TagRoundedIcon sx={{ fontSize: 15, color: linearTokens.colors.textTertiary }} />
          <Typography
            sx={{
              fontSize: '0.8rem',
              color: 'inherit',
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            Crop Survey Backend
          </Typography>
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor: linearTokens.colors.status.done.color,
              flexShrink: 0,
            }}
          />
        </Box>

        {/* WORKSPACE section */}
        <Typography
          sx={{
            mt: 2.75,
            mb: 0.85,
            px: 1.25,
            fontSize: '0.64rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            color: linearTokens.colors.textTertiary,
            textTransform: 'uppercase',
          }}
        >
          WORKSPACE
        </Typography>
        {[
          {
            id: 'documents' as PreviewTab,
            label: 'Documents',
            icon: <DescriptionOutlinedIcon sx={{ fontSize: 16 }} />,
          },
          {
            id: 'team' as PreviewTab,
            label: 'Teams & People',
            icon: <PeopleOutlineRoundedIcon sx={{ fontSize: 16 }} />,
          },
        ].map((item) => (
          <Box {...pressable()}
            key={item.label}
            onClick={() => {
              setActiveTab(item.id);
              setMobileMenuOpen(false);
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 1.25,
              py: 0.8,
              mb: 0.5,
              borderRadius: linearTokens.radii.sm,
              cursor: 'pointer',
              color: linearTokens.colors.textSecondary,
              '&:hover': {
                bgcolor: linearTokens.colors.hover,
                color: linearTokens.colors.textPrimary,
              },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', color: linearTokens.colors.textTertiary }}>
              {item.icon}
            </Box>
            <Typography sx={{ fontSize: '0.8rem', color: 'inherit' }}>{item.label}</Typography>
          </Box>
        ))}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            px: 1.25,
            py: 0.75,
            mt: 0.5,
            borderRadius: linearTokens.radii.sm,
            color: linearTokens.colors.textTertiary,
            cursor: 'pointer',
            transition: 'color 140ms ease',
            '&:hover': {
              color: linearTokens.colors.textPrimary,
            },
          }}
        >
          <PersonAddOutlinedIcon sx={{ fontSize: 16 }} />
          <Typography sx={{ fontSize: '0.78rem', color: 'inherit' }}>Invite people</Typography>
        </Box>
      </Box>

      {/* Footer User */}
      <Box
        sx={{
          height: 54,
          px: 2,
          py: 1.25,
          borderTop: `1px solid ${linearTokens.colors.borderSubtle}`,
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
        }}
      >
        <Avatar
          size="sm"
          sx={{
            width: 26,
            height: 26,
            fontSize: '0.74rem',
            fontWeight: 600,
            bgcolor: linearTokens.colors.elevated,
            color: linearTokens.colors.textPrimary,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
          }}
        >
          J
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: '0.78rem',
              fontWeight: 500,
              color: linearTokens.colors.textPrimary,
              lineHeight: 1.2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            Jordan Brooks
          </Typography>
          <Typography
            sx={{
              fontSize: '0.62rem',
              letterSpacing: '0.04em',
              color: linearTokens.colors.textTertiary,
              textTransform: 'uppercase',
            }}
          >
            EXECUTIVE / CEO
          </Typography>
        </Box>
        <LogoutRoundedIcon sx={{ fontSize: 15, color: linearTokens.colors.textTertiary }} />
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        borderRadius: linearTokens.radii.lg,
        border: `1px solid ${linearTokens.colors.borderMedium}`,
        bgcolor: linearTokens.colors.canvas,
        boxShadow: linearTokens.shadows.commandMenu,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Interactive Preview Chrome Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 0.75,
          bgcolor: linearTokens.colors.surface,
          borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ display: 'flex', gap: 0.6 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.16)' }} />
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.16)' }} />
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.16)' }} />
          </Box>
          <Typography
            sx={{
              fontSize: '0.68rem',
              color: linearTokens.colors.textTertiary,
              fontFamily: linearTokens.typography.monoFont,
              ml: 1,
            }}
          >
            app.ceodesk.io · interactive preview
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '0.68rem',
            color: linearTokens.colors.textSecondary,
            display: { xs: 'none', sm: 'block' },
          }}
        >
          Click tabs, tasks, or statuses to explore live
        </Typography>
      </Box>

      {/* Main Shell Layout */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '240px 1fr' },
          height: { xs: 560, sm: 620, md: 680, lg: 720 },
          minHeight: { xs: 540, md: 680 },
          position: 'relative',
        }}
      >
        {/* Desktop Sidebar */}
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            borderRight: `1px solid ${linearTokens.colors.borderSubtle}`,
          }}
        >
          {renderSidebarContent()}
        </Box>

        {/* Mobile Slide-Over Sidebar */}
        {mobileMenuOpen && (
          <Box
            sx={{
              display: { xs: 'block', md: 'none' },
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              bgcolor: 'rgba(0,0,0,0.65)',
            }}
            onClick={() => setMobileMenuOpen(false)}
          >
            <Box
              sx={{
                width: 256,
                height: '100%',
                borderRight: `1px solid ${linearTokens.colors.borderMedium}`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebarContent()}
            </Box>
          </Box>
        )}

        {/* Workspace Main Content */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            bgcolor: linearTokens.colors.canvas,
          }}
        >
          {/* Top Header */}
          <Box
            sx={{
              height: 48,
              px: { xs: 1.5, sm: 2.5 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton aria-label="Open menu"
                size="sm"
                variant="plain"
                onClick={() => setMobileMenuOpen(true)}
                sx={{
                  display: { xs: 'inline-flex', md: 'none' },
                  color: linearTokens.colors.textSecondary,
                }}
              >
                <MenuRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
              <Typography
                sx={{
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: linearTokens.colors.textPrimary,
                }}
              >
                {headerTitle[activeTab]}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.1,
                py: 0.4,
                borderRadius: linearTokens.radii.sm,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                color: linearTokens.colors.textSecondary,
              }}
            >
              <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textSecondary }}>
                Command Menu
              </Typography>
              <Box
                component="span"
                sx={{
                  px: 0.6,
                  py: 0.1,
                  borderRadius: '4px',
                  bgcolor: linearTokens.colors.kbdBg,
                  fontSize: '0.62rem',
                  fontFamily: linearTokens.typography.monoFont,
                  color: linearTokens.colors.kbdText,
                }}
              >
                Shift + Space
              </Box>
            </Box>
          </Box>

          {/* Body */}
          <Box sx={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
            <Box sx={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
              {activeTab === 'issues' && (
                <Box>
                  {/* Toolbar */}
                  <Box
                    sx={{
                      px: { xs: 1.5, sm: 2.5 },
                      py: 1.25,
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                    }}
                  >
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                      {/* Scope Pills */}
                      <Box
                        sx={{
                          display: 'inline-flex',
                          p: 0.25,
                          borderRadius: linearTokens.radii.sm,
                          border: `1px solid ${linearTokens.colors.borderSubtle}`,
                        }}
                      >
                        {(['all', 'mine'] as IssueFilterScope[]).map((val) => (
                          <Box {...pressable({ pressed: scope === val })}
                            key={val}
                            onClick={() => setScope(val)}
                            sx={{
                              px: 1,
                              py: 0.3,
                              borderRadius: '4px',
                              fontSize: '0.72rem',
                              fontWeight: 500,
                              cursor: 'pointer',
                              bgcolor: scope === val ? linearTokens.colors.active : 'transparent',
                              color:
                                scope === val
                                  ? linearTokens.colors.textPrimary
                                  : linearTokens.colors.textSecondary,
                            }}
                          >
                            {val === 'all' ? 'All Issues' : 'My Tasks'}
                          </Box>
                        ))}
                      </Box>

                      {/* Type Filter Pills */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {(['all', 'feature', 'error', 'todo'] as IssueFilterType[]).map((t) => (
                          <Box {...pressable({ pressed: typeFilter === t })}
                            key={t}
                            onClick={() => setTypeFilter(t)}
                            sx={{
                              px: 0.9,
                              py: 0.3,
                              borderRadius: linearTokens.radii.sm,
                              fontSize: '0.7rem',
                              cursor: 'pointer',
                              border: `1px solid ${
                                typeFilter === t
                                  ? linearTokens.colors.borderMedium
                                  : 'transparent'
                              }`,
                              bgcolor: typeFilter === t ? linearTokens.colors.hover : 'transparent',
                              color:
                                typeFilter === t
                                  ? linearTokens.colors.textPrimary
                                  : linearTokens.colors.textTertiary,
                              textTransform: 'capitalize',
                            }}
                          >
                            {t === 'all' ? 'All' : `${t}s`}
                          </Box>
                        ))}
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Button
                        size="sm"
                        variant="outlined"
                        startDecorator={<BugReportOutlinedIcon sx={{ fontSize: 13 }} />}
                        sx={{
                          fontSize: '0.72rem',
                          minHeight: 28,
                          px: 1.1,
                          borderColor: 'rgba(235, 87, 87, 0.35)',
                          color: linearTokens.colors.severity.critical.color,
                          bgcolor: 'transparent',
                          '&:hover': { bgcolor: linearTokens.colors.severity.critical.bg },
                        }}
                      >
                        Report Error
                      </Button>
                      <Button
                        size="sm"
                        startDecorator={<AddRoundedIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          fontSize: '0.72rem',
                          minHeight: 28,
                          px: 1.1,
                          bgcolor: linearTokens.colors.buttonPrimaryBg,
                          color: linearTokens.colors.buttonPrimaryText,
                          '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                        }}
                      >
                        New Issue
                      </Button>
                    </Box>
                  </Box>

                  {/* Table Header */}
                  <Box
                    sx={{
                      display: { xs: 'none', sm: 'grid' },
                      gridTemplateColumns: {
                        sm: '68px 84px minmax(140px, 1fr) 68px 96px',
                        md: '68px 84px minmax(140px, 1fr) 92px 68px 96px',
                        lg: selectedIssue
                          ? '68px 84px minmax(140px, 1fr) 68px 96px'
                          : '72px 84px minmax(160px, 1fr) 92px 68px 98px 98px',
                        xl: selectedIssue
                          ? '72px 84px minmax(160px, 1fr) 96px 68px 98px'
                          : '72px 84px minmax(180px, 1fr) 100px 72px 104px 104px',
                      },
                      gap: 1.25,
                      px: 2.5,
                      py: 0.9,
                      borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                      fontSize: '0.64rem',
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                      color: linearTokens.colors.textTertiary,
                      textTransform: 'uppercase',
                      '& > span': {
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      },
                    }}
                  >
                    <span>ID</span>
                    <span>STATUS</span>
                    <span>ISSUE / TASK</span>
                    <Box
                      component="span"
                      sx={{
                        display: {
                          xs: 'none',
                          md: 'block',
                          lg: selectedIssue ? 'none' : 'block',
                          xl: 'block',
                        },
                      }}
                    >
                      PROJECT
                    </Box>
                    <span>TYPE</span>
                    <Box
                      component="span"
                      sx={{
                        display: {
                          xs: 'none',
                          lg: selectedIssue ? 'none' : 'block',
                          xl: selectedIssue ? 'none' : 'block',
                        },
                      }}
                    >
                      ASSIGNED BY
                    </Box>
                    <span>ASSIGNED TO</span>
                  </Box>

                  {/* Issue Rows */}
                  {filteredIssues.map((issue) => {
                    const isSelected = selectedIssueId === issue.id;
                    const tMeta = getTypeMeta(issue.type);
                    const isDone = issue.status === 'finished';

                    return (
                      <Box {...pressable()}
                        key={issue.id}
                        onClick={() => setSelectedIssueId(issue.id)}
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: '1fr auto',
                            sm: '68px 84px minmax(140px, 1fr) 68px 96px',
                            md: '68px 84px minmax(140px, 1fr) 92px 68px 96px',
                            lg: selectedIssue
                              ? '68px 84px minmax(140px, 1fr) 68px 96px'
                              : '72px 84px minmax(160px, 1fr) 92px 68px 98px 98px',
                            xl: selectedIssue
                              ? '72px 84px minmax(160px, 1fr) 96px 68px 98px'
                              : '72px 84px minmax(180px, 1fr) 100px 72px 104px 104px',
                          },
                          alignItems: 'center',
                          gap: 1.25,
                          px: { xs: 1.5, sm: 2.5 },
                          py: 1.15,
                          cursor: 'pointer',
                          borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                          bgcolor: isSelected ? linearTokens.colors.active : 'transparent',
                          transition: 'background-color 140ms ease',
                          '&:hover': {
                            bgcolor: isSelected
                              ? linearTokens.colors.active
                              : linearTokens.colors.hover,
                          },
                        }}
                      >
                        {/* ID */}
                        <Typography
                          sx={{
                            fontSize: '0.74rem',
                            fontFamily: linearTokens.typography.monoFont,
                            color: linearTokens.colors.textTertiary,
                            display: { xs: 'none', sm: 'block' },
                          }}
                        >
                          {issue.key}
                        </Typography>

                        {/* Status */}
                        <Box {...pressable()}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleIssueStatus(issue.id);
                          }}
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            color: isDone
                              ? linearTokens.colors.status.done.color
                              : linearTokens.colors.status.todo.color,
                            fontSize: '0.72rem',
                            fontWeight: 500,
                            order: { xs: 2, sm: 0 },
                          }}
                        >
                          {isDone ? (
                            <CheckCircleOutlineRoundedIcon sx={{ fontSize: 14 }} />
                          ) : (
                            <RadioButtonUncheckedRoundedIcon sx={{ fontSize: 14 }} />
                          )}
                          <span>{isDone ? 'Finished' : 'Pending'}</span>
                        </Box>

                        {/* Title */}
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: '0.8rem',
                              fontWeight: 500,
                              color: linearTokens.colors.textPrimary,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <Box
                              component="span"
                              sx={{
                                display: { xs: 'inline', sm: 'none' },
                                mr: 0.75,
                                fontFamily: linearTokens.typography.monoFont,
                                color: linearTokens.colors.textTertiary,
                                fontSize: '0.72rem',
                              }}
                            >
                              {issue.key}
                            </Box>
                            {issue.title}
                          </Typography>
                        </Box>

                        {/* Project */}
                        <Typography
                          sx={{
                            fontSize: '0.73rem',
                            color: linearTokens.colors.textSecondary,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            display: {
                              xs: 'none',
                              md: 'block',
                              lg: selectedIssue ? 'none' : 'block',
                            },
                          }}
                        >
                          {issue.project}
                        </Typography>

                        {/* Type */}
                        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                          <Chip
                            size="sm"
                            sx={{
                              fontSize: '0.66rem',
                              fontWeight: 600,
                              bgcolor: tMeta.bg,
                              color: tMeta.color,
                              borderRadius: linearTokens.radii.sm,
                            }}
                          >
                            {tMeta.label}
                          </Chip>
                        </Box>

                        {/* Assigned By */}
                        <Box
                          sx={{
                            display: {
                              xs: 'none',
                              lg: selectedIssue ? 'none' : 'flex',
                            },
                            alignItems: 'center',
                            gap: 0.6,
                            minWidth: 0,
                          }}
                        >
                          <Avatar
                            size="sm"
                            sx={{
                              width: 18,
                              height: 18,
                              fontSize: '0.62rem',
                              bgcolor: linearTokens.colors.elevated,
                              color: linearTokens.colors.textSecondary,
                            }}
                          >
                            {issue.assignedBy.initial}
                          </Avatar>
                          <Typography
                            sx={{
                              fontSize: '0.72rem',
                              color: linearTokens.colors.textSecondary,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {issue.assignedBy.name.split(' ')[0]}
                          </Typography>
                        </Box>

                        {/* Assigned To */}
                        <Box
                          sx={{
                            display: { xs: 'none', sm: 'flex' },
                            alignItems: 'center',
                            gap: 0.6,
                            minWidth: 0,
                          }}
                        >
                          <Avatar
                            size="sm"
                            sx={{
                              width: 18,
                              height: 18,
                              fontSize: '0.62rem',
                              bgcolor: linearTokens.colors.elevated,
                              color: linearTokens.colors.textPrimary,
                            }}
                          >
                            {issue.assignedTo.initial}
                          </Avatar>
                          <Typography
                            sx={{
                              fontSize: '0.72rem',
                              color: linearTokens.colors.textPrimary,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {issue.assignedTo.name.split(' ')[0]}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}

              {activeTab === 'projects' && (
                <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
                  {[
                    {
                      name: 'Crop Survey',
                      team: 'Crop Survey Backend',
                      status: 'Active',
                      tasks: 3,
                      progress: 67,
                    },
                    {
                      name: 'Field Ops Rollout',
                      team: 'Crop Survey Backend',
                      status: 'Active',
                      tasks: 1,
                      progress: 100,
                    },
                  ].map((proj) => (
                    <Box
                      key={proj.name}
                      sx={{
                        py: 1.75,
                        px: 1.5,
                        borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                        '&:hover': { bgcolor: linearTokens.colors.hover },
                      }}
                    >
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FolderOutlinedIcon
                            sx={{ fontSize: 16, color: linearTokens.colors.textSecondary }}
                          />
                          <Typography
                            sx={{
                              fontSize: '0.88rem',
                              fontWeight: 600,
                              color: linearTokens.colors.textPrimary,
                            }}
                          >
                            {proj.name}
                          </Typography>
                          <Chip
                            size="sm"
                            sx={{
                              fontSize: '0.65rem',
                              bgcolor: linearTokens.colors.status.done.bg,
                              color: linearTokens.colors.status.done.color,
                            }}
                          >
                            {proj.status}
                          </Chip>
                        </Box>
                        <Typography
                          sx={{
                            fontSize: '0.74rem',
                            color: linearTokens.colors.textTertiary,
                            mt: 0.4,
                          }}
                        >
                          {proj.team} · {proj.progress}% completed
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {TEAM_MEMBERS.slice(0, 3).map((m, idx) => (
                            <Avatar
                              key={m.name}
                              size="sm"
                              sx={{
                                width: 24,
                                height: 24,
                                fontSize: '0.68rem',
                                ml: idx === 0 ? 0 : -0.75,
                                border: `2px solid ${linearTokens.colors.canvas}`,
                                bgcolor: linearTokens.colors.elevated,
                                color: linearTokens.colors.textPrimary,
                              }}
                            >
                              {m.initial}
                            </Avatar>
                          ))}
                        </Box>

                        <Chip
                          size="sm"
                          onClick={() => setActiveTab('issues')}
                          sx={{
                            fontSize: '0.7rem',
                            bgcolor: 'transparent',
                            border: `1px solid ${linearTokens.colors.borderMedium}`,
                            color: linearTokens.colors.textSecondary,
                            cursor: 'pointer',
                          }}
                        >
                          Tasks ({proj.tasks})
                        </Chip>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}

              {activeTab === 'eod' && (
                <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
                  <Box
                    sx={{
                      pb: 1.5,
                      mb: 1,
                      borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography
                      sx={{ fontSize: '0.78rem', color: linearTokens.colors.textSecondary }}
                    >
                      Daily execution snapshots across your workspace — zero status meetings required.
                    </Typography>
                  </Box>
                  {MOCK_EODS.map((eod) => (
                    <Box
                      key={eod.id}
                      sx={{
                        py: 1.5,
                        borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          mb: 0.6,
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar
                            size="sm"
                            sx={{
                              width: 22,
                              height: 22,
                              fontSize: '0.68rem',
                              bgcolor: linearTokens.colors.elevated,
                              color: linearTokens.colors.textPrimary,
                            }}
                          >
                            {eod.initial}
                          </Avatar>
                          <Typography
                            sx={{
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              color: linearTokens.colors.textPrimary,
                            }}
                          >
                            {eod.author}
                          </Typography>
                          <Typography
                            sx={{ fontSize: '0.72rem', color: linearTokens.colors.textTertiary }}
                          >
                            · {eod.role}
                          </Typography>
                        </Box>
                        <Chip
                          size="sm"
                          sx={{
                            fontSize: '0.66rem',
                            fontWeight: 600,
                            bgcolor:
                              eod.status === 'on_track'
                                ? linearTokens.colors.status.done.bg
                                : linearTokens.colors.status.todo.bg,
                            color:
                              eod.status === 'on_track'
                                ? linearTokens.colors.status.done.color
                                : linearTokens.colors.status.todo.color,
                          }}
                        >
                          {eod.status === 'on_track' ? 'On Track' : 'At Risk'}
                        </Chip>
                      </Box>
                      <Typography
                        sx={{
                          fontSize: '0.78rem',
                          color: linearTokens.colors.textPrimary,
                          lineHeight: 1.5,
                        }}
                      >
                        {eod.summary}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '0.73rem',
                          color: linearTokens.colors.textTertiary,
                          mt: 0.4,
                        }}
                      >
                        Next: {eod.next} · {eod.time}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}

              {activeTab === 'notifications' && (
                <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      pb: 1.25,
                      borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                    }}
                  >
                    <Typography
                      sx={{ fontSize: '0.76rem', color: linearTokens.colors.textSecondary }}
                    >
                      {unreadCount} unread updates
                    </Typography>
                    <Button
                      size="sm"
                      variant="plain"
                      startDecorator={<DoneAllRoundedIcon sx={{ fontSize: 14 }} />}
                      onClick={handleMarkAllRead}
                      sx={{
                        fontSize: '0.72rem',
                        color: linearTokens.colors.textSecondary,
                      }}
                    >
                      Mark all read
                    </Button>
                  </Box>
                  {notifications.map((n) => (
                    <Box {...pressable()}
                      key={n.id}
                      onClick={() => {
                        setNotifications((prev) =>
                          prev.map((item) =>
                            item.id === n.id ? { ...item, unread: false } : item
                          )
                        );
                        setSelectedIssueId(n.issueId);
                        setActiveTab('issues');
                      }}
                      sx={{
                        py: 1.35,
                        px: 1,
                        borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.25,
                        cursor: 'pointer',
                        '&:hover': { bgcolor: linearTokens.colors.hover },
                      }}
                    >
                      <Box
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          mt: 0.75,
                          bgcolor: n.unread ? linearTokens.colors.status.done.color : 'transparent',
                          flexShrink: 0,
                        }}
                      />
                      <Box sx={{ flex: 1 }}>
                        <Typography
                          sx={{
                            fontSize: '0.8rem',
                            fontWeight: n.unread ? 600 : 400,
                            color: linearTokens.colors.textPrimary,
                          }}
                        >
                          {n.title}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '0.73rem',
                            color: linearTokens.colors.textTertiary,
                            mt: 0.25,
                          }}
                        >
                          {n.subtitle}
                        </Typography>
                      </Box>
                      <Typography
                        sx={{
                          fontSize: '0.68rem',
                          color: linearTokens.colors.textMuted,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {n.time}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}

              {activeTab === 'team' && (
                <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      pb: 1.25,
                      borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                    }}
                  >
                    <ForumOutlinedIcon
                      sx={{ fontSize: 16, color: linearTokens.colors.textSecondary }}
                    />
                    <Typography
                      sx={{
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        color: linearTokens.colors.textPrimary,
                      }}
                    >
                      # Crop Survey Backend · {TEAM_MEMBERS.length} members
                    </Typography>
                  </Box>
                  {TEAM_MEMBERS.map((m) => (
                    <Box
                      key={m.name}
                      sx={{
                        py: 1.25,
                        borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.1 }}>
                        <Avatar
                          size="sm"
                          sx={{
                            width: 26,
                            height: 26,
                            fontSize: '0.72rem',
                            bgcolor: linearTokens.colors.elevated,
                            color: linearTokens.colors.textPrimary,
                          }}
                        >
                          {m.initial}
                        </Avatar>
                        <Box>
                          <Typography
                            sx={{
                              fontSize: '0.8rem',
                              fontWeight: 500,
                              color: linearTokens.colors.textPrimary,
                            }}
                          >
                            {m.name}
                          </Typography>
                          <Typography
                            sx={{ fontSize: '0.7rem', color: linearTokens.colors.textTertiary }}
                          >
                            {m.role}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography
                        sx={{
                          fontSize: '0.68rem',
                          color: m.online
                            ? linearTokens.colors.status.done.color
                            : linearTokens.colors.textMuted,
                        }}
                      >
                        {m.online ? 'Active now' : 'Offline'}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}

              {activeTab === 'documents' && (
                <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
                  {[
                    { title: 'Q4 Field Telemetry Architecture Spec', updated: 'Updated 2h ago' },
                    { title: 'Taxonomy v3 Polygon Labelling SOP', updated: 'Updated yesterday' },
                    { title: 'Weekly CEO Alignment Brief', updated: 'Updated 3d ago' },
                  ].map((doc) => (
                    <Box
                      key={doc.title}
                      sx={{
                        py: 1.35,
                        borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DescriptionOutlinedIcon
                          sx={{ fontSize: 16, color: linearTokens.colors.textSecondary }}
                        />
                        <Typography
                          sx={{ fontSize: '0.8rem', color: linearTokens.colors.textPrimary }}
                        >
                          {doc.title}
                        </Typography>
                      </Box>
                      <Typography
                        sx={{ fontSize: '0.7rem', color: linearTokens.colors.textTertiary }}
                      >
                        {doc.updated}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>

            {/* Right Docked Issue Detail Drawer Preview */}
            {activeTab === 'issues' && selectedIssue && (
              <Box
                sx={{
                  width: { xs: '100%', lg: 310 },
                  display: { xs: 'none', lg: 'flex' },
                  flexDirection: 'column',
                  borderLeft: `1px solid ${linearTokens.colors.borderSubtle}`,
                  bgcolor: linearTokens.colors.surface,
                  p: 2,
                  overflowY: 'auto',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Typography
                      sx={{
                        fontSize: '0.72rem',
                        fontFamily: linearTokens.typography.monoFont,
                        color: linearTokens.colors.textTertiary,
                      }}
                    >
                      {selectedIssue.key}
                    </Typography>
                    <Chip
                      size="sm"
                      sx={{
                        fontSize: '0.62rem',
                        bgcolor: getTypeMeta(selectedIssue.type).bg,
                        color: getTypeMeta(selectedIssue.type).color,
                      }}
                    >
                      {getTypeMeta(selectedIssue.type).label}
                    </Chip>
                  </Box>
                  <IconButton aria-label="Close issue"
                    size="sm"
                    variant="plain"
                    onClick={() => setSelectedIssueId(null)}
                    sx={{ color: linearTokens.colors.textTertiary, minWidth: 24, minHeight: 24 }}
                  >
                    <CloseRoundedIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Box>

                <Typography
                  sx={{
                    fontSize: '0.92rem',
                    fontWeight: 600,
                    color: linearTokens.colors.textPrimary,
                    lineHeight: 1.35,
                    mb: 1.25,
                  }}
                >
                  {selectedIssue.title}
                </Typography>

                {/* Metadata Grid */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '86px 1fr',
                    rowGap: 0.85,
                    mb: 1.5,
                  }}
                >
                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textTertiary }}>
                    Status
                  </Typography>
                  <Box {...pressable()}
                    onClick={() => handleToggleIssueStatus(selectedIssue.id)}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      cursor: 'pointer',
                      fontSize: '0.73rem',
                      color:
                        selectedIssue.status === 'finished'
                          ? linearTokens.colors.status.done.color
                          : linearTokens.colors.status.todo.color,
                      fontWeight: 600,
                    }}
                  >
                    {selectedIssue.status === 'finished' ? 'Finished' : 'Pending'}
                  </Box>

                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textTertiary }}>
                    Assigned To
                  </Typography>
                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textPrimary }}>
                    {selectedIssue.assignedTo.name}
                  </Typography>

                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textTertiary }}>
                    Assigned By
                  </Typography>
                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textSecondary }}>
                    {selectedIssue.assignedBy.name}
                  </Typography>

                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textTertiary }}>
                    Project
                  </Typography>
                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textSecondary }}>
                    {selectedIssue.project}
                  </Typography>
                </Box>

                <Typography
                  sx={{
                    fontSize: '0.74rem',
                    color: linearTokens.colors.textSecondary,
                    lineHeight: 1.5,
                    mb: 1.25,
                  }}
                >
                  {selectedIssue.description}
                </Typography>

                {selectedIssue.errorSnippet && (
                  <Box
                    sx={{
                      p: 1,
                      mb: 1.5,
                      borderRadius: linearTokens.radii.sm,
                      bgcolor: linearTokens.colors.canvas,
                      border: `1px solid ${linearTokens.colors.borderSubtle}`,
                      fontFamily: linearTokens.typography.monoFont,
                      fontSize: '0.66rem',
                      color: linearTokens.colors.severity.critical.color,
                      lineHeight: 1.45,
                      wordBreak: 'break-word',
                    }}
                  >
                    {selectedIssue.errorSnippet}
                  </Box>
                )}

                <Divider sx={{ borderColor: linearTokens.colors.borderSubtle, mb: 1.25 }} />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mb: 1 }}>
                  <AutoAwesomeOutlinedIcon
                    sx={{ fontSize: 13, color: linearTokens.colors.textTertiary }}
                  />
                  <Typography
                    sx={{
                      fontSize: '0.64rem',
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                      color: linearTokens.colors.textTertiary,
                      textTransform: 'uppercase',
                    }}
                  >
                    Discussion
                  </Typography>
                </Box>

                {selectedIssue.comments.length === 0 ? (
                  <Typography sx={{ fontSize: '0.72rem', color: linearTokens.colors.textMuted }}>
                    No comments yet — mention @teammate or #task.
                  </Typography>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {selectedIssue.comments.map((comment) => (
                      <Box key={comment.id}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            mb: 0.3,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              color: linearTokens.colors.textPrimary,
                            }}
                          >
                            {comment.author}
                          </Typography>
                          <Typography
                            sx={{ fontSize: '0.64rem', color: linearTokens.colors.textMuted }}
                          >
                            {comment.time}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            fontSize: '0.73rem',
                            color: linearTokens.colors.textSecondary,
                            lineHeight: 1.5,
                          }}
                        >
                          {comment.parts.map((part, idx) => {
                            if (part.type === 'mention') {
                              return (
                                <Box
                                  key={idx}
                                  component="span"
                                  sx={{
                                    px: 0.55,
                                    py: 0.1,
                                    borderRadius: '4px',
                                    bgcolor: linearTokens.colors.status.todo.bg,
                                    color: linearTokens.colors.status.todo.color,
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                  }}
                                >
                                  {part.value}
                                </Box>
                              );
                            }
                            if (part.type === 'task') {
                              return (
                                <Box
                                  key={idx}
                                  component="span"
                                  sx={{
                                    px: 0.55,
                                    py: 0.1,
                                    borderRadius: '4px',
                                    bgcolor: linearTokens.colors.severity.critical.bg,
                                    color: linearTokens.colors.severity.critical.color,
                                    fontFamily: linearTokens.typography.monoFont,
                                    fontWeight: 600,
                                    fontSize: '0.68rem',
                                  }}
                                >
                                  {part.value}
                                </Box>
                              );
                            }
                            return <React.Fragment key={idx}>{part.value}</React.Fragment>;
                          })}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

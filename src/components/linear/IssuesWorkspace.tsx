'use client';

import { TaskRowsSkeleton } from './ShimmerSkeleton';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Box, Typography, Button, Select, Option, Dropdown, MenuButton, Menu, MenuItem, ListDivider, ListItemDecorator } from '@mui/joy';
import CheckIcon from '@mui/icons-material/Check';
import { linearTokens as t, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import { subscribeToWorkspaceIssues, updateIssue } from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import QuickIssueModal from './QuickIssueModal';
import IssueDetailDrawer from './IssueDetailDrawer';
import { matchesHighlightSnippet } from '../../lib/highlightMatch';
import { localDate } from '../../lib/dates';
import { PersonChip } from '../ui/People';
import Kbd from '../ui/Kbd';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';

/** Work in the order people act on it: what's moving, what's stuck, what's next, what's over. */
const STATUS_ORDER = ['in_progress', 'blocked', 'in_review', 'todo', 'backlog', 'done', 'canceled'] as const;
const CLOSED = new Set(['done', 'canceled']);
const STATUSES = STATUS_ORDER.map((id) => t.colors.status[id]);

const TYPE_FILTERS = [
  { id: 'all', label: 'Every kind', word: '' },
  { id: 'feature', label: 'Tasks', word: 'tasks' },
  { id: 'bug', label: 'Errors', word: 'errors' },
  { id: 'todo', label: 'Todos', word: 'todos' },
];

interface IssuesWorkspaceProps {
  title?: string;
  /** Shown inside another page (a team): no page title, no own scrolling. */
  embedded?: boolean;
  /** New tasks start in this team. */
  defaultDepartmentId?: string | null;
  searchQuery?: string;
  initialTypeFilter?: 'all' | 'feature' | 'bug' | 'todo';
  initialProjectId?: string | null;
  initialScope?: 'all' | 'mine';
  projects?: any[];
  departments?: any[];
  members?: any[];
  externalIssues?: any[];
  loading?: boolean;
  externalCreateTrigger?: { type: 'feature' | 'bug' | 'todo'; nonce: number } | null;
  /** Called once the trigger has opened the window, so it doesn't fire again on the next visit. */
  onExternalCreateHandled?: () => void;
  onIssueDeleted?: (issueId: string) => void;
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
}

/** A word that switches a filter on. Grey when off, bright when on. */
function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <TextButton
      aria-pressed={on}
      onClick={onClick}
      sx={{ color: on ? t.colors.textPrimary : t.colors.textTertiary, fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal }}
    >
      {children}
    </TextButton>
  );
}

// Finished work shown on request rises in, so it doesn't just appear.
const revealSx = {
  animation: 'ceodeskReveal 200ms cubic-bezier(0.23, 1, 0.32, 1)',
  '@keyframes ceodeskReveal': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'ceodeskRevealFade 150ms ease', '@keyframes ceodeskRevealFade': { from: { opacity: 0 }, to: { opacity: 1 } } },
};

const dot = (color: string) => (
  <Box aria-hidden component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
);

export default function IssuesWorkspace({
  title = 'Tasks',
  embedded = false,
  defaultDepartmentId = null,
  searchQuery = '',
  initialTypeFilter = 'all',
  initialProjectId = null,
  initialScope,
  projects = [],
  departments = [],
  members = [],
  externalIssues,
  loading = false,
  externalCreateTrigger = null,
  onExternalCreateHandled,
  onIssueDeleted,
  highlightSnippet = null,
  onHighlightShown,
}: IssuesWorkspaceProps) {
  const { currentWorkspace, currentUser, capabilities, timeZone } = useAuth();
  const toast = useToast();
  const uid = currentUser?.uid || currentUser?.id;
  const canEditStatus = Boolean(capabilities?.canEditIssue);

  const [issues, setIssues] = useState<any[]>(externalIssues || []);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'mine'>(
    initialScope || capabilities?.defaultIssueScope || 'all'
  );
  const [typeFilter, setTypeFilter] = useState<string>(initialTypeFilter);
  const [projectFilter, setProjectFilter] = useState<string>(initialProjectId || 'all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [showClosed, setShowClosed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'feature' | 'bug' | 'todo'>('feature');
  const highlightedIssueRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialScope) setScopeFilter(initialScope);
    else if (capabilities?.defaultIssueScope) setScopeFilter(capabilities.defaultIssueScope);
  }, [initialScope, capabilities?.defaultIssueScope]);

  useEffect(() => {
    if (!highlightSnippet || issues.length === 0) return;
    const timer = setTimeout(() => {
      if (highlightedIssueRowRef.current) {
        highlightedIssueRowRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (!selectedIssueId) onHighlightShown?.();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [highlightSnippet, issues, selectedIssueId, onHighlightShown]);

  useEffect(() => {
    setTypeFilter(initialTypeFilter);
  }, [initialTypeFilter]);

  useEffect(() => {
    setProjectFilter(initialProjectId || 'all');
  }, [initialProjectId]);

  useEffect(() => {
    if (externalCreateTrigger) {
      setModalType(externalCreateTrigger.type);
      setModalOpen(true);
      onExternalCreateHandled?.();
    }
    // Only a new trigger opens the window, not a change of callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalCreateTrigger]);

  useEffect(() => {
    if (externalIssues !== undefined) {
      setIssues(externalIssues);
      return;
    }
    if (!currentWorkspace?.id) return;
    const unsub = subscribeToWorkspaceIssues(currentWorkspace.id, (data) => setIssues(data || []));
    return () => {
      if (unsub) unsub();
    };
  }, [currentWorkspace?.id, externalIssues]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    // Rows show the plain name; hovering it shows the job title.
    members.forEach((m) => (map[m.uid] = m));
    return map;
  }, [members]);

  const projectMap = useMemo(() => {
    const map: Record<string, any> = {};
    projects.forEach((p) => (map[p.id] = p));
    return map;
  }, [projects]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return issues.filter((item) => {
      const matchesSearch = !q || item.title?.toLowerCase().includes(q) || item.issue_key?.toLowerCase().includes(q);
      const matchesScope = scopeFilter === 'all' || item.assignee_id === uid;
      const matchesType = typeFilter === 'all' || item.issue_type === typeFilter;
      const matchesProject = projectFilter === 'all' || item.project_id === projectFilter;
      const matchesDept = departmentFilter === 'all' || item.department_id === departmentFilter;
      return matchesSearch && matchesScope && matchesType && matchesProject && matchesDept;
    });
  }, [issues, searchQuery, scopeFilter, typeFilter, projectFilter, departmentFilter, uid]);

  const groups = useMemo(
    () =>
      STATUSES.map((s) => ({ status: s, items: filteredIssues.filter((i) => i.status === s.id) })).filter(
        (g) => g.items.length > 0
      ),
    [filteredIssues]
  );
  // A count per status under the title. It counts what the list shows, so it
  // follows Mine / Everyone, the project and the other filters.
  const statusSummary = useMemo(
    () => STATUSES.map((s) => ({ status: s, count: filteredIssues.filter((i) => i.status === s.id).length })),
    [filteredIssues]
  );

  const closedCount = groups.filter((g) => CLOSED.has(g.status.id)).reduce((n, g) => n + g.items.length, 0);
  const openCount = groups.filter((g) => !CLOSED.has(g.status.id)).reduce((n, g) => n + g.items.length, 0);
  // Finished work folds away only when there's open work to look at first.
  // With nothing open, it's all there is, so it shows without a click.
  const closedVisible = showClosed || openCount === 0;

  // A task GodsEye pointed to may be finished: open the finished group so it can be seen.
  useEffect(() => {
    if (!highlightSnippet) return;
    const hit = filteredIssues.some(
      (i) =>
        CLOSED.has(i.status) &&
        matchesHighlightSnippet(`${i.issue_key || ''} ${i.title || ''} ${i.description || ''}`, highlightSnippet)
    );
    if (hit) setShowClosed(true);
  }, [highlightSnippet, filteredIssues]);

  const selectedIssue = useMemo(() => issues.find((i) => i.id === selectedIssueId) || null, [issues, selectedIssueId]);

  const today = localDate(timeZone);
  const dueText = (due?: string | null, status?: string) => {
    if (!due || CLOSED.has(status || '')) return null;
    if (due < today) return { text: 'Overdue', risk: true };
    if (due === today) return { text: 'Due today', risk: false };
    const d = new Date(`${due}T00:00:00`);
    return { text: `Due ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}`, risk: false };
  };

  const filtersActive =
    typeFilter !== initialTypeFilter || projectFilter !== 'all' || departmentFilter !== 'all' || Boolean(searchQuery);
  const clearFilters = () => {
    setTypeFilter(initialTypeFilter);
    setProjectFilter('all');
    setDepartmentFilter('all');
  };

  const handleStatusChange = async (issueId: string, nextStatus: string) => {
    try {
      await updateIssue(issueId, { status: nextStatus });
    } catch (err) {
      toast.error(err, "Couldn't change the status.");
    }
  };

  const openCreate = (type: 'feature' | 'bug' | 'todo') => {
    setModalType(type);
    setModalOpen(true);
  };

  const statusSelect = (issue: any, compact = false) => {
    const token = t.colors.status[issue.status] || t.colors.status.todo;
    if (!canEditStatus) {
      return (
        <Typography sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
          {dot(token.color)}
          {token.label}
        </Typography>
      );
    }
    return (
      <Select
        variant="plain"
        size="sm"
        value={issue.status}
        aria-label={`Status of ${issue.issue_key || issue.title}`}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        onChange={(e, val) => e && val && val !== issue.status && handleStatusChange(issue.id, val as string)}
        renderValue={(o) => (
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            {dot(token.color)}
            {o?.label}
          </Box>
        )}
        slotProps={{ listbox: { placement: 'bottom-end' } }}
        sx={{
          ...quietFieldSx,
          ml: 0,
          fontSize: t.typography.fontSize.small,
          color: t.colors.textTertiary,
          minWidth: compact ? 0 : 128,
          justifyContent: 'flex-end',
        }}
      >
        {STATUSES.map((s) => (
          <Option key={s.id} value={s.id} label={s.label}>
            {dot(s.color)}
            {s.label}
          </Option>
        ))}
      </Select>
    );
  };

  const isHighlighted = (issue: any) =>
    Boolean(
      highlightSnippet &&
        (issue.id === selectedIssueId ||
          matchesHighlightSnippet(`${issue.issue_key || ''} ${issue.title || ''} ${issue.description || ''}`, highlightSnippet))
    );

  // "Sunny Patil, assigned by Santosh Patil". Someone who gave the task to
  // themselves is named once.
  const ownerLine = (issue: any, owner: any) => {
    if (!owner) return <span>No owner</span>;
    const assignerId = issue.reporter_id || issue.created_by;
    const assigner = assignerId && assignerId !== owner.uid ? memberMap[assignerId] : null;
    return (
      <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 0.75, rowGap: 0.5, minWidth: 0 }}>
        <PersonChip person={owner} name={`${owner.name || owner.email}${assigner ? ',' : ''}`} size={16} />
        {assigner && (
          <>
            <span>assigned by</span>
            <PersonChip person={assigner} name={assigner.name || assigner.email} size={16} />
          </>
        )}
      </Box>
    );
  };

  const renderRow = (issue: any) => {
    const owner = issue.assignee_id ? memberMap[issue.assignee_id] : null;
    const project = issue.project_id ? projectMap[issue.project_id] : null;
    const due = dueText(issue.due_date, issue.status);
    const highlighted = isHighlighted(issue);
    const closed = CLOSED.has(issue.status);
    return (
      <Box
        key={issue.id}
        ref={highlighted ? highlightedIssueRowRef : undefined}
        onClick={() => setSelectedIssueId(issue.id)}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', sm: '64px minmax(0, 1fr) auto' },
          alignItems: 'center',
          columnGap: 2,
          mx: -2,
          px: 2,
          py: 1.75,
          minHeight: 68,
          borderRadius: t.radii.sm,
          cursor: 'pointer',
          bgcolor: highlighted || issue.id === selectedIssueId ? t.colors.active : 'transparent',
          transition: `background-color ${t.motion.fast} ease`,
          '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.subtle } },
        }}
      >
        <Typography
          sx={{
            display: { xs: 'none', sm: 'block' },
            fontSize: t.typography.fontSize.small,
            color: t.colors.textTertiary,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          {issue.issue_key}
        </Typography>
        <Box sx={{ minWidth: 0 }}>
          <Box
            component="button"
            type="button"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setSelectedIssueId(issue.id);
            }}
            sx={{
              display: 'block',
              maxWidth: '100%',
              p: 0,
              border: 'none',
              bgcolor: 'transparent',
              font: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: t.typography.fontSize.regular,
              letterSpacing: t.typography.tracking.regular,
              color: closed ? t.colors.textTertiary : t.colors.textPrimary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              borderRadius: t.radii.xs,
              '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
            }}
          >
            {issue.title}
          </Box>
          <Box
            sx={{
              mt: 0.75,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              columnGap: 2.5,
              rowGap: 0.5,
              lineHeight: 1.5,
              fontSize: t.typography.fontSize.small,
              letterSpacing: t.typography.tracking.small,
              color: t.colors.textTertiary,
            }}
          >
            {issue.issue_type === 'bug' && typeFilter !== 'bug' && <Box component="span" sx={{ color: t.colors.risk }}>Error</Box>}
            {ownerLine(issue, owner)}
            {project && <span>{project.name}</span>}
            {due && <Box component="span" sx={{ color: due.risk ? t.colors.risk : undefined }}>{due.text}</Box>}
          </Box>
        </Box>
        <Box onClick={(e) => e.stopPropagation()}>{statusSelect(issue)}</Box>
      </Box>
    );
  };

  const activeTeam = departmentFilter !== 'all' ? departments.find((d) => d.id === departmentFilter) : null;
  const activeProject = projectFilter !== 'all' ? projectMap[projectFilter] : null;
  const activeKind = typeFilter !== initialTypeFilter ? TYPE_FILTERS.find((f) => f.id === typeFilter) : null;
  const activeFilterCount = [activeKind, activeTeam, activeProject].filter(Boolean).length;
  const hasFilterMenu = initialTypeFilter === 'all' || departments.length > 1 || projects.length > 0;
  const filterSentence = activeFilterCount
    ? (() => {
        const what = activeKind?.word || (initialTypeFilter === 'bug' ? 'errors' : 'everything');
        const where = [activeTeam?.name, activeProject ? `the ${activeProject.name} project` : null].filter(Boolean);
        return `Showing ${what}${where.length ? ` in ${where.join(' and ')}` : ''}.`;
      })()
    : '';

  const menuLabel = (label: string, key?: string) => (
    <Typography
      key={key}
      component="div"
      aria-hidden
      sx={{ px: 1.5, pt: 1, pb: 0.5, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}
    >
      {label}
    </Typography>
  );
  const menuChoice = (key: string, label: string, on: boolean, run: () => void) => (
    <MenuItem key={key} role="menuitemradio" aria-checked={on} onClick={run} sx={{ minHeight: 34, color: on ? t.colors.textPrimary : t.colors.textSecondary }}>
      <ListItemDecorator sx={{ minInlineSize: 24, color: t.colors.textPrimary }}>
        {on && <CheckIcon sx={{ fontSize: 15 }} />}
      </ListItemDecorator>
      <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</Box>
    </MenuItem>
  );

  // Joy's Menu marks its direct children (first/last), so it gets one flat array, never fragments.
  const filterMenuItems: React.ReactNode[] = [];
  if (initialTypeFilter === 'all') {
    filterMenuItems.push(menuLabel('Kind', 'kind-label'));
    TYPE_FILTERS.forEach((f) => filterMenuItems.push(menuChoice(f.id, f.label, typeFilter === f.id, () => setTypeFilter(f.id))));
  }
  if (departments.length > 1) {
    if (filterMenuItems.length) filterMenuItems.push(<ListDivider key="team-div" />);
    filterMenuItems.push(menuLabel('Team', 'team-label'));
    filterMenuItems.push(menuChoice('dept-all', 'Every team', departmentFilter === 'all', () => setDepartmentFilter('all')));
    departments.forEach((d) => filterMenuItems.push(menuChoice(`dept-${d.id}`, d.name, departmentFilter === d.id, () => setDepartmentFilter(d.id))));
  }
  if (projects.length > 0) {
    if (filterMenuItems.length) filterMenuItems.push(<ListDivider key="proj-div" />);
    filterMenuItems.push(menuLabel('Project', 'proj-label'));
    filterMenuItems.push(menuChoice('proj-all', 'Every project', projectFilter === 'all', () => setProjectFilter('all')));
    projects.forEach((p) => filterMenuItems.push(menuChoice(`proj-${p.id}`, p.name, projectFilter === p.id, () => setProjectFilter(p.id))));
  }

  const newButton = capabilities?.canCreateIssue ? (
    <Button
      size="sm"
      onClick={() => openCreate(typeFilter === 'bug' ? 'bug' : typeFilter === 'todo' ? 'todo' : 'feature')}
      endDecorator={
        <Kbd
          id={initialTypeFilter === 'bug' ? 'reportError' : 'newTask'}
          sx={{ ml: 0.25, '& kbd': { bgcolor: 'rgba(0,0,0,0.08)', color: 'inherit', opacity: 0.7 } }}
        />
      }
      sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}
    >
      {initialTypeFilter === 'bug' ? 'Report an error' : 'New task'}
    </Button>
  ) : null;

  const hasIssues = filteredIssues.length > 0;

  return (
    <Box sx={embedded ? {} : { flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <Box
        sx={
          embedded
            ? { flex: 1 }
            : {
                flex: 1,
                overflowY: 'auto',
                px: { xs: 2.5, md: 6, lg: 10 },
                pt: { xs: 4, md: 9 },
                pb: 12,
                // The list reads best at one width: keep the title, filters and rows on the same edges.
                ...(viewMode === 'list' ? { '& > *': { maxWidth: 960 } } : null),
              }
        }
      >
        {/* Title and the one main action */}
        {!embedded && (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Typography
              component="h1"
              sx={{
                fontSize: t.typography.fontSize.title2,
                fontWeight: t.typography.weights.normal,
                letterSpacing: t.typography.tracking.title,
                color: t.colors.textPrimary,
              }}
            >
              {title}
            </Typography>
            {issues.length > 0 && (
              <Box
                aria-label="Tasks by status"
                sx={{
                  // Its own line under the title: seven statuses don't fit beside it.
                  order: 3,
                  flexBasis: '100%',
                  mt: 1,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  columnGap: 3,
                  rowGap: 1,
                  fontSize: t.typography.fontSize.small,
                  letterSpacing: t.typography.tracking.small,
                  lineHeight: 1.5,
                  color: t.colors.textTertiary,
                }}
              >
                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                  Total
                  <Box component="span" sx={{ color: t.colors.textPrimary, fontVariantNumeric: 'tabular-nums' }}>
                    {filteredIssues.length}
                  </Box>
                </Box>
                {statusSummary.map(({ status, count }) => (
                  <Box
                    component="span"
                    key={status.id}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, whiteSpace: 'nowrap', opacity: count === 0 ? 0.55 : 1 }}
                  >
                    {dot(status.color)}
                    {status.label}
                    <Box component="span" sx={{ color: count ? t.colors.textPrimary : undefined, fontVariantNumeric: 'tabular-nums' }}>
                      {count}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
            {newButton}
          </Box>
        )}

        {/* Whose work on the left; how to narrow and show it on the right */}
        <Box
          role="toolbar"
          aria-label="Filters"
          sx={{ mt: embedded ? 0 : 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
        >
          <Box sx={{ display: 'flex', ml: -1 }} role="group" aria-label="Whose tasks">
            <Toggle on={scopeFilter === 'mine'} onClick={() => setScopeFilter('mine')}>Mine</Toggle>
            <Toggle on={scopeFilter === 'all'} onClick={() => setScopeFilter('all')}>Everyone</Toggle>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: embedded ? 0 : -1 }}>
            {hasFilterMenu && (
              <Dropdown>
                <MenuButton
                  slots={{ root: TextButton }}
                  aria-label={activeFilterCount ? `Filter, ${activeFilterCount} on` : 'Filter'}
                  sx={{ color: activeFilterCount ? t.colors.textPrimary : t.colors.textTertiary }}
                >
                  {activeFilterCount ? `Filter ${activeFilterCount}` : 'Filter'}
                </MenuButton>
                <Menu placement="bottom-end" sx={{ minWidth: 232, maxHeight: 440, overflowY: 'auto', zIndex: 1400 }}>
                  {filterMenuItems}
                </Menu>
              </Dropdown>
            )}
            <Box sx={{ display: 'flex', ml: 1.5 }} role="group" aria-label="Show as">
              <Toggle on={viewMode === 'list'} onClick={() => setViewMode('list')}>List</Toggle>
              <Toggle on={viewMode === 'board'} onClick={() => setViewMode('board')}>Board</Toggle>
            </Box>
            {embedded && <Box sx={{ ml: 1.5 }}>{newButton}</Box>}
          </Box>
        </Box>

        {/* What the filters are showing, in words */}
        {filterSentence && (
          <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1 }}>
            <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}>{filterSentence}</Typography>
            <TextButton onClick={clearFilters} sx={{ minHeight: 'auto', px: 0.5, fontSize: t.typography.fontSize.small }}>
              Clear
            </TextButton>
          </Box>
        )}

        <Box sx={{ mt: { xs: 4, md: 6 } }}>
          {loading && issues.length === 0 ? (
            <TaskRowsSkeleton />
          ) : !hasIssues ? (
            filtersActive ? (
              <EmptyState actionLabel="Clear filters" onAction={clearFilters}>No tasks match these filters.</EmptyState>
            ) : scopeFilter === 'mine' ? (
              <EmptyState actionLabel="See everyone’s tasks" onAction={() => setScopeFilter('all')}>
                Nothing is assigned to you.
              </EmptyState>
            ) : (
              <EmptyState
                actionLabel={capabilities?.canCreateIssue ? 'New task' : undefined}
                onAction={capabilities?.canCreateIssue ? () => openCreate(initialTypeFilter === 'bug' ? 'bug' : 'feature') : undefined}
              >
                {initialTypeFilter === 'bug' ? 'No errors reported.' : 'No tasks yet.'}
              </EmptyState>
            )
          ) : viewMode === 'list' ? (
            <Box sx={{ maxWidth: 960 }}>
              {groups
                .filter((g) => closedVisible || !CLOSED.has(g.status.id))
                .map((g) => (
                  <Box component="section" key={g.status.id} aria-label={g.status.label} sx={{ mb: 7, ...(showClosed && CLOSED.has(g.status.id) ? revealSx : null) }}>
                    <Typography
                      component="h2"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25,
                        mb: 1.5,
                        fontWeight: t.typography.weights.normal,
                        fontSize: t.typography.fontSize.small,
                        letterSpacing: t.typography.tracking.small,
                        color: t.colors.textTertiary,
                      }}
                    >
                      {dot(g.status.color)}
                      {g.status.label}
                      <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>{g.items.length}</Box>
                    </Typography>
                    {g.items.map(renderRow)}
                  </Box>
                ))}
              {closedCount > 0 && openCount > 0 && (
                <TextButton onClick={() => setShowClosed((v) => !v)} aria-expanded={showClosed} sx={{ ml: -1 }}>
                  {showClosed ? 'Hide finished and canceled' : `Show ${closedCount} finished and canceled`}
                </TextButton>
              )}
            </Box>
          ) : (
            /* Board: one column per status that has tasks. Columns wrap onto the
               next row instead of scrolling sideways. */
            <Box sx={{ maxWidth: 1280 }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))',
                columnGap: 3,
                rowGap: 6,
                alignItems: 'start',
              }}
            >
              {STATUSES.filter(
                (col) => filteredIssues.some((i) => i.status === col.id) && (closedVisible || !CLOSED.has(col.id))
              ).map((col) => {
                const colIssues = filteredIssues.filter((i) => i.status === col.id);
                return (
                  <Box component="section" aria-label={col.label} key={col.id} sx={{ minWidth: 0, ...(showClosed && CLOSED.has(col.id) ? revealSx : null) }}>
                    <Typography
                      component="h2"
                      sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}
                    >
                      {dot(col.color)}
                      {col.label}
                      <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>{colIssues.length}</Box>
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {colIssues.map((issue) => {
                        const owner = issue.assignee_id ? memberMap[issue.assignee_id] : null;
                        const due = dueText(issue.due_date, issue.status);
                        return (
                          <Box
                            key={issue.id}
                            onClick={() => setSelectedIssueId(issue.id)}
                            sx={{
                              p: 2,
                              bgcolor: issue.id === selectedIssueId ? t.colors.active : t.colors.subtle,
                              borderRadius: t.radii.md,
                              cursor: 'pointer',
                              transition: `background-color ${t.motion.fast} ease`,
                              '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.elevated } },
                            }}
                          >
                            <Box
                              component="button"
                              type="button"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                setSelectedIssueId(issue.id);
                              }}
                              sx={{
                                p: 0,
                                border: 'none',
                                bgcolor: 'transparent',
                                font: 'inherit',
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontSize: t.typography.fontSize.regular,
                                letterSpacing: t.typography.tracking.regular,
                                lineHeight: 1.4,
                                color: t.colors.textPrimary,
                                overflowWrap: 'anywhere',
                                borderRadius: t.radii.xs,
                                '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                              }}
                            >
                              {issue.title}
                            </Box>
                            <Box sx={{ mt: 1.25, display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2, rowGap: 0.5, lineHeight: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                              <span>{issue.issue_key}</span>
                              {ownerLine(issue, owner)}
                              {due && <Box component="span" sx={{ color: due.risk ? t.colors.risk : undefined }}>{due.text}</Box>}
                            </Box>
                            <Box sx={{ mt: 0.5, ml: -1 }} onClick={(e) => e.stopPropagation()}>
                              {statusSelect(issue, true)}
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                );
              })}
            </Box>
            {/* Finished work folds away, as in the list, so the board stays about what's moving. */}
            {closedCount > 0 && openCount > 0 && (
              <TextButton onClick={() => setShowClosed((v) => !v)} aria-expanded={showClosed} sx={{ mt: 6, ml: -1 }}>
                {showClosed ? 'Hide finished and canceled' : `Show ${closedCount} finished and canceled`}
              </TextButton>
            )}
            {(() => {
              const empty = STATUSES.filter((col) => !filteredIssues.some((i) => i.status === col.id)).map((c) => c.label);
              return empty.length > 0 ? (
                <Typography sx={{ mt: closedCount > 0 && openCount > 0 ? 2 : 6, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                  Nothing in {empty.length === 1 ? empty[0] : `${empty.slice(0, -1).join(', ')} or ${empty[empty.length - 1]}`}.
                </Typography>
              ) : null;
            })()}
            </Box>
          )}
        </Box>
      </Box>

      {selectedIssue && (
        <IssueDetailDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssueId(null)}
          onDeleted={(deletedId) => {
            setIssues((prev) => prev.filter((i) => i.id !== deletedId));
            setSelectedIssueId(null);
            if (onIssueDeleted) onIssueDeleted(deletedId);
          }}
          projects={projects}
          departments={departments}
          members={members}
          highlightSnippet={highlightSnippet}
          onHighlightShown={onHighlightShown}
        />
      )}

      <QuickIssueModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultType={modalType}
        defaultProjectId={projectFilter !== 'all' ? projectFilter : null}
        defaultDepartmentId={departmentFilter !== 'all' ? departmentFilter : defaultDepartmentId}
        projects={projects}
        departments={departments}
        members={members}
      />
    </Box>
  );
}

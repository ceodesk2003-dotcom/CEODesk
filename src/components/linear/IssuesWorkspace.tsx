'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Avatar,
  Select,
  Option,
  IconButton,
  Tooltip,
} from '@mui/joy';
import AddIcon from '@mui/icons-material/Add';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import { linearTokens } from '../../theme/linearTheme';
import {
  subscribeToWorkspaceIssues,
  updateIssue,
} from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import QuickIssueModal from './QuickIssueModal';
import IssueDetailDrawer from './IssueDetailDrawer';
import { getModKeyLabel } from '../../lib/keyboardShortcuts';
import { matchesHighlightSnippet } from '../../lib/highlightMatch';
import { pressable } from '@/lib/a11y';

const BOARD_STATUSES = [
  linearTokens.colors.status.backlog,
  linearTokens.colors.status.todo,
  linearTokens.colors.status.in_progress,
  linearTokens.colors.status.blocked,
  linearTokens.colors.status.done,
];

interface IssuesWorkspaceProps {
  searchQuery?: string;
  initialTypeFilter?: 'all' | 'feature' | 'bug' | 'todo';
  initialProjectId?: string | null;
  initialIssueId?: string | null;
  initialScope?: 'all' | 'mine';
  projects?: any[];
  departments?: any[];
  members?: any[];
  externalIssues?: any[];
  externalCreateTrigger?: { type: 'feature' | 'bug' | 'todo'; nonce: number } | null;
  onIssueDeleted?: (issueId: string) => void;
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
}

export default function IssuesWorkspace({
  searchQuery = '',
  initialTypeFilter = 'all',
  initialProjectId = null,
  initialIssueId = null,
  initialScope,
  projects = [],
  departments = [],
  members = [],
  externalIssues,
  externalCreateTrigger = null,
  onIssueDeleted,
  highlightSnippet = null,
  onHighlightShown,
}: IssuesWorkspaceProps) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();

  const [issues, setIssues] = useState<any[]>(externalIssues || []);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'mine'>(
    initialScope || capabilities?.defaultIssueScope || 'all'
  );

  useEffect(() => {
    if (initialScope) {
      setScopeFilter(initialScope);
    } else if (capabilities?.defaultIssueScope) {
      setScopeFilter(capabilities.defaultIssueScope);
    }
  }, [initialScope, capabilities?.defaultIssueScope]);
  const [typeFilter, setTypeFilter] = useState<string>(initialTypeFilter);
  const [projectFilter, setProjectFilter] = useState<string>(initialProjectId || 'all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const highlightedIssueRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!highlightSnippet || issues.length === 0) return;
    const t = setTimeout(() => {
      if (highlightedIssueRowRef.current) {
        highlightedIssueRowRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (!selectedIssueId) {
          onHighlightShown?.();
        }
      }
    }, 100);
    return () => clearTimeout(t);
  }, [highlightSnippet, issues, selectedIssueId, onHighlightShown]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'feature' | 'bug' | 'todo'>('feature');

  useEffect(() => {
    setTypeFilter(initialTypeFilter);
  }, [initialTypeFilter]);

  useEffect(() => {
    if (initialProjectId) setProjectFilter(initialProjectId);
  }, [initialProjectId]);

  useEffect(() => {
    if (initialIssueId) {
      setSelectedIssueId(initialIssueId);
      setScopeFilter('all');
    }
  }, [initialIssueId]);

  useEffect(() => {
    if (externalCreateTrigger) {
      setModalType(externalCreateTrigger.type);
      setModalOpen(true);
    }
  }, [externalCreateTrigger]);

  useEffect(() => {
    if (externalIssues !== undefined) {
      setIssues(externalIssues);
      return;
    }
    if (!currentWorkspace?.id) return;
    const unsub = subscribeToWorkspaceIssues(currentWorkspace.id, (data) => {
      setIssues(data || []);
    });
    return () => {
      if (unsub) unsub();
    };
  }, [currentWorkspace?.id, externalIssues]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => {
      map[m.uid] = m;
    });
    return map;
  }, [members]);

  const projectMap = useMemo(() => {
    const map: Record<string, any> = {};
    projects.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [projects]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const currentUid = currentUser?.uid || currentUser?.id;
    return issues.filter((item) => {
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.issue_key?.toLowerCase().includes(q);
      const matchesScope = scopeFilter === 'all' || (scopeFilter === 'mine' && item.assignee_id === currentUid);
      const matchesType = typeFilter === 'all' || item.issue_type === typeFilter;
      const matchesProject = projectFilter === 'all' || item.project_id === projectFilter;
      const matchesDept = departmentFilter === 'all' || item.department_id === departmentFilter;
      return matchesSearch && matchesScope && matchesType && matchesProject && matchesDept;
    });
  }, [issues, searchQuery, scopeFilter, typeFilter, projectFilter, departmentFilter, currentUser?.uid, currentUser?.id]);

  const selectedIssue = useMemo(
    () => issues.find((i) => i.id === selectedIssueId) || null,
    [issues, selectedIssueId]
  );

  const handleStatusChange = async (issueId: string, nextStatus: string) => {
    try {
      await updateIssue(issueId, { status: nextStatus });
    } catch (err) {
      toast.error(err, "Couldn't change the issue status.");
    }
  };

  return (
    <Box sx={{ flex: 1, display: 'flex', height: '100%', overflow: 'hidden', bgcolor: linearTokens.colors.canvas }}>
      {/* Main Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Toolbar */}
        <Box
          sx={{
            px: { xs: 1.5, md: 3 },
            py: 1.5,
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            flexShrink: 0,
          }}
        >
          {/* Left: Scope (Mine/All) + Type Pills & Filters */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {/* Scope Switcher */}
            <Box
              sx={{
                display: 'flex',
                bgcolor: linearTokens.colors.subtle,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
                p: 0.25,
                mr: 0.5,
              }}
            >
              <Box {...pressable({ pressed: scopeFilter === 'mine' })}
                onClick={() => setScopeFilter('mine')}
                sx={{
                  px: 1,
                  py: 0.25,
                  borderRadius: linearTokens.radii.xs,
                  cursor: 'pointer',
                  fontSize: linearTokens.typography.fontSize.micro,
                  fontWeight: scopeFilter === 'mine' ? 600 : 400,
                  bgcolor: scopeFilter === 'mine' ? linearTokens.colors.active : 'transparent',
                  color: scopeFilter === 'mine' ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                }}
              >
                My Tasks
              </Box>
              <Box {...pressable({ pressed: scopeFilter === 'all' })}
                onClick={() => setScopeFilter('all')}
                sx={{
                  px: 1,
                  py: 0.25,
                  borderRadius: linearTokens.radii.xs,
                  cursor: 'pointer',
                  fontSize: linearTokens.typography.fontSize.micro,
                  fontWeight: scopeFilter === 'all' ? 600 : 400,
                  bgcolor: scopeFilter === 'all' ? linearTokens.colors.active : 'transparent',
                  color: scopeFilter === 'all' ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                }}
              >
                All Issues
              </Box>
            </Box>

            {[
              { id: 'all', label: 'All' },
              { id: 'feature', label: 'Features' },
              { id: 'bug', label: 'Errors' },
              { id: 'todo', label: 'Todos' },
            ].map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <Box key={tab.id}
                  {...pressable({ pressed: active })}
                  onClick={() => setTypeFilter(tab.id)}
                  sx={{
                    px: 1.25,
                    py: 0.4,
                    borderRadius: linearTokens.radii.sm,
                    cursor: 'pointer',
                    fontSize: linearTokens.typography.fontSize.mini,
                    fontWeight: active ? 600 : 400,
                    bgcolor: active ? linearTokens.colors.active : 'transparent',
                    color: active ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                    '&:hover': {
                      bgcolor: active ? linearTokens.colors.active : linearTokens.colors.hover,
                      color: linearTokens.colors.textPrimary,
                    },
                  }}
                >
                  {tab.label}
                </Box>
              );
            })}

            <Select
              size="sm"
              value={departmentFilter}
              onChange={(_, val) => setDepartmentFilter(val || 'all')}
              sx={{
                minWidth: 120,
                bgcolor: linearTokens.colors.subtle,
                borderColor: linearTokens.colors.borderSubtle,
                color: linearTokens.colors.textSecondary,
                fontSize: linearTokens.typography.fontSize.mini,
              }}
            >
              <Option value="all">All Teams</Option>
              {departments.map((d) => (
                <Option key={d.id} value={d.id}>{d.name}</Option>
              ))}
            </Select>

            <Select
              size="sm"
              value={projectFilter}
              onChange={(_, val) => setProjectFilter(val || 'all')}
              sx={{
                minWidth: 130,
                bgcolor: linearTokens.colors.subtle,
                borderColor: linearTokens.colors.borderSubtle,
                color: linearTokens.colors.textSecondary,
                fontSize: linearTokens.typography.fontSize.mini,
              }}
            >
              <Option value="all">All Projects</Option>
              {projects.map((p) => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Box>

          {/* Right: View toggle + Quick Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                display: 'flex',
                bgcolor: linearTokens.colors.subtle,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
                p: 0.25,
              }}
            >
              <IconButton aria-label="List view" aria-pressed={viewMode === 'list'}
                size="sm"
                variant="plain"
                onClick={() => setViewMode('list')}
                sx={{
                  minHeight: 24,
                  minWidth: 26,
                  bgcolor: viewMode === 'list' ? linearTokens.colors.active : 'transparent',
                  color: viewMode === 'list' ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                }}
              >
                <ViewListIcon sx={{ fontSize: 15 }} />
              </IconButton>
              <IconButton aria-label="Board view" aria-pressed={viewMode === 'board'}
                size="sm"
                variant="plain"
                onClick={() => setViewMode('board')}
                sx={{
                  minHeight: 24,
                  minWidth: 26,
                  bgcolor: viewMode === 'board' ? linearTokens.colors.active : 'transparent',
                  color: viewMode === 'board' ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                }}
              >
                <ViewKanbanOutlinedIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Box>

            {capabilities?.canCreateIssue && (
              <>
                <Tooltip title={`Report Error (${getModKeyLabel()} + E)`} placement="bottom">
                  <Button
                    size="sm"
                    variant="plain"
                    startDecorator={<BugReportOutlinedIcon sx={{ fontSize: 15 }} />}
                    onClick={() => {
                      setModalType('bug');
                      setModalOpen(true);
                    }}
                    sx={{
                      bgcolor: linearTokens.colors.severity.critical.bg,
                      color: linearTokens.colors.severity.critical.color,
                      fontSize: linearTokens.typography.fontSize.mini,
                      fontWeight: 600,
                      '&:hover': { bgcolor: linearTokens.colors.hover },
                    }}
                  >
                    Report Error
                  </Button>
                </Tooltip>

                <Tooltip title={`New Task (${getModKeyLabel()} + K)`} placement="bottom">
                  <Button
                    size="sm"
                    startDecorator={<AddIcon sx={{ fontSize: 15 }} />}
                    onClick={() => {
                      setModalType(typeFilter === 'bug' ? 'bug' : typeFilter === 'todo' ? 'todo' : 'feature');
                      setModalOpen(true);
                    }}
                    sx={{
                      bgcolor: linearTokens.colors.buttonPrimaryBg,
                      color: linearTokens.colors.buttonPrimaryText,
                      fontSize: linearTokens.typography.fontSize.mini,
                      fontWeight: 600,
                      '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                    }}
                  >
                    New Issue
                  </Button>
                </Tooltip>
              </>
            )}
          </Box>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflowY: 'auto', p: viewMode === 'list' ? 0 : 2.5 }}>
          {filteredIssues.length === 0 ? (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                p: 4,
              }}
            >
              <Typography level="body-sm" sx={{ color: linearTokens.colors.textSecondary }}>
                No issues match this view.
              </Typography>
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                Press {getModKeyLabel()} + K to create a task, {getModKeyLabel()} + E to report an error, or Shift + Space to quick find.
              </Typography>
            </Box>
          ) : viewMode === 'list' ? (
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              {/* Column Headers */}
              <Box
                sx={{
                  px: 3,
                  py: 0.85,
                  borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
                  display: { xs: 'none', sm: 'flex' },
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <Typography level="body-xs" sx={{ width: 68, flexShrink: 0, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  ID
                </Typography>
                <Typography level="body-xs" sx={{ width: 82, flexShrink: 0, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Status
                </Typography>
                <Typography level="body-xs" sx={{ flex: 1, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Issue / Task
                </Typography>
                <Typography level="body-xs" sx={{ width: 120, flexShrink: 0, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Project
                </Typography>
                <Typography level="body-xs" sx={{ width: 64, flexShrink: 0, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Type
                </Typography>
                <Typography level="body-xs" sx={{ minWidth: 120, display: { xs: 'none', md: 'block' }, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Assigned By
                </Typography>
                <Typography level="body-xs" sx={{ minWidth: 120, textAlign: 'right', color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Assigned To
                </Typography>
              </Box>
              {filteredIssues.map((issue) => {
                const statusToken = linearTokens.colors.status[issue.status] || linearTokens.colors.status.todo;
                const typeToken = linearTokens.colors.issueType[issue.issue_type] || linearTokens.colors.issueType.feature;
                const owner = issue.assignee_id ? memberMap[issue.assignee_id] : null;
                const creatorId = issue.reporter_id || issue.created_by;
                const creator = creatorId ? memberMap[creatorId] : null;
                const project = issue.project_id ? projectMap[issue.project_id] : null;
                const isSelected = issue.id === selectedIssueId;

                const isRowHighlighted = Boolean(
                  highlightSnippet &&
                    (issue.id === selectedIssueId ||
                      matchesHighlightSnippet(
                        `${issue.issue_key || ''} ${issue.title || ''} ${issue.description || ''}`,
                        highlightSnippet
                      ))
                );

                return (
                  <Box key={issue.id}
                    {...pressable()}
                    ref={isRowHighlighted ? highlightedIssueRowRef : undefined}
                    onClick={() => setSelectedIssueId(issue.id)}
                    sx={{
                      px: { xs: 1.5, md: 3 },
                      minHeight: linearTokens.dimensions.rowHeight,
                      py: { xs: 1, md: 0.75 },
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: { xs: 'wrap', sm: 'nowrap' },
                      gap: 1.5,
                      bgcolor: isRowHighlighted
                        ? 'rgba(129, 140, 248, 0.09)'
                        : isSelected
                        ? linearTokens.colors.active
                        : 'transparent',
                      border: isRowHighlighted
                        ? '1px solid rgba(129, 140, 248, 0.30)'
                        : '1px solid transparent',
                      borderRadius: linearTokens.radii.xs,
                      transition: 'background-color 0.6s ease-out, border-color 0.6s ease-out',
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: isRowHighlighted
                          ? 'rgba(129, 140, 248, 0.12)'
                          : isSelected
                          ? linearTokens.colors.active
                          : linearTokens.colors.hover,
                      },
                    }}
                  >
                    <Typography
                      level="body-xs"
                      sx={{
                        fontFamily: linearTokens.typography.monoFont,
                        color: linearTokens.colors.textMuted,
                        width: 68,
                        flexShrink: 0,
                      }}
                    >
                      {issue.issue_key}
                    </Typography>

                    <Box sx={{ width: 82, flexShrink: 0 }}>
                      <Chip
                        size="sm"
                        sx={{
                          bgcolor: statusToken.bg,
                          color: statusToken.color,
                          fontSize: linearTokens.typography.fontSize.micro,
                          borderRadius: linearTokens.radii.r4,
                        }}
                      >
                        {statusToken.label}
                      </Chip>
                    </Box>

                    <Typography
                      level="body-sm"
                      sx={{
                        flex: 1,
                        color: linearTokens.colors.textPrimary,
                        fontWeight: 500,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {issue.title}
                    </Typography>

                    <Typography
                      level="body-xs"
                      sx={{
                        width: 120,
                        flexShrink: 0,
                        color: project ? linearTokens.colors.textTertiary : linearTokens.colors.textMuted,
                        display: { xs: 'none', sm: 'block' },
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {project ? project.name : '—'}
                    </Typography>

                    <Box sx={{ width: 64, flexShrink: 0 }}>
                      <Chip
                        size="sm"
                        sx={{
                          bgcolor: typeToken.bg,
                          color: typeToken.color,
                          fontSize: linearTokens.typography.fontSize.micro,
                          borderRadius: linearTokens.radii.r4,
                        }}
                      >
                        {typeToken.label}
                      </Chip>
                    </Box>

                    <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.75, minWidth: 120 }}>
                      {creator ? (
                        <Tooltip
                          title={creator.jobTitle || creator.job_title || creator.UsersTitle || ''}
                          placement="top"
                          disableHoverListener={!(creator.jobTitle || creator.job_title || creator.UsersTitle)}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <Avatar
                              size="sm"
                              src={creator.avatarUrl || creator.avatar_url || undefined}
                              slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                              sx={{
                                width: 20,
                                height: 20,
                                fontSize: '10px',
                                bgcolor: linearTokens.colors.buttonInvertBg,
                                color: linearTokens.colors.textPrimary,
                              }}
                            >
                              {(creator.name || creator.email || 'U').substring(0, 2).toUpperCase()}
                            </Avatar>
                            <Typography
                              level="body-xs"
                              sx={{
                                color: linearTokens.colors.textTertiary,
                                maxWidth: 85,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {creator.name || creator.email}
                            </Typography>
                          </Box>
                        </Tooltip>
                      ) : (
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                          —
                        </Typography>
                      )}
                    </Box>

                    {owner ? (
                      <Tooltip
                        title={owner.jobTitle || owner.job_title || owner.UsersTitle || ''}
                        placement="top"
                        disableHoverListener={!(owner.jobTitle || owner.job_title || owner.UsersTitle)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 120, justifyContent: 'flex-end' }}>
                          <Avatar
                            size="sm"
                            src={owner.avatarUrl || owner.avatar_url || undefined}
                            slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                            sx={{
                              width: 20,
                              height: 20,
                              fontSize: '10px',
                              bgcolor: linearTokens.colors.buttonInvertBg,
                              color: linearTokens.colors.textPrimary,
                            }}
                          >
                            {(owner.name || owner.email || 'U').substring(0, 2).toUpperCase()}
                          </Avatar>
                          <Typography
                            level="body-xs"
                            sx={{
                              color: linearTokens.colors.textSecondary,
                              maxWidth: 80,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {owner.name || owner.email}
                          </Typography>
                        </Box>
                      </Tooltip>
                    ) : (
                      <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, minWidth: 110, textAlign: 'right' }}>
                        Unassigned
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Box>
          ) : (
            /* Board View */
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', height: '100%', pb: 1 }}>
              {BOARD_STATUSES.map((col) => {
                const colIssues = filteredIssues.filter((i) => i.status === col.id);
                return (
                  <Box
                    key={col.id}
                    sx={{
                      width: 272,
                      flexShrink: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: linearTokens.radii.full, bgcolor: col.color }} />
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                          {col.label}
                        </Typography>
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                          {colIssues.length}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {colIssues.map((issue) => {
                        const typeToken = linearTokens.colors.issueType[issue.issue_type] || linearTokens.colors.issueType.feature;
                        const owner = issue.assignee_id ? memberMap[issue.assignee_id] : null;
                        return (
                          <Box key={issue.id}
                            {...pressable()}
                            onClick={() => setSelectedIssueId(issue.id)}
                            sx={{
                              p: 1.5,
                              bgcolor: issue.id === selectedIssueId ? linearTokens.colors.active : linearTokens.colors.cardSurface,
                              borderRadius: linearTokens.radii.md,
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 1,
                              '&:hover': { bgcolor: linearTokens.colors.hover },
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <Typography
                                level="body-xs"
                                sx={{ fontFamily: linearTokens.typography.monoFont, color: linearTokens.colors.textMuted }}
                              >
                                {issue.issue_key}
                              </Typography>
                              <Chip
                                size="sm"
                                sx={{
                                  bgcolor: typeToken.bg,
                                  color: typeToken.color,
                                  fontSize: linearTokens.typography.fontSize.micro,
                                  borderRadius: linearTokens.radii.r4,
                                }}
                              >
                                {typeToken.label}
                              </Chip>
                            </Box>
                            <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                              {issue.title}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 0.5 }}>
                              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                                {owner ? (owner.name || owner.email) : 'Unassigned'}
                              </Typography>
                              {capabilities?.canEditIssue ? (
                                <Select
                                  size="sm"
                                  value={issue.status}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(_, val) => {
                                    if (val) handleStatusChange(issue.id, val);
                                  }}
                                  sx={{
                                    minHeight: 22,
                                    fontSize: linearTokens.typography.fontSize.micro,
                                    bgcolor: linearTokens.colors.canvas,
                                    borderColor: linearTokens.colors.borderSubtle,
                                    color: linearTokens.colors.textSecondary,
                                  }}
                                >
                                  {BOARD_STATUSES.map((s) => (
                                    <Option key={s.id} value={s.id}>{s.label}</Option>
                                  ))}
                                </Select>
                              ) : (
                                <Chip
                                  size="sm"
                                  sx={{
                                    bgcolor: col.bg,
                                    color: col.color,
                                    fontSize: linearTokens.typography.fontSize.micro,
                                    borderRadius: linearTokens.radii.r4,
                                  }}
                                >
                                  {col.label}
                                </Chip>
                              )}
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Box>

      {/* Detail Drawer */}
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

      {/* Quick Create Modal */}
      <QuickIssueModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultType={modalType}
        defaultProjectId={projectFilter !== 'all' ? projectFilter : null}
        defaultDepartmentId={departmentFilter !== 'all' ? departmentFilter : null}
        projects={projects}
        departments={departments}
        members={members}
      />
    </Box>
  );
}

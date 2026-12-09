'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  Input,
  Modal,
  ModalDialog,
  Option,
  Select,
  Textarea,
  Tooltip,
  Typography,
} from '@mui/joy';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { linearTokens } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  createNotification,
  deleteEodReport,
  submitEodReport,
  subscribeToWorkspaceEodReports,
} from '../../lib/supabaseService';
import { ListRowsSkeleton } from './ShimmerSkeleton';
import { matchesHighlightSnippet } from '../../lib/highlightMatch';

const MOOD_META = {
  on_track: {
    id: 'on_track',
    label: 'On Track',
    color: linearTokens.colors.status.done.color,
    bg: linearTokens.colors.status.done.bg,
  },
  at_risk: {
    id: 'at_risk',
    label: 'At Risk',
    color: linearTokens.colors.status.todo.color,
    bg: linearTokens.colors.status.todo.bg,
  },
  blocked: {
    id: 'blocked',
    label: 'Blocked',
    color: linearTokens.colors.status.blocked.color,
    bg: linearTokens.colors.status.blocked.bg,
  },
} as const;

export default function EodReportsView({
  departments = [],
  members = [],
  highlightSnippet = null,
  onHighlightShown,
}: {
  departments?: any[];
  members?: any[];
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
}) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [doneSummary, setDoneSummary] = useState('');
  const [nextSummary, setNextSummary] = useState('');
  const [blockers, setBlockers] = useState('');
  const [mood, setMood] = useState<'on_track' | 'at_risk' | 'blocked'>('on_track');
  const [editingReport, setEditingReport] = useState<any | null>(null);
  const [reportToDelete, setReportToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dateScope, setDateScope] = useState<'today' | 'all'>('today');
  const [teamFilter, setTeamFilter] = useState<string>('all');
  const highlightedEodRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!highlightSnippet || reports.length === 0) return;
    const hasMatchInToday = reports.some(
      (r) =>
        r.report_date === todayStr &&
        matchesHighlightSnippet(
          [r.done_summary, r.next_summary, r.blockers].filter(Boolean).join(' '),
          highlightSnippet
        )
    );
    if (!hasMatchInToday) {
      setDateScope('all');
    }
    const t = setTimeout(() => {
      if (highlightedEodRef.current) {
        highlightedEodRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        onHighlightShown?.();
      }
    }, 80);
    return () => clearTimeout(t);
  }, [highlightSnippet, reports, todayStr, dateScope, onHighlightShown]);

  const uid = currentUser?.uid || currentUser?.id;
  const isManagerView = Boolean(capabilities?.canManageWorkspace);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    setLoading(true);
    const unsub = subscribeToWorkspaceEodReports(currentWorkspace.id, (data) => {
      setReports(data || []);
      setLoading(false);
    });
    return () => {
      if (unsub) unsub();
    };
  }, [currentWorkspace?.id]);

  // Pre-fill today's EOD if already submitted
  const myTodayReport = useMemo(
    () => reports.find((r) => r.user_id === uid && r.report_date === todayStr),
    [reports, uid, todayStr]
  );

  useEffect(() => {
    if (myTodayReport && !doneSummary) {
      setDoneSummary(myTodayReport.done_summary || '');
      setNextSummary(myTodayReport.next_summary || '');
      setBlockers(myTodayReport.blockers || '');
      if (myTodayReport.mood && MOOD_META[myTodayReport.mood as keyof typeof MOOD_META]) {
        setMood(myTodayReport.mood);
      }
    }
  }, [myTodayReport]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => {
      map[m.uid] = m;
    });
    return map;
  }, [members]);

  const deptMap = useMemo(() => {
    const map: Record<string, any> = {};
    departments.forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }, [departments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace?.id || !uid || !doneSummary.trim() || submitting) return;
    setSubmitting(true);
    setSavedNotice(false);
    try {
      const me = memberMap[uid];
      const targetDate = editingReport?.report_date || todayStr;
      const saved = await submitEodReport({
        workspaceId: currentWorkspace.id,
        userId: uid,
        departmentId: me?.departmentId || me?.departmentIds?.[0] || null,
        reportDate: targetDate,
        doneSummary,
        nextSummary,
        blockers,
        mood,
      });
      if (saved) {
        setReports((prev) => {
          const filtered = prev.filter(
            (r) => r.id !== saved.id && !(r.user_id === saved.user_id && r.report_date === saved.report_date)
          );
          return [saved, ...filtered];
        });
      }
      if (mood === 'blocked' || mood === 'at_risk') {
        const actorName = currentUser?.name || currentUser?.email || 'Team member';
        const statusLabel = mood === 'blocked' ? 'Blocked' : 'At Risk';
        const managers = members.filter((m) => m.role === 'ceo' || m.role === 'admin');
        for (const mgr of managers) {
          createNotification({
            workspaceId: currentWorkspace.id,
            userId: mgr.uid,
            actorId: uid,
            type: 'eod_alert',
            title: `${actorName} submitted an ${statusLabel} EOD`,
            body: blockers.trim() || doneSummary.trim(),
            targetView: 'eod',
            targetId: saved?.id || null,
          }).catch(console.error);
        }
      }
      setEditingReport(null);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      toast.error(err, "Couldn't submit your report. Your text is still here.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (report: any) => {
    setEditingReport(report);
    setDoneSummary(report.done_summary || '');
    setNextSummary(report.next_summary || '');
    setBlockers(report.blockers || '');
    setMood((report.mood as 'on_track' | 'at_risk' | 'blocked') || 'on_track');
  };

  const handleCancelEdit = () => {
    setEditingReport(null);
    if (myTodayReport) {
      setDoneSummary(myTodayReport.done_summary || '');
      setNextSummary(myTodayReport.next_summary || '');
      setBlockers(myTodayReport.blockers || '');
      setMood((myTodayReport.mood as 'on_track' | 'at_risk' | 'blocked') || 'on_track');
    } else {
      setDoneSummary('');
      setNextSummary('');
      setBlockers('');
      setMood('on_track');
    }
  };

  const confirmDeleteReport = async () => {
    if (!reportToDelete?.id || deleting) return;
    setDeleting(true);
    try {
      const deletedId = reportToDelete.id;
      await deleteEodReport(deletedId);
      setReports((prev) => prev.filter((r) => r.id !== deletedId));
      if (editingReport?.id === deletedId || myTodayReport?.id === deletedId) {
        setEditingReport(null);
        setDoneSummary('');
        setNextSummary('');
        setBlockers('');
        setMood('on_track');
      }
      setReportToDelete(null);
      toast.success('Report deleted.');
    } catch (err) {
      toast.error(err, "Couldn't delete the report.");
    } finally {
      setDeleting(false);
    }
  };

  const visibleDeptIds = useMemo(
    () => new Set(departments.map((d) => d.id)),
    [departments]
  );
  const isAdminScoped = capabilities?.role === 'admin';

  const visibleReports = useMemo(() => {
    return reports.filter((r) => {
      if (isAdminScoped && r.user_id !== uid) {
        // Admin only sees EOD reports for teams they belong to
        if (!r.department_id || !visibleDeptIds.has(r.department_id)) {
          return false;
        }
      }
      if (dateScope === 'today' && r.report_date !== todayStr) return false;
      if (teamFilter !== 'all' && r.department_id !== teamFilter) return false;
      return true;
    });
  }, [reports, dateScope, todayStr, teamFilter, isAdminScoped, uid, visibleDeptIds]);

  return (
    <Box
      sx={{
        flex: 1,
        overflowY: 'auto',
        p: { xs: 2, md: 3 },
        bgcolor: linearTokens.colors.canvas,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      {/* Minimal EOD Composer */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          maxWidth: 760,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
          <Box>
            <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
              End-of-Day Update
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
              Share what you shipped today, what's next, and any blockers.
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {(['on_track', 'at_risk', 'blocked'] as const).map((m) => {
              const token = MOOD_META[m];
              const active = mood === m;
              return (
                <Button
                  key={m}
                  size="sm"
                  variant="plain"
                  onClick={() => setMood(m)}
                  sx={{
                    minHeight: 26,
                    px: 1.25,
                    fontSize: linearTokens.typography.fontSize.micro,
                    color: active ? token.color : linearTokens.colors.textTertiary,
                    bgcolor: active ? token.bg : 'transparent',
                    fontWeight: active ? 600 : 400,
                    '&:hover': { bgcolor: active ? token.bg : linearTokens.colors.hover },
                  }}
                >
                  {token.label}
                </Button>
              );
            })}
          </Box>
        </Box>

        <Textarea
          minRows={2}
          maxRows={5}
          placeholder="Done today... (e.g. Fixed auth redirect bug, shipped #ERR-101)"
          value={doneSummary}
          onChange={(e) => setDoneSummary(e.target.value)}
          required
          sx={{
            bgcolor: linearTokens.colors.subtle,
            borderColor: linearTokens.colors.borderSubtle,
            color: linearTokens.colors.textPrimary,
            fontSize: linearTokens.typography.fontSize.small,
          }}
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
          <Input
            size="sm"
            placeholder="Next tomorrow (optional)"
            value={nextSummary}
            onChange={(e) => setNextSummary(e.target.value)}
            sx={{
              bgcolor: linearTokens.colors.subtle,
              borderColor: linearTokens.colors.borderSubtle,
              color: linearTokens.colors.textSecondary,
              fontSize: linearTokens.typography.fontSize.small,
            }}
          />
          <Input
            size="sm"
            placeholder="Blockers (optional)"
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            sx={{
              bgcolor: linearTokens.colors.subtle,
              borderColor: linearTokens.colors.borderSubtle,
              color: linearTokens.colors.textSecondary,
              fontSize: linearTokens.typography.fontSize.small,
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.status.done.color }}>
            {savedNotice ? 'EOD saved and visible to managers.' : editingReport ? `Editing EOD for ${editingReport.report_date}` : ''}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {editingReport && (
              <Button
                size="sm"
                variant="plain"
                onClick={handleCancelEdit}
                sx={{
                  bgcolor: 'transparent',
                  color: linearTokens.colors.textPrimary,
                  '&:hover': { bgcolor: linearTokens.colors.hover },
                }}
              >
                Cancel
              </Button>
            )}
            <Button
              size="sm"
              type="submit"
              disabled={!doneSummary.trim() || submitting}
              sx={{
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                '&.Mui-disabled': {
                  bgcolor: linearTokens.colors.buttonSecondaryBg,
                  color: linearTokens.colors.textMuted,
                },
              }}
            >
              {submitting ? 'Saving...' : editingReport ? 'Update EOD' : myTodayReport ? "Update Today's EOD" : 'Submit EOD'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Team EOD Feed */}
      <Box sx={{ maxWidth: 760, width: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
          <Typography level="title-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
            {isManagerView ? 'Team EOD Reports' : 'Recent EOD Reports'} ({visibleReports.length})
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {(['today', 'all'] as const).map((scope) => (
                <Button
                  key={scope}
                  size="sm"
                  variant="plain"
                  onClick={() => setDateScope(scope)}
                  sx={{
                    minHeight: 24,
                    px: 1.25,
                    fontSize: linearTokens.typography.fontSize.micro,
                    color: dateScope === scope ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                    bgcolor: dateScope === scope ? linearTokens.colors.active : 'transparent',
                    '&:hover': { bgcolor: linearTokens.colors.hover },
                  }}
                >
                  {scope === 'today' ? 'Today' : 'All Recent'}
                </Button>
              ))}
            </Box>

            {departments.length > 0 && (
              <Select
                size="sm"
                value={teamFilter}
                onChange={(_, val) => setTeamFilter((val as string) || 'all')}
                sx={{
                  minWidth: 120,
                  bgcolor: linearTokens.colors.subtle,
                  borderColor: linearTokens.colors.borderSubtle,
                  color: linearTokens.colors.textSecondary,
                  fontSize: linearTokens.typography.fontSize.micro,
                }}
              >
                <Option value="all">All Teams</Option>
                {departments.map((d) => (
                  <Option key={d.id} value={d.id}>
                    {d.name}
                  </Option>
                ))}
              </Select>
            )}
          </Box>
        </Box>

        {loading ? (
          <ListRowsSkeleton rows={3} />
        ) : visibleReports.length === 0 ? (
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 2 }}>
            {dateScope === 'today' ? 'No EOD reports submitted today yet.' : 'No EOD reports yet.'}
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {visibleReports.map((r) => {
              const author = memberMap[r.user_id];
              const dept = r.department_id ? deptMap[r.department_id] : null;
              const moodToken = MOOD_META[r.mood as keyof typeof MOOD_META] || MOOD_META.on_track;
              const pos = author?.jobTitle || author?.job_title || author?.UsersTitle;
              const isOwn = r.user_id === uid;
              const isEdited =
                r.updated_at &&
                r.created_at &&
                new Date(r.updated_at).getTime() - new Date(r.created_at).getTime() > 2000;

              const isHighlighted = matchesHighlightSnippet(
                [r.done_summary, r.next_summary, r.blockers].filter(Boolean).join(' '),
                highlightSnippet
              );
              return (
                <Box
                  key={r.id}
                  ref={isHighlighted ? highlightedEodRef : undefined}
                  sx={{
                    px: 1,
                    py: 1.5,
                    borderRadius: linearTokens.radii.sm,
                    bgcolor: isHighlighted ? 'rgba(129, 140, 248, 0.09)' : linearTokens.colors.cardSurface,
                    border: isHighlighted
                      ? '1px solid rgba(129, 140, 248, 0.30)'
                      : '1px solid transparent',
                    boxShadow: isHighlighted
                      ? '0 0 12px rgba(129, 140, 248, 0.08)'
                      : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    transition: 'background-color 0.6s ease-out, border-color 0.6s ease-out, box-shadow 0.6s ease-out',
                    '&:hover': { bgcolor: isHighlighted ? 'rgba(129, 140, 248, 0.12)' : linearTokens.colors.hover },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar
                        size="sm"
                        src={author?.avatarUrl || author?.avatar_url || undefined}
                        slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                        sx={{
                          width: 24,
                          height: 24,
                          fontSize: '10px',
                          bgcolor: linearTokens.colors.buttonInvertBg,
                          color: linearTokens.colors.textPrimary,
                        }}
                      >
                        {(author?.name || author?.email || 'U').trim().charAt(0).toUpperCase()}
                      </Avatar>
                      <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                        {author?.name || author?.email || 'Member'}
                      </Typography>
                      {pos && (
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                          · {pos}
                        </Typography>
                      )}
                      {dept && (
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                          · {dept.name}
                        </Typography>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        size="sm"
                        sx={{
                          bgcolor: moodToken.bg,
                          color: moodToken.color,
                          fontSize: linearTokens.typography.fontSize.micro,
                          borderRadius: linearTokens.radii.r4,
                        }}
                      >
                        {moodToken.label}
                      </Chip>
                      <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                        {r.report_date}
                        {isEdited && (
                          <Box component="span" sx={{ ml: 0.6, color: linearTokens.colors.textTertiary }}>
                            (edited)
                          </Box>
                        )}
                      </Typography>
                      {isOwn && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                          <Tooltip title="Edit EOD" placement="top">
                            <IconButton
                              size="sm"
                              variant="plain"
                              onClick={() => handleStartEdit(r)}
                              sx={{
                                minWidth: 22,
                                minHeight: 22,
                                p: 0,
                                color: linearTokens.colors.textMuted,
                                '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover },
                              }}
                            >
                              <EditOutlinedIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete EOD" placement="top">
                            <IconButton
                              size="sm"
                              variant="plain"
                              onClick={() => setReportToDelete(r)}
                              sx={{
                                minWidth: 22,
                                minHeight: 22,
                                p: 0,
                                color: linearTokens.colors.textMuted,
                                '&:hover': { color: linearTokens.colors.severity.critical.color, bgcolor: linearTokens.colors.hover },
                              }}
                            >
                              <DeleteOutlineIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      )}
                    </Box>
                  </Box>

                  <Typography level="body-sm" sx={{ color: linearTokens.colors.textSecondary, whiteSpace: 'pre-wrap' }}>
                    {r.done_summary}
                  </Typography>

                  {(r.next_summary || r.blockers) && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.35 }}>
                      {r.next_summary && (
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                          <Box component="span" sx={{ color: linearTokens.colors.textMuted, fontWeight: 600 }}>Next: </Box>
                          {r.next_summary}
                        </Typography>
                      )}
                      {r.blockers && (
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.severity.critical.color }}>
                          <Box component="span" sx={{ fontWeight: 600 }}>Blocker: </Box>
                          {r.blockers}
                        </Typography>
                      )}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* Delete EOD Confirmation Modal */}
      <Modal open={Boolean(reportToDelete)} onClose={() => !deleting && setReportToDelete(null)}>
        <ModalDialog
          sx={{
            width: 380,
            maxWidth: '92vw',
            p: 2.5,
            bgcolor: linearTokens.colors.surface,
            border: `1px solid ${linearTokens.colors.borderMedium}`,
            boxShadow: linearTokens.shadows.commandMenu,
          }}
        >
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.75 }}>
            Delete EOD Report
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2.5, lineHeight: 1.5 }}>
            Are you sure you want to delete your EOD report for <Box component="span" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>{reportToDelete?.report_date}</Box>?
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              size="sm"
              variant="plain"
              disabled={deleting}
              onClick={() => setReportToDelete(null)}
              sx={{
                bgcolor: 'transparent',
                color: linearTokens.colors.textPrimary,
                '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={deleting}
              onClick={confirmDeleteReport}
              sx={{
                bgcolor: linearTokens.colors.severity.critical.bg,
                color: linearTokens.colors.severity.critical.color,
                border: `1px solid ${linearTokens.colors.severity.critical.color}`,
                fontWeight: 600,
                '&:hover': {
                  bgcolor: linearTokens.colors.severity.critical.color,
                  color: linearTokens.colors.buttonPrimaryText,
                },
              }}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
  );
}

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Typography,
} from '@mui/joy';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { linearTokens } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../../lib/supabaseService';
import { ListRowsSkeleton } from './ShimmerSkeleton';
import { pressable } from '@/lib/a11y';

const TYPE_META: Record<string, { label: string; color: string; bg: string }> = {
  issue_assigned: {
    label: 'Assigned',
    color: linearTokens.colors.status.in_progress.color,
    bg: linearTokens.colors.status.in_progress.bg,
  },
  mention: {
    label: 'Mention',
    color: linearTokens.colors.status.todo.color,
    bg: linearTokens.colors.status.todo.bg,
  },
  issue_comment: {
    label: 'Reply',
    color: linearTokens.colors.textSecondary,
    bg: linearTokens.colors.active,
  },
  issue_status: {
    label: 'Status',
    color: linearTokens.colors.status.done.color,
    bg: linearTokens.colors.status.done.bg,
  },
  team_added: {
    label: 'Team',
    color: linearTokens.colors.textSecondary,
    bg: linearTokens.colors.active,
  },
  project_added: {
    label: 'Project',
    color: linearTokens.colors.textSecondary,
    bg: linearTokens.colors.active,
  },
  eod_alert: {
    label: 'EOD Alert',
    color: linearTokens.colors.severity.critical.color,
    bg: linearTokens.colors.severity.critical.bg,
  },
};

export default function NotificationsView({
  notifications = [],
  loading = false,
  members = [],
  onMarkReadLocal,
  onMarkAllReadLocal,
  onNavigateTarget,
}: {
  notifications?: any[];
  loading?: boolean;
  members?: any[];
  onMarkReadLocal?: (id: string) => void;
  onMarkAllReadLocal?: () => void;
  onNavigateTarget: (notification: any) => void;
}) {
  const { currentWorkspace, currentUser } = useAuth();
  const toast = useToast();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [markingAll, setMarkingAll] = useState(false);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => {
      map[m.uid] = m;
    });
    return map;
  }, [members]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  // Auto-mark unread notifications as read shortly after opening Notifications
  useEffect(() => {
    const uid = currentUser?.uid || currentUser?.id;
    if (loading || !currentWorkspace?.id || !uid || unreadCount === 0) return;
    const timer = setTimeout(() => {
      if (onMarkAllReadLocal) onMarkAllReadLocal();
      markAllNotificationsRead(currentWorkspace.id, uid).catch(console.error);
    }, 800);
    return () => clearTimeout(timer);
  }, [loading, currentWorkspace?.id, currentUser?.uid, currentUser?.id, unreadCount, onMarkAllReadLocal]);

  const visible = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.is_read);
    return notifications;
  }, [notifications, filter]);

  const handleMarkAll = async () => {
    const uid = currentUser?.uid || currentUser?.id;
    if (!currentWorkspace?.id || !uid || unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      if (onMarkAllReadLocal) onMarkAllReadLocal();
      await markAllNotificationsRead(currentWorkspace.id, uid);
    } catch (err) {
      toast.error(err, "Couldn't mark notifications as read. They'll show as unread when you reload.");
    } finally {
      setMarkingAll(false);
    }
  };

  const handleOpenNotification = async (n: any) => {
    if (!n.is_read) {
      if (onMarkReadLocal) onMarkReadLocal(n.id);
      markNotificationRead(n.id).catch(console.error);
    }
    onNavigateTarget(n);
  };

  const formatTime = (iso: string) => {
    try {
      const d = new Date(iso);
      const diffMins = Math.floor((Date.now() - d.getTime()) / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHrs = Math.floor(diffMins / 60);
      if (diffHrs < 24) return `${diffHrs}h ago`;
      return d.toLocaleDateString();
    } catch {
      return '';
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        overflowY: 'auto',
        p: { xs: 2, md: 3 },
        bgcolor: linearTokens.colors.canvas,
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
      }}
    >
      {/* Header Toolbar */}
      <Box
        sx={{
          maxWidth: 780,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          {(['all', 'unread'] as const).map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant="plain"
              onClick={() => setFilter(tab)}
              sx={{
                minHeight: 26,
                px: 1.25,
                fontSize: linearTokens.typography.fontSize.mini,
                color: filter === tab ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                bgcolor: filter === tab ? linearTokens.colors.active : 'transparent',
                fontWeight: filter === tab ? 600 : 400,
                '&:hover': { bgcolor: linearTokens.colors.hover },
              }}
            >
              {tab === 'all' ? `All (${notifications.length})` : `Unread (${unreadCount})`}
            </Button>
          ))}
        </Box>

        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="plain"
            startDecorator={<DoneAllIcon sx={{ fontSize: 15 }} />}
            disabled={markingAll}
            onClick={handleMarkAll}
            sx={{
              minHeight: 26,
              px: 1.25,
              fontSize: linearTokens.typography.fontSize.mini,
              color: linearTokens.colors.textSecondary,
              bgcolor: linearTokens.colors.buttonSecondaryBg,
              '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover, color: linearTokens.colors.textPrimary },
            }}
          >
            Mark all as read
          </Button>
        )}
      </Box>

      {/* Notification List */}
      <Box sx={{ maxWidth: 780, width: '100%' }}>
        {loading ? (
          <ListRowsSkeleton rows={4} />
        ) : visible.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <NotificationsNoneOutlinedIcon sx={{ fontSize: 28, color: linearTokens.colors.textMuted }} />
            <Typography level="body-sm" sx={{ color: linearTokens.colors.textSecondary }}>
              {filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
              You will be notified when tasks are assigned to you, you are @mentioned, or updates happen.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {visible.map((n) => {
              const actor = n.actor_id ? memberMap[n.actor_id] : null;
              const typeToken = TYPE_META[n.type] || TYPE_META.issue_assigned;
              const actorInitial = (actor?.name || actor?.email || n.title || 'N').trim().charAt(0).toUpperCase();

              return (
                <Box key={n.id}
                  {...pressable()}
                  onClick={() => handleOpenNotification(n)}
                  sx={{
                    px: 1.25,
                    py: 1.35,
                    borderRadius: linearTokens.radii.sm,
                    bgcolor: linearTokens.colors.cardSurface,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    cursor: 'pointer',
                    opacity: n.is_read ? 0.68 : 1,
                    transition: 'background-color 0.15s ease, opacity 0.15s ease',
                    '&:hover': { bgcolor: linearTokens.colors.hover, opacity: 1 },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        mt: 1,
                        flexShrink: 0,
                        bgcolor: n.is_read ? 'transparent' : typeToken.color,
                      }}
                    />
                    <Avatar
                      size="sm"
                      src={actor?.avatarUrl || actor?.avatar_url || undefined}
                      slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                      sx={{
                        width: 26,
                        height: 26,
                        fontSize: '10px',
                        bgcolor: linearTokens.colors.buttonInvertBg,
                        color: linearTokens.colors.textPrimary,
                        flexShrink: 0,
                      }}
                    >
                      {actorInitial}
                    </Avatar>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: n.is_read ? 400 : 600 }}>
                          {n.title}
                        </Typography>
                        <Chip
                          size="sm"
                          sx={{
                            bgcolor: typeToken.bg,
                            color: typeToken.color,
                            fontSize: '10px',
                            borderRadius: linearTokens.radii.r4,
                          }}
                        >
                          {typeToken.label}
                        </Chip>
                      </Box>
                      {n.body && (
                        <Typography
                          level="body-xs"
                          sx={{
                            color: linearTokens.colors.textTertiary,
                            mt: 0.35,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {n.body}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, flexShrink: 0, pt: 0.25 }}>
                    {formatTime(n.created_at)}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
}

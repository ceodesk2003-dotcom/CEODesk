'use client';

import { PersonAvatar } from '../ui/People';
import React, { useEffect, useMemo, useRef } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { markAllNotificationsRead, markNotificationRead } from '../../lib/supabaseService';
import Row from '../ui/Row';
import Section from '../ui/Section';
import EmptyState from '../ui/EmptyState';

export default function NotificationsView({
  notifications = [],
  loading = false,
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
  const uid = currentUser?.uid || currentUser?.id;

  // What was unread when you arrived stays under "New" for this visit, even
  // after it is marked read a moment later.
  const newIds = useRef<Set<string> | null>(null);
  if (newIds.current === null && !loading) {
    newIds.current = new Set(notifications.filter((n) => !n.is_read).map((n) => n.id));
  }
  // Anything that arrives while you're here is new too.
  notifications.forEach((n) => {
    if (!n.is_read && newIds.current) newIds.current.add(n.id);
  });

  const unreadCount = useMemo(() => notifications.filter((n) => !n.is_read).length, [notifications]);

  // Seeing them is reading them.
  useEffect(() => {
    if (loading || !currentWorkspace?.id || !uid || unreadCount === 0) return;
    const timer = setTimeout(() => {
      onMarkAllReadLocal?.();
      markAllNotificationsRead(currentWorkspace.id, uid).catch(console.error);
    }, 800);
    return () => clearTimeout(timer);
  }, [loading, currentWorkspace?.id, uid, unreadCount, onMarkAllReadLocal]);

  const fresh = notifications.filter((n) => newIds.current?.has(n.id));
  const earlier = notifications.filter((n) => !newIds.current?.has(n.id));

  const open = (n: any) => {
    if (!n.is_read) {
      onMarkReadLocal?.(n.id);
      markNotificationRead(n.id).catch(console.error);
    }
    onNavigateTarget(n);
  };

  const when = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const mins = Math.floor((Date.now() - d.getTime()) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} h ago`;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const list = (items: any[], isNew: boolean) =>
    items.map((n) => (
      <Row
        key={n.id}
        hang={false}
        mark={n.type === 'eod_alert' ? 'risk' : isNew ? 'plan' : 'none'}
        title={
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: isNew ? t.colors.textPrimary : t.colors.textSecondary }}>
            {n.actor_id && <PersonAvatar uid={n.actor_id} size={20} />}
            <span>{n.title}</span>
          </Box>
        }
        meta={[n.body ? String(n.body).split('\n')[0].slice(0, 160) : null]}
        side={when(n.created_at)}
        onClick={() => open(n)}
      />
    ));

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 }, pb: 12 }}>
      <Box sx={{ maxWidth: 760 }}>
        <Typography
          component="h1"
          sx={{ fontSize: t.typography.fontSize.title2, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
        >
          Notifications
        </Typography>

        {loading && notifications.length === 0 ? (
          <Typography sx={{ mt: 4, fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>Loading…</Typography>
        ) : notifications.length === 0 ? (
          <EmptyState sx={{ mt: 3 }}>
            Nothing yet. You’ll hear here when someone assigns you a task, mentions you or replies.
          </EmptyState>
        ) : (
          <>
            {fresh.length > 0 && (
              <Section id="notif-new" label="New" sx={{ mt: { xs: 5, md: 6 } }}>
                {list(fresh, true)}
              </Section>
            )}
            {fresh.length === 0 && (
              <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
                You’re all caught up.
              </Typography>
            )}
            {earlier.length > 0 && (
              <Section id="notif-earlier" label="Earlier" sx={{ mt: { xs: 5, md: fresh.length > 0 ? 10 : 6 } }}>
                {list(earlier, false)}
              </Section>
            )}
          </>
        )}
      </Box>
    </Box>
  );
}

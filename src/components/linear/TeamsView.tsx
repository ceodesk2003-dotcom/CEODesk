'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { getEodReportsBetween } from '../../lib/supabaseService';
import { localDate } from '../../lib/dates';
import { AvatarStack } from '../ui/People';
import { RowListSkeleton } from './ShimmerSkeleton';
import EmptyState from '../ui/EmptyState';

const teamIdsOf = (m: any): string[] => m?.departmentIds || (m?.departmentId ? [m.departmentId] : []);
const isOpen = (i: any) => i.status !== 'done' && i.status !== 'canceled';

/**
 * Every team, for the people who run the workspace: who is in it, what is
 * open or blocked, and who has sent today's update. A row opens the team.
 */
export default function TeamsView({
  departments,
  members,
  projects,
  issues,
  loading = false,
  onOpenTeam,
  onCreateTeam,
}: {
  departments: any[];
  members: any[];
  projects: any[];
  issues: any[];
  loading?: boolean;
  onOpenTeam: (team: any) => void;
  onCreateTeam?: () => void;
}) {
  const { currentWorkspace, timeZone } = useAuth();
  const today = useMemo(() => localDate(timeZone), [timeZone]);
  // Who sent today's update. Unknown until loaded: then that part is left out, not shown as zero.
  const [reportedToday, setReportedToday] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    let live = true;
    getEodReportsBetween(currentWorkspace.id, today, today)
      .then((rows: any[]) => live && setReportedToday(new Set((rows || []).map((r) => r.user_id))))
      .catch(() => live && setReportedToday(null));
    return () => {
      live = false;
    };
  }, [currentWorkspace?.id, today]);

  const rows = useMemo(
    () =>
      [...departments]
        .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        .map((d) => {
          const people = members.filter((m) => teamIdsOf(m).includes(d.id));
          const leads = people.filter((m) => (m.leadDepartmentIds || []).includes(d.id));
          // The team's tasks, as on its own page: filed under it, or in a project it owns.
          const owned = new Set(projects.filter((p) => p.department_id === d.id).map((p) => p.id));
          const teamIssues = issues.filter((i) => i.department_id === d.id || (i.project_id && owned.has(i.project_id)));
          return {
            team: d,
            people,
            leads,
            open: teamIssues.filter(isOpen).length,
            blocked: teamIssues.filter((i) => i.status === 'blocked').length,
            reported: reportedToday ? people.filter((m) => reportedToday.has(m.uid)).length : null,
          };
        }),
    [departments, members, projects, issues, reportedToday]
  );

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 }, pb: 12 }}>
      <Box sx={{ maxWidth: 960 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Typography
            component="h1"
            sx={{ fontSize: t.typography.fontSize.title2, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
          >
            Teams
          </Typography>
          {/* Wide screens have "New team" at the top right of the app; this one is for phones. */}
          {onCreateTeam && (
            <Button size="sm" onClick={onCreateTeam} sx={{ ...primaryButtonSx, minHeight: 34, px: 2, display: { xs: 'inline-flex', md: 'none' } }}>
              New team
            </Button>
          )}
        </Box>

        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          {loading && departments.length === 0 ? (
            <RowListSkeleton rows={4} avatar={false} />
          ) : rows.length === 0 ? (
            <EmptyState>
              No teams yet. A team gets its own tasks, channel and reports.
            </EmptyState>
          ) : (
            rows.map(({ team, people, leads, open, blocked, reported }) => (
              <Box
                key={team.id}
                component="button"
                type="button"
                onClick={() => onOpenTeam(team)}
                sx={{
                  display: 'block',
                  width: 'calc(100% + 32px)',
                  mx: -2,
                  px: 2,
                  py: 3,
                  border: 'none',
                  bgcolor: 'transparent',
                  font: 'inherit',
                  color: 'inherit',
                  textAlign: 'left',
                  borderRadius: t.radii.sm,
                  cursor: 'pointer',
                  '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.subtle } },
                  '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                }}
              >
                <Typography
                  component="h2"
                  sx={{ fontSize: t.typography.fontSize.body, letterSpacing: t.typography.tracking.body, fontWeight: t.typography.weights.normal, color: t.colors.textPrimary }}
                >
                  {team.name}
                </Typography>
                <Box
                  sx={{
                    mt: 1,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    columnGap: 2.5,
                    rowGap: 0.5,
                    fontSize: t.typography.fontSize.small,
                    letterSpacing: t.typography.tracking.small,
                    color: t.colors.textTertiary,
                  }}
                >
                  <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                    {people.length > 0 && <AvatarStack people={people} size={20} max={5} />}
                    {people.length === 1 ? '1 person' : `${people.length} people`}
                  </Box>
                  <span>{leads.length > 0 ? `Led by ${leads.map((m) => m.name || m.email).join(', ')}` : 'No lead'}</span>
                  <span>{open} open {open === 1 ? 'task' : 'tasks'}</span>
                  {blocked > 0 && <Box component="span" sx={{ color: t.colors.risk }}>{blocked} blocked</Box>}
                  {reported !== null && people.length > 0 && (
                    <span>
                      {reported === people.length ? 'Everyone reported today' : `${reported} of ${people.length} reported today`}
                    </span>
                  )}
                </Box>
              </Box>
            ))
          )}
        </Box>
      </Box>
    </Box>
  );
}

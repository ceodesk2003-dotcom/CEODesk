'use client';

import React, { useMemo, useState } from 'react';
import { workspacePosition } from '../../lib/people';
import { Box, Typography, Dropdown, Menu, MenuButton, MenuItem } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { setProjectMembers, createNotification } from '../../lib/supabaseService';
import { AvatarStack, PersonAvatar, PersonChip } from '../ui/People';
import { RowListSkeleton } from './ShimmerSkeleton';
import Chat from '../Chat';
import IssuesWorkspace from './IssuesWorkspace';
import EodReportsView from './EodReportsView';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';
import DocsTab from './DocsTab';

import type { ProjectTab } from './projectTabs';

const TABS: { id: ProjectTab; label: string }[] = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'channel', label: 'Channel' },
  { id: 'docs', label: 'Docs' },
  { id: 'reports', label: 'Reports' },
  { id: 'people', label: 'People' },
];

const teamIdsOf = (m: any): string[] => m?.departmentIds || (m?.departmentId ? [m.departmentId] : []);
const isOpen = (i: any) => i.status !== 'done' && i.status !== 'canceled';
const STATUS_WORD: Record<string, string> = { paused: 'Paused', completed: 'Completed' };

interface ProjectWorkspaceViewProps {
  project: any | null;
  /** The project list hasn't arrived yet (opened from an address). */
  loading?: boolean;
  tab: ProjectTab;
  onTabChange: (tab: ProjectTab) => void;
  onBack: () => void;
  /** Every team and person in the workspace: a project's people can come from any team. */
  departments: any[];
  allMembers: any[];
  /** The people this person may assign tasks to. */
  assignableMembers: any[];
  issues: any[];
  loadingIssues?: boolean;
  onIssueDeleted?: (issueId: string) => void;
  onOpenTeam?: (team: any) => void;
  onOpenIssue?: (issueId: string) => void;
  /** The teams this person can open; other team names are plain words. */
  openableTeamIds?: string[];
  /** A message to point out in the channel (from a notification or a GodsEye source). */
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
  /** A report to point out in Reports (from Home or a notification). */
  highlightReportId?: string | null;
  highlightReportDate?: string | null;
}

/**
 * One project: its tasks, its channel and its people. A project can have
 * people from several teams, so the teams are worked out from its people.
 */
export default function ProjectWorkspaceView({
  project,
  loading = false,
  tab,
  onTabChange,
  onBack,
  departments,
  allMembers,
  assignableMembers,
  issues,
  loadingIssues = false,
  onIssueDeleted,
  onOpenTeam,
  onOpenIssue,
  openableTeamIds = [],
  highlightSnippet = null,
  onHighlightShown,
  highlightReportId = null,
  highlightReportDate = null,
}: ProjectWorkspaceViewProps) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const currentUid = currentUser?.uid || currentUser?.id;

  const memberIds: string[] = useMemo(() => project?.memberIds || [], [project?.memberIds]);
  const people = useMemo(() => allMembers.filter((m) => memberIds.includes(m.uid)), [allMembers, memberIds]);

  // The project's teams: its own team first, then every team its people are in.
  const teams = useMemo(() => {
    if (!project) return [];
    const ids = new Set<string>();
    if (project.department_id) ids.add(project.department_id);
    people.forEach((m) => teamIdsOf(m).forEach((id) => ids.add(id)));
    const found = departments.filter((d) => ids.has(d.id));
    return found.sort((a, b) =>
      a.id === project.department_id ? -1 : b.id === project.department_id ? 1 : (a.name || '').localeCompare(b.name || '')
    );
  }, [project, people, departments]);

  // Each person's team on this project (their first team in the project's
  // order), so its tasks can be grouped by team.
  const teamOfPerson = useMemo(() => {
    const map: Record<string, { id: string; name: string; order: number }> = {};
    people.forEach((m) => {
      const ids = teamIdsOf(m);
      const index = teams.findIndex((d) => ids.includes(d.id));
      if (index >= 0) map[m.uid] = { id: teams[index].id, name: teams[index].name, order: index };
    });
    return map;
  }, [people, teams]);

  const projectIssues = useMemo(
    () => (project ? issues.filter((i) => i.project_id === project.id) : []),
    [issues, project]
  );

  // People grouped by team. Someone in two of the project's teams is listed under each.
  const groups = useMemo(() => {
    const out = teams
      .map((d) => {
        // The project lead first, then the team's leads, then everyone else.
        const rank = (m: any) => (m.uid === project?.lead_id ? 0 : (m.leadDepartmentIds || []).includes(d.id) ? 1 : 2);
        return { id: d.id, name: d.name, people: people.filter((m) => teamIdsOf(m).includes(d.id)).sort((x, y) => rank(x) - rank(y)) };
      })
      .filter((g) => g.people.length > 0);
    const noTeam = people.filter((m) => teamIdsOf(m).length === 0);
    if (noTeam.length > 0) out.push({ id: 'none', name: 'Not in a team', people: noTeam });
    return out;
  }, [teams, people, project?.lead_id]);

  if (!project) {
    return (
      <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 } }}>
        {loading ? (
          <RowListSkeleton rows={4} avatar={false} />
        ) : (
          <EmptyState actionLabel="Go back" onAction={onBack}>
            This project isn’t available. It may have been deleted, or you’re not on it.
          </EmptyState>
        )}
      </Box>
    );
  }

  const canEdit = Boolean(capabilities?.canEditProject);
  const lead = project.lead_id ? allMembers.find((m) => m.uid === project.lead_id) : null;
  const openCount = projectIssues.filter(isOpen).length;
  const blockedCount = projectIssues.filter((i) => i.status === 'blocked').length;
  const notOnProject = allMembers.filter((m) => !memberIds.includes(m.uid));

  const changePeople = async (next: string[], added: string | null, name: string) => {
    if (!currentWorkspace?.id || busyUid) return;
    setBusyUid(added || name);
    try {
      await setProjectMembers(currentWorkspace.id, project.id, next);
      if (added) {
        createNotification({
          workspaceId: currentWorkspace.id,
          userId: added,
          actorId: currentUid || null,
          type: 'project_added',
          title: `${currentUser?.name || currentUser?.email || 'Someone'} added you to project ${project.name || ''}`.trim(),
          body: project.description || '',
          targetView: 'projects',
          targetId: project.id,
        }).catch(console.error);
      }
      toast.success(added ? `${name} added to ${project.name}.` : `${name} removed from ${project.name}.`);
    } catch (err) {
      toast.error(err, "Couldn't update the project's people.");
    } finally {
      setBusyUid(null);
    }
  };

  const gutter = { xs: 2.5, md: 6, lg: 10 };

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <Box sx={{ px: gutter, pt: { xs: 3, md: 6 }, flexShrink: 0 }}>
        <TextButton onClick={onBack} sx={{ ml: -1, mb: { xs: 1.5, md: 2.5 } }}>
          Back
        </TextButton>
        <Typography
          component="h1"
          sx={{
            fontSize: t.typography.fontSize.title2,
            fontWeight: t.typography.weights.normal,
            letterSpacing: t.typography.tracking.title,
            color: project.status === 'completed' ? t.colors.textSecondary : t.colors.textPrimary,
            overflowWrap: 'anywhere',
          }}
        >
          {project.name}
          {STATUS_WORD[project.status] && (
            <Box component="span" sx={{ ml: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              {STATUS_WORD[project.status]}
            </Box>
          )}
        </Typography>
        {project.description && (
          <Typography
            sx={{
              mt: 1,
              maxWidth: 720,
              lineHeight: 1.55,
              fontSize: t.typography.fontSize.regular,
              letterSpacing: t.typography.tracking.regular,
              color: t.colors.textSecondary,
            }}
          >
            {project.description}
          </Typography>
        )}
        <Box
          sx={{
            mt: 1.75,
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
          {teams.length > 0 && (
            <span>
              {teams.map((d, i) => (
                <React.Fragment key={d.id}>
                  {i > 0 && ', '}
                  {onOpenTeam && openableTeamIds.includes(d.id) ? (
                    <Box
                      component="button"
                      type="button"
                      onClick={() => onOpenTeam(d)}
                      sx={{
                        all: 'unset',
                        cursor: 'pointer',
                        color: 'inherit',
                        borderRadius: t.radii.sm,
                        '@media (hover: hover)': { '&:hover': { color: t.colors.textPrimary } },
                        '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                      }}
                    >
                      {d.name}
                    </Box>
                  ) : (
                    d.name
                  )}
                </React.Fragment>
              ))}
            </span>
          )}
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            <AvatarStack people={people} size={22} max={6} />
            {people.length === 1 ? '1 person' : `${people.length} people`}
          </Box>
          {lead && (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
              Led by <PersonChip person={lead} name={lead.name || lead.email} size={16} />
            </Box>
          )}
          <span>{openCount} open {openCount === 1 ? 'task' : 'tasks'}</span>
          {blockedCount > 0 && <Box component="span" sx={{ color: t.colors.risk }}>{blockedCount} blocked</Box>}
        </Box>

        <Box role="tablist" aria-label={`${project.name} sections`} sx={{ mt: 4, ml: -1, display: 'flex', flexWrap: 'wrap', columnGap: 0.5 }}>
          {TABS.map((item) => {
            const on = tab === item.id;
            return (
              <TextButton
                key={item.id}
                role="tab"
                aria-selected={on}
                onClick={() => onTabChange(item.id)}
                sx={{
                  color: on ? t.colors.textPrimary : t.colors.textTertiary,
                  fontSize: t.typography.fontSize.regular,
                  fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal,
                }}
              >
                {item.label}
              </TextButton>
            );
          })}
        </Box>
      </Box>

      {tab === 'channel' ? (
        <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', mt: 2 }}>
          <Chat project={project} workspaceId={currentWorkspace?.id} gutter={gutter} highlightSnippet={highlightSnippet} onHighlightShown={onHighlightShown} />
        </Box>
      ) : tab === 'reports' ? (
        <EodReportsView
          scope={{ projectId: project.id }}
          highlightSnippet={highlightSnippet}
          highlightReportId={highlightReportId}
          highlightReportDate={highlightReportDate}
          onHighlightShown={onHighlightShown}
          departments={departments}
          members={allMembers}
          allMembers={allMembers}
          issues={issues}
          projects={[project]}
          onOpenIssue={onOpenIssue}
        />
      ) : (
        <Box sx={{ flex: 1, overflowY: 'auto', px: gutter, pt: { xs: 3, md: 5 }, pb: 12 }}>
          {tab === 'tasks' ? (
            <IssuesWorkspace
              embedded
              initialScope="all"
              loading={loadingIssues}
              externalIssues={projectIssues}
              projects={[project]}
              departments={[]}
              members={assignableMembers}
              onIssueDeleted={onIssueDeleted}
              teamOfPerson={teamOfPerson}
            />
          ) : tab === 'docs' ? (
            <DocsTab
              scope={{ projectId: project.id, projectTeamId: project.department_id || null }}
              name={project.name}
              departments={departments}
              projects={[project]}
              members={allMembers}
            />
          ) : (
            <Box sx={{ maxWidth: 820 }}>
              {canEdit && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                  <Dropdown>
                    <MenuButton slots={{ root: TextButton }} slotProps={{ root: { disabled: Boolean(busyUid) } as any }}>
                      Add people
                    </MenuButton>
                    <Menu placement="bottom-end" sx={{ minWidth: 260, maxHeight: 360, overflowY: 'auto' }}>
                      {notOnProject.length === 0
                        ? [
                            <MenuItem key="none" disabled>
                              Everyone is on this project.
                            </MenuItem>,
                          ]
                        : notOnProject.map((m) => (
                            <MenuItem
                              key={m.uid}
                              onClick={() => changePeople([...memberIds, m.uid], m.uid, m.name || m.email || 'They')}
                              sx={{ justifyContent: 'space-between', gap: 2 }}
                            >
                              <PersonChip person={m} name={m.name || m.email} size={20} />
                              <Box component="span" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                                {departments
                                  .filter((d) => teamIdsOf(m).includes(d.id))
                                  .map((d) => d.name)
                                  .join(', ')}
                              </Box>
                            </MenuItem>
                          ))}
                    </Menu>
                  </Dropdown>
                </Box>
              )}
              {groups.length === 0 ? (
                <EmptyState>No one is on {project.name} yet.</EmptyState>
              ) : (
                groups.map((g, gi) => (
                  <Box key={g.id} component="section" aria-labelledby={`project-team-${g.id}`} sx={{ mt: gi === 0 ? 0 : 5 }}>
                    <Typography
                      id={`project-team-${g.id}`}
                      component="h2"
                      sx={{ mb: 1, fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small, color: t.colors.textTertiary }}
                    >
                      {g.name}
                    </Typography>
                    {g.people.map((m) => {
                      const open = projectIssues.filter((i) => i.assignee_id === m.uid && isOpen(i)).length;
                      const title = m.UsersTitle || m.jobTitle || m.job_title;
                      const isLead = project.lead_id === m.uid;
                      // In a team's group, say if they lead that team.
                      const leadsTeam = Boolean(g.id) && (m.leadDepartmentIds || []).includes(g.id);
                      const role = workspacePosition(m, currentWorkspace as any);
                      const name = m.name || m.email || 'This person';
                      return (
                        <Box
                          key={m.uid}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) auto' },
                            alignItems: 'center',
                            columnGap: 2,
                            mx: -2,
                            px: 2,
                            py: 1.5,
                            borderRadius: t.radii.sm,
                            '@media (hover: hover)': {
                              '&:hover': { bgcolor: t.colors.subtle },
                              '& .person-actions': { opacity: 0 },
                              '&:hover .person-actions, &:focus-within .person-actions': { opacity: 1 },
                            },
                          }}
                        >
                          <Box sx={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <PersonAvatar person={m} size={32} />
                            <Box sx={{ minWidth: 0 }}>
                              <Typography sx={{ fontSize: t.typography.fontSize.regular, letterSpacing: t.typography.tracking.regular, color: t.colors.textPrimary }}>
                                {name}
                                {m.uid === currentUid && <Box component="span" sx={{ color: t.colors.textTertiary }}> (you)</Box>}
                                <Box component="span" sx={{ ml: 1.5, fontSize: t.typography.fontSize.small, color: isLead || leadsTeam || role ? t.colors.textSecondary : t.colors.textTertiary }}>
                                  {[isLead && 'Project lead', leadsTeam && 'Team lead', role].filter(Boolean).join(', ') || 'Member'}
                                </Box>
                              </Typography>
                              <Box sx={{ mt: 0.5, display: 'flex', flexWrap: 'wrap', columnGap: 2.5, lineHeight: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                                {title && ![role, 'project lead', 'team lead', 'member'].some((w) => w && title.trim().toLowerCase() === w.toLowerCase()) && <span>{title}</span>}
                                <span>{open === 0 ? 'No open tasks' : `${open} open ${open === 1 ? 'task' : 'tasks'}`}</span>
                              </Box>
                            </Box>
                          </Box>
                          {/* The lead stays on their project; change the lead first. */}
                          {canEdit && !isLead && (
                            <Box className="person-actions" sx={{ display: 'flex', ml: { xs: -1, sm: 0 }, transition: `opacity ${t.motion.fast} ease` }}>
                              <TextButton
                                disabled={Boolean(busyUid)}
                                onClick={() => changePeople(memberIds.filter((id) => id !== m.uid), null, name)}
                                sx={{ '@media (hover: hover)': { '&:hover': { color: t.colors.risk } } }}
                              >
                                Remove
                              </TextButton>
                            </Box>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                ))
              )}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}

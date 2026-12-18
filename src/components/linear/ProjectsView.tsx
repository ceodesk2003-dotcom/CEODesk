'use client';

import { RowListSkeleton } from './ShimmerSkeleton';
import { AvatarStack, PersonAvatar, PersonChip } from '../ui/People';
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Modal,
  ModalDialog,
  Input,
  Textarea,
  Select,
  Option,
  Dropdown,
  Menu,
  MenuButton,
  MenuItem,
} from '@mui/joy';
import { linearTokens, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import {
  createProject,
  updateProject,
  deleteProject,
  setProjectMembers,
  subscribeToWorkspaceIssues,
  createNotification,
} from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import ConfirmDialog, { ConfirmTarget } from '../ConfirmDialog';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';

interface ProjectsViewProps {
  projects?: any[];
  departments?: any[];
  members?: any[];
  externalIssues?: any[];
  initialDepartmentId?: string | null;
  /** Opens the project's own page. */
  onOpenProject?: (projectId: string) => void;
  onOpenCreateTeam?: () => void;
  /** Projects haven't arrived yet: show their shape, not "No projects yet". */
  loading?: boolean;
}

export default function ProjectsView({
  projects = [],
  departments = [],
  members = [],
  externalIssues,
  initialDepartmentId = null,
  onOpenProject,
  onOpenCreateTeam,
  loading = false,
}: ProjectsViewProps) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const [projectToDelete, setProjectToDelete] = useState<{ id: string; name: string } | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);
  const [issues, setIssues] = useState<any[]>(externalIssues || []);
  const [projectToRename, setProjectToRename] = useState<any | null>(null);
  const [renameProjectValue, setRenameProjectValue] = useState('');
  const [renamingProject, setRenamingProject] = useState(false);

  const confirmRenameProject = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!projectToRename?.id || !renameProjectValue.trim() || renamingProject) return;
    setRenamingProject(true);
    try {
      await updateProject(projectToRename.id, { name: renameProjectValue.trim() });
      setProjectToRename(null);
    } catch (err) {
      toast.error(err, "Couldn't rename the project.");
    } finally {
      setRenamingProject(false);
    }
  };
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDeptId, setNewDeptId] = useState('');
  const [newLeadId, setNewLeadId] = useState('');
  const [newMemberIds, setNewMemberIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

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

  const deptMap = useMemo(() => {
    const map: Record<string, any> = {};
    departments.forEach((d) => { map[d.id] = d; });
    return map;
  }, [departments]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => { map[m.uid] = m; });
    return map;
  }, [members]);

  const canRunTeam = (deptId: string | null | undefined) => Boolean(capabilities?.canRunTeam?.(deptId));
  // Teams this person may create projects in: every team for managers, led teams for leads.
  const creatableDepartments = useMemo(
    () => (capabilities?.isManager ? departments : departments.filter((d) => capabilities?.canRunTeam?.(d.id))),
    [departments, capabilities]
  );

  useEffect(() => {
    if (showNewModal && !newDeptId) {
      if (initialDepartmentId) {
        setNewDeptId(initialDepartmentId);
      } else if (creatableDepartments.length === 1 || (!capabilities?.isManager && creatableDepartments.length > 0)) {
        setNewDeptId(creatableDepartments[0].id);
      }
    }
  }, [showNewModal, newDeptId, creatableDepartments, initialDepartmentId, capabilities?.isManager]);

  // A team's projects: the ones it owns, and every project its people are on
  // (a project can have people from several teams).
  const visibleProjects = useMemo(() => {
    if (!initialDepartmentId) return projects;
    const teamUids = new Set(
      members
        .filter((m) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(initialDepartmentId))
        .map((m) => m.uid)
    );
    return projects.filter(
      (p) => p.department_id === initialDepartmentId || (p.memberIds || []).some((uid: string) => teamUids.has(uid))
    );
  }, [projects, members, initialDepartmentId]);

  const teamFilteredMembers = useMemo(() => {
    if (!newDeptId) return members;
    const filtered = members.filter((m) =>
      (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(newDeptId)
    );
    return filtered.length > 0 ? filtered : members;
  }, [members, newDeptId]);

  const handleProjectMembersChange = async (projectId: string, memberIds: string[]) => {
    if (!currentWorkspace?.id) return;
    try {
      const existingProj = projects.find((p) => p.id === projectId);
      const prevIds: string[] = existingProj?.memberIds || [];
      await setProjectMembers(currentWorkspace.id, projectId, memberIds);
      const addedIds = memberIds.filter((id) => !prevIds.includes(id));
      const actorId = currentUser?.uid || currentUser?.id || null;
      const actorName = currentUser?.name || currentUser?.email || 'Someone';
      for (const addedUid of addedIds) {
        createNotification({
          workspaceId: currentWorkspace.id,
          userId: addedUid,
          actorId,
          type: 'project_added',
          title: `${actorName} added you to project ${existingProj?.name || ''}`.trim(),
          body: existingProj?.description || '',
          targetView: 'projects',
          targetId: projectId,
        }).catch(console.error);
      }
    } catch (err) {
      toast.error(err, "Couldn't update the project members.");
    }
  };

  const handleProjectStatusChange = async (projectId: string, status: string) => {
    try {
      await updateProject(projectId, { status });
    } catch (err) {
      toast.error(err, "Couldn't change the project status.");
    }
  };

  const confirmDeleteProject = async () => {
    if (!projectToDelete || deletingProject) return;
    setDeletingProject(true);
    try {
      await deleteProject(projectToDelete.id);
      setProjectToDelete(null);
      toast.success('Project deleted.');
    } catch (err) {
      toast.error(err, "Couldn't delete the project.");
    } finally {
      setDeletingProject(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !currentWorkspace?.id || creating) return;
    setCreating(true);
    try {
      const effectiveLeadId = newLeadId || currentUser?.uid || null;
      const finalMemberIds = Array.from(
        new Set([...(newMemberIds || []), ...(effectiveLeadId ? [effectiveLeadId] : [])])
      );
      await createProject({
        workspaceId: currentWorkspace.id,
        departmentId: initialDepartmentId || newDeptId || null,
        name: newName.trim(),
        description: newDesc.trim(),
        leadId: effectiveLeadId,
        memberIds: finalMemberIds,
        createdBy: currentUser?.uid || null,
      });
      setNewName('');
      setNewDesc('');
      setNewDeptId('');
      setNewLeadId('');
      setNewMemberIds([]);
      setShowNewModal(false);
    } catch (err) {
      toast.error(err, "Couldn't create the project.");
    } finally {
      setCreating(false);
    }
  };

  const t = linearTokens;
  const embedded = Boolean(initialDepartmentId);
  const isOpen = (i: any) => i.status !== 'done' && i.status !== 'canceled';
  const scopeIssues = embedded
    ? issues.filter((i) => visibleProjects.some((p) => p.id === i.project_id))
    : issues;
  const openTotal = scopeIssues.filter(isOpen).length;
  const blockedTotal = scopeIssues.filter((i) => i.status === 'blocked').length;
  const errorTotal = scopeIssues.filter((i) => i.issue_type === 'bug' && isOpen(i)).length;
  const canCreateHere =
    capabilities?.canCreateProject &&
    (initialDepartmentId ? canRunTeam(initialDepartmentId) : creatableDepartments.length > 0 || capabilities?.isManager);

  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  // One sentence of facts instead of a wall of stat cards. Zeroes are left out.
  const summary = [
    plural(visibleProjects.length, 'project', 'projects'),
    plural(openTotal, 'open task', 'open tasks'),
    blockedTotal > 0 ? `${blockedTotal} blocked` : null,
    errorTotal > 0 ? plural(errorTotal, 'open error', 'open errors') : null,
  ].filter(Boolean) as string[];

  const STATUS_WORD: Record<string, string> = { active: 'Active', paused: 'Paused', completed: 'Completed' };
  const labelSx = {
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    color: t.colors.textTertiary,
    lineHeight: '32px',
  };

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: embedded ? { xs: 3, md: 5 } : { xs: 4, md: 9 }, pb: 12 }}>
      <Box sx={{ maxWidth: 960 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: embedded ? 'flex-end' : 'space-between', gap: 2, flexWrap: 'wrap' }}>
          {!embedded && (
            <Typography
              component="h1"
              sx={{ fontSize: t.typography.fontSize.title2, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
            >
              Projects
            </Typography>
          )}
          {canCreateHere && (
            <Button size="sm" onClick={() => setShowNewModal(true)} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
              New project
            </Button>
          )}
        </Box>

        {visibleProjects.length > 0 && (
          <Typography
            sx={{
              mt: embedded ? 0 : 1.5,
              lineHeight: 1.55,
              fontSize: t.typography.fontSize.regular,
              letterSpacing: t.typography.tracking.regular,
              color: t.colors.textTertiary,
            }}
          >
            {summary.join(', ')}.
          </Typography>
        )}

        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          {loading && visibleProjects.length === 0 ? (
            <RowListSkeleton rows={4} avatar={false} />
          ) : visibleProjects.length === 0 ? (
            <EmptyState
              actionLabel={canCreateHere ? 'New project' : undefined}
              onAction={canCreateHere ? () => setShowNewModal(true) : undefined}
            >
              No projects yet. A project groups tasks and gets its own channel.
            </EmptyState>
          ) : (
            visibleProjects.map((project) => {
              const dept = project.department_id ? deptMap[project.department_id] : null;
              const lead = project.lead_id ? memberMap[project.lead_id] : null;
              const projectIssues = issues.filter((i) => i.project_id === project.id);
              const open = projectIssues.filter(isOpen).length;
              const done = projectIssues.filter((i) => i.status === 'done').length;
              const blocked = projectIssues.filter((i) => i.status === 'blocked').length;
              const errors = projectIssues.filter((i) => i.issue_type === 'bug' && isOpen(i)).length;
              const memberIds: string[] = project.memberIds || [];
              const projectTeamMembers = project.department_id
                ? members.filter((m) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(project.department_id))
                : members;
              const selectableMembers = projectTeamMembers.length > 0 ? projectTeamMembers : members;
              const status = project.status || 'active';
              const canEdit = Boolean(capabilities?.canEditProject);

              return (
                <Box
                  key={project.id}
                  component="article"
                  aria-label={project.name}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) auto' },
                    alignItems: 'center',
                    columnGap: 3,
                    rowGap: 0.5,
                    mx: -2,
                    px: 2,
                    py: 3.25,
                    position: 'relative',
                    cursor: onOpenProject ? 'pointer' : undefined,
                    borderRadius: t.radii.sm,
                    '@media (hover: hover)': {
                      '&:hover': { bgcolor: t.colors.subtle },
                      '& .project-actions': { opacity: 0 },
                      '&:hover .project-actions, &:focus-within .project-actions': { opacity: 1 },
                    },
                    // While one of its menus is open, the row stays marked and its actions stay put.
                    '&:has([aria-expanded="true"])': { bgcolor: t.colors.subtle },
                    '&:has([aria-expanded="true"]) .project-actions': { opacity: 1 },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      component="h2"
                      sx={{
                        fontWeight: t.typography.weights.normal,
                        lineHeight: 1.4,
                        fontSize: t.typography.fontSize.body,
                        letterSpacing: t.typography.tracking.body,
                        color: status === 'completed' ? t.colors.textSecondary : t.colors.textPrimary,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {onOpenProject ? (
                        <Box
                          component="button"
                          type="button"
                          onClick={() => onOpenProject(project.id)}
                          sx={{
                            all: 'unset',
                            cursor: 'pointer',
                            borderRadius: t.radii.sm,
                            // The whole row opens the project.
                            '&::after': { content: '""', position: 'absolute', inset: 0, borderRadius: t.radii.sm },
                            '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                          }}
                        >
                          {project.name}
                        </Box>
                      ) : (
                        project.name
                      )}
                      {status !== 'active' && (
                        <Box component="span" sx={{ ml: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                          {STATUS_WORD[status] || status}
                        </Box>
                      )}
                    </Typography>
                    {project.description && (
                      <Typography
                        sx={{
                          mt: 0.75,
                          lineHeight: 1.55,
                          fontSize: t.typography.fontSize.regular,
                          letterSpacing: t.typography.tracking.regular,
                          color: t.colors.textSecondary,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {project.description}
                      </Typography>
                    )}
                    <Box sx={{ mt: 1.25, display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2.5, rowGap: 0.75, lineHeight: 1.5, fontSize: t.typography.fontSize.small, letterSpacing: t.typography.tracking.small, color: t.colors.textTertiary }}>
                      {!embedded && dept && <span>{dept.name}</span>}
                      {lead ? (
                        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                          Led by <PersonChip person={lead} name={lead.name || lead.email} size={16} />
                        </Box>
                      ) : (
                        <span>No lead</span>
                      )}
                      <span>{open === 0 && done === 0 ? 'No tasks' : `${open} open, ${done} done`}</span>
                      {blocked > 0 && <Box component="span" sx={{ color: t.colors.risk }}>{blocked} blocked</Box>}
                      {errors > 0 && <Box component="span" sx={{ color: t.colors.risk }}>{plural(errors, 'error', 'errors')}</Box>}
                      {memberIds.length > 0 && <AvatarStack uids={memberIds} size={20} />}
                    </Box>
                  </Box>

                  <Box className="project-actions" sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap', ml: { xs: -1, md: 0 }, transition: `opacity ${t.motion.fast} ease` }}>
                    {canEdit && (
                      <Dropdown>
                        <MenuButton slots={{ root: TextButton }} slotProps={{ root: { 'aria-label': `People on ${project.name}` } as any }}>
                          People
                        </MenuButton>
                        <Menu placement="bottom-end" sx={{ minWidth: 240, maxHeight: 360, overflowY: 'auto' }}>
                          {selectableMembers.map((m) => {
                            const on = memberIds.includes(m.uid);
                            return (
                              <MenuItem
                                key={m.uid}
                                role="menuitemcheckbox"
                                aria-checked={on}
                                onClick={() =>
                                  handleProjectMembersChange(
                                    project.id,
                                    on ? memberIds.filter((id) => id !== m.uid) : [...memberIds, m.uid]
                                  )
                                }
                                sx={{ justifyContent: 'space-between', gap: 2 }}
                              >
                                <PersonChip person={m} name={m.name || m.email} size={20} />
                                <Box component="span" sx={{ fontSize: t.typography.fontSize.small, color: on ? t.colors.textPrimary : t.colors.textTertiary }}>
                                  {on ? 'On project' : 'Add'}
                                </Box>
                              </MenuItem>
                            );
                          })}
                        </Menu>
                      </Dropdown>
                    )}
                    {canEdit && (
                      <Dropdown>
                        <MenuButton slots={{ root: TextButton }} slotProps={{ root: { 'aria-label': `More for ${project.name}` } as any }}>
                          More
                        </MenuButton>
                        <Menu placement="bottom-end" sx={{ minWidth: 200 }}>
                          {(['active', 'paused', 'completed'] as const)
                            .filter((s) => s !== status)
                            .map((s) => (
                              <MenuItem key={s} onClick={() => handleProjectStatusChange(project.id, s)}>
                                {s === 'active' ? 'Mark active' : s === 'paused' ? 'Pause' : 'Mark completed'}
                              </MenuItem>
                            ))}
                          <MenuItem
                            onClick={() => {
                              setProjectToRename(project);
                              setRenameProjectValue(project.name || '');
                            }}
                          >
                            Rename
                          </MenuItem>
                          <MenuItem
                            onClick={() => setProjectToDelete({ id: project.id, name: project.name || 'this project' })}
                            sx={{ color: t.colors.risk }}
                          >
                            Delete
                          </MenuItem>
                        </Menu>
                      </Dropdown>
                    )}
                  </Box>
                </Box>
              );
            })
          )}
        </Box>
      </Box>

      {/* New project */}
      <Modal open={showNewModal} onClose={() => !creating && setShowNewModal(false)}>
        <ModalDialog aria-labelledby="new-project-title" sx={{ width: 560, maxWidth: '94vw', p: { xs: 2.5, sm: 3.5 }, gap: 0, overflowY: 'auto' }}>
          <form onSubmit={handleCreateProject}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
              <Typography id="new-project-title" component="h2" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                New project
              </Typography>
              <TextButton onClick={() => setShowNewModal(false)} disabled={creating} sx={{ mr: -1 }}>Close</TextButton>
            </Box>
            <Input
              autoFocus
              aria-label="Project name"
              placeholder="Project name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              variant="plain"
              sx={{
                mt: 1,
                px: 0,
                bgcolor: 'transparent',
                fontSize: t.typography.fontSize.title3,
                fontWeight: t.typography.weights.medium,
                letterSpacing: t.typography.tracking.title,
                color: t.colors.textPrimary,
                '--Input-focusedThickness': '0px',
                '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
                '& input::placeholder': { color: t.colors.textTertiary, opacity: 1 },
              }}
            />
            <Textarea
              aria-label="Goal"
              minRows={2}
              maxRows={6}
              placeholder="What is this project for?"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              variant="plain"
              sx={{
                mt: 0.5,
                px: 0,
                bgcolor: 'transparent',
                fontSize: t.typography.fontSize.regular,
                lineHeight: t.typography.lineHeight.body,
                color: t.colors.textSecondary,
                '--Textarea-focusedThickness': '0px',
                '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
                '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
              }}
            />

            <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: '88px minmax(0, 1fr)', columnGap: 2, rowGap: 0.25, alignItems: 'center' }}>
              {!initialDepartmentId && (
                <>
                  <Typography component="span" sx={labelSx}>Team</Typography>
                  <Select variant="plain" size="sm" aria-label="Team" placeholder="Choose a team" value={newDeptId || null} onChange={(_, val) => setNewDeptId((val as string) || '')} sx={{ ...quietFieldSx, ml: 0 }}>
                    {capabilities?.isManager && <Option value="">No team</Option>}
                    {creatableDepartments.map((d) => (
                      <Option key={d.id} value={d.id}>{d.name}</Option>
                    ))}
                  </Select>
                </>
              )}
              <Typography component="span" sx={labelSx}>Lead</Typography>
              <Select
                variant="plain"
                size="sm"
                aria-label="Lead"
                value={newLeadId}
                onChange={(_, val) => {
                  const leadUid = (val as string) || '';
                  setNewLeadId(leadUid);
                  if (leadUid) setNewMemberIds((prev) => (prev.includes(leadUid) ? prev : [...prev, leadUid]));
                }}
                sx={{ ...quietFieldSx, ml: 0 }}
              >
                <Option value="">You</Option>
                {members
                  .filter((m) => m.uid !== currentUser?.uid)
                  .map((m) => (
                    <Option key={m.uid} value={m.uid} label={m.name || m.email}><PersonChip person={m} name={m.name || m.email} size={18} /></Option>
                  ))}
              </Select>
              <Typography component="span" sx={labelSx}>People</Typography>
              <Select
                variant="plain"
                size="sm"
                aria-label="Add a person"
                placeholder="Add a person"
                value={null}
                onChange={(_, val) => {
                  const uid = val as string;
                  if (uid && !newMemberIds.includes(uid)) setNewMemberIds([...newMemberIds, uid]);
                }}
                sx={{ ...quietFieldSx, ml: 0, color: t.colors.textTertiary }}
              >
                {teamFilteredMembers
                  .filter((m) => !newMemberIds.includes(m.uid))
                  .map((m) => (
                    <Option key={m.uid} value={m.uid} label={m.name || m.email}><PersonChip person={m} name={m.name || m.email} size={18} /></Option>
                  ))}
              </Select>
            </Box>
            {newMemberIds.length > 0 && (
              <Box sx={{ mt: 1, ml: { xs: 0, sm: '104px' }, display: 'flex', flexWrap: 'wrap', columnGap: 0.5 }}>
                {newMemberIds.map((uid) => {
                  const m = memberMap[uid];
                  const name = m ? m.name || m.email : 'Unknown person';
                  return (
                    <TextButton
                      key={uid}
                      aria-label={`Remove ${name}`}
                      onClick={() => setNewMemberIds(newMemberIds.filter((id) => id !== uid))}
                      sx={{ color: t.colors.textSecondary }}
                    >
                      <PersonAvatar uid={uid} name={name} size={16} tooltip={false} sx={{ mr: 0.75 }} />
                      {name}
                      <Box component="span" aria-hidden sx={{ ml: 0.75, color: t.colors.textTertiary }}>×</Box>
                    </TextButton>
                  );
                })}
              </Box>
            )}
            {!initialDepartmentId && departments.length === 0 && onOpenCreateTeam && (
              <TextButton
                onClick={() => {
                  setShowNewModal(false);
                  onOpenCreateTeam();
                }}
                sx={{ mt: 1, ml: -1 }}
              >
                There are no teams yet. Create one first
              </TextButton>
            )}
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
              <TextButton onClick={() => setShowNewModal(false)} disabled={creating}>Cancel</TextButton>
              <Button size="sm" type="submit" disabled={!newName.trim() || creating} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
                {creating ? 'Creating' : 'Create project'}
              </Button>
            </Box>
          </form>
        </ModalDialog>
      </Modal>

      {/* Rename */}
      <Modal open={Boolean(projectToRename)} onClose={() => !renamingProject && setProjectToRename(null)}>
        <ModalDialog component="form" onSubmit={confirmRenameProject} aria-labelledby="rename-project-title" sx={{ width: 420, maxWidth: '92vw', p: 3, gap: 0 }}>
          <Typography id="rename-project-title" component="h2" sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}>
            Rename project
          </Typography>
          <Input
            autoFocus
            aria-label="Project name"
            value={renameProjectValue}
            onChange={(e) => setRenameProjectValue(e.target.value)}
            required
            sx={{ mt: 2 }}
          />
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
            <TextButton disabled={renamingProject} onClick={() => setProjectToRename(null)}>Cancel</TextButton>
            <Button size="sm" type="submit" disabled={!renameProjectValue.trim() || renamingProject} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
              {renamingProject ? 'Saving' : 'Save'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>

      <ConfirmDialog
        open={Boolean(projectToDelete)}
        title="Delete project?"
        confirmLabel="Delete project"
        busyLabel="Deleting…"
        busy={deletingProject}
        onConfirm={confirmDeleteProject}
        onCancel={() => setProjectToDelete(null)}
      >
        <ConfirmTarget>{projectToDelete?.name}</ConfirmTarget> will be deleted, along with its channel messages. Its tasks stay but won't belong to a project. This can't be undone.
      </ConfirmDialog>
    </Box>
  );
}

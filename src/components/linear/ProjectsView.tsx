'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Avatar,
  Modal,
  ModalDialog,
  Input,
  Textarea,
  Select,
  Option,
  IconButton,
  Tooltip,
  Dropdown,
  Menu,
  MenuButton,
  MenuItem,
} from '@mui/joy';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { linearTokens, primaryButtonSx } from '../../theme/linearTheme';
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
import { pressable } from '@/lib/a11y';

interface ProjectsViewProps {
  projects?: any[];
  departments?: any[];
  members?: any[];
  externalIssues?: any[];
  initialDepartmentId?: string | null;
  onOpenProjectIssues?: (projectId: string) => void;
  onOpenProjectChannel?: (project: any) => void;
  onOpenCreateTeam?: () => void;
}

export default function ProjectsView({
  projects = [],
  departments = [],
  members = [],
  externalIssues,
  initialDepartmentId = null,
  onOpenProjectIssues,
  onOpenProjectChannel,
  onOpenCreateTeam,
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

  const visibleProjects = useMemo(() => {
    if (!initialDepartmentId) return projects;
    return projects.filter((p) => p.department_id === initialDepartmentId);
  }, [projects, initialDepartmentId]);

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

  // Leads and members see only their teams; leads create projects only in teams they lead.
  const isAdminScoped = !capabilities?.isManager;
  const totalActiveIssues = issues.filter((i) => i.status !== 'done' && i.status !== 'canceled').length;
  const totalSolvedIssues = issues.filter((i) => i.status === 'done').length;
  const totalLifetimeIssues = totalActiveIssues + totalSolvedIssues;

  const totalErrors = issues.filter((i) => i.issue_type === 'bug' && i.status !== 'done' && i.status !== 'canceled').length;
  const totalSolvedErrors = issues.filter((i) => i.issue_type === 'bug' && i.status === 'done').length;
  const totalLifetimeErrors = totalErrors + totalSolvedErrors;

  const totalBlocked = issues.filter((i) => i.status === 'blocked').length;

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: linearTokens.colors.canvas }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography level="title-lg" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
            {isAdminScoped ? 'Team Dashboard' : 'Projects & Team Ownership'}
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
            {isAdminScoped
              ? departments.length > 0
                ? `Executive overview for ${departments.map((d) => d.name).join(', ')} — projects, owners, errors, and blockers.`
                : 'Executive overview for your assigned teams — projects, owners, errors, and blockers.'
              : capabilities?.isOverviewOnly
              ? 'Executive overview across teams, owners, active errors, and blockers.'
              : 'Live rollup of active projects, owners, errors, and blockers across teams.'}
          </Typography>
        </Box>
        {capabilities?.canCreateProject && (initialDepartmentId ? canRunTeam(initialDepartmentId) : creatableDepartments.length > 0 || capabilities?.isManager) && (
          <Button
            size="sm"
            startDecorator={<AddIcon sx={{ fontSize: 15 }} />}
            onClick={() => setShowNewModal(true)}
            sx={{
              ...primaryButtonSx,
            }}
          >
            New Project
          </Button>
        )}
      </Box>

      {/* Executive Summary Strip */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
          gap: 1.5,
          mb: 3,
        }}
      >
        {[
          {
            label: isAdminScoped ? 'My Teams' : 'Teams',
            value: departments.length,
            sub: `${visibleProjects.length} active project${visibleProjects.length === 1 ? '' : 's'}`,
            color: linearTokens.colors.textPrimary,
          },
          {
            label: 'Active Tasks',
            value: totalActiveIssues,
            sub: `${totalSolvedIssues} solved · ${totalLifetimeIssues} total`,
            color: linearTokens.colors.status.in_progress.color,
          },
          {
            label: 'Open Errors',
            value: totalErrors,
            sub: `${totalSolvedErrors} fixed · ${totalLifetimeErrors} total`,
            color: linearTokens.colors.status.blocked.color,
          },
          {
            label: 'Blocked',
            value: totalBlocked,
            sub: totalBlocked === 0 ? 'All clear' : 'Needs attention',
            color: linearTokens.colors.status.todo.color,
          },
        ].map((stat) => (
          <Box
            key={stat.label}
            sx={{
              px: 1.75,
              py: 1.25,
              borderRadius: linearTokens.radii.sm,
              bgcolor: linearTokens.colors.subtle,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
            }}
          >
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, fontSize: '11px', mb: 0.35 }}>
              {stat.label}
            </Typography>
            <Typography sx={{ color: stat.color, fontSize: '20px', fontWeight: 600, lineHeight: 1.2 }}>
              {stat.value}
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontSize: '10.5px', mt: 0.4 }}>
              {stat.sub}
            </Typography>
          </Box>
        ))}
      </Box>

      {visibleProjects.length === 0 ? (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography level="body-sm" sx={{ color: linearTokens.colors.textSecondary, mb: 0.5 }}>
            No projects yet
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
            Create a project to group team issues, errors, and a dedicated discussion channel.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          {visibleProjects.map((project) => {
            const dept = project.department_id ? deptMap[project.department_id] : null;
            const lead = project.lead_id ? memberMap[project.lead_id] : null;
            const projectIssues = issues.filter((i) => i.project_id === project.id);
            const activeCount = projectIssues.filter((i) => i.status !== 'done' && i.status !== 'canceled').length;
            const solvedCount = projectIssues.filter((i) => i.status === 'done').length;
            const blockedCount = projectIssues.filter((i) => i.status === 'blocked').length;
            const errorCount = projectIssues.filter((i) => i.issue_type === 'bug' && i.status !== 'done' && i.status !== 'canceled').length;

            // Assigned members on this project (fallback to active issue owners if none explicitly assigned)
            const assignedIds: string[] = project.memberIds && project.memberIds.length > 0
              ? project.memberIds
              : Array.from(
                  new Set(
                    projectIssues
                      .filter((i) => i.status !== 'done' && i.status !== 'canceled' && i.assignee_id)
                      .map((i) => i.assignee_id)
                  )
                );
            const activeOwners = assignedIds.map((uid) => memberMap[uid]).filter(Boolean);
            const projectTeamMembers = project.department_id
              ? members.filter((m) =>
                  (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(project.department_id)
                )
              : members;
            const selectableMembers = projectTeamMembers.length > 0 ? projectTeamMembers : members;

            return (
              <Box
                key={project.id}
                sx={{
                  px: 1,
                  py: 2,
                  borderRadius: linearTokens.radii.sm,
                  bgcolor: linearTokens.colors.cardSurface,
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  alignItems: { xs: 'flex-start', md: 'center' },
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography level="title-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                      {project.name}
                    </Typography>
                    {capabilities?.canEditProject && (
                      <Tooltip title="Rename Project" placement="top">
                        <IconButton
                          size="sm"
                          variant="plain"
                          onClick={() => {
                            setProjectToRename(project);
                            setRenameProjectValue(project.name || '');
                          }}
                          sx={{
                            minWidth: 20,
                            minHeight: 20,
                            p: 0,
                            color: linearTokens.colors.textMuted,
                            '&:hover': {
                              color: linearTokens.colors.textPrimary,
                              bgcolor: linearTokens.colors.hover,
                            },
                          }}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 13 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    {dept && (
                      <Chip
                        size="sm"
                        sx={{
                          bgcolor: linearTokens.colors.active,
                          color: linearTokens.colors.textSecondary,
                          fontSize: linearTokens.typography.fontSize.micro,
                        }}
                      >
                        {dept.name}
                      </Chip>
                    )}
                    {blockedCount > 0 && (
                      <Chip
                        size="sm"
                        sx={{
                          bgcolor: linearTokens.colors.status.blocked.bg,
                          color: linearTokens.colors.status.blocked.color,
                          fontSize: linearTokens.typography.fontSize.micro,
                          fontWeight: 600,
                        }}
                      >
                        {blockedCount} Blocked
                      </Chip>
                    )}
                    {errorCount > 0 && (
                      <Chip
                        size="sm"
                        sx={{
                          bgcolor: linearTokens.colors.severity.critical.bg,
                          color: linearTokens.colors.severity.critical.color,
                          fontSize: linearTokens.typography.fontSize.micro,
                          fontWeight: 600,
                        }}
                      >
                        {errorCount} Errors
                      </Chip>
                    )}
                  </Box>

                  {project.description && (
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                      {project.description}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                      Lead: {lead ? (lead.name || lead.email) : 'Unassigned'}
                    </Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                      {activeCount} active · {solvedCount} solved ({activeCount + solvedCount} total)
                    </Typography>
                    {activeOwners.length > 0 && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          '&:hover .owner-stack-avatar': {
                            ml: '3px',
                            transform: 'translateY(-2px)',
                          },
                          '&:hover .owner-stack-avatar:first-of-type': {
                            ml: 0,
                          },
                        }}
                      >
                        {activeOwners.slice(0, 4).map((o, idx) => {
                          const pos = o.jobTitle || o.job_title || o.UsersTitle;
                          const tip = `${o.name || o.email}${pos ? ` · ${pos}` : ''}`;
                          return (
                            <Tooltip key={o.uid} title={tip} placement="top">
                              <Avatar
                                className="owner-stack-avatar"
                                size="sm"
                                src={o.avatarUrl || o.avatar_url || undefined}
                                slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                                sx={{
                                  width: 20,
                                  height: 20,
                                  fontSize: '9px',
                                  ml: idx === 0 ? 0 : '-6px',
                                  border: `2px solid ${linearTokens.colors.canvas}`,
                                  bgcolor: linearTokens.colors.buttonInvertBg,
                                  color: linearTokens.colors.textPrimary,
                                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                                  '&:hover': {
                                    zIndex: 10,
                                    transform: 'translateY(-3px) scale(1.08)',
                                  },
                                }}
                              >
                                {(o.name || o.email || 'U').trim().charAt(0).toUpperCase()}
                              </Avatar>
                            </Tooltip>
                          );
                        })}
                      </Box>
                    )}
                  </Box>
                </Box>

                {/* Actions (All elements vertically centered on one clean baseline) */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  {capabilities?.canEditProject && (
                    <Select
                      size="sm"
                      value={project.status || 'active'}
                      onChange={(_, val) => val && handleProjectStatusChange(project.id, val as string)}
                      sx={{
                        minWidth: 100,
                        bgcolor: linearTokens.colors.canvas,
                        borderColor: linearTokens.colors.borderSubtle,
                        color: linearTokens.colors.textSecondary,
                        fontSize: linearTokens.typography.fontSize.mini,
                      }}
                    >
                      <Option value="active">Active</Option>
                      <Option value="paused">Paused</Option>
                      <Option value="completed">Completed</Option>
                    </Select>
                  )}

                  {/* Overlapping Members Avatar Stack (no dropdown box) */}
                  {(() => {
                    const assignedMemberObjs = (project.memberIds || [])
                      .map((uid: string) => memberMap[uid] || selectableMembers.find((m) => m.uid === uid))
                      .filter(Boolean);
                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        {assignedMemberObjs.length > 0 && (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              '&:hover .member-stack-avatar': {
                                ml: '4px',
                                transform: 'translateY(-3px)',
                              },
                              '&:hover .member-stack-avatar:first-of-type': {
                                ml: 0,
                              },
                            }}
                          >
                            {assignedMemberObjs.slice(0, 5).map((m: any, idx: number) => {
                              const pos = m.jobTitle || m.job_title || m.UsersTitle;
                              const tooltipLabel = `${m.name || m.email}${pos ? ` · ${pos}` : ''}`;
                              return (
                                <Tooltip key={m.uid} title={tooltipLabel} placement="top">
                                  <Avatar
                                    className="member-stack-avatar"
                                    size="sm"
                                    src={m.avatarUrl || m.avatar_url || undefined}
                                    slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                                    sx={{
                                      width: 24,
                                      height: 24,
                                      fontSize: '10px',
                                      ml: idx === 0 ? 0 : '-8px',
                                      border: `2px solid ${linearTokens.colors.canvas}`,
                                      bgcolor: linearTokens.colors.buttonInvertBg,
                                      color: linearTokens.colors.textPrimary,
                                      cursor: 'pointer',
                                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                                      '&:hover': {
                                        zIndex: 10,
                                        transform: 'translateY(-4px) scale(1.08)',
                                      },
                                    }}
                                  >
                                    {(m.name || m.email || 'U').trim().charAt(0).toUpperCase()}
                                  </Avatar>
                                </Tooltip>
                              );
                            })}
                            {assignedMemberObjs.length > 5 && (
                              <Typography level="body-xs" sx={{ ml: 0.75, color: linearTokens.colors.textTertiary, fontSize: '10px' }}>
                                +{assignedMemberObjs.length - 5}
                              </Typography>
                            )}
                          </Box>
                        )}
                        {capabilities?.canEditProject && (
                          <Dropdown>
                            <Tooltip title="Manage project members" placement="top">
                              <MenuButton
                                slots={{ root: IconButton }}
                                slotProps={{
                                  root: {
                                    size: 'sm',
                                    variant: 'plain',
                                    sx: {
                                      width: 24,
                                      height: 24,
                                      minWidth: 24,
                                      minHeight: 24,
                                      borderRadius: '50%',
                                      bgcolor: linearTokens.colors.buttonSecondaryBg,
                                      color: linearTokens.colors.textTertiary,
                                      '&:hover': {
                                        bgcolor: linearTokens.colors.hover,
                                        color: linearTokens.colors.textPrimary,
                                      },
                                    },
                                  },
                                }}
                              >
                                <AddIcon sx={{ fontSize: 14 }} />
                              </MenuButton>
                            </Tooltip>
                            <Menu
                              placement="bottom-end"
                              sx={{
                                minWidth: 220,
                                bgcolor: linearTokens.colors.elevated,
                                border: `1px solid ${linearTokens.colors.borderMedium}`,
                                boxShadow: linearTokens.shadows.commandMenu,
                                p: 0.5,
                              }}
                            >
                              {selectableMembers.map((m) => {
                                const isAssigned = (project.memberIds || []).includes(m.uid);
                                const pos = m.jobTitle || m.job_title || m.UsersTitle;
                                return (
                                  <MenuItem
                                    key={m.uid}
                                    onClick={(e) => e.preventDefault()}
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: 1.5,
                                      cursor: 'default',
                                      borderRadius: linearTokens.radii.sm,
                                      color: linearTokens.colors.textPrimary,
                                      fontSize: linearTokens.typography.fontSize.mini,
                                      '&:hover': { bgcolor: linearTokens.colors.hover },
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                      <Avatar
                                        size="sm"
                                        src={m.avatarUrl || m.avatar_url || undefined}
                                        slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                                        sx={{ width: 20, height: 20, fontSize: '9px', bgcolor: linearTokens.colors.buttonInvertBg, color: linearTokens.colors.textPrimary }}
                                      >
                                        {(m.name || m.email || 'U').trim().charAt(0).toUpperCase()}
                                      </Avatar>
                                      <Box sx={{ minWidth: 0 }}>
                                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                                          {m.name || m.email}
                                        </Typography>
                                        {pos && (
                                          <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontSize: '10px' }}>
                                            {pos}
                                          </Typography>
                                        )}
                                      </Box>
                                    </Box>
                                    {isAssigned ? (
                                      <Button
                                        size="sm"
                                        variant="plain"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const current = project.memberIds || [];
                                          handleProjectMembersChange(
                                            project.id,
                                            current.filter((id: string) => id !== m.uid)
                                          );
                                        }}
                                        sx={{
                                          minHeight: 22,
                                          px: 1,
                                          fontSize: '11px',
                                          color: linearTokens.colors.severity.critical.color,
                                          bgcolor: linearTokens.colors.severity.critical.bg,
                                          '&:hover': {
                                            bgcolor: linearTokens.colors.severity.critical.color,
                                            color: linearTokens.colors.buttonPrimaryText,
                                          },
                                        }}
                                      >
                                        Remove
                                      </Button>
                                    ) : (
                                      <Button
                                        size="sm"
                                        variant="plain"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const current = project.memberIds || [];
                                          if (!current.includes(m.uid)) {
                                            handleProjectMembersChange(project.id, [...current, m.uid]);
                                          }
                                        }}
                                        sx={{
                                          minHeight: 22,
                                          px: 1,
                                          fontSize: '11px',
                                          color: linearTokens.colors.textPrimary,
                                          bgcolor: linearTokens.colors.buttonSecondaryBg,
                                          '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover },
                                        }}
                                      >
                                        Add
                                      </Button>
                                    )}
                                  </MenuItem>
                                );
                              })}
                            </Menu>
                          </Dropdown>
                        )}
                      </Box>
                    );
                  })()}
                  <Button
                    size="sm"
                    variant="plain"
                    startDecorator={<ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />}
                    onClick={() => onOpenProjectChannel && onOpenProjectChannel(project)}
                    sx={{
                      color: linearTokens.colors.textSecondary,
                      bgcolor: linearTokens.colors.buttonSecondaryBg,
                      fontSize: linearTokens.typography.fontSize.mini,
                      '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover, color: linearTokens.colors.textPrimary },
                    }}
                  >
                    Channel
                  </Button>
                  <Button
                    size="sm"
                    variant="plain"
                    startDecorator={<ViewKanbanOutlinedIcon sx={{ fontSize: 14 }} />}
                    onClick={() => onOpenProjectIssues && onOpenProjectIssues(project.id)}
                    sx={{
                      color: linearTokens.colors.textPrimary,
                      bgcolor: linearTokens.colors.active,
                      fontSize: linearTokens.typography.fontSize.mini,
                      '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover },
                    }}
                  >
                    Tasks ({projectIssues.length})
                  </Button>
                  {capabilities?.canEditProject && (
                    <Tooltip title="Delete Project">
                      <IconButton
                        size="sm"
                        variant="plain"
                        onClick={() => setProjectToDelete({ id: project.id, name: project.name || 'this project' })}
                        sx={{
                          color: linearTokens.colors.textMuted,
                          '&:hover': {
                            color: linearTokens.colors.severity.critical.color,
                            bgcolor: linearTokens.colors.hover,
                          },
                        }}
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {/* New Project Modal */}
      <Modal open={showNewModal} onClose={() => setShowNewModal(false)}>
        <ModalDialog
          sx={{
            width: '440px',
            maxWidth: '94vw',
            bgcolor: linearTokens.colors.elevated,
            border: `1px solid ${linearTokens.colors.borderMedium}`,
            borderRadius: linearTokens.radii.lg,
            p: 2.5,
          }}
        >
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 1.5 }}>
            Create Project
          </Typography>
          <form onSubmit={handleCreateProject}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Project Name
                </Typography>
                <Input
                  autoFocus
                  placeholder="Project name (e.g. Mobile App v2)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  sx={{
                    bgcolor: linearTokens.colors.subtle,
                    borderColor: linearTokens.colors.borderSubtle,
                    color: linearTokens.colors.textPrimary,
                  }}
                />
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Goal / Scope
                </Typography>
                <Textarea
                  minRows={2}
                  placeholder="Short goal or scope..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  sx={{
                    bgcolor: linearTokens.colors.subtle,
                    borderColor: linearTokens.colors.borderSubtle,
                    color: linearTokens.colors.textSecondary,
                  }}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {!initialDepartmentId && (
                  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                      Team
                    </Typography>
                    <Select
                      size="sm"
                      placeholder="Team"
                      value={newDeptId || null}
                      onChange={(_, val) => setNewDeptId(val || '')}
                      sx={{
                        width: '100%',
                        bgcolor: linearTokens.colors.subtle,
                        borderColor: linearTokens.colors.borderSubtle,
                        color: linearTokens.colors.textSecondary,
                      }}
                    >
                      {capabilities?.isManager && <Option value="">No team</Option>}
                      {creatableDepartments.map((d) => (
                        <Option key={d.id} value={d.id}>{d.name}</Option>
                      ))}
                    </Select>
                  </Box>
                )}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                    Project Lead
                  </Typography>
                  <Select
                    size="sm"
                    placeholder="Project Lead"
                    value={newLeadId || null}
                    onChange={(_, val) => {
                      const leadUid = val || '';
                      setNewLeadId(leadUid);
                      if (leadUid) {
                        setNewMemberIds((prev) => (prev.includes(leadUid) ? prev : [...prev, leadUid]));
                      }
                    }}
                    sx={{
                      width: '100%',
                      bgcolor: linearTokens.colors.subtle,
                      borderColor: linearTokens.colors.borderSubtle,
                      color: linearTokens.colors.textSecondary,
                    }}
                  >
                    <Option value="">Default (You)</Option>
                    {members.map((m) => {
                      const pos = m.jobTitle || m.job_title || m.UsersTitle;
                      return (
                        <Option key={m.uid} value={m.uid}>
                          {m.name || m.email}{pos ? ` · ${pos}` : ''}
                        </Option>
                      );
                    })}
                  </Select>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, fontWeight: 500 }}>
                  Assign Members
                </Typography>
                <Select
                  size="sm"
                  placeholder="Assign Team Member to Project..."
                  value={null}
                  onChange={(_, val) => {
                    const uid = val as string;
                    if (uid && !newMemberIds.includes(uid)) {
                      setNewMemberIds([...newMemberIds, uid]);
                    }
                  }}
                  sx={{
                    bgcolor: linearTokens.colors.subtle,
                    borderColor: linearTokens.colors.borderSubtle,
                    color: linearTokens.colors.textSecondary,
                  }}
                >
                  {members
                    .filter((m) => !newMemberIds.includes(m.uid))
                    .map((m) => {
                      const pos = m.jobTitle || m.job_title || m.UsersTitle;
                      return (
                        <Option key={m.uid} value={m.uid}>
                          {m.name || m.email}{pos ? ` · ${pos}` : ''}
                        </Option>
                      );
                    })}
                </Select>
              </Box>
              {newMemberIds.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {newMemberIds.map((uid) => {
                    const m = memberMap[uid];
                    const pos = m?.jobTitle || m?.job_title || m?.UsersTitle;
                    return (
                      <Chip
                        key={uid}
                        size="sm"
                        onClick={() => setNewMemberIds(newMemberIds.filter((id) => id !== uid))}
                        sx={{
                          bgcolor: linearTokens.colors.active,
                          color: linearTokens.colors.textPrimary,
                          fontSize: linearTokens.typography.fontSize.micro,
                          cursor: 'pointer',
                          '&:hover': { bgcolor: linearTokens.colors.hover },
                        }}
                      >
                        {m ? `${m.name || m.email}${pos ? ` · ${pos}` : ''}` : uid} ×
                      </Chip>
                    );
                  })}
                </Box>
              )}
              {!initialDepartmentId && departments.length === 0 && onOpenCreateTeam && (
                <Typography {...pressable()}
                  level="body-xs"
                  onClick={() => {
                    setShowNewModal(false);
                    onOpenCreateTeam();
                  }}
                  sx={{
                    color: linearTokens.colors.textSecondary,
                    cursor: 'pointer',
                    '&:hover': { color: linearTokens.colors.textPrimary },
                  }}
                >
                  No teams yet — + Create a Team first
                </Typography>
              )}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
                <Button
                  size="sm"
                  variant="plain"
                  color="neutral"
                  onClick={() => setShowNewModal(false)}
                  sx={{
                    color: linearTokens.colors.textTertiary,
                    '&:hover': {
                      color: linearTokens.colors.textPrimary,
                      bgcolor: linearTokens.colors.hover,
                    },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  disabled={!newName.trim() || creating}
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
                  {creating ? 'Creating...' : 'Create Project'}
                </Button>
              </Box>
            </Box>
          </form>
        </ModalDialog>
      </Modal>

      {/* Rename Project Modal */}
      <Modal open={Boolean(projectToRename)} onClose={() => !renamingProject && setProjectToRename(null)}>
        <ModalDialog
          component="form"
          onSubmit={confirmRenameProject}
          sx={{
            width: 400,
            maxWidth: '92vw',
            p: 2.5,
            bgcolor: linearTokens.colors.surface,
            border: `1px solid ${linearTokens.colors.borderMedium}`,
            boxShadow: linearTokens.shadows.commandMenu,
          }}
        >
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.5 }}>
            Rename Project
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2 }}>
            Update the name for <Box component="span" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>{projectToRename?.name}</Box>.
          </Typography>
          <Input
            autoFocus
            placeholder="Project name"
            value={renameProjectValue}
            onChange={(e) => setRenameProjectValue(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              size="sm"
              variant="plain"
              disabled={renamingProject}
              onClick={() => setProjectToRename(null)}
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
              type="submit"
              disabled={!renameProjectValue.trim() || renamingProject}
              sx={{
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
              }}
            >
              {renamingProject ? 'Saving...' : 'Save Name'}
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
        <ConfirmTarget>{projectToDelete?.name}</ConfirmTarget> will be deleted, along with its channel messages. Its issues stay but won't belong to a project. This can't be undone.
      </ConfirmDialog>
    </Box>
  );
}

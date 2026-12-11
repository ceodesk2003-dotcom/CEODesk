'use client';


import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Button,
  Modal,
  ModalDialog,
  ModalClose,
  Input,
  Tooltip,
} from '@mui/joy';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AddIcon from '@mui/icons-material/Add';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import { linearTokens } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { inviteRoleOptions, useBulkInvite } from '../invite/useBulkInvite';
import ConfirmDialog, { ConfirmTarget } from '../ConfirmDialog';
import { InviteLinksList, InviteRowsEditor, InviteSummaryMessage } from '../invite/InviteRows';
import { useToast } from '../../contexts/ToastContext';
import {
  updateMemberTeams,
  setTeamLead,
  createNotification,
} from '../../lib/supabaseService';
import Chat from '../Chat';
import ProjectsView from './ProjectsView';
import IssueDetailDrawer from './IssueDetailDrawer';
import QuickIssueModal from './QuickIssueModal';
import { pressable } from '@/lib/a11y';

interface TeamWorkspaceViewProps {
  department: any;
  initialTab?: 'overview' | 'projects' | 'channel' | 'tasks';
  onTabChange?: (tab: 'overview' | 'projects' | 'channel' | 'tasks') => void;
  departments?: any[];
  members?: any[];
  projects?: any[];
  issues?: any[];
  onOpenProjectIssues?: (projectId: string) => void;
  onOpenProjectChannel?: (project: any) => void;
  onOpenMembers?: () => void;
  onRefreshMembers?: () => Promise<void> | void;
  onIssueDeleted?: (issueId: string) => void;
}

export default function TeamWorkspaceView({
  department,
  initialTab = 'overview',
  onTabChange,
  departments = [],
  members = [],
  projects = [],
  issues = [],
  onOpenProjectIssues,
  onOpenProjectChannel,
  onOpenMembers,
  onRefreshMembers,
  onIssueDeleted,
}: TeamWorkspaceViewProps) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'channel' | 'tasks'>(initialTab);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [quickModalType, setQuickModalType] = useState<'feature' | 'bug' | 'todo'>('todo');
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [addingUid, setAddingUid] = useState<string | null>(null);
  const currentUid = currentUser?.uid || currentUser?.id;
  // Only the workspace owner (the CEO) may invite CEOs and team leads (enforced in the database too).
  // Managers run every team; leads run the teams they lead (the database enforces both).
  const isManager = Boolean(capabilities?.isManager);
  const canRunThisTeam = Boolean(capabilities?.canRunTeam?.(department?.id));
  const roleOptions = inviteRoleOptions(capabilities);
  const [teamBusyUid, setTeamBusyUid] = useState<string | null>(null);
  const [removeFromTeam, setRemoveFromTeam] = useState<{ uid: string; name: string } | null>(null);
  const teamInvite = useBulkInvite({
    workspaceId: currentWorkspace?.id,
    invitedBy: currentUid,
    fixedDepartmentIds: department?.id ? [department.id] : [],
  });

  const selectedIssue = useMemo(
    () => issues.find((i) => i.id === selectedIssueId) || null,
    [issues, selectedIssueId]
  );

  const selectTab = (tab: 'overview' | 'projects' | 'channel' | 'tasks') => {
    setActiveTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, department?.id]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => {
      map[m.uid] = m;
    });
    return map;
  }, [members]);

  const teamMembers = useMemo(() => {
    if (!department?.id) return [];
    return members.filter((m) =>
      (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(department.id)
    );
  }, [members, department?.id]);

  const teamProjects = useMemo(() => {
    if (!department?.id) return [];
    return projects.filter((p) => p.department_id === department.id);
  }, [projects, department?.id]);

  const teamIssues = useMemo(() => {
    if (!department?.id) return [];
    const teamProjectIds = new Set(teamProjects.map((p) => p.id));
    return issues.filter(
      (i) => i.department_id === department.id || (i.project_id && teamProjectIds.has(i.project_id))
    );
  }, [issues, department?.id, teamProjects]);

  const completedCount = teamIssues.filter((i) => i.status === 'done').length;

  const allNonTeamMembers = useMemo(() => {
    if (!department?.id) return [];
    return members.filter(
      (m) => !(m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(department.id)
    );
  }, [members, department?.id]);

  const nonTeamMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return allNonTeamMembers;
    return allNonTeamMembers.filter(
      (m) => (m.name || '').toLowerCase().includes(q) || (m.email || '').toLowerCase().includes(q)
    );
  }, [allNonTeamMembers, memberSearch]);

  const handleAddExistingMember = async (member: any) => {
    if (!currentWorkspace?.id || !department?.id || addingUid) return;
    setAddingUid(member.uid);
    try {
      await updateMemberTeams(currentWorkspace.id, member.uid, { add: [department.id] });
      const actorName = currentUser?.name || currentUser?.email || 'Admin';
      createNotification({
        workspaceId: currentWorkspace.id,
        userId: member.uid,
        actorId: currentUser?.uid || currentUser?.id || null,
        type: 'team_added',
        title: `${actorName} added you to team ${department.name}`,
        body: `You can now access ${department.name}'s projects, tasks, and channel.`,
        targetView: 'teamview',
        targetId: department.id,
      }).catch(console.error);
      if (onRefreshMembers) await onRefreshMembers();
    } catch (err) {
      toast.error(err, `Couldn't add ${member.name || 'this member'} to ${department.name}.`);
    } finally {
      setAddingUid(null);
    }
  };

  const toggleLead = async (member: any, makeLead: boolean) => {
    if (!currentWorkspace?.id || !department?.id) return;
    setTeamBusyUid(member.uid);
    try {
      await setTeamLead(currentWorkspace.id, department.id, member.uid, makeLead);
      toast.success(
        makeLead
          ? `${member.name || member.email} now leads ${department.name}.`
          : `${member.name || member.email} no longer leads ${department.name}.`
      );
      if (onRefreshMembers) await onRefreshMembers();
    } catch (err) {
      toast.error(err, makeLead ? "Couldn't make them a team lead." : "Couldn't remove them as team lead.");
    } finally {
      setTeamBusyUid(null);
    }
  };

  const confirmRemoveFromTeam = async () => {
    if (!currentWorkspace?.id || !department?.id || !removeFromTeam) return;
    const { uid, name } = removeFromTeam;
    setTeamBusyUid(uid);
    try {
      await updateMemberTeams(currentWorkspace.id, uid, { remove: [department.id] });
      toast.success(`${name} removed from ${department.name}.`);
      setRemoveFromTeam(null);
      if (onRefreshMembers) await onRefreshMembers();
    } catch (err) {
      toast.error(err, `Couldn't remove ${name} from ${department.name}.`);
    } finally {
      setTeamBusyUid(null);
    }
  };

  const handleSendTeamInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!department) return;
    const count = teamInvite.filledCount;
    const allEmailed = await teamInvite.send({
      subject: `You’re invited to join the ${department.name} team on CEODesk!`,
      body: `Hey {name}, We would love for you to join the ${department.name} team as {Position} in {workspace}.`,
    });
    if (allEmailed) {
      toast.success(
        `${count === 1 ? 'Invitation' : `${count} invitations`} sent. They'll join ${department.name} when they sign up.`
      );
    }
  };

  if (!department) {
    return (
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: linearTokens.colors.canvas }}>
        <Typography level="body-sm" sx={{ color: linearTokens.colors.textMuted }}>
          Select a team from the sidebar.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', bgcolor: linearTokens.colors.canvas }}>
      {/* Team Header & Tabs */}
      <Box
        sx={{
          px: 3,
          py: 1.5,
          borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
          bgcolor: linearTokens.colors.surface,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
            {department.name}
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
            {teamMembers.length} {teamMembers.length === 1 ? 'member' : 'members'} · {teamProjects.length}{' '}
            {teamProjects.length === 1 ? 'project' : 'projects'} · {completedCount}/{teamIssues.length} tasks done
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            bgcolor: linearTokens.colors.canvas,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            borderRadius: linearTokens.radii.sm,
            p: 0.25,
          }}
        >
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'projects', label: `Projects (${teamProjects.length})` },
            { id: 'tasks', label: `Tasks (${teamIssues.length})` },
            { id: 'channel', label: 'Channel' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                size="sm"
                variant="plain"
                onClick={() => selectTab(tab.id as any)}
                sx={{
                  fontSize: linearTokens.typography.fontSize.mini,
                  minHeight: 26,
                  px: 1.5,
                  borderRadius: linearTokens.radii.xs,
                  bgcolor: active ? linearTokens.colors.active : 'transparent',
                  color: active ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
                  '&:hover': {
                    bgcolor: active ? linearTokens.colors.active : linearTokens.colors.hover,
                    color: linearTokens.colors.textPrimary,
                  },
                }}
              >
                {tab.label}
              </Button>
            );
          })}
        </Box>
      </Box>

      {/* Tab Body */}
      {activeTab === 'channel' ? (
        <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Chat department={department} workspaceId={currentWorkspace?.id} />
        </Box>
      ) : activeTab === 'projects' ? (
        <ProjectsView
          projects={projects}
          departments={departments}
          members={members}
          externalIssues={issues}
          initialDepartmentId={department.id}
          onOpenProjectIssues={onOpenProjectIssues}
          onOpenProjectChannel={onOpenProjectChannel}
        />
      ) : (
        <Box sx={{ flex: 1, overflowY: 'auto', p: 3 }}>
          <Box sx={{ maxWidth: 920, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3.5 }}>
            {activeTab === 'overview' && (
              <>
                {/* 1. Team Members & Roles */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.25 }}>
                    <Typography level="title-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                      Members & Roles ({teamMembers.length})
                    </Typography>
                    {canRunThisTeam && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Button
                          size="sm"
                          startDecorator={<AddIcon sx={{ fontSize: 14 }} />}
                          onClick={() => {
                            teamInvite.reset();
                            setMemberSearch('');
                            setInviteModalOpen(true);
                          }}
                          sx={{
                            bgcolor: linearTokens.colors.buttonPrimaryBg,
                            color: linearTokens.colors.buttonPrimaryText,
                            fontSize: linearTokens.typography.fontSize.micro,
                            fontWeight: 600,
                            minHeight: 24,
                            '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                          }}
                        >
                          Add or invite
                        </Button>
                        {isManager && onOpenMembers && (
                          <Button
                            size="sm"
                            variant="plain"
                            onClick={onOpenMembers}
                            sx={{
                              color: linearTokens.colors.textSecondary,
                              bgcolor: linearTokens.colors.subtle,
                              border: `1px solid ${linearTokens.colors.borderSubtle}`,
                              fontSize: linearTokens.typography.fontSize.micro,
                              minHeight: 24,
                              '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
                            }}
                          >
                            Manage everyone
                          </Button>
                        )}
                      </Box>
                    )}
                  </Box>

                  {teamMembers.length === 0 ? (
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 1 }}>
                      No members assigned to {department.name} yet.
                    </Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      {teamMembers.map((m) => {
                        const myAssignedTasks = teamIssues.filter((i) => i.assignee_id === m.uid);
                        const myDoneTasks = myAssignedTasks.filter((i) => i.status === 'done').length;
                        const isLeadHere = (m.leadDepartmentIds || []).includes(department.id);
                        return (
                          <Box
                            key={m.uid}
                            sx={{
                              px: 1,
                              py: 1.25,
                              borderRadius: linearTokens.radii.sm,
                              bgcolor: linearTokens.colors.cardSurface,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 1.5,
                              flexWrap: 'wrap',
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                              <Avatar
                                size="sm"
                                src={m.avatarUrl || m.avatar_url || undefined}
                                slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                                sx={{
                                  width: 26,
                                  height: 26,
                                  fontSize: linearTokens.typography.fontSize.micro,
                                  bgcolor: linearTokens.colors.buttonInvertBg,
                                  color: linearTokens.colors.textPrimary,
                                }}
                              >
                                {(m.name || m.email || 'U').substring(0, 2).toUpperCase()}
                              </Avatar>
                              <Box>
                                <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                                  {m.name || m.email} {m.uid === currentUid && '(You)'}
                                </Typography>
                                <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                                  {m.email}
                                </Typography>
                              </Box>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, minWidth: 130, textAlign: 'right' }}>
                                {m.UsersTitle || m.jobTitle || 'Member'}
                              </Typography>
                              <Box sx={{ minWidth: 88, display: 'flex', justifyContent: 'center' }}>
                                <Chip
                                  size="sm"
                                  sx={{
                                    bgcolor: linearTokens.colors.active,
                                    color: linearTokens.colors.textPrimary,
                                    fontSize: linearTokens.typography.fontSize.micro,
                                  }}
                                >
                                  {m.role === 'ceo' ? 'CEO' : m.role === 'admin' ? 'Admin' : isLeadHere ? 'Team lead' : 'Member'}
                                </Chip>
                              </Box>
                              <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, minWidth: 72, textAlign: 'right' }}>
                                {myDoneTasks}/{myAssignedTasks.length} done
                              </Typography>
                              {canRunThisTeam && m.uid !== currentUid && (
                                <Box sx={{ display: 'flex', gap: 0.5, minWidth: 190, justifyContent: 'flex-end' }}>
                                  {isManager && (
                                    <Button
                                      size="sm"
                                      variant="plain"
                                      disabled={teamBusyUid === m.uid}
                                      onClick={() => toggleLead(m, !isLeadHere)}
                                      sx={teamActionSx}
                                    >
                                      {isLeadHere ? 'Remove lead' : 'Make lead'}
                                    </Button>
                                  )}
                                  {/* Leads can remove members of their team, but not other leads. */}
                                  {(isManager || !isLeadHere) && (
                                    <Button
                                      size="sm"
                                      variant="plain"
                                      disabled={teamBusyUid === m.uid}
                                      onClick={() => setRemoveFromTeam({ uid: m.uid, name: m.name || m.email || 'this person' })}
                                      sx={{ ...teamActionSx, '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.severity.critical.color } }}
                                    >
                                      Remove from team
                                    </Button>
                                  )}
                                </Box>
                              )}
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                </Box>

                {/* 2. Team Projects */}
                <Box>
                  <Typography level="title-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 1.25 }}>
                    Projects ({teamProjects.length})
                  </Typography>
                  {teamProjects.length === 0 ? (
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 1 }}>
                      No projects under {department.name} yet.
                    </Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      {teamProjects.map((proj) => {
                        const projIssues = teamIssues.filter((i) => i.project_id === proj.id);
                        const projDone = projIssues.filter((i) => i.status === 'done').length;
                        return (
                          <Box
                            key={proj.id}
                            sx={{
                              px: 1,
                              py: 1.25,
                              borderRadius: linearTokens.radii.sm,
                              bgcolor: linearTokens.colors.cardSurface,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 2,
                            }}
                          >
                            <Box>
                              <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                                {proj.name}
                              </Typography>
                              <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                                {(proj.memberIds || []).length} assigned · {projDone}/{projIssues.length} tasks done
                              </Typography>
                            </Box>
                            {onOpenProjectIssues && (
                              <Button
                                size="sm"
                                variant="plain"
                                startDecorator={<ViewKanbanOutlinedIcon sx={{ fontSize: 14 }} />}
                                onClick={() => onOpenProjectIssues(proj.id)}
                                sx={{
                                  bgcolor: linearTokens.colors.active,
                                  color: linearTokens.colors.textPrimary,
                                  fontSize: linearTokens.typography.fontSize.mini,
                                  '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover },
                                }}
                              >
                                View Tasks
                              </Button>
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                </Box>
              </>
            )}

            {/* 3. Team Tasks & Completion Status (Shown in both Overview and Tasks tab) */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.25, gap: 1, flexWrap: 'wrap' }}>
                <Typography level="title-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                  Tasks & Ownership ({teamIssues.length})
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {capabilities?.canCreateIssue && (
                    <>
                      <Button
                        size="sm"
                        variant="plain"
                        startDecorator={<BugReportOutlinedIcon sx={{ fontSize: 14 }} />}
                        onClick={() => {
                          setQuickModalType('bug');
                          setQuickModalOpen(true);
                        }}
                        sx={{
                          bgcolor: linearTokens.colors.severity.critical.bg,
                          color: linearTokens.colors.severity.critical.color,
                          fontSize: linearTokens.typography.fontSize.micro,
                          minHeight: 24,
                          '&:hover': { bgcolor: linearTokens.colors.hover },
                        }}
                      >
                        Report Error
                      </Button>
                      <Button
                        size="sm"
                        startDecorator={<AddIcon sx={{ fontSize: 14 }} />}
                        onClick={() => {
                          setQuickModalType('todo');
                          setQuickModalOpen(true);
                        }}
                        sx={{
                          bgcolor: linearTokens.colors.buttonPrimaryBg,
                          color: linearTokens.colors.buttonPrimaryText,
                          fontSize: linearTokens.typography.fontSize.micro,
                          fontWeight: 600,
                          minHeight: 24,
                          '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                        }}
                      >
                        New Task
                      </Button>
                    </>
                  )}
                  {activeTab === 'overview' && (
                    <Button
                      size="sm"
                      variant="plain"
                      startDecorator={<ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />}
                      onClick={() => selectTab('channel')}
                      sx={{
                        color: linearTokens.colors.textSecondary,
                        bgcolor: linearTokens.colors.subtle,
                        border: `1px solid ${linearTokens.colors.borderSubtle}`,
                        fontSize: linearTokens.typography.fontSize.micro,
                        minHeight: 24,
                        '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
                      }}
                    >
                      Open #{department.name.toLowerCase()}
                    </Button>
                  )}
                </Box>
              </Box>

              {teamIssues.length === 0 ? (
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 1 }}>
                  No tasks or errors logged for {department.name} yet.
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  {/* Column Headers */}
                  <Box
                    sx={{
                      px: 1,
                      py: 0.85,
                      bgcolor: linearTokens.colors.canvas,
                      display: { xs: 'none', sm: 'flex' },
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <Typography level="body-xs" sx={{ width: 64, flexShrink: 0, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      ID
                    </Typography>
                    <Typography level="body-xs" sx={{ width: 64, flexShrink: 0, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      Type
                    </Typography>
                    <Typography level="body-xs" sx={{ flex: 1, minWidth: 160, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      Task / Issue
                    </Typography>
                    <Typography level="body-xs" sx={{ minWidth: 140, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      Assigned To
                    </Typography>
                    <Typography level="body-xs" sx={{ minWidth: 130, display: { xs: 'none', md: 'block' }, color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      Assigned By
                    </Typography>
                    <Typography level="body-xs" sx={{ minWidth: 88, textAlign: 'right', color: linearTokens.colors.textMuted, fontSize: '10px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      Status
                    </Typography>
                  </Box>
                  {teamIssues.map((issue, idx) => {
                    const owner = issue.assignee_id ? memberMap[issue.assignee_id] : null;
                    const creatorId = issue.reporter_id || issue.created_by;
                    const creator = creatorId ? memberMap[creatorId] : null;
                    const statusToken = linearTokens.colors.status[issue.status] || linearTokens.colors.status.todo;
                    const typeToken = linearTokens.colors.issueType[issue.issue_type] || linearTokens.colors.issueType.feature;
                    const isFinished = issue.status === 'done';

                    return (
                      <Box key={issue.id}
                        {...pressable()}
                        onClick={() => setSelectedIssueId(issue.id)}
                        sx={{
                          px: 1,
                          py: 1.25,
                          borderRadius: linearTokens.radii.sm,
                          bgcolor: issue.id === selectedIssueId ? linearTokens.colors.active : linearTokens.colors.cardSurface,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          flexWrap: 'wrap',
                          cursor: 'pointer',
                          '&:hover': { bgcolor: linearTokens.colors.hover },
                        }}
                      >
                        <Typography
                          level="body-xs"
                          sx={{
                            fontFamily: linearTokens.typography.monoFont,
                            color: linearTokens.colors.textMuted,
                            width: 64,
                            flexShrink: 0,
                          }}
                        >
                          {issue.issue_key}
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

                        <Typography
                          level="body-sm"
                          sx={{
                            flex: 1,
                            minWidth: 160,
                            color: isFinished ? linearTokens.colors.textTertiary : linearTokens.colors.textPrimary,
                            textDecoration: isFinished ? 'line-through' : 'none',
                            fontWeight: 500,
                          }}
                        >
                          {issue.title}
                        </Typography>

                        {/* Who has taken the job / been assigned */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 140 }}>
                          {owner ? (
                            <Tooltip
                              title={owner.jobTitle || owner.job_title || owner.UsersTitle || ''}
                              placement="top"
                              disableHoverListener={!(owner.jobTitle || owner.job_title || owner.UsersTitle)}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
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
                                <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                                  {owner.name || owner.email}
                                </Typography>
                              </Box>
                            </Tooltip>
                          ) : (
                            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                              Unassigned
                            </Typography>
                          )}
                        </Box>

                        {/* Who assigned / created it */}
                        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.75, minWidth: 130 }}>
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
                                <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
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

                        {/* Did they finish it? */}
                        <Chip
                          size="sm"
                          startDecorator={isFinished ? <CheckCircleOutlineIcon sx={{ fontSize: 13 }} /> : undefined}
                          sx={{
                            bgcolor: statusToken.bg,
                            color: statusToken.color,
                            fontSize: linearTokens.typography.fontSize.micro,
                            fontWeight: 600,
                            borderRadius: linearTokens.radii.r4,
                            minWidth: 88,
                            justifyContent: 'center',
                          }}
                        >
                          {isFinished ? 'Finished' : statusToken.label}
                        </Chip>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      )}

      {selectedIssue && (
        <IssueDetailDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssueId(null)}
          onDeleted={(deletedId) => {
            setSelectedIssueId(null);
            if (onIssueDeleted) onIssueDeleted(deletedId);
          }}
          projects={projects}
          departments={departments}
          members={members}
        />
      )}

      <QuickIssueModal
        open={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
        defaultType={quickModalType}
        defaultDepartmentId={department?.id || null}
        projects={teamProjects}
        departments={departments}
        members={teamMembers.length > 0 ? teamMembers : members}
      />

      <ConfirmDialog
        open={Boolean(removeFromTeam)}
        title={`Remove from ${department.name}?`}
        confirmLabel="Remove from team"
        busyLabel="Removing…"
        busy={Boolean(removeFromTeam && teamBusyUid === removeFromTeam.uid)}
        onConfirm={confirmRemoveFromTeam}
        onCancel={() => setRemoveFromTeam(null)}
      >
        <ConfirmTarget>{removeFromTeam?.name}</ConfirmTarget> will leave {department.name} but stay in the workspace
        and their other teams. Their issues stay.
      </ConfirmDialog>

      {/* Add Existing Member or Invite to Team Modal */}
      <Modal open={inviteModalOpen} onClose={() => !teamInvite.sending && setInviteModalOpen(false)}>
        <ModalDialog
          sx={{
            width: 820,
            maxWidth: '94vw',
            maxHeight: '90vh',
            overflowY: 'auto',
            p: 2.5,
            gap: 2,
          }}
        >
          <ModalClose sx={{ color: linearTokens.colors.textTertiary }} />
          <Box>
            <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
              Add or Invite to {department.name}
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
              Add an existing workspace member or invite someone new directly into {department.name}.
            </Typography>
          </Box>

          {/* Existing Workspace Members not yet in this team */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, fontWeight: 600 }}>
              WORKSPACE MEMBERS ({allNonTeamMembers.length})
            </Typography>
            {allNonTeamMembers.length > 5 && (
              <Input
                size="sm"
                placeholder="Search existing members..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
              />
            )}
            {allNonTeamMembers.length === 0 ? (
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 0.5 }}>
                All workspace members are already in {department.name}.
              </Typography>
            ) : nonTeamMembers.length === 0 ? (
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 0.5 }}>
                No matching members found.
              </Typography>
            ) : (
              <Box sx={{ maxHeight: 200, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                {nonTeamMembers.map((m) => (
                  <Box
                    key={m.uid}
                    sx={{
                      px: 1.5,
                      py: 0.9,
                      bgcolor: linearTokens.colors.subtle,
                      border: `1px solid ${linearTokens.colors.borderSubtle}`,
                      borderRadius: linearTokens.radii.sm,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, flex: 1 }}>
                      <Avatar
                        size="sm"
                        src={m.avatarUrl || m.avatar_url || undefined}
                        slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: linearTokens.typography.fontSize.micro,
                          bgcolor: linearTokens.colors.buttonInvertBg,
                          color: linearTokens.colors.textPrimary,
                          flexShrink: 0,
                        }}
                      >
                        {(m.name || m.email || 'U').trim().charAt(0).toUpperCase()}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                          <Typography
                            level="body-xs"
                            sx={{
                              color: linearTokens.colors.textPrimary,
                              fontWeight: 500,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {m.name || m.email}
                          </Typography>
                          {(m.jobTitle || m.job_title) && (
                            <Typography
                              level="body-xs"
                              sx={{
                                color: linearTokens.colors.textTertiary,
                                fontSize: linearTokens.typography.fontSize.micro,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              · {m.jobTitle || m.job_title}
                            </Typography>
                          )}
                        </Box>
                        <Typography
                          level="body-xs"
                          sx={{
                            color: linearTokens.colors.textMuted,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {m.email}
                        </Typography>
                      </Box>
                    </Box>
                    <Button
                      size="sm"
                      disabled={addingUid === m.uid}
                      onClick={() => handleAddExistingMember(m)}
                      sx={{
                        bgcolor: linearTokens.colors.active,
                        color: linearTokens.colors.textPrimary,
                        fontSize: linearTokens.typography.fontSize.micro,
                        minHeight: 24,
                        '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover },
                      }}
                    >
                      {addingUid === m.uid ? 'Adding...' : 'Add to Team'}
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          {/* Invite by email: they join the workspace and this team when they sign up. */}
          <Box
            component="form"
            noValidate
            onSubmit={handleSendTeamInvite}
            sx={{
              pt: 1.5,
              borderTop: `1px solid ${linearTokens.colors.borderSubtle}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
            }}
          >
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, fontWeight: 600 }}>
              Not in the list? Invite by email
            </Typography>
            <InviteSummaryMessage summary={teamInvite.summary} />
            <InviteLinksList results={teamInvite.results} />
            <InviteRowsEditor
              rows={teamInvite.rows}
              disabled={teamInvite.sending}
              roleOptions={roleOptions}
              onUpdate={teamInvite.updateRow}
              onAdd={teamInvite.addRow}
              onRemove={teamInvite.removeRow}
              onPasteEmails={teamInvite.pasteEmails}
              footerExtra={
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    type="button"
                    size="sm"
                    variant="plain"
                    color="neutral"
                    disabled={teamInvite.sending}
                    onClick={() => setInviteModalOpen(false)}
                    sx={{ color: linearTokens.colors.textTertiary }}
                  >
                    Close
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    loading={teamInvite.sending}
                    disabled={teamInvite.filledCount === 0}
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
                    {teamInvite.filledCount > 1
                      ? `Invite ${teamInvite.filledCount} people to ${department.name}`
                      : `Invite to ${department.name}`}
                  </Button>
                </Box>
              }
            />
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
  );
}

const teamActionSx = {
  minHeight: 24,
  px: 1,
  fontSize: linearTokens.typography.fontSize.micro,
  fontWeight: 500,
  color: linearTokens.colors.textTertiary,
  '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
};

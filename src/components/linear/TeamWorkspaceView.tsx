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
  Select,
  Option,
  Tooltip,
} from '@mui/joy';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AddIcon from '@mui/icons-material/Add';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import { linearTokens } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  setTeammateDepartments,
  createInvitation,
  createNotification,
  buildInviteLink,
} from '../../lib/supabaseService';
import Chat from '../Chat';
import ProjectsView from './ProjectsView';
import IssueDetailDrawer from './IssueDetailDrawer';
import QuickIssueModal from './QuickIssueModal';
import { pressable } from '@/lib/a11y';
import { readJson } from '@/lib/utils';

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
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePosition, setInvitePosition] = useState('');
  const [inviteRole, setInviteRole] = useState<'ceo' | 'admin' | 'member'>('member');
  const [inviting, setInviting] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const currentUid = currentUser?.uid || currentUser?.id;
  // Only the workspace CEO or creator may invite CEOs and team leads (enforced in the database too).
  const canInviteLeads = Boolean(
    currentUid && (currentWorkspace?.CeoUid === currentUid || currentWorkspace?.createdByUid === currentUid)
  );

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
      const existingIds: string[] = member.departmentIds || (member.departmentId ? [member.departmentId] : []);
      await setTeammateDepartments(currentWorkspace.id, member.uid, [...existingIds, department.id]);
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

  const handleSendTeamInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !currentWorkspace?.id || !department?.id || inviting) return;
    setInviting(true);
    setInviteFeedback(null);
    setCopied(false);
    try {
      const wsName = currentWorkspace?.companyName || currentWorkspace?.name || 'CEODesk';
      const pos = invitePosition.trim() || 'Team Member';
      const invitation = await createInvitation({
        workspaceId: currentWorkspace.id,
        email: inviteEmail.trim(),
        jobTitle: pos,
        role: inviteRole,
        departmentIds: [department.id],
        invitedBy: currentUid || null,
      });
      const link = buildInviteLink(invitation.token);

      const recipientName = inviteEmail.includes('@') ? inviteEmail.split('@')[0] : inviteEmail.trim();
      const response = await fetch('/api/send-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: inviteEmail.trim(),
          teamName: wsName,
          inviteLink: link,
          position: pos,
          subject: wsName.toLowerCase() === 'ceodesk' ? `You’re invited to join ${department.name} on CEODesk!` : `You’re invited to join ${wsName} on CEODesk!`,
          body: `Hey ${recipientName}, We would love for you to join the ${department.name} team as ${pos} in ${wsName}.`,
        }),
      });
      const data = await readJson(response);
      setInviteLink(link);
      if (response.ok && data.sent !== false) {
        setInviteFeedback({ type: 'success', message: `Invite sent! They will automatically join ${department.name} on signup.` });
        setInviteEmail('');
        setInvitePosition('');
      } else {
        setInviteFeedback({
          type: 'info',
          message: `Invite saved for ${department.name}. Copy the link below to share directly.`,
        });
      }
    } catch (err: any) {
      setInviteFeedback({ type: 'error', message: err?.message || 'Failed to send invite.' });
    } finally {
      setInviting(false);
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
                    {capabilities?.canManageWorkspace && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Button
                          size="sm"
                          startDecorator={<AddIcon sx={{ fontSize: 14 }} />}
                          onClick={() => {
                            setInviteFeedback(null);
                            setInviteLink('');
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
                          Invite Member
                        </Button>
                        {onOpenMembers && (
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
                            Manage All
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
                                  {m.role === 'ceo' ? 'CEO' : m.role === 'admin' ? 'Team Lead' : 'Member'}
                                </Chip>
                              </Box>
                              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, minWidth: 72, textAlign: 'right' }}>
                                {myDoneTasks}/{myAssignedTasks.length} done
                              </Typography>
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
                      <Box {...pressable()}
                        key={issue.id}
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

      {/* Add Existing Member or Invite to Team Modal */}
      <Modal open={inviteModalOpen} onClose={() => setInviteModalOpen(false)}>
        <ModalDialog
          sx={{
            width: 480,
            maxWidth: '94vw',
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

          {/* Invite by Email (auto-joins Workspace + this Team) */}
          <Box
            component="form"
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
              NOT IN LIST? INVITE BY EMAIL
            </Typography>
            {inviteFeedback && (
              <Typography
                level="body-xs"
                sx={{
                  color:
                    inviteFeedback.type === 'success'
                      ? linearTokens.colors.status.done.color
                      : inviteFeedback.type === 'error'
                      ? linearTokens.colors.severity.critical.color
                      : linearTokens.colors.textSecondary,
                }}
              >
                {inviteFeedback.message}
              </Typography>
            )}
            {inviteLink && (
              <Button
                type="button"
                size="sm"
                variant="plain"
                onClick={async () => {
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    await navigator.clipboard.writeText(inviteLink);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }
                }}
                sx={{
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderMedium}`,
                  color: linearTokens.colors.textPrimary,
                  fontSize: linearTokens.typography.fontSize.mini,
                }}
              >
                {copied ? 'Invite Link Copied!' : 'Copy Invite Link'}
              </Button>
            )}
            <Input
              size="sm"
              type="email"
              placeholder="colleague@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              <Select
                size="sm"
                value={inviteRole}
                onChange={(_, val) => setInviteRole((val as 'ceo' | 'admin' | 'member') || 'member')}
              >
                <Option value="member">Member</Option>
                {canInviteLeads && <Option value="admin">Team Lead / Admin</Option>}
                {canInviteLeads && <Option value="ceo">CEO</Option>}
              </Select>
              <Input
                size="sm"
                placeholder="Position (e.g. Designer)"
                value={invitePosition}
                onChange={(e) => setInvitePosition(e.target.value)}
                required
              />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 0.5 }}>
              <Button
                type="button"
                size="sm"
                variant="plain"
                color="neutral"
                onClick={() => setInviteModalOpen(false)}
                sx={{ color: linearTokens.colors.textTertiary }}
              >
                Close
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!inviteEmail.trim() || inviting}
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
                {inviting ? 'Sending...' : `Invite to ${department.name}`}
              </Button>
            </Box>
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
  );
}

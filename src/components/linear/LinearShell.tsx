'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Button,
  Tooltip,
} from '@mui/joy';
import { linearTokens } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from '../../utils/navigation';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAllUsersInWorkspace,
  setTeammateDepartments,
  subscribeToWorkspaceProjects,
  subscribeToWorkspaceIssues,
  subscribeToWorkspaceInvitations,
  subscribeToNotifications,
  markNotificationRead,
} from '../../lib/supabaseService';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { Modal, ModalDialog, Input } from '@mui/joy';
import { getWorkspaceCache, setWorkspaceCacheField } from '../../lib/sessionCache';
import { getModKeyLabel } from '../../lib/keyboardShortcuts';

// Company OS Views
import IssuesWorkspace from './IssuesWorkspace';
import ProjectsView from './ProjectsView';
import TeamWorkspaceView from './TeamWorkspaceView';
import CompanyChannels from './CompanyChannels';
import CommandPalette from './CommandPalette';
import EodReportsView from './EodReportsView';
import NotificationsView from './NotificationsView';
import GodsEye, { GodsEyeSource, GodsEyeSourceTarget } from '../../views/GodsEye';
import TeamManagement from '../../views/TeamManagement';
import AddTeammateModal from '../AddTeammateModal';
import { DriveDocumentManager } from './DriveDocumentManager';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import TagIcon from '@mui/icons-material/Tag';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import MenuIcon from '@mui/icons-material/Menu';

type ActiveView = 'notifications' | 'issues' | 'bugs' | 'projects' | 'teamview' | 'channels' | 'eod' | 'godseye' | 'documents' | 'team';

const VIEW_TITLES: Record<ActiveView, string> = {
  notifications: 'Notifications',
  issues: 'Issues',
  bugs: 'Errors & Bugs',
  projects: 'Projects',
  teamview: 'Team',
  channels: 'Channels',
  eod: 'EOD Reports',
  godseye: 'GodsEye AI',
  documents: 'Documents',
  team: 'Teams & People',
};

export default function LinearShell() {
  const { currentWorkspace, currentUser, capabilities, signOut } = useAuth();
  const navigate = useNavigate();
  const ceoMode = capabilities?.role === 'ceo';
  const adminMode = capabilities?.role === 'admin';
  const [modLabel, setModLabel] = useState<'Cmd' | 'Ctrl'>('Cmd');
  useEffect(() => {
    setModLabel(getModKeyLabel());
  }, []);

  // Role-based initial view from centralized capabilities or URL parameters
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlView = params.get('view') as ActiveView;
      const validViews: ActiveView[] = ['notifications', 'issues', 'bugs', 'projects', 'teamview', 'channels', 'eod', 'godseye', 'documents', 'team'];
      if (urlView && validViews.includes(urlView)) {
        return urlView;
      }
      if (params.get('drive') === 'connected') {
        return 'documents';
      }
    }
    return capabilities?.defaultView || 'issues';
  });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showTeammateModal, setShowTeammateModal] = useState(false);
  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [expandedTeamIds, setExpandedTeamIds] = useState<Record<string, boolean>>({});
  const [teamTab, setTeamTab] = useState<'overview' | 'projects' | 'channel' | 'tasks'>('overview');
  const [highlightedSource, setHighlightedSource] = useState<{
    snippet: string;
    title?: string;
    documentId?: string | null;
    nonce: number;
  } | null>(null);
  const highlightFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleHighlightShown = useCallback(() => {
    if (highlightFadeTimerRef.current) clearTimeout(highlightFadeTimerRef.current);
    highlightFadeTimerRef.current = setTimeout(() => {
      setHighlightedSource(null);
      highlightFadeTimerRef.current = null;
    }, 1100);
  }, []);

  useEffect(() => {
    if (!highlightedSource) return;
    // Safety fallback if the target item is never found (e.g. deleted or filtered out)
    const safetyTimer = setTimeout(() => {
      setHighlightedSource(null);
    }, 12000);
    return () => {
      clearTimeout(safetyTimer);
      if (highlightFadeTimerRef.current) {
        clearTimeout(highlightFadeTimerRef.current);
        highlightFadeTimerRef.current = null;
      }
    };
  }, [highlightedSource]);

  // Sync initial view when role resolves unless overridden by URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlView = params.get('view') as ActiveView;
      if (urlView || params.get('drive') === 'connected') {
        return;
      }
    }
    if (capabilities?.defaultView) {
      setActiveView(capabilities.defaultView);
    }
  }, [capabilities?.defaultView]);

  // Handle URL view navigation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlView = params.get('view') as ActiveView;
      const validViews: ActiveView[] = ['notifications', 'issues', 'bugs', 'projects', 'teamview', 'channels', 'eod', 'godseye', 'documents', 'team'];
      if (urlView && validViews.includes(urlView)) {
        setActiveView(urlView);
      } else if (params.get('drive') === 'connected') {
        setActiveView('documents');
      }
    }
  }, []);

  const [departments, setDepartments] = useState<any[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [issues, setIssues] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string | null>(null);
  const [selectedIssueFromNotification, setSelectedIssueFromNotification] = useState<string | null>(null);
  const [issueScope, setIssueScope] = useState<'all' | 'mine'>('all');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [activeView, selectedDepartment?.id]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [bannerNotification, setBannerNotification] = useState<any | null>(null);
  const [bannerClosing, setBannerClosing] = useState(false);
  const hasLoadedNotificationsRef = useRef(false);
  const seenNotificationIdsRef = useRef<Set<string>>(new Set());

  const dismissBanner = () => {
    setBannerClosing(true);
    setTimeout(() => {
      setBannerNotification(null);
      setBannerClosing(false);
    }, 200);
  };
  const [createIssueTrigger, setCreateIssueTrigger] = useState<{
    type: 'feature' | 'bug' | 'todo';
    nonce: number;
  } | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  const sidebarShimmerSx = {
    background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.03) 25%, rgba(255, 255, 255, 0.09) 50%, rgba(255, 255, 255, 0.03) 75%)',
    backgroundSize: '200% 100%',
    animation: 'sidebarShimmer 1.6s ease-in-out infinite',
    '@keyframes sidebarShimmer': {
      '0%': { backgroundPosition: '200% 0' },
      '100%': { backgroundPosition: '-200% 0' },
    },
  };

  useEffect(() => {
    const wsId = currentWorkspace?.id;
    if (!wsId) return;

    const cached = getWorkspaceCache(wsId);

    // Hydrate instantly from session cache, then revalidate in background so updates always reflect
    if (cached.departments && cached.departments.length > 0) {
      setDepartments(cached.departments);
      setLoadingDepartments(false);
      if (!selectedDepartment) {
        setSelectedDepartment(cached.departments[0]);
      }
    }
    getDepartments(wsId)
      .then((depts) => {
        const list = depts || [];
        if (list.length > 0) {
          setWorkspaceCacheField(wsId, 'departments', list);
          setSelectedDepartment((prev: any) => prev || list[0]);
        }
        setDepartments(list);
      })
      .catch((err) => console.error('Failed to load departments:', err))
      .finally(() => setLoadingDepartments(false));

    if (cached.members && cached.members.length > 0) {
      setMembers(cached.members);
      setLoadingMembers(false);
    }
    getAllUsersInWorkspace(wsId)
      .then((users) => {
        const list = users || [];
        if (list.length > 0) {
          setWorkspaceCacheField(wsId, 'members', list);
        }
        setMembers(list);
      })
      .catch((err) => console.error('Failed to load members:', err))
      .finally(() => setLoadingMembers(false));

    if (cached.projects) setProjects(cached.projects);
    if (cached.issues) setIssues(cached.issues);
    if (cached.invitations) setInvitations(cached.invitations);

    const unsubProjects = subscribeToWorkspaceProjects(wsId, (projs) => {
      const list = projs || [];
      setWorkspaceCacheField(wsId, 'projects', list);
      setProjects(list);
    });

    const unsubIssues = subscribeToWorkspaceIssues(wsId, (iss) => {
      const list = iss || [];
      setWorkspaceCacheField(wsId, 'issues', list);
      setIssues(list);
    });

    const unsubInvites = subscribeToWorkspaceInvitations(wsId, (invs) => {
      const list = invs || [];
      setWorkspaceCacheField(wsId, 'invitations', list);
      setInvitations(list);
    });

    return () => {
      if (unsubProjects) unsubProjects();
      if (unsubIssues) unsubIssues();
      if (unsubInvites) unsubInvites();
    };
  }, [currentWorkspace?.id]);

  useEffect(() => {
    const wsId = currentWorkspace?.id;
    const uid = currentUser?.uid || currentUser?.id;
    if (!wsId || !uid) return;
    setLoadingNotifications(true);
    hasLoadedNotificationsRef.current = false;
    seenNotificationIdsRef.current = new Set();

    const unsub = subscribeToNotifications(wsId, uid, (items) => {
      const list = items || [];
      setNotifications(list);
      setLoadingNotifications(false);

      if (!hasLoadedNotificationsRef.current) {
        list.forEach((n: any) => {
          if (n?.id) seenNotificationIdsRef.current.add(n.id);
        });
        hasLoadedNotificationsRef.current = true;
        return;
      }

      const newlyArrived = list.find(
        (n: any) => n?.id && !n.is_read && !seenNotificationIdsRef.current.has(n.id)
      );
      list.forEach((n: any) => {
        if (n?.id) seenNotificationIdsRef.current.add(n.id);
      });
      if (newlyArrived) {
        setBannerClosing(false);
        setBannerNotification(newlyArrived);
      }
    });
    return () => {
      if (unsub) unsub();
    };
  }, [currentWorkspace?.id, currentUser?.uid, currentUser?.id]);

  useEffect(() => {
    if (!bannerNotification) return;
    const timer = setTimeout(() => {
      dismissBanner();
    }, 5000);
    return () => clearTimeout(timer);
  }, [bannerNotification]);

  const unreadNotificationsCount = notifications.filter((n) => !n.is_read).length;

  const workspaceName = currentWorkspace?.companyName || currentWorkspace?.name || 'CEODesk';
  const workspaceInitials = workspaceName.substring(0, 2).toUpperCase();
  const currentUid = currentUser?.uid || currentUser?.id;
  const currentMemberRecord = members.find((m) => m.uid === currentUid);
  const myTeamNames: string[] = currentMemberRecord?.departmentNames || (currentMemberRecord?.departmentName ? [currentMemberRecord.departmentName] : []);
  const myTeamLabel = myTeamNames.length > 0 ? myTeamNames.join(', ') : null;

  // Scope Admin ("CEO of their team(s)") strictly to the teams they belong to
  const myDepartmentIds: string[] = currentMemberRecord?.departmentIds || (currentMemberRecord?.departmentId ? [currentMemberRecord.departmentId] : []);
  const visibleDepartments = adminMode
    ? departments.filter((d) => myDepartmentIds.includes(d.id))
    : departments;
  const visibleProjects = adminMode
    ? projects.filter(
        (p) =>
          (p.department_id && myDepartmentIds.includes(p.department_id)) ||
          (Array.isArray(p.memberIds) && p.memberIds.includes(currentUid))
      )
    : projects;
  const visibleProjectIdSet = new Set(visibleProjects.map((p) => p.id));
  const visibleIssues = adminMode
    ? issues.filter(
        (i) =>
          (i.department_id && myDepartmentIds.includes(i.department_id)) ||
          (i.departmentId && myDepartmentIds.includes(i.departmentId)) ||
          (i.project_id && visibleProjectIdSet.has(i.project_id)) ||
          (i.projectId && visibleProjectIdSet.has(i.projectId)) ||
          i.assignee_id === currentUid ||
          i.ownerUid === currentUid ||
          i.created_by === currentUid ||
          i.createdByUid === currentUid
      )
    : issues;
  const visibleMembers = adminMode
    ? members.filter((m) => {
        if (m.uid === currentUid) return true;
        const mDepts: string[] = m.departmentIds || (m.departmentId ? [m.departmentId] : []);
        return mDepts.some((did) => myDepartmentIds.includes(did));
      })
    : members;

  // Ensure admin's selectedDepartment stays within their own teams
  useEffect(() => {
    if (adminMode && visibleDepartments.length > 0) {
      if (!selectedDepartment || !myDepartmentIds.includes(selectedDepartment.id)) {
        setSelectedDepartment(visibleDepartments[0]);
      }
    }
  }, [adminMode, visibleDepartments.length, selectedDepartment?.id]);

  const handleCreateTeam = async (teamNameInput?: string) => {
    const finalName = (teamNameInput ?? newTeamName).trim();
    if (!finalName || !currentWorkspace?.id || creatingTeam) return;
    setCreatingTeam(true);
    try {
      const created = await createDepartment(currentWorkspace.id, {
        name: finalName,
        createdByUid: currentUid || null,
      });
      const freshDepts = await getDepartments(currentWorkspace.id);
      const list = freshDepts || [];
      setWorkspaceCacheField(currentWorkspace.id, 'departments', list);
      setDepartments(list);

      const createdMatch = list.find((d: any) => d.id === created?.id || d.name === finalName);
      if (!selectedDepartment && createdMatch) {
        setSelectedDepartment(createdMatch);
      }

      // Automatically add the creator to the team they just created
      if (currentUid && createdMatch?.id) {
        const existingDeptIds: string[] = currentMemberRecord?.departmentIds || [];
        if (!existingDeptIds.includes(createdMatch.id)) {
          await setTeammateDepartments(currentWorkspace.id, currentUid, [...existingDeptIds, createdMatch.id]);
          const freshMembers = await getAllUsersInWorkspace(currentWorkspace.id);
          setWorkspaceCacheField(currentWorkspace.id, 'members', freshMembers || []);
          setMembers(freshMembers || []);
        }
      }

      setNewTeamName('');
      setShowCreateTeamModal(false);
    } catch (err) {
      console.error('Failed to create team:', err);
    } finally {
      setCreatingTeam(false);
    }
  };

  const [teamToDelete, setTeamToDelete] = useState<{ id: string; name?: string } | null>(null);
  const [deletingTeam, setDeletingTeam] = useState(false);
  const [teamToRename, setTeamToRename] = useState<{ id: string; name?: string } | null>(null);
  const [renameTeamValue, setRenameTeamValue] = useState('');
  const [renamingTeam, setRenamingTeam] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = Number(window.localStorage.getItem('ceodesk_sidebar_width'));
      if (Number.isFinite(saved) && saved >= 200 && saved <= 440) return saved;
    }
    return 240;
  });
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);

  const handleStartSidebarResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingSidebar(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent: MouseEvent) => {
      const clamped = Math.min(440, Math.max(200, moveEvent.clientX));
      setSidebarWidth(clamped);
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      const finalWidth = Math.min(440, Math.max(200, upEvent.clientX));
      setSidebarWidth(finalWidth);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('ceodesk_sidebar_width', String(finalWidth));
      }
      setIsResizingSidebar(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleRenameTeam = (dept: { id: string; name?: string }) => {
    if (!currentWorkspace?.id || !dept?.id) return;
    setTeamToRename(dept);
    setRenameTeamValue(dept.name || '');
  };

  const confirmRenameTeam = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentWorkspace?.id || !teamToRename?.id || !renameTeamValue.trim() || renamingTeam) return;
    setRenamingTeam(true);
    try {
      const nextName = renameTeamValue.trim();
      await updateDepartment(currentWorkspace.id, teamToRename.id, nextName);
      const [freshDepts, freshMembers] = await Promise.all([
        getDepartments(currentWorkspace.id),
        getAllUsersInWorkspace(currentWorkspace.id),
      ]);
      const deptList = freshDepts || [];
      const memberList = freshMembers || [];
      setWorkspaceCacheField(currentWorkspace.id, 'departments', deptList);
      setWorkspaceCacheField(currentWorkspace.id, 'members', memberList);
      setDepartments(deptList);
      setMembers(memberList);
      if (selectedDepartment?.id === teamToRename.id) {
        const updated = deptList.find((d: any) => d.id === teamToRename.id);
        if (updated) setSelectedDepartment(updated);
      }
      setTeamToRename(null);
    } catch (err) {
      console.error('Failed to rename team:', err);
    } finally {
      setRenamingTeam(false);
    }
  };

  const handleDeleteTeam = (departmentId: string) => {
    if (!currentWorkspace?.id || !departmentId) return;
    const target = departments.find((d) => d.id === departmentId);
    setTeamToDelete({ id: departmentId, name: target?.name || 'this team' });
  };

  const confirmDeleteTeam = async () => {
    if (!currentWorkspace?.id || !teamToDelete?.id) return;
    const departmentId = teamToDelete.id;
    setDeletingTeam(true);
    try {
      await deleteDepartment(currentWorkspace.id, departmentId);
      const [freshDepts, freshMembers] = await Promise.all([
        getDepartments(currentWorkspace.id),
        getAllUsersInWorkspace(currentWorkspace.id),
      ]);
      const deptList = freshDepts || [];
      const memberList = freshMembers || [];
      setWorkspaceCacheField(currentWorkspace.id, 'departments', deptList);
      setWorkspaceCacheField(currentWorkspace.id, 'members', memberList);
      setDepartments(deptList);
      setMembers(memberList);
      if (selectedDepartment?.id === departmentId) {
        setSelectedDepartment(deptList[0] || null);
      }
      setTeamToDelete(null);
    } catch (err) {
      console.error('Failed to delete team:', err);
    } finally {
      setDeletingTeam(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        bgcolor: linearTokens.colors.canvas,
        color: linearTokens.colors.textPrimary,
        overflow: 'hidden',
        fontFamily: linearTokens.typography.fontFamily,
      }}
    >
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <Box
          onClick={() => setMobileSidebarOpen(false)}
          sx={{
            display: { xs: 'block', md: 'none' },
            position: 'fixed',
            inset: 0,
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1399,
          }}
        />
      )}

      {/* Left Sidebar */}
      <Box
        sx={{
          position: { xs: 'fixed', md: 'relative' },
          top: { xs: 0, md: 'auto' },
          left: { xs: 0, md: 'auto' },
          bottom: { xs: 0, md: 'auto' },
          zIndex: { xs: 1400, md: 'auto' },
          width: { xs: 268, md: sidebarWidth },
          minWidth: { xs: 268, md: 200 },
          maxWidth: { xs: 268, md: 440 },
          bgcolor: linearTokens.colors.surface,
          borderRight: `1px solid ${linearTokens.colors.borderSubtle}`,
          display: { xs: mobileSidebarOpen ? 'flex' : 'none', md: 'flex' },
          flexDirection: 'column',
          flexShrink: 0,
          userSelect: 'none',
        }}
      >
        {/* Drag-to-resize handle */}
        <Box
          onMouseDown={handleStartSidebarResize}
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            top: 0,
            right: -2,
            bottom: 0,
            width: 5,
            cursor: 'col-resize',
            zIndex: 20,
            bgcolor: isResizingSidebar ? linearTokens.colors.borderMedium : 'transparent',
            transition: 'background-color 0.12s ease',
            '&:hover': {
              bgcolor: linearTokens.colors.borderMedium,
            },
          }}
        />
        {/* Workspace Header */}
        <Box
          sx={{
            height: linearTokens.dimensions.headerHeight,
            px: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
            flexShrink: 0,
          }}
        >
          <Box
            onClick={() => {
              setSelectedProjectFilter(null);
              setActiveView('projects');
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              cursor: 'pointer',
              px: 0.75,
              py: 0.5,
              borderRadius: linearTokens.radii.sm,
              minWidth: 0,
              '&:hover': { bgcolor: linearTokens.colors.hover },
            }}
          >
            <Avatar
              size="sm"
              sx={{
                width: 22,
                height: 22,
                bgcolor: linearTokens.colors.buttonInvertBg,
                color: linearTokens.colors.textPrimary,
                fontSize: linearTokens.typography.fontSize.micro,
                fontWeight: linearTokens.typography.weights.semibold,
                borderRadius: linearTokens.radii.xs,
              }}
            >
              {workspaceInitials}
            </Avatar>
            <Typography
              level="body-sm"
              sx={{
                color: linearTokens.colors.textPrimary,
                fontWeight: linearTokens.typography.weights.semibold,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {workspaceName}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
            <Tooltip title="Command Palette (Cmd+K)">
              <IconButton
                size="sm"
                variant="plain"
                onClick={() => setCommandPaletteOpen(true)}
                sx={{
                  color: linearTokens.colors.textTertiary,
                  minHeight: 26,
                  minWidth: 26,
                  '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover },
                }}
              >
                <SearchIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
            {capabilities?.canCreateIssue && (
              <Tooltip title="New Issue">
                <IconButton
                  size="sm"
                  variant="plain"
                  onClick={() => {
                    setActiveView('issues');
                    setCreateIssueTrigger({ type: 'feature', nonce: Date.now() });
                  }}
                  sx={{
                    color: linearTokens.colors.textTertiary,
                    minHeight: 26,
                    minWidth: 26,
                    '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover },
                  }}
                >
                  <EditNoteIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>

        {/* Primary Navigation */}
        <Box sx={{ flex: 1, overflowY: 'auto', p: 1.25, display: 'flex', flexDirection: 'column', gap: 0.35 }}>
          <SidebarItem
            icon={<NotificationsNoneOutlinedIcon sx={{ fontSize: 16 }} />}
            label="Notifications"
            shortcut={`${modLabel}+U`}
            badgeCount={unreadNotificationsCount}
            active={activeView === 'notifications'}
            onClick={() => setActiveView('notifications')}
          />

          {/* Executive Rollup Radar (CEO = Workspace-wide, Admin = Team-scoped) */}
          {(ceoMode || adminMode) && (
            <SidebarItem
              icon={<FolderOutlinedIcon sx={{ fontSize: 16 }} />}
              label={ceoMode ? 'Projects & Rollup' : 'Team Dashboard'}
              shortcut={`${modLabel}+P`}
              active={activeView === 'projects'}
              onClick={() => setActiveView('projects')}
            />
          )}

          <SidebarItem
            icon={<ViewKanbanOutlinedIcon sx={{ fontSize: 16 }} />}
            label={ceoMode || capabilities?.role === 'admin' ? 'Issues & Tasks' : 'My Issues & Tasks'}
            shortcut={`${modLabel}+I`}
            active={activeView === 'issues' || activeView === 'bugs'}
            onClick={() => {
              setSelectedProjectFilter(null);
              setIssueScope(ceoMode || capabilities?.role === 'admin' ? 'all' : 'mine');
              setActiveView('issues');
            }}
          />

          <SidebarItem
            icon={<AssignmentTurnedInOutlinedIcon sx={{ fontSize: 16 }} />}
            label="EOD Reports"
            shortcut={`${modLabel}+J`}
            active={activeView === 'eod'}
            onClick={() => setActiveView('eod')}
          />

          {capabilities?.canUseGodsEye && (
            <SidebarItem
              icon={<VisibilityOutlinedIcon sx={{ fontSize: 16, transform: 'rotate(90deg)' }} />}
              label={ceoMode ? 'GodsEye (CEO AI)' : 'GodsEye AI'}
              active={activeView === 'godseye'}
              onClick={() => setActiveView('godseye')}
            />
          )}

          {/* Teams Section */}
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1, py: 0.5 }}>
              <Typography
                level="body-xs"
                sx={{
                  color: linearTokens.colors.textMuted,
                  fontSize: linearTokens.typography.fontSize.micro,
                  fontWeight: linearTokens.typography.weights.semibold,
                  letterSpacing: '0.04em',
                }}
              >
                TEAMS
              </Typography>
              {ceoMode && capabilities?.canManageWorkspace && (
                <Tooltip title="Create Team">
                  <IconButton
                    size="sm"
                    variant="plain"
                    onClick={() => setShowCreateTeamModal(true)}
                    sx={{
                      color: linearTokens.colors.textMuted,
                      minHeight: 18,
                      minWidth: 18,
                      p: 0,
                      '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover },
                    }}
                  >
                    <AddIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
              {loadingDepartments && departments.length === 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, px: 1, py: 0.5 }}>
                  {[72, 85, 60].map((w, idx) => (
                    <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.4 }}>
                      <Box sx={{ width: 14, height: 14, borderRadius: linearTokens.radii.xs, flexShrink: 0, ...sidebarShimmerSx }} />
                      <Box sx={{ width: `${w}%`, height: 11, borderRadius: linearTokens.radii.xs, ...sidebarShimmerSx }} />
                    </Box>
                  ))}
                </Box>
              ) : visibleDepartments.length === 0 ? (
                <Typography
                  level="body-xs"
                  onClick={() => ceoMode && capabilities?.canManageWorkspace && setShowCreateTeamModal(true)}
                  sx={{
                    px: 1,
                    py: 0.5,
                    color: linearTokens.colors.textMuted,
                    fontSize: linearTokens.typography.fontSize.mini,
                    cursor: ceoMode && capabilities?.canManageWorkspace ? 'pointer' : 'default',
                    '&:hover': ceoMode && capabilities?.canManageWorkspace ? { color: linearTokens.colors.textSecondary } : {},
                  }}
                >
                  {ceoMode && capabilities?.canManageWorkspace ? '+ Create first team' : adminMode ? 'No teams assigned' : 'No teams yet'}
                </Typography>
              ) : (
                visibleDepartments.map((dept) => {
                  const isExpanded = !!expandedTeamIds[dept.id];
                  const isMemberOfTeam = (currentMemberRecord?.departmentIds || []).includes(dept.id);
                  const isCurrentTeam = selectedDepartment?.id === dept.id && activeView === 'teamview';
                  return (
                    <Box key={dept.id} sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.25,
                          '&:hover .team-delete-btn, &:hover .team-rename-btn': { opacity: 1 },
                        }}
                      >
                        <IconButton
                          size="sm"
                          variant="plain"
                          onClick={() =>
                            setExpandedTeamIds((prev) => ({ ...prev, [dept.id]: !prev[dept.id] }))
                          }
                          sx={{
                            minHeight: 20,
                            minWidth: 18,
                            p: 0,
                            color: linearTokens.colors.textMuted,
                            '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: 'transparent' },
                          }}
                        >
                          {isExpanded ? (
                            <KeyboardArrowDownIcon sx={{ fontSize: 14 }} />
                          ) : (
                            <KeyboardArrowRightIcon sx={{ fontSize: 14 }} />
                          )}
                        </IconButton>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <SidebarItem
                            icon={<TagIcon sx={{ fontSize: 14 }} />}
                            label={isMemberOfTeam ? `${dept.name} •` : dept.name}
                            active={false}
                            onClick={() => {
                              setSelectedDepartment(dept);
                              setTeamTab('overview');
                              setExpandedTeamIds((prev) => ({ ...prev, [dept.id]: true }));
                              setActiveView('teamview');
                            }}
                          />
                        </Box>

                        {ceoMode && capabilities?.canManageWorkspace && (
                          <>
                            <Tooltip title="Rename Team">
                              <IconButton
                                className="team-rename-btn"
                                size="sm"
                                variant="plain"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRenameTeam(dept);
                                }}
                                sx={{
                                  opacity: 0,
                                  transition: 'opacity 0.12s ease',
                                  minHeight: 20,
                                  minWidth: 20,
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
                            <Tooltip title="Delete Team">
                              <IconButton
                                className="team-delete-btn"
                                size="sm"
                                variant="plain"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTeam(dept.id);
                                }}
                                sx={{
                                  opacity: 0,
                                  transition: 'opacity 0.12s ease',
                                  minHeight: 20,
                                  minWidth: 20,
                                  p: 0,
                                  color: linearTokens.colors.textMuted,
                                  '&:hover': {
                                    color: linearTokens.colors.severity.critical.color,
                                    bgcolor: linearTokens.colors.hover,
                                  },
                                }}
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 13 }} />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Box>

                      {isExpanded && (
                        <Box sx={{ pl: 2.75, display: 'flex', flexDirection: 'column', gap: 0.2, my: 0.25 }}>
                          <SidebarItem
                            icon={<GroupOutlinedIcon sx={{ fontSize: 14 }} />}
                            label="Members & Roles"
                            active={isCurrentTeam && teamTab === 'overview'}
                            onClick={() => {
                              setSelectedDepartment(dept);
                              setTeamTab('overview');
                              setActiveView('teamview');
                            }}
                          />
                          <SidebarItem
                            icon={<FolderOutlinedIcon sx={{ fontSize: 14 }} />}
                            label="Projects"
                            active={isCurrentTeam && teamTab === 'projects'}
                            onClick={() => {
                              setSelectedDepartment(dept);
                              setTeamTab('projects');
                              setActiveView('teamview');
                            }}
                          />
                          <SidebarItem
                            icon={<ViewKanbanOutlinedIcon sx={{ fontSize: 14 }} />}
                            label="Tasks & Status"
                            active={isCurrentTeam && teamTab === 'tasks'}
                            onClick={() => {
                              setSelectedDepartment(dept);
                              setTeamTab('tasks');
                              setActiveView('teamview');
                            }}
                          />
                          <SidebarItem
                            icon={<ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />}
                            label="Channel"
                            active={isCurrentTeam && teamTab === 'channel'}
                            onClick={() => {
                              setSelectedDepartment(dept);
                              setTeamTab('channel');
                              setActiveView('teamview');
                            }}
                          />
                        </Box>
                      )}
                    </Box>
                  );
                })
              )}
            </Box>
          </Box>

          {/* Workspace Management */}
          <Box sx={{ mt: 2 }}>
            <Typography
              level="body-xs"
              sx={{
                px: 1,
                py: 0.5,
                color: linearTokens.colors.textMuted,
                fontSize: linearTokens.typography.fontSize.micro,
                fontWeight: linearTokens.typography.weights.semibold,
                letterSpacing: '0.04em',
              }}
            >
              WORKSPACE
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
              <SidebarItem
                icon={<DescriptionOutlinedIcon sx={{ fontSize: 16 }} />}
                label="Documents"
                shortcut={`${modLabel}+D`}
                active={activeView === 'documents'}
                onClick={() => setActiveView('documents')}
              />
              {capabilities?.canManageWorkspace && (
                <>
                  <SidebarItem
                    icon={<GroupOutlinedIcon sx={{ fontSize: 16 }} />}
                    label="Teams & People"
                    active={activeView === 'team'}
                    onClick={() => setActiveView('team')}
                  />
                  <SidebarItem
                    icon={<PersonAddOutlinedIcon sx={{ fontSize: 16 }} />}
                    label="Invite people"
                    active={showTeammateModal}
                    onClick={() => setShowTeammateModal(true)}
                  />
                </>
              )}
            </Box>
          </Box>
        </Box>

        {/* Sidebar Footer */}
        <Box
          sx={{
            p: 1.25,
            borderTop: `1px solid ${linearTokens.colors.borderSubtle}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {!currentUser || (loadingMembers && members.length === 0) ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
              <Box sx={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, ...sidebarShimmerSx }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, flex: 1 }}>
                <Box sx={{ width: '65%', height: 10, borderRadius: linearTokens.radii.xs, ...sidebarShimmerSx }} />
                <Box sx={{ width: '45%', height: 8, borderRadius: linearTokens.radii.xs, ...sidebarShimmerSx }} />
              </Box>
            </Box>
          ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Avatar
              size="sm"
              src={currentUser?.avatarUrl || undefined}
              slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
              sx={{
                width: 24,
                height: 24,
                fontSize: linearTokens.typography.fontSize.micro,
                bgcolor: linearTokens.colors.buttonInvertBg,
                color: linearTokens.colors.textPrimary,
                fontWeight: 600,
              }}
            >
              {(currentUser?.name || currentUser?.email || 'U').substring(0, 2).toUpperCase()}
            </Avatar>
            <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <Typography
                level="body-xs"
                sx={{
                  color: linearTokens.colors.textSecondary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontWeight: 500,
                }}
              >
                {currentUser?.name || currentUser?.email || 'Member'}
              </Typography>
              <Typography
                level="body-xs"
                sx={{
                  color: linearTokens.colors.textTertiary,
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                }}
              >
                {(() => {
                  if (ceoMode) return 'EXECUTIVE / CEO';
                  const displayTitle = (currentMemberRecord?.UsersTitle || currentUser?.jobTitle || 'MEMBER').toUpperCase();
                  return myTeamLabel ? `${myTeamLabel.toUpperCase()} · ${displayTitle}` : displayTitle;
                })()}
              </Typography>
            </Box>
          </Box>
          )}
          <Tooltip title="Sign out">
            <IconButton
              size="sm"
              variant="plain"
              onClick={async () => {
                try {
                  await signOut();
                } finally {
                  navigate('/auth/signin', { replace: true });
                }
              }}
              sx={{
                color: linearTokens.colors.textMuted,
                minHeight: 24,
                minWidth: 24,
                '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover },
              }}
            >
              <LogoutIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Content Canvas */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Clean Top Header Bar */}
        <Box
          sx={{
            height: linearTokens.dimensions.headerHeight,
            px: { xs: 1.5, md: 3 },
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
            bgcolor: linearTokens.colors.canvas,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              size="sm"
              variant="plain"
              onClick={() => setMobileSidebarOpen(true)}
              sx={{
                display: { xs: 'inline-flex', md: 'none' },
                color: linearTokens.colors.textSecondary,
                minWidth: 28,
                minHeight: 28,
                p: 0,
              }}
            >
              <MenuIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <Typography
              level="title-sm"
              sx={{
                color: linearTokens.colors.textPrimary,
                fontWeight: linearTokens.typography.weights.semibold,
              }}
            >
              {VIEW_TITLES[activeView]}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title="Quick Find (Shift + Space)" placement="bottom">
              <Button
                size="sm"
                variant="plain"
                onClick={() => setCommandPaletteOpen(true)}
                sx={{
                  color: linearTokens.colors.textTertiary,
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  fontSize: linearTokens.typography.fontSize.micro,
                  px: 1.25,
                  minHeight: 26,
                  '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
                }}
              >
                Shift + Space
              </Button>
            </Tooltip>
          </Box>
        </Box>

        {/* Active View Viewport (Full-bleed, no nested padding clutter) */}
        <Box
          key={activeView}
          sx={{
            flex: 1,
            display: 'flex',
            overflow: 'hidden',
            minHeight: 0,
            animation: 'viewFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
            '@keyframes viewFadeIn': {
              from: { opacity: 0, transform: 'translateY(4px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          {activeView === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              loading={loadingNotifications}
              members={members}
              onMarkReadLocal={(id) =>
                setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)))
              }
              onMarkAllReadLocal={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
              }
              onNavigateTarget={(n) => {
                if (n.target_view === 'issues') {
                  setSelectedIssueFromNotification(n.target_id || null);
                  setActiveView('issues');
                } else if (n.target_view === 'channels') {
                  if (n.target_id) {
                    const dept = departments.find((d) => d.id === n.target_id);
                    const proj = projects.find((p) => p.id === n.target_id);
                    if (dept) setSelectedDepartment(dept);
                    if (proj) setSelectedProject(proj);
                  }
                  setActiveView('channels');
                } else if (n.target_view === 'teamview') {
                  if (n.target_id) {
                    const dept = departments.find((d) => d.id === n.target_id);
                    if (dept) setSelectedDepartment(dept);
                  }
                  setTeamTab('overview');
                  setActiveView('teamview');
                } else if (n.target_view === 'projects') {
                  setActiveView('projects');
                } else if (n.target_view === 'eod') {
                  setActiveView('eod');
                }
              }}
            />
          )}

          {activeView === 'issues' && (
            <IssuesWorkspace
              initialTypeFilter="all"
              initialProjectId={selectedProjectFilter}
              initialIssueId={selectedIssueFromNotification}
              highlightSnippet={highlightedSource?.snippet || null}
              onHighlightShown={handleHighlightShown}
              initialScope={ceoMode || adminMode ? issueScope : undefined}
              projects={visibleProjects}
              departments={visibleDepartments}
              members={visibleMembers}
              externalIssues={visibleIssues}
              externalCreateTrigger={createIssueTrigger}
              onIssueDeleted={(deletedId) => {
                setIssues((prev) => {
                  const next = prev.filter((i) => i.id !== deletedId);
                  if (currentWorkspace?.id) setWorkspaceCacheField(currentWorkspace.id, 'issues', next);
                  return next;
                });
                setNotifications((prev) =>
                  prev.filter((n) => !(n.target_view === 'issues' && n.target_id === deletedId && !n.is_read))
                );
              }}
            />
          )}

          {activeView === 'bugs' && (
            <IssuesWorkspace
              initialTypeFilter="bug"
              initialProjectId={selectedProjectFilter}
              projects={visibleProjects}
              departments={visibleDepartments}
              members={visibleMembers}
              externalIssues={visibleIssues}
              externalCreateTrigger={createIssueTrigger}
              onIssueDeleted={(deletedId) => {
                setIssues((prev) => {
                  const next = prev.filter((i) => i.id !== deletedId);
                  if (currentWorkspace?.id) setWorkspaceCacheField(currentWorkspace.id, 'issues', next);
                  return next;
                });
                setNotifications((prev) =>
                  prev.filter((n) => !(n.target_view === 'issues' && n.target_id === deletedId && !n.is_read))
                );
              }}
            />
          )}

          {activeView === 'projects' && (
            <ProjectsView
              projects={visibleProjects}
              departments={visibleDepartments}
              members={visibleMembers}
              externalIssues={visibleIssues}
              onOpenProjectIssues={(projectId) => {
                setSelectedProjectFilter(projectId);
                setActiveView('issues');
              }}
              onOpenProjectChannel={(project) => {
                setSelectedProject(project);
                setActiveView('channels');
              }}
              onOpenCreateTeam={() => setShowCreateTeamModal(true)}
            />
          )}

          {activeView === 'eod' && (
            <EodReportsView
              departments={visibleDepartments}
              members={visibleMembers}
              highlightSnippet={highlightedSource?.snippet || null}
              onHighlightShown={handleHighlightShown}
            />
          )}

          {activeView === 'teamview' && (
            <TeamWorkspaceView
              department={selectedDepartment}
              initialTab={teamTab}
              onTabChange={setTeamTab}
              departments={visibleDepartments}
              members={visibleMembers}
              projects={visibleProjects}
              issues={visibleIssues}
              onOpenProjectIssues={(projectId) => {
                setSelectedProjectFilter(projectId);
                setActiveView('issues');
              }}
              onOpenProjectChannel={(project) => {
                setSelectedProject(project);
                setActiveView('channels');
              }}
              onOpenMembers={() => setActiveView('team')}
              onIssueDeleted={(deletedId) => {
                setIssues((prev) => {
                  const next = prev.filter((i) => i.id !== deletedId);
                  if (currentWorkspace?.id) setWorkspaceCacheField(currentWorkspace.id, 'issues', next);
                  return next;
                });
                setNotifications((prev) =>
                  prev.filter((n) => !(n.target_view === 'issues' && n.target_id === deletedId && !n.is_read))
                );
              }}
              onRefreshMembers={async () => {
                if (!currentWorkspace?.id) return;
                const fresh = await getAllUsersInWorkspace(currentWorkspace.id);
                setWorkspaceCacheField(currentWorkspace.id, 'members', fresh || []);
                setMembers(fresh || []);
              }}
            />
          )}

          {activeView === 'channels' && (
            <CompanyChannels
              departments={visibleDepartments}
              projects={visibleProjects}
              selectedDepartment={selectedDepartment}
              selectedProject={selectedProject}
              onSelectDepartment={setSelectedDepartment}
              onSelectProject={setSelectedProject}
              highlightSnippet={highlightedSource?.snippet || null}
              onHighlightShown={handleHighlightShown}
            />
          )}

          {activeView === 'godseye' && (
            <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <GodsEye
                onNavigateSource={(target: GodsEyeSourceTarget, source: GodsEyeSource) => {
                  setHighlightedSource({
                    snippet: source?.snippet || '',
                    title: source?.title,
                    documentId: target?.documentId || null,
                    nonce: Date.now(),
                  });
                  if (target.kind === 'project_channel' && target.projectId) {
                    const proj = visibleProjects.find((p: any) => p.id === target.projectId);
                    if (proj) {
                      setSelectedDepartment(null);
                      setSelectedProject(proj);
                    }
                    setActiveView('channels');
                    return;
                  }
                  if (target.kind === 'channel') {
                    const dept = target.departmentId
                      ? visibleDepartments.find((d: any) => d.id === target.departmentId)
                      : null;
                    if (dept) {
                      setSelectedProject(null);
                      setSelectedDepartment(dept);
                    }
                    setActiveView('channels');
                    return;
                  }
                  if (target.kind === 'issue') {
                    let resolvedIssueId = target.issueId || null;
                    if (!resolvedIssueId) {
                      const keyMatch =
                        target.issueKey ||
                        `${source?.title || ''} ${source?.snippet || ''}`.match(/\b(?:ERR|CEO)-\d+\b/i)?.[0] ||
                        null;
                      if (keyMatch) {
                        const foundByKey = visibleIssues.find(
                          (iss: any) => String(iss.issue_key || '').toLowerCase() === keyMatch.toLowerCase()
                        );
                        if (foundByKey) resolvedIssueId = foundByKey.id;
                      }
                    }
                    if (!resolvedIssueId && source?.title) {
                      const titleLower = source.title.toLowerCase();
                      const foundByTitle = visibleIssues.find(
                        (iss: any) => iss.title && titleLower.includes(String(iss.title).toLowerCase())
                      );
                      if (foundByTitle) resolvedIssueId = foundByTitle.id;
                    }
                    if (resolvedIssueId) {
                      setSelectedIssueFromNotification(resolvedIssueId);
                    } else if (target.projectId) {
                      setSelectedProjectFilter(target.projectId);
                    }
                    setActiveView('issues');
                    return;
                  }
                  if (target.kind === 'eod') {
                    setActiveView('eod');
                    return;
                  }
                  if (target.kind === 'document') {
                    setActiveView('documents');
                  }
                }}
              />
            </Box>
          )}

          {activeView === 'documents' && (
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <DriveDocumentManager
                departments={visibleDepartments}
                projects={visibleProjects}
                members={visibleMembers}
                activeDepartment={selectedDepartment}
                activeProject={selectedProject}
                highlightDocName={highlightedSource?.title || null}
                highlightDocId={highlightedSource?.documentId || null}
                onHighlightShown={handleHighlightShown}
              />
            </Box>
          )}

          {activeView === 'team' && (
            <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
              <TeamManagement
                initialMembers={visibleMembers}
                initialDepartments={visibleDepartments}
                initialInvitations={invitations}
                onOpenCreateTeam={() => setShowCreateTeamModal(true)}
                onOpenInvite={() => setShowTeammateModal(true)}
                onDeleteTeam={handleDeleteTeam}
                onMembersUpdated={(updated) => {
                  setMembers(updated);
                  if (currentWorkspace?.id) {
                    setWorkspaceCacheField(currentWorkspace.id, 'members', updated);
                  }
                }}
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Top-Right Live Notification Banner */}
      {bannerNotification && (
        <Box
          onClick={() => {
            const n = bannerNotification;
            setBannerNotification(null);
            if (!n.is_read) {
              setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item)));
              markNotificationRead(n.id).catch(console.error);
            }
            if (n.target_view === 'issues') {
              setSelectedIssueFromNotification(n.target_id || null);
              setActiveView('issues');
            } else if (n.target_view === 'channels') {
              if (n.target_id) {
                const dept = departments.find((d) => d.id === n.target_id);
                const proj = projects.find((p) => p.id === n.target_id);
                if (dept) setSelectedDepartment(dept);
                if (proj) setSelectedProject(proj);
              }
              setActiveView('channels');
            } else if (n.target_view === 'teamview') {
              if (n.target_id) {
                const dept = departments.find((d) => d.id === n.target_id);
                if (dept) setSelectedDepartment(dept);
              }
              setTeamTab('overview');
              setActiveView('teamview');
            } else if (n.target_view === 'projects') {
              setActiveView('projects');
            } else if (n.target_view === 'eod') {
              setActiveView('eod');
            } else {
              setActiveView('notifications');
            }
          }}
          sx={{
            position: 'fixed',
            top: 16,
            right: 16,
            width: 340,
            maxWidth: 'calc(100vw - 32px)',
            zIndex: 1500,
            p: 1.5,
            bgcolor: linearTokens.colors.elevated,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            borderRadius: linearTokens.radii.md,
            boxShadow: linearTokens.shadows.commandMenu,
            outline: 'none',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.25,
            cursor: 'pointer',
            transform: bannerClosing ? 'translateX(28px) scale(0.98)' : 'translateX(0) scale(1)',
            opacity: bannerClosing ? 0 : 1,
            transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease, background-color 0.15s ease',
            animation: 'notifBannerSlideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
            '@keyframes notifBannerSlideIn': {
              from: { transform: 'translateX(32px) scale(0.98)', opacity: 0 },
              to: { transform: 'translateX(0) scale(1)', opacity: 1 },
            },
            '&:hover': { bgcolor: linearTokens.colors.buttonInvertBg },
          }}
        >
          {(() => {
            const actor = bannerNotification.actor_id
              ? members.find((m) => m.uid === bannerNotification.actor_id)
              : null;
            const actorInitial = (actor?.name || actor?.email || bannerNotification.title || 'N')
              .trim()
              .charAt(0)
              .toUpperCase();
            return (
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
                  mt: 0.25,
                }}
              >
                {actorInitial}
              </Avatar>
            );
          })()}
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              level="body-xs"
              sx={{
                color: linearTokens.colors.textPrimary,
                fontWeight: 600,
                lineHeight: 1.35,
              }}
            >
              {bannerNotification.title}
            </Typography>
            {bannerNotification.body && (
              <Typography
                level="body-xs"
                sx={{
                  color: linearTokens.colors.textTertiary,
                  mt: 0.3,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {bannerNotification.body}
              </Typography>
            )}
          </Box>
          <IconButton
            size="sm"
            variant="plain"
            onClick={(e) => {
              e.stopPropagation();
              dismissBanner();
            }}
            sx={{
              minWidth: 20,
              minHeight: 20,
              p: 0,
              color: linearTokens.colors.textMuted,
              '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover },
            }}
          >
            <CloseIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Box>
      )}

      {/* Global Quick Find (Shift + Space) */}
      <CommandPalette
        open={commandPaletteOpen}
        onClose={(shouldOpen) => setCommandPaletteOpen(shouldOpen || false)}
        onSelectView={(view: ActiveView) => {
          setSelectedProjectFilter(null);
          setActiveView(view);
        }}
        onOpenInvite={() => setShowTeammateModal(true)}
        onTriggerCreateIssue={() => {
          setActiveView('issues');
          setCreateIssueTrigger({ type: 'feature', nonce: Date.now() });
        }}
        onTriggerReportBug={() => {
          setActiveView('bugs');
          setCreateIssueTrigger({ type: 'bug', nonce: Date.now() });
        }}
      />

      {/* Invite Teammate Modal */}
      {showTeammateModal && (
        <AddTeammateModal
          open={showTeammateModal}
          onClose={() => setShowTeammateModal(false)}
        />
      )}

      {/* Create Team Modal */}
      <Modal open={showCreateTeamModal} onClose={() => setShowCreateTeamModal(false)}>
        <ModalDialog
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateTeam();
          }}
          sx={{
            width: 400,
            maxWidth: '92vw',
            p: 2.5,
          }}
        >
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.5 }}>
            Create Team
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2 }}>
            Teams organize your members, projects, and channels.
          </Typography>
          <Input
            autoFocus
            placeholder="e.g. Engineering, Design, AI"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              size="sm"
              variant="plain"
              onClick={() => setShowCreateTeamModal(false)}
              sx={{ color: linearTokens.colors.textTertiary }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              type="submit"
              disabled={!newTeamName.trim() || creatingTeam}
              sx={{
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
              }}
            >
              {creatingTeam ? 'Creating...' : 'Create Team'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>

      {/* Delete Team Confirmation Modal */}
      <Modal open={Boolean(teamToDelete)} onClose={() => !deletingTeam && setTeamToDelete(null)}>
        <ModalDialog
          sx={{
            width: 400,
            maxWidth: '92vw',
            p: 2.5,
          }}
        >
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.75 }}>
            Delete Team
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2.5, lineHeight: 1.5 }}>
            Are you sure you want to delete <Box component="span" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>{teamToDelete?.name}</Box>? This action cannot be undone.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              size="sm"
              variant="plain"
              disabled={deletingTeam}
              onClick={() => setTeamToDelete(null)}
              sx={{
                bgcolor: 'transparent',
                color: linearTokens.colors.textPrimary,
                '&:hover': {
                  bgcolor: linearTokens.colors.hover,
                  color: linearTokens.colors.textPrimary,
                },
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={deletingTeam}
              onClick={confirmDeleteTeam}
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
              {deletingTeam ? 'Deleting...' : 'Delete Team'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>

      {/* Rename Team Modal */}
      <Modal open={Boolean(teamToRename)} onClose={() => !renamingTeam && setTeamToRename(null)}>
        <ModalDialog
          component="form"
          onSubmit={confirmRenameTeam}
          sx={{
            width: 400,
            maxWidth: '92vw',
            p: 2.5,
          }}
        >
          <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.5 }}>
            Rename Team
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2 }}>
            Update the name for <Box component="span" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>{teamToRename?.name}</Box>.
          </Typography>
          <Input
            autoFocus
            placeholder="Team name"
            value={renameTeamValue}
            onChange={(e) => setRenameTeamValue(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              size="sm"
              variant="plain"
              disabled={renamingTeam}
              onClick={() => setTeamToRename(null)}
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
              disabled={!renameTeamValue.trim() || renamingTeam}
              sx={{
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
              }}
            >
              {renamingTeam ? 'Saving...' : 'Save Name'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
  );
}

function SidebarItem({
  icon,
  label,
  active,
  disabled = false,
  tooltip,
  shortcut,
  badgeCount = 0,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  disabled?: boolean;
  tooltip?: string;
  shortcut?: string;
  badgeCount?: number;
  onClick: () => void;
}) {
  const item = (
    <Box
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 1,
        py: 0.65,
        borderRadius: linearTokens.radii.sm,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        color: active ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
        bgcolor: active ? linearTokens.colors.active : 'transparent',
        fontSize: linearTokens.typography.fontSize.small,
        fontWeight: active ? linearTokens.typography.weights.semibold : linearTokens.typography.weights.normal,
        transition: 'all 0.12s ease',
        '&:hover': disabled
          ? {}
          : {
              bgcolor: active ? linearTokens.colors.active : linearTokens.colors.hover,
              color: linearTokens.colors.textPrimary,
            },
      }}
    >
      <Box sx={{ color: 'inherit', display: 'flex', alignItems: 'center' }}>{icon}</Box>
      <Typography
        level="body-sm"
        sx={{
          color: 'inherit',
          fontSize: linearTokens.typography.fontSize.small,
          flex: 1,
          fontWeight: 'inherit',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Typography>
      {badgeCount > 0 && (
        <Box
          sx={{
            px: 0.65,
            py: 0.1,
            minWidth: 16,
            borderRadius: '999px',
            bgcolor: linearTokens.colors.severity.critical.bg,
            color: linearTokens.colors.severity.critical.color,
            fontSize: '10px',
            fontWeight: 600,
            textAlign: 'center',
            flexShrink: 0,
          }}
        >
          {badgeCount > 99 ? '99+' : badgeCount}
        </Box>
      )}
      {shortcut && (
        <Typography
          level="body-xs"
          sx={{
            display: { xs: 'none', lg: 'block' },
            color: linearTokens.colors.textMuted,
            fontFamily: linearTokens.typography.monoFont,
            fontSize: '10px',
            flexShrink: 0,
          }}
        >
          {shortcut}
        </Typography>
      )}
    </Box>
  );

  if (tooltip) {
    return (
      <Tooltip title={tooltip} placement="right">
        {item}
      </Tooltip>
    );
  }
  return item;
}

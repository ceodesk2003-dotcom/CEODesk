'use client';

import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Button,
} from '@mui/joy';
import { linearTokens, primaryButtonSx } from '../../theme/linearTheme';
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
  getUnreadNotificationCount,
} from '../../lib/supabaseService';
import { Modal, ModalDialog, Input } from '@mui/joy';
import { setWorkspaceCacheField } from '../../lib/sessionCache';

// Company OS Views
import IssuesWorkspace from './IssuesWorkspace';
import ShortcutsDialog from './ShortcutsDialog';
import { OPEN_DOC_EVENT } from '../../lib/linkedDocs';
import CommandPalette from './CommandPalette';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';
import { canReportBug, openBugReport } from '../../lib/bugReport';
import NotificationsView from './NotificationsView';
import type { GodsEyeSource, GodsEyeSourceTarget } from '../../views/GodsEye';
import AddTeammateModal from '../AddTeammateModal';
import { PeopleProvider } from '../ui/People';
import ConfirmDialog, { ConfirmTarget } from '../ConfirmDialog';
import { useToast } from '../../contexts/ToastContext';
import { useWorkspaceData } from './shell/useWorkspaceData';
import AppNav from './shell/AppNav';
import IssueDetailDrawer from './IssueDetailDrawer';
import HomeView from '../home/HomeView';
import { setupStep, lockedViews, rememberedDone, rememberDone, type SetupStep } from '../../lib/home/setup';
import dynamic from 'next/dynamic';

// Larger pages most visits don't open first: each loads as its own file.
// Home and Tasks stay in the main bundle because they're the landing pages.
const loadProjects = () => import('./ProjectsView');
const loadTeamWorkspace = () => import('./TeamWorkspaceView');
const loadChannels = () => import('./CompanyChannels');
const loadReports = () => import('./EodReportsView');
const loadGodsEye = () => import('../../views/GodsEye');
const loadPeople = () => import('../../views/TeamManagement');
const loadDocs = () => import('./DriveDocumentManager');
const ProjectsView = dynamic(loadProjects);
const TeamWorkspaceView = dynamic(loadTeamWorkspace);
const CompanyChannels = dynamic(loadChannels);
const EodReportsView = dynamic(loadReports);
const GodsEye = dynamic(loadGodsEye);
const TeamManagement = dynamic(loadPeople);
const DriveDocumentManager = dynamic(() => loadDocs().then((m) => m.DriveDocumentManager));

/** Fetch the other pages once the app is idle, so switching to them is instant. */
function preloadPages() {
  [loadProjects, loadTeamWorkspace, loadChannels, loadReports, loadGodsEye, loadPeople, loadDocs].forEach((load) =>
    load().catch(() => {})
  );
}

import { pressable } from '@/lib/a11y';

type ActiveView = 'home' | 'notifications' | 'teams' | 'issues' | 'bugs' | 'projects' | 'teamview' | 'channels' | 'eod' | 'godseye' | 'documents' | 'team';

const VIEW_TITLES: Record<ActiveView, string> = {
  home: 'Home',
  notifications: 'Notifications',
  teams: 'Teams',
  issues: 'Tasks',
  bugs: 'Errors',
  projects: 'Projects',
  teamview: 'Team',
  channels: 'Channels',
  eod: 'Reports',
  godseye: 'GodsEye',
  documents: 'Docs',
  team: 'People',
};

const VALID_VIEWS: ActiveView[] = ['home', 'notifications', 'teams', 'issues', 'bugs', 'projects', 'teamview', 'channels', 'eod', 'godseye', 'documents', 'team'];
const TEAM_TABS = ['tasks', 'projects', 'channel', 'people'] as const;
type TeamTab = (typeof TEAM_TABS)[number];

/** The view, team and team tab named in the address bar, if any. */
function readLocation() {
  if (typeof window === 'undefined') return { view: null as ActiveView | null, team: null as string | null, tab: null as TeamTab | null };
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view') as ActiveView | null;
  const rawTab = params.get('tab') as TeamTab | null;
  return {
    // Google Drive connection is turned off (2026-12-17); ?drive=connected no longer opens Docs.
    // view: rawView && VALID_VIEWS.includes(rawView) ? rawView : params.get('drive') === 'connected' ? 'documents' : null,
    view: rawView && VALID_VIEWS.includes(rawView) ? rawView : null,
    team: params.get('team'),
    // Old links said "overview"; that page is now the team's tasks.
    tab: (rawTab as string) === 'overview' ? 'tasks' : rawTab && (TEAM_TABS as readonly string[]).includes(rawTab) ? rawTab : null,
  };
}

export default function LinearShell() {
  const { currentWorkspace, currentUser, capabilities, signOut, workspaces } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  // Master admin, CEO and admins run the whole workspace. Everyone else (team
  // leads and members) works inside the teams they belong to.
  const isManager = Boolean(capabilities?.isManager);
  const teamScoped = !isManager;
  const runsTeams = isManager || Boolean(capabilities?.isLead);

  // Role-based initial view from centralized capabilities or URL parameters
  const [activeView, setActiveView] = useState<ActiveView>(
    () => readLocation().view || 'home'
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [showTeammateModal, setShowTeammateModal] = useState(false);
  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [teamTab, setTeamTab] = useState<TeamTab>(() => readLocation().tab || 'tasks');
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [highlightedSource, setHighlightedSource] = useState<{
    snippet: string;
    title?: string;
    documentId?: string | null;
    /** A report to point out on the Reports page, by id and its day. */
    reportId?: string;
    reportDate?: string;
    nonce: number;
  } | null>(null);
  const highlightFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleHighlightShown = useCallback(() => {
    if (highlightFadeTimerRef.current) clearTimeout(highlightFadeTimerRef.current);
    highlightFadeTimerRef.current = setTimeout(() => {
      setHighlightedSource(null);
      highlightFadeTimerRef.current = null;
    }, 1600); // long enough to be seen once a smooth scroll has landed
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

  // After the first screen has settled, fetch the other pages in the background.
  useEffect(() => {
    const w = window as any;
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(preloadPages, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = setTimeout(preloadPages, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Once the role is known, start on its default view unless the address names one.
  useEffect(() => {
    if (readLocation().view) return;
    setActiveView('home');
  }, [currentWorkspace?.id]);

  const {
    departments,
    setDepartments,
    loadingDepartments,
    members,
    setMembers,
    loadingMembers,
    projects,
    loadingProjects,
    issues,
    loadingIssues,
    issuesFresh,
    invitations,
    invitationsFresh,
    removeIssue,
    refreshMembers,
  } = useWorkspaceData(currentWorkspace?.id);

  // --- First steps of a new workspace ------------------------------------------
  // Until the owner has invited someone, made a team and added a task, the
  // places that can't be used yet stay out of the nav (see lib/home/setup).
  const shellUid = currentUser?.uid || currentUser?.id;
  // After a reload the workspace can arrive a moment before your membership;
  // until then everyone looks like a member, and members have nothing locked.
  // So nothing is decided (and only the greeting is drawn) until the role is
  // known. If the membership never arrives, stop waiting after 5 seconds.
  const [roleWaitOver, setRoleWaitOver] = useState(false);
  useEffect(() => {
    setRoleWaitOver(false);
    const timer = setTimeout(() => setRoleWaitOver(true), 5000);
    return () => clearTimeout(timer);
  }, [currentWorkspace?.id]);
  const roleKnown =
    Boolean(currentUser && currentWorkspace?.id) &&
    (Boolean((workspaces as any)?.[currentWorkspace!.id]) || isManager || roleWaitOver);
  // Done once means done for good in this browser, also while this page is open.
  const [doneLatch, setDoneLatch] = useState(() => rememberedDone(currentWorkspace?.id));
  useEffect(() => setDoneLatch(rememberedDone(currentWorkspace?.id)), [currentWorkspace?.id]);
  const workspaceDoneBefore = doneLatch;
  const othersJoined = members.some((m: any) => m?.uid && m.uid !== shellUid);
  const setupKnown = !loadingMembers && !loadingDepartments && issuesFresh && (invitationsFresh || othersJoined);
  const workedOutStep = setupStep({ uid: shellUid, members, invitations, departments, issues });
  const setup: SetupStep =
    workspaceDoneBefore || (roleKnown && !isManager) || (roleKnown && setupKnown && workedOutStep === 'done')
      ? 'done'
      : roleKnown && setupKnown
      ? workedOutStep
      : 'invite'; // still loading: keep the nav small rather than flash places that may go away
  // Steps and role both known: the address may be corrected, and Home may speak.
  const stepsKnown = roleKnown && setupKnown;
  useEffect(() => {
    if (isManager && stepsKnown && workedOutStep === 'done') {
      rememberDone(currentWorkspace?.id);
      setDoneLatch(true);
    }
  }, [isManager, stepsKnown, workedOutStep, currentWorkspace?.id]);
  const locked = lockedViews(setup);
  const lockedList = useMemo(() => Array.from(lockedViews(setup)), [setup]);
  // A locked place can't be opened another way (Search, a shortcut, an old
  // link): it is never drawn; Home is drawn instead, from the first frame.
  // Once the steps are known, the address follows.
  const viewBlocked = locked.has(activeView as any);
  const shownView: ActiveView = viewBlocked ? 'home' : activeView;
  useLayoutEffect(() => {
    if (stepsKnown && viewBlocked) {
      setActiveView('home');
      setCreateIssueTrigger(null);
    }
  }, [stepsKnown, viewBlocked, activeView]);
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string | null>(null);
  const [issueScope, setIssueScope] = useState<'all' | 'mine'>('all');
  // One issue panel for the whole app: open any task from anywhere.
  const [openIssueId, setOpenIssueId] = useState<string | null>(null);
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
  // Once Tasks/Errors has opened the window, forget the request; otherwise the
  // page would open it again every time it's visited.
  const clearCreateIssueTrigger = useCallback(() => setCreateIssueTrigger(null), []);

  // A deleted issue disappears from lists and its unread notifications go with it.
  const handleIssueDeleted = (deletedId: string) => {
    removeIssue(deletedId);
    setNotifications((prev) =>
      prev.filter((n) => !(n.target_view === 'issues' && n.target_id === deletedId && !n.is_read))
    );
  };

  // Open the first team by default once teams are known.
  useEffect(() => {
    if (!selectedDepartment && departments.length > 0) setSelectedDepartment(departments[0]);
  }, [departments, selectedDepartment]);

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

  // The list holds the latest 60; the count comes from the database so it's exact.
  const unreadInList = notifications.filter((n) => !n.is_read).length;
  const [unreadExact, setUnreadExact] = useState<number | null>(null);
  useEffect(() => {
    const wsId = currentWorkspace?.id;
    const uid = currentUser?.uid || currentUser?.id;
    if (!wsId || !uid) return;
    let cancelled = false;
    getUnreadNotificationCount(wsId, uid).then((count) => {
      if (!cancelled) setUnreadExact(count);
    });
    return () => {
      cancelled = true;
    };
  }, [notifications, currentWorkspace?.id, currentUser?.uid, currentUser?.id]);
  const unreadNotificationsCount = unreadExact === null ? unreadInList : Math.max(unreadExact, unreadInList);

  const workspaceName = currentWorkspace?.companyName || currentWorkspace?.name || 'CEODesk';
  const currentUid = currentUser?.uid || currentUser?.id;
  const currentMemberRecord = members.find((m) => m.uid === currentUid);
  const myTeamNames: string[] = currentMemberRecord?.departmentNames || (currentMemberRecord?.departmentName ? [currentMemberRecord.departmentName] : []);
  const myTeamLabel = myTeamNames.length > 0 ? myTeamNames.join(', ') : null;

  // Team leads and members see only the teams they belong to.
  const myDepartmentIds: string[] = currentMemberRecord?.departmentIds || (currentMemberRecord?.departmentId ? [currentMemberRecord.departmentId] : []);
  const visibleDepartments = teamScoped
    ? departments.filter((d) => myDepartmentIds.includes(d.id))
    : departments;
  const visibleProjects = teamScoped
    ? projects.filter(
        (p) =>
          (p.department_id && myDepartmentIds.includes(p.department_id)) ||
          (Array.isArray(p.memberIds) && p.memberIds.includes(currentUid))
      )
    : projects;
  const visibleProjectIdSet = new Set(visibleProjects.map((p) => p.id));
  const visibleIssues = teamScoped
    ? issues.filter(
        (i) =>
          (i.department_id && myDepartmentIds.includes(i.department_id)) ||
          (i.departmentId && myDepartmentIds.includes(i.departmentId)) ||
          (i.project_id && visibleProjectIdSet.has(i.project_id)) ||
          (i.projectId && visibleProjectIdSet.has(i.projectId)) ||
          i.assignee_id === currentUid ||
          i.ownerUid === currentUid ||
          i.reporter_id === currentUid || // tasks they created, even in another team
          i.created_by === currentUid ||
          i.createdByUid === currentUid
      )
    : issues;
  const visibleMembers = teamScoped
    ? members.filter((m) => {
        if (m.uid === currentUid) return true;
        const mDepts: string[] = m.departmentIds || (m.departmentId ? [m.departmentId] : []);
        return mDepts.some((did) => myDepartmentIds.includes(did));
      })
    : members;

  // Keep the selected team within the teams this person can see.
  useEffect(() => {
    if (teamScoped && visibleDepartments.length > 0) {
      if (!selectedDepartment || !myDepartmentIds.includes(selectedDepartment.id)) {
        setSelectedDepartment(visibleDepartments[0]);
      }
    }
  }, [teamScoped, visibleDepartments.length, selectedDepartment?.id]);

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
      toast.error(err, "Couldn't create the team.");
    } finally {
      setCreatingTeam(false);
    }
  };

  const [teamToDelete, setTeamToDelete] = useState<{ id: string; name?: string } | null>(null);
  const [deletingTeam, setDeletingTeam] = useState(false);
  const [teamToRename, setTeamToRename] = useState<{ id: string; name?: string } | null>(null);
  const [renameTeamValue, setRenameTeamValue] = useState('');
  const [renamingTeam, setRenamingTeam] = useState(false);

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
      toast.error(err, "Couldn't rename the team.");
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
      toast.success('Team deleted.');
    } catch (err) {
      toast.error(err, "Couldn't delete the team.");
    } finally {
      setDeletingTeam(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------
  const openView = useCallback(
    (view: ActiveView, opts: { team?: any; tab?: TeamTab } = {}) => {
      const target: ActiveView = view;
      if (target !== 'issues' && target !== 'bugs') setSelectedProjectFilter(null);
      if (opts.team) setSelectedDepartment(opts.team);
      if (opts.tab) setTeamTab(opts.tab);
      setActiveView(target);
    },
    []
  );

  // A doc mentioned in a chat or a task: open Docs and point it out.
  useEffect(() => {
    const onOpenDoc = (e: Event) => {
      const { id, name } = (e as CustomEvent<{ id: string; name: string }>).detail || ({} as any);
      if (!id && !name) return;
      setHighlightedSource({ snippet: '', title: name, documentId: id, nonce: Date.now() });
      setOpenIssueId(null); // a task's panel would cover the doc
      openView('documents');
    };
    window.addEventListener(OPEN_DOC_EVENT, onOpenDoc);
    return () => window.removeEventListener(OPEN_DOC_EVENT, onOpenDoc);
  }, [openView]);

  const openIssue = useCallback((issueId: string | null) => {
    if (issueId) setOpenIssueId(issueId);
  }, []);

  const openTeam = (dept: any, tab: TeamTab = 'tasks') => openView('teamview', { team: dept, tab });

  // There is no Teams page any more (teams are a list in the nav). Old links,
  // the palette's "Teams" and G T land on your current team instead.
  useEffect(() => {
    if (activeView === 'teams' && !viewBlocked) setActiveView('teamview');
  }, [activeView, viewBlocked]);

  /** Where a notification (in the list or the live banner) leads. */
  const routeNotification = (n: any) => {
    if (n.target_view === 'issues') {
      if (n.target_id) openIssue(n.target_id);
      else openView('issues');
    } else if (n.target_view === 'channels') {
      if (n.target_id) {
        const dept = departments.find((d) => d.id === n.target_id);
        const proj = projects.find((p) => p.id === n.target_id);
        if (dept) setSelectedDepartment(dept);
        if (proj) setSelectedProject(proj);
      }
      openView('channels');
    } else if (n.target_view === 'teamview') {
      const dept = n.target_id ? departments.find((d) => d.id === n.target_id) : null;
      openView('teamview', { team: dept || undefined, tab: 'tasks' });
    } else if (n.target_view === 'projects') {
      openView('projects');
    } else if (n.target_view === 'eod') {
      openView('eod');
    } else {
      openView('notifications');
    }
  };

  // Keep the address bar in step with what's on screen, so Back, refresh and
  // shared links all work.
  const pendingTeamFromUrl = useRef<string | null>(readLocation().team);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    // Old addresses may still carry ?drive= from the Google Drive connection (turned off); drop it.
    params.delete('drive');
    params.set('view', activeView);
    const teamId = activeView === 'teamview' ? selectedDepartment?.id || pendingTeamFromUrl.current : null;
    if (teamId) params.set('team', teamId);
    else params.delete('team');
    if (activeView === 'teamview') params.set('tab', teamTab);
    else params.delete('tab');
    const next = `${window.location.pathname}?${params.toString()}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (next === current) return;
    const firstWrite = !window.location.search.includes('view=');
    window.history[firstWrite ? 'replaceState' : 'pushState'](window.history.state, '', next);
  }, [activeView, selectedDepartment?.id, teamTab]);

  // Back and Forward
  useEffect(() => {
    const onPop = () => {
      const loc = readLocation();
      if (loc.team) {
        const dept = departments.find((d) => d.id === loc.team);
        if (dept) setSelectedDepartment(dept);
      }
      if (loc.tab) setTeamTab(loc.tab);
      setActiveView(loc.view || 'home');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [departments]);

  // A team named in the address opens once the teams have loaded.
  useEffect(() => {
    const wanted = pendingTeamFromUrl.current;
    if (!wanted || departments.length === 0) return;
    const dept = departments.find((d) => d.id === wanted);
    if (dept) setSelectedDepartment(dept);
    pendingTeamFromUrl.current = null;
  }, [departments]);

  const openIssueRecord = openIssueId ? issues.find((i) => i.id === openIssueId) || null : null;

  return (
    <PeopleProvider members={members}>
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        height: '100dvh',
        // 100% rather than 100vw: vw counts a visible scrollbar and overflows.
        width: '100%',
        bgcolor: linearTokens.colors.canvas,
        color: linearTokens.colors.textPrimary,
        overflow: 'hidden',
        fontFamily: linearTokens.typography.fontFamily,
      }}
    >
      <AppNav
        activeView={shownView}
        onNavigate={(view) => {
          // "Tasks" in the nav means every task, not the last project's.
          if (view === 'issues') setSelectedProjectFilter(null);
          openView(view as ActiveView);
        }}
        userName={currentUser?.name || currentUser?.email || 'You'}
        workspaceName={workspaceName}
        accessLabel={
          capabilities?.accessLabel
            ? myTeamLabel && !isManager
              ? `${capabilities.accessLabel}, ${myTeamLabel}`
              : capabilities.accessLabel
            : null
        }
        groups={[
          [
            { view: 'home', label: 'Home', shortcut: 'home' },
            { view: 'notifications', label: 'Notifications', count: unreadNotificationsCount, shortcut: 'notifications', show: !locked.has('notifications') },
            {
              view: 'issues',
              label: 'Tasks',
              shortcut: 'tasks',
              show: !locked.has('issues'),
              // A project's tasks belong to Projects in the nav.
              active: (shownView === 'issues' || shownView === 'bugs') && !(runsTeams && selectedProjectFilter),
            },
          ],
          [
            {
              view: 'teams',
              label: 'Teams',
              shortcut: 'teams',
              show: !locked.has('teams'),
              match: ['teamview'],
              // A list in the nav, not a page: pick a team and it opens.
              items: visibleDepartments.map((d: any) => ({
                id: d.id,
                label: d.name,
                active: shownView === 'teamview' && selectedDepartment?.id === d.id,
              })),
              onSelectItem: (id: string) => {
                const dept = visibleDepartments.find((d: any) => d.id === id);
                if (dept) openTeam(dept);
              },
              loading: loadingDepartments,
              emptyText: isManager ? 'No teams yet.' : 'You’re not in a team yet.',
              itemAction: isManager ? { label: 'New team', run: () => setShowCreateTeamModal(true) } : undefined,
            },
            {
              view: 'projects',
              label: 'Projects',
              shortcut: 'projects',
              show: runsTeams && !locked.has('projects'),
              active: shownView === 'projects' || (shownView === 'issues' && Boolean(selectedProjectFilter)),
              // Like Teams: a list in the nav. A project opens its tasks.
              // Finished projects stay on the All projects page, out of the way.
              items: visibleProjects
                .filter((p: any) => p.status !== 'completed' || p.id === selectedProjectFilter)
                .map((p: any) => ({
                id: p.id,
                label: p.name,
                active: shownView === 'issues' && selectedProjectFilter === p.id,
              })),
              onSelectItem: (id: string) => {
                setSelectedProjectFilter(id);
                setActiveView('issues');
              },
              loading: loadingProjects,
              emptyText: 'No projects yet.',
            },
            // Every team and project conversation in one place.
            { view: 'channels', label: 'Channels', show: !locked.has('channels') },
            { view: 'eod', label: 'Reports', shortcut: 'reports', show: !locked.has('eod') },
            { view: 'documents', label: 'Docs', shortcut: 'docs' },
          ],
          [{ view: 'godseye', label: 'Ask GodsEye', shortcut: 'godseye', show: Boolean(capabilities?.canUseGodsEye) && !locked.has('godseye') }],
        ]}
        menu={[
          { id: 'team', label: 'People', run: () => openView('team'), show: Boolean(capabilities?.canManageWorkspace) },
          // Team leads invite members into the teams they lead (the window limits the choices).
          { id: 'invite', label: 'Invite people', run: () => setShowTeammateModal(true), show: Boolean(capabilities?.canManageWorkspace || capabilities?.isLead) },
          'divider',
          { id: 'palette', label: 'Search', shortcut: 'palette', run: () => setCommandPaletteOpen(true) },
          { id: 'shortcuts', label: 'Keyboard shortcuts', shortcut: 'shortcuts', run: () => setShortcutsOpen(true) },
          { id: 'switch', label: 'Switch workspace', run: () => navigate('/workspace/selection?choose=1') },
          { id: 'bug', label: 'Report a bug', run: () => void openBugReport(), show: canReportBug() },
          'divider',
          { id: 'signout', label: 'Sign out', run: () => setSignOutConfirmOpen(true) },
        ]}
        onOpenPalette={() => setCommandPaletteOpen(true)}
      />

      {/* Main Content Canvas */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Where you are, quietly. Hidden on small screens, where the top bar says it. */}
        {!['home', 'teams', 'teamview', 'issues', 'bugs', 'projects', 'eod', 'notifications', 'channels', 'documents', 'team'].includes(shownView) && (
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              minHeight: 48,
              pt: 2,
              px: 3,
              flexShrink: 0,
            }}
          >
            <Typography
              component="h1"
              sx={{
                fontSize: linearTokens.typography.fontSize.regular,
                letterSpacing: linearTokens.typography.tracking.regular,
                fontWeight: linearTokens.typography.weights.normal,
                color: linearTokens.colors.textTertiary,
              }}
            >
              {VIEW_TITLES[shownView]}
            </Typography>
          </Box>
        )}


        {/* Active View Viewport (Full-bleed, no nested padding clutter) */}
        <Box
          key={shownView}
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
          {shownView === 'notifications' && (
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
              onNavigateTarget={routeNotification}
            />
          )}

          {shownView === 'home' && (
            <HomeView
              issues={visibleIssues}
              loadingIssues={loadingIssues}
              issuesFresh={issuesFresh}
              members={members}
              departments={departments}
              role={isManager ? 'manager' : capabilities?.isLead ? 'lead' : 'member'}
              teamIds={myDepartmentIds}
              ledTeamIds={capabilities?.leadDepartmentIds || []}
              canUseGodsEye={Boolean(capabilities?.canUseGodsEye) && !locked.has('godseye')}
              setup={isManager && stepsKnown && setup !== 'done' ? setup : null}
              setupLoading={!roleKnown || (isManager && !setupKnown && setup !== 'done')}
              onCreateTeam={() => setShowCreateTeamModal(true)}
              onAddTask={() => {
                setSelectedProjectFilter(null);
                setActiveView('issues');
                setCreateIssueTrigger({ type: 'feature', nonce: Date.now() });
              }}
              onOpenIssue={openIssue}
              onOpenView={(view) => openView(view)}
              onOpenReport={(report) => {
                setHighlightedSource({ snippet: '', reportId: report.id, reportDate: report.date, nonce: Date.now() });
                openView('eod');
              }}
              onInvite={capabilities?.canManageWorkspace || capabilities?.isLead ? () => setShowTeammateModal(true) : undefined}
            />
          )}

          {shownView === 'issues' && (
            <IssuesWorkspace
              title="Tasks"
              loading={loadingIssues}
              initialTypeFilter="all"
              initialProjectId={selectedProjectFilter}
              highlightSnippet={highlightedSource?.snippet || null}
              onHighlightShown={handleHighlightShown}
              initialScope={runsTeams ? issueScope : undefined}
              projects={visibleProjects}
              departments={visibleDepartments}
              members={visibleMembers}
              externalIssues={visibleIssues}
              externalCreateTrigger={createIssueTrigger}
              onExternalCreateHandled={clearCreateIssueTrigger}
              onIssueDeleted={handleIssueDeleted}
            />
          )}

          {shownView === 'bugs' && (
            <IssuesWorkspace
              title="Errors"
              loading={loadingIssues}
              initialTypeFilter="bug"
              initialProjectId={selectedProjectFilter}
              projects={visibleProjects}
              departments={visibleDepartments}
              members={visibleMembers}
              externalIssues={visibleIssues}
              externalCreateTrigger={createIssueTrigger}
              onExternalCreateHandled={clearCreateIssueTrigger}
              onIssueDeleted={handleIssueDeleted}
            />
          )}

          {shownView === 'projects' && (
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
              loading={loadingProjects}
            />
          )}

          {shownView === 'eod' && (
            <EodReportsView
              departments={visibleDepartments}
              members={visibleMembers}
              allMembers={members}
              issues={visibleIssues}
              onOpenIssue={openIssue}
              highlightSnippet={highlightedSource?.snippet || null}
              highlightReportId={highlightedSource?.reportId || null}
              highlightReportDate={highlightedSource?.reportDate || null}
              onHighlightShown={handleHighlightShown}
            />
          )}

          {shownView === 'teamview' && (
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
              onRenameTeam={isManager ? handleRenameTeam : undefined}
              onDeleteTeam={isManager ? handleDeleteTeam : undefined}
              onCreateTeam={isManager ? () => setShowCreateTeamModal(true) : undefined}
              loadingIssues={loadingIssues}
              onIssueDeleted={handleIssueDeleted}
              onRefreshMembers={refreshMembers}
            />
          )}

          {shownView === 'channels' && (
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

          {shownView === 'godseye' && capabilities && !capabilities.canUseGodsEye && (
            // Opened by its address: say so instead of offering a box whose questions are refused.
            <Box sx={{ flex: 1, overflow: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 } }}>
              <EmptyState actionLabel="Go to Home" onAction={() => openView('home')}>
                GodsEye is available to the master admin, CEO, admins and team leads.
              </EmptyState>
            </Box>
          )}

          {shownView === 'godseye' && (!capabilities || capabilities.canUseGodsEye) && (
            <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <GodsEye
                issues={visibleIssues}
                onOpenIssue={openIssue}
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
                      openIssue(resolvedIssueId);
                      return;
                    }
                    if (target.projectId) setSelectedProjectFilter(target.projectId);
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

          {shownView === 'documents' && (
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

          {shownView === 'team' && (
            <Box sx={{ flex: 1, overflow: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 }, pb: 12 }}>
              <TeamManagement
                initialMembers={visibleMembers}
                initialDepartments={visibleDepartments}
                initialInvitations={invitations}
                onOpenCreateTeam={() => setShowCreateTeamModal(true)}
                onOpenInvite={() => setShowTeammateModal(true)}
                onDeleteTeam={handleDeleteTeam}
                onMemberChanged={(uid, patch) => {
                  // Patch the full list: admins only see part of it on this screen.
                  setMembers((prev) => {
                    const next = patch
                      ? prev.map((m) => (m.uid === uid ? { ...m, ...patch } : m))
                      : prev.filter((m) => m.uid !== uid);
                    if (currentWorkspace?.id) setWorkspaceCacheField(currentWorkspace.id, 'members', next);
                    return next;
                  });
                }}
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Top-Right Live Notification Banner */}
      {bannerNotification && (
        <Box {...pressable()}
          onClick={() => {
            const n = bannerNotification;
            setBannerNotification(null);
            if (!n.is_read) {
              setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item)));
              markNotificationRead(n.id).catch(console.error);
            }
            routeNotification(n);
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
          <TextButton
            aria-label="Dismiss notification"
            onClick={(e) => {
              e.stopPropagation();
              dismissBanner();
            }}
            sx={{ flexShrink: 0, fontSize: linearTokens.typography.fontSize.small, mt: -0.25 }}
          >
            Dismiss
          </TextButton>
        </Box>
      )}

      {/* Global Quick Find (⌘K) */}
      <ShortcutsDialog
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        canCreate={Boolean(capabilities?.canCreateIssue) && !locked.has('issues')}
        runsTeams={runsTeams && !locked.has('projects')}
        canGodsEye={Boolean(capabilities?.canUseGodsEye) && !locked.has('godseye')}
        hidden={lockedList}
      />
      <CommandPalette
        open={commandPaletteOpen}
        onClose={(shouldOpen) => setCommandPaletteOpen(shouldOpen || false)}
        onSelectView={(view: ActiveView) => openView(view)}
        onOpenInvite={() => setShowTeammateModal(true)}
        onAskGodsEye={() => openView('godseye')}
        onSwitchWorkspace={() => navigate('/workspace/selection?choose=1')}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        hidden={lockedList}
        onTriggerCreateIssue={() => {
          setActiveView('issues');
          setCreateIssueTrigger({ type: 'feature', nonce: Date.now() });
        }}
        onTriggerReportBug={() => {
          setActiveView('bugs');
          setCreateIssueTrigger({ type: 'bug', nonce: Date.now() });
        }}
      />

      {/* The one issue panel, opened from Home, notifications, GodsEye or anywhere else */}
      {openIssueRecord && (
        <IssueDetailDrawer
          issue={openIssueRecord}
          onClose={() => setOpenIssueId(null)}
          onDeleted={(deletedId) => {
            setOpenIssueId(null);
            handleIssueDeleted(deletedId);
          }}
          projects={visibleProjects}
          departments={visibleDepartments}
          members={visibleMembers}
        />
      )}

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
                ...primaryButtonSx,
              }}
            >
              {creatingTeam ? 'Creating...' : 'Create Team'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>

      {/* Delete Team Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(teamToDelete)}
        title="Delete team?"
        confirmLabel="Delete team"
        busyLabel="Deleting…"
        busy={deletingTeam}
        onConfirm={confirmDeleteTeam}
        onCancel={() => setTeamToDelete(null)}
      >
        <ConfirmTarget>{teamToDelete?.name}</ConfirmTarget> will be deleted, along with its channel messages and shared files. Its projects and issues stay but won't belong to a team. This can't be undone.
      </ConfirmDialog>

      {/* Sign Out Confirmation Modal */}
      <ConfirmDialog
        open={signOutConfirmOpen}
        title="Sign out?"
        confirmLabel="Sign out"
        busyLabel="Signing out…"
        busy={signingOut}
        onConfirm={async () => {
          setSigningOut(true);
          try {
            await signOut();
          } finally {
            setSigningOut(false);
            setSignOutConfirmOpen(false);
            navigate('/auth/signin', { replace: true });
          }
        }}
        onCancel={() => !signingOut && setSignOutConfirmOpen(false)}
      >
        Are you sure you want to sign out of CEODesk?
      </ConfirmDialog>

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
                ...primaryButtonSx,
              }}
            >
              {renamingTeam ? 'Saving...' : 'Save Name'}
            </Button>
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
    </PeopleProvider>
  );
}

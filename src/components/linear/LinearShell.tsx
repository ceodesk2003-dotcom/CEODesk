'use client';

import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Button,
} from '@mui/joy';
import { linearTokens, primaryButtonSx } from '../../theme/linearTheme';
import { isMacOS, shortcutFor, shortcutText } from '../../lib/keyboardShortcuts';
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
  getChannelUnreadCounts,
  subscribeToWorkspaceChatInserts,
  getEodReportById,
} from '../../lib/supabaseService';
import { CHANNEL_READ_EVENT, channelKeyOf } from '../../lib/channelReads';
import { Modal, ModalDialog, Input } from '@mui/joy';
import { setWorkspaceCacheField } from '../../lib/sessionCache';

// Company OS Views
import IssuesWorkspace from './IssuesWorkspace';
import ShortcutsDialog from './ShortcutsDialog';
import { OPEN_DOC_EVENT } from '../../lib/linkedDocs';
import { OPEN_TARGET_EVENT } from '../../lib/openTarget';
import SearchBar from './CommandPalette';
import SearchResultsView from '../search/SearchResultsView';
import { useSearchCommands } from '../search/useSearchCommands';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';
import { canReportBug, openBugReport } from '../../lib/bugReport';
import NotificationsView from './NotificationsView';
import type { GodsEyeSource, GodsEyeSourceTarget } from '../../views/GodsEye';
import AddTeammateModal from '../AddTeammateModal';
import ProfileNameModal from './ProfileNameModal';
import { PeopleProvider } from '../ui/People';
import TodosView from '../todos/TodosView';
import InboxView from '../inbox/InboxView';
import { useInbox } from '../inbox/useInbox';
import { OPEN_INBOX_EVENT } from '../../lib/inboxEvents';
import ConfirmDialog, { ConfirmTarget } from '../ConfirmDialog';
import { useToast } from '../../contexts/ToastContext';
import NewProjectDialog from './NewProjectDialog';
import { useWorkspaceData } from './shell/useWorkspaceData';
import AppNav, { type NavView } from './shell/AppNav';
import DemoBar, { DEMO_BAR_HEIGHT, type DemoRole } from './shell/DemoBar';
import DemoWelcome, { forgetDemoVisitor, useDemoWelcome, useDemoVisitorName } from './shell/DemoWelcome';
import DemoSeatNames, { useDemoSeat, useSeatMembers } from './shell/DemoSeatNames';
import DemoRating from './shell/DemoRating';
import type { SearchTarget } from './CommandPalette';
import { PROJECT_TABS, type ProjectTab } from './projectTabs';
import IssueDetailDrawer from './IssueDetailDrawer';
import QuickIssueModal from './QuickIssueModal';
import HomeView from '../home/HomeView';
import { setupStep, lockedViews, rememberedDone, rememberDone, type SetupStep } from '../../lib/home/setup';
import dynamic from 'next/dynamic';

// Larger pages most visits don't open first: each loads as its own file.
// Home and Tasks stay in the main bundle because they're the landing pages.
const loadProjects = () => import('./ProjectsView');
const loadTeamWorkspace = () => import('./TeamWorkspaceView');
const loadTeams = () => import('./TeamsView');
const loadProjectWorkspace = () => import('./ProjectWorkspaceView');
const loadChat = () => import('../Chat');
const loadReports = () => import('./EodReportsView');
const loadGodsEye = () => import('../../views/GodsEye');
const loadPeople = () => import('../../views/TeamManagement');
const loadDocs = () => import('./DriveDocumentManager');
// `loading` gives each page its own Suspense boundary. Without one, a page whose
// file hasn't arrived yet suspends up to the app's root boundary and the whole
// screen (nav included) blanks for a moment. With it, only the page area waits.
// Next requires the options written inline in each call (an object literal).
const ProjectsView = dynamic(loadProjects, { loading: () => null });
const TeamWorkspaceView = dynamic(loadTeamWorkspace, { loading: () => null });
const TeamsView = dynamic(loadTeams, { loading: () => null });
const ProjectWorkspaceView = dynamic(loadProjectWorkspace, { loading: () => null });
const Chat = dynamic(loadChat, { loading: () => null });
const EodReportsView = dynamic(loadReports, { loading: () => null });
const GodsEye = dynamic(loadGodsEye, { loading: () => null });
const TeamManagement = dynamic(loadPeople, { loading: () => null });
const DriveDocumentManager = dynamic(() => loadDocs().then((m) => m.DriveDocumentManager), { loading: () => null });

/** Fetch the other pages once the app is idle, so switching to them is instant. */
function preloadPages() {
  [loadProjects, loadTeamWorkspace, loadTeams, loadProjectWorkspace, loadChat, loadReports, loadGodsEye, loadPeople, loadDocs].forEach((load) =>
    load().catch(() => {})
  );
}

import { pressable } from '@/lib/a11y';

type ActiveView = 'home' | 'notifications' | 'inbox' | 'teams' | 'issues' | 'bugs' | 'projects' | 'projectview' | 'teamview' | 'company' | 'eod' | 'todos' | 'godseye' | 'documents' | 'team';

const VIEW_TITLES: Record<ActiveView, string> = {
  home: 'Home',
  notifications: 'Notifications',
  inbox: 'Inbox',
  teams: 'Teams',
  issues: 'Tasks',
  bugs: 'Errors',
  projects: 'Projects',
  projectview: 'Project',
  company: 'Company',
  teamview: 'Team',
  eod: 'Reports',
  todos: 'To-do',
  godseye: 'GodsEye',
  documents: 'Docs',
  team: 'People',
};

const VALID_VIEWS: ActiveView[] = ['home', 'notifications', 'inbox', 'teams', 'issues', 'bugs', 'projects', 'projectview', 'teamview', 'company', 'eod', 'todos', 'godseye', 'documents', 'team'];
const TEAM_TABS = ['tasks', 'channel', 'docs', 'reports', 'people'] as const;
type TeamTab = (typeof TEAM_TABS)[number];

/** The view, team, project and tab named in the address bar, if any. */
function readLocation() {
  if (typeof window === 'undefined')
    return { view: null as ActiveView | null, who: null as 'all' | null, team: null as string | null, tab: null as TeamTab | null, project: null as string | null, ptab: null as ProjectTab | null };
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view') as ActiveView | null;
  const rawTab = params.get('tab') as TeamTab | null;
  return {
    // Google Drive connection is turned off (2026-12-17); ?drive=connected no longer opens Docs.
    // view: rawView && VALID_VIEWS.includes(rawView) ? rawView : params.get('drive') === 'connected' ? 'documents' : null,
    // The Channels page is gone: its old links open the company channel.
    // The Channels page is gone: its old links open the company channel.
    view: (rawView as string) === 'channels' ? 'company' : rawView && VALID_VIEWS.includes(rawView) ? rawView : null,
    team: params.get('team'),
    /** Tasks: "everyone" keeps Everyone selected after a reload. */
    who: params.get('who') === 'everyone' ? ('all' as const) : null,
    // Old links said "overview"; that page is now the team's tasks.
    // Old links said "overview" or "projects"; those parts are now the team's tasks and its projects line.
    tab: ['overview', 'projects'].includes(rawTab as string) ? 'tasks' : rawTab && (TEAM_TABS as readonly string[]).includes(rawTab) ? rawTab : null,
    project: params.get('project'),
    ptab: (PROJECT_TABS as readonly string[]).includes(params.get('ptab') || '') ? (params.get('ptab') as ProjectTab) : null,
  };
}

export default function LinearShell() {
  const { currentWorkspace, currentUser, capabilities, signOut, workspaces, userProfile, timeZone } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  // Master admin, CEO and admins run the whole workspace. Everyone else (team
  // leads and members) works inside the teams they belong to.
  const isManager = Boolean(capabilities?.isManager);
  const teamScoped = !isManager;
  const runsTeams = isManager || Boolean(capabilities?.isLead);
  // The shared demo company: no inviting, no renaming yourself (see DemoBar).
  const isDemo = Boolean(currentWorkspace?.isDemo);
  // Arriving in the demo as someone: what the company is and who you are in it, once per person per session.
  const demoRole = isDemo ? ((userProfile?.demo_role as DemoRole) || null) : null;
  const demoWelcome = useDemoWelcome(demoRole);
  const visitorName = useDemoVisitorName(isDemo);
  // Leaving the demo asks first how clear the company became.
  const [ratingOpen, setRatingOpen] = useState(false);

  // Role-based initial view from centralized capabilities or URL parameters
  const [activeView, setActiveView] = useState<ActiveView>(
    () => readLocation().view || 'home'
  );
  // Search, at the bottom of every main page: in use or not, and its words.
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  // The words the Search button was pressed on: the search page may now let the AI order them.
  const [searchSubmitted, setSearchSubmitted] = useState('');
  const searching = searchText.trim().length > 0;
  // Ends the search: the page the person was on comes back as they left it.
  const endSearch = useCallback(() => {
    setSearchText('');
    setSearchSubmitted('');
    setSearchOpen(false);
  }, []);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [showTeammateModal, setShowTeammateModal] = useState(false);
  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);
  // The "New project" window, opened in place from the top right or the nav.
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [teamTab, setTeamTab] = useState<TeamTab>(() => readLocation().tab || 'tasks');
  // The project page: which project, which tab, and whether it was opened in
  // the app (then Back goes back) or from an address (then Back goes up).
  const [projectId, setProjectId] = useState<string | null>(() => readLocation().project);
  const [projectTab, setProjectTab] = useState<ProjectTab>(() => readLocation().ptab || 'tasks');
  // Mine or Everyone on the Tasks page; kept in the address so a reload keeps it.
  const [taskScope, setTaskScope] = useState<'all' | 'mine'>(() => readLocation().who || 'mine');
  const [projectOpenedHere, setProjectOpenedHere] = useState(false);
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
    members: loadedMembers,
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
  // In the demo, the seat is shown with the visitor's name: in every list, picker, avatar and search (see lib/demoSeat).
  const seatSwapper = useDemoSeat();
  const members = useSeatMembers(loadedMembers);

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
      setNewTask(null);
    }
  }, [stepsKnown, viewBlocked, activeView]);
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string | null>(null);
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
  // The one "New task" window. It opens from the sidebar, ⌘K or the
  // shortcut, on top of the page you're on, and starts from that page: a
  // team page chooses the team, a project's tasks choose the project, the
  // Errors page chooses "Error".
  // Words from the Home search ("new to-do call the bank"), ready in the To-do page's add box
  // once: the page takes them and they are forgotten, so a later visit starts empty.
  const [todoDraft, setTodoDraft] = useState<{ text: string; n: number }>({ text: '', n: 0 });
  // Private conversations, for the Inbox page and its count in the navigation.
  const inbox = useInbox(currentWorkspace?.id, currentUser?.uid || currentUser?.id);
  /** Someone to open a conversation with when the Inbox opens. */
  const [inboxWith, setInboxWith] = useState<string | null>(null);
  const [newTask, setNewTask] = useState<{
    type: 'feature' | 'bug';
    title?: string;
    assigneeId?: string | null;
    departmentId: string | null;
    projectId: string | null;
    /** A day already picked in a search form. */
    dueDate?: string | null;
  } | null>(null);

  // A deleted issue disappears from lists and its unread notifications go with it.
  const handleIssueDeleted = (deletedId: string) => {
    removeIssue(deletedId);
    setNotifications((prev) =>
      prev.filter((n) => !(n.target_view === 'issues' && n.target_id === deletedId && !n.is_read))
    );
  };

  // New messages per channel, for the counts in the navigation. One call on
  // opening; again shortly after someone else posts or you read a channel.
  const [channelUnread, setChannelUnread] = useState<Record<string, number>>({});
  useEffect(() => {
    const wsId = currentWorkspace?.id;
    const uid = currentUser?.uid || currentUser?.id;
    if (!wsId || !uid) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const load = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        getChannelUnreadCounts(wsId)
          .then((counts) => !stopped && setChannelUnread(counts))
          .catch(console.error);
      }, 500);
    };
    load();
    const unsub = subscribeToWorkspaceChatInserts(wsId, (row) => {
      if (row?.sender_id && row.sender_id === uid) return;
      load();
    });
    const onRead = (e: Event) => {
      const channel = (e as CustomEvent<{ channel: string }>).detail?.channel;
      if (channel) setChannelUnread((prev) => (prev[channel] ? { ...prev, [channel]: 0 } : prev));
      load();
    };
    window.addEventListener(CHANNEL_READ_EVENT, onRead);
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      unsub();
      window.removeEventListener(CHANNEL_READ_EVENT, onRead);
    };
  }, [currentWorkspace?.id, currentUser?.uid, currentUser?.id]);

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

  // Empty while the workspace loads (a blank line keeps its place); never a stand-in name.
  const workspaceName = currentWorkspace?.companyName || currentWorkspace?.name || '';
  const currentUid = currentUser?.uid || currentUser?.id;
  const currentMemberRecord = members.find((m) => m.uid === currentUid);
  const myTeamNames: string[] = currentMemberRecord?.departmentNames || (currentMemberRecord?.departmentName ? [currentMemberRecord.departmentName] : []);
  const myTeamLabel = myTeamNames.length > 0 ? myTeamNames.join(', ') : null;

  // Team leads and members see only the teams they belong to.
  const myDepartmentIds: string[] = currentMemberRecord?.departmentIds || (currentMemberRecord?.departmentId ? [currentMemberRecord.departmentId] : []);
  const visibleDepartments = teamScoped
    ? departments.filter((d) => myDepartmentIds.includes(d.id))
    : departments;
  // Members follow their own work: the projects they are on or lead.
  // Team leads also follow everything in the teams they lead (same rule as the database).
  const ledDepartmentIds: string[] = capabilities?.leadDepartmentIds || [];
  const visibleProjects = teamScoped
    ? projects.filter(
        (p) =>
          (p.department_id && ledDepartmentIds.includes(p.department_id)) ||
          (Array.isArray(p.memberIds) && p.memberIds.includes(currentUid)) ||
          (Boolean(currentUid) && p.lead_id === currentUid)
      )
    : projects;
  const visibleProjectIdSet = new Set(visibleProjects.map((p) => p.id));
  const visibleIssues = teamScoped
    ? issues.filter(
        (i) =>
          (i.department_id && ledDepartmentIds.includes(i.department_id)) ||
          (i.departmentId && ledDepartmentIds.includes(i.departmentId)) ||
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

  // The nav's own places: your team(s) and the projects you're on.
  const myTeams = departments.filter((d) => myDepartmentIds.includes(d.id));
  // A project's lead is on it even if they were later taken off its people list.
  const isOnProject = (p: any) => (Array.isArray(p.memberIds) && p.memberIds.includes(currentUid)) || (Boolean(currentUid) && p.lead_id === currentUid);
  const myProjects = projects.filter(isOnProject);

  const canCreateTask = Boolean(capabilities?.canCreateIssue) && !locked.has('issues');
  // New task: go to your tasks, where it will appear, and open the form there.
  // The form starts with the team or project you were looking at.
  // Going to another page (from the search page, the sidebar or a link) ends the search there.
  const placeKey = `${shownView}|${selectedDepartment?.id || ''}|${projectId || ''}|${teamTab}|${projectTab}`;
  const lastPlace = useRef(placeKey);
  useEffect(() => {
    if (lastPlace.current === placeKey) return;
    lastPlace.current = placeKey;
    endSearch();
  }, [placeKey, endSearch]);

  const openNewTask = () => openTaskForm();
  const openNewError = () => openTaskForm('bug');
  function openTaskForm(type?: 'bug' | 'feature') {
    if (!canCreateTask) return;
    // The page you're on fills in what it knows: a project's team, and a
    // team's project when the team has exactly one that is still running.
    const teamId = shownView === 'teamview' ? selectedDepartment?.id || null : null;
    const teamProjects = teamId
      ? visibleProjects.filter((p: any) => p.department_id === teamId && p.status !== 'completed')
      : [];
    const pageProjectId =
      shownView === 'projectview'
        ? projectId
        : shownView === 'issues' || shownView === 'bugs'
          ? selectedProjectFilter || null
          : teamProjects.length === 1
            ? teamProjects[0].id
            : null;
    const pageProject = pageProjectId ? visibleProjects.find((p: any) => p.id === pageProjectId) : null;
    const form = {
      type: type || (shownView === 'bugs' ? 'bug' : 'feature'),
      departmentId: teamId || pageProject?.department_id || null,
      projectId: pageProjectId,
    } as const;
    // The form opens where you are, and you stay there after saving: a task
    // given to someone else isn't in "Mine", so jumping there hid it.
    setNewTask(form);
  }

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
      // Next step: the people in it. Open the team on its People tab.
      if (createdMatch) openTeam(createdMatch, 'people');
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
  const [profileNameOpen, setProfileNameOpen] = useState(false);

  // After you change your name: reload the people list so it shows everywhere.
  const reloadMembersAfterRename = async () => {
    if (!currentWorkspace?.id) return;
    try {
      const memberList = (await getAllUsersInWorkspace(currentWorkspace.id)) || [];
      setWorkspaceCacheField(currentWorkspace.id, 'members', memberList);
      setMembers(memberList);
    } catch (err) {
      // The name is saved; lists catch up on the next load.
      console.warn('Couldn’t reload people after the name change', err);
    }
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
      // Even the page you're on: choosing it shows it, not the search.
      endSearch();
    },
    [endSearch]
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

  const openProject = useCallback(
    (id: string, tab: ProjectTab = 'tasks') => {
      setProjectId(id);
      setProjectTab(tab);
      setProjectOpenedHere(true);
      openView('projectview');
    },
    [openView]
  );
  /** Opens a channel where it lives, by its team or project id; no id is the company channel. */
  const openChannel = (id: string | null) => {
    const team = id ? visibleDepartments.find((d: any) => d.id === id) : null;
    if (team && !locked.has('teamview')) return openTeam(team, 'channel');
    if (id && visibleProjects.some((p: any) => p.id === id)) return openProject(id, 'channel');
    openView('company');
  };

  const leaveProject = () => {
    if (projectOpenedHere) window.history.back();
    else openView(isManager ? 'projects' : 'home');
  };

  // The Teams page is for the people who run the workspace. For everyone else,
  // old links, the palette's "Teams" and G T land on their own team.
  useEffect(() => {
    if (activeView === 'teams' && !viewBlocked && roleKnown && !isManager) setActiveView('teamview');
  }, [activeView, viewBlocked, roleKnown, isManager]);

  /**
   * Opens a report where it lives: your own in My report; someone else's in
   * their team's Reports, or else in a project's Reports it was ticked for.
   * When only its id is known, it is looked up first.
   */
  const openReport = async (ref: { id: string; date?: string | null; userId?: string | null; departmentId?: string | null; projectIds?: string[] }) => {
    let report: any = ref;
    if (!ref.userId || !ref.date) {
      const row = await getEodReportById(ref.id).catch(() => null);
      if (row) report = { id: row.id, date: row.report_date, userId: row.user_id, departmentId: row.department_id, projectIds: row.projectIds };
    }
    setHighlightedSource({ snippet: '', reportId: report.id, reportDate: report.date || undefined, nonce: Date.now() });
    if (!report.userId || report.userId === currentUid) return openView('eod');
    const author = members.find((m: any) => m.uid === report.userId);
    const authorTeams: string[] = author?.departmentIds || (author?.departmentId ? [author.departmentId] : []);
    const team =
      visibleDepartments.find((d: any) => d.id === report.departmentId) ||
      visibleDepartments.find((d: any) => authorTeams.includes(d.id));
    if (team && !locked.has('teamview')) return openTeam(team, 'reports');
    const projectId = (report.projectIds || []).find((id: string) => visibleProjects.some((p: any) => p.id === id));
    if (projectId) return openProject(projectId, 'reports');
    openView('eod');
  };

  // Search: what it can match by name without the server, and where a result leads.
  const searchData = useMemo(
    () => ({
      workspaceId: currentWorkspace?.id,
      uid: currentUid,
      issues: visibleIssues,
      people: visibleMembers,
      teams: visibleDepartments,
      projects: visibleProjects,
      // Only to name who wrote a record you may read; search itself looks through the lists above.
      allPeople: members,
      allTeams: departments,
    }),
    // The lists are rebuilt each render; the search window only reads them while open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentWorkspace?.id, currentUid, issues, members, departments, projects, teamScoped]
  );
  const [godsEyeDraft, setGodsEyeDraft] = useState<{ text: string; nonce: number; send?: boolean } | null>(null);
  // Pages Home's search must never offer: not set up yet, or not this person's.
  const homeHiddenPages = useMemo(
    () => [
      ...lockedList,
      ...(capabilities?.canManageWorkspace ? [] : ['team']),
      ...(capabilities?.canUseGodsEye ? [] : ['godseye']),
    ],
    [lockedList, capabilities?.canManageWorkspace, capabilities?.canUseGodsEye]
  );
  const openSearchTarget = (target: SearchTarget) => {
    switch (target.type) {
      case 'team': {
        const team = visibleDepartments.find((d: any) => d.id === target.teamId);
        if (team) openTeam(team, target.tab);
        return;
      }
      case 'project':
        return openProject(target.projectId, target.tab);
      case 'issue':
        return openIssue(target.issueId);
      case 'message':
        if (target.snippet) setHighlightedSource({ snippet: target.snippet, nonce: Date.now() });
        return openChannel(target.teamId || target.projectId || null);
      case 'report':
        return void openReport({ id: target.id, date: target.date, userId: target.userId, departmentId: target.departmentId });
      case 'doc':
        setHighlightedSource({ snippet: '', title: target.name, documentId: target.id, nonce: Date.now() });
        return openView('documents');
      case 'person': {
        // Their team's People, where their role and work are; admins see everyone on People.
        const person = members.find((m: any) => m.uid === target.uid);
        const theirTeams: string[] = person?.departmentIds || (person?.departmentId ? [person.departmentId] : []);
        const team = visibleDepartments.find((d: any) => theirTeams.includes(d.id));
        if (team && !locked.has('teamview')) return openTeam(team, 'people');
        if (capabilities?.canManageWorkspace) return openView('team');
        return;
      }
      case 'ask':
        setGodsEyeDraft({ text: target.question, nonce: Date.now(), send: target.send });
        return openView('godseye');
    }
  };

  // Everything search can bring: each only for people who may use it, each opening as it does from its own page.
  const searchInvite = !isDemo && (capabilities?.canManageWorkspace || capabilities?.isLead) ? () => setShowTeammateModal(true) : undefined;
  const searchNewTeam = isManager && !isDemo && !locked.has('teams') ? () => setShowCreateTeamModal(true) : undefined;
  const searchNewProject = capabilities?.canCreateProject && !locked.has('projects') ? () => setNewProjectOpen(true) : undefined;
  const searchCommands = useSearchCommands({
    hidden: lockedList,
    done: endSearch,
    onSelectView: (view: ActiveView) => openView(view),
    onNewTask: canCreateTask ? openNewTask : undefined,
    onNewError: canCreateTask ? openNewError : undefined,
    onNewTodo: () => {
      setTodoDraft((d) => ({ text: '', n: d.n + 1 }));
      openView('todos');
    },
    onNewProject: searchNewProject,
    onNewTeam: searchNewTeam,
    onOpenInvite: searchInvite,
    onAskGodsEye: () => openView('godseye'),
    onSwitchWorkspace: () => navigate('/workspace/selection?choose=1'),
    onOpenShortcuts: () => setShortcutsOpen(true),
  });

  // Anything in the app can open a task, message or report the way search does.
  const openSearchTargetRef = useRef(openSearchTarget);
  openSearchTargetRef.current = openSearchTarget;
  useEffect(() => {
    const onOpenTarget = (e: Event) => {
      const target = (e as CustomEvent<SearchTarget>).detail;
      if (target) openSearchTargetRef.current(target);
    };
    window.addEventListener(OPEN_TARGET_EVENT, onOpenTarget);
    return () => window.removeEventListener(OPEN_TARGET_EVENT, onOpenTarget);
  }, []);

  /** Where a notification (in the list or the live banner) leads. */
  // "Message <name>" anywhere in the app opens the Inbox at that conversation.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const uid = (e as CustomEvent<{ uid: string }>).detail?.uid;
      if (!uid) return;
      setInboxWith(uid);
      openView('inbox');
    };
    window.addEventListener(OPEN_INBOX_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_INBOX_EVENT, onOpen);
  }, [openView]);

  const routeNotification = (n: any) => {
    if (n.target_view === 'issues') {
      if (n.target_id) openIssue(n.target_id);
      else openView('issues');
    } else if (n.target_view === 'channels') {
      // A message: open its channel and point it out.
      if (n.body) setHighlightedSource({ snippet: n.body, nonce: Date.now() });
      openChannel(n.target_id || null);
    } else if (n.target_view === 'teamview') {
      const dept = n.target_id ? departments.find((d) => d.id === n.target_id) : null;
      openView('teamview', { team: dept || undefined, tab: 'tasks' });
    } else if (n.target_view === 'projects') {
      if (n.target_id && projects.some((p) => p.id === n.target_id)) openProject(n.target_id);
      else openView('projects');
    } else if (n.target_view === 'eod') {
      if (n.target_id) void openReport({ id: n.target_id });
      else openView('eod');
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
    if (activeView === 'projectview' && projectId) {
      params.set('project', projectId);
      params.set('ptab', projectTab);
    } else {
      params.delete('project');
      params.delete('ptab');
    }
    if (activeView === 'issues' && taskScope === 'all') params.set('who', 'everyone');
    else params.delete('who');
    const next = `${window.location.pathname}?${params.toString()}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (next === current) return;
    const firstWrite = !window.location.search.includes('view=');
    window.history[firstWrite ? 'replaceState' : 'pushState'](window.history.state, '', next);
  }, [activeView, selectedDepartment?.id, teamTab, projectId, projectTab, taskScope]);

  // Back and Forward
  useEffect(() => {
    const onPop = () => {
      const loc = readLocation();
      if (loc.team) {
        const dept = departments.find((d) => d.id === loc.team);
        if (dept) setSelectedDepartment(dept);
      }
      if (loc.tab) setTeamTab(loc.tab);
      if (loc.project) setProjectId(loc.project);
      if (loc.ptab) setProjectTab(loc.ptab);
      setTaskScope(loc.who || 'mine');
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

  // One main action per page, in the same place (top right).
  const pageAction: { label: string; run: () => void; title?: string } | null =
    shownView === 'projects' && capabilities?.canCreateProject && !locked.has('projects')
      ? { label: 'New project', run: () => setNewProjectOpen(true) }
      : shownView === 'teams' && isManager && !isDemo && !locked.has('teams')
      ? { label: 'New team', run: () => setShowCreateTeamModal(true) }
      : canCreateTask
      ? { label: 'New task', run: openNewTask, title: `New task (${shortcutText(shortcutFor('newTask', isMacOS()))})` }
      : null;

  // Leave the demo: forget the pass, sign out on this browser, back to the demo's door.
  const leaveDemo = async () => {
    await fetch('/api/demo/enter', { method: 'DELETE' }).catch(() => {});
    forgetDemoVisitor();
    await signOut().catch(() => {});
    window.location.assign('/demo');
  };

  return (
    <PeopleProvider members={members}>
    {isDemo && <DemoBar current={(userProfile?.demo_role as DemoRole) || null} onLeave={async () => setRatingOpen(true)} />}
    {isDemo && demoRole && demoWelcome.open && <DemoWelcome role={demoRole} onClose={demoWelcome.close} />}
    {seatSwapper && <DemoSeatNames swap={seatSwapper} />}
    {isDemo && demoRole && (
      <DemoRating open={ratingOpen} name={visitorName} role={demoRole} onStay={() => setRatingOpen(false)} onLeave={leaveDemo} />
    )}
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        height: isDemo ? `calc(100dvh - ${DEMO_BAR_HEIGHT}px)` : '100dvh',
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
        userName={(isDemo && visitorName) || currentUser?.name || currentUser?.email || 'You'}
        workspaceName={workspaceName}
        placesLoading={!(workspaceDoneBefore || (roleKnown && !isManager) || stepsKnown)}
        accessLabel={
          capabilities?.accessLabel
            ? myTeamLabel && !isManager
              ? `${capabilities.accessLabel}, ${myTeamLabel}`
              : capabilities.accessLabel
            : null
        }
        groupTitles={[undefined, 'Workspace', undefined]}
        groups={[
          // Your work, every day.
          [
            { view: 'home', label: 'Home', shortcut: 'home' },
            { view: 'notifications', label: 'Notifications', count: unreadNotificationsCount, shortcut: 'notifications', show: !locked.has('notifications') },
            { view: 'inbox', label: 'Inbox', count: inbox.unread },
            {
              view: 'issues',
              label: 'Tasks',
              shortcut: 'tasks',
              show: !locked.has('issues'),
              // A project's tasks belong to that project in the nav.
              active: (shownView === 'issues' || shownView === 'bugs') && !selectedProjectFilter,
              onSelect: () => {
                setSelectedProjectFilter(null);
                openView('issues');
              },
            },
            { view: 'eod', label: 'My report', shortcut: 'reports', show: !locked.has('eod') },
            { view: 'todos', label: 'To-do' },
          ],
          // The company's shared places.
          [
            {
              view: 'company',
              label: 'Company',
              count: channelUnread[channelKeyOf.company] || 0,
              show: !locked.has('company'),
            },
            // One place for teams, built like Projects: the heading unrolls the
            // teams you're in, and admins and up get "New team" at the end.
            {
              view: 'teams',
              key: 'teams',
              label: 'Teams',
              shortcut: 'teams',
              defaultOpen: true,
              show: isManager ? !locked.has('teams') || !locked.has('teamview') : !locked.has('teamview'),
              active: shownView === 'teams' || shownView === 'teamview',
              items: myTeams.map((d: any) => ({
                id: d.id,
                label: d.name,
                active: shownView === 'teamview' && selectedDepartment?.id === d.id,
                count: channelUnread[channelKeyOf.team(d.id)] || 0,
              })),
              onSelectItem: (id: string) => {
                const dept = departments.find((d: any) => d.id === id);
                if (dept) openTeam(dept);
              },
              loading: loadingDepartments,
              emptyText: 'You’re not in a team yet.',
              // Admins and up have a page of every team; this row is its door.
              allLabel: 'All teams',
              onOpenAll: isManager && !locked.has('teams') ? () => openView('teams') : undefined,
              allActive: shownView === 'teams',
              addLabel: 'New team',
              // Always the last row for people who can make one, so the second team is as easy as the first.
              onAdd: isManager && !isDemo && !locked.has('teams') ? () => setShowCreateTeamModal(true) : undefined,
            },
            {
              view: 'projects',
              label: 'Projects',
              shortcut: 'projects',
              defaultOpen: true,
              show: !locked.has('projects'),
              active: shownView === 'projects' || shownView === 'projectview',
              // The projects you're on, with their new messages. Finished ones stay out of the way.
              items: myProjects
                .filter((p: any) => p.status !== 'completed' || (shownView === 'projectview' && p.id === projectId))
                .map((p: any) => ({
                  id: p.id,
                  label: p.name,
                  active: shownView === 'projectview' && projectId === p.id,
                  count: channelUnread[channelKeyOf.project(p.id)] || 0,
                })),
              onSelectItem: (id: string) => openProject(id),
              loading: loadingProjects,
              emptyText: 'You’re not on a project yet.',
              // Every project, finished ones too, on one page.
              allLabel: 'All projects',
              onOpenAll: () => openView('projects'),
              allActive: shownView === 'projects',
              // Always the last row for people who can start one; it opens the window in place.
              addLabel: 'New project',
              onAdd: capabilities?.canCreateProject && !locked.has('projects') ? () => setNewProjectOpen(true) : undefined,
            },
            { view: 'documents', label: 'Docs', shortcut: 'docs' },
          ],
          [{ view: 'godseye', label: 'Ask GodsEye', shortcut: 'godseye', show: Boolean(capabilities?.canUseGodsEye) && !locked.has('godseye') }],
        ]}
        menu={[
          // One page for everyone in the workspace. The master admin and CEO also find
          // the workspace's own controls there (roles, hand over, delete).
          {
            id: 'team',
            label: capabilities?.isTopLevel ? 'People and workspace' : 'People',
            run: () => openView('team'),
            show: Boolean(capabilities?.canManageWorkspace),
          },
          // Team leads invite members into the teams they lead (the window limits the choices).
          { id: 'invite', label: 'Invite people', run: () => setShowTeammateModal(true), show: !isDemo && Boolean(capabilities?.canManageWorkspace || capabilities?.isLead) },
          'divider',
          { id: 'profile', label: 'Your name', run: () => setProfileNameOpen(true), show: !isDemo },
          { id: 'shortcuts', label: 'Keyboard shortcuts', shortcut: 'shortcuts', run: () => setShortcutsOpen(true) },
          { id: 'switch', label: 'Switch workspace', run: () => navigate('/workspace/selection?choose=1'), show: !isDemo },
          { id: 'bug', label: 'Report a bug', run: () => void openBugReport(), show: canReportBug() },
          'divider',
          isDemo
            ? { id: 'signout', label: 'Leave demo', run: () => setRatingOpen(true) }
            : { id: 'signout', label: 'Sign out', run: () => setSignOutConfirmOpen(true) },
        ]}
        onNewTask={canCreateTask ? openNewTask : undefined}
      />

      {/* Main Content Canvas */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0, position: 'relative' }}>
        {/* Search: floats at the bottom of every main page. Pages with their own message box
            at the bottom keep it there; ⌘K still brings the search up over them. */}
        <SearchBar
          open={searchOpen}
          onOpenChange={setSearchOpen}
          value={searchText}
          onValueChange={(v) => {
            setSearchText(v);
            if (!v.trim()) setSearchSubmitted('');
          }}
          onSearch={setSearchSubmitted}
          onEnd={endSearch}
          // While searching, the search page is showing, so the bar stays even here.
          hiddenAtRest={
            !searching &&
            (shownView === 'inbox' ||
              shownView === 'company' ||
              shownView === 'godseye' ||
              (shownView === 'teamview' && teamTab === 'channel') ||
              (shownView === 'projectview' && projectTab === 'channel'))
          }
          onSelectView={(view: ActiveView) => openView(view)}
          onAskGodsEye={() => openView('godseye')}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          hidden={lockedList}
          onTriggerCreateIssue={openNewTask}
        />
        {/* While there are words in the search, the search page takes the place of this one. */}
        {searching && (
          <SearchResultsView
            query={searchText}
            submitted={searchSubmitted.trim() === searchText.trim()}
            data={searchData}
            commands={searchCommands}
            hidden={lockedList}
            homeHidden={homeHiddenPages}
            canGodsEye={Boolean(capabilities?.canUseGodsEye) && !locked.has('godseye')}
            canInvite={Boolean(searchInvite)}
            canCreateTask={canCreateTask}
            canCreateTeam={Boolean(searchNewTeam)}
            canCreateProject={Boolean(searchNewProject)}
            issues={visibleIssues}
            projects={visibleProjects}
            people={visibleMembers}
            teams={visibleDepartments}
            members={members}
            departments={departments}
            uid={currentUid}
            workspaceId={currentWorkspace?.id}
            timeZone={timeZone}
            role={isManager ? 'manager' : capabilities?.isLead ? 'lead' : 'member'}
            teamIds={myDepartmentIds}
            ledTeamIds={capabilities?.leadDepartmentIds || []}
            onSearch={(words) => {
              setSearchText(words);
              setSearchSubmitted(words);
            }}
            onOpenTarget={(target) => {
              // A task opens over the search page; anything else is a place to go.
              if (target.type !== 'issue') endSearch();
              openSearchTarget(target);
            }}
            onOpenPage={(page) => openView(page)}
            onOpenTaskForm={(p) => {
              if (!canCreateTask) return;
              setNewTask({ type: p.type, title: p.title, dueDate: p.dueDate, assigneeId: p.assigneeId || null, departmentId: p.departmentId || null, projectId: p.projectId || null });
            }}
            onOpenReport={(report) => {
              endSearch();
              void openReport({ id: report.id, date: report.report_date, userId: report.user_id, departmentId: report.department_id, projectIds: report.projectIds });
            }}
            done={endSearch}
          />
        )}
        {/* The page's one main action, top right, on the same line as "CEODesk" in the
            sidebar: "New project" on Projects, "New team" on Teams, "New task" everywhere
            else (⌘A still makes a task on every page). Wide screens; phones have their own.
            Not on the search page: it belongs to the page underneath. */}
        {pageAction && !searching && (
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              position: 'absolute',
              top: 48,
              height: 26,
              // The pages' own side margin, so it lines up with their right edge.
              right: { md: 48, lg: 80 },
              zIndex: 2,
            }}
          >
            <Button size="sm" onClick={pageAction.run} title={pageAction.title} sx={{ ...primaryButtonSx, minHeight: 32, px: 2 }}>
              {pageAction.label}
            </Button>
          </Box>
        )}
        {/* Where you are, quietly. Hidden on small screens, where the top bar says it. */}
        {!['home', 'teams', 'teamview', 'projectview', 'issues', 'bugs', 'projects', 'eod', 'todos', 'notifications', 'inbox', 'company', 'documents', 'team'].includes(shownView) && (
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
          // Under the search page while searching: kept as it was, out of reach until the search ends.
          inert={searching || undefined}
          aria-hidden={searching || undefined}
          sx={{
            flex: 1,
            display: 'flex',
            overflow: 'hidden',
            minHeight: 0,
            // Its own layer: nothing in the page (row buttons, sticky bars) can show through the search page.
            isolation: 'isolate',
            // Room for "New task" above each page's own title row and buttons. The Inbox
            // puts its titles on that row instead, so the line between its columns reaches the top.
            pt: canCreateTask && shownView !== 'inbox' ? { md: 3 } : 0,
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
              projects={visibleProjects}
              role={isManager ? 'manager' : capabilities?.isLead ? 'lead' : 'member'}
              teamIds={myDepartmentIds}
              ledTeamIds={capabilities?.leadDepartmentIds || []}
              canUseGodsEye={Boolean(capabilities?.canUseGodsEye) && !locked.has('godseye')}
              canCreateTeam={isManager}
              canCreateTask={Boolean(capabilities?.canCreateIssue)}
              setup={isManager && stepsKnown && setup !== 'done' ? setup : null}
              setupLoading={!roleKnown || (isManager && !setupKnown && setup !== 'done')}
              onCreateTeam={() => setShowCreateTeamModal(true)}
              onAddTask={() => {
                // From the first-steps guide: go to Tasks, where the new task will show.
                setSelectedProjectFilter(null);
                setActiveView('issues');
                setNewTask({ type: 'feature', departmentId: null, projectId: null });
              }}
              onOpenIssue={openIssue}
              onOpenView={(view) => openView(view)}
              onOpenReport={(report) => void openReport(report)}
              onInvite={!isDemo && (capabilities?.canManageWorkspace || capabilities?.isLead) ? () => setShowTeammateModal(true) : undefined}
              canCreateProject={Boolean(capabilities?.canCreateProject) && !locked.has('projects')}
              onCreateProject={() => setNewProjectOpen(true)}
              hiddenPages={homeHiddenPages}
              onOpenPage={(page) => openView(page)}
              onSearch={(words) => {
                setSearchText(words);
                setSearchOpen(true);
              }}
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
              // My tasks: what's assigned to you. A project's tasks: all of them.
              initialScope={selectedProjectFilter ? 'all' : taskScope}
              onScopeChange={selectedProjectFilter ? undefined : setTaskScope}
              projects={visibleProjects}
              departments={visibleDepartments}
              members={visibleMembers}
              externalIssues={visibleIssues}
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
              onIssueDeleted={handleIssueDeleted}
            />
          )}

          {shownView === 'projects' && (
            <ProjectsView
              projects={visibleProjects}
              departments={visibleDepartments}
              members={visibleMembers}
              // Every team and person, only to name a project's team and lead when they are
              // outside your own team (Rohan on Platform's Signal Pilot).
              allDepartments={departments}
              allMembers={members}
              externalIssues={visibleIssues}
              onOpenProject={openProject}
              onOpenCreateTeam={isDemo ? undefined : () => setShowCreateTeamModal(true)}
              loading={loadingProjects}
            />
          )}

          {shownView === 'inbox' && currentWorkspace?.id && (currentUser?.uid || currentUser?.id) && (
            <InboxView
              workspaceId={currentWorkspace.id}
              uid={String(currentUser?.uid || currentUser?.id)}
              members={members}
              conversations={inbox.conversations}
              status={inbox.status}
              onReload={inbox.reload}
              openWith={inboxWith}
              onOpenWithUsed={() => setInboxWith(null)}
            />
          )}

          {shownView === 'todos' && (
            <TodosView
              workspaceId={currentWorkspace?.id}
              uid={currentUser?.uid || currentUser?.id}
              issues={visibleIssues}
              onOpenIssue={(issue) => openIssue(issue.id)}
              draft={todoDraft.text}
              draftKey={todoDraft.n}
              onDraftUsed={() => setTodoDraft((d) => (d.text ? { ...d, text: '' } : d))}
            />
          )}

          {shownView === 'eod' && (
            <EodReportsView
              departments={visibleDepartments}
              members={visibleMembers}
              allMembers={members}
              issues={visibleIssues}
              projects={visibleProjects}
              myProjects={myProjects}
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
              onOpenProject={openProject}
              onOpenIssue={openIssue}
              onOpenMembers={() => setActiveView('team')}
              // The demo's teams stay as built: no rename, delete or new team.
              onRenameTeam={isManager && !isDemo ? handleRenameTeam : undefined}
              onDeleteTeam={isManager && !isDemo ? handleDeleteTeam : undefined}
              onCreateTeam={isManager && !isDemo ? () => setShowCreateTeamModal(true) : undefined}
              loadingIssues={loadingIssues}
              onIssueDeleted={handleIssueDeleted}
              onRefreshMembers={refreshMembers}
              highlightSnippet={highlightedSource?.snippet || null}
              onHighlightShown={handleHighlightShown}
              highlightReportId={highlightedSource?.reportId || null}
              highlightReportDate={highlightedSource?.reportDate || null}
            />
          )}

          {shownView === 'teams' && isManager && (
            <TeamsView
              departments={visibleDepartments}
              members={members}
              projects={visibleProjects}
              issues={visibleIssues}
              loading={loadingDepartments}
              onOpenTeam={(team: any) => openTeam(team)}
              onCreateTeam={isDemo ? undefined : () => setShowCreateTeamModal(true)}
            />
          )}

          {shownView === 'projectview' && (
            <ProjectWorkspaceView
              project={visibleProjects.find((p: any) => p.id === projectId) || null}
              loading={loadingProjects}
              tab={projectTab}
              onTabChange={setProjectTab}
              onBack={leaveProject}
              onOpenIssue={openIssue}
              highlightSnippet={highlightedSource?.snippet || null}
              onHighlightShown={handleHighlightShown}
              highlightReportId={highlightedSource?.reportId || null}
              highlightReportDate={highlightedSource?.reportDate || null}
              departments={departments}
              allMembers={members}
              assignableMembers={visibleMembers}
              issues={visibleIssues}
              loadingIssues={loadingIssues}
              onIssueDeleted={handleIssueDeleted}
              openableTeamIds={locked.has('teamview') ? [] : visibleDepartments.map((d: any) => d.id)}
              onOpenTeam={(d: any) => {
                const team = visibleDepartments.find((v: any) => v.id === d.id);
                if (team) openTeam(team);
              }}
            />
          )}

          {shownView === 'company' && (
            // The whole company's channel: everyone reads and posts here.
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
              <Box sx={{ px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 }, flexShrink: 0 }}>
                <Typography
                  component="h1"
                  sx={{
                    fontSize: linearTokens.typography.fontSize.title2,
                    fontWeight: linearTokens.typography.weights.normal,
                    letterSpacing: linearTokens.typography.tracking.title,
                    color: linearTokens.colors.textPrimary,
                  }}
                >
                  Company
                </Typography>
                <Typography
                  sx={{
                    mt: 1.75,
                    fontSize: linearTokens.typography.fontSize.small,
                    letterSpacing: linearTokens.typography.tracking.small,
                    color: linearTokens.colors.textTertiary,
                  }}
                >
                  Everyone in {workspaceName || 'the workspace'} reads and posts here.
                </Typography>
              </Box>
              <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', mt: 3 }}>
                <Chat
                  company
                  workspaceId={currentWorkspace?.id}
                  gutter={{ xs: 2.5, md: 6, lg: 10 }}
                  highlightSnippet={highlightedSource?.snippet || null}
                  onHighlightShown={handleHighlightShown}
                />
              </Box>
            </Box>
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
                draftQuestion={godsEyeDraft}
                onOpenIssue={openIssue}
                onNavigateSource={(target: GodsEyeSourceTarget, source: GodsEyeSource) => {
                  setHighlightedSource({
                    snippet: source?.snippet || '',
                    title: source?.title,
                    documentId: target?.documentId || null,
                    nonce: Date.now(),
                  });
                  if (target.kind === 'project_channel' && target.projectId) {
                    openChannel(target.projectId);
                    return;
                  }
                  if (target.kind === 'channel') {
                    openChannel(target.departmentId || null);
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
                    if (target.projectId && visibleProjects.some((p: any) => p.id === target.projectId)) {
                      openProject(target.projectId);
                      return;
                    }
                    setActiveView('issues');
                    return;
                  }
                  if (target.kind === 'eod') {
                    // A report: its team's Reports, where the quoted text is pointed out.
                    const team = target.departmentId ? visibleDepartments.find((d: any) => d.id === target.departmentId) : null;
                    if (team && !locked.has('teamview')) openTeam(team, 'reports');
                    else setActiveView('eod');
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
                activeProject={null}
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
                onOpenInvite={isDemo ? undefined : () => setShowTeammateModal(true)}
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
        canCreate={canCreateTask}
        runsTeams={runsTeams && !locked.has('projects')}
        canGodsEye={Boolean(capabilities?.canUseGodsEye) && !locked.has('godseye')}
        hidden={lockedList}
      />

      <QuickIssueModal
        open={Boolean(newTask)}
        onClose={() => setNewTask(null)}
        defaultType={newTask?.type || 'feature'}
        defaultTitle={newTask?.title || ''}
        defaultAssigneeId={newTask?.assigneeId || null}
        defaultProjectId={newTask?.projectId || null}
        defaultDepartmentId={newTask?.departmentId || null}
        defaultDueDate={newTask?.dueDate || null}
        projects={visibleProjects}
        departments={visibleDepartments}
        members={visibleMembers}
        onCreated={(created: any) => {
          if (!created?.id) return;
          toast.success(`${created.issue_key || 'Task'} created.`, { label: 'Open', run: () => openIssue(created.id) });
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

      <NewProjectDialog
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        departments={visibleDepartments}
        members={visibleMembers}
        onOpenCreateTeam={isDemo ? undefined : () => setShowCreateTeamModal(true)}
        onCreated={(project: any) => project?.id && openProject(project.id)}
      />

      {/* New team */}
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
            New team
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2 }}>
            A team gets its own tasks, channel and reports. You add its people next.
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
              {creatingTeam ? 'Creating' : 'Create team'}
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

      <ProfileNameModal open={profileNameOpen} onClose={() => setProfileNameOpen(false)} onSaved={reloadMembersAfterRename} />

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

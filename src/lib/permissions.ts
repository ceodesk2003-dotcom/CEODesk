export type WorkspaceRole = 'ceo' | 'admin' | 'member';

export interface RoleCapabilities {
  role: WorkspaceRole;
  isOverviewOnly: boolean;
  canCreateProject: boolean;
  canEditProject: boolean;
  canCreateIssue: boolean;
  canEditIssue: boolean;
  canDeleteIssue: boolean;
  canComment: boolean;
  canUseGodsEye: boolean;
  canManageWorkspace: boolean;
  defaultView: 'home' | 'projects' | 'issues';
  defaultIssueScope: 'all' | 'mine';
}

const ROLE_CAPABILITIES: Record<WorkspaceRole, RoleCapabilities> = {
  ceo: {
    role: 'ceo',
    isOverviewOnly: false,
    canCreateProject: true,
    canEditProject: true,
    canCreateIssue: true,
    canEditIssue: true,
    canDeleteIssue: true,
    canComment: true,
    canUseGodsEye: true,
    canManageWorkspace: true,
    defaultView: 'home',
    defaultIssueScope: 'all',
  },
  admin: {
    role: 'admin',
    isOverviewOnly: false,
    canCreateProject: true,
    canEditProject: true,
    canCreateIssue: true,
    canEditIssue: true,
    canDeleteIssue: true,
    canComment: true,
    canUseGodsEye: true,
    canManageWorkspace: true,
    defaultView: 'home',
    defaultIssueScope: 'all',
  },
  member: {
    role: 'member',
    isOverviewOnly: false,
    canCreateProject: false,
    canEditProject: false,
    canCreateIssue: true,
    canEditIssue: true,
    canDeleteIssue: false,
    canComment: true,
    canUseGodsEye: false,
    canManageWorkspace: false,
    defaultView: 'home',
    defaultIssueScope: 'mine',
  },
};

/**
 * Who runs a workspace:
 *  - Master admin: exactly one person (workspaces.master_admin_id), full control.
 *  - CEO: full control too (role 'ceo').
 *  - Admin: runs teams, people and projects, but can't appoint admins or CEOs.
 *  - Team lead: per team (department_members.is_lead); runs only their teams.
 *  - Member.
 * Mirrors the database helpers in 20260101000022_master_admin_and_team_leads.sql.
 */
/**
 * Only the person a task is assigned to changes its status: they decide when it
 * is finished. A task with no owner: the person who created it. The database
 * enforces the same rule (migration 42, guard_issue_update).
 */
export function canChangeIssueStatus(issue: any, uid: string | null | undefined): boolean {
  if (!issue || !uid) return false;
  return uid === (issue.assignee_id || issue.reporter_id || null);
}

export function getMasterAdminId(workspace: any): string | null {
  return workspace?.masterAdminUid || workspace?.createdByUid || null;
}

/** Top level: the master admin or a CEO (may appoint admins, hand over master admin, delete). */
export function isWorkspaceOwner(workspace: any, uid: string | null | undefined, role?: string | null): boolean {
  if (!uid) return false;
  return getMasterAdminId(workspace) === uid || workspace?.CeoUid === uid || role === 'ceo';
}

export function resolveWorkspaceRole(
  currentUser: any,
  currentWorkspace: any,
  workspaces: Record<string, any>
): WorkspaceRole {
  if (!currentUser) return 'member';

  const uid = currentUser.id || currentUser.uid;
  if (currentWorkspace && currentWorkspace.CeoUid === uid) {
    return 'ceo';
  }

  const wsRole = currentWorkspace?.id ? workspaces?.[currentWorkspace.id]?.role : null;
  if (wsRole === 'ceo' || wsRole === 'admin' || wsRole === 'member') {
    return wsRole;
  }
  // No membership row yet: the master admin still runs the workspace.
  if (getMasterAdminId(currentWorkspace) === uid) return 'admin';
  return 'member';
}

export interface WorkspaceAccess extends RoleCapabilities {
  isMasterAdmin: boolean;
  /** Master admin or CEO. */
  isTopLevel: boolean;
  /** Master admin, CEO or admin: sees and runs the whole workspace. */
  isManager: boolean;
  /** Teams this person leads. */
  leadDepartmentIds: string[];
  isLead: boolean;
  /** Can run this team: a manager, or one of its leads. */
  canRunTeam: (departmentId: string | null | undefined) => boolean;
  /** Short label for the person's position in this workspace. */
  accessLabel: string;
}

export function getWorkspaceAccess(
  role: WorkspaceRole,
  { uid, workspace, leadDepartmentIds = [] }: { uid?: string | null; workspace?: any; leadDepartmentIds?: string[] }
): WorkspaceAccess {
  const isMasterAdmin = Boolean(uid && getMasterAdminId(workspace) === uid);
  const effectiveRole: WorkspaceRole = isMasterAdmin && role === 'member' ? 'admin' : role;
  const base = ROLE_CAPABILITIES[effectiveRole] || ROLE_CAPABILITIES.member;
  const isTopLevel = isMasterAdmin || effectiveRole === 'ceo';
  const isManager = isTopLevel || effectiveRole === 'admin';
  const leads = Array.from(new Set(leadDepartmentIds));
  const isLead = leads.length > 0;

  return {
    ...base,
    role: effectiveRole,
    // Leads run projects in their teams and can ask GodsEye about them.
    canCreateProject: base.canCreateProject || isLead,
    canEditProject: base.canEditProject || isLead,
    canUseGodsEye: base.canUseGodsEye || isLead,
    canManageWorkspace: isManager,
    defaultView: 'home',
    defaultIssueScope: isManager || isLead ? 'all' : base.defaultIssueScope,
    isMasterAdmin,
    isTopLevel,
    isManager,
    leadDepartmentIds: leads,
    isLead,
    canRunTeam: (departmentId) => Boolean(isManager || (departmentId && leads.includes(departmentId))),
    accessLabel: isMasterAdmin
      ? 'Master admin'
      : effectiveRole === 'ceo'
      ? 'CEO'
      : effectiveRole === 'admin'
      ? 'Admin'
      : isLead
      ? 'Team lead'
      : 'Member',
  };
}

export function getRoleCapabilities(role: WorkspaceRole): RoleCapabilities {
  return ROLE_CAPABILITIES[role] || ROLE_CAPABILITIES.member;
}

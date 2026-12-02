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
  defaultView: 'projects' | 'issues';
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
    defaultView: 'projects',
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
    defaultView: 'projects',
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
    defaultView: 'issues',
    defaultIssueScope: 'mine',
  },
};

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

  const titleRole = (currentUser.role || '').toLowerCase();
  if (titleRole === 'ceo') return 'ceo';
  if (titleRole === 'admin' || titleRole.includes('lead') || titleRole.includes('manager')) {
    return 'admin';
  }

  return 'member';
}

export function getRoleCapabilities(role: WorkspaceRole): RoleCapabilities {
  return ROLE_CAPABILITIES[role] || ROLE_CAPABILITIES.member;
}

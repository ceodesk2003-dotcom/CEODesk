import type { NavView } from '../../components/linear/shell/AppNav';

/**
 * The first steps of a new workspace, in order. Each step opens the places
 * that become useful once it is done, so a new owner sees only what they can
 * use right now.
 *
 *   invite  Nobody else is here and no invite is out.  Home, Docs, People.
 *   team    Someone is invited or has joined.           + Teams.
 *   task    There is a team.                            + Tasks, Projects, Company,
 *                                                         Reports, Notifications.
 *   done    There is a task.                            + Ask GodsEye.
 *
 * Only the people who run the workspace (master admin, CEO, admins) take these
 * steps. Team leads and members join a workspace that is already set up.
 */
export type SetupStep = 'invite' | 'team' | 'task' | 'done';

export const SETUP_STEPS: Exclude<SetupStep, 'done'>[] = ['invite', 'team', 'task'];

const LOCKED: Record<SetupStep, NavView[]> = {
  invite: ['notifications', 'issues', 'bugs', 'teams', 'teamview', 'projects', 'projectview', 'company', 'eod', 'godseye'],
  team: ['notifications', 'issues', 'bugs', 'projects', 'projectview', 'company', 'eod', 'godseye'],
  task: ['godseye'],
  done: [],
};

export const lockedViews = (step: SetupStep): Set<NavView> => new Set(LOCKED[step]);

const isPendingInvite = (inv: any) =>
  inv?.status === 'pending' && !(inv.expires_at && new Date(inv.expires_at).getTime() < Date.now());

export function setupStep({
  uid,
  members,
  invitations,
  departments,
  issues,
}: {
  uid: string | null | undefined;
  members: any[];
  invitations: any[];
  departments: any[];
  issues: any[];
}): SetupStep {
  const othersJoined = members.some((m) => m?.uid && m.uid !== uid);
  const inviteOut = invitations.some(isPendingInvite);
  if (!othersJoined && !inviteOut) return 'invite';
  if (departments.length === 0) return 'team';
  if (issues.length === 0) return 'task';
  return 'done';
}

/** Someone who joined, for "Asha has joined": the newest other person. */
export function newestOtherMember(members: any[], uid: string | null | undefined): any | null {
  const others = members.filter((m) => m?.uid && m.uid !== uid);
  return others.length ? others[others.length - 1] : null;
}

// Once a workspace is set up it stays set up in this browser: removing the
// last task or person later doesn't lock the app again.
const doneKey = (workspaceId: string) => `ceodesk:setup-done:${workspaceId}`;

export function rememberedDone(workspaceId: string | undefined): boolean {
  if (!workspaceId || typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(doneKey(workspaceId)) === '1';
  } catch {
    return false;
  }
}

export function rememberDone(workspaceId: string | undefined) {
  if (!workspaceId || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(doneKey(workspaceId), '1');
  } catch {
    // storage blocked: the steps are worked out again from the workspace
  }
}

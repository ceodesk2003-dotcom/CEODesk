/**
 * Task verbs: each one written once, used by every screen that offers it
 * (the task panel and the task list). See docs/ontology.md, part 5.
 */
import { addIssueComment, createNotification, updateIssue } from './supabaseService';
import { saveBlockedReason } from '../components/linear/BlockedReasonDialog';

// The names the app shows for each status (linearTheme status labels).
const STATUS_WORDS: Record<string, string> = {
  backlog: 'Backlog',
  todo: 'Pending',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  in_review: 'In Review',
  done: 'Finished',
  canceled: 'Canceled',
};

/**
 * Who hears that a task changed status.
 *   done    -> its owner and its creator
 *   blocked -> its owner, its creator, the leads of its team and the lead of its project
 *   any other status -> its owner: work is never moved behind its owner's back
 * Never the person who made the change.
 */
export function statusRecipients(issue: any, status: string, actorId: string | null, members: any[], projects: any[]): string[] {
  if (status !== 'done' && status !== 'blocked') {
    return issue.assignee_id && issue.assignee_id !== actorId ? [issue.assignee_id] : [];
  }
  const ids = new Set<string>([issue.assignee_id, issue.reporter_id || issue.created_by].filter(Boolean));
  if (status === 'blocked') {
    const teamId = issue.department_id || issue.departmentId;
    if (teamId) members.filter((m) => (m.leadDepartmentIds || []).includes(teamId)).forEach((m) => ids.add(m.uid));
    const projectId = issue.project_id || issue.projectId;
    const lead = projectId ? projects.find((p) => p.id === projectId)?.lead_id : null;
    if (lead) ids.add(lead);
  }
  if (actorId) ids.delete(actorId);
  return Array.from(ids);
}

/**
 * Change a task's status. "Blocked" carries a reason, saved as the task's
 * "Blocked: …" comment and sent with the notice. Throws if the status wasn't
 * saved; a failed comment or notice is reported through `onSideError`.
 */
export async function setTaskStatus(params: {
  workspaceId: string;
  issue: any;
  status: string;
  reason?: string;
  user: any;
  members: any[];
  projects: any[];
  onSideError?: (err: unknown, message: string) => void;
}): Promise<void> {
  const { workspaceId, issue, status, user, members, projects } = params;
  const reason = (params.reason || '').trim();
  await updateIssue(issue.id, { status });

  if (status === 'blocked' && reason) {
    saveBlockedReason({ workspaceId, issueId: issue.id, user, reason }).catch((err) =>
      params.onSideError?.(err, "The task is blocked, but the reason wasn't saved.")
    );
  }

  const actorId = user?.uid || user?.id || null;
  const actorName = user?.name || user?.email || 'Someone';
  for (const userId of statusRecipients(issue, status, actorId, members, projects)) {
    createNotification({
      workspaceId,
      userId,
      actorId,
      type: 'issue_status',
      title: `${actorName} marked ${issue.issue_key || 'a task'} as ${STATUS_WORDS[status] || status}`,
      body: status === 'blocked' && reason ? `${issue.title}: ${reason}` : issue.title,
      targetView: 'issues',
      targetId: issue.id,
    }).catch(console.error);
  }
}

/** "18 Dec" for a YYYY-MM-DD date (noon UTC never crosses a date line). */
export function shortDate(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  if (!y || !m || !d) return day;
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

/** Save a task's new due date. A due date can be moved, never removed. Nobody is told here. */
export async function saveTaskDueDate(issue: any, to: string): Promise<void> {
  if (!to) throw new Error('A task needs a due date.');
  await updateIssue(issue.id, { due_date: to });
}

/**
 * Tell the task's creator and its owner that its due date moved, once, from the
 * date before to the final one. Not the person who moved it, and not when nothing changed.
 */
export function tellDueDateMoved(params: { workspaceId: string; issue: any; from: string | null; to: string; user: any }): void {
  const { workspaceId, issue, from, to, user } = params;
  const actorId = user?.uid || user?.id || null;
  if (!to || from === to) return;
  const ids = new Set<string>([issue.reporter_id || issue.created_by, issue.assignee_id].filter(Boolean));
  if (actorId) ids.delete(actorId);
  const actorName = user?.name || user?.email || 'Someone';
  for (const userId of ids) createNotification({
    workspaceId,
    userId,
    actorId,
    type: 'issue_due',
    title: from
      ? `${actorName} moved ${issue.issue_key || 'a task'} from ${shortDate(from)} to ${shortDate(to)}`
      : `${actorName} set ${issue.issue_key || 'a task'} due ${shortDate(to)}`,
    body: issue.title,
    targetView: 'issues',
    targetId: issue.id,
  }).catch(console.error);
}

/** Move a task's due date and tell its creator (one step, as on Home). */
export async function setTaskDueDate(params: { workspaceId: string; issue: any; to: string; user: any }): Promise<void> {
  const from = params.issue.due_date || null;
  await saveTaskDueDate(params.issue, params.to);
  tellDueDateMoved({ ...params, from });
}

// ---------------------------------------------------------------------------
// Review (migration 62). A task with "Needs review" is finished by a reviewer,
// not by its owner. See docs/ontology.md, part 5.

/** The comment that carries what a reviewer asked to change. Home reads it back. */
export const CHANGES_PREFIX = 'Changes asked: ';

/** The words in a "Changes asked: …" comment, or null if the comment is something else. */
export function changesAskedOf(body: string | null | undefined): string | null {
  const text = String(body || '');
  return text.startsWith(CHANGES_PREFIX) ? text.slice(CHANGES_PREFIX.length).trim() || null : null;
}

const actorOf = (user: any) => ({
  id: (user?.uid || user?.id || null) as string | null,
  name: (user?.name || user?.email || 'Someone') as string,
});

/** The owner sends the work for review. The creator is told. */
export async function sendForReview(params: { workspaceId: string; issue: any; user: any }): Promise<void> {
  const { workspaceId, issue, user } = params;
  await updateIssue(issue.id, { status: 'in_review' });
  const actor = actorOf(user);
  const creator = issue.reporter_id || issue.created_by;
  if (!creator || creator === actor.id) return;
  createNotification({
    workspaceId,
    userId: creator,
    actorId: actor.id,
    type: 'issue_review',
    title: `${actor.name} sent ${issue.issue_key || 'a task'} for review`,
    body: issue.title,
    targetView: 'issues',
    targetId: issue.id,
  }).catch(console.error);
}

/** A reviewer approves the work: the task is finished. The owner is told, and the creator if someone else approved. */
export async function approveTask(params: { workspaceId: string; issue: any; user: any }): Promise<void> {
  const { workspaceId, issue, user } = params;
  await updateIssue(issue.id, { status: 'done' });
  const actor = actorOf(user);
  const ids = new Set<string>([issue.assignee_id, issue.reporter_id || issue.created_by].filter(Boolean));
  if (actor.id) ids.delete(actor.id);
  for (const userId of ids) {
    createNotification({
      workspaceId,
      userId,
      actorId: actor.id,
      type: 'issue_review',
      title: `${actor.name} approved ${issue.issue_key || 'a task'}`,
      body: issue.title,
      targetView: 'issues',
      targetId: issue.id,
    }).catch(console.error);
  }
}

/**
 * A reviewer sends the work back with what needs to change (required), and
 * may move the due date in the same step. The words are saved as the task's
 * "Changes asked: …" comment; the owner is told, with them.
 */
export async function sendBackTask(params: {
  workspaceId: string;
  issue: any;
  user: any;
  reason: string;
  newDue?: string | null;
  onSideError?: (err: unknown, message: string) => void;
}): Promise<void> {
  const { workspaceId, issue, user } = params;
  const reason = params.reason.trim();
  if (!reason) throw new Error('Write what needs to change.');
  await updateIssue(issue.id, { status: 'in_progress', ...(params.newDue ? { due_date: params.newDue } : {}) });
  const actor = actorOf(user);
  addIssueComment({
    workspaceId,
    issueId: issue.id,
    authorId: actor.id,
    authorName: actor.name,
    authorTitle: user?.title || 'Member',
    body: `${CHANGES_PREFIX}${reason}`,
  }).catch((err) => params.onSideError?.(err, 'The task went back, but what needs to change wasn’t saved.'));
  if (params.newDue && params.newDue !== issue.due_date) {
    tellDueDateMoved({ workspaceId, issue, from: issue.due_date || null, to: params.newDue, user });
  }
  if (issue.assignee_id && issue.assignee_id !== actor.id) {
    createNotification({
      workspaceId,
      userId: issue.assignee_id,
      actorId: actor.id,
      type: 'issue_review',
      title: `${actor.name} sent ${issue.issue_key || 'a task'} back`,
      body: `${issue.title}: ${reason}`,
      targetView: 'issues',
      targetId: issue.id,
    }).catch(console.error);
  }
}

// ---------------------------------------------------------------------------
// Someone else changed your task. The owner hears of every change made by
// another person (a CEO, a lead, the creator), so their work never moves
// behind their back. Never the person who made the change.

/** What changed, in words that fit "Kavya {what} CEO-12". */
export function tellOwnerOfChange(params: { workspaceId: string; issue: any; user: any; what: string; body?: string }): void {
  const { workspaceId, issue, user } = params;
  const owner = issue.assignee_id;
  const actor = actorOf(user);
  if (!owner || owner === actor.id) return;
  createNotification({
    workspaceId,
    userId: owner,
    actorId: actor.id,
    type: 'issue_changed',
    title: `${actor.name} ${params.what} ${issue.issue_key || 'your task'}`,
    body: params.body ?? issue.title,
    targetView: 'issues',
    targetId: issue.id,
  }).catch(console.error);
}

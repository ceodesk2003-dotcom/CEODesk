import { createIssue, createNotification } from '../../lib/supabaseService';

/**
 * Creates a task or an error and tells its owner, exactly as the New task window
 * does. Used by that window and by the task form on the search page, so both save
 * the same way.
 */
export async function createTaskAndTell({
  workspaceId,
  currentUser,
  title,
  description = '',
  issueType,
  priority,
  severity,
  errorSnippet = '',
  assigneeId,
  departmentId,
  projectId,
  dueDate,
  needsReview = false,
}: {
  workspaceId: string;
  currentUser: any;
  title: string;
  description?: string;
  issueType: 'feature' | 'bug';
  priority: string;
  severity: string | null;
  errorSnippet?: string;
  assigneeId: string | null;
  departmentId: string | null;
  projectId: string | null;
  dueDate: string | null;
  needsReview?: boolean;
}) {
  const me = currentUser?.uid || currentUser?.id || null;
  const created = await createIssue({
    workspaceId,
    departmentId: departmentId || null,
    projectId: projectId || null,
    title: title.trim(),
    description: description.trim(),
    issueType,
    status: 'todo',
    priority,
    severity: issueType === 'bug' ? severity : null,
    errorSnippet: issueType === 'bug' ? errorSnippet.trim() : '',
    assigneeId: assigneeId || null,
    reporterId: me,
    dueDate: dueDate || null,
    needsReview: needsReview && Boolean(assigneeId) && assigneeId !== me,
  });
  if (assigneeId && created?.id) {
    const actorName = currentUser?.name || currentUser?.email || 'Someone';
    const label = issueType === 'bug' ? 'an error' : 'a task';
    createNotification({
      workspaceId,
      userId: assigneeId,
      actorId: me,
      type: 'issue_assigned',
      title: `${actorName} assigned you ${label}: ${created.issue_key}`,
      body: created.title,
      targetView: 'issues',
      targetId: created.id,
    }).catch(console.error);
  }
  return created;
}

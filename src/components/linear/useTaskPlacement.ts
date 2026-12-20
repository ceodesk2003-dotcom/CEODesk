'use client';

import { useState } from 'react';

/**
 * Who owns a task, its team and its project, and how they follow each other.
 * One set of rules for the "New task" window and for changing a task later:
 *
 * - The owner decides the team: the Team list shows only the owner's teams;
 *   an owner in one team fills it in; an owner from another team moves the
 *   task to their team (and clears the project).
 * - The Project list shows only the team's projects. A project decides the team.
 * - Required: owner, team, and a project when the team has one.
 */
export type Placement = { assigneeId: string; departmentId: string; projectId: string };

export function useTaskPlacement({
  members,
  departments,
  projects,
  initial,
}: {
  members: any[];
  departments: any[];
  projects: any[];
  initial: Placement;
}) {
  const teamsOf = (uid: string): string[] => {
    const m = members.find((x) => x.uid === uid);
    return m?.departmentIds || (m?.departmentId ? [m.departmentId] : []);
  };
  /** A start with an owner but no team or project gets the owner's team when they have only one. */
  const settle = (to: Placement): Placement => {
    if (!to.assigneeId || to.departmentId || to.projectId) return to;
    const theirs = teamsOf(to.assigneeId).filter((id) => departments.some((d) => d.id === id));
    return theirs.length === 1 ? { ...to, departmentId: theirs[0] } : to;
  };

  const [assigneeId, setAssigneeId] = useState(() => settle(initial).assigneeId);
  const [departmentId, setDepartmentId] = useState(() => settle(initial).departmentId);
  const [projectId, setProjectId] = useState(() => settle(initial).projectId);
  const project = projects.find((p) => p.id === projectId);
  const projectMemberIds: string[] = project?.memberIds || [];
  const inTeam = (m: any) => Boolean(departmentId) && teamsOf(m.uid).includes(departmentId);

  const projectOptions = departmentId ? projects.filter((p) => p.department_id === departmentId) : projects;
  const needsProject = projectOptions.length > 0;
  const teamOptions = project?.department_id
    ? departments.filter((d) => d.id === project.department_id)
    : assigneeId
      ? departments.filter((d) => teamsOf(assigneeId).includes(d.id))
      : departments;
  // With a project: its people, then "Not on this project yet". Else the team's people, then "In other teams".
  const ownerOptions = project ? members.filter((m) => projectMemberIds.includes(m.uid)) : departmentId ? members.filter(inTeam) : members;
  const otherOwners = project ? members.filter((m) => !projectMemberIds.includes(m.uid)) : departmentId ? members.filter((m) => !inTeam(m)) : [];
  const otherOwnersHeading = project ? 'Not on this project yet' : 'In other teams';

  const missing = [!assigneeId ? 'Assign to' : null, !departmentId ? 'Team' : null, needsProject && !projectId ? 'Project' : null].filter(Boolean) as string[];

  /** The owner's team: kept if they're in it; else their only team, or none to choose from theirs. */
  const setOwner = (uid: string) => {
    setAssigneeId(uid);
    if (!uid || project) return;
    const theirs = teamsOf(uid).filter((id) => departments.some((d) => d.id === id));
    if (departmentId && theirs.includes(departmentId)) return;
    const next = theirs.length === 1 ? theirs[0] : '';
    if (next !== departmentId) {
      setDepartmentId(next);
      setProjectId('');
    }
  };
  /** A team the owner isn't in clears the owner, so the form never hides who gets the task. */
  const chooseTeam = (id: string) => {
    setDepartmentId(id);
    if (projectId && projects.find((p) => p.id === projectId)?.department_id !== id) setProjectId('');
    if (id && assigneeId && !teamsOf(assigneeId).includes(id)) setAssigneeId('');
  };
  const chooseProject = (id: string) => {
    setProjectId(id);
    const p = projects.find((x) => x.id === id);
    if (p?.department_id && p.department_id !== departmentId) {
      setDepartmentId(p.department_id);
      if (assigneeId && !teamsOf(assigneeId).includes(p.department_id) && !(p.memberIds || []).includes(assigneeId)) setAssigneeId('');
    }
  };
  /** Back to a starting point (the window opened again). */
  const reset = (start: Placement) => {
    const to = settle(start);
    setAssigneeId(to.assigneeId);
    setDepartmentId(to.departmentId);
    setProjectId(to.projectId);
  };

  return {
    assigneeId,
    departmentId,
    projectId,
    project,
    projectMemberIds,
    teamsOf,
    teamOptions,
    projectOptions,
    needsProject,
    ownerOptions,
    otherOwners,
    otherOwnersHeading,
    missing,
    setOwner,
    setAssigneeId,
    chooseTeam,
    chooseProject,
    reset,
  };
}

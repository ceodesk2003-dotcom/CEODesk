'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  getAllUsersInWorkspace,
  subscribeToWorkspacePeople,
  subscribeToWorkspaceProjects,
  subscribeToWorkspaceIssues,
  subscribeToWorkspaceInvitations,
} from '../../../lib/supabaseService';
import { getWorkspaceCache, setWorkspaceCacheField } from '../../../lib/sessionCache';
import { useToast } from '../../../contexts/ToastContext';

/**
 * Loads everything the workspace shell shows: teams, members, projects, issues
 * and pending invitations. Shows cached data instantly, then refreshes it, and
 * keeps teams/members/projects/issues/invitations live.
 *
 * Switching workspace discards answers that arrive for the previous one, so a
 * slow request can't fill the new workspace with the old workspace's data.
 */
export function useWorkspaceData(workspaceId: string | undefined) {
  const toast = useToast();
  const [departments, setDepartments] = useState<any[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [members, setMembers] = useState<any[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [projects, setProjects] = useState<any[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [issues, setIssues] = useState<any[]>([]);
  const [loadingIssues, setLoadingIssues] = useState(true);
  // False while the list still comes from the saved copy; true once the live list arrives.
  const [issuesFresh, setIssuesFresh] = useState(false);
  const [invitations, setInvitations] = useState<any[]>([]);
  // The live invitation list has arrived (the saved copy doesn't count).
  const [invitationsFresh, setInvitationsFresh] = useState(false);

  useEffect(() => {
    if (!workspaceId) return;
    let current = true;
    setIssuesFresh(false);
    setInvitationsFresh(false);
    const cached = getWorkspaceCache(workspaceId);

    if (cached.departments && cached.departments.length > 0) {
      setDepartments(cached.departments);
      setLoadingDepartments(false);
    }
    if (cached.members && cached.members.length > 0) {
      setMembers(cached.members);
      setLoadingMembers(false);
    }
    // Teams and people stay live, so someone added, removed or moved shows up
    // in every open session without a reload.
    const unsubPeople = subscribeToWorkspacePeople(
      workspaceId,
      (users) => {
        if (!current) return;
        const list = users || [];
        if (list.length > 0) setWorkspaceCacheField(workspaceId, 'members', list);
        setMembers(list);
        setLoadingMembers(false);
      },
      (depts) => {
        if (!current) return;
        const list = depts || [];
        if (list.length > 0) setWorkspaceCacheField(workspaceId, 'departments', list);
        setDepartments(list);
        setLoadingDepartments(false);
      },
      (what, err) => {
        if (!current) return;
        if (what === 'members') {
          toast.error(err, "Couldn't load workspace members.");
          setLoadingMembers(false);
        } else {
          toast.error(err, "Couldn't load your teams.");
          setLoadingDepartments(false);
        }
      }
    );

    if (cached.projects) {
      setProjects(cached.projects);
      setLoadingProjects(false);
    }
    if (cached.issues) {
      setIssues(cached.issues);
      setLoadingIssues(false);
    }
    if (cached.invitations) setInvitations(cached.invitations);

    const unsubProjects = subscribeToWorkspaceProjects(workspaceId, (projs) => {
      const list = projs || [];
      setWorkspaceCacheField(workspaceId, 'projects', list);
      setProjects(list);
      setLoadingProjects(false);
    });
    const unsubIssues = subscribeToWorkspaceIssues(workspaceId, (iss) => {
      const list = iss || [];
      setWorkspaceCacheField(workspaceId, 'issues', list);
      setIssues(list);
      setLoadingIssues(false);
      setIssuesFresh(true);
    });
    const unsubInvites = subscribeToWorkspaceInvitations(workspaceId, (invs) => {
      const list = invs || [];
      setWorkspaceCacheField(workspaceId, 'invitations', list);
      setInvitations(list);
      setInvitationsFresh(true);
    });

    return () => {
      current = false;
      unsubProjects?.();
      unsubIssues?.();
      unsubInvites?.();
      unsubPeople?.();
    };
  }, [workspaceId, toast]);

  /** Removes a deleted issue from the list (and the cache) without waiting for the live update. */
  const removeIssue = useCallback(
    (issueId: string) => {
      setIssues((prev) => {
        const next = prev.filter((i) => i.id !== issueId);
        if (workspaceId) setWorkspaceCacheField(workspaceId, 'issues', next);
        return next;
      });
    },
    [workspaceId]
  );

  /** Reloads the member list, e.g. after someone joins or changes team. */
  const refreshMembers = useCallback(async () => {
    if (!workspaceId) return;
    const fresh = (await getAllUsersInWorkspace(workspaceId)) || [];
    setWorkspaceCacheField(workspaceId, 'members', fresh);
    setMembers(fresh);
  }, [workspaceId]);

  return {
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
  };
}

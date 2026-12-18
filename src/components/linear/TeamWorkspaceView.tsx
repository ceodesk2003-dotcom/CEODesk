'use client';


import { AvatarStack, PersonAvatar, PersonChip } from '../ui/People';
import { workspacePosition } from '../../lib/people';
import React, { useState, useMemo } from 'react';
import { Box, Typography, Button, Modal, ModalDialog, Input } from '@mui/joy';
import { linearTokens, primaryButtonSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { inviteRoleOptions, useBulkInvite } from '../invite/useBulkInvite';
import ConfirmDialog, { ConfirmTarget } from '../ConfirmDialog';
import { InviteLinksList, InviteRowsEditor, InviteSummaryMessage } from '../invite/InviteRows';
import { useToast } from '../../contexts/ToastContext';
import {
  updateMemberTeams,
  setTeamLead,
  createNotification,
} from '../../lib/supabaseService';
import Chat from '../Chat';
import IssuesWorkspace from './IssuesWorkspace';
import EodReportsView from './EodReportsView';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';
import DocsTab from './DocsTab';

/** A team has the same parts as a project. */
export type TeamTab = 'tasks' | 'channel' | 'docs' | 'reports' | 'people';

interface TeamWorkspaceViewProps {
  department: any;
  initialTab?: TeamTab;
  onTabChange?: (tab: TeamTab) => void;
  departments?: any[];
  members?: any[];
  projects?: any[];
  issues?: any[];
  onOpenProject?: (projectId: string) => void;
  onOpenIssue?: (issueId: string) => void;
  onOpenMembers?: () => void;
  onRefreshMembers?: () => Promise<void> | void;
  onIssueDeleted?: (issueId: string) => void;
  /** Managers only: shown on the team page itself (there's no Teams page). */
  onRenameTeam?: (dept: any) => void;
  onDeleteTeam?: (deptId: string) => void;
  onCreateTeam?: () => void;
  loadingIssues?: boolean;
  /** A message to point out in the channel (from a notification or a GodsEye source). */
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
  /** A report to point out in Reports (from Home or a notification). */
  highlightReportId?: string | null;
  highlightReportDate?: string | null;
}

export default function TeamWorkspaceView({
  department,
  initialTab = 'tasks',
  onTabChange,
  departments = [],
  members = [],
  projects = [],
  issues = [],
  onOpenProject,
  onOpenIssue,
  onOpenMembers,
  onRefreshMembers,
  onIssueDeleted,
  onRenameTeam,
  onDeleteTeam,
  onCreateTeam,
  loadingIssues = false,
  highlightSnippet = null,
  onHighlightShown,
  highlightReportId = null,
  highlightReportDate = null,
}: TeamWorkspaceViewProps) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<TeamTab>(initialTab);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [addingUid, setAddingUid] = useState<string | null>(null);
  const currentUid = currentUser?.uid || currentUser?.id;
  // Only the workspace owner (the CEO) may invite CEOs and team leads (enforced in the database too).
  // Managers run every team; leads run the teams they lead (the database enforces both).
  const isManager = Boolean(capabilities?.isManager);
  const canRunThisTeam = Boolean(capabilities?.canRunTeam?.(department?.id));
  const roleOptions = inviteRoleOptions(capabilities);
  const [teamBusyUid, setTeamBusyUid] = useState<string | null>(null);
  const [removeFromTeam, setRemoveFromTeam] = useState<{ uid: string; name: string } | null>(null);
  const teamInvite = useBulkInvite({
    workspaceId: currentWorkspace?.id,
    invitedBy: currentUid,
    fixedDepartmentIds: department?.id ? [department.id] : [],
  });

  const selectTab = (tab: TeamTab) => {
    setActiveTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, department?.id]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => {
      map[m.uid] = m;
    });
    return map;
  }, [members]);

  const teamMembers = useMemo(() => {
    if (!department?.id) return [];
    // Leads first, then everyone else, in the order the workspace lists them.
    const isLeadHere = (m: any) => (m.leadDepartmentIds || []).includes(department.id);
    return members
      .filter((m) => (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(department.id))
      .sort((a, b) => Number(isLeadHere(b)) - Number(isLeadHere(a)));
  }, [members, department?.id]);

  const teamProjects = useMemo(() => {
    if (!department?.id) return [];
    return projects.filter((p) => p.department_id === department.id);
  }, [projects, department?.id]);

  // The projects this team works on: the ones it owns and the ones its people
  // are on (a project can have people from several teams). Finished ones are left out.
  const workedProjects = useMemo(() => {
    if (!department?.id) return [];
    const uids = new Set(teamMembers.map((m) => m.uid));
    return projects
      .filter((p) => p.status !== 'completed')
      .filter((p) => p.department_id === department.id || (p.memberIds || []).some((uid: string) => uids.has(uid)))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [projects, teamMembers, department?.id]);

  const teamIssues = useMemo(() => {
    if (!department?.id) return [];
    const teamProjectIds = new Set(teamProjects.map((p) => p.id));
    return issues.filter(
      (i) => i.department_id === department.id || (i.project_id && teamProjectIds.has(i.project_id))
    );
  }, [issues, department?.id, teamProjects]);

  const allNonTeamMembers = useMemo(() => {
    if (!department?.id) return [];
    return members.filter(
      (m) => !(m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(department.id)
    );
  }, [members, department?.id]);

  const nonTeamMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return allNonTeamMembers;
    return allNonTeamMembers.filter(
      (m) => (m.name || '').toLowerCase().includes(q) || (m.email || '').toLowerCase().includes(q)
    );
  }, [allNonTeamMembers, memberSearch]);

  const handleAddExistingMember = async (member: any) => {
    if (!currentWorkspace?.id || !department?.id || addingUid) return;
    setAddingUid(member.uid);
    try {
      await updateMemberTeams(currentWorkspace.id, member.uid, { add: [department.id] });
      const actorName = currentUser?.name || currentUser?.email || 'Admin';
      createNotification({
        workspaceId: currentWorkspace.id,
        userId: member.uid,
        actorId: currentUser?.uid || currentUser?.id || null,
        type: 'team_added',
        title: `${actorName} added you to team ${department.name}`,
        body: `You can now access ${department.name}'s projects, tasks, and channel.`,
        targetView: 'teamview',
        targetId: department.id,
      }).catch(console.error);
      if (onRefreshMembers) await onRefreshMembers();
    } catch (err) {
      toast.error(err, `Couldn't add ${member.name || 'this member'} to ${department.name}.`);
    } finally {
      setAddingUid(null);
    }
  };

  const toggleLead = async (member: any, makeLead: boolean) => {
    if (!currentWorkspace?.id || !department?.id) return;
    setTeamBusyUid(member.uid);
    try {
      await setTeamLead(currentWorkspace.id, department.id, member.uid, makeLead);
      toast.success(
        makeLead
          ? `${member.name || member.email} now leads ${department.name}.`
          : `${member.name || member.email} no longer leads ${department.name}.`
      );
      if (onRefreshMembers) await onRefreshMembers();
    } catch (err) {
      toast.error(err, makeLead ? "Couldn't make them a team lead." : "Couldn't remove them as team lead.");
    } finally {
      setTeamBusyUid(null);
    }
  };

  const confirmRemoveFromTeam = async () => {
    if (!currentWorkspace?.id || !department?.id || !removeFromTeam) return;
    const { uid, name } = removeFromTeam;
    setTeamBusyUid(uid);
    try {
      await updateMemberTeams(currentWorkspace.id, uid, { remove: [department.id] });
      toast.success(`${name} removed from ${department.name}.`);
      setRemoveFromTeam(null);
      if (onRefreshMembers) await onRefreshMembers();
    } catch (err) {
      toast.error(err, `Couldn't remove ${name} from ${department.name}.`);
    } finally {
      setTeamBusyUid(null);
    }
  };

  const handleSendTeamInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!department) return;
    const count = teamInvite.filledCount;
    const allEmailed = await teamInvite.send({
      subject: `You’re invited to join the ${department.name} team on CEODesk!`,
      body: `Hey {name}, We would love for you to join the ${department.name} team as {Position} in {workspace}.`,
    });
    if (allEmailed) {
      toast.success(
        `${count === 1 ? 'Invitation' : `${count} invitations`} sent. They'll join ${department.name} when they sign up.`
      );
    }
  };

  if (!department) {
    return (
      <Box sx={{ flex: 1, px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 } }}>
        {departments.length === 0 ? (
          <EmptyState actionLabel={onCreateTeam ? 'Create the first team' : undefined} onAction={onCreateTeam}>
            {onCreateTeam ? 'No teams yet.' : 'You’re not in a team yet. Ask an admin to add you to one.'}
          </EmptyState>
        ) : (
          <EmptyState>This team isn’t available. Pick one under Teams.</EmptyState>
        )}
      </Box>
    );
  }

  const t = linearTokens;
  const leads = teamMembers.filter((m) => (m.leadDepartmentIds || []).includes(department.id));
  const openCount = teamIssues.filter((i) => !['done', 'canceled'].includes(i.status)).length;
  const blockedCount = teamIssues.filter((i) => i.status === 'blocked').length;
  const TABS: { id: TeamTab; label: string }[] = [
    { id: 'tasks', label: 'Tasks' },
    { id: 'channel', label: 'Channel' },
    { id: 'docs', label: 'Docs' },
    { id: 'reports', label: 'Reports' },
    { id: 'people', label: 'People' },
  ];

  // Their place in the workspace, beside their place in this team.
  const workspaceRole = (m: any) => workspacePosition(m, currentWorkspace as any);

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Who this team is, then where you can go in it */}
      <Box sx={{ px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 }, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
        <Typography
          component="h1"
          sx={{
            minWidth: 0,
            fontSize: t.typography.fontSize.title2,
            fontWeight: t.typography.weights.normal,
            letterSpacing: t.typography.tracking.title,
            color: t.colors.textPrimary,
            overflowWrap: 'anywhere',
          }}
        >
          {department.name}
        </Typography>
          {(onRenameTeam || onDeleteTeam) && (
            <Box sx={{ display: 'flex', flexShrink: 0, mr: -1 }}>
              {onRenameTeam && <TextButton onClick={() => onRenameTeam(department)}>Rename</TextButton>}
              {onDeleteTeam && <TextButton onClick={() => onDeleteTeam(department.id)}>Delete</TextButton>}
            </Box>
          )}
        </Box>
        <Box
          sx={{
            mt: 1.75,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: 2.5,
            rowGap: 0.5,
            fontSize: t.typography.fontSize.small,
            letterSpacing: t.typography.tracking.small,
            color: t.colors.textTertiary,
          }}
        >
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            <AvatarStack people={teamMembers} size={22} max={6} />
            {teamMembers.length === 1 ? '1 person' : `${teamMembers.length} people`}
          </Box>
          {leads.length > 0 && (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
              Led by
              {leads.length === 1 ? (
                <PersonChip person={leads[0]} name={leads[0].name || leads[0].email} size={16} />
              ) : (
                <>
                  <AvatarStack people={leads} size={16} />
                  {leads.map((m) => m.name || m.email).join(', ')}
                </>
              )}
            </Box>
          )}
          <span>{openCount} open {openCount === 1 ? 'task' : 'tasks'}</span>
          {blockedCount > 0 && <Box component="span" sx={{ color: t.colors.risk }}>{blockedCount} blocked</Box>}
          {workedProjects.length > 0 && (
            <span>
              {workedProjects.length === 1 ? 'Project ' : 'Projects '}
              {workedProjects.map((p, i) => (
                <React.Fragment key={p.id}>
                  {i > 0 && ', '}
                  {onOpenProject ? (
                    <Box
                      component="button"
                      type="button"
                      onClick={() => onOpenProject(p.id)}
                      sx={{
                        all: 'unset',
                        cursor: 'pointer',
                        color: t.colors.textSecondary,
                        borderRadius: t.radii.sm,
                        '@media (hover: hover)': { '&:hover': { color: t.colors.textPrimary } },
                        '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                      }}
                    >
                      {p.name}
                    </Box>
                  ) : (
                    p.name
                  )}
                </React.Fragment>
              ))}
            </span>
          )}
        </Box>

        <Box role="tablist" aria-label={`${department.name} sections`} sx={{ mt: 4, ml: -1, display: 'flex', flexWrap: 'wrap', columnGap: 0.5 }}>
          {TABS.map((tab) => {
            const on = activeTab === tab.id;
            return (
              <TextButton
                key={tab.id}
                role="tab"
                aria-selected={on}
                onClick={() => selectTab(tab.id)}
                sx={{
                  color: on ? t.colors.textPrimary : t.colors.textTertiary,
                  fontSize: t.typography.fontSize.regular,
                  fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal,
                }}
              >
                {tab.label}
              </TextButton>
            );
          })}
        </Box>
      </Box>

      {activeTab === 'channel' ? (
        <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', mt: 2 }}>
          <Chat department={department} workspaceId={currentWorkspace?.id} gutter={{ xs: 2.5, md: 6, lg: 10 }} highlightSnippet={highlightSnippet} onHighlightShown={onHighlightShown} />
        </Box>
      ) : activeTab === 'reports' ? (
        <EodReportsView
          scope={{ teamId: department.id, memberUids: teamMembers.map((m) => m.uid) }}
          highlightSnippet={highlightSnippet}
          highlightReportId={highlightReportId}
          highlightReportDate={highlightReportDate}
          onHighlightShown={onHighlightShown}
          departments={departments}
          members={members}
          allMembers={members}
          issues={issues}
          projects={projects}
          onOpenIssue={onOpenIssue}
        />
      ) : (
        <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 3, md: 5 }, pb: 12 }}>
          {activeTab === 'tasks' ? (
            <IssuesWorkspace
              embedded
              initialScope="all"
              loading={loadingIssues}
              externalIssues={teamIssues}
              projects={teamProjects}
              departments={[]}
              members={teamMembers.length > 0 ? teamMembers : members}
              onIssueDeleted={onIssueDeleted}
            />
          ) : activeTab === 'docs' ? (
            <DocsTab scope={{ teamId: department.id }} name={department.name} departments={departments} projects={projects} members={members} />
          ) : (
            /* People */
            <Box sx={{ maxWidth: 820 }}>
              {canRunThisTeam && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mb: 2 }}>
                  {isManager && onOpenMembers && <TextButton onClick={onOpenMembers}>Everyone in the workspace</TextButton>}
                  <Button
                    size="sm"
                    onClick={() => {
                      teamInvite.reset();
                      setMemberSearch('');
                      setInviteModalOpen(true);
                    }}
                    sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}
                  >
                    Add people
                  </Button>
                </Box>
              )}
              {teamMembers.length === 0 ? (
                <EmptyState>No one is in {department.name} yet.</EmptyState>
              ) : (
                teamMembers.map((m) => {
                  const assigned = teamIssues.filter((i) => i.assignee_id === m.uid);
                  const open = assigned.filter((i) => !['done', 'canceled'].includes(i.status)).length;
                  const isLeadHere = (m.leadDepartmentIds || []).includes(department.id);
                  const role = workspaceRole(m);
                  const title = m.UsersTitle || m.jobTitle || m.job_title;
                  const canAct = canRunThisTeam && m.uid !== currentUid;
                  return (
                    <Box
                      key={m.uid}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) auto' },
                        alignItems: 'center',
                        columnGap: 2,
                        mx: -2,
                        px: 2,
                        py: 1.75,
                        borderRadius: t.radii.sm,
                        '@media (hover: hover)': {
                          '&:hover': { bgcolor: t.colors.subtle },
                          '& .person-actions': { opacity: 0 },
                          '&:hover .person-actions, &:focus-within .person-actions': { opacity: 1 },
                        },
                      }}
                    >
                      <Box sx={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <PersonAvatar person={m} size={32} />
                        <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: t.typography.fontSize.regular, letterSpacing: t.typography.tracking.regular, color: t.colors.textPrimary }}>
                          {m.name || m.email}
                          {m.uid === currentUid && (
                            <Box component="span" sx={{ color: t.colors.textTertiary }}> (you)</Box>
                          )}
                          <Box component="span" sx={{ ml: 1.5, fontSize: t.typography.fontSize.small, color: isLeadHere || role ? t.colors.textSecondary : t.colors.textTertiary }}>
                            {[isLeadHere && 'Team lead', role].filter(Boolean).join(', ') || 'Member'}
                          </Box>
                        </Typography>
                        <Box sx={{ mt: 0.5, display: 'flex', flexWrap: 'wrap', columnGap: 2.5, lineHeight: 1.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                          {title && ![role, 'team lead', 'member'].some((w) => w && title.trim().toLowerCase() === w.toLowerCase()) && <span>{title}</span>}
                          <span>{open === 0 ? 'No open tasks' : `${open} open ${open === 1 ? 'task' : 'tasks'}`}</span>
                        </Box>
                        </Box>
                      </Box>
                      {canAct && (
                        <Box className="person-actions" sx={{ display: 'flex', ml: { xs: -1, sm: 0 }, transition: `opacity ${t.motion.fast} ease` }}>
                          {isManager && (
                            <TextButton disabled={teamBusyUid === m.uid} onClick={() => toggleLead(m, !isLeadHere)}>
                              {isLeadHere ? 'Remove as lead' : 'Make lead'}
                            </TextButton>
                          )}
                          {/* Leads can remove members of their team, but not other leads. */}
                          {(isManager || !isLeadHere) && (
                            <TextButton
                              disabled={teamBusyUid === m.uid}
                              onClick={() => setRemoveFromTeam({ uid: m.uid, name: m.name || m.email || 'this person' })}
                              sx={{ '@media (hover: hover)': { '&:hover': { color: t.colors.risk } } }}
                            >
                              Remove
                            </TextButton>
                          )}
                        </Box>
                      )}
                    </Box>
                  );
                })
              )}
            </Box>
          )}
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(removeFromTeam)}
        title={`Remove from ${department.name}?`}
        confirmLabel="Remove from team"
        busyLabel="Removing…"
        busy={Boolean(removeFromTeam && teamBusyUid === removeFromTeam.uid)}
        onConfirm={confirmRemoveFromTeam}
        onCancel={() => setRemoveFromTeam(null)}
      >
        <ConfirmTarget>{removeFromTeam?.name}</ConfirmTarget> will leave {department.name} but stay in the workspace
        and their other teams. Their tasks stay.
      </ConfirmDialog>

      {/* Add someone already in the workspace, or invite someone new */}
      <Modal open={inviteModalOpen} onClose={() => !teamInvite.sending && setInviteModalOpen(false)}>
        <ModalDialog
          aria-labelledby="team-invite-title"
          sx={{ width: 820, maxWidth: '94vw', maxHeight: '90vh', overflowY: 'auto', p: { xs: 2.5, sm: 3.5 }, gap: 0 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
            <Typography
              id="team-invite-title"
              component="h2"
              sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
            >
              Add people to {department.name}
            </Typography>
            <TextButton onClick={() => setInviteModalOpen(false)} disabled={teamInvite.sending} sx={{ mr: -1 }}>
              Close
            </TextButton>
          </Box>

          <Box component="section" aria-labelledby="team-invite-existing" sx={{ mt: 3 }}>
            <Typography id="team-invite-existing" component="h3" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, mb: 1 }}>
              Already in the workspace
            </Typography>
            {allNonTeamMembers.length > 5 && (
              <Input
                size="sm"
                placeholder="Search by name or email"
                aria-label="Search people"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                sx={{ mb: 1 }}
              />
            )}
            {allNonTeamMembers.length === 0 ? (
              <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
                Everyone in the workspace is already in {department.name}.
              </Typography>
            ) : nonTeamMembers.length === 0 ? (
              <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>No one matches.</Typography>
            ) : (
              <Box sx={{ maxHeight: 240, overflowY: 'auto', overscrollBehavior: 'contain' }}>
                {nonTeamMembers.map((m) => (
                  <Box
                    key={m.uid}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25 }}
                  >
                    <PersonAvatar person={m} size={28} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {m.name || m.email}
                      </Typography>
                      <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {[m.jobTitle || m.job_title, m.name ? m.email : null].filter(Boolean).join(', ')}
                      </Typography>
                    </Box>
                    <TextButton disabled={Boolean(addingUid)} onClick={() => handleAddExistingMember(m)} sx={{ color: t.colors.textSecondary, flexShrink: 0 }}>
                      {addingUid === m.uid ? 'Adding' : 'Add'}
                    </TextButton>
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          {/* Invite by email: they join the workspace and this team when they sign up. */}
          <Box
            component="form"
            noValidate
            onSubmit={handleSendTeamInvite}
            aria-labelledby="team-invite-new"
            sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 1.25 }}
          >
            <Typography id="team-invite-new" component="h3" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              New to the workspace? Invite by email
            </Typography>
            <InviteSummaryMessage summary={teamInvite.summary} />
            <InviteLinksList results={teamInvite.results} />
            <InviteRowsEditor
              rows={teamInvite.rows}
              disabled={teamInvite.sending}
              roleOptions={roleOptions}
              onUpdate={teamInvite.updateRow}
              onAdd={teamInvite.addRow}
              onRemove={teamInvite.removeRow}
              onPasteEmails={teamInvite.pasteEmails}
              footerExtra={
                <Button
                  type="submit"
                  size="sm"
                  loading={teamInvite.sending}
                  disabled={teamInvite.filledCount === 0}
                  sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}
                >
                  {teamInvite.filledCount > 1 ? `Invite ${teamInvite.filledCount} people` : 'Send invite'}
                </Button>
              }
            />
          </Box>
        </ModalDialog>
      </Modal>
    </Box>
  );
}

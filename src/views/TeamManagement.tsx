'use client';
import { PersonAvatar } from '../components/ui/People';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Input,
  Option,
  Select,
  Tooltip,
  Typography,
} from '@mui/joy';
import TextButton from '../components/ui/TextButton';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog, { ConfirmTarget } from '../components/ConfirmDialog';
import { ListRowsSkeleton } from '../components/linear/ShimmerSkeleton';
import { linearTokens, primaryButtonSx as themePrimaryButtonSx, quietFieldSx } from '../theme/linearTheme';
import { getMasterAdminId } from '../lib/permissions';
import { useNavigate } from '../utils/navigation';
import {
  buildInviteLink,
  deleteWorkspace,
  getDepartments,
  getSearchMisses,
  getTeamMembers,
  removeTeammateFromTeam,
  revokeInvitation,
  sendInvitationEmail,
  setTeamLead,
  setTeammateDepartments,
  subscribeToWorkspaceInvitations,
  transferMasterAdmin,
  updateTeammateJobTitle,
  updateTeammateRole,
} from '../lib/supabaseService';

const t = linearTokens;

type Role = 'ceo' | 'admin' | 'member';

const ROLE_LABEL: Record<Role, string> = {
  member: 'Member',
  admin: 'Admin',
  ceo: 'CEO',
};

const ROLE_MEANING: Record<Role, string> = {
  member: 'works in the teams they belong to',
  admin: 'can run every team, appoint team leads and invite people',
  ceo: 'has full control, including appointing admins and deleting the workspace',
};

const INVITE_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending', color: t.colors.status.todo.color, bg: t.colors.status.todo.bg },
  expired: { label: 'Expired', color: t.colors.status.canceled.color, bg: t.colors.status.canceled.bg },
  accepted: { label: 'Accepted', color: t.colors.status.done.color, bg: t.colors.status.done.bg },
  rejected: { label: 'Declined', color: t.colors.severity.critical.color, bg: t.colors.severity.critical.bg },
  revoked: { label: 'Revoked', color: t.colors.status.canceled.color, bg: t.colors.status.canceled.bg },
};

/** Show the search box once the list is long enough to need it. */
const SEARCH_THRESHOLD = 8;

/** Desktop column layout shared by the header and every member row, so columns line up. */
const MEMBER_COLUMNS = 'minmax(200px, 1.5fr) minmax(150px, 1.1fr) minmax(140px, 1fr) 120px minmax(110px, 0.9fr) 64px';

type MemberPatch = Partial<{
  role: Role;
  jobTitle: string;
  departmentIds: string[];
  departmentNames: string[];
  departmentId: string | null;
  departmentName: string | null;
  leadDepartmentIds: string[];
}>;

type ConfirmState =
  | { kind: 'remove'; uid: string; name: string }
  | { kind: 'role'; uid: string; name: string; from: Role; to: Role }
  | { kind: 'revoke'; id: string; email: string }
  | { kind: 'transfer'; uid: string; name: string }
  | { kind: 'delete-workspace' }
  | null;

function inviteStatus(inv: any): keyof typeof INVITE_STATUS {
  if (inv.status === 'pending' && inv.expires_at && new Date(inv.expires_at).getTime() < Date.now()) return 'expired';
  return (INVITE_STATUS[inv.status] ? inv.status : 'pending') as keyof typeof INVITE_STATUS;
}

function inviteRoleLabel(inv: any) {
  if (inv.role === 'ceo') return 'CEO';
  if (inv.role === 'admin') return 'admin';
  if (Array.isArray(inv.lead_department_ids) && inv.lead_department_ids.length > 0) return 'team lead';
  return 'member';
}

const sectionTitleSx = { fontSize: t.typography.fontSize.regular, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.regular, color: t.colors.textTertiary };
const sectionHintSx = { mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary };
const primaryButtonSx = { ...themePrimaryButtonSx, flexShrink: 0 };
const quietButtonSx = {
  minHeight: 26,
  px: 1,
  fontSize: t.typography.fontSize.mini,
  fontWeight: 500,
  color: t.colors.textTertiary,
  '&:hover': { bgcolor: t.colors.hover, color: t.colors.textPrimary },
};

const TeamManagement = ({
  initialMembers,
  initialDepartments,
  initialInvitations,
  onOpenCreateTeam,
  onOpenInvite,
  onDeleteTeam,
  onMemberChanged,
}: {
  initialMembers?: any[];
  initialDepartments?: any[];
  initialInvitations?: any[];
  onOpenCreateTeam?: () => void;
  onOpenInvite?: () => void;
  onDeleteTeam?: (departmentId: string) => Promise<void> | void;
  /** Tells the rest of the app a member changed (patch) or was removed (null). */
  onMemberChanged?: (uid: string, patch: MemberPatch | null) => void;
} = {}) => {
  const { currentWorkspace, currentUser, capabilities, setWorkspaces } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [team, setTeam] = useState<any[]>(initialMembers || []);
  const [departments, setDepartments] = useState<any[]>(initialDepartments || []);
  const [invitations, setInvitations] = useState<any[]>(initialInvitations || []);
  const [loading, setLoading] = useState(!initialMembers);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [editTitleFor, setEditTitleFor] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [query, setQuery] = useState('');
  const [showPastInvites, setShowPastInvites] = useState(false);
  const [deleteTyped, setDeleteTyped] = useState('');

  const myUid: string | undefined = currentUser?.uid || currentUser?.id;
  const masterAdminId = getMasterAdminId(currentWorkspace);
  // Master admin and CEO: full control. Admins: run everything except appointing admins/CEOs.
  // The demo company is view-only here: people, roles and the workspace stay as built.
  const isDemo = Boolean(currentWorkspace?.isDemo);
  const isTopLevel = Boolean(capabilities?.isTopLevel) && !isDemo;
  const isManager = Boolean(capabilities?.isManager) && !isDemo;
  const iAmCeo = capabilities?.role === 'ceo';
  const workspaceName = currentWorkspace?.companyName || currentWorkspace?.name || 'this workspace';

  useEffect(() => {
    if (initialMembers !== undefined) setTeam(initialMembers);
  }, [initialMembers]);
  useEffect(() => {
    if (initialDepartments !== undefined) setDepartments(initialDepartments);
  }, [initialDepartments]);
  useEffect(() => {
    if (initialInvitations !== undefined) setInvitations(initialInvitations);
  }, [initialInvitations]);

  // Standalone use (no data passed in): load everything ourselves.
  useEffect(() => {
    if (!currentWorkspace?.id) return;
    let current = true;
    if (initialMembers === undefined || initialDepartments === undefined) {
      setLoading(true);
      Promise.all([getTeamMembers(currentWorkspace.id), getDepartments(currentWorkspace.id)])
        .then(([membersList, deptsList]) => {
          if (!current) return;
          setTeam(membersList || []);
          setDepartments(deptsList || []);
        })
        .catch((err) => current && toast.error(err, "Couldn't load members and teams."))
        .finally(() => current && setLoading(false));
    }
    const unsubInvites =
      initialInvitations === undefined
        ? subscribeToWorkspaceInvitations(currentWorkspace.id, (list) => current && setInvitations(list || []))
        : null;
    return () => {
      current = false;
      unsubInvites?.();
    };
    // toast is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWorkspace?.id, initialMembers, initialDepartments, initialInvitations]);

  // ---- Changing members ----------------------------------------------------

  /** Runs one change for one person; only that person's row is disabled meanwhile. */
  const runFor = async (key: string, work: () => Promise<void>, failMessage: string) => {
    setBusy((b) => ({ ...b, [key]: true }));
    try {
      await work();
      return true;
    } catch (err) {
      toast.error(err, failMessage);
      return false;
    } finally {
      setBusy((b) => {
        const next = { ...b };
        delete next[key];
        return next;
      });
    }
  };

  const applyPatch = (uid: string, patch: MemberPatch | null) => {
    setTeam((prev) => (patch ? prev.map((m) => (m.uid === uid ? { ...m, ...patch } : m)) : prev.filter((m) => m.uid !== uid)));
    onMemberChanged?.(uid, patch);
  };

  const saveTitle = async (uid: string, title: string) => {
    const clean = title.trim();
    const before = team.find((m) => m.uid === uid)?.jobTitle || '';
    setEditTitleFor(null);
    if (!clean || clean === before) return;
    await runFor(uid, async () => {
      await updateTeammateJobTitle(currentWorkspace.id, uid, clean);
      applyPatch(uid, { jobTitle: clean });
    }, "Couldn't save the job title.");
  };

  // Teams this screen doesn't list (not visible to the editor) can't be picked
  // in the dropdown, so they are kept as they are rather than dropped.
  const keepUnlisted = (before: string[], next: string[]) => [
    ...next,
    ...before.filter((id) => !departments.some((d) => d.id === id) && !next.includes(id)),
  ];

  const changeTeams = (member: any, pickedIds: string[]) =>
    runFor(member.uid, async () => {
      const before: string[] = member.departmentIds || [];
      const deptIds = keepUnlisted(before, pickedIds);
      // Only the teams that actually changed are written, so other teams stay intact.
      await setTeammateDepartments(currentWorkspace.id, member.uid, deptIds, before);
      const names = deptIds.map((id) => departments.find((d) => d.id === id)?.name).filter(Boolean) as string[];
      applyPatch(member.uid, {
        departmentIds: deptIds,
        departmentNames: names,
        departmentId: deptIds[0] || null,
        departmentName: names[0] || null,
        // Leaving a team also ends leading it.
        leadDepartmentIds: (member.leadDepartmentIds || []).filter((id: string) => deptIds.includes(id)),
      });
    }, "Couldn't update this person's teams.");

  const changeLeads = (member: any, nextLeadIds: string[]) =>
    runFor(member.uid, async () => {
      const before = new Set<string>(member.leadDepartmentIds || []);
      const after = new Set<string>(keepUnlisted([...before], nextLeadIds));
      const changes = [
        ...[...after].filter((id) => !before.has(id)).map((id) => setTeamLead(currentWorkspace.id, id, member.uid, true)),
        ...[...before].filter((id) => !after.has(id)).map((id) => setTeamLead(currentWorkspace.id, id, member.uid, false)),
      ];
      await Promise.all(changes);
      applyPatch(member.uid, { leadDepartmentIds: [...after] });
    }, "Couldn't update which teams this person leads.");

  const changeRole = (uid: string, to: Role) =>
    runFor(uid, async () => {
      await updateTeammateRole(currentWorkspace.id, uid, to);
      applyPatch(uid, { role: to });
    }, "Couldn't change this person's role.");

  const requestRoleChange = (member: any, to: Role) => {
    const from: Role = member.role || 'member';
    if (to === from) return;
    setConfirm({ kind: 'role', uid: member.uid, name: member.name || member.email, from, to });
  };

  // ---- Invitations ---------------------------------------------------------

  const copyInviteLink = async (inv: any) => {
    try {
      await navigator.clipboard.writeText(buildInviteLink(inv.token));
      toast.success(`Invite link for ${inv.email} copied.`);
    } catch {
      toast.warn("Couldn't copy to the clipboard.");
    }
  };

  const resendInvite = (inv: any) =>
    runFor(`invite:${inv.id}`, async () => {
      const outcome = await sendInvitationEmail(inv.id);
      if (outcome.status === 'sent') toast.success(`Invitation emailed to ${inv.email} again.`);
      else if (outcome.status === 'email-off') toast.warn("Email isn't set up on this server. Copy the link and share it instead.");
      else throw new Error(outcome.error);
    }, "Couldn't resend the invitation.");

  // ---- Confirmed actions ---------------------------------------------------

  const confirmKey = !confirm
    ? ''
    : confirm.kind === 'revoke'
    ? `invite:${confirm.id}`
    : confirm.kind === 'delete-workspace'
    ? 'workspace'
    : confirm.uid;
  const confirmBusy = Boolean(confirmKey && busy[confirmKey]);

  const runConfirmed = async () => {
    if (!confirm) return;
    let ok = false;
    if (confirm.kind === 'remove') {
      const { uid, name } = confirm;
      ok = await runFor(uid, async () => {
        await removeTeammateFromTeam(currentWorkspace.id, uid);
        applyPatch(uid, null);
        toast.success(`${name} removed from the workspace.`);
      }, `Couldn't remove ${name}.`);
    } else if (confirm.kind === 'role') {
      ok = await changeRole(confirm.uid, confirm.to);
    } else if (confirm.kind === 'transfer') {
      const { uid, name } = confirm;
      ok = await runFor(uid, async () => {
        await transferMasterAdmin(currentWorkspace.id, uid);
        toast.success(`${name} is now the master admin.`);
        // Ownership changed: reload so everyone's permissions are recalculated.
        setTimeout(() => window.location.reload(), 600);
      }, "Couldn't hand over master admin.");
    } else if (confirm.kind === 'delete-workspace') {
      ok = await runFor('workspace', async () => {
        const deletedId = currentWorkspace.id;
        await deleteWorkspace(deletedId);
        setWorkspaces?.((prev: Record<string, any>) => {
          const next = { ...(prev || {}) };
          delete next[deletedId];
          return next;
        });
        toast.success(`${workspaceName} was deleted.`);
        navigate('/workspace/selection');
      }, "Couldn't delete the workspace.");
    } else {
      const { id } = confirm;
      ok = await runFor(`invite:${id}`, async () => {
        await revokeInvitation(id);
        setInvitations((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'revoked' } : i)));
        toast.success('Invitation revoked. The link no longer works.');
      }, "Couldn't revoke the invitation.");
    }
    if (ok) {
      setConfirm(null);
      setDeleteTyped('');
    }
  };

  // ---- Derived lists -------------------------------------------------------

  const visibleTeam = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? team.filter((m) =>
          [m.name, m.email, m.jobTitle, ...(m.departmentNames || [])].some((v) => String(v || '').toLowerCase().includes(q))
        )
      : team;
    // You first, then alphabetical.
    return [...list].sort((a, b) => {
      if (a.uid === myUid) return -1;
      if (b.uid === myUid) return 1;
      return String(a.name || a.email || '').localeCompare(String(b.name || b.email || ''));
    });
  }, [team, query, myUid]);

  const { openInvites, pastInvites } = useMemo(() => {
    const open: any[] = [];
    const past: any[] = [];
    invitations.forEach((inv) => (inviteStatus(inv) === 'pending' ? open : past).push(inv));
    const newest = (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    return { openInvites: open.sort(newest), pastInvites: past.sort(newest) };
  }, [invitations]);

  if (loading) return <ListRowsSkeleton rows={6} />;

  const peopleHint = isTopLevel
    ? 'Set each person’s teams, team leads, role and title.'
    : isManager
    ? 'Set each person’s teams, team leads and title. Only the master admin or CEO can change roles.'
    : 'Everyone in your teams.';

  // ---- Render --------------------------------------------------------------

  return (
    <Box sx={{ maxWidth: 1080, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Typography
        component="h1"
        sx={{ fontSize: t.typography.fontSize.title2, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary, mb: -4 }}
      >
        People
      </Typography>
      {/* People */}
      <Box component="section" aria-labelledby="tm-people">
        <SectionHeader
          id="tm-people"
          title={`People (${team.length})`}
          hint={peopleHint}
          action={
            isManager && onOpenInvite ? (
              <Button size="sm" onClick={onOpenInvite} sx={primaryButtonSx}>
                Invite people
              </Button>
            ) : null
          }
        />

        {team.length > SEARCH_THRESHOLD && (
          <Input
            size="sm"
            variant="plain"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
            }}
            placeholder="Search by name, email, title or team"
            slotProps={{ input: { 'aria-label': 'Search people' } }}
            endDecorator={
              query ? (
                <TextButton onClick={() => setQuery('')} sx={{ minHeight: 'auto', px: 0.5 }}>
                  Clear
                </TextButton>
              ) : null
            }
            sx={{ ...quietFieldSx, mb: 1.5, width: 'calc(100% + 8px)', maxWidth: 368, fontSize: t.typography.fontSize.small }}
          />
        )}

        {team.length === 0 ? (
          <EmptyNote>Nobody here yet.{isManager && onOpenInvite ? ' Invite people to get started.' : ''}</EmptyNote>
        ) : visibleTeam.length === 0 ? (
          <EmptyNote>
            No one matches “{query}”.{' '}
            <Button size="sm" variant="plain" onClick={() => setQuery('')} sx={{ ...quietButtonSx, minHeight: 0, p: 0 }}>
              Clear search
            </Button>
          </EmptyNote>
        ) : (
          <Box role="table" aria-label="People in this workspace">
            <Box
              role="row"
              sx={{
                display: { xs: 'none', md: 'grid' },
                gridTemplateColumns: MEMBER_COLUMNS,
                gap: 2,
                px: 1,
                pb: 1,
              }}
            >
              {['Person', 'Teams', 'Leads', 'Role', 'Title', ''].map((label, i) => (
                <Typography key={i} role="columnheader" level="body-xs" sx={{ color: t.colors.textTertiary, fontWeight: 500 }}>
                  {label}
                </Typography>
              ))}
            </Box>
            {visibleTeam.map((member) => {
              const role: Role = member.role || 'member';
              const isMe = member.uid === myUid;
              const isMasterRow = member.uid === masterAdminId;
              // A CEO's role and membership can only be changed by a CEO.
              const ceoLocked = role === 'ceo' && !iAmCeo;
              return (
                <MemberRow
                  key={member.uid}
                  member={member}
                  departments={departments}
                  isMe={isMe}
                  isMasterRow={isMasterRow}
                  canEditTeams={isManager}
                  roleEditable={isTopLevel && !isMe && !isMasterRow && !ceoLocked}
                  removable={isManager && !isMe && !isMasterRow && !ceoLocked && (role !== 'admin' || isTopLevel)}
                  canMakeMaster={isTopLevel && !isMasterRow}
                  titleEditable={isManager && !isMe}
                  busy={Boolean(busy[member.uid])}
                  editingTitle={editTitleFor === member.uid}
                  onStartTitleEdit={() => setEditTitleFor(member.uid)}
                  onCancelTitleEdit={() => setEditTitleFor(null)}
                  onSaveTitle={(title) => saveTitle(member.uid, title)}
                  onChangeTeams={(ids) => changeTeams(member, ids)}
                  onChangeLeads={(ids) => changeLeads(member, ids)}
                  onChangeRole={(next) => requestRoleChange(member, next)}
                  onRemove={() => setConfirm({ kind: 'remove', uid: member.uid, name: member.name || member.email || 'this person' })}
                  onMakeMaster={() => setConfirm({ kind: 'transfer', uid: member.uid, name: member.name || member.email || 'this person' })}
                />
              );
            })}
          </Box>
        )}
      </Box>

      {/* Invitations */}
      {isManager && (
        <Box component="section" aria-labelledby="tm-invites">
          <SectionHeader
            id="tm-invites"
            title={`Pending invitations (${openInvites.length})`}
            hint="People who haven’t joined yet. Links expire after 7 days."
          />
          {openInvites.length === 0 ? (
            <EmptyNote>No pending invitations.</EmptyNote>
          ) : (
            openInvites.map((inv) => (
              <InvitationRow
                key={inv.id}
                inv={inv}
                canManage
                busy={Boolean(busy[`invite:${inv.id}`])}
                onCopy={() => copyInviteLink(inv)}
                onResend={() => resendInvite(inv)}
                onRevoke={() => setConfirm({ kind: 'revoke', id: inv.id, email: inv.email })}
              />
            ))
          )}
          {pastInvites.length > 0 && (
            <Box sx={{ mt: 1.5 }}>
              {/* Folded away only when pending ones come first; otherwise they're all there is. */}
              {openInvites.length > 0 ? (
                <Button
                  size="sm"
                  variant="plain"
                  aria-expanded={showPastInvites}
                  onClick={() => setShowPastInvites((v) => !v)}
                  sx={quietButtonSx}
                >
                  {showPastInvites ? 'Hide past invitations' : `Show past invitations (${pastInvites.length})`}
                </Button>
              ) : (
                <Typography sx={{ mt: 2, mb: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                  Past invitations ({pastInvites.length})
                </Typography>
              )}
              {(showPastInvites || openInvites.length === 0) &&
                pastInvites.map((inv) => <InvitationRow key={inv.id} inv={inv} canManage={false} busy={false} />)}
            </Box>
          )}
        </Box>
      )}

      {/* What people searched for and didn't find: the information that's missing. */}
      {isManager && currentWorkspace?.id && <SearchMisses workspaceId={currentWorkspace.id} />}

      {/* Delete workspace: master admin and CEO only */}
      {isTopLevel && (
        <Box
          component="section"
          aria-labelledby="tm-danger"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography id="tm-danger" level="title-sm" sx={sectionTitleSx}>
              Delete workspace
            </Typography>
            <Typography level="body-xs" sx={sectionHintSx}>
              Permanently deletes {workspaceName} with all its teams, projects, issues, reports and chats.
            </Typography>
          </Box>
          <Button
            size="sm"
            variant="plain"
            onClick={() => {
              setDeleteTyped('');
              setConfirm({ kind: 'delete-workspace' });
            }}
            sx={{ color: t.colors.risk, fontWeight: t.typography.weights.normal, '&:hover': { bgcolor: t.colors.hover, color: t.colors.risk } }}
          >
            Delete workspace
          </Button>
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        title={
          confirm?.kind === 'remove'
            ? 'Remove from workspace?'
            : confirm?.kind === 'role'
            ? `Make ${confirm.name} ${ROLE_LABEL[confirm.to] === 'Admin' ? 'an admin' : ROLE_LABEL[confirm.to] === 'Member' ? 'a member' : 'CEO'}?`
            : confirm?.kind === 'transfer'
            ? 'Hand over master admin?'
            : confirm?.kind === 'delete-workspace'
            ? `Delete ${workspaceName}?`
            : 'Revoke invitation?'
        }
        confirmLabel={
          confirm?.kind === 'remove'
            ? 'Remove'
            : confirm?.kind === 'role'
            ? `Make ${ROLE_LABEL[confirm.to]}`
            : confirm?.kind === 'transfer'
            ? 'Make master admin'
            : confirm?.kind === 'delete-workspace'
            ? 'Delete workspace'
            : 'Revoke invitation'
        }
        busyLabel="Saving…"
        busy={confirmBusy}
        confirmDisabled={confirm?.kind === 'delete-workspace' && deleteTyped.trim() !== workspaceName}
        onConfirm={runConfirmed}
        onCancel={() => {
          if (confirmBusy) return;
          setConfirm(null);
          setDeleteTyped('');
        }}
      >
        {confirm?.kind === 'remove' && (
          <>
            <ConfirmTarget>{confirm.name}</ConfirmTarget> will lose access to this workspace. Their issues and reports
            stay. To bring them back, send a new invitation.
          </>
        )}
        {confirm?.kind === 'role' && (
          <>
            <ConfirmTarget>{confirm.name}</ConfirmTarget> {ROLE_MEANING[confirm.to]}.
            {confirm.from !== 'member' && confirm.to === 'member' ? ' Team-lead duties they have stay as they are.' : ''}
          </>
        )}
        {confirm?.kind === 'transfer' && (
          <>
            <ConfirmTarget>{confirm.name}</ConfirmTarget> becomes the master admin, with full control of this
            workspace.{' '}
            {masterAdminId === myUid
              ? 'You stay in the workspace with your current role, but stop being master admin.'
              : 'The current master admin stays in the workspace with their current role.'}
          </>
        )}
        {confirm?.kind === 'delete-workspace' && (
          <>
            This can’t be undone. Everything in <ConfirmTarget>{workspaceName}</ConfirmTarget> is deleted for everyone.
            <Input
              size="sm"
              autoFocus
              value={deleteTyped}
              onChange={(e) => setDeleteTyped(e.target.value)}
              placeholder={workspaceName}
              slotProps={{ input: { 'aria-label': `Type ${workspaceName} to confirm` } }}
              sx={{ mt: 1.5 }}
            />
            <Typography level="body-xs" sx={{ mt: 0.5, color: t.colors.textTertiary }}>
              Type the workspace name to confirm.
            </Typography>
          </>
        )}
        {confirm?.kind === 'revoke' && (
          <>
            The invitation link sent to <ConfirmTarget>{confirm.email}</ConfirmTarget> will stop working. You can
            invite them again later.
          </>
        )}
      </ConfirmDialog>
    </Box>
  );
};

export default TeamManagement;

// ---------------------------------------------------------------------------

/**
 * Searches that found nothing in the last 30 days, most asked first. Only the
 * words are kept, never who searched. Each one is something people needed and
 * couldn't find: a doc to add, a task to write down, a decision to share.
 */
function SearchMisses({ workspaceId }: { workspaceId: string }) {
  const [rows, setRows] = useState<{ query: string; created_at: string }[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const load = React.useCallback(() => {
    setFailed(false);
    getSearchMisses(workspaceId)
      .then(setRows)
      .catch(() => setFailed(true));
  }, [workspaceId]);
  useEffect(() => {
    load();
  }, [load]);

  const grouped = useMemo(() => {
    const map = new Map<string, { query: string; count: number; last: string }>();
    (rows || []).forEach((r) => {
      const key = r.query.trim().toLowerCase().replace(/\s+/g, ' ');
      const prev = map.get(key);
      if (prev) prev.count += 1;
      else map.set(key, { query: r.query.trim(), count: 1, last: r.created_at });
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count || b.last.localeCompare(a.last));
  }, [rows]);
  const shown = showAll ? grouped : grouped.slice(0, 10);

  return (
    <Box component="section" aria-labelledby="tm-misses">
      <SectionHeader
        id="tm-misses"
        title="Searches that found nothing"
        hint="From the last 30 days, most asked first. Each is something people needed and couldn’t find. Who searched isn’t kept."
      />
      {failed ? (
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <EmptyNote>This list didn’t load.</EmptyNote>
          <TextButton onClick={load}>Try again</TextButton>
        </Box>
      ) : rows === null ? (
        <ListRowsSkeleton rows={3} />
      ) : grouped.length === 0 ? (
        <EmptyNote>Every search found something.</EmptyNote>
      ) : (
        <>
          {shown.map((g) => (
            <Box
              key={g.query.toLowerCase()}
              sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, py: 1, borderBottom: `1px solid ${t.colors.borderSubtle}` }}
            >
              <Typography sx={{ minWidth: 0, fontSize: t.typography.fontSize.regular, color: t.colors.textSecondary, overflowWrap: 'anywhere' }}>
                {g.query}
              </Typography>
              <Typography sx={{ flexShrink: 0, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, fontVariantNumeric: 'tabular-nums' }}>
                {g.count === 1 ? 'Once' : `${g.count} times`},{' '}
                {new Date(g.last).toLocaleDateString([], { day: 'numeric', month: 'short' })}
              </Typography>
            </Box>
          ))}
          {grouped.length > 10 && (
            <Box sx={{ mt: 1, ml: -1 }}>
              <TextButton onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show fewer' : `Show all ${grouped.length}`}</TextButton>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}

function SectionHeader({ id, title, hint, action }: { id: string; title: string; hint: string; action?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography id={id} level="title-md" sx={sectionTitleSx}>
          {title}
        </Typography>
        <Typography level="body-xs" sx={sectionHintSx}>
          {hint}
        </Typography>
      </Box>
      {action}
    </Box>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <Typography level="body-sm" sx={{ color: t.colors.textTertiary, py: 1 }}>
      {children}
    </Typography>
  );
}

const badgeSx = {
  bgcolor: 'transparent',
  color: t.colors.textTertiary,
  fontSize: t.typography.fontSize.small,
  minHeight: 18,
  px: 0,
};

function MemberRow({
  member,
  departments,
  isMe,
  isMasterRow,
  canEditTeams,
  roleEditable,
  removable,
  canMakeMaster,
  titleEditable,
  busy,
  editingTitle,
  onStartTitleEdit,
  onCancelTitleEdit,
  onSaveTitle,
  onChangeTeams,
  onChangeLeads,
  onChangeRole,
  onRemove,
  onMakeMaster,
}: {
  member: any;
  departments: any[];
  isMe: boolean;
  isMasterRow: boolean;
  canEditTeams: boolean;
  roleEditable: boolean;
  removable: boolean;
  canMakeMaster: boolean;
  titleEditable: boolean;
  busy: boolean;
  editingTitle: boolean;
  onStartTitleEdit: () => void;
  onCancelTitleEdit: () => void;
  onSaveTitle: (title: string) => void;
  onChangeTeams: (ids: string[]) => void;
  onChangeLeads: (ids: string[]) => void;
  onChangeRole: (role: Role) => void;
  onRemove: () => void;
  onMakeMaster: () => void;
}) {
  const name = member.name || member.email || 'Unknown';
  const role: Role = member.role || 'member';
  const teamIds: string[] = member.departmentIds || [];
  const leadIds: string[] = (member.leadDepartmentIds || []).filter((id: string) => teamIds.includes(id));
  const memberTeams = departments.filter((d) => teamIds.includes(d.id));
  const teamName = (id: string) => departments.find((d) => d.id === id)?.name || 'Team';
  const [draft, setDraft] = useState(member.jobTitle || '');
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  // Enter/Escape already finished the edit; the blur that follows must not save again.
  const titleDoneRef = useRef(false);

  useEffect(() => {
    if (editingTitle) {
      titleDoneRef.current = false;
      setDraft(member.jobTitle || '');
      requestAnimationFrame(() => titleInputRef.current?.select());
    }
  }, [editingTitle, member.jobTitle]);

  const cellLabelSx = { display: { xs: 'block', md: 'none' }, color: t.colors.textTertiary, mb: 0.25 };
  const textValue = (value: string, empty: string) => (
    <Typography level="body-xs" sx={{ color: value ? t.colors.textSecondary : t.colors.textTertiary }}>
      {value || empty}
    </Typography>
  );

  return (
    <Box
      role="row"
      aria-busy={busy || undefined}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: MEMBER_COLUMNS },
        gap: { xs: 1, md: 2 },
        alignItems: 'center',
        px: 1,
        py: 1.75,
        borderRadius: t.radii.sm,
        opacity: busy ? 0.6 : 1,
        transition: 'opacity 0.15s ease, background-color 120ms ease',
        '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.subtle } },
      }}
    >
      {/* Person */}
      <Box role="cell" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
        <PersonAvatar person={member} name={name} size={30} />
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
            <Typography level="body-sm" noWrap sx={{ color: t.colors.textPrimary, fontWeight: 500 }}>
              {name}
            </Typography>
            {isMe && <Typography level="body-xs" sx={{ color: t.colors.textTertiary }}>(you)</Typography>}
            {isMasterRow && <Chip size="sm" sx={badgeSx}>Master admin</Chip>}
          </Box>
          <Typography level="body-xs" noWrap sx={{ color: t.colors.textTertiary }}>
            {member.email}
          </Typography>
        </Box>
      </Box>

      {/* Teams */}
      <Box role="cell" sx={{ minWidth: 0 }}>
        <Typography level="body-xs" sx={cellLabelSx}>Teams</Typography>
        {canEditTeams ? (
          <Select
            multiple
            size="sm"
            placeholder="No team"
            value={teamIds}
            disabled={busy || departments.length === 0}
            onChange={(e, value) => e && onChangeTeams((value as string[]) || [])}
            slotProps={{ button: { 'aria-label': `Teams for ${name}` } }}
            sx={{ minWidth: 0, fontSize: t.typography.fontSize.mini }}
          >
            {departments.map((d) => (
              <Option key={d.id} value={d.id}>
                {d.name}
              </Option>
            ))}
          </Select>
        ) : (
          textValue(memberTeams.map((d) => d.name).join(', '), 'No team')
        )}
      </Box>

      {/* Leads */}
      <Box role="cell" sx={{ minWidth: 0 }}>
        <Typography level="body-xs" sx={cellLabelSx}>Leads</Typography>
        {canEditTeams ? (
          <Select
            multiple
            size="sm"
            placeholder={memberTeams.length ? 'Not a lead' : 'Add a team first'}
            value={leadIds}
            disabled={busy || memberTeams.length === 0}
            onChange={(e, value) => e && onChangeLeads((value as string[]) || [])}
            slotProps={{ button: { 'aria-label': `Teams ${name} leads` } }}
            sx={{ minWidth: 0, fontSize: t.typography.fontSize.mini }}
          >
            {memberTeams.map((d) => (
              <Option key={d.id} value={d.id}>
                {d.name}
              </Option>
            ))}
          </Select>
        ) : (
          textValue(leadIds.map(teamName).join(', '), 'Not a lead')
        )}
      </Box>

      {/* Role */}
      <Box role="cell" sx={{ minWidth: 0 }}>
        <Typography level="body-xs" sx={cellLabelSx}>Role</Typography>
        {roleEditable ? (
          <Select
            size="sm"
            value={role}
            disabled={busy}
            onChange={(e, value) => e && value && onChangeRole(value as Role)}
            slotProps={{ button: { 'aria-label': `Role for ${name}` } }}
            sx={{ minWidth: 0, fontSize: t.typography.fontSize.mini }}
          >
            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
              <Option key={r} value={r}>
                {ROLE_LABEL[r]}
              </Option>
            ))}
          </Select>
        ) : (
          textValue(ROLE_LABEL[role], '')
        )}
      </Box>

      {/* Title */}
      <Box role="cell" sx={{ minWidth: 0 }}>
        <Typography level="body-xs" sx={cellLabelSx}>Title</Typography>
        {editingTitle ? (
          <Input
            size="sm"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => {
              if (!titleDoneRef.current) onSaveTitle(draft);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                titleDoneRef.current = true;
                onSaveTitle(draft);
              } else if (e.key === 'Escape') {
                e.stopPropagation();
                titleDoneRef.current = true;
                onCancelTitleEdit();
              }
            }}
            slotProps={{ input: { ref: titleInputRef, maxLength: 80, 'aria-label': `Title for ${name}` } }}
            sx={{ fontSize: t.typography.fontSize.mini }}
          />
        ) : titleEditable ? (
          <Tooltip title="Edit title" size="sm" placement="top-start">
            <Box
              component="button"
              type="button"
              disabled={busy}
              onClick={onStartTitleEdit}
              aria-label={`Edit title for ${name}${member.jobTitle ? `, currently ${member.jobTitle}` : ''}`}
              sx={{
                all: 'unset',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                maxWidth: '100%',
                px: 0.75,
                py: 0.5,
                mx: -0.75,
                borderRadius: t.radii.sm,
                cursor: 'pointer',
                color: member.jobTitle ? t.colors.textSecondary : t.colors.textTertiary,
                fontSize: t.typography.fontSize.mini,
                '& .edit-hint': { opacity: 0 },
                '&:hover, &:focus-visible': { bgcolor: t.colors.hover, '& .edit-hint': { opacity: 1 } },
                '&:focus-visible': { outline: `2px solid ${t.colors.focusRing}` },
              }}
            >
              <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {member.jobTitle || 'Add title'}
              </Box>
              <Box component="span" className="edit-hint" sx={{ flexShrink: 0, color: t.colors.textTertiary }}>
                Edit
              </Box>
            </Box>
          </Tooltip>
        ) : (
          textValue(member.jobTitle || '', 'No title')
        )}
      </Box>

      {/* Actions */}
      <Box role="cell" sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' }, gap: 0.25 }}>
        {canMakeMaster && (
          <Tooltip title="Make master admin" size="sm">
            <Button
              size="sm"
              variant="plain"
              disabled={busy}
              onClick={onMakeMaster}
              aria-label={`Make ${name} the master admin`}
              sx={{ ...quietButtonSx, minHeight: 28, px: 0.75, fontSize: t.typography.fontSize.micro }}
            >
              Master
            </Button>
          </Tooltip>
        )}
        {removable && (
          <TextButton
            disabled={busy}
            onClick={onRemove}
            aria-label={`Remove ${name} from the workspace`}
            sx={{ fontSize: t.typography.fontSize.small, '@media (hover: hover)': { '&:hover': { color: t.colors.risk } } }}
          >
            Remove
          </TextButton>
        )}
      </Box>
    </Box>
  );
}

function InvitationRow({
  inv,
  canManage,
  busy,
  onCopy,
  onResend,
  onRevoke,
}: {
  inv: any;
  canManage: boolean;
  busy: boolean;
  onCopy?: () => void;
  onResend?: () => void;
  onRevoke?: () => void;
}) {
  const statusKey = inviteStatus(inv);
  const status = INVITE_STATUS[statusKey];
  const sent = inv.created_at
    ? new Date(inv.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : '';
  const details = [inv.job_title, inviteRoleLabel(inv), sent && `sent ${sent}`].filter(Boolean).join(', ');

  return (
    <Box
      aria-busy={busy || undefined}
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 1.5,
        px: 1,
        py: 1.25,
        borderRadius: t.radii.sm,
        opacity: busy ? 0.6 : 1,
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography level="body-sm" noWrap sx={{ color: t.colors.textPrimary, fontWeight: 500 }}>
          {inv.email}
        </Typography>
        <Typography level="body-xs" sx={{ color: t.colors.textTertiary }}>
          {details.charAt(0).toUpperCase() + details.slice(1)}
        </Typography>
      </Box>
      <Typography sx={{ fontSize: t.typography.fontSize.small, color: status.color }}>{status.label}</Typography>
      {canManage && statusKey === 'pending' && (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Button size="sm" variant="plain" disabled={busy} onClick={onCopy} sx={quietButtonSx} aria-label={`Copy invite link for ${inv.email}`}>
            Copy link
          </Button>
          <Button size="sm" variant="plain" disabled={busy} onClick={onResend} sx={quietButtonSx} aria-label={`Resend invitation to ${inv.email}`}>
            Resend
          </Button>
          <Button
            size="sm"
            variant="plain"
            disabled={busy}
            onClick={onRevoke}
            aria-label={`Revoke invitation for ${inv.email}`}
            sx={{ ...quietButtonSx, '&:hover': { bgcolor: t.colors.hover, color: t.colors.severity.critical.color } }}
          >
            Revoke
          </Button>
        </Box>
      )}
    </Box>
  );
}

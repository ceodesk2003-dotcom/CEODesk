'use client';
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Stack,
  Select,
  Option,
  CircularProgress,
  Tooltip,
  Avatar,
  Chip,
  Button,
} from '@mui/joy';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/EditOutlined';
import SaveIcon from '@mui/icons-material/Check';
import CancelIcon from '@mui/icons-material/Close';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ConfirmDialog, { ConfirmTarget } from '../components/ConfirmDialog';
import { linearTokens } from '../theme/linearTheme';
import {
  getTeamMembers,
  getDepartments,
  removeTeammateFromTeam,
  updateTeammateJobTitle,
  updateTeammateRole,
  setTeammateDepartments,
  subscribeToWorkspaceInvitations,
  revokeInvitation,
} from '../lib/supabaseService';

const INVITE_STATUS_STYLE: Record<string, { label: string; color: string; bg: string }> = {
  pending: {
    label: 'Pending',
    color: linearTokens.colors.status.todo.color,
    bg: linearTokens.colors.status.todo.bg,
  },
  accepted: {
    label: 'Accepted',
    color: linearTokens.colors.status.done.color,
    bg: linearTokens.colors.status.done.bg,
  },
  rejected: {
    label: 'Rejected',
    color: linearTokens.colors.severity.critical.color,
    bg: linearTokens.colors.severity.critical.bg,
  },
  revoked: {
    label: 'Revoked',
    color: linearTokens.colors.status.canceled.color,
    bg: linearTokens.colors.status.canceled.bg,
  },
};

const TeamManagement = ({
  initialMembers,
  initialDepartments,
  initialInvitations,
  onOpenCreateTeam,
  onOpenInvite,
  onDeleteTeam,
  onMembersUpdated,
}: {
  initialMembers?: any[];
  initialDepartments?: any[];
  initialInvitations?: any[];
  onOpenCreateTeam?: () => void;
  onOpenInvite?: () => void;
  onDeleteTeam?: (departmentId: string) => Promise<void> | void;
  onMembersUpdated?: (members: any[]) => void;
} = {}) => {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const [team, setTeam] = useState<any[]>(initialMembers || []);
  const [departments, setDepartments] = useState<any[]>(initialDepartments || []);
  const [invitations, setInvitations] = useState<any[]>(initialInvitations || []);
  const [loading, setLoading] = useState(!initialMembers);
  const [editId, setEditId] = useState<any>(null);
  const [editTitle, setEditTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<{ uid: string; name: string } | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (initialMembers !== undefined) setTeam(initialMembers);
  }, [initialMembers]);

  useEffect(() => {
    if (initialDepartments !== undefined) setDepartments(initialDepartments);
  }, [initialDepartments]);

  useEffect(() => {
    if (initialInvitations !== undefined) setInvitations(initialInvitations);
  }, [initialInvitations]);

  useEffect(() => {
    if (!currentWorkspace?.id) return;

    if (initialMembers === undefined || initialDepartments === undefined) {
      setLoading(true);
      Promise.all([
        getTeamMembers(currentWorkspace.id),
        getDepartments(currentWorkspace.id),
      ])
        .then(([membersList, deptsList]) => {
          setTeam(membersList || []);
          setDepartments(deptsList || []);
        })
        .catch((err) => toast.error(err, "Couldn't load members and teams."))
        .finally(() => setLoading(false));
    }

    if (initialInvitations === undefined) {
      const unsubInvites = subscribeToWorkspaceInvitations(currentWorkspace.id, (list) => {
        setInvitations(list || []);
      });
      return () => {
        if (unsubInvites) unsubInvites();
      };
    }
  }, [currentWorkspace?.id, initialMembers, initialDepartments, initialInvitations]);

  const confirmRemove = async () => {
    if (!memberToRemove) return;
    const { uid, name } = memberToRemove;
    setSaving(true);
    try {
      await removeTeammateFromTeam(currentWorkspace.id, uid);
      setTeam((prev) => prev.filter((member) => member.uid !== uid));
      setMemberToRemove(null);
      toast.success(`${name} removed from the workspace.`);
    } catch (err) {
      toast.error(err, `Couldn't remove ${name}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (uid: any, title: any) => {
    setEditId(uid);
    setEditTitle(title);
  };

  const handleSave = async (uid: any) => {
    setSaving(true);
    try {
      await updateTeammateJobTitle(currentWorkspace.id, uid, editTitle);
      setTeam((prev) => prev.map((member) => (member.uid === uid ? { ...member, jobTitle: editTitle } : member)));
      setEditId(null);
    } catch (err) {
      toast.error(err, "Couldn't save the job title.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditId(null);
    setEditTitle('');
  };

  const handleDepartmentsChange = async (uid: any, deptIds: string[]) => {
    setSaving(true);
    try {
      await setTeammateDepartments(currentWorkspace.id, uid, deptIds);
      const deptNames = deptIds
        .map((id) => departments.find((d) => d.id === id)?.name)
        .filter(Boolean);
      setTeam((prev) =>
        prev.map((m) =>
          m.uid === uid
            ? {
                ...m,
                departmentIds: deptIds,
                departmentNames: deptNames,
                departmentId: deptIds[0] || null,
                departmentName: deptNames[0] || null,
              }
            : m
        )
      );
    } catch (err) {
      toast.error(err, "Couldn't update this member's teams.");
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (uid: any, nextRole: 'ceo' | 'admin' | 'member') => {
    setSaving(true);
    try {
      await updateTeammateRole(currentWorkspace.id, uid, nextRole);
      setTeam((prev) =>
        prev.map((m) => (m.uid === uid ? { ...m, role: nextRole } : m))
      );
    } catch (err) {
      toast.error(err, "Couldn't change this member's role.");
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async (invitationId: string) => {
    try {
      await revokeInvitation(invitationId);
      toast.success('Invitation revoked. The link no longer works.');
    } catch (err) {
      toast.error(err, "Couldn't revoke the invitation.");
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <CircularProgress size="sm" />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Teams */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box>
            <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
              Teams ({departments.length})
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
              Create teams before assigning members, projects, and channels.
            </Typography>
          </Box>
          {capabilities?.canManageWorkspace && onOpenCreateTeam && (
            <Button
              size="sm"
              onClick={onOpenCreateTeam}
              sx={{
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
              }}
            >
              + New Team
            </Button>
          )}
        </Box>
        {departments.length === 0 ? (
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 1 }}>
            No teams created yet.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {departments.map((d) => (
              <Box
                key={d.id}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.5,
                  py: 0.65,
                  bgcolor: linearTokens.colors.cardSurface,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  borderRadius: linearTokens.radii.sm,
                }}
              >
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                  {d.name}
                </Typography>
                {capabilities?.canManageWorkspace && onDeleteTeam && (
                  <Tooltip title="Delete Team">
                    <IconButton
                      size="sm"
                      variant="plain"
                      onClick={() => onDeleteTeam(d.id)}
                      sx={{
                        minHeight: 20,
                        minWidth: 20,
                        p: 0,
                        color: linearTokens.colors.textTertiary,
                        '&:hover': {
                          color: linearTokens.colors.severity.critical.color,
                          bgcolor: linearTokens.colors.hover,
                        },
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {/* Active Members */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.25 }}>
              People ({team.length})
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
              Assign roles and teams for everyone in this workspace.
            </Typography>
          </Box>
          {capabilities?.canManageWorkspace && onOpenInvite && (
            <Button
              size="sm"
              onClick={onOpenInvite}
              sx={{
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
              }}
            >
              + Invite Person
            </Button>
          )}
        </Box>

        {team.length === 0 ? (
          <Typography level="body-sm" sx={{ color: linearTokens.colors.textMuted }}>
            No team members found.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {team.map((member) => (
              <Box
                key={member.uid}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: { xs: 1.25, sm: 2 },
                  px: 0.5,
                  py: 1.5,
                  bgcolor: linearTokens.colors.cardSurface,
                }}
              >
                <Avatar
                  size="sm"
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: linearTokens.typography.fontSize.micro,
                    bgcolor: linearTokens.colors.buttonInvertBg,
                    color: linearTokens.colors.textPrimary,
                  }}
                >
                  {member.name ? member.name[0].toUpperCase() : '?'}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                    {member.name} {member.uid === currentUser?.uid && '(You)'}
                  </Typography>
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                    {member.email}
                  </Typography>
                </Box>
                {editId === member.uid ? (
                  <>
                    <Select
                      size="sm"
                      value={editTitle}
                      onChange={(_, value) => setEditTitle(value || '')}
                      sx={{ minWidth: 130 }}
                    >
                      <Option value="Developer">Developer</Option>
                      <Option value="Designer">Designer</Option>
                      <Option value="Marketing">Marketing</Option>
                      <Option value="Sales">Sales</Option>
                      <Option value="HR">HR</Option>
                      <Option value="Finance">Finance</Option>
                      <Option value="Operations">Operations</Option>
                      <Option value="Executive">Executive</Option>
                      <Option value="Other">Other</Option>
                    </Select>
                    <Tooltip title="Save">
                      <IconButton size="sm" variant="plain" onClick={() => handleSave(member.uid)} disabled={saving}>
                        <SaveIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Cancel">
                      <IconButton size="sm" variant="plain" onClick={handleCancel} disabled={saving}>
                        <CancelIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </>
                ) : (
                  <>
                    {capabilities?.canManageWorkspace ? (
                      <Select
                        multiple
                        size="sm"
                        placeholder="Assign Teams"
                        value={member.departmentIds || []}
                        onChange={(_, value) => handleDepartmentsChange(member.uid, (value as string[]) || [])}
                        disabled={saving}
                        sx={{ minWidth: 160, fontSize: linearTokens.typography.fontSize.mini }}
                      >
                        {departments.map((d) => (
                          <Option key={d.id} value={d.id}>{d.name}</Option>
                        ))}
                      </Select>
                    ) : (
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {(member.departmentNames && member.departmentNames.length > 0) ? (
                          member.departmentNames.map((name: string) => (
                            <Chip key={name} size="sm" sx={{ bgcolor: linearTokens.colors.active, color: linearTokens.colors.textSecondary }}>
                              {name}
                            </Chip>
                          ))
                        ) : (
                          <Chip size="sm" sx={{ bgcolor: linearTokens.colors.active, color: linearTokens.colors.textMuted }}>
                            Unassigned
                          </Chip>
                        )}
                      </Box>
                    )}
                    {capabilities?.canManageWorkspace && (
                      <Select
                        size="sm"
                        value={member.role || 'member'}
                        onChange={(_, value) => {
                          if (value) handleRoleChange(member.uid, value as 'ceo' | 'admin' | 'member');
                        }}
                        disabled={saving}
                        sx={{ minWidth: 110, fontSize: linearTokens.typography.fontSize.mini }}
                      >
                        <Option value="member">Member</Option>
                        <Option value="admin">Admin / Lead</Option>
                        <Option value="ceo">CEO</Option>
                      </Select>
                    )}
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, minWidth: 100, textAlign: 'right' }}>
                      {member.jobTitle}
                    </Typography>
                    {capabilities?.canManageWorkspace && member.uid !== currentUser?.uid && (
                      <>
                        <Tooltip title="Edit Title">
                          <IconButton
                            size="sm"
                            variant="plain"
                            onClick={() => handleEdit(member.uid, member.jobTitle)}
                            disabled={saving}
                            sx={{ color: linearTokens.colors.textTertiary, '&:hover': { color: linearTokens.colors.textPrimary } }}
                          >
                            <EditIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Remove">
                          <IconButton
                            size="sm"
                            variant="plain"
                            onClick={() => setMemberToRemove({ uid: member.uid, name: member.name || member.email || 'this member' })}
                            disabled={saving}
                            sx={{
                              color: linearTokens.colors.textMuted,
                              '&:hover': { color: linearTokens.colors.severity.critical.color },
                            }}
                          >
                            <DeleteIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </>
                )}
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      {/* Invitations Tracker */}
      <Box>
        <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600, mb: 0.5 }}>
          Invitations ({invitations.length})
        </Typography>
        <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, mb: 2 }}>
          Track sent invitations and their live response status.
        </Typography>

        {invitations.length === 0 ? (
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted, py: 1 }}>
            No invitations sent yet.
          </Typography>
        ) : (
          <Stack spacing={0}>
            {invitations.map((inv) => {
              const statusToken = INVITE_STATUS_STYLE[inv.status] || INVITE_STATUS_STYLE.pending;
              return (
                <Box
                  key={inv.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    px: 0.5,
                    py: 1.5,
                    bgcolor: linearTokens.colors.cardSurface,
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                      {inv.email}
                    </Typography>
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                      {inv.job_title} · {inv.role === 'admin' ? 'Team Lead' : 'Member'} · Sent{' '}
                      {new Date(inv.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      size="sm"
                      sx={{
                        bgcolor: statusToken.bg,
                        color: statusToken.color,
                        fontSize: linearTokens.typography.fontSize.micro,
                        fontWeight: 600,
                        borderRadius: linearTokens.radii.r4,
                      }}
                    >
                      {statusToken.label}
                    </Chip>
                    {capabilities?.canManageWorkspace && inv.status === 'pending' && (
                      <Button
                        size="sm"
                        variant="plain"
                        onClick={() => handleRevoke(inv.id)}
                        sx={{
                          color: linearTokens.colors.textTertiary,
                          fontSize: linearTokens.typography.fontSize.micro,
                          minHeight: 24,
                          '&:hover': {
                            color: linearTokens.colors.severity.critical.color,
                            bgcolor: linearTokens.colors.hover,
                          },
                        }}
                      >
                        Revoke
                      </Button>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>

      <ConfirmDialog
        open={Boolean(memberToRemove)}
        title="Remove member?"
        confirmLabel="Remove member"
        busyLabel="Removing…"
        busy={saving}
        onConfirm={confirmRemove}
        onCancel={() => setMemberToRemove(null)}
      >
        <ConfirmTarget>{memberToRemove?.name}</ConfirmTarget> will lose access to this workspace. Their issues and
        reports stay. To bring them back, send a new invite.
      </ConfirmDialog>
    </Box>
  );
};

export default TeamManagement;

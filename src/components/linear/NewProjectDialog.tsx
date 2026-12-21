'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography, Button, Modal, ModalDialog, Input, Textarea, Select, Option } from '@mui/joy';
import { linearTokens, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import { createProject } from '../../lib/supabaseService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { PersonAvatar, PersonChip } from '../ui/People';
import TextButton from '../ui/TextButton';
import { isMenuEscape } from '../ui/menuEscape';

/**
 * The "New project" window. One copy, opened from the Projects page, the top
 * right of the app and the nav, so it works the same from every place.
 */
export default function NewProjectDialog({
  open,
  onClose,
  departments = [],
  members = [],
  initialDepartmentId = null,
  onOpenCreateTeam,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  departments?: any[];
  members?: any[];
  /** Inside a team: the project belongs to that team, and the team field is hidden. */
  initialDepartmentId?: string | null;
  onOpenCreateTeam?: () => void;
  onCreated?: (project: any) => void;
}) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const t = linearTokens;
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDeptId, setNewDeptId] = useState('');
  const [newLeadId, setNewLeadId] = useState('');
  const [newMemberIds, setNewMemberIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  // Every project belongs to one team, so a team lead follows it (ontology, part 1).
  const [triedNoTeam, setTriedNoTeam] = useState(false);
  useEffect(() => {
    if (!open) setTriedNoTeam(false);
  }, [open]);
  const myUid: string = currentUser?.uid || '';
  // The lead follows the chosen team's lead until you pick one yourself.
  const leadPicked = useRef(false);
  const autoLead = useRef('');
  // You start in People, where you can see it and take yourself off before creating.
  const meAdded = useRef(false);
  useEffect(() => {
    if (!open) {
      meAdded.current = false;
      return;
    }
    if (meAdded.current || !myUid) return;
    meAdded.current = true;
    setNewMemberIds((prev) => (prev.includes(myUid) ? prev : [myUid, ...prev]));
  }, [open, myUid]);
  useEffect(() => {
    if (!open) {
      leadPicked.current = false;
      autoLead.current = '';
      return;
    }
    if (leadPicked.current) return;
    const teamLead = newDeptId
      ? members.find((m: any) => (m.leadDepartmentIds || []).includes(newDeptId) && m.uid !== currentUser?.uid)
      : null;
    const next = teamLead?.uid || '';
    if (next === autoLead.current) return;
    const previous = autoLead.current;
    autoLead.current = next;
    setNewLeadId(next);
    setNewMemberIds((prev) => {
      const kept = previous ? prev.filter((id) => id !== previous) : prev;
      // No team lead: you lead it, so you're on it.
      const lead = next || currentUser?.uid || '';
      return lead && !kept.includes(lead) ? [...kept, lead] : kept;
    });
  }, [open, newDeptId, members, currentUser?.uid]);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => { map[m.uid] = m; });
    return map;
  }, [members]);
  // Teams this person may create projects in: every team for managers, led teams for leads.
  const creatableDepartments = useMemo(
    () => (capabilities?.isManager ? departments : departments.filter((d) => capabilities?.canRunTeam?.(d.id))),
    [departments, capabilities]
  );

  useEffect(() => {
    if (open && !newDeptId) {
      if (initialDepartmentId) {
        setNewDeptId(initialDepartmentId);
      } else if (creatableDepartments.length === 1 || (!capabilities?.isManager && creatableDepartments.length > 0)) {
        setNewDeptId(creatableDepartments[0].id);
      }
    }
  }, [open, newDeptId, creatableDepartments, initialDepartmentId, capabilities?.isManager]);

  const teamFilteredMembers = useMemo(() => {
    if (!newDeptId) return members;
    const filtered = members.filter(
      (m) => m.uid === myUid || (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(newDeptId)
    );
    return filtered.length > 1 ? filtered : members;
  }, [members, newDeptId, myUid]);
  // The lead is always on the project, so their name can't be taken off here.
  const leadUid = newLeadId || myUid;

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !currentWorkspace?.id || creating) return;
    if (!initialDepartmentId && !newDeptId) {
      setTriedNoTeam(true);
      return;
    }
    setCreating(true);
    try {
      const effectiveLeadId = newLeadId || currentUser?.uid || null;
      const finalMemberIds = Array.from(
        new Set([...(newMemberIds || []), ...(effectiveLeadId ? [effectiveLeadId] : [])])
      );
      const created = await createProject({
        workspaceId: currentWorkspace.id,
        departmentId: initialDepartmentId || newDeptId,
        name: newName.trim(),
        description: newDesc.trim(),
        leadId: effectiveLeadId,
        memberIds: finalMemberIds,
        createdBy: currentUser?.uid || null,
      });
      setNewName('');
      setNewDesc('');
      setNewDeptId('');
      setNewLeadId('');
      setNewMemberIds([]);
      onClose();
      onCreated?.(created);
    } catch (err) {
      toast.error(err, "Couldn't create the project.");
    } finally {
      setCreating(false);
    }
  };

  const labelSx = {
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    color: t.colors.textTertiary,
    lineHeight: '32px',
  };

  return (
    <Modal
      open={open}
      onClose={(event, reason) => {
        // Escape on an open menu (Team, Lead, People) closes only that menu.
        if (isMenuEscape(event, reason)) return;
        if (!creating) onClose();
      }}
    >
      <ModalDialog aria-labelledby="new-project-title" sx={{ width: 560, maxWidth: '94vw', p: { xs: 2.5, sm: 3.5 }, gap: 0, overflowY: 'auto' }}>
        <form onSubmit={handleCreateProject}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
            <Typography id="new-project-title" component="h2" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
              New project
            </Typography>
            <TextButton onClick={() => onClose()} disabled={creating} sx={{ mr: -1 }}>Close</TextButton>
          </Box>
          <Input
            autoFocus
            aria-label="Project name"
            placeholder="Project name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            variant="plain"
            sx={{
              mt: 1,
              px: 0,
              bgcolor: 'transparent',
              fontSize: t.typography.fontSize.title3,
              fontWeight: t.typography.weights.medium,
              letterSpacing: t.typography.tracking.title,
              color: t.colors.textPrimary,
              '--Input-focusedThickness': '0px',
              '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
              '& input::placeholder': { color: t.colors.textTertiary, opacity: 1 },
            }}
          />
          <Textarea
            aria-label="Goal"
            minRows={2}
            maxRows={6}
            placeholder="What is this project for?"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            variant="plain"
            sx={{
              mt: 0.5,
              px: 0,
              bgcolor: 'transparent',
              fontSize: t.typography.fontSize.regular,
              lineHeight: t.typography.lineHeight.body,
              color: t.colors.textSecondary,
              '--Textarea-focusedThickness': '0px',
              '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
              '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
            }}
          />

          <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: '88px minmax(0, 1fr)', columnGap: 2, rowGap: 0.25, alignItems: 'center' }}>
            {!initialDepartmentId && (
              <>
                <Typography component="span" sx={labelSx}>Team</Typography>
                <Select
                  variant="plain"
                  size="sm"
                  aria-label="Team"
                  placeholder="Choose a team"
                  value={newDeptId || null}
                  onChange={(_, val) => setNewDeptId((val as string) || '')}
                  slotProps={{ button: { 'aria-required': true, 'aria-invalid': triedNoTeam && !newDeptId } }}
                  sx={{ ...quietFieldSx, ml: 0, ...(triedNoTeam && !newDeptId ? { color: t.colors.risk, boxShadow: `inset 0 -1px 0 ${t.colors.risk}` } : {}) }}
                >
                  {creatableDepartments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.name}</Option>
                  ))}
                </Select>
                {triedNoTeam && !newDeptId && (
                  <Typography role="alert" sx={{ gridColumn: 2, mt: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.risk }}>
                    Choose a team.
                  </Typography>
                )}
              </>
            )}
            <Typography component="span" sx={labelSx}>Lead</Typography>
            <Select
              variant="plain"
              size="sm"
              aria-label="Lead"
              value={newLeadId}
              onChange={(_, val) => {
                const leadUid = (val as string) || '';
                leadPicked.current = true;
                setNewLeadId(leadUid);
                // The lead is on the project: "You" puts you back in People too.
                const onIt = leadUid || myUid;
                if (onIt) setNewMemberIds((prev) => (prev.includes(onIt) ? prev : [...prev, onIt]));
              }}
              sx={{ ...quietFieldSx, ml: 0 }}
            >
              <Option value="">You</Option>
              {members
                .filter((m) => m.uid !== currentUser?.uid)
                .map((m) => (
                  <Option key={m.uid} value={m.uid} label={m.name || m.email}><PersonChip person={m} name={m.name || m.email} size={18} /></Option>
                ))}
            </Select>
            <Typography component="span" sx={labelSx}>People</Typography>
            <Select
              variant="plain"
              size="sm"
              aria-label="Add a person"
              placeholder="Add a person"
              value={null}
              onChange={(_, val) => {
                const uid = val as string;
                if (uid && !newMemberIds.includes(uid)) setNewMemberIds([...newMemberIds, uid]);
              }}
              sx={{ ...quietFieldSx, ml: 0, color: t.colors.textTertiary }}
            >
              {teamFilteredMembers
                .filter((m) => !newMemberIds.includes(m.uid))
                .map((m) => (
                  <Option key={m.uid} value={m.uid} label={m.name || m.email}><PersonChip person={m} name={m.name || m.email} size={18} /></Option>
                ))}
            </Select>
          </Box>
          {newMemberIds.length > 0 && (
            <Box sx={{ mt: 1, ml: { xs: 0, sm: '104px' }, display: 'flex', flexWrap: 'wrap', columnGap: 0.5 }}>
              {newMemberIds.map((uid) => {
                const m = memberMap[uid];
                const name = uid === myUid ? 'You' : m ? m.name || m.email : 'Unknown person';
                if (uid === leadUid) {
                  return (
                    <Box
                      key={uid}
                      component="span"
                      sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 32, px: 1, fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}
                    >
                      <PersonAvatar uid={uid} name={name} size={16} tooltip={false} sx={{ mr: 0.75 }} />
                      {name}
                      <Box component="span" sx={{ ml: 0.75, color: t.colors.textTertiary }}>lead</Box>
                    </Box>
                  );
                }
                return (
                  <TextButton
                    key={uid}
                    aria-label={`Remove ${name}`}
                    onClick={() => setNewMemberIds(newMemberIds.filter((id) => id !== uid))}
                    sx={{ color: t.colors.textSecondary }}
                  >
                    <PersonAvatar uid={uid} name={name} size={16} tooltip={false} sx={{ mr: 0.75 }} />
                    {name}
                    <Box component="span" aria-hidden sx={{ ml: 0.75, color: t.colors.textTertiary }}>×</Box>
                  </TextButton>
                );
              })}
            </Box>
          )}
          {!initialDepartmentId && departments.length === 0 && onOpenCreateTeam && (
            <TextButton
              onClick={() => {
                onClose();
                onOpenCreateTeam();
              }}
              sx={{ mt: 1, ml: -1 }}
            >
              There are no teams yet. Create one first
            </TextButton>
          )}
          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
            <TextButton onClick={() => onClose()} disabled={creating}>Cancel</TextButton>
            <Button size="sm" type="submit" disabled={!newName.trim() || creating} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
              {creating ? 'Creating' : 'Create project'}
            </Button>
          </Box>
        </form>
      </ModalDialog>
    </Modal>
  );
}

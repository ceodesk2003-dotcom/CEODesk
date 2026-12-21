'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, ListDivider, Modal, ModalDialog, Option, Select, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import { PersonChip } from '../ui/People';
import { personLabels } from '../../lib/people';
import { useTaskPlacement } from './useTaskPlacement';
import { isMenuEscape } from '../ui/menuEscape';

/**
 * Change who owns a task, its team and its project, together, with the same
 * rules as the "New task" window. Nothing is saved until Save; Save is refused
 * while a required field is empty.
 */
export default function TaskPlacementDialog({
  open,
  issue,
  members,
  departments,
  projects,
  myUid,
  onClose,
  onSave,
}: {
  open: boolean;
  issue: any;
  members: any[];
  departments: any[];
  projects: any[];
  myUid?: string | null;
  onClose: () => void;
  /** Saves the three together; resolves true when saved. */
  onSave: (patch: { assignee_id: string; department_id: string; project_id: string | null }) => Promise<boolean>;
}) {
  const start = () => ({ assigneeId: issue.assignee_id || '', departmentId: issue.department_id || '', projectId: issue.project_id || '' });
  const place = useTaskPlacement({ members, departments, projects, initial: start() });
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  // Someone not on the chosen project: they join it when saved (the database adds them). Say so first.
  const [joinNote, setJoinNote] = useState(false);

  useEffect(() => {
    if (!open) return;
    place.reset(start());
    setTried(false);
    setJoinNote(false);
    // Each time it opens, from the task as it is now.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, issue.id]);

  const labels = personLabels(members);
  const nameOf = (uid: string) => {
    const n = labels.get(uid) || members.find((m) => m.uid === uid)?.email || '';
    return uid === myUid ? `${n} (you)` : n;
  };
  const isMissing = (field: string) => tried && place.missing.includes(field);
  const labelSx = (field: string) => ({
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    color: isMissing(field) ? t.colors.risk : t.colors.textTertiary,
    lineHeight: '32px',
  });
  const offProject = Boolean(place.project && place.assigneeId && !place.projectMemberIds.includes(place.assigneeId));
  const unchanged =
    place.assigneeId === (issue.assignee_id || '') && place.departmentId === (issue.department_id || '') && place.projectId === (issue.project_id || '');

  const save = async () => {
    if (saving) return;
    if (place.missing.length) {
      setTried(true);
      return;
    }
    if (unchanged) return onClose();
    if (offProject && !joinNote) {
      setJoinNote(true);
      return;
    }
    setSaving(true);
    const ok = await onSave({ assignee_id: place.assigneeId, department_id: place.departmentId, project_id: place.projectId || null });
    setSaving(false);
    if (ok) onClose();
  };

  const person = (m: any) => (
    <Option key={m.uid} value={m.uid} label={nameOf(m.uid)}>
      <PersonChip person={m} name={nameOf(m.uid)} size={18} tooltip={false} />
    </Option>
  );
  const fieldSx = { ...quietFieldSx, ml: 0, width: '100%' };

  return (
    <Modal open={open} onClose={(event, reason) => !isMenuEscape(event, reason) && !saving && onClose()}>
      <ModalDialog aria-labelledby="placement-heading" sx={{ width: 480, maxWidth: '94vw', p: { xs: 2.5, sm: 3.5 }, gap: 0 }}>
        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            void save();
          }}
        >
          <Typography id="placement-heading" component="h2" sx={{ fontSize: t.typography.fontSize.title3, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}>
            Owner, team and project
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
            {issue.issue_key} {issue.title}
          </Typography>

          <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: '80px minmax(0, 1fr)', columnGap: 2, rowGap: 0.5, alignItems: 'center' }}>
            <Typography component="span" sx={labelSx('Assign to')}>Assign to</Typography>
            <Select
              variant="plain"
              size="sm"
              aria-label="Assign to"
              placeholder="Choose someone"
              value={place.assigneeId || null}
              onChange={(_, v) => {
                place.setOwner((v as string) || '');
                setJoinNote(false);
              }}
              sx={fieldSx}
            >
              {place.ownerOptions.map(person)}
              {place.otherOwners.length > 0
                ? [
                    <ListDivider key="other-divider" role="none" />,
                    <Typography key="other-heading" component="li" role="presentation" sx={{ px: 1.5, py: 0.75, fontSize: t.typography.fontSize.mini, color: t.colors.textTertiary }}>
                      {place.otherOwnersHeading}
                    </Typography>,
                    ...place.otherOwners.map(person),
                  ]
                : null}
            </Select>

            <Typography component="span" sx={labelSx('Team')}>Team</Typography>
            <Select
              variant="plain"
              size="sm"
              aria-label="Team"
              placeholder="Choose a team"
              value={place.departmentId || null}
              onChange={(_, v) => place.chooseTeam((v as string) || '')}
              sx={fieldSx}
            >
              {place.teamOptions.map((d) => (
                <Option key={d.id} value={d.id}>
                  {d.name}
                </Option>
              ))}
            </Select>

            <Typography component="span" sx={labelSx('Project')}>Project</Typography>
            <Select
              variant="plain"
              size="sm"
              aria-label="Project"
              placeholder={place.needsProject ? 'Choose a project' : 'No project in this team'}
              disabled={!place.needsProject}
              value={place.projectId || null}
              onChange={(_, v) => {
                place.chooseProject((v as string) || '');
                setJoinNote(false);
              }}
              sx={fieldSx}
            >
              {place.projectOptions.map((p) => (
                <Option key={p.id} value={p.id}>
                  {p.name}
                </Option>
              ))}
            </Select>
          </Box>

          {joinNote && offProject && (
            <Typography role="status" sx={{ mt: 2, fontSize: t.typography.fontSize.small, color: t.colors.textSecondary }}>
              {nameOf(place.assigneeId)} isn’t on {place.project?.name}. Saving adds them to the project, so they can see its other tasks too.
            </Typography>
          )}

          <Box sx={{ mt: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            {tried && place.missing.length ? (
              <Typography role="alert" sx={{ fontSize: t.typography.fontSize.small, color: t.colors.risk }}>
                Fill in {joinWords(place.missing)}.
              </Typography>
            ) : (
              <span />
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextButton onClick={onClose} disabled={saving}>
                Cancel
              </TextButton>
              <Button type="submit" size="sm" disabled={saving} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
                {saving ? 'Saving' : joinNote && offProject ? 'Add and save' : 'Save'}
              </Button>
            </Box>
          </Box>
        </Box>
      </ModalDialog>
    </Modal>
  );
}

const joinWords = (list: string[]) => (list.length <= 1 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`);

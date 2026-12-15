'use client';

import React from 'react';
import { Box, Option, Select, Typography } from '@mui/joy';
import { linearTokens as t } from '../../../theme/linearTheme';
import { type DocumentVisibility } from './driveShared';

type DriveAccessSelectorProps = {
  visibility: DocumentVisibility;
  onChangeVisibility: (vis: DocumentVisibility) => void;
  departmentId: string;
  onChangeDepartment: (id: string) => void;
  projectId: string;
  onChangeProject: (id: string) => void;
  /** Teams and projects the current user may share documents with. */
  myDepartments: any[];
  myProjects: any[];
};

const CHOICES: { id: DocumentVisibility; label: string; hint: string }[] = [
  { id: 'company', label: 'Everyone', hint: 'Anyone in the company can open it.' },
  { id: 'team', label: 'One team', hint: 'Only the people on a team you choose.' },
  { id: 'project', label: 'One project', hint: 'Only the people on a project you choose.' },
  { id: 'private', label: 'Only you', hint: 'Nobody else sees it here.' },
];

/** "Who can see it?": four plain choices, and the team or project right under the one picked. */
export default function DriveAccessSelector({
  visibility,
  onChangeVisibility,
  departmentId,
  onChangeDepartment,
  projectId,
  onChangeProject,
  myDepartments,
  myProjects,
}: DriveAccessSelectorProps) {
  const groupId = React.useId();

  const picker = (kind: 'team' | 'project') => {
    const items = kind === 'team' ? myDepartments : myProjects;
    if (items.length === 0) {
      return (
        <Typography sx={{ mt: 0.75, fontSize: t.typography.fontSize.small, color: t.colors.warn }}>
          {kind === 'team' ? 'You’re not on a team yet.' : 'You’re not on a project yet.'}
        </Typography>
      );
    }
    return (
      <Select
        size="sm"
        value={(kind === 'team' ? departmentId : projectId) || items[0]?.id}
        onChange={(e, val) => e && (kind === 'team' ? onChangeDepartment : onChangeProject)((val as string) || '')}
        aria-label={kind === 'team' ? 'Team' : 'Project'}
        sx={{ mt: 1, maxWidth: 320 }}
      >
        {items.map((item) => (
          <Option key={item.id} value={item.id}>
            {item.name}
          </Option>
        ))}
      </Select>
    );
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Typography id={groupId} sx={{ mb: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
        Who can see it
      </Typography>
      <Box role="radiogroup" aria-labelledby={groupId} sx={{ display: 'flex', flexDirection: 'column' }}>
        {CHOICES.map((choice) => {
          const on = visibility === choice.id;
          return (
            <Box key={choice.id} sx={{ py: 0.25 }}>
              <Box
                component="button"
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChangeVisibility(choice.id)}
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 1.25,
                  width: '100%',
                  mx: -1,
                  px: 1,
                  py: 0.75,
                  border: 'none',
                  borderRadius: t.radii.sm,
                  bgcolor: 'transparent',
                  font: 'inherit',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: `background-color ${t.motion.fast} ease`,
                  '@media (hover: hover)': { '&:hover': { bgcolor: t.colors.hover } },
                  '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 0 },
                }}
              >
                {/* The radio mark: a ring, filled when chosen */}
                <Box
                  component="span"
                  aria-hidden
                  sx={{
                    position: 'relative',
                    top: 1,
                    width: 10,
                    height: 10,
                    flexShrink: 0,
                    borderRadius: '50%',
                    border: `1px solid ${on ? t.colors.textPrimary : t.colors.textQuaternary}`,
                    bgcolor: on ? t.colors.textPrimary : 'transparent',
                    boxShadow: on ? `inset 0 0 0 2px ${t.colors.elevated}` : 'none',
                  }}
                />
                <Box component="span" sx={{ minWidth: 0 }}>
                  <Box
                    component="span"
                    sx={{ display: 'block', fontSize: t.typography.fontSize.regular, color: on ? t.colors.textPrimary : t.colors.textSecondary }}
                  >
                    {choice.label}
                  </Box>
                  <Box component="span" sx={{ display: 'block', mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                    {choice.hint}
                  </Box>
                </Box>
              </Box>
              {on && (choice.id === 'team' || choice.id === 'project') && (
                <Box sx={{ pl: 2.75 }}>{picker(choice.id)}</Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

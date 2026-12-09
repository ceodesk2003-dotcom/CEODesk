'use client';

import { pressable } from '@/lib/a11y';
import { Box, Option, Select, Typography } from '@mui/joy';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import CorporateFareRoundedIcon from '@mui/icons-material/CorporateFareRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import TopicRoundedIcon from '@mui/icons-material/TopicRounded';
import { linearTokens } from '../../../theme/linearTheme';
import { VISIBILITY_CONFIG, type DocumentVisibility } from './driveShared';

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
}

/** "Who can access this document?" picker: company, one team, one project, or only me. */
export default function DriveAccessSelector({
  visibility: currentVis,
  onChangeVisibility: onChangeVis,
  departmentId: selectedDeptId,
  onChangeDepartment: onChangeDeptId,
  projectId: selectedProjId,
  onChangeProject: onChangeProjId,
  myDepartments,
  myProjects,
}: DriveAccessSelectorProps) {
    const tiers: DocumentVisibility[] = ['company', 'team', 'project', 'private'];

    return (
      <Box sx={{ mb: 2 }}>
        <Typography level="body-xs" sx={{ color: '#ffffff', mb: 0.75, fontWeight: 600 }}>
          Who can access this document?
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, mb: 1.5 }}>
          {tiers.map((tier) => {
            const cfg = VISIBILITY_CONFIG[tier];
            const isSelected = currentVis === tier;

            return (
              <Box key={tier}
                {...pressable({ pressed: isSelected })}
                onClick={() => onChangeVis(tier)}
                sx={{
                  p: 1.25,
                  borderRadius: linearTokens.radii.sm,
                  cursor: 'pointer',
                  bgcolor: isSelected ? cfg.bg : linearTokens.colors.subtle,
                  border: `1px solid ${isSelected ? cfg.color : linearTokens.colors.borderSubtle}`,
                  transition: 'all 120ms ease',
                  '&:hover': {
                    bgcolor: isSelected ? cfg.bg : 'rgba(255, 255, 255, 0.07)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.35 }}>
                  {tier === 'company' ? (
                    <CorporateFareRoundedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  ) : tier === 'team' ? (
                    <GroupsRoundedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  ) : tier === 'project' ? (
                    <TopicRoundedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  ) : (
                    <LockOutlinedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  )}
                  <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#ffffff' }}>
                    {cfg.label}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '0.67rem', color: linearTokens.colors.textSecondary, lineHeight: 1.35 }}>
                  {cfg.description}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* If Team Only selected, pick from user's teams */}
        {currentVis === 'team' && (
          <Box sx={{ mt: 1 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, mb: 0.5 }}>
              Select Team:
            </Typography>
            {myDepartments.length === 0 ? (
              <Typography level="body-xs" sx={{ color: '#f0bf00' }}>
                You are not currently assigned to any team.
              </Typography>
            ) : (
              <Select
                size="sm"
                value={selectedDeptId || myDepartments[0]?.id}
                onChange={(_, val) => onChangeDeptId(val || '')}
                sx={{
                  width: '100%',
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  borderRadius: linearTokens.radii.sm,
                }}
                slotProps={{
                  listbox: {
                    sx: {
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      color: '#ffffff',
                    },
                  },
                }}
              >
                {myDepartments.map((dept) => (
                  <Option key={dept.id} value={dept.id} sx={{ color: '#ffffff', fontSize: '0.8rem' }}>
                    {dept.name}
                  </Option>
                ))}
              </Select>
            )}
          </Box>
        )}

        {/* If Project Team selected, pick from user's projects */}
        {currentVis === 'project' && (
          <Box sx={{ mt: 1 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, mb: 0.5 }}>
              Select Project:
            </Typography>
            {myProjects.length === 0 ? (
              <Typography level="body-xs" sx={{ color: '#f0bf00' }}>
                You are not currently involved in any project.
              </Typography>
            ) : (
              <Select
                size="sm"
                value={selectedProjId || myProjects[0]?.id}
                onChange={(_, val) => onChangeProjId(val || '')}
                sx={{
                  width: '100%',
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  borderRadius: linearTokens.radii.sm,
                }}
                slotProps={{
                  listbox: {
                    sx: {
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      color: '#ffffff',
                    },
                  },
                }}
              >
                {myProjects.map((proj) => (
                  <Option key={proj.id} value={proj.id} sx={{ color: '#ffffff', fontSize: '0.8rem' }}>
                    {proj.name}
                  </Option>
                ))}
              </Select>
            )}
          </Box>
        )}
      </Box>
    );
}

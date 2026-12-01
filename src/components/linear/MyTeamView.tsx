'use client';

import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Button,
} from '@mui/joy';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import { linearTokens } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';

interface MyTeamViewProps {
  departments?: any[];
  projects?: any[];
  members?: any[];
  onOpenTeamChannel?: (dept: any) => void;
  onOpenProjectIssues?: (projectId: string) => void;
  onOpenMembers?: () => void;
}

export default function MyTeamView({
  departments = [],
  projects = [],
  members = [],
  onOpenTeamChannel,
  onOpenProjectIssues,
  onOpenMembers,
}: MyTeamViewProps) {
  const { currentUser, capabilities } = useAuth();
  const currentUid = currentUser?.uid || currentUser?.id;
  const isCeo = capabilities?.role === 'ceo';

  const me = useMemo(
    () => members.find((m) => m.uid === currentUid) || null,
    [members, currentUid]
  );

  const myDepartments = useMemo(() => {
    const ids: string[] = me?.departmentIds || (me?.departmentId ? [me.departmentId] : []);
    return ids
      .map((id) => departments.find((d) => d.id === id))
      .filter(Boolean);
  }, [me, departments]);

  const roleLabel = isCeo
    ? 'Executive / CEO'
    : capabilities?.role === 'admin'
    ? 'Team Lead / Admin'
    : 'Member';

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: linearTokens.colors.canvas }}>
      <Box sx={{ maxWidth: 860, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3.5 }}>
        {/* Identity Summary Card */}
        <Box
          sx={{
            p: 2.5,
            bgcolor: linearTokens.colors.subtle,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            borderRadius: linearTokens.radii.md,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.75,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography level="title-lg" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
              {isCeo
                ? 'Company Overview'
                : myDepartments.length > 0
                ? myDepartments.map((d) => d.name).join(' · ')
                : 'No Team Assigned'}
            </Typography>
            <Chip
              size="sm"
              sx={{
                bgcolor: linearTokens.colors.active,
                color: linearTokens.colors.textSecondary,
                fontSize: linearTokens.typography.fontSize.micro,
                fontWeight: 600,
              }}
            >
              {roleLabel}
            </Chip>
          </Box>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
            {me?.UsersTitle || currentUser?.jobTitle || 'Member'} · {currentUser?.email}
          </Typography>
          {isCeo ? (
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
              As CEO, you oversee all {departments.length} teams across the company.
            </Typography>
          ) : myDepartments.length === 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, mt: 0.5 }}>
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                {capabilities?.canManageWorkspace
                  ? 'You have not assigned yourself to a team yet.'
                  : 'Ask your Team Lead or Admin to assign you to one or more teams in Members settings.'}
              </Typography>
              {capabilities?.canManageWorkspace && onOpenMembers && (
                <Button
                  size="sm"
                  onClick={onOpenMembers}
                  sx={{
                    bgcolor: linearTokens.colors.buttonPrimaryBg,
                    color: linearTokens.colors.buttonPrimaryText,
                    fontWeight: 600,
                    '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                  }}
                >
                  Assign Teams in Members
                </Button>
              )}
            </Box>
          ) : null}
        </Box>

        {/* Per-Team Sections (supports multiple teams) */}
        {myDepartments.map((dept) => {
          const teammates = members.filter((m) =>
            (m.departmentIds || (m.departmentId ? [m.departmentId] : [])).includes(dept.id)
          );
          const teamProjects = projects.filter((p) => p.department_id === dept.id);

          return (
            <Box
              key={dept.id}
              sx={{
                py: 2,
                bgcolor: linearTokens.colors.cardSurface,
                display: 'flex',
                flexDirection: 'column',
                gap: 2.5,
              }}
            >
              {/* Team Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Box>
                  <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                    {dept.name}
                  </Typography>
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                    {teammates.length} {teammates.length === 1 ? 'member' : 'members'} · {teamProjects.length}{' '}
                    {teamProjects.length === 1 ? 'project' : 'projects'}
                  </Typography>
                </Box>
                {onOpenTeamChannel && (
                  <Button
                    size="sm"
                    variant="plain"
                    startDecorator={<ChatBubbleOutlineIcon sx={{ fontSize: 15 }} />}
                    onClick={() => onOpenTeamChannel(dept)}
                    sx={{
                      bgcolor: linearTokens.colors.buttonPrimaryBg,
                      color: linearTokens.colors.buttonPrimaryText,
                      fontWeight: 600,
                      '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
                    }}
                  >
                    Open Channel
                  </Button>
                )}
              </Box>

              {/* Teammates */}
              <Box>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, fontWeight: 600, mb: 1 }}>
                  TEAMMATES
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  {teammates.map((m) => (
                    <Box
                      key={m.uid}
                      sx={{
                        px: 0.5,
                        py: 1,
                        bgcolor: linearTokens.colors.cardSurface,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                        <Avatar
                          size="sm"
                          sx={{
                            width: 24,
                            height: 24,
                            fontSize: linearTokens.typography.fontSize.micro,
                            bgcolor: linearTokens.colors.buttonInvertBg,
                            color: linearTokens.colors.textPrimary,
                          }}
                        >
                          {(m.name || m.email || 'U').substring(0, 2).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 500 }}>
                            {m.name || m.email} {m.uid === currentUid && '(You)'}
                          </Typography>
                          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                            {m.email}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                          {m.UsersTitle || 'Member'}
                        </Typography>
                        {m.role === 'admin' && (
                          <Chip
                            size="sm"
                            sx={{
                              bgcolor: linearTokens.colors.active,
                              color: linearTokens.colors.textPrimary,
                              fontSize: linearTokens.typography.fontSize.micro,
                            }}
                          >
                            Lead
                          </Chip>
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>

              {/* Team Projects */}
              <Box>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, fontWeight: 600, mb: 1 }}>
                  TEAM PROJECTS
                </Typography>
                {teamProjects.length === 0 ? (
                  <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
                    No projects assigned to {dept.name} yet.
                  </Typography>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    {teamProjects.map((proj) => {
                      const assignedCount = (proj.memberIds || []).length;
                      const isAssignedToMe = (proj.memberIds || []).includes(currentUid);
                      return (
                        <Box
                          key={proj.id}
                          sx={{
                            px: 0.5,
                            py: 1,
                            bgcolor: linearTokens.colors.cardSurface,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                          }}
                        >
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography level="body-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
                                {proj.name}
                              </Typography>
                              {isAssignedToMe && (
                                <Chip
                                  size="sm"
                                  sx={{
                                    bgcolor: linearTokens.colors.active,
                                    color: linearTokens.colors.textPrimary,
                                    fontSize: linearTokens.typography.fontSize.micro,
                                  }}
                                >
                                  Assigned to you
                                </Chip>
                              )}
                            </Box>
                            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                              {assignedCount > 0 ? `${assignedCount} assigned` : 'Open to team'}
                              {proj.description ? ` · ${proj.description}` : ''}
                            </Typography>
                          </Box>
                          {onOpenProjectIssues && (
                            <Button
                              size="sm"
                              variant="plain"
                              startDecorator={<ViewKanbanOutlinedIcon sx={{ fontSize: 14 }} />}
                              onClick={() => onOpenProjectIssues(proj.id)}
                              sx={{
                                bgcolor: linearTokens.colors.active,
                                color: linearTokens.colors.textPrimary,
                                fontSize: linearTokens.typography.fontSize.mini,
                                '&:hover': { bgcolor: linearTokens.colors.buttonSecondaryHover },
                              }}
                            >
                              View Tasks
                            </Button>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

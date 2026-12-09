'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Button,
  Avatar,
  Input,
  Textarea,
} from '@mui/joy';
import { linearTokens } from '../../theme/linearTheme';
import TagIcon from '@mui/icons-material/Tag';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import SendIcon from '@mui/icons-material/Send';
import Chat from '../Chat';
import FileShare from '../FileShare';
import { useAuth } from '../../contexts/AuthContext';
import { pressable } from '@/lib/a11y';

export default function CompanyChannels({
  departments = [],
  projects = [],
  selectedDepartment,
  selectedProject,
  onSelectDepartment,
  onSelectProject,
  highlightSnippet = null,
  onHighlightShown,
}: {
  departments?: any[];
  projects?: any[];
  selectedDepartment?: any;
  selectedProject?: any;
  onSelectDepartment?: (dept: any) => void;
  onSelectProject?: (proj: any) => void;
  highlightSnippet?: string | null;
  onHighlightShown?: () => void;
}) {
  const { currentWorkspace, currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'files'

  const channelList = departments || [];
  const activeMode = selectedProject ? 'project' : 'department';
  const currentChannel = selectedProject || selectedDepartment || channelList[0] || null;

  return (
    <Box sx={{ flex: 1, display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Channels Mini-Sidebar */}
      <Box
        sx={{
          width: '240px',
          bgcolor: linearTokens.colors.surface,
          borderRight: `1px solid ${linearTokens.colors.borderSubtle}`,
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          overflowY: 'auto',
        }}
      >
        <Box sx={{ p: 2, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, fontWeight: 600, letterSpacing: '0.04em' }}>
            TEAM CHANNELS
          </Typography>
        </Box>

        <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {channelList.map((dept) => {
            const isSelected = activeMode === 'department' && currentChannel?.id === dept.id;
            return (
              <Box key={dept.id}
                {...pressable({ current: isSelected })}
                onClick={() => {
                  if (onSelectProject) onSelectProject(null);
                  if (onSelectDepartment) onSelectDepartment(dept);
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.2,
                  py: 0.8,
                  borderRadius: linearTokens.radii.sm,
                  cursor: 'pointer',
                  bgcolor: isSelected ? linearTokens.colors.active : 'transparent',
                  color: isSelected ? linearTokens.colors.textPrimary : linearTokens.colors.textSecondary,
                  transition: 'all 0.12s ease',
                  '&:hover': {
                    bgcolor: linearTokens.colors.hover,
                    color: linearTokens.colors.textPrimary,
                  },
                }}
              >
                <TagIcon sx={{ fontSize: 16, color: isSelected ? linearTokens.colors.accent : linearTokens.colors.textTertiary }} />
                <Typography level="body-sm" sx={{ fontWeight: isSelected ? 600 : 400, color: 'inherit' }}>
                  {dept.name.toLowerCase()}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {projects.length > 0 && (
          <>
            <Box sx={{ px: 2, py: 1.25, borderTop: `1px solid ${linearTokens.colors.borderSubtle}`, borderBottom: `1px solid ${linearTokens.colors.borderSubtle}` }}>
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, fontWeight: 600, letterSpacing: '0.04em' }}>
                PROJECT CHANNELS
              </Typography>
            </Box>
            <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {projects.map((proj) => {
                const isSelected = activeMode === 'project' && selectedProject?.id === proj.id;
                return (
                  <Box key={proj.id}
                    {...pressable({ current: isSelected })}
                    onClick={() => {
                      if (onSelectProject) onSelectProject(proj);
                      setActiveTab('chat');
                    }}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      px: 1.2,
                      py: 0.8,
                      borderRadius: linearTokens.radii.sm,
                      cursor: 'pointer',
                      bgcolor: isSelected ? linearTokens.colors.active : 'transparent',
                      color: isSelected ? linearTokens.colors.textPrimary : linearTokens.colors.textSecondary,
                      transition: 'all 0.12s ease',
                      '&:hover': {
                        bgcolor: linearTokens.colors.hover,
                        color: linearTokens.colors.textPrimary,
                      },
                    }}
                  >
                    <TagIcon sx={{ fontSize: 16, color: isSelected ? linearTokens.colors.accent : linearTokens.colors.textTertiary }} />
                    <Typography level="body-sm" sx={{ fontWeight: isSelected ? 600 : 400, color: 'inherit' }}>
                      {proj.name.toLowerCase()}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </>
        )}
      </Box>

      {/* Main Channel Communication Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: linearTokens.colors.canvas, overflow: 'hidden' }}>
        {/* Channel Header */}
        <Box
          sx={{
            height: '48px',
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
            bgcolor: linearTokens.colors.surface,
            px: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TagIcon sx={{ fontSize: 18, color: linearTokens.colors.accent }} />
            <Typography level="title-sm" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
              {currentChannel?.name}
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, ml: 1 }}>
              {currentChannel?.description || 'Department channel'}
            </Typography>
          </Box>

          {/* Toggle between Chat & Shared Files */}
          <Box
            sx={{
              display: 'flex',
              bgcolor: linearTokens.colors.canvas,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              borderRadius: '4px',
              p: '2px',
            }}
          >
            <Button
              size="sm"
              variant="plain"
              onClick={() => setActiveTab('chat')}
              sx={{
                fontSize: '11px',
                minHeight: '24px',
                px: 1.2,
                borderRadius: '3px',
                bgcolor: activeTab === 'chat' ? linearTokens.colors.subtle : 'transparent',
                color: activeTab === 'chat' ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
              }}
            >
              Messages
            </Button>
            <Button
              size="sm"
              variant="plain"
              onClick={() => setActiveTab('files')}
              sx={{
                fontSize: '11px',
                minHeight: '24px',
                px: 1.2,
                borderRadius: '3px',
                bgcolor: activeTab === 'files' ? linearTokens.colors.subtle : 'transparent',
                color: activeTab === 'files' ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
              }}
            >
              Files
            </Button>
          </Box>
        </Box>

        {/* Channel Feed */}
        <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {activeTab === 'chat' || activeMode === 'project' ? (
            <Chat
              department={activeMode === 'department' ? currentChannel : null}
              project={activeMode === 'project' ? selectedProject : null}
              workspaceId={currentWorkspace?.id}
              highlightSnippet={highlightSnippet}
              onHighlightShown={onHighlightShown}
            />
          ) : (
            <Box sx={{ flex: 1, overflow: 'auto', p: 2.5 }}>
              <FileShare department={currentChannel} workspaceId={currentWorkspace?.id} currentUser={currentUser} />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

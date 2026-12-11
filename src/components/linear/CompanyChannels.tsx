'use client';

import React, { useState } from 'react';
import { Box, Typography, Select, Option } from '@mui/joy';
import { linearTokens as t, quietFieldSx } from '../../theme/linearTheme';
import Chat from '../Chat';
import FileShare from '../FileShare';
import { useAuth } from '../../contexts/AuthContext';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';

/** A channel name in the list: grey, bright when it's the one open. */
function ChannelLink({ name, current, onClick }: { name: string; current: boolean; onClick: () => void }) {
  return (
    <Box
      component="button"
      type="button"
      aria-current={current ? 'page' : undefined}
      onClick={onClick}
      sx={{
        display: 'block',
        width: '100%',
        px: 1.5,
        py: 0.75,
        border: 'none',
        borderRadius: t.radii.sm,
        bgcolor: current ? t.colors.active : 'transparent',
        color: current ? t.colors.textPrimary : t.colors.textTertiary,
        font: 'inherit',
        fontSize: t.typography.fontSize.regular,
        letterSpacing: t.typography.tracking.regular,
        textAlign: 'left',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: `color ${t.motion.fast} ease, background-color ${t.motion.fast} ease`,
        '@media (hover: hover)': { '&:hover': { color: t.colors.textPrimary } },
        '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
      }}
    >
      {name}
    </Box>
  );
}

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
  const [activeTab, setActiveTab] = useState<'chat' | 'files'>('chat');

  const activeMode = selectedProject ? 'project' : 'department';
  const currentChannel = selectedProject || selectedDepartment || departments[0] || null;
  const showFiles = activeMode === 'department' && activeTab === 'files';

  const openDepartment = (dept: any) => {
    onSelectProject?.(null);
    onSelectDepartment?.(dept);
  };
  const openProject = (proj: any) => {
    onSelectProject?.(proj);
    setActiveTab('chat');
  };

  if (!currentChannel) {
    return (
      <Box sx={{ flex: 1, px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 3, md: 6 } }}>
        <EmptyState>Channels appear here once you’re in a team.</EmptyState>
      </Box>
    );
  }

  const groupLabelSx = {
    px: 1.5,
    mb: 0.5,
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    color: t.colors.textTertiary,
  };

  return (
    <Box sx={{ flex: 1, display: 'flex', height: '100%', overflow: 'hidden', minWidth: 0 }}>
      {/* Channel list (wide screens) */}
      <Box
        component="nav"
        aria-label="Channels"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: 220,
          flexShrink: 0,
          overflowY: 'auto',
          px: 1.5,
          pt: 6,
          pb: 4,
        }}
      >
        <Typography component="h2" sx={groupLabelSx}>Teams</Typography>
        {departments.map((dept) => (
          <ChannelLink
            key={dept.id}
            name={dept.name}
            current={activeMode === 'department' && currentChannel?.id === dept.id}
            onClick={() => openDepartment(dept)}
          />
        ))}
        {projects.length > 0 && (
          <>
            <Typography component="h2" sx={{ ...groupLabelSx, mt: 4 }}>Projects</Typography>
            {projects.map((proj) => (
              <ChannelLink
                key={proj.id}
                name={proj.name}
                current={activeMode === 'project' && selectedProject?.id === proj.id}
                onClick={() => openProject(proj)}
              />
            ))}
          </>
        )}
      </Box>

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Box
          sx={{
            px: { xs: 2.5, md: 4 },
            pt: { xs: 2, md: 6 },
            pb: 1,
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            flexShrink: 0,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            {/* Narrow screens pick the channel here */}
            <Select
              variant="plain"
              size="sm"
              aria-label="Channel"
              value={activeMode === 'project' ? `p:${selectedProject?.id}` : `d:${currentChannel?.id}`}
              onChange={(_, val) => {
                const v = String(val || '');
                if (v.startsWith('p:')) {
                  const proj = projects.find((p) => p.id === v.slice(2));
                  if (proj) openProject(proj);
                } else {
                  const dept = departments.find((d) => d.id === v.slice(2));
                  if (dept) openDepartment(dept);
                }
              }}
              sx={{ ...quietFieldSx, display: { xs: 'flex', md: 'none' }, fontSize: t.typography.fontSize.large }}
            >
              {departments.map((d) => (
                <Option key={d.id} value={`d:${d.id}`}>{d.name}</Option>
              ))}
              {projects.map((p) => (
                <Option key={p.id} value={`p:${p.id}`}>{p.name}</Option>
              ))}
            </Select>
            <Typography
              component="h1"
              sx={{
                display: { xs: 'none', md: 'block' },
                fontSize: t.typography.fontSize.title2,
                fontWeight: t.typography.weights.normal,
                letterSpacing: t.typography.tracking.title,
                color: t.colors.textPrimary,
                overflowWrap: 'anywhere',
              }}
            >
              {currentChannel?.name}
            </Typography>
            {currentChannel?.description && (
              <Typography sx={{ mt: 0.5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                {currentChannel.description}
              </Typography>
            )}
          </Box>

          {activeMode === 'department' && (
            <Box role="group" aria-label="Show" sx={{ display: 'flex', mr: -1 }}>
              {(['chat', 'files'] as const).map((tab) => {
                const on = activeTab === tab;
                return (
                  <TextButton
                    key={tab}
                    aria-pressed={on}
                    onClick={() => setActiveTab(tab)}
                    sx={{ color: on ? t.colors.textPrimary : t.colors.textTertiary, fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal }}
                  >
                    {tab === 'chat' ? 'Messages' : 'Files'}
                  </TextButton>
                );
              })}
            </Box>
          )}
        </Box>

        <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {showFiles ? (
            <Box sx={{ flex: 1, overflow: 'auto', px: { xs: 2.5, md: 4 }, py: 2 }}>
              <FileShare department={currentChannel} workspaceId={currentWorkspace?.id} currentUser={currentUser} />
            </Box>
          ) : (
            <Chat
              department={activeMode === 'department' ? currentChannel : null}
              project={activeMode === 'project' ? selectedProject : null}
              workspaceId={currentWorkspace?.id}
              highlightSnippet={highlightSnippet}
              onHighlightShown={onHighlightShown}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalDialog,
  Input,
  Box,
  Typography,
} from '@mui/joy';
import { linearTokens } from '../../theme/linearTheme';
import SearchIcon from '@mui/icons-material/Search';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import AddIcon from '@mui/icons-material/Add';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';

import { useAuth } from '../../contexts/AuthContext';
import {
  formatShortcut,
  isEditableTarget,
  isModPressed,
} from '../../lib/keyboardShortcuts';

export default function CommandPalette({
  open,
  onClose,
  onSelectView,
  onTriggerCreateIssue,
  onTriggerReportBug,
  onOpenInvite,
}: {
  open: boolean;
  onClose: (shouldOpen?: boolean) => void;
  onSelectView: (view: any) => void;
  onTriggerCreateIssue?: () => void;
  onTriggerReportBug?: () => void;
  onOpenInvite?: () => void;
}) {
  const { capabilities } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [modLabel, setModLabel] = useState<'Cmd' | 'Ctrl'>('Cmd');

  useEffect(() => {
    setModLabel(formatShortcut('K').startsWith('Ctrl') ? 'Ctrl' : 'Cmd');
  }, []);

  // Global OS-aware keyboard shortcuts (Mac Cmd + ... / Windows Ctrl + ... & Shift + Space Quick Find)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Shift + Space -> Quick Find (Command Palette)
      if (
        e.shiftKey &&
        e.code === 'Space' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isEditableTarget(e.target)
      ) {
        e.preventDefault();
        if (open) {
          onClose(false);
        } else {
          onClose(true);
        }
        return;
      }

      if (e.key === 'Escape' && open) {
        e.preventDefault();
        onClose(false);
        return;
      }

      if (isModPressed(e)) {
        const key = e.key.toLowerCase();

        // Cmd/Ctrl + K -> Create New Task / Issue
        if (key === 'k' && capabilities?.canCreateIssue && onTriggerCreateIssue) {
          e.preventDefault();
          onClose(false);
          onTriggerCreateIssue();
          return;
        }

        // Cmd/Ctrl + E -> Report Error
        if (key === 'e' && capabilities?.canCreateIssue && onTriggerReportBug) {
          e.preventDefault();
          onClose(false);
          onTriggerReportBug();
          return;
        }

        // Cmd/Ctrl + J -> EOD Reports
        if (key === 'j') {
          e.preventDefault();
          onClose(false);
          onSelectView('eod');
          return;
        }

        // Cmd/Ctrl + I -> Issues
        if (key === 'i') {
          e.preventDefault();
          onClose(false);
          onSelectView('issues');
          return;
        }

        // Cmd/Ctrl + P -> Projects (CEO)
        if (key === 'p' && (capabilities?.isManager || capabilities?.isLead)) {
          e.preventDefault();
          onClose(false);
          onSelectView('projects');
          return;
        }

        // Cmd/Ctrl + D -> Documents
        if (key === 'd') {
          e.preventDefault();
          onClose(false);
          onSelectView('documents');
          return;
        }

        // Cmd/Ctrl + U -> Notifications
        if (key === 'u') {
          e.preventDefault();
          onClose(false);
          onSelectView('notifications');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, onSelectView, onTriggerCreateIssue, onTriggerReportBug, capabilities]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search, open]);

  const COMMANDS = [
    {
      id: 'create_issue',
      label: 'Create New Task / Issue',
      shortcut: `${modLabel} + K`,
      icon: <AddIcon sx={{ fontSize: 18 }} />,
      category: 'Actions',
      action: () => {
        onClose(false);
        if (onTriggerCreateIssue) onTriggerCreateIssue();
      },
    },
    {
      id: 'report_bug',
      label: 'Report Error / Assign Owner',
      shortcut: `${modLabel} + E`,
      icon: <BugReportOutlinedIcon sx={{ fontSize: 18, color: linearTokens.colors.severity.critical.color }} />,
      category: 'Actions',
      action: () => {
        onClose(false);
        if (onTriggerReportBug) onTriggerReportBug();
      },
    },
    {
      id: 'notifications',
      label: 'Open Notifications',
      shortcut: `${modLabel} + U`,
      icon: <NotificationsNoneOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('notifications');
        onClose(false);
      },
    },
    {
      id: 'eod',
      label: 'Submit / View EOD Reports',
      shortcut: `${modLabel} + J`,
      icon: <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('eod');
        onClose(false);
      },
    },
    {
      id: 'issues',
      label: 'Jump to Issues & Tasks',
      shortcut: `${modLabel} + I`,
      icon: <ViewKanbanOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('issues');
        onClose(false);
      },
    },
    {
      id: 'projects',
      label: 'Jump to Projects & Rollup',
      shortcut: `${modLabel} + P`,
      icon: <FolderOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('projects');
        onClose(false);
      },
    },
    {
      id: 'documents',
      label: 'Open Documents',
      shortcut: `${modLabel} + D`,
      icon: <DescriptionOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('documents');
        onClose(false);
      },
    },
    {
      id: 'team',
      label: 'Manage Teams & People',
      shortcut: '',
      icon: <GroupOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('team');
        onClose(false);
      },
    },
    {
      id: 'invite',
      label: 'Invite People to Workspace',
      shortcut: '',
      icon: <PersonAddOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Actions',
      action: () => {
        onClose(false);
        if (onOpenInvite) onOpenInvite();
      },
    },
    {
      id: 'bugs',
      label: 'Jump to Bugs & Errors Tracker',
      shortcut: '',
      icon: <BugReportOutlinedIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('bugs');
        onClose(false);
      },
    },
    {
      id: 'channels',
      label: 'Open Company Channels (Chat)',
      shortcut: '',
      icon: <ChatBubbleOutlineIcon sx={{ fontSize: 18 }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('channels');
        onClose(false);
      },
    },
    {
      id: 'godseye',
      label: 'Ask GodsEye Executive AI',
      shortcut: '',
      icon: <VisibilityOutlinedIcon sx={{ fontSize: 18, transform: 'rotate(90deg)' }} />,
      category: 'Navigation',
      action: () => {
        onSelectView('godseye');
        onClose(false);
      },
    },
  ];

  const filtered = COMMANDS.filter((cmd) => {
    if (cmd.id === 'create_issue' || cmd.id === 'report_bug') {
      if (!capabilities?.canCreateIssue) return false;
    }
    if (cmd.id === 'bugs' || cmd.id === 'channels') return false;
    if (cmd.id === 'projects' && !(capabilities?.isManager || capabilities?.isLead)) return false;
    if (cmd.id === 'godseye') return false;
    if ((cmd.id === 'team' || cmd.id === 'invite') && !capabilities?.canManageWorkspace) return false;
    return cmd.label.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <Modal open={open} onClose={() => onClose()}>
      <ModalDialog
        sx={{
          width: '560px',
          maxWidth: '90vw',
          maxHeight: '80vh',
          p: 0,
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          boxShadow: linearTokens.shadows.commandMenu,
          borderRadius: linearTokens.radii.lg,
          overflow: 'hidden',
          animation: 'cmdPopIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
          '@keyframes cmdPopIn': {
            from: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.97)' },
            to: { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          },
        }}
      >
        {/* Search Input Bar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: 2,
            py: 1.5,
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
            gap: 1.5,
          }}
        >
          <SearchIcon sx={{ color: linearTokens.colors.textTertiary, fontSize: 20 }} />
          <Input
            autoFocus
            variant="plain"
            placeholder="Quick find functions, pages, or actions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (filtered.length === 0) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % filtered.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                const chosen = filtered[selectedIndex] || filtered[0];
                if (chosen) chosen.action();
              }
            }}
            sx={{
              flex: 1,
              bgcolor: 'transparent',
              color: linearTokens.colors.textPrimary,
              fontSize: '14px',
              border: 'none',
              '& input': { outline: 'none', p: 0 },
            }}
          />
          <span className="linear-kbd">ESC</span>
        </Box>

        {/* Results List */}
        <Box sx={{ maxHeight: '360px', overflowY: 'auto', p: 1.5 }}>
          {filtered.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography level="body-sm" sx={{ color: linearTokens.colors.textTertiary }}>
                No commands matching &quot;{search}&quot;
              </Typography>
            </Box>
          ) : (
            filtered.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <Box
                  key={cmd.id}
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 1.5,
                    py: 1,
                    borderRadius: linearTokens.radii.sm,
                    cursor: 'pointer',
                    color: linearTokens.colors.textPrimary,
                    bgcolor: isSelected ? linearTokens.colors.active : 'transparent',
                    transition: 'background-color 0.12s ease',
                    '&:hover': {
                      bgcolor: linearTokens.colors.active,
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ color: linearTokens.colors.accent }}>{cmd.icon}</Box>
                    <Typography level="body-sm" sx={{ color: 'inherit', fontWeight: 500 }}>
                      {cmd.label}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {cmd.shortcut && (
                      <Typography
                        level="body-xs"
                        sx={{
                          px: 0.75,
                          py: 0.15,
                          borderRadius: linearTokens.radii.r4,
                          bgcolor: linearTokens.colors.kbdBg,
                          color: linearTokens.colors.textSecondary,
                          fontFamily: linearTokens.typography.monoFont,
                          fontSize: '10px',
                        }}
                      >
                        {cmd.shortcut}
                      </Typography>
                    )}
                    <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, fontSize: '11px' }}>
                      {cmd.category}
                    </Typography>
                  </Box>
                </Box>
              );
            })
          )}
        </Box>
      </ModalDialog>
    </Modal>
  );
}

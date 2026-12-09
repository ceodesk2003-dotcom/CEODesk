'use client';

import React from 'react';
import { Box, Typography, Tooltip } from '@mui/joy';
import { linearTokens } from '../../../theme/linearTheme';
import { pressable } from '@/lib/a11y';

/** One row in the workspace sidebar: icon, label, optional badge and shortcut hint. */
export default function SidebarItem({
  icon,
  label,
  active,
  disabled = false,
  tooltip,
  shortcut,
  badgeCount = 0,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  disabled?: boolean;
  tooltip?: string;
  shortcut?: string;
  badgeCount?: number;
  onClick: () => void;
}) {
  const item = (
    <Box {...pressable({ current: active })} tabIndex={disabled ? -1 : 0}
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 1,
        py: 0.65,
        borderRadius: linearTokens.radii.sm,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        color: active ? linearTokens.colors.textPrimary : linearTokens.colors.textTertiary,
        bgcolor: active ? linearTokens.colors.active : 'transparent',
        fontSize: linearTokens.typography.fontSize.small,
        fontWeight: active ? linearTokens.typography.weights.semibold : linearTokens.typography.weights.normal,
        transition: 'all 0.12s ease',
        '&:hover': disabled
          ? {}
          : {
              bgcolor: active ? linearTokens.colors.active : linearTokens.colors.hover,
              color: linearTokens.colors.textPrimary,
            },
      }}
    >
      <Box sx={{ color: 'inherit', display: 'flex', alignItems: 'center' }}>{icon}</Box>
      <Typography
        level="body-sm"
        sx={{
          color: 'inherit',
          fontSize: linearTokens.typography.fontSize.small,
          flex: 1,
          fontWeight: 'inherit',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Typography>
      {badgeCount > 0 && (
        <Box
          sx={{
            px: 0.65,
            py: 0.1,
            minWidth: 16,
            borderRadius: '999px',
            bgcolor: linearTokens.colors.severity.critical.bg,
            color: linearTokens.colors.severity.critical.color,
            fontSize: '10px',
            fontWeight: 600,
            textAlign: 'center',
            flexShrink: 0,
          }}
        >
          {badgeCount > 99 ? '99+' : badgeCount}
        </Box>
      )}
      {shortcut && (
        <Typography
          level="body-xs"
          sx={{
            display: { xs: 'none', lg: 'block' },
            color: linearTokens.colors.textMuted,
            fontFamily: linearTokens.typography.monoFont,
            fontSize: '10px',
            flexShrink: 0,
          }}
        >
          {shortcut}
        </Typography>
      )}
    </Box>
  );

  if (tooltip) {
    return (
      <Tooltip title={tooltip} placement="right">
        {item}
      </Tooltip>
    );
  }
  return item;
}

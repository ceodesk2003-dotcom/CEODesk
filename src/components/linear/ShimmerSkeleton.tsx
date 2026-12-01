'use client';

import React from 'react';
import { Box } from '@mui/joy';
import { linearTokens } from '../../theme/linearTheme';

const shimmerSx = {
  background: `linear-gradient(90deg, ${linearTokens.colors.subtle} 25%, ${linearTokens.colors.hover} 50%, ${linearTokens.colors.subtle} 75%)`,
  backgroundSize: '200% 100%',
  animation: 'ceodeskShimmer 1.4s ease-in-out infinite',
  '@keyframes ceodeskShimmer': {
    '0%': { backgroundPosition: '200% 0' },
    '100%': { backgroundPosition: '-200% 0' },
  },
};

export function ShimmerBox({
  width = '100%',
  height = 14,
  borderRadius = linearTokens.radii.sm,
  sx = {},
}: {
  width?: string | number | Record<string, any>;
  height?: string | number;
  borderRadius?: string | number;
  sx?: Record<string, any>;
}) {
  return (
    <Box
      sx={{
        width,
        height,
        borderRadius,
        flexShrink: 0,
        ...shimmerSx,
        ...sx,
      }}
    />
  );
}

export function MessageThreadSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, width: '100%' }}>
      {Array.from({ length: count }).map((_, idx) => (
        <Box
          key={idx}
          sx={{
            p: 1.25,
            bgcolor: linearTokens.colors.canvas,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            borderRadius: linearTokens.radii.sm,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <ShimmerBox width={20} height={20} borderRadius="50%" />
              <ShimmerBox width={110} height={12} />
              <ShimmerBox width={70} height={10} />
            </Box>
            <ShimmerBox width={36} height={10} />
          </Box>
          <ShimmerBox width={idx % 2 === 0 ? '88%' : '72%'} height={12} />
          <ShimmerBox width={idx % 2 === 0 ? '54%' : '64%'} height={12} />
        </Box>
      ))}
    </Box>
  );
}

export function ListRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Box sx={{ p: 3, width: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <ShimmerBox width={180} height={20} />
        <ShimmerBox width={110} height={30} borderRadius={linearTokens.radii.sm} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        {Array.from({ length: rows }).map((_, idx) => (
          <Box
            key={idx}
            sx={{
              px: 1,
              py: 1.5,
              bgcolor: linearTokens.colors.cardSurface,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flex: 1 }}>
              <ShimmerBox width={26} height={26} borderRadius="50%" />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6, flex: 1 }}>
                <ShimmerBox width="40%" height={12} />
                <ShimmerBox width="26%" height={10} />
              </Box>
            </Box>
            <ShimmerBox width={78} height={22} borderRadius={linearTokens.radii.r4} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function WorkspaceSelectionSkeleton() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: linearTokens.colors.canvas,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <ShimmerBox width={180} height={24} sx={{ mx: 'auto', mb: 1 }} />
        {Array.from({ length: 3 }).map((_, idx) => (
          <Box
            key={idx}
            sx={{
              p: 2,
              bgcolor: linearTokens.colors.surface,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              borderRadius: linearTokens.radii.md,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <ShimmerBox width={36} height={36} borderRadius={linearTokens.radii.sm} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
                <ShimmerBox width={140} height={14} />
                <ShimmerBox width={90} height={10} />
              </Box>
            </Box>
            <ShimmerBox width={24} height={24} borderRadius="50%" />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

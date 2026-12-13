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
            py: 1.25,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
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
  // Same frame as the workspace list (AuthLayout), so nothing jumps when it loads.
  const narrow = '@media (max-width: 960px)';
  const phone = '@media (max-width: 520px)';
  return (
    <Box aria-busy="true" aria-label="Loading your workspaces" sx={{ minHeight: '100dvh', bgcolor: linearTokens.colors.canvas }}>
      <Box
        sx={{
          position: 'fixed', top: 124, left: 80,
          [narrow]: { position: 'static', px: 4, pt: 4, minHeight: 44, display: 'flex', alignItems: 'center' },
          [phone]: { px: 3, pt: 2.5 },
        }}
      >
        <ShimmerBox width={72} height={14} />
      </Box>
      <Box
        sx={{
          ml: '34vw', pt: '128px', pr: 10,
          [narrow]: { ml: 0, pt: 9, px: 4 },
          [phone]: { pt: 7, px: 3 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <ShimmerBox width={320} height={34} />
          <Box sx={{ height: 16 }} />
          {[0, 1].map((i) => (
            <Box key={i} sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              <ShimmerBox width="45%" height={15} />
              <ShimmerBox width="30%" height={11} />
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

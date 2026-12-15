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
  // A still placeholder is enough for people who asked for less motion.
  '@media (prefers-reduced-motion: reduce)': { animation: 'none', background: linearTokens.colors.subtle },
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

// ---------------------------------------------------------------------------
// Page skeletons. Each one has the shape of the screen it stands in for, so
// nothing moves when the real content arrives.

const t = linearTokens;
/** Widths that vary a little, so a list doesn't read as a grid of bars. */
const W = ['46%', '62%', '38%', '55%', '42%', '58%', '34%', '50%'];

/** Tasks: a group label, then rows of key, title + owner line, and status. */
export function TaskRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Box aria-busy="true" aria-label="Loading tasks">
      <ShimmerBox width={96} height={12} sx={{ mb: 2 }} />
      {Array.from({ length: rows }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', sm: '64px minmax(0, 1fr) auto' },
            alignItems: 'center',
            columnGap: 2,
            py: 1.75,
            minHeight: 68,
          }}
        >
          <ShimmerBox width={40} height={11} sx={{ display: { xs: 'none', sm: 'block' } }} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <ShimmerBox width={W[i % W.length]} height={14} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <ShimmerBox width={16} height={16} borderRadius="50%" />
              <ShimmerBox width={i % 2 ? 90 : 120} height={10} />
            </Box>
          </Box>
          <ShimmerBox width={64} height={11} />
        </Box>
      ))}
    </Box>
  );
}

/** A list of rows like Notifications: a face, a line, a grey line, the time. */
export function RowListSkeleton({ rows = 6, avatar = true }: { rows?: number; avatar?: boolean }) {
  return (
    <Box aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, py: 2 }}>
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {avatar && <ShimmerBox width={20} height={20} borderRadius="50%" />}
              <ShimmerBox width={W[i % W.length]} height={14} />
            </Box>
            <ShimmerBox width={i % 3 === 0 ? '70%' : '48%'} height={11} />
          </Box>
          <ShimmerBox width={48} height={11} />
        </Box>
      ))}
    </Box>
  );
}

/** Reports: a day, then a few updates, each a name and two lines of text. */
export function ReportsSkeleton({ entries = 3 }: { entries?: number }) {
  return (
    <Box aria-busy="true" aria-label="Loading reports">
      <ShimmerBox width={88} height={13} sx={{ mb: 3 }} />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {Array.from({ length: entries }).map((_, i) => (
          <Box key={i}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5 }}>
              <ShimmerBox width={24} height={24} borderRadius="50%" />
              <ShimmerBox width={i % 2 ? 110 : 140} height={13} />
              <ShimmerBox width={56} height={11} />
            </Box>
            <Box sx={{ pl: { sm: 4 }, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <ShimmerBox width="92%" height={12} />
              <ShimmerBox width={W[i % W.length]} height={12} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/** Home: the briefing's lines, at the size the briefing is set in. */
export function BriefingSkeleton() {
  return (
    <Box aria-busy="true" aria-label="Writing your briefing" sx={{ mt: 3, maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <ShimmerBox width="100%" height={18} />
      <ShimmerBox width="88%" height={18} />
      <ShimmerBox width="52%" height={18} />
    </Box>
  );
}

/** A few short entries in a nav list (e.g. teams) while they load. */
export function NavItemsSkeleton({ count = 2 }: { count?: number }) {
  return (
    <Box aria-busy="true" aria-label="Loading" sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, py: 1 }}>
      {Array.from({ length: count }).map((_, i) => (
        <ShimmerBox key={i} width={i % 2 ? 72 : 96} height={11} />
      ))}
    </Box>
  );
}

/** The whole app while your account loads: the nav column and a page. */
export function AppShellSkeleton() {
  return (
    <Box aria-busy="true" aria-label="Loading CEODesk" sx={{ height: '100dvh', display: 'flex', bgcolor: t.colors.canvas }}>
      <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', gap: 3.5, width: { md: 208, lg: 240 }, pl: { md: 4, lg: 5 }, pt: 6 }}>
        {[3, 4, 1].map((n, g) => (
          <Box key={g} sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
            {Array.from({ length: n }).map((_, i) => (
              <ShimmerBox key={i} width={[64, 92, 52, 76][(g + i) % 4]} height={12} />
            ))}
          </Box>
        ))}
      </Box>
      <Box sx={{ flex: 1, px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 } }}>
        <ShimmerBox width={200} height={30} sx={{ mb: 6 }} />
        <Box sx={{ maxWidth: 760 }}>
          <RowListSkeleton rows={5} avatar={false} />
        </Box>
      </Box>
    </Box>
  );
}

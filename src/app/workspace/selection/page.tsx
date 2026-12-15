'use client';

import { Suspense } from 'react';
import PrivateRoute from '@/components/PrivateRoute';
import WorkspaceSelection from '@/views/Workspace/WorkspaceSelection';
import { WorkspaceSelectionSkeleton } from '@/components/linear/ShimmerSkeleton';

export default function WorkspaceSelectionPage() {
  return (
    <PrivateRoute>
      {/* The page reads ?choose from the address, so it waits for it here. */}
      <Suspense fallback={<WorkspaceSelectionSkeleton />}>
        <WorkspaceSelection />
      </Suspense>
    </PrivateRoute>
  );
}

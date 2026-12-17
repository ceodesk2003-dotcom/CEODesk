'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PrivateRoute from '@/components/PrivateRoute';
import Dashboard from '@/components/Dashboard';
import { useAuth, WORKSPACE_GONE } from '@/contexts/AuthContext';

function WorkspaceDashboardView() {
  const params = useParams();
  const workspaceId = params?.workspaceId as string;
  const { currentWorkspace, setActiveWorkspace, currentUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (workspaceId && (!currentWorkspace || currentWorkspace.id !== workspaceId)) {
      setActiveWorkspace(workspaceId).catch((err: any) => {
        // A deleted workspace, or one you're not in: go to your workspaces
        // (with one left, that page opens it). Replace, so Back doesn't return here.
        if (err?.code === WORKSPACE_GONE) {
          router.replace('/workspace/selection');
          return;
        }
        console.error('Failed to set active workspace from URL param:', err?.message || err);
      });
    }
  }, [workspaceId, currentWorkspace, setActiveWorkspace, currentUser, router]);

  return <Dashboard />;
}

export default function WorkspacePage() {
  return (
    <PrivateRoute>
      <WorkspaceDashboardView />
    </PrivateRoute>
  );
}

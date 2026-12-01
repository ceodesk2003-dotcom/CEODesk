'use client';

import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import PrivateRoute from '@/components/PrivateRoute';
import Dashboard from '@/components/Dashboard';
import { useAuth } from '@/contexts/AuthContext';

function WorkspaceDashboardView() {
  const params = useParams();
  const workspaceId = params?.workspaceId as string;
  const { currentWorkspace, setActiveWorkspace, currentUser } = useAuth();

  useEffect(() => {
    if (workspaceId && (!currentWorkspace || currentWorkspace.id !== workspaceId)) {
      setActiveWorkspace(workspaceId).catch((err: any) => {
        console.error('Failed to set active workspace from URL param:', err);
      });
    }
  }, [workspaceId, currentWorkspace, setActiveWorkspace, currentUser]);

  return <Dashboard />;
}

export default function WorkspacePage() {
  return (
    <PrivateRoute>
      <WorkspaceDashboardView />
    </PrivateRoute>
  );
}

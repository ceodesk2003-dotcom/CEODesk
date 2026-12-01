'use client';

import PrivateRoute from '@/components/PrivateRoute';
import WorkspaceSelection from '@/views/Workspace/WorkspaceSelection';

export default function WorkspaceSelectionPage() {
  return (
    <PrivateRoute>
      <WorkspaceSelection />
    </PrivateRoute>
  );
}

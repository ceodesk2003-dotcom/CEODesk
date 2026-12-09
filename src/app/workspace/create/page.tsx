'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from '@/utils/navigation';
import WorkspaceCreation from '@/views/Workspace/WorkspaceCreation';
import { Box } from '@mui/joy';
import { linearTokens } from '@/theme/linearTheme';

export default function WorkspaceCreationPage() {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate('/auth/signup', { replace: true });
    }
  }, [loading, currentUser, navigate]);

  if (loading || !currentUser) {
    return <Box sx={{ height: '100vh', width: '100vw', bgcolor: linearTokens.colors.canvas }} />;
  }

  return <WorkspaceCreation />;
}

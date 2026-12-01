'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from '@/utils/navigation';
import WorkspaceCreation from '@/views/Workspace/WorkspaceCreation';
import { Box } from '@mui/joy';
import { linearTokens } from '@/theme/linearTheme';

export default function WorkspaceCreationPage() {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();
  const [hasPendingSignup, setHasPendingSignup] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pending = window.sessionStorage.getItem('pendingSignup');
      setHasPendingSignup(!!pending);
    }
  }, []);

  useEffect(() => {
    if (!loading && hasPendingSignup === false && !currentUser) {
      navigate('/auth/signup', { replace: true });
    }
  }, [loading, hasPendingSignup, currentUser, navigate]);

  if (loading || hasPendingSignup === null) {
    return (
      <Box sx={{ height: '100vh', width: '100vw', bgcolor: linearTokens.colors.canvas }} />
    );
  }

  if (!currentUser && !hasPendingSignup) {
    return null;
  }

  return <WorkspaceCreation />;
}

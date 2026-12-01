'use client';

import React, { useEffect } from 'react';
import { useNavigate, useLocation } from '../utils/navigation';
import { useAuth } from '../contexts/AuthContext';
import { Box } from '@mui/joy';
import { linearTokens } from '../theme/linearTheme';

const RedirectIfAuthenticated = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Do not hijack /auth/signup?token=... so SignUp can process workspace invite auto-join
    const hasInviteToken = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('token');
    if (!loading && currentUser && !(location.pathname === '/auth/signup' && hasInviteToken)) {
      navigate('/workspace/selection', { replace: true });
    }
  }, [currentUser, loading, navigate, location.pathname]);

  if (loading) {
    return (
      <Box
        sx={{
          height: '100vh',
          width: '100vw',
          bgcolor: linearTokens.colors.canvas,
        }}
      />
    );
  }

  return children;
};

export default RedirectIfAuthenticated;

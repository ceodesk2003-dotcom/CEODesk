'use client';

import React from 'react';
import { Box } from '@mui/joy';
import { Navigate, useLocation } from '../utils/navigation';
import { useAuth } from '../contexts/AuthContext';
import { linearTokens } from '../theme/linearTheme';

const PrivateRoute = ({ children, requiredPermission = null }) => {
  const { currentUser, loading, currentWorkspace, workspaces, hasPermission } = useAuth();
  const location = useLocation();

  // Wait for initial auth hydration without redirecting or flashing a spinner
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

  // Not logged in -> always redirect to sign in
  if (!currentUser) {
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  // Logged in on /dashboard without an active workspace -> route to workspace selection or creation
  if (location.pathname === '/dashboard' && !currentWorkspace) {
    const wsIds = Object.keys(workspaces || {});
    if (wsIds.length === 0) {
      return <Navigate to="/workspace/create" replace />;
    }
    if (wsIds.length > 1) {
      return <Navigate to="/workspace/selection" replace />;
    }
  }

  // If a specific permission is required, check if user has it
  if (requiredPermission && !hasPermission(requiredPermission)) {
    // Redirect to unauthorized page or dashboard
    return <Navigate to="/unauthorized" replace />;
  }

  // If user is authenticated and has required permissions, render the children
  return children;
};

export default PrivateRoute;

'use client';

import { useEffect } from 'react';
import Landing from '@/views/Landing/Landing';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from '@/utils/navigation';
import { linearTokens } from '@/theme/linearTheme';

/**
 * The site's front door. Signed-in people go straight to their Home
 * (/dashboard picks, or asks for, a workspace); everyone else sees the
 * public page.
 */
export default function Home() {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && currentUser) navigate('/dashboard', { replace: true });
  }, [loading, currentUser, navigate]);

  // Don't flash the public page while we find out who this is, or while leaving it.
  if (loading || currentUser) {
    return <div style={{ minHeight: '100dvh', backgroundColor: linearTokens.colors.canvas }} />;
  }
  return <Landing />;
}

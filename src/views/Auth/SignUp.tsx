'use client';

import React, { useState, useEffect, memo } from 'react';
import {
  Box,
  Typography,
  Button,
  Link,
  Alert,
} from '@mui/joy';
import { useNavigate, useLocation } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import {
  getUserWorkspaces,
  signInWithGoogle,
  acceptWorkspaceInvitation,
  respondToInvitation,
} from '../../lib/supabaseService';
import { clearSessionCache } from '../../lib/sessionCache';
import { linearTokens } from '../../theme/linearTheme';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RedirectIfAuthenticated from '../../components/RedirectIfAuthenticated';

const SignUp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setWorkspaces, currentUser } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const tokenParam = searchParams.get('token');

  const [inviteInfo, setInviteInfo] = useState({
    email: '',
    workspaceId: '',
    position: '',
    role: 'member',
    departmentIds: [] as string[],
  });
  const [inviteDeclined, setInviteDeclined] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Parse invite token if present and persist to sessionStorage for post-OAuth join
  useEffect(() => {
    if (tokenParam) {
      try {
        const decoded = atob(tokenParam);
        const [email, workspaceId, position, , inviteRole, deptIdsStr] = decoded.split(':');
        const parsedDeptIds = (deptIdsStr || '').split(',').filter(Boolean);
        const parsedRole = inviteRole === 'ceo' ? 'ceo' : inviteRole === 'admin' ? 'admin' : 'member';
        setInviteInfo({
          email: email || '',
          workspaceId: workspaceId || '',
          position: position || '',
          role: parsedRole,
          departmentIds: parsedDeptIds,
        });
        if (typeof window !== 'undefined') {
          window.sessionStorage.setItem('invitedToken', tokenParam);
          window.sessionStorage.setItem('invitedRole', parsedRole);
          window.sessionStorage.setItem('invitedDepartmentIds', JSON.stringify(parsedDeptIds));
          if (position) {
            window.sessionStorage.setItem('invitedPosition', position);
          }
          if (workspaceId) {
            window.sessionStorage.setItem('invitedWorkspaceId', workspaceId);
          }
        }
      } catch {
        setInviteInfo({ email: '', workspaceId: '', position: '', role: 'member', departmentIds: [] });
      }
    }
  }, [tokenParam]);

  // Auto-join for already authenticated users with invite link
  useEffect(() => {
    if (inviteInfo.workspaceId && currentUser && !inviteDeclined) {
      (async () => {
        try {
          const finalJobTitle = inviteInfo.position || 'Employee';
          await acceptWorkspaceInvitation({
            token: tokenParam,
            userId: currentUser.uid,
            workspaceId: inviteInfo.workspaceId,
            jobTitle: finalJobTitle,
            role: inviteInfo.role || 'member',
            departmentIds: inviteInfo.departmentIds || [],
          });
          clearSessionCache();
          const joinedWorkspaces = await getUserWorkspaces(currentUser.uid);
          await setWorkspaces(joinedWorkspaces);
          navigate(`/workspace/${inviteInfo.workspaceId}`);
        } catch (err) {
          console.error('Auto-join error:', err);
        }
      })();
    }
  }, [inviteInfo.workspaceId, inviteInfo.role, inviteInfo.position, inviteInfo.departmentIds, currentUser, setWorkspaces, navigate, tokenParam, inviteDeclined]);

  const handleGoogleSignUp = async () => {
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
    } catch (err: any) {
      console.error('Google sign-up error:', err);
      setError(err?.message || 'Google sign-up failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <RedirectIfAuthenticated>
      <Box
        sx={{
          minHeight: '100vh',
          width: '100vw',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#08090a',
          position: 'relative',
          overflow: 'hidden',
          p: { xs: 2.5, md: 4 },
          fontFamily: linearTokens.typography.fontFamily,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 360, mx: 'auto', position: 'relative', zIndex: 1 }}>
          {/* Back button */}
          <Box sx={{ mb: 3 }}>
            <Button
              variant="plain"
              size="sm"
              startDecorator={<ArrowBackIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate('/')}
              sx={{
                color: linearTokens.colors.textTertiary,
                fontSize: '12px',
                p: 0,
                minHeight: 'auto',
                '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: 'transparent' },
              }}
            >
              Back to welcome
            </Button>
          </Box>

          <Box sx={{ width: '100%' }}>
            {/* Logo Monogram */}
            <Box sx={{ textAlign: 'center', mb: 3.5 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '7px',
                  bgcolor: '#141517',
                  border: '0.5px solid rgba(255, 255, 255, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1.5,
                }}
              >
                <Typography
                  sx={{
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    fontFamily: linearTokens.typography.monoFont,
                  }}
                >
                  CEO
                </Typography>
              </Box>

              <Typography
                sx={{
                  fontSize: '22px',
                  fontWeight: 600,
                  letterSpacing: '-0.02em',
                  color: '#f7f8f8',
                  mb: 0.5,
                }}
              >
                {tokenParam ? 'Accept Workspace Invite' : 'Create your account'}
              </Typography>
              <Typography sx={{ color: '#8a8f98', fontSize: '13px' }}>
                {tokenParam && inviteInfo.email
                  ? `Sign up with Google (${inviteInfo.email}) to join as ${inviteInfo.position || 'Team Member'}`
                  : 'Continue with your Google account to get started with CEODesk'}
              </Typography>
            </Box>

            {error && (
              <Alert color="danger" sx={{ mb: 2.5, fontSize: '13px', borderRadius: '8px' }}>
                {error}
              </Alert>
            )}

            <Button
              type="button"
              loading={loading}
              disabled={loading || inviteDeclined}
              fullWidth
              onClick={handleGoogleSignUp}
              startDecorator={
                !loading ? (
                  <img style={{ width: '18px', height: '18px' }} src="/google.png" alt="Google" />
                ) : undefined
              }
              sx={{
                bgcolor: '#ffffff',
                color: '#08090a',
                fontWeight: 600,
                fontSize: '13px',
                borderRadius: '20px',
                height: 42,
                border: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.4)',
                transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                '&:hover': { bgcolor: '#e6e6e6' },
                '&:active': { transform: 'scale(0.97)' },
              }}
            >
              {tokenParam ? 'Accept & Continue with Google' : 'Continue with Google'}
            </Button>

            {tokenParam && !inviteDeclined && (
              <Button
                type="button"
                variant="plain"
                fullWidth
                disabled={loading}
                onClick={async () => {
                  try {
                    setLoading(true);
                    await respondToInvitation(tokenParam, 'rejected');
                    setInviteDeclined(true);
                    setError('You have declined this workspace invitation.');
                  } catch (err) {
                    console.error('Failed to decline invitation:', err);
                    setError('Could not decline invitation. Please try again.');
                  } finally {
                    setLoading(false);
                  }
                }}
                sx={{
                  mt: 1.5,
                  color: '#8a8f98',
                  fontSize: '12px',
                  '&:hover': { color: '#f7f8f8', bgcolor: 'rgba(255,255,255,0.04)' },
                }}
              >
                Decline invitation
              </Button>
            )}

            <Box sx={{ textAlign: 'center', mt: 3 }}>
              <Typography sx={{ color: '#8a8f98', fontSize: '12px' }}>
                Already have an account?{' '}
                <Link
                  component="button"
                  type="button"
                  onClick={() => navigate('/auth/signin')}
                  sx={{
                    color: '#f7f8f8',
                    fontWeight: 500,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Sign in
                </Link>
              </Typography>
            </Box>
          </Box>

          <Typography
            sx={{ textAlign: 'center', mt: 5, color: '#6f6e77', fontSize: '11px' }}
          >
            © {new Date().getFullYear()} CEODesk. All rights reserved.
          </Typography>
        </Box>
      </Box>
    </RedirectIfAuthenticated>
  );
};

export default memo(SignUp);

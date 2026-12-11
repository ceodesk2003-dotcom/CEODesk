'use client';

import React, { useState, useEffect, useRef, memo } from 'react';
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
  getInvitationPreview,
  type InvitationPreview,
} from '../../lib/supabaseService';
import { clearSessionCache } from '../../lib/sessionCache';
import { linearTokens, primaryButtonSx, neumorphicRecessedSocketSx } from '../../theme/linearTheme';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RedirectIfAuthenticated from '../../components/RedirectIfAuthenticated';

const SignUp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setWorkspaces, currentUser } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const tokenParam = searchParams.get('token');

  const [invite, setInvite] = useState<InvitationPreview | null>(null);
  const [inviteDeclined, setInviteDeclined] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const joinAttemptedRef = useRef(false);

  // Look up the invitation in the database. The link only carries a random token,
  // so nothing about the workspace or role can be read from (or forged in) the URL.
  useEffect(() => {
    if (!tokenParam) return;
    let cancelled = false;
    getInvitationPreview(tokenParam)
      .then((preview) => {
        if (cancelled) return;
        if (!preview) {
          setError('This invitation link is not valid. Ask for a new invite.');
          return;
        }
        if (preview.status !== 'pending') {
          setError(`This invitation has already been ${preview.status}. Ask for a new invite.`);
          return;
        }
        if (preview.expired) {
          setError('This invitation has expired. Ask for a new invite.');
          return;
        }
        setInvite(preview);
        // Kept for the post-Google-sign-in onboarding step, which finishes the join.
        window.sessionStorage.setItem('invitedToken', tokenParam);
        window.sessionStorage.setItem('invitedWorkspaceId', preview.workspaceId);
        if (preview.jobTitle) {
          window.sessionStorage.setItem('invitedPosition', preview.jobTitle);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Failed to load invitation:', err);
        setError('Could not load this invitation. Check your connection and reload the page.');
      });
    return () => {
      cancelled = true;
    };
  }, [tokenParam]);

  // Already signed in with an invite link: join once, then open the workspace.
  useEffect(() => {
    if (!tokenParam || !invite || !currentUser || inviteDeclined || joinAttemptedRef.current) return;
    joinAttemptedRef.current = true;
    const uid = currentUser.uid || currentUser.id;
    (async () => {
      try {
        const workspaceId = await acceptWorkspaceInvitation(tokenParam);
        clearSessionCache();
        const joinedWorkspaces = await getUserWorkspaces(uid);
        await setWorkspaces(joinedWorkspaces);
        navigate(`/workspace/${workspaceId}`);
      } catch (err: any) {
        console.error('Auto-join error:', err);
        setError(err?.message || 'Could not join the workspace. Ask for a new invite.');
      }
    })();
  }, [tokenParam, invite, currentUser, inviteDeclined, setWorkspaces, navigate]);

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
                {tokenParam && invite
                  ? `Sign in with Google as ${invite.email} to join ${invite.workspaceName} as ${invite.jobTitle || 'Team Member'}`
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
              disabled={loading || inviteDeclined || (Boolean(tokenParam) && !invite)}
              fullWidth
              onClick={handleGoogleSignUp}
              startDecorator={
                !loading ? (
                  <Box
                    sx={{
                      ...neumorphicRecessedSocketSx,
                      width: 26,
                      height: 26,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img style={{ width: '16px', height: '16px' }} src="/google.png" alt="Google" />
                  </Box>
                ) : undefined
              }
              sx={{
                ...primaryButtonSx,
                fontSize: '13px',
                height: 44,
              }}
            >
              {tokenParam ? 'Accept & Continue with Google' : 'Continue with Google'}
            </Button>

            {tokenParam && invite && !inviteDeclined && (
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

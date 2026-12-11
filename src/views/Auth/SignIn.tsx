'use client';

import React, { useState, useEffect, useMemo, memo } from 'react';
import {
  Box,
  Typography,
  Button,
  Link,
  Alert,
  Snackbar,
} from '@mui/joy';
import { useNavigate, useLocation } from '../../utils/navigation';
import { signInWithGoogle } from '../../lib/supabaseService';
import RedirectIfAuthenticated from '../../components/RedirectIfAuthenticated';
import { linearTokens, primaryButtonSx, neumorphicRecessedSocketSx } from '../../theme/linearTheme';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const SNACKBAR_ANCHOR: any = { vertical: 'top', horizontal: 'center' };

function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const snackbarMessage = useMemo(() => location.state?.snackbarMessage || '', [location.state]);
  const [snackbarOpen, setSnackbarOpen] = useState(() => !!snackbarMessage);

  useEffect(() => {
    if (snackbarMessage) setSnackbarOpen(true);
  }, [snackbarMessage]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('error') === 'oauth') {
      setError('Google sign-in failed or was cancelled. Please try again.');
    }
  }, [location.search]);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || 'Google sign-in failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <RedirectIfAuthenticated>
      {snackbarOpen && (
        <Snackbar
          open={snackbarOpen}
          onClose={() => setSnackbarOpen(false)}
          autoHideDuration={6000}
          anchorOrigin={SNACKBAR_ANCHOR}
        >
          <Alert color="neutral">{snackbarMessage}</Alert>
        </Snackbar>
      )}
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
                color: '#8a8f98',
                fontSize: '12px',
                p: 0,
                minHeight: 'auto',
                '&:hover': { color: '#f7f8f8', bgcolor: 'transparent' },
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
                Sign In to CEODesk
              </Typography>
              <Typography sx={{ color: '#8a8f98', fontSize: '13px' }}>
                Continue with your Google account to access your workspace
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
              fullWidth
              onClick={handleGoogleSignIn}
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
              Sign in with Google
            </Button>

            <Typography
              textAlign="center"
              sx={{ color: '#8a8f98', fontSize: '12px', mt: 3 }}
            >
              Don&apos;t have an account?{' '}
              <Link
                component="button"
                type="button"
                onClick={() => navigate('/auth/signup')}
                sx={{
                  color: '#f7f8f8',
                  fontWeight: 500,
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Sign up
              </Link>
            </Typography>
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
}

export default memo(SignIn);

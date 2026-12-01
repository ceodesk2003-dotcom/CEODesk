'use client';

import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  FormControl,
  FormLabel,
  Input,
  Link,
  Checkbox,
  IconButton,
  Container,
  Alert,
  Snackbar
} from '@mui/joy';
import { useNavigate, useLocation } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { acceptWorkspaceInvitation, signInWithGoogle } from '../../lib/supabaseService';
import { clearSessionCache } from '../../lib/sessionCache';
import RedirectIfAuthenticated from '../../components/RedirectIfAuthenticated';
import { linearTokens } from '../../theme/linearTheme';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const SNACKBAR_ANCHOR: any = { vertical: 'top', horizontal: 'center' };

function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, addWorkspaceToUser } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const snackbarMessage = useMemo(() => location.state?.snackbarMessage || '', [location.state]);
  const [snackbarOpen, setSnackbarOpen] = useState(() => !!snackbarMessage);
  useEffect(() => { if (snackbarMessage) setSnackbarOpen(true); }, [snackbarMessage]);

  const handleChange = useCallback((e: any) => {
    const { name, value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rememberMe' ? checked : value
    }));
  }, []);

  const handleSubmit = useCallback(async (e: any) => {
    e.preventDefault();
    setError('');
    
    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const user = await signIn(formData.email, formData.password);
      
      const invite = location.state?.invite;
      if (invite?.workspaceId) {
        const uid = user.id || user.uid;
        const finalJobTitle = invite.position || 'Employee';
        await acceptWorkspaceInvitation({
          token: invite.token,
          userId: uid,
          workspaceId: invite.workspaceId,
          jobTitle: finalJobTitle,
          role: invite.role || 'member',
          departmentIds: invite.departmentIds || [],
        });
        clearSessionCache();
        navigate(`/workspace/${invite.workspaceId}`);
        return;
      }
      
      if (formData.rememberMe) {
        localStorage.setItem('rememberedEmail', formData.email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      const uid = user.id || user.uid;
      const { getUserWorkspaces } = await import('../../lib/supabaseService');
      const userWorkspaces = await getUserWorkspaces(uid);
      if (!userWorkspaces || Object.keys(userWorkspaces).length === 0) {
        navigate('/workspace/create');
      } else {
        navigate('/workspace/selection');
      }
    } catch (error) {
      let errorMessage = 'Failed to sign in. Please check your credentials.';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        errorMessage = 'Invalid email or password. Please try again.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed login attempts. Please try again later or reset your password.';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled. Please contact support.';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [formData, signIn, addWorkspaceToUser, location.state, navigate]);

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
              onClick={() => navigate('/auth/welcome')}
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

          {/* Frameless Linear Form (No enclosing card/box) */}
          <Box sx={{ width: '100%' }}>
            {/* Logo Monogram */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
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
                Enter your credentials to access your workspace
              </Typography>
            </Box>

            {error && (
              <Alert color="danger" sx={{ mb: 2.5, fontSize: '13px', borderRadius: '8px' }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <FormControl sx={{ mb: 2 }}>
                <FormLabel sx={{ color: '#8a8f98', fontSize: '12px', fontWeight: 500, mb: 0.8 }}>
                  Email
                </FormLabel>
                <Input
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    color: '#f7f8f8',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    height: 40,
                    '&:focus-within': {
                      borderColor: 'rgba(255, 255, 255, 0.4)',
                    },
                  }}
                />
              </FormControl>

              <FormControl sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
                  <FormLabel sx={{ color: '#8a8f98', fontSize: '12px', fontWeight: 500, mb: 0 }}>
                    Password
                  </FormLabel>
                  <Link
                    component="button"
                    type="button"
                    onClick={() => navigate('/auth/forgot-password')}
                    sx={{ color: '#8a8f98', fontSize: '12px', textDecoration: 'none', '&:hover': { color: '#ffffff' } }}
                  >
                    Forgot password?
                  </Link>
                </Box>
                <Input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  endDecorator={
                    <IconButton
                      variant="plain"
                      size="sm"
                      onClick={() => setShowPassword(!showPassword)}
                      sx={{ color: '#8a8f98' }}
                    >
                      {showPassword ? <VisibilityOffOutlinedIcon sx={{ fontSize: 16 }} /> : <VisibilityOutlinedIcon sx={{ fontSize: 16 }} />}
                    </IconButton>
                  }
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    color: '#f7f8f8',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    height: 40,
                    '&:focus-within': {
                      borderColor: 'rgba(255, 255, 255, 0.4)',
                    },
                  }}
                />
              </FormControl>

              <Button
                type="submit"
                loading={loading}
                fullWidth
                sx={{
                  bgcolor: '#ffffff',
                  color: '#08090a',
                  fontWeight: 600,
                  fontSize: '13px',
                  borderRadius: '20px',
                  height: 40,
                  mt: 1,
                  border: 'none',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.4)',
                  transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  '&:hover': {
                    bgcolor: '#e6e6e6',
                  },
                  '&:active': {
                    transform: 'scale(0.97)',
                  },
                }}
              >
                Sign In
              </Button>

              <Box sx={{ display: 'flex', alignItems: 'center', my: 2.5 }}>
                <Box sx={{ flex: 1, height: '0.5px', bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
                <Typography sx={{ px: 1.5, color: '#6f6e77', fontSize: '11px' }}>or</Typography>
                <Box sx={{ flex: 1, height: '0.5px', bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
              </Box>

              <Button
                type="button"
                variant="outlined"
                color="neutral"
                fullWidth
                onClick={async () => {
                  try {
                    await signInWithGoogle();
                  } catch (err: any) {
                    setError(err?.message || 'Google sign-in failed');
                  }
                }}
                startDecorator={<img style={{ width: '18px', height: '18px' }} src="/google.png" alt="Google" />}
                sx={{
                  mb: 1,
                  fontSize: '13px',
                  fontWeight: 500,
                  height: 40,
                  borderRadius: '8px',
                  borderColor: 'rgba(255, 255, 255, 0.12)',
                  bgcolor: 'rgba(255, 255, 255, 0.03)',
                  color: '#f7f8f8',
                  transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.06)', borderColor: 'rgba(255, 255, 255, 0.2)' },
                  '&:active': { transform: 'scale(0.97)' }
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
                  sx={{ color: '#f7f8f8', fontWeight: 500, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                >
                  Sign up
                </Link>
              </Typography>
            </form>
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

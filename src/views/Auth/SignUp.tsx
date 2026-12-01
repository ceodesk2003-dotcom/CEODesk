'use client';

import React, { useState, useEffect, memo } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  FormControl,
  FormLabel,
  Input,
  Link,
  Divider,
  IconButton,
  Container,
  Alert,
  FormHelperText,
  Snackbar
} from '@mui/joy';
import { useNavigate, useLocation } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { 
  getUserWorkspaces, 
  getWorkspaceDetails, 
  checkUserExistsByEmail,
  signInWithGoogle,
  acceptWorkspaceInvitation,
  respondToInvitation,
  updateProfile
} from '../../lib/supabaseService';
import { clearSessionCache } from '../../lib/sessionCache';

import { linearTokens } from '../../theme/linearTheme';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import RedirectIfAuthenticated from '../../components/RedirectIfAuthenticated';

const SignUp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signUp, signIn, addWorkspaceToUser, setWorkspaces, currentUser } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const tokenParam = searchParams.get('token');

  const [formData, setFormData] = useState({
    fullName: '',
    jobTitle: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [inviteInfo, setInviteInfo] = useState({ email: '', workspaceId: '', position: '', role: 'member', departmentIds: [] as string[] });
  const [inviteDeclined, setInviteDeclined] = useState(false);
  const [emailLocked, setEmailLocked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', color: 'danger' });
  const [inviteValidated, setInviteValidated] = useState(false);
  const [inviteExisting, setInviteExisting] = useState(false);

  // Parse invite token if present
  useEffect(() => {
    if (tokenParam) {
      try {
        const decoded = atob(tokenParam);
        const [email, workspaceId, position, , inviteRole, deptIdsStr] = decoded.split(':');
        const parsedDeptIds = (deptIdsStr || '').split(',').filter(Boolean);
        const parsedRole = inviteRole === 'ceo' ? 'ceo' : inviteRole === 'admin' ? 'admin' : 'member';
        setFormData(prev => ({
          ...prev,
          email: email || '',
          jobTitle: position || prev.jobTitle,
        }));
        setInviteInfo({ email, workspaceId, position: position || '', role: parsedRole, departmentIds: parsedDeptIds });
        setEmailLocked(true);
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
      } catch (err) {
        setInviteInfo({ email: '', workspaceId: '', position: '', role: 'member', departmentIds: [] });
        setEmailLocked(false);
      }
    }
  }, [tokenParam]);

  // Pre-validate invite and check if user exists
  useEffect(() => {
    if (!tokenParam) {
      setInviteValidated(true);
      return;
    }
    try {
      const decoded = atob(tokenParam);
      const [email, workspaceId, position, , inviteRole, deptIdsStr] = decoded.split(':');
      const parsedDeptIds = (deptIdsStr || '').split(',').filter(Boolean);
      const parsedRole = inviteRole === 'ceo' ? 'ceo' : inviteRole === 'admin' ? 'admin' : 'member';
      setInviteInfo({ email, workspaceId, position: position || '', role: parsedRole, departmentIds: parsedDeptIds });
      checkUserExistsByEmail(email)
        .then(user => {
          const exists = !!user;
          setInviteExisting(exists);
          if (exists && !currentUser) {
            navigate('/auth/signin', {
              replace: true,
              state: {
                invite: {
                  token: tokenParam,
                  email,
                  workspaceId,
                  position: position || '',
                  role: parsedRole,
                  departmentIds: parsedDeptIds,
                },
              },
            });
          }
        })
        .catch(console.error)
        .finally(() => setInviteValidated(true));
    } catch {
      setInviteValidated(true);
    }
  }, [tokenParam]);

  // Auto-join for existing users with invite link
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

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    if (emailLocked && name === 'email') return;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
    if (!(inviteInfo.position || formData.jobTitle).trim()) errors.jobTitle = 'Job title is required';
    if (!formData.email) errors.email = 'Email is required';
    if (!formData.password) errors.password = 'Password is required';
    if (!formData.confirmPassword) errors.confirmPassword = 'Confirm your password';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (formData.password && formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return errors;
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError('');
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const email = formData.email.trim();
      const password = formData.password;
      const fullName = formData.fullName.trim();
      const nameParts = fullName.split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      const chosenTitle = (inviteInfo.position || formData.jobTitle).trim();

      // For fresh signups (no invite), defer account creation until the final "Create Account & Workspace" step
      if (!inviteInfo.workspaceId) {
        if (typeof window !== 'undefined') {
          window.sessionStorage.setItem(
            'pendingSignup',
            JSON.stringify({
              email,
              password,
              fullName,
              firstName,
              lastName,
              jobTitle: chosenTitle,
            })
          );
        }
        navigate('/workspace/create');
        return;
      }

      const newUser = await signUp({
        email,
        password,
        firstname: firstName,
        lastname: lastName,
      });

      let activeUser = currentUser || newUser;
      try {
        const signedInUser = await signIn(email, password);
        if (signedInUser) activeUser = signedInUser;
      } catch (err) {
        console.log('Session auto-established or waiting on auth state change');
      }

      const uid = activeUser?.id || activeUser?.uid;
      if (uid) {
        await updateProfile(uid, {
          name: fullName,
          firstName,
          lastName,
          jobTitle: chosenTitle,
        }).catch(() => {});
      }

      // If invited, auto-join workspace and go to workspace
      if (inviteInfo.workspaceId && uid) {
        const finalJobTitle = chosenTitle;
        try {
          await acceptWorkspaceInvitation({
            token: tokenParam,
            userId: uid,
            workspaceId: inviteInfo.workspaceId,
            jobTitle: finalJobTitle,
            role: inviteInfo.role || 'member',
            departmentIds: inviteInfo.departmentIds || [],
          });
          clearSessionCache();
          const joinedWorkspaces = await getUserWorkspaces(uid);
          await setWorkspaces(joinedWorkspaces);
          if (typeof window !== 'undefined') {
            window.sessionStorage.removeItem('invitedWorkspaceId');
            window.sessionStorage.removeItem('invitedPosition');
          }
        } catch (err) {
          console.error('Failed to link teammate:', err);
        }
        navigate(`/workspace/${inviteInfo.workspaceId}`);
        return;
      }

      // Fresh signup -> proceed directly to post-signup onboarding (profile setup & workspace creation)
      navigate('/workspace/create');
    } catch (err: any) {
      console.error('Sign Up error:', err);
      let errorMessage = err?.message || 'Failed to create account. Please try again.';
      if (err?.message && (err.message.includes('already registered') || err.message.includes('already in use'))) {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (err?.message && err.message.includes('Password should be')) {
        errorMessage = 'Password is too weak. Please choose at least 6 characters.';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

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
              onClick={() => navigate('/auth/welcome')}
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
                Create your account
              </Typography>
              <Typography sx={{ color: '#8a8f98', fontSize: '13px' }}>
                Enter your details to get started with CEODesk
              </Typography>
            </Box>

            {error && (
              <Alert color="danger" sx={{ mb: 2.5, fontSize: '13px', borderRadius: '8px' }}>
                {error}
              </Alert>
            )}

            {/* Google Sign-in */}
            <Button
              variant="outlined"
              fullWidth
              onClick={handleGoogleSignUp}
              startDecorator={<img style={{ width: '18px', height: '18px' }} src="/google.png" alt="Google" />}
              sx={{
                mb: 2.5,
                height: 40,
                fontSize: '13px',
                fontWeight: 500,
                borderRadius: '8px',
                borderColor: 'rgba(255, 255, 255, 0.12)',
                bgcolor: 'rgba(255, 255, 255, 0.03)',
                color: '#f7f8f8',
                transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.06)', borderColor: 'rgba(255, 255, 255, 0.2)' },
                '&:active': { transform: 'scale(0.97)' }
              }}
            >
              Continue with Google
            </Button>

            <Divider sx={{ my: 2.5, color: '#6f6e77', fontSize: '11px' }}>
              or
            </Divider>

            {/* Form with Full Name, Job Title, Email, Password, Confirm Password */}
            <form onSubmit={handleSubmit}>
              <FormControl error={!!formErrors.fullName} sx={{ mb: 2 }}>
                <FormLabel sx={{ color: '#8a8f98', fontSize: '12px', fontWeight: 500, mb: 0.8 }}>
                  Full Name
                </FormLabel>
                <Input
                  name="fullName"
                  placeholder="Your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    color: '#f7f8f8',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    height: 40,
                  }}
                />
                {formErrors.fullName && (
                  <FormHelperText sx={{ fontSize: '11px', color: '#ff6b6b' }}>
                    {formErrors.fullName}
                  </FormHelperText>
                )}
              </FormControl>

              <FormControl error={!!formErrors.jobTitle} sx={{ mb: 2 }}>
                <FormLabel sx={{ color: '#8a8f98', fontSize: '12px', fontWeight: 500, mb: 0.8 }}>
                  {inviteInfo.position ? 'Job Title (Assigned by invitation)' : 'Job Title'}
                </FormLabel>
                <Input
                  name="jobTitle"
                  placeholder="e.g. Frontend Engineer, Product Designer"
                  value={inviteInfo.position || formData.jobTitle}
                  onChange={handleChange}
                  required
                  disabled={!!inviteInfo.position}
                  readOnly={!!inviteInfo.position}
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    color: '#f7f8f8',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    height: 40,
                  }}
                />
                {formErrors.jobTitle && (
                  <FormHelperText sx={{ fontSize: '11px', color: '#ff6b6b' }}>
                    {formErrors.jobTitle}
                  </FormHelperText>
                )}
              </FormControl>

              <FormControl error={!!formErrors.email} sx={{ mb: 2 }}>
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
                  disabled={emailLocked}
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
                {formErrors.email && (
                  <FormHelperText sx={{ fontSize: '11px', color: '#ff6b6b' }}>
                    {formErrors.email}
                  </FormHelperText>
                )}
              </FormControl>

              <FormControl error={!!formErrors.password} sx={{ mb: 2 }}>
                <FormLabel sx={{ color: '#8a8f98', fontSize: '12px', fontWeight: 500, mb: 0.8 }}>
                  Password
                </FormLabel>
                <Input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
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
                {formErrors.password && (
                  <FormHelperText sx={{ fontSize: '11px', color: '#ff6b6b' }}>
                    {formErrors.password}
                  </FormHelperText>
                )}
              </FormControl>

              <FormControl error={!!formErrors.confirmPassword} sx={{ mb: 3 }}>
                <FormLabel sx={{ color: '#8a8f98', fontSize: '12px', fontWeight: 500, mb: 0.8 }}>
                  Confirm password
                </FormLabel>
                <Input
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  endDecorator={
                    <IconButton
                      variant="plain"
                      size="sm"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      sx={{ color: '#8a8f98' }}
                    >
                      {showConfirmPassword ? <VisibilityOffOutlinedIcon sx={{ fontSize: 16 }} /> : <VisibilityOutlinedIcon sx={{ fontSize: 16 }} />}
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
                {formErrors.confirmPassword && (
                  <FormHelperText sx={{ fontSize: '11px', color: '#ff6b6b' }}>
                    {formErrors.confirmPassword}
                  </FormHelperText>
                )}
              </FormControl>

              <Button
                type="submit"
                loading={loading}
                disabled={loading || inviteDeclined}
                fullWidth
                sx={{
                  bgcolor: '#ffffff',
                  color: '#08090a',
                  fontWeight: 600,
                  fontSize: '13px',
                  borderRadius: '20px',
                  height: 40,
                  border: 'none',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.4)',
                  transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  '&:hover': { bgcolor: '#e6e6e6' },
                  '&:active': { transform: 'scale(0.97)' },
                }}
              >
                {loading ? 'Creating account...' : (tokenParam ? 'Accept & Create account' : 'Continue')}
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
                    mt: 1,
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
                      '&:hover': { textDecoration: 'underline' }
                    }}
                  >
                    Sign in
                  </Link>
                </Typography>
              </Box>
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
};

export default memo(SignUp);

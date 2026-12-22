'use client';

import React, { useState, useEffect, useMemo, memo } from 'react';
import { Alert, Snackbar } from '@mui/joy';
import { useNavigate, useLocation } from '../../utils/navigation';
import { signInWithGoogle } from '../../lib/supabaseService';
import RedirectIfAuthenticated from '../../components/RedirectIfAuthenticated';
import { linearTokens } from '../../theme/linearTheme';
import AuthLayout, { GoogleButton } from '../../components/auth/AuthLayout';
import TextButton from '../../components/ui/TextButton';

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
      setError('Google sign-in didn’t finish. Try again.');
    }
  }, [location.search]);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || 'Google sign-in didn’t work. Try again.');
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
      <AuthLayout
        title="Sign in"
        intro="Continue with the Google account you use for CEODesk."
        error={error}
        onBack={() => navigate('/')}
        legal
        footer={
          <>
            No account yet?
            <TextButton onClick={() => navigate('/auth/signup')} sx={{ px: 0.5, color: linearTokens.colors.textPrimary }}>
              Create one
            </TextButton>
          </>
        }
      >
        <GoogleButton loading={loading} onClick={handleGoogleSignIn}>
          Continue with Google
        </GoogleButton>
      </AuthLayout>
    </RedirectIfAuthenticated>
  );
}

export default memo(SignIn);

'use client';

import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  FormControl,
  FormLabel,
  Input,
  Link,
  Alert
} from '@mui/joy';
import { useNavigate } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { linearTokens } from '../../theme/linearTheme';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    try {
      setLoading(true);
      await resetPassword(email);
      setSuccess(true);
    } catch (err) {
      setError('Failed to send password reset email. Please try again.');
      console.error('Password reset error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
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
        <Box sx={{ mb: 3 }}>
          <Button
            variant="plain"
            size="sm"
            startDecorator={<ArrowBackIcon sx={{ fontSize: 15 }} />}
            onClick={() => navigate('/auth/signin')}
            sx={{
              color: '#8a8f98',
              fontSize: '12px',
              p: 0,
              minHeight: 'auto',
              '&:hover': { color: '#f7f8f8', bgcolor: 'transparent' },
            }}
          >
            Back to Sign In
          </Button>
        </Box>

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
            Reset Password
          </Typography>
          <Typography sx={{ color: '#8a8f98', fontSize: '13px' }}>
            Enter your email to receive a password reset link
          </Typography>
        </Box>

        {error && (
          <Alert color="danger" sx={{ mb: 2.5, fontSize: '13px', borderRadius: '8px' }}>
            {error}
          </Alert>
        )}

        {success ? (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Alert color="success" sx={{ mb: 3, fontSize: '13px', borderRadius: '8px' }}>
              Password reset link sent! Please check your email.
            </Alert>
            <Typography sx={{ color: '#8a8f98', fontSize: '13px', mb: 3 }}>
              We&apos;ve sent a password reset link to <strong style={{ color: '#f7f8f8' }}>{email}</strong>.
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate('/auth/signin')}
              sx={{
                height: 40,
                borderRadius: '20px',
                borderColor: 'rgba(255, 255, 255, 0.12)',
                color: '#f7f8f8',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.06)' },
              }}
            >
              Return to Sign In
            </Button>
          </Box>
        ) : (
          <form onSubmit={handleSubmit}>
            <FormControl sx={{ mb: 3 }}>
              <FormLabel sx={{ color: '#8a8f98', fontSize: '12px', fontWeight: 500, mb: 0.8 }}>
                Email
              </FormLabel>
              <Input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                border: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.4)',
                transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                '&:hover': { bgcolor: '#e6e6e6' },
                '&:active': { transform: 'scale(0.97)' },
              }}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>

            <Typography textAlign="center" sx={{ color: '#8a8f98', fontSize: '12px', mt: 3 }}>
              Remember your password?{' '}
              <Link
                component="button"
                type="button"
                onClick={() => navigate('/auth/signin')}
                sx={{ color: '#f7f8f8', fontWeight: 500, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                Sign in
              </Link>
            </Typography>
          </form>
        )}

        <Typography
          sx={{ textAlign: 'center', mt: 5, color: '#6f6e77', fontSize: '11px' }}
        >
          © {new Date().getFullYear()} CEODesk. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default ForgotPassword;

'use client';

import React, { useState, useEffect, useRef, memo } from 'react';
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
import { linearTokens } from '../../theme/linearTheme';
import AuthLayout, { GoogleButton } from '../../components/auth/AuthLayout';
import TextButton from '../../components/ui/TextButton';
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
      setError(err?.message || 'Google sign-up didn’t work. Try again.');
      setLoading(false);
    }
  };

  const declineInvite = async () => {
    if (!tokenParam) return;
    try {
      setLoading(true);
      await respondToInvitation(tokenParam, 'rejected');
      setInviteDeclined(true);
    } catch (err) {
      console.error('Failed to decline invitation:', err);
      setError('Couldn’t decline the invitation. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // A link that can't be used (not found, used, expired, declined) gets a way
  // forward instead of a dead button: sign up without it.
  const inviteUnusable = Boolean(tokenParam) && (inviteDeclined || (!invite && Boolean(error)));
  const checkingInvite = Boolean(tokenParam) && !invite && !error;

  let title = 'Create your account';
  let intro: string | undefined =
    'Sign up with your Google account, then set up a workspace for your company. Joining your team instead? Open the invitation link they sent you.';
  if (tokenParam) {
    title = invite && !inviteDeclined ? `Join ${invite.workspaceName}` : 'Join a workspace';
    if (inviteDeclined) intro = 'You declined this invitation.';
    else if (invite) intro = `Continue with Google as ${invite.email}. You’ll join as ${invite.jobTitle || 'a team member'}.`;
    else if (checkingInvite) intro = 'Checking your invitation…';
    else intro = undefined;
  }

  return (
    <RedirectIfAuthenticated>
      <AuthLayout
        title={title}
        intro={intro}
        error={inviteDeclined ? undefined : error}
        onBack={() => navigate('/')}
        legal
        footer={
          <>
            Already have an account?
            <TextButton onClick={() => navigate('/auth/signin')} sx={{ px: 0.5, color: linearTokens.colors.textPrimary }}>
              Sign in
            </TextButton>
          </>
        }
      >
        {inviteUnusable ? (
          <GoogleButton
            onClick={() => {
              window.sessionStorage.removeItem('invitedToken');
              window.sessionStorage.removeItem('invitedWorkspaceId');
              window.sessionStorage.removeItem('invitedPosition');
              setError('');
              navigate('/auth/signup');
            }}
            plain
          >
            Sign up without an invitation
          </GoogleButton>
        ) : (
          <GoogleButton loading={loading} disabled={loading || checkingInvite} onClick={handleGoogleSignUp}>
            {tokenParam ? 'Accept and continue with Google' : 'Continue with Google'}
          </GoogleButton>
        )}
        {tokenParam && invite && !inviteDeclined && (
          <TextButton onClick={declineInvite} disabled={loading} sx={{ mt: 1.5, ml: -1 }}>
            Decline the invitation
          </TextButton>
        )}
      </AuthLayout>
    </RedirectIfAuthenticated>
  );
};

export default memo(SignUp);

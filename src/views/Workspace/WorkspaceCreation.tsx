'use client';

import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, FormControl, FormLabel, Input, Avatar } from '@mui/joy';
import { useNavigate } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import {
  updateProfile,
  createWorkspace,
  acceptWorkspaceInvitation,
  getUserWorkspaces,
} from '../../lib/supabaseService';
import { clearSessionCache } from '../../lib/sessionCache';
import { linearTokens as t, primaryButtonSx } from '../../theme/linearTheme';
import AuthLayout from '../../components/auth/AuthLayout';
import TextButton from '../../components/ui/TextButton';

const WorkspaceCreation = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile, updateUserProfile, setActiveWorkspace, setWorkspaces, workspaces, signOut } = useAuth();

  // Wizard step: 1 = "Set up your profile", 2 = "Create a workspace"
  const [step, setStep] = useState(1);
  const [signingOut, setSigningOut] = useState(false);

  // Step 1: Profile state
  const [name, setName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [titleLocked, setTitleLocked] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Step 2: Workspace state
  const [workspaceName, setWorkspaceName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [creatingWorkspace, setCreatingWorkspace] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser || userProfile) {
      const defaultName = (
        (userProfile?.firstname ? `${userProfile.firstname} ${userProfile.lastname || ''}`.trim() : '') ||
        currentUser?.name ||
        currentUser?.firstname ||
        currentUser?.email?.split('@')[0] ||
        ''
      );
      if (!name && defaultName) {
        setName(defaultName);
      }
      const invitedPos = typeof window !== 'undefined' ? window.sessionStorage.getItem('invitedPosition') : null;
      if (invitedPos) {
        setJobTitle(invitedPos);
        setTitleLocked(true);
      } else if (!jobTitle && userProfile?.job_title) {
        setJobTitle(userProfile.job_title);
      }
    }
  }, [currentUser, userProfile]);

  // Auto-slugify workspace name
  const slugify = (text) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-');
  };

  const handleWorkspaceNameChange = (e) => {
    const val = e.target.value;
    setWorkspaceName(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  };

  const handleSlugChange = (e) => {
    setSlugEdited(true);
    setSlug(slugify(e.target.value));
  };

  // Step 1: Save profile & Continue (Persists in Supabase and AuthContext state)
  const gmailAvatar =
    currentUser?.avatarUrl ||
    userProfile?.avatar_url ||
    currentUser?.user_metadata?.avatar_url ||
    currentUser?.user_metadata?.picture ||
    '';

  const handleProfileContinue = async () => {
    if (!name.trim() || !jobTitle.trim()) return;
    setSavingProfile(true);
    setError('');
    const finalName = name.trim();
    const finalTitle = jobTitle.trim();

    try {
      if (typeof updateUserProfile === 'function') {
        await updateUserProfile({
          name: finalName,
          jobTitle: finalTitle,
          avatarUrl: gmailAvatar || undefined,
        });
      } else if (currentUser?.uid || currentUser?.id) {
        const uid = currentUser.uid || currentUser.id;
        await updateProfile(uid, {
          name: finalName,
          jobTitle: finalTitle,
          avatarUrl: gmailAvatar || undefined,
        });
      }
    } catch (err: any) {
      console.error('Error updating profile:', err);
    } finally {
      setSavingProfile(false);
      const existingWsIds = Object.keys(workspaces || {});
      const invitedWsId = typeof window !== 'undefined' ? window.sessionStorage.getItem('invitedWorkspaceId') : null;
      const invitedToken = typeof window !== 'undefined' ? window.sessionStorage.getItem('invitedToken') : null;
      let targetWsId = invitedWsId || (existingWsIds.length > 0 ? existingWsIds[0] : null);
      if (targetWsId) {
        const uid = currentUser?.uid || currentUser?.id;
        if (invitedToken && uid) {
          try {
            // Workspace, role and teams come only from the stored invitation.
            targetWsId = await acceptWorkspaceInvitation(invitedToken);
            clearSessionCache();
            const joinedWorkspaces = await getUserWorkspaces(uid);
            if (typeof setWorkspaces === 'function') {
              await setWorkspaces(joinedWorkspaces);
            }
          } catch (inviteErr: any) {
            console.error('Failed to accept workspace invitation:', inviteErr);
            targetWsId = existingWsIds.length > 0 ? existingWsIds[0] : null;
            setError(inviteErr?.message || 'Could not join the workspace. Ask for a new invite.');
          }
        }
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem('invitedWorkspaceId');
          window.sessionStorage.removeItem('invitedPosition');
          window.sessionStorage.removeItem('invitedToken');
          window.sessionStorage.removeItem('invitedRole');
          window.sessionStorage.removeItem('invitedDepartmentIds');
        }
        if (!targetWsId) {
          setStep(2);
          return;
        }
        await setActiveWorkspace(targetWsId).catch(() => {});
        navigate(`/workspace/${targetWsId}`);
        return;
      }
      setStep(2);
    }
  };

  // Step 2: Create workspace
  const handleCreateWorkspace = async (e) => {
    if (e) e.preventDefault();
    if (!workspaceName.trim()) {
      setError('Please enter a workspace name');
      return;
    }

    const uid = currentUser?.uid || currentUser?.id;
    if (!uid) {
      setError('Your session has ended. Sign in again to create a workspace.');
      return;
    }

    setCreatingWorkspace(true);
    setError('');

    try {
      const workspaceId = await createWorkspace({
        companyName: workspaceName.trim(),
        name: workspaceName.trim(),
        slug: slug.trim() || slugify(workspaceName),
        userJobTitle: jobTitle.trim() || 'Admin',
      }, uid);

      if (workspaceId) {
        await setActiveWorkspace(workspaceId);
        navigate(`/workspace/${workspaceId}`);
      }
    } catch (err) {
      console.error('Error creating workspace:', err);
      setError(err.message || 'Failed to create workspace. Please try again.');
    } finally {
      setCreatingWorkspace(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (err) {
      // Sign-in screen either way.
    } finally {
      setSigningOut(false);
      navigate('/auth/signin');
    }
  };

  const userEmail = currentUser?.email || '';
  const joiningExisting =
    Object.keys(workspaces || {}).length > 0 ||
    (typeof window !== 'undefined' && Boolean(window.sessionStorage.getItem('invitedWorkspaceId')));

  const labelSx = {
    mb: 1,
    fontSize: t.typography.fontSize.small,
    fontWeight: t.typography.weights.normal,
    color: t.colors.textTertiary,
  };
  const fieldSx = { minHeight: 44, fontSize: t.typography.fontSize.regular };

  const footer = (
    <>
      <span>Signed in as {userEmail}.</span>
      <TextButton
        onClick={handleSignOut}
        disabled={signingOut}
        sx={{ px: 0.5, minHeight: 'auto', fontSize: t.typography.fontSize.small }}
      >
        {signingOut ? 'Signing out…' : 'Use a different account'}
      </TextButton>
    </>
  );

  if (step === 1) {
    const canContinue = Boolean(name.trim() && jobTitle.trim());
    return (
      <AuthLayout
        title="Set up your profile"
        intro="This is how your team will see you."
        error={error}
        footer={footer}
      >
        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            if (canContinue && !savingProfile) handleProfileContinue();
          }}
          sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
        >
          <FormControl>
            <FormLabel sx={labelSx}>Name</FormLabel>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              autoComplete="name"
              autoFocus
              startDecorator={
                gmailAvatar ? (
                  <Avatar
                    src={gmailAvatar}
                    alt=""
                    slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                    sx={{ width: 22, height: 22 }}
                  />
                ) : undefined
              }
              sx={fieldSx}
            />
          </FormControl>

          <FormControl>
            <FormLabel sx={labelSx}>Title</FormLabel>
            <Input
              value={jobTitle}
              onChange={(e) => {
                if (!titleLocked) setJobTitle(e.target.value);
              }}
              readOnly={titleLocked}
              placeholder="For example, Product designer"
              autoComplete="organization-title"
              sx={{ ...fieldSx, ...(titleLocked ? { color: t.colors.textSecondary } : null) }}
            />
            {titleLocked && (
              <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                Set by your invitation.
              </Typography>
            )}
          </FormControl>

          <Button
            type="submit"
            fullWidth
            loading={savingProfile}
            disabled={!canContinue || savingProfile}
            sx={{ ...primaryButtonSx, mt: 1, minHeight: 44, fontSize: t.typography.fontSize.regular }}
          >
            {joiningExisting ? 'Open workspace' : 'Continue'}
          </Button>
        </Box>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create a workspace"
      intro="One place for your company’s teams, tasks and daily updates."
      error={error}
      footer={footer}
      onBack={
        creatingWorkspace
          ? undefined
          : () => {
              setError('');
              setStep(1);
            }
      }
    >
      <Box
        component="form"
        onSubmit={handleCreateWorkspace}
        sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
      >
        <FormControl>
          <FormLabel sx={labelSx}>Company name</FormLabel>
          <Input
            value={workspaceName}
            onChange={handleWorkspaceNameChange}
            placeholder="Acme Inc."
            autoComplete="organization"
            required
            autoFocus
            sx={fieldSx}
          />
        </FormControl>

        <FormControl>
          <FormLabel sx={labelSx}>Address</FormLabel>
          <Input
            value={slug}
            onChange={handleSlugChange}
            placeholder="acme"
            startDecorator={
              <Typography sx={{ color: t.colors.textTertiary, fontSize: t.typography.fontSize.regular, userSelect: 'none' }}>
                ceodesk.app/
              </Typography>
            }
            sx={{ ...fieldSx, '--Input-gap': '0px' }}
          />
        </FormControl>

        <Button
          type="submit"
          fullWidth
          loading={creatingWorkspace}
          disabled={!workspaceName.trim() || creatingWorkspace}
          sx={{ ...primaryButtonSx, mt: 1, minHeight: 44, fontSize: t.typography.fontSize.regular }}
        >
          Create workspace
        </Button>
      </Box>
    </AuthLayout>
  );
};

export default WorkspaceCreation;

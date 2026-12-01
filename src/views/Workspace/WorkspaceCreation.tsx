'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  FormControl,
  FormLabel,
  Input,
  Alert,
  CircularProgress,
  Avatar,
} from '@mui/joy';
import { useNavigate } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import {
  updateProfile,
  createWorkspace,
  acceptWorkspaceInvitation,
  getUserWorkspaces,
} from '../../lib/supabaseService';
import { clearSessionCache } from '../../lib/sessionCache';
import { linearTokens } from '../../theme/linearTheme';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

const WorkspaceCreation = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile, updateUserProfile, setActiveWorkspace, setWorkspaces, workspaces, signOut, signUp } = useAuth();
  const [pendingSignup, setPendingSignup] = useState<any>(null);

  // Wizard step: 1 = "Set up your profile", 2 = "Create a workspace"
  const [step, setStep] = useState(1);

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

  // Initialize profile data from pendingSignup, currentUser, or userProfile
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const rawPending = window.sessionStorage.getItem('pendingSignup');
      if (rawPending) {
        try {
          const parsed = JSON.parse(rawPending);
          setPendingSignup(parsed);
          if (!name && parsed.fullName) setName(parsed.fullName);
          if (!jobTitle && parsed.jobTitle) setJobTitle(parsed.jobTitle);
        } catch {
          // ignore malformed storage
        }
      }
    }
  }, []);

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

    // If user hasn't created their account yet (deferred Email/Password signup), just advance to Step 2
    if (!currentUser && pendingSignup) {
      const updatedPending = {
        ...pendingSignup,
        fullName: finalName,
        firstName: finalName.split(/\s+/)[0] || finalName,
        lastName: finalName.split(/\s+/).slice(1).join(' '),
        jobTitle: finalTitle,
      };
      setPendingSignup(updatedPending);
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('pendingSignup', JSON.stringify(updatedPending));
      }
      setSavingProfile(false);
      setStep(2);
      return;
    }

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
      const targetWsId = invitedWsId || (existingWsIds.length > 0 ? existingWsIds[0] : null);
      if (targetWsId) {
        const uid = currentUser?.uid || currentUser?.id;
        if (invitedWsId && uid) {
          try {
            const invitedToken = window.sessionStorage.getItem('invitedToken');
            const invitedRole = window.sessionStorage.getItem('invitedRole') || 'member';
            const invitedDeptIdsRaw = window.sessionStorage.getItem('invitedDepartmentIds');
            const invitedDepartmentIds = invitedDeptIdsRaw ? JSON.parse(invitedDeptIdsRaw) : [];
            await acceptWorkspaceInvitation({
              token: invitedToken,
              userId: uid,
              workspaceId: invitedWsId,
              jobTitle: finalTitle || 'Employee',
              role: invitedRole,
              departmentIds: invitedDepartmentIds,
            });
            clearSessionCache();
            const joinedWorkspaces = await getUserWorkspaces(uid);
            if (typeof setWorkspaces === 'function') {
              await setWorkspaces(joinedWorkspaces);
            }
          } catch (inviteErr) {
            console.error('Failed to accept workspace invitation:', inviteErr);
          }
        }
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem('invitedWorkspaceId');
          window.sessionStorage.removeItem('invitedPosition');
          window.sessionStorage.removeItem('invitedToken');
          window.sessionStorage.removeItem('invitedRole');
          window.sessionStorage.removeItem('invitedDepartmentIds');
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

    let uid = currentUser?.uid || currentUser?.id;
    if (!uid && !pendingSignup) {
      setError('You must be signed in to create a workspace');
      return;
    }

    setCreatingWorkspace(true);
    setError('');

    try {
      // Create the Supabase Auth account ONLY at the final step if deferred
      if (!uid && pendingSignup) {
        const createdAuthUser = await signUp({
          email: pendingSignup.email,
          password: pendingSignup.password,
          firstname: pendingSignup.firstName || name.trim().split(/\s+/)[0],
          lastname: pendingSignup.lastName || name.trim().split(/\s+/).slice(1).join(' '),
        });
        uid = createdAuthUser?.id || createdAuthUser?.uid;
        if (!uid) {
          throw new Error('Could not create user account. Please try again.');
        }
        await updateProfile(uid, {
          name: name.trim() || pendingSignup.fullName,
          firstName: name.trim().split(/\s+/)[0],
          lastName: name.trim().split(/\s+/).slice(1).join(' '),
          jobTitle: jobTitle.trim() || pendingSignup.jobTitle,
          email: pendingSignup.email,
        }).catch(() => {});
      }

      const workspaceId = await createWorkspace({
        companyName: workspaceName.trim(),
        name: workspaceName.trim(),
        slug: slug.trim() || slugify(workspaceName),
        userJobTitle: jobTitle.trim() || 'Admin',
      }, uid);

      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem('pendingSignup');
      }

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
    try {
      await signOut();
      navigate('/auth/signin');
    } catch (err) {
      navigate('/auth/signin');
    }
  };

  const userEmail = currentUser?.email || pendingSignup?.email || 'user@company.com';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        bgcolor: '#08090a',
        position: 'relative',
        p: { xs: 3, md: 5 },
        fontFamily: linearTokens.typography.fontFamily,
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}
    >
      {/* Top spacer */}
      <Box sx={{ width: '100%', height: 40 }} />

      {/* Main Form Center Area */}
      <Box
        sx={{
          width: '100%',
          maxWidth: 400,
          mx: 'auto',
          zIndex: 1,
        }}
      >
        {error && (
          <Alert color="danger" sx={{ mb: 3, fontSize: '13px', borderRadius: '8px' }}>
            {error}
          </Alert>
        )}

        {/* STEP 1: Set up your profile (Matches Screenshot media_1795764159810_2c0fa00a.jpg) */}
        {step === 1 && (
          <Box sx={{ width: '100%' }}>
            <Typography
              sx={{
                fontSize: '22px',
                fontWeight: 600,
                color: '#f7f8f8',
                letterSpacing: '-0.02em',
                mb: 0.8,
              }}
            >
              Set up your profile
            </Typography>
            <Typography
              sx={{
                fontSize: '13px',
                color: '#8a8f98',
                mb: 3.5,
              }}
            >
              Choose how you&apos;ll appear in CEODesk
            </Typography>

            {/* Name & picture section */}
            <FormControl sx={{ mb: 2.5 }}>
              <FormLabel
                sx={{
                  color: '#8a8f98',
                  fontSize: '12px',
                  fontWeight: 500,
                  mb: 1,
                }}
              >
                Name & picture
              </FormLabel>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {/* Circular Avatar (auto-populated from Gmail/Google if available) */}
                <Avatar
                  src={gmailAvatar || undefined}
                  slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                  sx={{
                    width: 38,
                    height: 38,
                    minWidth: 38,
                    bgcolor: '#161719',
                    border: '0.5px solid rgba(255, 255, 255, 0.14)',
                    color: '#8a8f98',
                  }}
                >
                  <PersonOutlineIcon sx={{ fontSize: 18, color: '#8a8f98' }} />
                </Avatar>

                {/* Name Input */}
                <Input
                  fullWidth
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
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
              </Box>
            </FormControl>

            {/* Title section */}
            <FormControl sx={{ mb: 4 }}>
              <FormLabel
                sx={{
                  color: '#8a8f98',
                  fontSize: '12px',
                  fontWeight: 500,
                  mb: 1,
                }}
              >
                {titleLocked ? 'Title (Assigned by invitation)' : 'Title'}
              </FormLabel>
              <Input
                fullWidth
                value={jobTitle}
                onChange={(e) => {
                  if (!titleLocked) setJobTitle(e.target.value);
                }}
                disabled={titleLocked}
                readOnly={titleLocked}
                required
                placeholder="e.g. Frontend Engineer, Product Designer"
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

            {/* Actions: Back (if deferred signup) & Continue */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: !currentUser && pendingSignup ? 'space-between' : 'flex-end',
                alignItems: 'center',
                gap: 2,
              }}
            >
              {!currentUser && pendingSignup && (
                <Button
                  type="button"
                  variant="plain"
                  color="neutral"
                  onClick={() => navigate('/auth/signup')}
                  sx={{
                    color: '#8a8f98',
                    fontSize: '13px',
                    fontWeight: 500,
                    '&:hover': { color: '#ffffff', bgcolor: 'rgba(255,255,255,0.05)' },
                  }}
                >
                  Back
                </Button>
              )}
              <Button
                onClick={handleProfileContinue}
                loading={savingProfile}
                disabled={!name.trim() || !jobTitle.trim() || savingProfile}
                sx={{
                  bgcolor: name.trim().length > 0 && jobTitle.trim().length > 0 ? '#ffffff' : '#222326',
                  color: name.trim().length > 0 && jobTitle.trim().length > 0 ? '#08090a' : '#8a8f98',
                  fontWeight: 500,
                  fontSize: '13px',
                  borderRadius: '20px',
                  px: 2.8,
                  py: 1,
                  height: 38,
                  border: name.trim().length > 0 ? 'none' : '0.5px solid rgba(255, 255, 255, 0.08)',
                  boxShadow: name.trim().length > 0 ? '0 1px 2px rgba(0,0,0,0.4)' : 'none',
                  transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  '&:hover': {
                    bgcolor: name.trim().length > 0 ? '#e6e6e6' : '#2a2c30',
                    color: name.trim().length > 0 ? '#08090a' : '#ffffff',
                  },
                  '&:active': {
                    transform: 'scale(0.97)',
                  },
                }}
              >
                {(() => {
                  const hasExistingWs =
                    Object.keys(workspaces || {}).length > 0 ||
                    (typeof window !== 'undefined' && Boolean(window.sessionStorage.getItem('invitedWorkspaceId')));
                  return hasExistingWs ? 'Enter Workspace' : 'Continue';
                })()}
              </Button>
            </Box>
          </Box>
        )}

        {/* STEP 2: Create a workspace (Matches Screenshot media_1795764085757_0f7053ac.png) */}
        {step === 2 && (
          <Box sx={{ width: '100%' }}>
            <Typography
              sx={{
                fontSize: '22px',
                fontWeight: 600,
                color: '#f7f8f8',
                letterSpacing: '-0.02em',
                textAlign: 'center',
                mb: 0.8,
              }}
            >
              Create a workspace
            </Typography>
            <Typography
              sx={{
                fontSize: '13px',
                color: '#8a8f98',
                textAlign: 'center',
                mb: 3.5,
              }}
            >
              Move work forward across teams and agents
            </Typography>

            <form onSubmit={handleCreateWorkspace}>
              {/* Name */}
              <FormControl sx={{ mb: 2.5 }}>
                <FormLabel
                  sx={{
                    color: '#8a8f98',
                    fontSize: '12px',
                    fontWeight: 500,
                    mb: 1,
                  }}
                >
                  Name
                </FormLabel>
                <Input
                  fullWidth
                  value={workspaceName}
                  onChange={handleWorkspaceNameChange}
                  placeholder=""
                  required
                  autoFocus
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    color: '#f7f8f8',
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    height: 42,
                    '&:focus-within': {
                      borderColor: 'rgba(255, 255, 255, 0.4)',
                    },
                  }}
                />
              </FormControl>

              {/* URL */}
              <FormControl sx={{ mb: 3.5 }}>
                <FormLabel
                  sx={{
                    color: '#8a8f98',
                    fontSize: '12px',
                    fontWeight: 500,
                    mb: 1,
                  }}
                >
                  URL
                </FormLabel>
                <Input
                  fullWidth
                  value={slug}
                  onChange={handleSlugChange}
                  placeholder="workspace-name"
                  startDecorator={
                    <Typography
                      sx={{
                        color: '#6f6e77',
                        fontSize: '13px',
                        fontFamily: linearTokens.typography.monoFont,
                        mr: 0.2,
                        userSelect: 'none',
                      }}
                    >
                      ceodesk.app/
                    </Typography>
                  }
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    color: '#f7f8f8',
                    borderColor: 'rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    height: 42,
                    '&:focus-within': {
                      borderColor: 'rgba(255, 255, 255, 0.4)',
                    },
                  }}
                />
              </FormControl>

              {/* Actions: Back & Create workspace */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Button
                  type="button"
                  variant="plain"
                  color="neutral"
                  disabled={creatingWorkspace}
                  onClick={() => {
                    setError('');
                    setStep(1);
                  }}
                  sx={{
                    color: '#8a8f98',
                    fontSize: '13px',
                    fontWeight: 500,
                    height: 42,
                    px: 2.2,
                    borderRadius: '20px',
                    '&:hover': {
                      color: '#ffffff',
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                    },
                  }}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  fullWidth
                  loading={creatingWorkspace}
                  sx={{
                    flex: 1,
                    bgcolor: workspaceName.trim().length > 0 ? '#ffffff' : '#222326',
                    color: workspaceName.trim().length > 0 ? '#08090a' : '#8a8f98',
                    fontWeight: 600,
                    fontSize: '13px',
                    borderRadius: '20px',
                    height: 42,
                    border: workspaceName.trim().length > 0 ? 'none' : '0.5px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: workspaceName.trim().length > 0 ? '0 1px 2px rgba(0,0,0,0.4)' : 'none',
                    transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                    '&:hover': {
                      bgcolor: workspaceName.trim().length > 0 ? '#e6e6e6' : '#2a2c30',
                      color: workspaceName.trim().length > 0 ? '#08090a' : '#ffffff',
                    },
                    '&:active': {
                      transform: 'scale(0.97)',
                    },
                  }}
                >
                  {creatingWorkspace
                    ? 'Creating account & workspace...'
                    : !currentUser && pendingSignup
                    ? 'Create Account & Workspace'
                    : 'Create workspace'}
                </Button>
              </Box>
            </form>

            {/* Footer with current user email and switch link */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.5,
                mt: 6,
              }}
            >
              <Typography sx={{ color: '#8a8f98', fontSize: '12px' }}>
                Using {userEmail}
              </Typography>
              <Button
                variant="plain"
                onClick={handleSignOut}
                sx={{
                  color: '#8a8f98',
                  fontSize: '12px',
                  p: 0,
                  minHeight: 'auto',
                  textDecoration: 'none',
                  '&:hover': {
                    color: '#ffffff',
                    bgcolor: 'transparent',
                    textDecoration: 'underline',
                  },
                }}
              >
                Use a different email
              </Button>
            </Box>
          </Box>
        )}
      </Box>

      {/* Bottom Step Indicator (dynamic based on actual slides in the flow) */}
      {(() => {
        const hasExistingWs =
          Object.keys(workspaces || {}).length > 0 ||
          (typeof window !== 'undefined' && Boolean(window.sessionStorage.getItem('invitedWorkspaceId')));
        const flowSteps = hasExistingWs ? [1] : [1, 2];

        if (flowSteps.length <= 1) return <Box sx={{ pb: 2, pt: 4 }} />;

        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.2,
              pb: 2,
              pt: 4,
              zIndex: 1,
            }}
          >
            {flowSteps.map((s) => {
              const active = step === s;
              return (
                <Box
                  key={s}
                  sx={{
                    width: active ? 22 : 5,
                    height: active ? 4 : 5,
                    borderRadius: active ? '2px' : '50%',
                    bgcolor: active ? linearTokens.colors.textPrimary : linearTokens.colors.borderMedium,
                    transition: 'all 0.25s ease',
                  }}
                />
              );
            })}
          </Box>
        );
      })()}
    </Box>
  );
};

export default WorkspaceCreation;

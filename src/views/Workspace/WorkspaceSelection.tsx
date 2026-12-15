'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button } from '@mui/joy';
import { useSearchParams } from 'next/navigation';
import { useNavigate } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

import { linearTokens, primaryButtonSx } from '../../theme/linearTheme';
import TextButton from '../../components/ui/TextButton';
import AuthLayout from '../../components/auth/AuthLayout';
import { AppShellSkeleton, WorkspaceSelectionSkeleton } from '../../components/linear/ShimmerSkeleton';

const WorkspaceSelection = () => {
  const navigate = useNavigate();
  const { currentUser, signOut, setActiveWorkspace, workspaces: workspacesContext } = useAuth();
  const toast = useToast();
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, any>>({}); // { [workspaceId]: count }
  const [signingOut, setSigningOut] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectingWorkspaceId, setSelectingWorkspaceId] = useState(null);

  // Sync with AuthContext's workspaces
  useEffect(() => {
    if (workspacesContext && Object.keys(workspacesContext).length > 0) {
      // Convert object to array of workspace cards
      const wsList = Object.entries(workspacesContext).map(([wsId, wsObj]) => ({ id: wsId, ...(wsObj as any) }));
      setWorkspaces(wsList);
      setLoading(false);
      setError('');
      return;
    }
    // Fallback: fetch user workspaces from Firestore if context is empty
    const fetchWorkspaces = async () => {
      setLoading(true);
      setError('');
      try {
        if (!currentUser) {
          setWorkspaces([]);
          setLoading(false);
          return;
        }
        // Always fetch joined workspaces from Firestore to ensure up-to-date info
        if (!currentUser?.uid) {
          setWorkspaces([]);
          setLoading(false);
          return;
        }
        const { getUserWorkspaces, getWorkspaceDetails } = await import('../../lib/supabaseService');
        const joinedWorkspacesObj = await getUserWorkspaces(currentUser.uid);
        const wsList = [];
        let skippedWorkspaces = [];
        for (const wsId of Object.keys(joinedWorkspacesObj)) {
          try {
            const wsDetails = await getWorkspaceDetails(wsId);
            if (wsDetails) {
              wsList.push({ id: wsId, ...wsDetails, UsersTitle: joinedWorkspacesObj[wsId]?.UsersTitle });
            } else {
              skippedWorkspaces.push(wsId);
            }
          } catch (err) {
            console.warn('Skipping workspace due to error:', wsId, err);
            skippedWorkspaces.push(wsId);
            continue;
          }
        }
        if (skippedWorkspaces.length > 0) {
          const n = skippedWorkspaces.length;
          setError(
            `${n} ${n === 1 ? "workspace couldn't" : "workspaces couldn't"} be loaded. Reload the page to try again.`
          );
        }
        setWorkspaces(wsList);
      } catch (err) {
        console.error('Failed to load workspaces:', err);
        setError("Couldn't load your workspaces. Check your connection and reload the page.");
        setWorkspaces([]);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkspaces();
  }, [currentUser, workspacesContext]);

  // Fetch member counts for all workspaces
  const fetchAllMemberCounts = async (wsList) => {
    const { getTeamMemberCount } = await import('../../lib/supabaseService');
    const counts = {};
    await Promise.all(wsList.map(async (ws) => {
      try {
        const teamCount = await getTeamMemberCount(ws.id);
        // Everyone, the owner included, has a row in workspace_members.
        counts[ws.id] = teamCount;
      } catch {
        // Leave it out rather than show a number we don't know.
      }
    }));
    setMemberCounts(counts);
  };

  // Someone with a single workspace goes straight into it; there's nothing to
  // choose. "Switch workspace" asks for the list on purpose (?choose), since
  // that's also where another workspace is created. If opening fails, the
  // list shows with the error instead.
  // Read from the router, not window.location: after a client-side move the
  // new page renders before the address bar is updated.
  const searchParams = useSearchParams();
  const chooseAsked = Boolean(searchParams?.has('choose'));
  const [autoOpenFailed, setAutoOpenFailed] = useState(false);
  const autoOpenStarted = useRef(false);
  const autoOpen = !loading && !error && !chooseAsked && !autoOpenFailed && workspaces.length === 1;
  useEffect(() => {
    if (!autoOpen || autoOpenStarted.current) return;
    autoOpenStarted.current = true;
    setActiveWorkspace(workspaces[0].id)
      // Replace, so Back doesn't return here only to be sent in again.
      .then(() => navigate('/dashboard', { replace: true }))
      .catch(() => {
        setAutoOpenFailed(true);
        setError('Couldn’t open your workspace. Try again.');
      });
  }, [autoOpen, workspaces, setActiveWorkspace, navigate]);

  // Member counts are only needed when the list is shown.
  useEffect(() => {
    if (workspaces.length > 0 && !autoOpen) fetchAllMemberCounts(workspaces);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaces, autoOpen]);

  const handleCreateWorkspace = () => {
    navigate('/workspace/create');
  };

  const handleSelectWorkspace = async (workspace) => {
    setSelectingWorkspaceId(workspace.id);
    try {
      await setActiveWorkspace(workspace.id);
      navigate('/dashboard');
    } catch (err) {
      setError('Couldn’t open that workspace. Try again.');
    } finally {
      setSelectingWorkspaceId(null);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/auth/signin');
    } catch (error) {
      toast.error(error, "Couldn't sign you out.");
    } finally {
      setSigningOut(false);
    }
  };

  if (autoOpen) {
    return <AppShellSkeleton />;
  }

  if (loading) {
    return <WorkspaceSelectionSkeleton />;
  }

  const t = linearTokens;
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  return (
    <AuthLayout
      width={560}
      title={workspaces.length > 0 ? 'Choose a workspace' : 'You’re not in a workspace yet'}
      intro={
        workspaces.length === 0
          ? 'Start one for your company, or ask someone to invite you to theirs.'
          : currentUser?.email
          ? `Signed in as ${currentUser.email}.`
          : undefined
      }
      error={error}
      navItems={[{ label: signingOut ? 'Signing out…' : 'Sign out', onClick: handleSignOut, disabled: signingOut }]}
    >
      <Box>
        {workspaces.map((workspace) => {
          const count = memberCounts[workspace.id];
          const opening = selectingWorkspaceId === workspace.id;
          return (
            <Box
              key={workspace.id}
              component="button"
              type="button"
              disabled={Boolean(selectingWorkspaceId)}
              aria-busy={opening || undefined}
              onClick={() => handleSelectWorkspace(workspace)}
              sx={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) auto',
                alignItems: 'baseline',
                columnGap: 2,
                width: 'calc(100% + 32px)',
                mx: -2,
                px: 2,
                py: 1.5,
                border: 'none',
                borderRadius: t.radii.sm,
                bgcolor: opening ? t.colors.active : 'transparent',
                color: 'inherit',
                font: 'inherit',
                textAlign: 'left',
                cursor: 'pointer',
                transition: `background-color ${t.motion.fast} ease`,
                '@media (hover: hover)': { '&:hover:not(:disabled)': { bgcolor: t.colors.subtle } },
                '&:disabled': { cursor: 'default' },
                '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: t.typography.fontSize.body, letterSpacing: t.typography.tracking.body, color: t.colors.textPrimary, overflowWrap: 'anywhere' }}>
                  {workspace.companyName || 'Untitled workspace'}
                </Typography>
                {workspace.companyDescription && (
                  <Typography sx={{ mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {workspace.companyDescription}
                  </Typography>
                )}
              </Box>
              <Typography sx={{ fontSize: t.typography.fontSize.small, color: t.colors.textTertiary, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                {opening ? 'Opening…' : count !== undefined ? plural(count, 'person', 'people') : ''}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {workspaces.length > 0 ? (
        <TextButton onClick={handleCreateWorkspace} sx={{ mt: 2, ml: -1 }}>
          Create another workspace
        </TextButton>
      ) : (
        <Button onClick={handleCreateWorkspace} sx={{ ...primaryButtonSx, minHeight: 44, px: 3, fontSize: t.typography.fontSize.regular }}>
          Create a workspace
        </Button>
      )}
    </AuthLayout>
  );
};

export default WorkspaceSelection;

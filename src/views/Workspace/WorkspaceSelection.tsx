'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Divider,
  Sheet,
  List,
  ListItem,
  ListItemButton,
  AspectRatio,
  Stack,
  Avatar,
  CircularProgress
} from '@mui/joy';
import { useNavigate } from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

import { linearTokens } from '../../theme/linearTheme';
import { WorkspaceSelectionSkeleton } from '../../components/linear/ShimmerSkeleton';
import ConfirmDialog from '../../components/ConfirmDialog';
import { pressable } from '@/lib/a11y';

const WorkspaceSelection = () => {
  const navigate = useNavigate();
  const { currentUser, isCEO, signOut, setActiveWorkspace, workspaces: workspacesContext } = useAuth();
  const toast = useToast();
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, any>>({}); // { [workspaceId]: count }
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [selectingWorkspaceId, setSelectingWorkspaceId] = useState(null);

  // Sync with AuthContext's workspaces
  useEffect(() => {
    if (workspacesContext && Object.keys(workspacesContext).length > 0) {
      // Convert object to array of workspace cards
      const wsList = Object.entries(workspacesContext).map(([wsId, wsObj]) => ({ id: wsId, ...(wsObj as any) }));
      setWorkspaces(wsList);
      setLoading(false);
      setError('');
      // Fetch member counts for each workspace
      fetchAllMemberCounts(wsList);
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
        counts[ws.id] = teamCount + 1; // +1 for CEO
      } catch {
        counts[ws.id] = 1; // fallback
      }
    }));
    setMemberCounts(counts);
  };

  // Refetch member counts if workspaces change
  useEffect(() => {
    if (workspaces.length > 0) fetchAllMemberCounts(workspaces);
  }, [workspaces]);

  const handleCreateWorkspace = () => {
    navigate('/workspace/create');
  };

  const handleSelectWorkspace = async (workspace) => {
    setSelectingWorkspaceId(workspace.id);
    setSelectedWorkspace(workspace);
    try {
      await setActiveWorkspace(workspace.id);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to select workspace.');
    } finally {
      setSelectingWorkspaceId(null);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setSignOutConfirmOpen(false);
      navigate('/auth/signin');
    } catch (error) {
      toast.error(error, "Couldn't sign you out.");
    } finally {
      setSigningOut(false);
    }
  };

  // Generate initials for avatar
  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  if (loading) {
    return <WorkspaceSelectionSkeleton />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#08090a',
        position: 'relative',
        overflow: 'hidden',
        p: { xs: 3, sm: 2, md: 0 },
        fontFamily: linearTokens.typography.fontFamily,
      }}
    >
      {/* Overlay spinner when selecting workspace */}
      {selectingWorkspaceId && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            bgcolor: 'rgba(20,20,20,0.65)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CircularProgress size="lg" color="primary" thickness={3} />
        </Box>
      )}
      {/* Header */}
      <Sheet
        sx={{
          px: 2,
          py: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          bgcolor: 'transparent',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography level="h3" sx={{ fontWeight: 'bold' }}>
          CEODesk
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar
              variant="soft"
              color={isCEO() ? 'warning' : 'primary'}
              sx={{ 
                width: 36, 
                height: 36,
                ...(isCEO() && {
                  border: '2px solid',
                  borderColor: 'warning.500',
                })
              }}
            >
              {currentUser?.name ? getInitials(currentUser.name) : '?'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography level="title-sm" sx={{ fontWeight: 'md' }}>
                {currentUser?.name || 'User'}
              </Typography>
              <Typography level="body-xs" sx={{ color: 'text.tertiary' }}>
                {isCEO() ? 'CEO' : (currentUser?.role || 'Employee')}
              </Typography>
            </Box>
          </Box>
          
          <Button 
            variant="outlined" 
            color="neutral" 
            size="sm"
            onClick={() => setSignOutConfirmOpen(true)}
          >
            Sign Out
          </Button>
        </Box>
      </Sheet>

      {/* Main Content (Frameless Linear Canvas) */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2.5, md: 4 }
      }}>
        <Container 
          maxWidth="md" 
          sx={{ 
            display: 'flex', 
            flexDirection: 'column',
            width: '100%',
          }}
        >
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Typography
              sx={{
                fontSize: '24px',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: '#f7f8f8',
                mb: 0.5,
              }}
            >
              Your workspaces
            </Typography>
            <Typography sx={{ color: '#8a8f98', fontSize: '13px' }}>
              Select a workspace or create a new one to continue
            </Typography>
          </Box>

          <Grid container spacing={2}>
            {workspaces.map((workspace) => (
              <Grid key={workspace.id} xs={12} sm={6} md={4}>
                <Box {...pressable()}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                    borderRadius: '10px',
                    border: '0.5px solid rgba(255, 255, 255, 0.12)',
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    cursor: 'pointer',
                    transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                      bgcolor: 'rgba(255, 255, 255, 0.06)',
                      transform: 'translateY(-2px)',
                    },
                    '&:active': {
                      transform: 'scale(0.98)',
                    }
                  }}
                  onClick={() => handleSelectWorkspace(workspace)}
                >
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      bgcolor: '#141517',
                      border: '0.5px solid rgba(255, 255, 255, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                    }}
                  >
                    <Typography sx={{ color: '#ffffff', fontWeight: 600, fontSize: '16px' }}>
                      {getInitials(workspace.companyName || 'Workspace')}
                    </Typography>
                  </Box>
                  <Typography sx={{ mb: 0.5, textAlign: 'center', color: '#f7f8f8', fontWeight: 600, fontSize: '15px' }}>
                    {workspace.companyName || 'Untitled Workspace'}
                  </Typography>
                  <Typography sx={{ mb: 2, color: '#8a8f98', fontSize: '12px', textAlign: 'center', minHeight: 18 }}>
                    {workspace.companyDescription || 'No description provided.'}
                  </Typography>
                  <Typography sx={{ color: '#6f6e77', fontSize: '11px' }}>
                    {(memberCounts[workspace.id] !== undefined ? memberCounts[workspace.id] : '...')} member{(memberCounts[workspace.id] === 1 ? '' : 's')}
                  </Typography>
                </Box>
              </Grid>
            ))}

            <Grid xs={12} sm={6} md={4}>
              <Box {...pressable()}
                sx={{
                  height: '100%',
                  minHeight: 180,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 3,
                  borderRadius: '10px',
                  border: '0.5px dashed rgba(255, 255, 255, 0.18)',
                  bgcolor: 'rgba(255, 255, 255, 0.015)',
                  cursor: 'pointer',
                  transition: 'all 0.16s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  '&:hover': {
                    borderColor: 'rgba(255, 255, 255, 0.4)',
                    bgcolor: 'rgba(255, 255, 255, 0.04)',
                    transform: 'translateY(-2px)',
                  },
                  '&:active': {
                    transform: 'scale(0.98)',
                  }
                }}
                onClick={handleCreateWorkspace}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    bgcolor: '#141517',
                    border: '0.5px solid rgba(255, 255, 255, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 1.5,
                  }}
                >
                  <Typography sx={{ color: '#f7f8f8', fontSize: '20px', lineHeight: 1 }}>+</Typography>
                </Box>
                <Typography sx={{ mb: 0.5, color: '#f7f8f8', fontWeight: 600, fontSize: '14px' }}>
                  Create Workspace
                </Typography>
                <Typography sx={{ color: '#8a8f98', fontSize: '12px', textAlign: 'center' }}>
                  Set up a new company workspace
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          py: 2.5,
          display: 'flex',
          justifyContent: 'center',
          bgcolor: 'transparent',
        }}
      >
        <Typography sx={{ color: '#6f6e77', fontSize: '11px' }}>
          © {new Date().getFullYear()} CEODesk. All rights reserved.
        </Typography>
      </Box>

      <ConfirmDialog
        open={signOutConfirmOpen}
        title="Sign out?"
        confirmLabel="Sign out"
        busyLabel="Signing out…"
        busy={signingOut}
        onConfirm={handleSignOut}
        onCancel={() => !signingOut && setSignOutConfirmOpen(false)}
      >
        Are you sure you want to sign out of CEODesk?
      </ConfirmDialog>
    </Box>
  );
};

export default WorkspaceSelection;

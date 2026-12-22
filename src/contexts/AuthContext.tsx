'use client';

import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import {
  signOutUser,
  subscribeToAuthChanges,
  getUserWorkspaces,
  joinWorkspace,
  getWorkspaceDetails,
  getUserProfile
} from '../lib/supabaseService';
import { resolveWorkspaceRole, getWorkspaceAccess, isWorkspaceOwner } from '../lib/permissions';
import { resolveTimeZone } from '../lib/dates';
import { clearSessionCache } from '../lib/sessionCache';

/** setActiveWorkspace's error code when the workspace is gone or not the person's. */
export const WORKSPACE_GONE = 'WORKSPACE_GONE';

// Create the auth context
const AuthContext = createContext<any>({});

// Custom hook to use the auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

// Provider component that wraps the app and makes auth object available to any child component that calls useAuth()
export function AuthProvider({ children }: { children?: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [workspaces, setWorkspaces] = useState<any>({});
  const [currentWorkspace, setCurrentWorkspace] = useState<any>(null);
  const [error, setError] = useState('');

  const hydratedUserIdRef = React.useRef<string | null>(null);

  // Listen for auth state changes when component mounts
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (user, event) => {
      // Never re-fetch or flash loading spinner on background token refresh
      // or redundant focus events for the already-hydrated user.
      const incomingUid = user ? (user.id || user.uid) : null;
      if (
        incomingUid &&
        hydratedUserIdRef.current === incomingUid &&
        (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' || event === 'USER_UPDATED')
      ) {
        return;
      }

      if (!incomingUid) {
        hydratedUserIdRef.current = null;
        clearSessionCache();
        setCurrentUser(null);
        setUserProfile(null);
        setWorkspaces({});
        setCurrentWorkspace(null);
        setLoading(false);
        return;
      }

      if (!hydratedUserIdRef.current) {
        setLoading(true);
      }

      if (user) {
        try {
          const uid = incomingUid;
          hydratedUserIdRef.current = uid;

          // Verify the session is still valid on Supabase Auth server (handles deleted/revoked users)
          const { supabase } = await import('../lib/supabaseClient');
          const { data: serverUserCheck, error: serverUserErr } = await supabase.auth.getUser();
          if (serverUserErr || !serverUserCheck?.user) {
            hydratedUserIdRef.current = null;
            clearSessionCache();
            await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
            setCurrentUser(null);
            setUserProfile(null);
            setWorkspaces({});
            setCurrentWorkspace(null);
            setLoading(false);
            return;
          }

          const [profile, userWorkspaces] = await Promise.all([
            getUserProfile(uid),
            getUserWorkspaces(uid),
          ]);
          setWorkspaces(userWorkspaces);

          // Restore active workspace across /dashboard refreshes
          if (!currentWorkspace && userWorkspaces) {
            const wsIds = Object.keys(userWorkspaces);
            const savedWsId = typeof window !== 'undefined' ? window.sessionStorage.getItem('lastWorkspaceId') : null;
            const targetWsId = (savedWsId && userWorkspaces[savedWsId]) ? savedWsId : (wsIds.length === 1 ? wsIds[0] : null);
            if (targetWsId) {
              getWorkspaceDetails(targetWsId)
                .then((details) => details && setCurrentWorkspace(details))
                .catch(() => {});
            }
          }

          const firstName = profile?.first_name || user.user_metadata?.first_name || '';
          const lastName = profile?.last_name || user.user_metadata?.last_name || '';
          // The name people set in CEODesk wins over the one from their Google account,
          // so the nav shows the same name teammates see.
          const profileName = `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim();
          const fullName = profileName || profile?.name || user.user_metadata?.name || user.user_metadata?.full_name || ((firstName && lastName)
            ? `${firstName} ${lastName}`.trim()
            : (firstName || lastName || user.email?.split('@')[0] || 'User'));
          const jobTitle = profile?.job_title || user.user_metadata?.job_title || '';
          const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url || user.user_metadata?.picture || '';

          setUserProfile({
            ...(profile || {}),
            firstname: firstName,
            lastname: lastName,
            name: fullName,
            job_title: jobTitle,
            avatar_url: avatarUrl,
            email: user.email
          });

          const mergedUser = {
            ...user,
            uid,
            id: uid,
            email: user.email,
            name: fullName,
            firstname: firstName,
            lastname: lastName,
            jobTitle: jobTitle,
            avatarUrl: avatarUrl,
            role: jobTitle,
            permissions: []
          };
          setCurrentUser(mergedUser);
        } catch (err) {
          console.error('Error fetching user data:', err);
          const uid = user.id || user.uid;
          setCurrentUser({
            ...user,
            uid,
            id: uid,
            name: user.email?.split('@')[0] || 'User',
            role: 'Employee',
          });
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setWorkspaces({});
        setCurrentWorkspace(null);
      }
      setLoading(false);
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Update currentUser.role (job title) when workspace changes
  useEffect(() => {
    if (!currentUser) return;
    let userRole = 'Employee';
    if (currentWorkspace && workspaces && workspaces[currentWorkspace.id]?.UsersTitle) {
      userRole = workspaces[currentWorkspace.id].UsersTitle;
    } else if (workspaces && Object.values(workspaces).length > 0) {
      userRole = (Object.values(workspaces)[0] as any)?.UsersTitle || 'Employee';
    }
    if (currentUser.role !== userRole) {
      setCurrentUser(prev => prev ? ({ ...prev, role: userRole }) : null);
    }
  }, [currentWorkspace, workspaces]);

  // Sign out function
  const signOut = async () => {
    try {
      hydratedUserIdRef.current = null;
      clearSessionCache();
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem('lastWorkspaceId');
      }
      await signOutUser();
      return true;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  // Set current workspace
  const setActiveWorkspace = async (workspaceId: any) => {
    try {
      if (!workspaceId) return;
      const workspaceDetails = await getWorkspaceDetails(workspaceId);
      if (!workspaceDetails) {
        // The workspace was deleted, or this person isn't in it (an old link or
        // tab). Forget it, so the app doesn't keep trying to open it.
        if (typeof window !== 'undefined' && window.sessionStorage.getItem('lastWorkspaceId') === String(workspaceId)) {
          window.sessionStorage.removeItem('lastWorkspaceId');
        }
        const gone: any = new Error('This workspace no longer exists, or you’re not a member of it.');
        gone.code = WORKSPACE_GONE;
        throw gone;
      }
      setCurrentWorkspace(workspaceDetails);
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('lastWorkspaceId', String(workspaceId));
      }
      
      const uid = currentUser?.id || currentUser?.uid;
      if (uid && workspaceDetails) {
        let freshWorkspaces = await getUserWorkspaces(uid).catch(() => workspaces || {});
        const existingMembership = freshWorkspaces?.[workspaceId];
        const isOwner = isWorkspaceOwner(workspaceDetails, uid);
        // Only the CEO or creator can restore their own missing membership row.
        // Everyone else joins through an invitation (accept_workspace_invitation).
        if (!existingMembership && isOwner) {
          const savedTitle = userProfile?.job_title || currentUser?.user_metadata?.job_title;
          let userTitle: string;
          let explicitRole: 'ceo' | 'admin';
          if (workspaceDetails.CeoUid === uid) {
            userTitle = savedTitle || 'CEO';
            explicitRole = 'ceo';
          } else {
            userTitle = savedTitle || 'Admin';
            explicitRole = 'admin';
          }
          try {
            await joinWorkspace(uid, workspaceId, userTitle, explicitRole);
            freshWorkspaces = await getUserWorkspaces(uid).catch(() => freshWorkspaces);
          } catch (err) {
            // Already joined or non-fatal
          }
        }
        // Always refresh workspaces map so capabilities & sidebar resolve immediately without reload
        setWorkspaces(freshWorkspaces);
      }
      
      return workspaceDetails;
    } catch (error: any) {
      if (error?.code !== WORKSPACE_GONE) {
        console.error('Error setting active workspace:', error?.message || error?.code || error);
      }
      throw error;
    }
  };

  const updateUserProfile = async (profileData: { name?: string; firstName?: string; lastName?: string; jobTitle?: string; avatarUrl?: string }) => {
    try {
      const uid = currentUser?.id || currentUser?.uid;
      if (!uid) throw new Error('No user is currently signed in');

      // 1. Persist to Supabase (profiles table + auth.users metadata)
      const { updateProfile } = await import('../lib/supabaseService');
      const updatedProfile = await updateProfile(uid, {
        ...profileData,
        email: currentUser?.email
      });

      // 2. Parse name parts
      let fName = profileData.firstName;
      let lName = profileData.lastName;
      if (profileData.name !== undefined) {
        const parts = profileData.name.trim().split(' ');
        fName = parts[0] || '';
        lName = parts.slice(1).join(' ') || '';
      }
      const fullName = profileData.name || ((fName && lName) ? `${fName} ${lName}` : (fName || currentUser?.name || 'User'));
      const finalJobTitle = profileData.jobTitle || userProfile?.job_title || currentUser?.role || 'Software engineer';

      // 3. Update React state in AuthContext
      const newProfile = {
        ...(userProfile || {}),
        ...(updatedProfile || {}),
        id: uid,
        first_name: fName !== undefined ? fName : (userProfile?.first_name || ''),
        last_name: lName !== undefined ? lName : (userProfile?.last_name || ''),
        name: fullName,
        job_title: finalJobTitle,
        email: currentUser?.email || userProfile?.email || '',
      };
      setUserProfile(newProfile);

      setCurrentUser((prev: any) => prev ? ({
        ...prev,
        name: fullName,
        firstname: fName !== undefined ? fName : prev.firstname,
        lastname: lName !== undefined ? lName : prev.lastname,
        jobTitle: finalJobTitle,
        avatarUrl: profileData.avatarUrl !== undefined ? profileData.avatarUrl : prev.avatarUrl,
        role: finalJobTitle,
      }) : null);

      return newProfile;
    } catch (err) {
      console.error('Error updating user profile in AuthContext:', err);
      throw err;
    }
  };

  const hasPermission = (permission) => {
    if (!currentUser || !currentUser.permissions) return false;
    return currentUser.permissions.includes(permission);
  };

  const isCEO = () => {
    if (!currentUser) return false;
    const uid = currentUser.id || currentUser.uid;
    if (currentWorkspace && currentWorkspace.CeoUid === uid) {
      return true;
    }
    const wsRole = currentWorkspace?.id ? workspaces?.[currentWorkspace.id]?.role : null;
    if (wsRole === 'ceo') return true;
    return currentUser.role === 'CEO';
  };
  
  const workspaceRole = resolveWorkspaceRole(currentUser, currentWorkspace, workspaces);
  const activeUid = currentUser?.id || currentUser?.uid || null;
  const activeEntry = currentWorkspace?.id ? workspaces?.[currentWorkspace.id] : null;
  const leadIdsKey = (activeEntry?.leadDepartmentIds || []).join(',');
  const capabilities = useMemo(
    () =>
      getWorkspaceAccess(workspaceRole, {
        uid: activeUid,
        workspace: { ...activeEntry, ...currentWorkspace },
        leadDepartmentIds: leadIdsKey ? leadIdsKey.split(',') : [],
      }),
    // Recompute only when the inputs that decide access change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [workspaceRole, activeUid, currentWorkspace?.id, currentWorkspace?.masterAdminUid, currentWorkspace?.CeoUid, activeEntry?.masterAdminUid, leadIdsKey]
  );

  // Calendar days (EOD reports, "yesterday") follow the person's own time zone.
  const timeZone = useMemo(() => resolveTimeZone(userProfile?.timezone), [userProfile?.timezone]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        userProfile,
        setUserProfile,
        updateUserProfile,
        loading,
        error,
        workspaces,
        currentWorkspace,
        signOut,
        setActiveWorkspace,
        hasPermission,
        isCEO,
        workspaceRole,
        capabilities,
        timeZone,
        setWorkspaces
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

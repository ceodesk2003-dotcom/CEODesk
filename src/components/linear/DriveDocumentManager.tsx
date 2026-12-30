'use client';

import { PersonChip } from '../ui/People';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dropdown,
  Input,
  ListDivider,
  Menu,
  MenuButton,
  MenuItem,
  Modal,
  ModalDialog,
  Option,
  Select,
  Tooltip,
  Typography,
} from '@mui/joy';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { getDepartments, getProjects } from '../../lib/supabaseService';
import { getWorkspaceCache, setWorkspaceCacheField } from '../../lib/sessionCache';

/** How long the Docs page trusts what it loaded before checking again. */
const DRIVE_FRESH_MS = 2 * 60 * 1000;
import { linearTokens, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import EmptyState from '../ui/EmptyState';
import { ListRowsSkeleton, ShimmerBox } from './ShimmerSkeleton';
import { readJson, isAbortError } from '@/lib/utils';
import ConfirmDialog, { ConfirmTarget } from '../ConfirmDialog';
import AddDriveLinkModal from './drive/AddDriveLinkModal';
import MoveDocumentModal from './drive/MoveDocumentModal';

import {
  extractDriveResourceId,
  formatBytes,
  formatDate,
  getFileTypeMeta,
  getFileTypeIcon,
  godsEyeCanRead,
  type DocumentVisibility,
  type DriveDocumentManagerProps,
  type LinkedDriveItem,
  type DriveFileEntry,
  type BreadcrumbNode,
} from './drive/driveShared';

export type { DocumentVisibility } from './drive/driveShared';

import { forgetLinkedDocs } from '../../lib/linkedDocs';
import { addDemoVisitDoc, isVisitDocId, removeDemoVisitDoc, updateDemoVisitDoc, useDemoVisitDocs } from '../../lib/demoDocsVisit';

export const DriveDocumentManager: React.FC<DriveDocumentManagerProps> = ({
  departments: departmentsProp,
  projects: projectsProp,
  members: membersProp,
  activeDepartment: activeDepartmentProp,
  activeProject: activeProjectProp,
  highlightDocName = null,
  highlightDocId = null,
  onHighlightShown,
}) => {
  const { currentUser: user, currentWorkspace } = useAuth();
  const workspaceId = currentWorkspace?.id || 'default';
  const currentUserId: string | undefined = user?.id || user?.uid;
  // The demo company: its docs are shared by every visitor, so they can only be
  // opened; docs a visitor adds stay in their browser (see lib/demoDocsVisit).
  const isDemo = Boolean(currentWorkspace?.isDemo);
  const visitDocs = useDemoVisitDocs(isDemo);

  // What this page showed a moment ago, if anything (kept in sessionCache).
  const [cachedDrive] = useState(() => (workspaceId !== 'default' ? getWorkspaceCache(workspaceId).drive : undefined));
  const [loading, setLoading] = useState(!cachedDrive);
  const [folderLoading, setFolderLoading] = useState(false);
  const highlightedDocRef = useRef<HTMLDivElement | null>(null);
  // Google Drive connection is turned off (2026-12-17): Docs keeps links to Drive
  // files, and GodsEye reads only the ones their uploader chooses.
  // const [connected, setConnected] = useState(cachedDrive?.connected ?? false);
  // const [googleEmail, setGoogleEmail] = useState<string | null>(cachedDrive?.googleEmail ?? null);
  // const [accessToken, setAccessToken] = useState<string | null>(cachedDrive?.accessToken ?? null);
  const [savedLinks, setLinks] = useState<LinkedDriveItem[]>(cachedDrive?.links ?? []);
  const links = useMemo(() => (visitDocs.length ? [...savedLinks, ...visitDocs] : savedLinks), [savedLinks, visitDocs]);
  // Mentions in chats and tasks reuse this list; when it changes, let them fetch it again.
  useEffect(() => forgetLinkedDocs(workspaceId), [links, workspaceId]);

  useEffect(() => {
    if ((!highlightDocName && !highlightDocId) || loading) return;
    const t = setTimeout(() => {
      if (highlightedDocRef.current) {
        highlightedDocRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        onHighlightShown?.();
      }
    }, 80);
    return () => clearTimeout(t);
  }, [highlightDocName, highlightDocId, loading, links, onHighlightShown]);
  const [folderItems, setFolderItems] = useState<DriveFileEntry[]>([]);
  const [folderRestricted, setFolderRestricted] = useState(false);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbNode[]>([
    { id: null, name: 'Linked Google Drive' },
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  // const [uploading, setUploading] = useState(false);
  // const [linkingItems, setLinkingItems] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // User's department IDs, project IDs, and admin privileges
  const [userDepartmentIds, setUserDepartmentIds] = useState<string[]>(cachedDrive?.userDepartmentIds ?? []);
  const [userProjectIds, setUserProjectIds] = useState<string[]>(cachedDrive?.userProjectIds ?? []);
  const [isWorkspaceAdmin, setIsWorkspaceAdmin] = useState(cachedDrive?.isAdmin ?? false);

  // Teams & Projects Lists (props or auto-fetched)
  const [departmentsList, setDepartmentsList] = useState<any[]>(departmentsProp || []);
  const [projectsList, setProjectsList] = useState<any[]>(projectsProp || []);

  // Structure Tabs: Company Storage vs Teams vs Projects
  const [structureTab, setStructureTab] = useState<'company' | 'teams' | 'projects'>('company');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('all');
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>('all');

  // Modals
  // const [newFolderOpen, setNewFolderOpen] = useState(false);
  // const [newFolderName, setNewFolderName] = useState('');
  // const [creatingFolder, setCreatingFolder] = useState(false);
  const [previewItem, setPreviewItem] = useState<DriveFileEntry | null>(null);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<DriveFileEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  // const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);
  // const [disconnecting, setDisconnecting] = useState(false);

  // Move / Categorize / Permissions Modal
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [moveTarget, setMoveTarget] = useState<DriveFileEntry | null>(null);

  // Add Link Modal
  const [addLinkOpen, setAddLinkOpen] = useState(false);

  // const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [aiDocsByRef, setAiDocsByRef] = useState<
    Record<
      string,
      {
        id: string;
        indexing_status: 'not_indexed' | 'processing' | 'indexed' | 'failed';
        total_pages?: number;
        error_message?: string | null;
      }
    >
  >(cachedDrive?.aiDocsByRef ?? {});
  const [indexingDocId, setIndexingDocId] = useState<string | null>(null);
  const currentFolder = breadcrumbs[breadcrumbs.length - 1];
  const activeFolderId = currentFolder?.id || null;

  // Sync / fetch departments & projects
  useEffect(() => {
    // The shell's lists are live; only fetch when used without them.
    if (departmentsProp) {
      setDepartmentsList(departmentsProp);
    } else if (workspaceId && workspaceId !== 'default') {
      getDepartments(workspaceId)
        .then((res) => {
          if (Array.isArray(res)) setDepartmentsList(res);
        })
        .catch(() => {});
    }
  }, [departmentsProp, workspaceId]);

  useEffect(() => {
    // The shell's lists are live; only fetch when used without them.
    if (projectsProp) {
      setProjectsList(projectsProp);
    } else if (workspaceId && workspaceId !== 'default') {
      getProjects(workspaceId)
        .then((res) => {
          if (Array.isArray(res)) setProjectsList(res);
        })
        .catch(() => {});
    }
  }, [projectsProp, workspaceId]);

  // Cross-reference membersProp to detect user's department IDs and admin status
  useEffect(() => {
    if (membersProp && membersProp.length > 0 && currentUserId) {
      const me = membersProp.find(
        (m: any) => m.uid === currentUserId || m.id === currentUserId || m.email === user?.email
      );
      if (me) {
        const depts = [
          me.departmentId,
          ...(Array.isArray(me.departmentIds) ? me.departmentIds : []),
        ].filter(Boolean);
        if (depts.length > 0) {
          setUserDepartmentIds((prev) => Array.from(new Set([...prev, ...depts])));
        }
        if (me.role === 'owner' || me.role === 'ceo') {
          setIsWorkspaceAdmin(true);
        }
      }
    }
  }, [membersProp, currentUserId, user?.email]);

  // Option A Filtering:
  // - myDepartments: only departments the user belongs to (unless workspace admin)
  const myDepartments = useMemo(() => {
    if (isWorkspaceAdmin) return departmentsList;
    if (userDepartmentIds.length === 0) return [];
    return departmentsList.filter((dept) => userDepartmentIds.includes(dept.id));
  }, [departmentsList, userDepartmentIds, isWorkspaceAdmin]);

  // - myProjects: projects the user is on or leads, or that belong to a team they lead
  //   (the server's userProjectIds already holds that rule; unless workspace admin)
  const myProjects = useMemo(() => {
    if (isWorkspaceAdmin) return projectsList;
    return projectsList.filter(
      (proj) =>
        userProjectIds.includes(proj.id) ||
        (Array.isArray(proj.memberIds) && proj.memberIds.includes(currentUserId))
    );
  }, [projectsList, userProjectIds, currentUserId, isWorkspaceAdmin]);

  // Sync initial filter from props if active department or project is active
  useEffect(() => {
    if (activeDepartmentProp?.id) {
      setSelectedTeamFilter(activeDepartmentProp.id);
    }
  }, [activeDepartmentProp]);

  useEffect(() => {
    if (activeProjectProp?.id) {
      setSelectedProjectFilter(activeProjectProp.id);
    }
  }, [activeProjectProp]);

  // Opened to point out one doc (from a mention or GodsEye): show the whole list,
  // so a team filter, a search or an open folder can't hide it.
  useEffect(() => {
    if (!highlightDocId && !highlightDocName) return;
    setSelectedTeamFilter('all');
    setSelectedProjectFilter('all');
    setSearchQuery('');
    setBreadcrumbs([{ id: null, name: 'Linked Google Drive' }]);
  }, [highlightDocId, highlightDocName]);


  // Auto-dismiss success message after 4.5 seconds
  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(null), 4500);
    return () => clearTimeout(timer);
  }, [successMsg]);

  const getAuthHeaders = useCallback(async (contentType?: string) => {
    const headers: Record<string, string> = {};
    if (contentType) headers['Content-Type'] = contentType;
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
    } catch {
      // fallback
    }
    return headers;
  }, []);

  // Only the most recent status/folder request may update the screen.
  // A newer call (or leaving the page) cancels the older one.
  const statusRequestRef = useRef<AbortController | null>(null);
  const folderRequestRef = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      statusRequestRef.current?.abort();
      folderRequestRef.current?.abort();
    },
    []
  );

  const loadStatus = useCallback(async (options?: { silent?: boolean }) => {
    // Wait for the real workspace; the API only answers for a workspace you belong to.
    if (!workspaceId || workspaceId === 'default') return;
    statusRequestRef.current?.abort();
    const request = new AbortController();
    statusRequestRef.current = request;
    const { signal } = request;

    if (!options?.silent) {
      setLoading(true);
    }
    setErrorMsg(null);
    try {
      const headers = await getAuthHeaders();
      if (signal.aborted) return;
      const res = await fetch(
        `/api/google-drive/status?workspaceId=${encodeURIComponent(workspaceId)}`,
        { headers, credentials: 'include', cache: 'no-store', signal }
      );
      const data = await readJson(res);
      if (signal.aborted) return;
      if (!res.ok) throw new Error(data.error || "Couldn't load your documents. Reload to try again.");
      // setConnected(Boolean(data.connected));
      // setGoogleEmail(data.googleEmail || null);
      // setAccessToken(data.accessToken || null);
      setLinks(Array.isArray(data.links) ? data.links : []);
      const snapshot = {
        loadedAt: Date.now(),
        // connected: Boolean(data.connected),
        // googleEmail: data.googleEmail || null,
        // accessToken: data.accessToken || null,
        links: Array.isArray(data.links) ? data.links : [],
        userDepartmentIds: Array.isArray(data.userDepartmentIds) ? data.userDepartmentIds : [],
        userProjectIds: Array.isArray(data.userProjectIds) ? data.userProjectIds : [],
        isAdmin: typeof data.isAdmin === 'boolean' ? data.isAdmin : null,
        aiDocsByRef: getWorkspaceCache(workspaceId).drive?.aiDocsByRef || {},
      };
      setWorkspaceCacheField(workspaceId, 'drive', snapshot);

      if (Array.isArray(data.userDepartmentIds) && data.userDepartmentIds.length > 0) {
        setUserDepartmentIds((prev) => Array.from(new Set([...prev, ...data.userDepartmentIds])));
      }
      if (Array.isArray(data.userProjectIds) && data.userProjectIds.length > 0) {
        setUserProjectIds((prev) => Array.from(new Set([...prev, ...data.userProjectIds])));
      }
      if (typeof data.isAdmin === 'boolean') {
        setIsWorkspaceAdmin(data.isAdmin);
      }

      // What GodsEye has read comes in the same answer; ask separately only if it didn't.
      let aiDocuments: any[] | null = Array.isArray(data.aiDocuments) ? data.aiDocuments : null;
      if (!aiDocuments) {
        // The list is ready: show it now, GodsEye's status follows.
        if (statusRequestRef.current === request) setLoading(false);
        try {
          const aiRes = await fetch(
            `/api/ai/ingest?workspaceId=${encodeURIComponent(workspaceId)}`,
            { headers, credentials: 'include', cache: 'no-store', signal }
          );
          if (aiRes.ok) {
            const aiData = await readJson(aiRes);
            if (signal.aborted) return;
            aiDocuments = aiData.documents || [];
          }
        } catch {
          // Non-fatal if AI tables not yet queried
        }
      }
      if (aiDocuments) {
        const map: Record<string, any> = {};
        aiDocuments.forEach((d: any) => {
          if (d.source_ref) map[d.source_ref] = d;
          if (d.document_name) map[`name:${d.document_name}`] = d;
        });
        setAiDocsByRef(map);
        snapshot.aiDocsByRef = map;
        setWorkspaceCacheField(workspaceId, 'drive', snapshot);
      }
    } catch (err: any) {
      if (signal.aborted || isAbortError(err)) return;
      setErrorMsg(err?.message || "Couldn't load your documents. Reload to try again.");
    } finally {
      if (statusRequestRef.current === request) setLoading(false);
    }
  }, [workspaceId, getAuthHeaders]);

  // A folder opens through its linked folder: the link, then each folder from it down.
  const loadFolderContents = useCallback(
    async (linkId: string, path: string[]) => {
      folderRequestRef.current?.abort();
      const request = new AbortController();
      folderRequestRef.current = request;
      const { signal } = request;

      setFolderLoading(true);
      setFolderRestricted(false);
      setErrorMsg(null);
      try {
        const headers = await getAuthHeaders();
        if (signal.aborted) return;
        const res = await fetch(
          `/api/google-drive/files?${new URLSearchParams({ linkId, path: path.join(',') }).toString()}`,
          { headers, credentials: 'include', cache: 'no-store', signal }
        );
        const data = await readJson(res);
        if (signal.aborted) return;
        if (!res.ok) throw new Error(data.error || "Couldn't open this folder. Try again.");
        setFolderItems(Array.isArray(data.files) ? data.files : []);
        setFolderRestricted(Boolean(data.isRestricted));
      } catch (err: any) {
        if (signal.aborted || isAbortError(err)) return;
        setErrorMsg(err?.message || "Couldn't open this folder. Try again.");
      } finally {
        if (folderRequestRef.current === request) setFolderLoading(false);
      }
    },
    [getAuthHeaders]
  );

  // Coming back within a couple of minutes shows what was loaded and asks for
  // nothing. Older, or with a document still being indexed, it refreshes
  // quietly behind what's shown.
  useEffect(() => {
    if (workspaceId === 'default') return;
    const cached = getWorkspaceCache(workspaceId).drive;
    if (!cached) {
      loadStatus();
      return;
    }
    const indexing = Object.values(cached.aiDocsByRef).some((d: any) => d?.indexing_status === 'processing');
    if (indexing || Date.now() - cached.loadedAt > DRIVE_FRESH_MS) loadStatus({ silent: true });
  }, [loadStatus, workspaceId]);

  // Back on this tab after a while: check for new and changed documents
  // quietly, so there's no Refresh button to press.
  useEffect(() => {
    if (workspaceId === 'default' || activeFolderId) return;
    const onReturn = () => {
      if (document.visibilityState !== 'visible') return;
      const cached = getWorkspaceCache(workspaceId).drive;
      if (!cached || Date.now() - cached.loadedAt > 30 * 1000) loadStatus({ silent: true });
    };
    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [loadStatus, workspaceId, activeFolderId]);

  // Changes made on this page (removing a link, indexing) are
  // kept too, so the next visit doesn't show the old state.
  useEffect(() => {
    if (loading || workspaceId === 'default') return;
    const cached = getWorkspaceCache(workspaceId).drive;
    if (!cached) return;
    setWorkspaceCacheField(workspaceId, 'drive', {
      ...cached,
      // Only what is saved: a demo visitor's own docs come from their tab, not the cache.
      links: savedLinks,
      aiDocsByRef,
    });
  }, [loading, workspaceId, savedLinks, aiDocsByRef]);

  // The return from connecting Google Drive; connecting is turned off.
//   useEffect(() => {
//     if (typeof window !== 'undefined' && window.location.search.includes('drive=')) {
//       const params = new URLSearchParams(window.location.search);
//       const isConnected = params.get('drive') === 'connected';
//       params.delete('drive');
//       const search = params.toString();
//       const cleanUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname;
//       window.history.replaceState({}, '', cleanUrl);
//       if (isConnected) {
//         setSuccessMsg('✓ Google Drive connected successfully!');
//       }
//     }
//   }, []);

  const folderLinkId = breadcrumbs[1]?.linkId || '';
  const folderPath = breadcrumbs.slice(1).map((b) => b.id).filter(Boolean).join(',');
  useEffect(() => {
    if (activeFolderId && folderLinkId && folderPath) {
      loadFolderContents(folderLinkId, folderPath.split(','));
    }
  }, [activeFolderId, folderLinkId, folderPath, loadFolderContents]);

  // Connecting, disconnecting, the Drive picker, uploading to Drive and new
  // folders all used the Google Drive connection, which is turned off.
//   const handleConnectDrive = () => {
//     const returnTo =
//       typeof window !== 'undefined'
//         ? `${window.location.pathname}?view=documents`
//         : '/dashboard?view=documents';
//     window.location.href = `/api/google-drive/auth?returnTo=${encodeURIComponent(returnTo)}`;
//   };
//
//   const handleDisconnectDrive = async () => {
//     setErrorMsg(null);
//     setDisconnecting(true);
//     try {
//       const headers = await getAuthHeaders();
//       const res = await fetch('/api/google-drive/status', {
//         method: 'DELETE',
//         headers,
//         credentials: 'include',
//       });
//       if (!res.ok) throw new Error('Failed to disconnect Google Drive.');
//       setConnected(false);
//       setAccessToken(null);
//       setGoogleEmail(null);
//       setBreadcrumbs([{ id: null, name: 'Linked Google Drive' }]);
//       setSuccessMsg('Google Drive disconnected.');
//     } catch (err: any) {
//       setErrorMsg("Couldn't disconnect Google Drive. Try again.");
//     } finally {
//       setDisconnecting(false);
//       setConfirmDisconnectOpen(false);
//     }
//   };
//
//   const loadGooglePickerScript = (): Promise<void> =>
//     new Promise((resolve, reject) => {
//       if (typeof window === 'undefined') return reject(new Error('No window'));
//       if (window.google?.picker) return resolve();
//
//       const existing = document.getElementById('google-api-script');
//       if (existing) {
//         existing.addEventListener('load', () => {
//           window.gapi?.load('picker', () => resolve());
//         });
//         return;
//       }
//
//       const script = document.createElement('script');
//       script.id = 'google-api-script';
//       script.src = 'https://apis.google.com/js/api.js';
//       script.async = true;
//       script.onload = () => {
//         window.gapi.load('picker', () => resolve());
//       };
//       script.onerror = () => reject(new Error('Failed to load Google Picker script.'));
//       document.body.appendChild(script);
//     });
//
//   const handleOpenPicker = async () => {
//     setErrorMsg(null);
//     const developerKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || '';
//     const appId = process.env.NEXT_PUBLIC_GOOGLE_APP_ID || '';
//
//     if (!accessToken) {
//       setErrorMsg('Google Drive token unavailable. Please reconnect Google Drive.');
//       return;
//     }
//
//     try {
//       await loadGooglePickerScript();
//       const google = window.google;
//       if (!google?.picker) {
//         throw new Error('Google Picker API failed to initialize.');
//       }
//
//       const docsView = new google.picker.DocsView(google.picker.ViewId.DOCS)
//         .setIncludeFolders(true)
//         .setSelectFolderEnabled(true);
//
//       const targetScope = structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
//       const targetVisibility = targetScope;
//       const targetDeptId = structureTab === 'teams' && selectedTeamFilter !== 'all' ? selectedTeamFilter : myDepartments[0]?.id || null;
//       const targetProjId = structureTab === 'projects' && selectedProjectFilter !== 'all' ? selectedProjectFilter : myProjects[0]?.id || null;
//
//       const builder = new google.picker.PickerBuilder()
//         .addView(docsView)
//         .enableFeature(google.picker.Feature.MULTISELECT_ENABLED)
//         .setOAuthToken(accessToken)
//         .setCallback(async (data: any) => {
//           if (data.action === google.picker.Action.PICKED) {
//             const picked = (data.docs || []).map((doc: any) => ({
//               id: doc.id,
//               name: doc.name,
//               mimeType: doc.mimeType,
//               isFolder: doc.mimeType === 'application/vnd.google-apps.folder',
//               webViewLink: doc.url,
//               iconLink: doc.iconUrl,
//               scope: targetScope,
//               visibility: targetVisibility,
//               departmentId: targetDeptId,
//               projectId: targetProjId,
//             }));
//             if (picked.length > 0) {
//               setLinkingItems(true);
//               try {
//                 const headers = await getAuthHeaders('application/json');
//                 const saveRes = await fetch('/api/google-drive/status', {
//                   method: 'POST',
//                   headers,
//                   credentials: 'include',
//                   body: JSON.stringify({ workspaceId, items: picked }),
//                 });
//                 if (saveRes.ok) {
//                   await loadStatus({ silent: true });
//                   setSuccessMsg(`✓ Linked ${picked.length} item${picked.length > 1 ? 's' : ''} from Google Drive.`);
//                 } else {
//                   const errData = await saveRes.json().catch(() => ({}));
//                   setErrorMsg(errData.error || 'Failed to save selected Drive items.');
//                 }
//               } catch (err: any) {
//                 setErrorMsg(err?.message || 'Error linking selected items.');
//               } finally {
//                 setLinkingItems(false);
//               }
//             }
//           }
//         });
//
//       if (developerKey) builder.setDeveloperKey(developerKey);
//       if (appId) builder.setAppId(appId);
//
//       const picker = builder.build();
//       picker.setVisible(true);
//     } catch (err: any) {
//       setErrorMsg(err?.message || 'Unable to open Google Picker.');
//     }
//   };
//
//   const handleUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//
//     setUploading(true);
//     setErrorMsg(null);
//     try {
//       const formData = new FormData();
//       formData.append('file', file);
//       if (activeFolderId) {
//         formData.append('folderId', activeFolderId);
//       }
//
//       const headers = await getAuthHeaders();
//       const res = await fetch('/api/google-drive/files', {
//         method: 'POST',
//         headers,
//         credentials: 'include',
//         body: formData,
//       });
//       const data = await readJson(res);
//       if (!res.ok) throw new Error(data.error || 'Upload failed.');
//
//       if (activeFolderId) {
//         await loadFolderContents(activeFolderId);
//       } else if (data.file) {
//         const targetScope = structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
//         const targetDeptId = structureTab === 'teams' && selectedTeamFilter !== 'all' ? selectedTeamFilter : myDepartments[0]?.id || null;
//         const targetProjId = structureTab === 'projects' && selectedProjectFilter !== 'all' ? selectedProjectFilter : myProjects[0]?.id || null;
//
//         const statusHeaders = await getAuthHeaders('application/json');
//         await fetch('/api/google-drive/status', {
//           method: 'POST',
//           headers: statusHeaders,
//           credentials: 'include',
//           body: JSON.stringify({
//             workspaceId,
//             items: [{
//               ...data.file,
//               isFolder: false,
//               scope: targetScope,
//               visibility: targetScope,
//               departmentId: targetDeptId,
//               projectId: targetProjId,
//             }],
//           }),
//         });
//         await loadStatus({ silent: true });
//       }
//       setSuccessMsg(`✓ Uploaded "${file.name}" to Google Drive.`);
//     } catch (err: any) {
//       setErrorMsg(err?.message || 'Failed to upload file.');
//     } finally {
//       setUploading(false);
//       if (fileInputRef.current) fileInputRef.current.value = '';
//     }
//   };
//
//   const handleCreateFolder = async () => {
//     if (!newFolderName.trim()) return;
//     setCreatingFolder(true);
//     setErrorMsg(null);
//     try {
//       const folderName = newFolderName.trim();
//       const headers = await getAuthHeaders('application/json');
//       const res = await fetch('/api/google-drive/files', {
//         method: 'POST',
//         headers,
//         credentials: 'include',
//         body: JSON.stringify({
//           name: folderName,
//           parentFolderId: activeFolderId || undefined,
//         }),
//       });
//       const data = await readJson(res);
//       if (!res.ok) throw new Error(data.error || 'Failed to create folder.');
//
//       setNewFolderOpen(false);
//       setNewFolderName('');
//
//       if (activeFolderId) {
//         await loadFolderContents(activeFolderId);
//       } else if (data.folder) {
//         const targetScope = structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
//         const targetDeptId = structureTab === 'teams' && selectedTeamFilter !== 'all' ? selectedTeamFilter : myDepartments[0]?.id || null;
//         const targetProjId = structureTab === 'projects' && selectedProjectFilter !== 'all' ? selectedProjectFilter : myProjects[0]?.id || null;
//
//         const statusHeaders = await getAuthHeaders('application/json');
//         await fetch('/api/google-drive/status', {
//           method: 'POST',
//           headers: statusHeaders,
//           credentials: 'include',
//           body: JSON.stringify({
//             workspaceId,
//             items: [{
//               ...data.folder,
//               isFolder: true,
//               scope: targetScope,
//               visibility: targetScope,
//               departmentId: targetDeptId,
//               projectId: targetProjId,
//             }],
//           }),
//         });
//         await loadStatus({ silent: true });
//       }
//       setSuccessMsg(`✓ Created folder "${folderName}" in Google Drive.`);
//     } catch (err: any) {
//       setErrorMsg(err?.message || 'Failed to create folder.');
//     } finally {
//       setCreatingFolder(false);
//     }
//   };

  const handleOpenMoveModal = (entry: DriveFileEntry) => {
    setMoveTarget(entry);
    setMoveModalOpen(true);
  };

  // Access preselected in the Add Link dialog, based on the tab it is opened from.
  const addLinkDefaults = useMemo(() => {
    const departmentId =
      selectedTeamFilter !== 'all' ? selectedTeamFilter : myDepartments[0]?.id || departmentsList[0]?.id || '';
    const projectId =
      selectedProjectFilter !== 'all' ? selectedProjectFilter : myProjects[0]?.id || projectsList[0]?.id || '';
    const visibility: DocumentVisibility =
      structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
    return { visibility, departmentId, projectId };
  }, [structureTab, selectedTeamFilter, selectedProjectFilter, myDepartments, myProjects, departmentsList, projectsList]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    // A doc added this demo visit is only in this browser: nothing to ask the server.
    if (isVisitDocId(deleteTarget.linkId)) {
      removeDemoVisitDoc(String(deleteTarget.linkId));
      setSuccessMsg(`${deleteTarget.name} was removed from Docs.`);
      setDeleteTarget(null);
      return;
    }
    setDeleting(true);
    setErrorMsg(null);
    try {
      const isRootLink = Boolean(deleteTarget.linkId);
      const mode = isRootLink ? 'unlink' : 'delete';
      const params = new URLSearchParams();
      params.set('mode', mode);
      if (deleteTarget.id) params.set('fileId', deleteTarget.id);
      if (deleteTarget.linkId) params.set('linkId', deleteTarget.linkId);

      const headers = await getAuthHeaders();
      const res = await fetch(`/api/google-drive/files?${params.toString()}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to remove item.');
      }

      const targetName = deleteTarget.name;
      const deletedLinkId = deleteTarget.linkId;
      const deletedFileId = deleteTarget.id;
      setDeleteTarget(null);

      if (activeFolderId) {
        setFolderItems((prev) => prev.filter((f) => f.id !== deletedFileId));
      } else if (deletedLinkId) {
        setLinks((prev) => prev.filter((l) => l.id !== deletedLinkId));
      }

      if (!activeFolderId) {
        loadStatus({ silent: true });
      }
      setSuccessMsg(
        isRootLink
          ? `✓ Unlinked "${targetName}" from this workspace.`
          : `✓ Deleted "${targetName}" from Google Drive.`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to remove item.');
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyLink = (item: DriveFileEntry) => {
    if (!item.webViewLink) return;
    navigator.clipboard.writeText(item.webViewLink);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleIndexDrivePdf = async (entry: DriveFileEntry) => {
    const refKey = entry.linkId || entry.id;
    setIndexingDocId(entry.id);
    setErrorMsg(null);
    setAiDocsByRef((prev) => ({
      ...prev,
      [refKey]: { id: prev[refKey]?.id || '', indexing_status: 'processing' },
    }));

    try {
      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/ai/ingest', {
        method: 'POST',
        headers,
        credentials: 'include',
        // The server reads the link's own file, name and scope.
        body: JSON.stringify({ workspaceId, linkId: entry.linkId }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data.error || "GodsEye couldn't read this file. Try again.");
      }

      setAiDocsByRef((prev) => ({
        ...prev,
        [refKey]: {
          id: data.documentId,
          indexing_status: 'indexed',
          total_pages: data.totalPages,
          error_message: null,
        },
      }));
      setSuccessMsg(
        `GodsEye can now read “${entry.name}” (${data.totalPages} page${data.totalPages === 1 ? '' : 's'}).`
      );
    } catch (err: any) {
      setAiDocsByRef((prev) => ({
        ...prev,
        [refKey]: {
          id: prev[refKey]?.id || '',
          indexing_status: 'failed',
          error_message: err?.message || 'Indexing failed',
        },
      }));
      setErrorMsg(err?.message || "GodsEye couldn't read this file. Try again.");
    } finally {
      setIndexingDocId(null);
    }
  };

  /** The uploader takes a Drive link back from GodsEye; the link stays in Docs. */
  const handleStopGodsEye = async (entry: DriveFileEntry, aiDocId: string) => {
    const refKey = entry.linkId || entry.id;
    setIndexingDocId(entry.id);
    setErrorMsg(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/ai/ingest?id=${encodeURIComponent(aiDocId)}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || "Couldn't stop GodsEye reading it. Try again.");
      setAiDocsByRef((prev) => {
        const next: Record<string, any> = {};
        Object.entries(prev).forEach(([k, v]: [string, any]) => {
          if (k !== refKey && v?.id !== aiDocId) next[k] = v;
        });
        return next;
      });
      setSuccessMsg(`GodsEye no longer reads “${entry.name}”. It’s still in Docs.`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Couldn't stop GodsEye reading it. Try again.");
    } finally {
      setIndexingDocId(null);
    }
  };

  /** Right after a link is added with "Let GodsEye read it" ticked. */
  const readNewLink = (link: LinkedDriveItem) =>
    handleIndexDrivePdf({
      id: link.drive_file_id || link.id,
      name: link.name,
      mimeType: link.mime_type || 'application/octet-stream',
      linkId: link.id,
    } as DriveFileEntry);

  // Move / Permissions modal handler





  // Convert raw DB links to DriveFileEntry with hierarchy & deduplication for Company Storage
  const {
    companyDeduplicatedEntries,
    allWorkspaceEntries,
  } = useMemo(() => {
    const rawList: DriveFileEntry[] = links.map((link) => {
      const uniqueKey = extractDriveResourceId(
        link.drive_file_id,
        link.drive_folder_id,
        link.web_view_link,
        link.id
      );

      return {
        id: link.drive_folder_id || link.drive_file_id || link.id,
        name: link.name,
        mimeType:
          link.mime_type ||
          (link.is_folder
            ? 'application/vnd.google-apps.folder'
            : 'application/octet-stream'),
        modifiedTime: link.created_at,
        webViewLink: link.web_view_link || undefined,
        iconLink: link.icon_link || undefined,
        linkId: link.id,
        scope:
          (link.scope as any) ||
          (link.department_id
            ? 'team'
            : link.project_id
            ? 'project'
            : 'company'),
        visibility: (link.visibility as DocumentVisibility) || 'company',
        departmentId: link.department_id,
        projectId: link.project_id,
        uploaderName: link.uploader_name,
        userId: link.user_id,
        uniqueKey,
      };
    });

    // Detect duplicates based purely on unique Google Drive Resource ID (never by name)
    const uniqueMap = new Map<string, { primary: DriveFileEntry; duplicates: DriveFileEntry[] }>();
    let dupCount = 0;

    for (const entry of rawList) {
      const key = entry.uniqueKey!;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, { primary: { ...entry }, duplicates: [] });
      } else {
        uniqueMap.get(key)!.duplicates.push(entry);
        dupCount++;
      }
    }

    const deduplicated: DriveFileEntry[] = [];
    uniqueMap.forEach(({ primary, duplicates }) => {
      if (duplicates.length > 0) {
        primary.duplicateCount = duplicates.length;
        primary.duplicateLocations = duplicates.map((d) => {
          if (d.projectId) {
            const p = projectsList.find((proj) => proj.id === d.projectId);
            return p ? `Project: ${p.name}` : 'Project';
          }
          if (d.departmentId) {
            const dept = departmentsList.find((dep) => dep.id === d.departmentId);
            return dept ? `Team: ${dept.name}` : 'Team';
          }
          return 'Company Storage';
        });
      }
      deduplicated.push(primary);
    });

    return {
      companyDeduplicatedEntries: deduplicated,
      companyDuplicatesCount: dupCount,
      allWorkspaceEntries: rawList,
    };
  }, [links, projectsList, departmentsList]);

  // Each doc shows once, where it's filed: the whole company, a team, or a
  // project. The server sends only docs you may open, so a team's docs open to
  // everyone show under Teams for people outside that team too.
  const isTeamFiled = (e: DriveFileEntry) => Boolean(e.departmentId) && !e.projectId;
  const isProjectFiled = (e: DriveFileEntry) => Boolean(e.projectId);
  const isCompanyFiled = (e: DriveFileEntry) => !e.departmentId && !e.projectId;

  // The same Drive file linked twice in one place is listed once.
  const companyEntries = useMemo(() => {
    const seen = new Set<string>();
    return allWorkspaceEntries.filter((e) => {
      if (!isCompanyFiled(e)) return false;
      if (seen.has(e.uniqueKey!)) return false;
      seen.add(e.uniqueKey!);
      return true;
    });
  }, [allWorkspaceEntries]);
  const companyFiledDuplicates = allWorkspaceEntries.filter(isCompanyFiled).length - companyEntries.length;
  const teamEntries = useMemo(() => allWorkspaceEntries.filter(isTeamFiled), [allWorkspaceEntries]);
  const projectEntries = useMemo(() => allWorkspaceEntries.filter(isProjectFiled), [allWorkspaceEntries]);

  // The teams and projects that have docs here, for the narrowing menu.
  const teamsWithDocs = useMemo(
    () => departmentsList.filter((d) => teamEntries.some((e) => e.departmentId === d.id)),
    [departmentsList, teamEntries]
  );
  const projectsWithDocs = useMemo(
    () => projectsList.filter((p) => projectEntries.some((e) => e.projectId === p.id)),
    [projectsList, projectEntries]
  );

  const companyTotalCount = companyEntries.length;
  const teamsTotalCount = teamEntries.length;
  const projectsTotalCount = projectEntries.length;

  // Landing on an empty Company tab while teams or projects hold docs: open the first one that does.
  const pickedTabRef = useRef(false);
  useEffect(() => {
    if (pickedTabRef.current || loading || allWorkspaceEntries.length === 0) return;
    pickedTabRef.current = true;
    if (structureTab === 'company' && companyTotalCount === 0) {
      if (teamsTotalCount > 0) setStructureTab('teams');
      else if (projectsTotalCount > 0) setStructureTab('projects');
    }
  }, [loading, allWorkspaceEntries.length, structureTab, companyTotalCount, teamsTotalCount, projectsTotalCount]);

  // Pointing out one doc (from a mention or GodsEye): open the tab where it's filed.
  useEffect(() => {
    if ((!highlightDocId && !highlightDocName) || loading) return;
    const name = highlightDocName?.toLowerCase();
    const entry = allWorkspaceEntries.find(
      (e) =>
        (highlightDocId &&
          (e.linkId === highlightDocId ||
            (e.linkId && aiDocsByRef[e.linkId]?.id === highlightDocId) ||
            aiDocsByRef[e.id]?.id === highlightDocId)) ||
        (name && e.name?.toLowerCase() === name)
    );
    if (!entry) return;
    pickedTabRef.current = true;
    setStructureTab(isProjectFiled(entry) ? 'projects' : isTeamFiled(entry) ? 'teams' : 'company');
  }, [highlightDocId, highlightDocName, loading, allWorkspaceEntries, aiDocsByRef]);

  const currentStructureEntries: DriveFileEntry[] = useMemo(() => {
    if (activeFolderId) return folderItems;
    // A search looks through every doc you can open, whichever tab is showing.
    if (searchQuery.trim()) return companyDeduplicatedEntries;
    if (structureTab === 'teams') {
      return selectedTeamFilter === 'all' ? teamEntries : teamEntries.filter((e) => e.departmentId === selectedTeamFilter);
    }
    if (structureTab === 'projects') {
      return selectedProjectFilter === 'all' ? projectEntries : projectEntries.filter((e) => e.projectId === selectedProjectFilter);
    }
    return companyEntries;
  }, [
    activeFolderId,
    folderItems,
    searchQuery,
    structureTab,
    companyDeduplicatedEntries,
    companyEntries,
    teamEntries,
    projectEntries,
    selectedTeamFilter,
    selectedProjectFilter,
  ]);

  // Filtered by live search query
  const displayedEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentStructureEntries;
    return currentStructureEntries.filter((item) => item.name.toLowerCase().includes(q));
  }, [currentStructureEntries, searchQuery]);

  const folderCount = currentStructureEntries.filter(
    (e) => e.mimeType === 'application/vnd.google-apps.folder'
  ).length;
  const fileCount = currentStructureEntries.length - folderCount;

  const t = linearTokens;

  /** Where a document lives, in one or two words. */
  const locationLabel = (entry: DriveFileEntry) => {
    if (entry.scope === 'project' || entry.projectId) {
      return projectsList.find((p) => p.id === entry.projectId)?.name || 'A project';
    }
    if (entry.scope === 'team' || entry.departmentId) {
      return departmentsList.find((d) => d.id === entry.departmentId)?.name || 'A team';
    }
    return 'Company';
  };

  /** Who can open it, in plain words. */
  const ACCESS_WORDS: Record<DocumentVisibility, string> = {
    company: 'Everyone',
    team: 'Team only',
    project: 'Project members',
    private: 'Only you',
  };

  const TYPE_WORDS: Record<string, string> = {
    Folder: 'Folder',
    'Google Doc': 'Doc',
    'Google Sheet': 'Sheet',
    'Google Slides': 'Slides',
    'PDF Document': 'PDF',
    Image: 'Image',
    File: 'File',
  };

  // GodsEye reads a linked file only when the person who added it says so
  // (or the master admin / CEO); files inside a linked folder aren't offered.
  const canIndex = (entry: DriveFileEntry) => Boolean(entry.linkId) && godsEyeCanRead(entry.mimeType, entry.name);
  const mayChooseGodsEye = (entry: DriveFileEntry) =>
    Boolean(entry.linkId) && (entry.userId === currentUserId || isWorkspaceAdmin);

  const openEntry = (entry: DriveFileEntry) => {
    // A folder added this demo visit isn't known to the server, so it opens in Drive.
    if (entry.mimeType === 'application/vnd.google-apps.folder' && isVisitDocId(entry.linkId)) {
      if (entry.webViewLink) window.open(entry.webViewLink, '_blank', 'noopener,noreferrer');
      return;
    }
    if (entry.mimeType === 'application/vnd.google-apps.folder') {
      // The first folder opened is the linked one: it carries its link.
      setBreadcrumbs((prev) => [...prev, { id: entry.id, name: entry.name, linkId: prev.length === 1 ? entry.linkId : undefined }]);
    } else {
      setIframeLoading(true);
      setPreviewItem(entry);
    }
  };

  const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  const pageSx = {
    px: { xs: 2.5, md: 6, lg: 10 },
    pt: { xs: 4, md: 9 },
    pb: 12,
    bgcolor: t.colors.canvas,
    color: t.colors.textPrimary,
    minHeight: '100%',
    '& > *': { maxWidth: 960 },
  };

  const h1 = (
    <Typography
      component="h1"
      sx={{
        fontSize: t.typography.fontSize.title2,
        fontWeight: t.typography.weights.normal,
        letterSpacing: t.typography.tracking.title,
        color: t.colors.textPrimary,
      }}
    >
      Docs
    </Typography>
  );

  const addLinkButton = (
    <Button size="sm" onClick={() => setAddLinkOpen(true)} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
      Add link
    </Button>
  );

  /** One quiet line for a message, with a way to dismiss it. */
  const notice = (text: React.ReactNode, color: string, onDismiss?: () => void, role: 'status' | 'alert' = 'status') => (
    <Box role={role} sx={{ mt: 2, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1 }}>
      <Typography sx={{ fontSize: t.typography.fontSize.regular, lineHeight: 1.5, color }}>{text}</Typography>
      {onDismiss && (
        <TextButton onClick={onDismiss} sx={{ minHeight: 'auto', px: 0.5 }}>
          Dismiss
        </TextButton>
      )}
    </Box>
  );

  const modals = (
    <>
      {/* New folder used the Google Drive connection, which is turned off.
      <Modal open={newFolderOpen} onClose={() => !creatingFolder && setNewFolderOpen(false)}>
        <ModalDialog aria-labelledby="new-folder-title" sx={{ width: 'min(420px, 92vw)', p: 3, gap: 0 }}>
          <Typography
            id="new-folder-title"
            component="h2"
            sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.medium, color: t.colors.textPrimary }}
          >
            New folder
          </Typography>
          <Typography sx={{ mt: 0.5, mb: 2, fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>
            {activeFolderId ? `Inside ${currentFolder.name}, in Google Drive.` : 'In Google Drive, listed here for the company.'}
          </Typography>
          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              handleCreateFolder();
            }}
          >
            <Input
              autoFocus
              placeholder="For example, Q4 financials"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              aria-label="Folder name"
            />
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
              <TextButton onClick={() => setNewFolderOpen(false)} disabled={creatingFolder}>
                Cancel
              </TextButton>
              <Button
                type="submit"
                size="sm"
                loading={creatingFolder}
                disabled={!newFolderName.trim()}
                sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}
              >
                Create folder
              </Button>
            </Box>
          </Box>
        </ModalDialog>
      </Modal>
      */}

      {/* Preview */}
      <Modal open={Boolean(previewItem)} onClose={() => setPreviewItem(null)}>
        <ModalDialog
          aria-labelledby="doc-preview-title"
          sx={{ width: 'min(960px, 94vw)', p: { xs: 2, md: 3 }, gap: 0 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                id="doc-preview-title"
                component="h2"
                sx={{
                  fontSize: t.typography.fontSize.large,
                  fontWeight: t.typography.weights.medium,
                  color: t.colors.textPrimary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {previewItem?.name}
              </Typography>
              {previewItem && (
                <Typography sx={{ mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
                  {[
                    TYPE_WORDS[getFileTypeMeta(previewItem.mimeType).label] || 'File',
                    previewItem.size ? formatBytes(previewItem.size) : null,
                    previewItem.modifiedTime ? `Added ${formatDate(previewItem.modifiedTime)}` : null,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </Typography>
              )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mr: -1 }}>
              {previewItem?.webViewLink && (
                <>
                  <TextButton onClick={() => previewItem && handleCopyLink(previewItem)}>
                    {copiedId === previewItem?.id ? 'Copied' : 'Copy link'}
                  </TextButton>
                  <TextButton href={previewItem.webViewLink} target="_blank" rel="noopener noreferrer">
                    Open in Drive
                  </TextButton>
                </>
              )}
              <TextButton onClick={() => setPreviewItem(null)}>Close</TextButton>
            </Box>
          </Box>

          {previewItem && (
            <Box sx={{ mt: 2, position: 'relative', width: '100%', height: { xs: 360, sm: 480, md: 600 } }}>
              {iframeLoading && (
                // The page's own frame, shimmering, until Drive's preview arrives.
                <Box aria-busy="true" aria-label="Loading the preview" sx={{ position: 'absolute', inset: 0 }}>
                  <ShimmerBox width="100%" height="100%" borderRadius={t.radii.md} />
                </Box>
              )}
              <Box
                component="iframe"
                src={`https://drive.google.com/file/d/${previewItem.id}/preview`}
                title={previewItem.name}
                onLoad={() => setIframeLoading(false)}
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  borderRadius: t.radii.sm,
                  bgcolor: 'transparent',
                  opacity: iframeLoading ? 0 : 1,
                  transition: `opacity ${t.motion.base} ease`,
                }}
              />
            </Box>
          )}
        </ModalDialog>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.linkId ? 'Remove from Docs?' : 'Delete from Google Drive?'}
        confirmLabel={deleteTarget?.linkId ? 'Remove' : 'Delete file'}
        busyLabel={deleteTarget?.linkId ? 'Removing…' : 'Deleting…'}
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        {isVisitDocId(deleteTarget?.linkId) ? (
          <>
            <ConfirmTarget>{deleteTarget?.name}</ConfirmTarget> will no longer be listed here. The original stays in
            Google Drive, untouched.
          </>
        ) : deleteTarget?.linkId ? (
          <>
            <ConfirmTarget>{deleteTarget?.name}</ConfirmTarget> will no longer be listed here, and GodsEye stops
            reading it. The original stays in Google Drive, untouched.
          </>
        ) : (
          <>
            <ConfirmTarget>{deleteTarget?.name}</ConfirmTarget> will be deleted from Google Drive for everyone. This
            can’t be undone.
          </>
        )}
      </ConfirmDialog>

      {/* Disconnecting Google Drive is turned off.
      <ConfirmDialog
        open={confirmDisconnectOpen}
        title="Disconnect Google Drive?"
        confirmLabel="Disconnect"
        busyLabel="Disconnecting…"
        busy={disconnecting}
        onConfirm={handleDisconnectDrive}
        onCancel={() => setConfirmDisconnectOpen(false)}
      >
        CEODesk will stop using your Google account{googleEmail ? <> (<ConfirmTarget>{googleEmail}</ConfirmTarget>)</> : null}.
        Documents already listed stay here. To add or open Drive files again, connect again.
      </ConfirmDialog>
      */}

      <MoveDocumentModal
        open={moveModalOpen}
        target={moveTarget}
        onClose={() => setMoveModalOpen(false)}
        getAuthHeaders={getAuthHeaders}
        reload={loadStatus}
        onSuccess={setSuccessMsg}
        onError={setErrorMsg}
        myDepartments={myDepartments}
        myProjects={myProjects}
        departmentsList={departmentsList}
        projectsList={projectsList}
        saveLocally={(linkId, change) => {
          if (!isVisitDocId(linkId)) return false;
          updateDemoVisitDoc(linkId, change);
          return true;
        }}
      />

      <AddDriveLinkModal
        open={addLinkOpen}
        onClose={() => setAddLinkOpen(false)}
        workspaceId={workspaceId}
        getAuthHeaders={getAuthHeaders}
        reload={loadStatus}
        onSuccess={setSuccessMsg}
        onReadByGodsEye={readNewLink}
        defaultVisibility={addLinkDefaults.visibility}
        defaultDepartmentId={addLinkDefaults.departmentId}
        defaultProjectId={addLinkDefaults.projectId}
        myDepartments={myDepartments}
        myProjects={myProjects}
        saveLocally={
          isDemo
            ? (item) => {
                addDemoVisitDoc({ ...item, user_id: currentUserId || null, uploader_name: user?.name || null });
              }
            : undefined
        }
      />
    </>
  );

  if (loading) {
    return (
      <Box sx={pageSx} aria-busy="true" aria-label="Loading documents">
        {h1}
        <Box sx={{ mt: 4, mx: -3 }}>
          <ListRowsSkeleton rows={6} />
        </Box>
      </Box>
    );
  }

  // Nothing linked yet: say what Docs is for, and offer the ways in.
  if (links.length === 0) {
    return (
      <Box sx={pageSx}>
        {h1}
        <Typography
          sx={{ mt: 2, maxWidth: 560, fontSize: t.typography.fontSize.body, lineHeight: 1.6, color: t.colors.textSecondary }}
        >
          Keep links to the Google Drive files your company works from in one list. Each one can be open to everyone, a
          team, a project, or only you, and GodsEye reads only the ones you choose.
        </Typography>
        {successMsg && notice(successMsg, t.colors.done, () => setSuccessMsg(null))}
        {errorMsg && notice(errorMsg, t.colors.risk, () => setErrorMsg(null), 'alert')}
        <Box sx={{ mt: 4, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {addLinkButton}
          {/* <TextButton onClick={handleConnectDrive}>Connect Google Drive</TextButton> */}
        </Box>
        {modals}
      </Box>
    );
  }

  // A place with nothing in it isn't offered (unless you're looking at it).
  const tabs = ([
    { id: 'company', label: 'Company', count: companyTotalCount },
    { id: 'teams', label: 'Teams', count: teamsTotalCount },
    { id: 'projects', label: 'Projects', count: projectsTotalCount },
  ] as { id: 'company' | 'teams' | 'projects'; label: string; count: number }[]).filter(
    (tab) => tab.id === 'company' || tab.count > 0 || structureTab === tab.id
  );

  const narrowSelect =
    structureTab === 'teams' && teamsWithDocs.length > 1 ? (
      <Select
        variant="plain"
        size="sm"
        value={selectedTeamFilter}
        aria-label="Team"
        onChange={(_, val) => setSelectedTeamFilter((val as string) || 'all')}
        sx={{ ...quietFieldSx, ml: 0, fontSize: t.typography.fontSize.small, color: selectedTeamFilter === 'all' ? t.colors.textTertiary : t.colors.textPrimary }}
      >
        <Option value="all">Every team</Option>
        {teamsWithDocs.map((d) => (
          <Option key={d.id} value={d.id}>{d.name}</Option>
        ))}
      </Select>
    ) : structureTab === 'projects' && projectsWithDocs.length > 1 ? (
      <Select
        variant="plain"
        size="sm"
        value={selectedProjectFilter}
        aria-label="Project"
        onChange={(_, val) => setSelectedProjectFilter((val as string) || 'all')}
        sx={{ ...quietFieldSx, ml: 0, fontSize: t.typography.fontSize.small, color: selectedProjectFilter === 'all' ? t.colors.textTertiary : t.colors.textPrimary }}
      >
        <Option value="all">Every project</Option>
        {projectsWithDocs.map((p) => (
          <Option key={p.id} value={p.id}>{p.name}</Option>
        ))}
      </Select>
    ) : null;

  const emptyText = searchQuery
    ? `Nothing here is called “${searchQuery.trim()}”.`
    : activeFolderId
    ? folderRestricted
      ? 'This folder is private in Google Drive. Set its access to “Anyone with the link” to see what’s inside.'
      : 'This folder is empty.'
    : structureTab === 'teams'
    ? 'No team documents yet.'
    : structureTab === 'projects'
    ? 'No project documents yet.'
    : 'No documents for the whole company yet. Team and project documents are in their tabs.';

  const searchField = (
      <Input
        size="sm"
        variant="plain"
        placeholder="Search docs"
        aria-label="Search docs by name"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setSearchQuery('');
        }}
        endDecorator={
          searchQuery ? (
            <TextButton onClick={() => setSearchQuery('')} sx={{ minHeight: 'auto', px: 0.5 }}>
              Clear
            </TextButton>
          ) : null
        }
        sx={{
          ...quietFieldSx,
          ml: { xs: -1, sm: 0 },
          flex: { xs: 1, sm: 'none' },
          width: { sm: 200 },
          fontSize: t.typography.fontSize.small,
          // Sits at the right edge, so its words do too, until you type.
          '& input': { textAlign: { sm: searchQuery ? 'left' : 'right' } },
          '&:focus-within input': { textAlign: 'left' },
        }}
      />
  );

  return (
    <Box sx={pageSx}>

      {/* Title, then search and the one action, quiet, on the same line */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', columnGap: 3, rowGap: 2, flexWrap: 'wrap' }}>
        {h1}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: -1, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
          {searchField}
          <Tooltip title="Paste a link to a Google Drive file or folder" placement="top" enterDelay={300}>
            <TextButton onClick={() => setAddLinkOpen(true)} sx={{ flexShrink: 0 }}>Add link</TextButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Where you're looking: the three places, or the folder path */}
      {(activeFolderId || tabs.length > 1 || narrowSelect) && (
      <Box sx={{ mt: 4, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        {activeFolderId ? (
          <Box component="nav" aria-label="Folder path" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', ml: -1 }}>
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.id || 'root'}-${idx}`}>
                  {idx > 0 && (
                    <Box component="span" aria-hidden sx={{ color: t.colors.textQuaternary, fontSize: t.typography.fontSize.small }}>
                      /
                    </Box>
                  )}
                  {isLast ? (
                    <Typography
                      aria-current="location"
                      sx={{ px: 1, fontSize: t.typography.fontSize.small, color: t.colors.textPrimary, fontWeight: t.typography.weights.medium }}
                    >
                      {crumb.name}
                    </Typography>
                  ) : (
                    <TextButton onClick={() => setBreadcrumbs(breadcrumbs.slice(0, idx + 1))}>
                      {idx === 0 ? 'All docs' : crumb.name}
                    </TextButton>
                  )}
                </React.Fragment>
              );
            })}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', ml: -1, columnGap: 1 }}>
            {tabs.length > 1 && (
            <Box role="group" aria-label="Whose documents" sx={{ display: 'flex' }}>
              {tabs.map((tab) => {
                const on = structureTab === tab.id;
                return (
                  <TextButton
                    key={tab.id}
                    aria-pressed={on}
                    onClick={() => setStructureTab(tab.id)}
                    sx={{
                      gap: 0.75,
                      color: on ? t.colors.textPrimary : t.colors.textTertiary,
                      fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal,
                    }}
                  >
                    {tab.label}
                    <Box component="span" sx={{ color: t.colors.textTertiary, fontWeight: t.typography.weights.normal, fontVariantNumeric: 'tabular-nums' }}>
                      {tab.count}
                    </Box>
                  </TextButton>
                );
              })}
            </Box>
            )}
            {narrowSelect}
          </Box>
        )}
      </Box>
      )}

      {/* Messages, one line each */}
      {/* {linkingItems && notice('Adding the files you chose from Google Drive…', t.colors.textSecondary)} */}
      {successMsg && notice(successMsg, t.colors.done, () => setSuccessMsg(null))}
      {errorMsg && notice(errorMsg, t.colors.risk, () => setErrorMsg(null), 'alert')}
      {structureTab === 'company' && !activeFolderId && !searchQuery.trim() && companyFiledDuplicates > 0 && (
        <Typography sx={{ mt: 2, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>
          {plural(companyFiledDuplicates, 'duplicate link')} {companyFiledDuplicates === 1 ? 'is' : 'are'} hidden. Each
          file is listed once.
        </Typography>
      )}

      {/* The documents */}
      <Box sx={{ mt: activeFolderId || tabs.length > 1 || narrowSelect ? 3 : 5 }}>
        {folderLoading ? (
          <Box sx={{ mx: -3 }}>
            <ListRowsSkeleton rows={5} />
          </Box>
        ) : displayedEntries.length === 0 ? (
          <EmptyState
            actionLabel={searchQuery ? 'Clear search' : folderRestricted && activeFolderId ? undefined : 'Add link'}
            onAction={searchQuery ? () => setSearchQuery('') : () => setAddLinkOpen(true)}
          >
            {emptyText}
          </EmptyState>
        ) : (
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {displayedEntries.map((entry) => {
              const isFolder = entry.mimeType === 'application/vnd.google-apps.folder';
              const indexable = canIndex(entry);
              // By the link (or its Drive file id), never by name, so another file can't match.
              const aiDocRecord = (entry.linkId && aiDocsByRef[entry.linkId]) || aiDocsByRef[entry.id];
              // Not in the demo: what GodsEye reads there is shared, and a visitor's own docs never go to it.
              const canChoose = indexable && !isDemo && mayChooseGodsEye(entry);
              const aiStatus = aiDocRecord?.indexing_status || 'not_indexed';
              const indexingNow = indexingDocId === entry.id || aiStatus === 'processing';
              const typeWord = TYPE_WORDS[getFileTypeMeta(entry.mimeType).label] || 'File';
              const TypeIcon = getFileTypeIcon(entry.mimeType, entry.name);
              const visibility = (entry.visibility || 'company') as DocumentVisibility;
              const highlighted = Boolean(
                (highlightDocId && aiDocRecord?.id && aiDocRecord.id === highlightDocId) ||
                  (highlightDocId && entry.linkId && entry.linkId === highlightDocId) ||
                  (highlightDocName && entry.name && entry.name.toLowerCase() === highlightDocName.toLowerCase())
              );

              const meta: { text: React.ReactNode; color?: string; hint?: string }[] = [
                { text: typeWord },
                // Team or project name; 'Company' would repeat on every row.
                ...(activeFolderId || locationLabel(entry) === 'Company' ? [] : [{ text: locationLabel(entry) }]),
                ...(entry.linkId ? [{ text: ACCESS_WORDS[visibility], color: visibility === 'private' ? t.colors.warn : undefined }] : []),
                ...(!isFolder && entry.size ? [{ text: formatBytes(entry.size) }] : []),
                ...(entry.modifiedTime ? [{ text: formatDate(entry.modifiedTime) }] : []),
                ...(entry.uploaderName
                  ? [
                      {
                        text: (
                          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                            by <PersonChip uid={entry.userId} name={entry.uploaderName} size={16} />
                          </Box>
                        ),
                      },
                    ]
                  : []),
                ...(entry.duplicateCount
                  ? [{ text: `also in ${plural(entry.duplicateCount, 'other place')}` }]
                  : []),
                ...(indexable && indexingNow
                  ? [{ text: 'Reading…', hint: 'GodsEye is reading this file' }]
                  : indexable && aiStatus === 'indexed'
                  ? [{ text: 'Read by GodsEye', color: t.colors.done, hint: 'GodsEye can answer from this file' }]
                  : indexable && aiStatus === 'failed'
                  ? [{ text: 'GodsEye failed', color: t.colors.risk, hint: aiDocRecord?.error_message || 'GodsEye couldn’t read this file' }]
                  : []),
              ];

              return (
                <Box
                  component="li"
                  key={entry.id}
                  ref={highlighted ? (highlightedDocRef as any) : undefined}
                  onClick={() => openEntry(entry)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    mx: -2,
                    px: 2,
                    py: 1.75,
                    minHeight: 68,
                    borderRadius: t.radii.sm,
                    cursor: 'pointer',
                    bgcolor: highlighted ? t.colors.active : 'transparent',
                    // A pointed-out doc lights up, then fades back slowly.
                    transition: highlighted ? `background-color ${t.motion.fast} ease` : 'background-color 700ms ease-out',
                    '@media (hover: hover)': {
                      '&:hover': { bgcolor: highlighted ? t.colors.active : t.colors.hover },
                      '& .doc-actions': { opacity: 0 },
                      '&:hover .doc-actions, &:focus-within .doc-actions': { opacity: 1 },
                    },
                    // While its menu is open the row stays marked and "More" stays put,
                    // so the menu never floats free of the file it acts on.
                    '&:has([aria-expanded="true"])': { bgcolor: highlighted ? t.colors.active : t.colors.hover },
                    '&:has([aria-expanded="true"]) .doc-actions': { opacity: 1 },
                  }}
                >
                  {/* The kind of file, centred on the name's line so it stays put when the facts wrap. */}
                  <Box
                    aria-hidden
                    sx={{
                      alignSelf: 'flex-start',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 20,
                      height: `calc(${t.typography.fontSize.regular} * 1.5)`,
                      mr: -0.5,
                      flexShrink: 0,
                      color: t.colors.textTertiary,
                    }}
                  >
                    <TypeIcon sx={{ fontSize: 18 }} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box
                      component="button"
                      type="button"
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        openEntry(entry);
                      }}
                      title={entry.name}
                      sx={{
                        display: 'block',
                        maxWidth: '100%',
                        p: 0,
                        border: 'none',
                        bgcolor: 'transparent',
                        font: 'inherit',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: t.typography.fontSize.regular,
                        lineHeight: 1.5,
                        letterSpacing: t.typography.tracking.regular,
                        color: t.colors.textPrimary,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        borderRadius: t.radii.xs,
                        '&:focus-visible': { outline: `1px solid ${t.colors.focusRing}`, outlineOffset: 2 },
                      }}
                    >
                      {entry.name}
                      {isFolder && (
                        <Box component="span" aria-hidden sx={{ color: t.colors.textTertiary }}>
                          {' /'}
                        </Box>
                      )}
                    </Box>
                    <Box
                      sx={{
                        mt: 0.75,
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        columnGap: 2.5,
                        rowGap: 0.5,
                        lineHeight: 1.5,
                        fontSize: t.typography.fontSize.small,
                        letterSpacing: t.typography.tracking.small,
                        color: t.colors.textTertiary,
                      }}
                    >
                      {meta.map((m, i) =>
                        m.hint ? (
                          <Tooltip key={i} title={m.hint} placement="top" enterDelay={300}>
                            <Box component="span" sx={{ color: m.color }}>
                              {m.text}
                            </Box>
                          </Tooltip>
                        ) : (
                          <Box component="span" key={i} sx={{ color: m.color }}>
                            {m.text}
                          </Box>
                        )
                      )}
                    </Box>
                  </Box>

                  <Box
                    className="doc-actions"
                    onClick={(e) => e.stopPropagation()}
                    sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, transition: `opacity ${t.motion.fast} ease` }}
                  >
                    {entry.webViewLink && (
                      <Tooltip title="Open in Google Drive" placement="top" enterDelay={300}>
                        <TextButton
                          href={entry.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${entry.name} in Google Drive`}
                          sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                        >
                          Open
                        </TextButton>
                      </Tooltip>
                    )}
                    {/* GodsEye on or off, for the person who added the link. */}
                    {canChoose && (
                      <Tooltip
                        placement="top"
                        enterDelay={300}
                        title={
                          indexingNow
                            ? 'GodsEye is reading this file'
                            : aiStatus === 'indexed'
                            ? 'GodsEye can answer from this file. Click to stop.'
                            : aiStatus === 'failed'
                            ? `${aiDocRecord?.error_message || 'GodsEye couldn’t read this file'}. Click to try again.`
                            : 'Let GodsEye read this file and answer from it'
                        }
                      >
                        <span>
                          <TextButton
                            aria-pressed={aiStatus === 'indexed'}
                            aria-label={aiStatus === 'indexed' ? `Stop GodsEye reading ${entry.name}` : `Let GodsEye read ${entry.name}`}
                            disabled={indexingNow}
                            onClick={() =>
                              aiStatus === 'indexed' && aiDocRecord?.id
                                ? handleStopGodsEye(entry, aiDocRecord.id)
                                : handleIndexDrivePdf(entry)
                            }
                            sx={{
                              gap: 0.75,
                              color:
                                aiStatus === 'indexed' ? t.colors.done : aiStatus === 'failed' ? t.colors.risk : undefined,
                            }}
                          >
                            <Box
                              component="span"
                              aria-hidden
                              sx={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                flexShrink: 0,
                                bgcolor: aiStatus === 'indexed' ? t.colors.done : 'transparent',
                                boxShadow: aiStatus === 'indexed' ? 'none' : `inset 0 0 0 1px ${t.colors.textTertiary}`,
                              }}
                            />
                            {indexingNow ? 'Reading…' : 'GodsEye'}
                          </TextButton>
                        </span>
                      </Tooltip>
                    )}
                    <Dropdown>
                      <MenuButton slots={{ root: TextButton }} aria-label={`More actions for ${entry.name}`}>
                        More
                      </MenuButton>
                      <Menu placement="bottom-end" sx={{ minWidth: 220, zIndex: 1400 }}>
                        {[
                          <Tooltip key="open" title={isFolder ? 'See what’s inside' : 'See it here, without leaving CEODesk'} placement="left" enterDelay={300}>
                            <MenuItem onClick={() => openEntry(entry)}>{isFolder ? 'Open' : 'Preview'}</MenuItem>
                          </Tooltip>,
                          entry.webViewLink ? (
                            <MenuItem key="drive" component="a" href={entry.webViewLink} target="_blank" rel="noopener noreferrer" sx={{ display: { sm: 'none' } }}>
                              Open in Drive
                            </MenuItem>
                          ) : null,
                          entry.webViewLink ? (
                            <Tooltip key="copy" title="Copy the Google Drive link" placement="left" enterDelay={300}>
                              <MenuItem onClick={() => handleCopyLink(entry)}>
                                {copiedId === entry.id ? 'Copied' : 'Copy link'}
                              </MenuItem>
                            </Tooltip>
                          ) : null,
                          // Access: the person who added it, or a manager (the server checks too).
                          // In the demo, only the docs this visitor added (the shared sample stays as it is).
                          entry.linkId && (isDemo ? isVisitDocId(entry.linkId) : entry.userId === currentUserId || isWorkspaceAdmin) ? (
                            <Tooltip key="access" title="Choose who can see it: everyone, a team, a project, or only you" placement="left" enterDelay={300}>
                              <MenuItem onClick={() => handleOpenMoveModal(entry)}>Change access</MenuItem>
                            </Tooltip>
                          ) : null,
                          canChoose && aiStatus === 'indexed' && !indexingNow ? (
                            <Tooltip key="reread" title="GodsEye reads the latest version of this file" placement="left" enterDelay={300}>
                              <MenuItem onClick={() => handleIndexDrivePdf(entry)}>Re-read</MenuItem>
                            </Tooltip>
                          ) : null,
                          // Only the person who added a document can remove it.
                          // (Deleting a file from Google Drive itself is turned off.)
                          // In the demo, only the docs this visitor added.
                          entry.linkId && (isDemo ? isVisitDocId(entry.linkId) : entry.userId === currentUserId) ? <ListDivider key="div" /> : null,
                          entry.linkId && (isDemo ? isVisitDocId(entry.linkId) : entry.userId === currentUserId) ? (
                            <Tooltip key="delete" title="Take it off Docs and GodsEye. The file stays in Google Drive." placement="left" enterDelay={300}>
                              <MenuItem onClick={() => setDeleteTarget(entry)} sx={{ color: t.colors.risk }}>
                                Remove
                              </MenuItem>
                            </Tooltip>
                          ) : null,
                        ].filter(Boolean)}
                      </Menu>
                    </Dropdown>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {modals}
    </Box>
  );
};

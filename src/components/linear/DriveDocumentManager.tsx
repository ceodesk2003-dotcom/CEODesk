'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Input,
  Modal,
  ModalDialog,
  Option,
  Select,
  Tooltip,
  Typography,
} from '@mui/joy';
import CloudQueueRoundedIcon from '@mui/icons-material/CloudQueueRounded';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import SlideshowOutlinedIcon from '@mui/icons-material/SlideshowOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import CreateNewFolderOutlinedIcon from '@mui/icons-material/CreateNewFolderOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import LinkOffRoundedIcon from '@mui/icons-material/LinkOffRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import AddToDriveRoundedIcon from '@mui/icons-material/AddToDriveRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AddLinkRoundedIcon from '@mui/icons-material/AddLinkRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import CorporateFareRoundedIcon from '@mui/icons-material/CorporateFareRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import TopicRoundedIcon from '@mui/icons-material/TopicRounded';
import DriveFileMoveOutlinedIcon from '@mui/icons-material/DriveFileMoveOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { getDepartments, getProjects } from '../../lib/supabaseService';
import { linearTokens } from '../../theme/linearTheme';
import { pressable } from '@/lib/a11y';
import { readJson, isAbortError } from '@/lib/utils';
import ConfirmDialog, { ConfirmTarget } from '../ConfirmDialog';

declare global {
  interface Window {
    gapi?: any;
    google?: any;
  }
}

export type DocumentVisibility = 'company' | 'team' | 'project' | 'private';

export interface DriveDocumentManagerProps {
  departments?: any[];
  projects?: any[];
  members?: any[];
  activeDepartment?: any | null;
  activeProject?: any | null;
  highlightDocName?: string | null;
  highlightDocId?: string | null;
  onHighlightShown?: () => void;
}

interface LinkedDriveItem {
  id: string;
  drive_file_id: string | null;
  drive_folder_id: string | null;
  name: string;
  mime_type: string | null;
  is_folder: boolean;
  web_view_link: string | null;
  icon_link: string | null;
  created_at: string;
  scope?: 'company' | 'team' | 'project' | null;
  visibility?: DocumentVisibility | null;
  department_id?: string | null;
  project_id?: string | null;
  uploader_name?: string | null;
  user_id?: string | null;
}

interface DriveFileEntry {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  iconLink?: string;
  linkId?: string;
  scope?: 'company' | 'team' | 'project';
  visibility?: DocumentVisibility;
  departmentId?: string | null;
  projectId?: string | null;
  uploaderName?: string | null;
  userId?: string | null;
  uniqueKey?: string;
  duplicateCount?: number;
  duplicateLocations?: string[];
}

interface BreadcrumbNode {
  id: string | null;
  name: string;
}

// Visual themes for the 4 document visibility tiers
const VISIBILITY_CONFIG: Record<
  DocumentVisibility,
  {
    label: string;
    description: string;
    badgeText: string;
    color: string;
    bg: string;
    borderColor: string;
  }
> = {
  company: {
    label: 'Company Wide',
    description: 'Open to everyone in the company workspace',
    badgeText: 'Company Wide',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  team: {
    label: 'Team Only',
    description: 'Restricted to members of your team / department',
    badgeText: 'Team Only',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.12)',
    borderColor: 'rgba(168, 85, 247, 0.35)',
  },
  project: {
    label: 'Project Team',
    description: 'Restricted to teams & members involved in this project',
    badgeText: 'Project Team',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.12)',
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  private: {
    label: 'Private (Just Me)',
    description: 'Restricted to you only — hidden from all other teammates',
    badgeText: 'Private',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
};

/**
 * Extracts a unique canonical Google Drive resource ID (drive_file_id, drive_folder_id,
 * or canonical URL resource ID).
 * NOTE: Intentionally does NOT use item name for duplicity checks.
 */
function extractDriveResourceId(
  driveFileId?: string | null,
  driveFolderId?: string | null,
  webViewLink?: string | null,
  fallbackId?: string
): string {
  if (driveFileId && driveFileId.trim()) return `file:${driveFileId.trim()}`;
  if (driveFolderId && driveFolderId.trim()) return `folder:${driveFolderId.trim()}`;
  if (webViewLink) {
    const trimmed = webViewLink.trim();
    const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    if (folderMatch) return `folder:${folderMatch[1]}`;
    const fileMatch =
      trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
      trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (fileMatch) return `file:${fileMatch[1]}`;
    try {
      const u = new URL(trimmed);
      return `url:${u.origin}${u.pathname.replace(/\/+$/, '')}`;
    } catch {
      return `url:${trimmed}`;
    }
  }
  return `id:${fallbackId || 'unknown'}`;
}

function formatBytes(bytesStr?: string) {
  if (!bytesStr) return '—';
  const bytes = Number(bytesStr);
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

function formatDate(iso?: string) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function getFileTypeMeta(mimeType: string) {
  if (mimeType === 'application/vnd.google-apps.folder') {
    return {
      label: 'Folder',
      icon: <FolderOutlinedIcon sx={{ fontSize: 18, color: linearTokens.colors.status.in_progress.color }} />,
      color: linearTokens.colors.status.in_progress.color,
      bg: linearTokens.colors.status.in_progress.bg,
    };
  }
  if (mimeType.includes('google-apps.document') || mimeType.includes('word')) {
    return {
      label: 'Google Doc',
      icon: <DescriptionOutlinedIcon sx={{ fontSize: 18, color: linearTokens.colors.textSecondary }} />,
      color: linearTokens.colors.textSecondary,
      bg: linearTokens.colors.issueType.feature.bg,
    };
  }
  if (mimeType.includes('google-apps.spreadsheet') || mimeType.includes('sheet') || mimeType.includes('excel')) {
    return {
      label: 'Google Sheet',
      icon: <TableChartOutlinedIcon sx={{ fontSize: 18, color: linearTokens.colors.status.done.color }} />,
      color: linearTokens.colors.status.done.color,
      bg: linearTokens.colors.status.done.bg,
    };
  }
  if (mimeType.includes('google-apps.presentation') || mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
    return {
      label: 'Google Slides',
      icon: <SlideshowOutlinedIcon sx={{ fontSize: 18, color: linearTokens.colors.status.todo.color }} />,
      color: linearTokens.colors.status.todo.color,
      bg: linearTokens.colors.status.todo.bg,
    };
  }
  if (mimeType.includes('pdf')) {
    return {
      label: 'PDF Document',
      icon: <PictureAsPdfOutlinedIcon sx={{ fontSize: 18, color: linearTokens.colors.status.blocked.color }} />,
      color: linearTokens.colors.status.blocked.color,
      bg: linearTokens.colors.status.blocked.bg,
    };
  }
  if (mimeType.startsWith('image/')) {
    return {
      label: 'Image',
      icon: <ImageOutlinedIcon sx={{ fontSize: 18, color: '#8b5cf6' }} />,
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.12)',
    };
  }
  return {
    label: 'File',
    icon: <InsertDriveFileOutlinedIcon sx={{ fontSize: 18, color: linearTokens.colors.textTertiary }} />,
    color: linearTokens.colors.textTertiary,
    bg: 'rgba(255, 255, 255, 0.06)',
  };
}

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
  const { user, currentWorkspace } = useAuth();
  const workspaceId = currentWorkspace?.id || 'default';
  const currentUserId = user?.id;

  const [loading, setLoading] = useState(true);
  const [folderLoading, setFolderLoading] = useState(false);
  const highlightedDocRef = useRef<HTMLDivElement | null>(null);
  const [connected, setConnected] = useState(false);
  const [googleEmail, setGoogleEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [links, setLinks] = useState<LinkedDriveItem[]>([]);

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
  const [uploading, setUploading] = useState(false);
  const [linkingItems, setLinkingItems] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // User's department IDs, project IDs, and admin privileges
  const [userDepartmentIds, setUserDepartmentIds] = useState<string[]>([]);
  const [userProjectIds, setUserProjectIds] = useState<string[]>([]);
  const [isWorkspaceAdmin, setIsWorkspaceAdmin] = useState(false);

  // Teams & Projects Lists (props or auto-fetched)
  const [departmentsList, setDepartmentsList] = useState<any[]>(departmentsProp || []);
  const [projectsList, setProjectsList] = useState<any[]>(projectsProp || []);

  // Structure Tabs: Company Storage vs Teams vs Projects
  const [structureTab, setStructureTab] = useState<'company' | 'teams' | 'projects'>('company');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('all');
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>('all');

  // Modals
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [previewItem, setPreviewItem] = useState<DriveFileEntry | null>(null);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<DriveFileEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  // Move / Categorize / Permissions Modal
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [moveTarget, setMoveTarget] = useState<DriveFileEntry | null>(null);
  const [moveVisibility, setMoveVisibility] = useState<DocumentVisibility>('company');
  const [moveDepartmentId, setMoveDepartmentId] = useState<string>('');
  const [moveProjectId, setMoveProjectId] = useState<string>('');
  const [moving, setMoving] = useState(false);

  // Add Link Modal
  const [addLinkOpen, setAddLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [checkingLink, setCheckingLink] = useState(false);
  const [savingLink, setSavingLink] = useState(false);
  const [linkCheckError, setLinkCheckError] = useState<string | null>(null);
  const [inspectedLink, setInspectedLink] = useState<{
    driveId: string;
    isFolder: boolean;
    mimeType: string;
    webViewLink: string;
    isPublic: boolean;
    title: string;
    reason: string | null;
  } | null>(null);
  const [customLinkTitle, setCustomLinkTitle] = useState('');
  const [addLinkVisibility, setAddLinkVisibility] = useState<DocumentVisibility>('company');
  const [addLinkDepartmentId, setAddLinkDepartmentId] = useState<string>('');
  const [addLinkProjectId, setAddLinkProjectId] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const aiPdfInputRef = useRef<HTMLInputElement | null>(null);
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
  >({});
  const [indexingDocId, setIndexingDocId] = useState<string | null>(null);
  const [uploadingAiPdf, setUploadingAiPdf] = useState(false);
  const currentFolder = breadcrumbs[breadcrumbs.length - 1];
  const activeFolderId = currentFolder?.id || null;

  // Sync / fetch departments & projects
  useEffect(() => {
    if (departmentsProp && departmentsProp.length > 0) {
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
    if (projectsProp && projectsProp.length > 0) {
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

  // - myProjects: only projects the user is directly a member of or associated via team (unless workspace admin)
  const myProjects = useMemo(() => {
    if (isWorkspaceAdmin) return projectsList;
    return projectsList.filter((proj) => {
      const isDirectMember =
        userProjectIds.includes(proj.id) ||
        (Array.isArray(proj.memberIds) && proj.memberIds.includes(currentUserId));
      const isTeamInvolved = proj.department_id && userDepartmentIds.includes(proj.department_id);
      return Boolean(isDirectMember || isTeamInvolved);
    });
  }, [projectsList, userProjectIds, userDepartmentIds, currentUserId, isWorkspaceAdmin]);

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

  // Set default selection when opening Add Link Modal based on current structure tab
  useEffect(() => {
    if (addLinkOpen) {
      if (structureTab === 'teams') {
        setAddLinkVisibility('team');
        const defaultTeam =
          selectedTeamFilter !== 'all'
            ? selectedTeamFilter
            : myDepartments[0]?.id || departmentsList[0]?.id || '';
        setAddLinkDepartmentId(defaultTeam);
      } else if (structureTab === 'projects') {
        setAddLinkVisibility('project');
        const defaultProj =
          selectedProjectFilter !== 'all'
            ? selectedProjectFilter
            : myProjects[0]?.id || projectsList[0]?.id || '';
        setAddLinkProjectId(defaultProj);
      } else {
        setAddLinkVisibility('company');
      }
    }
  }, [addLinkOpen, structureTab, selectedTeamFilter, selectedProjectFilter, myDepartments, myProjects, departmentsList, projectsList]);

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
      if (!res.ok) throw new Error(data.error || "Couldn't check your Google Drive connection. Reload to try again.");
      setConnected(Boolean(data.connected));
      setGoogleEmail(data.googleEmail || null);
      setAccessToken(data.accessToken || null);
      setLinks(Array.isArray(data.links) ? data.links : []);

      if (Array.isArray(data.userDepartmentIds) && data.userDepartmentIds.length > 0) {
        setUserDepartmentIds((prev) => Array.from(new Set([...prev, ...data.userDepartmentIds])));
      }
      if (Array.isArray(data.userProjectIds) && data.userProjectIds.length > 0) {
        setUserProjectIds((prev) => Array.from(new Set([...prev, ...data.userProjectIds])));
      }
      if (typeof data.isAdmin === 'boolean') {
        setIsWorkspaceAdmin(data.isAdmin);
      }

      // Fetch AI indexing statuses for GodsEye (only when a real workspace is selected)
      if (workspaceId && workspaceId !== 'default') {
        try {
          const aiRes = await fetch(
            `/api/ai/ingest?workspaceId=${encodeURIComponent(workspaceId)}`,
            { headers, credentials: 'include', cache: 'no-store', signal }
          );
          if (aiRes.ok) {
            const aiData = await readJson(aiRes);
            if (signal.aborted) return;
            const map: Record<string, any> = {};
            (aiData.documents || []).forEach((d: any) => {
              if (d.source_ref) map[d.source_ref] = d;
              if (d.document_name) map[`name:${d.document_name}`] = d;
            });
            setAiDocsByRef(map);
          }
        } catch {
          // Non-fatal if AI tables not yet queried
        }
      }
    } catch (err: any) {
      if (signal.aborted || isAbortError(err)) return;
      setErrorMsg(err?.message || "Couldn't load Google Drive. Reload to try again.");
    } finally {
      if (statusRequestRef.current === request) setLoading(false);
    }
  }, [workspaceId, getAuthHeaders]);

  const loadFolderContents = useCallback(
    async (folderId: string) => {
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
          `/api/google-drive/files?folderId=${encodeURIComponent(folderId)}`,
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

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('drive=')) {
      const params = new URLSearchParams(window.location.search);
      const isConnected = params.get('drive') === 'connected';
      params.delete('drive');
      const search = params.toString();
      const cleanUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname;
      window.history.replaceState({}, '', cleanUrl);
      if (isConnected) {
        setSuccessMsg('✓ Google Drive connected successfully!');
      }
    }
  }, []);

  useEffect(() => {
    if (activeFolderId) {
      loadFolderContents(activeFolderId);
    }
  }, [activeFolderId, loadFolderContents]);

  const handleConnectDrive = () => {
    const returnTo =
      typeof window !== 'undefined'
        ? `${window.location.pathname}?view=documents`
        : '/dashboard?view=documents';
    window.location.href = `/api/google-drive/auth?returnTo=${encodeURIComponent(returnTo)}`;
  };

  const handleDisconnectDrive = async () => {
    setErrorMsg(null);
    setDisconnecting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/google-drive/status', {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to disconnect Google Drive.');
      setConnected(false);
      setAccessToken(null);
      setGoogleEmail(null);
      setBreadcrumbs([{ id: null, name: 'Linked Google Drive' }]);
      setSuccessMsg('Google Drive disconnected.');
    } catch (err: any) {
      setErrorMsg("Couldn't disconnect Google Drive. Try again.");
    } finally {
      setDisconnecting(false);
      setConfirmDisconnectOpen(false);
    }
  };

  const loadGooglePickerScript = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if (typeof window === 'undefined') return reject(new Error('No window'));
      if (window.google?.picker) return resolve();

      const existing = document.getElementById('google-api-script');
      if (existing) {
        existing.addEventListener('load', () => {
          window.gapi?.load('picker', () => resolve());
        });
        return;
      }

      const script = document.createElement('script');
      script.id = 'google-api-script';
      script.src = 'https://apis.google.com/js/api.js';
      script.async = true;
      script.onload = () => {
        window.gapi.load('picker', () => resolve());
      };
      script.onerror = () => reject(new Error('Failed to load Google Picker script.'));
      document.body.appendChild(script);
    });

  const handleOpenPicker = async () => {
    setErrorMsg(null);
    const developerKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || '';
    const appId = process.env.NEXT_PUBLIC_GOOGLE_APP_ID || '';

    if (!accessToken) {
      setErrorMsg('Google Drive token unavailable. Please reconnect Google Drive.');
      return;
    }

    try {
      await loadGooglePickerScript();
      const google = window.google;
      if (!google?.picker) {
        throw new Error('Google Picker API failed to initialize.');
      }

      const docsView = new google.picker.DocsView(google.picker.ViewId.DOCS)
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true);

      const targetScope = structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
      const targetVisibility = targetScope;
      const targetDeptId = structureTab === 'teams' && selectedTeamFilter !== 'all' ? selectedTeamFilter : myDepartments[0]?.id || null;
      const targetProjId = structureTab === 'projects' && selectedProjectFilter !== 'all' ? selectedProjectFilter : myProjects[0]?.id || null;

      const builder = new google.picker.PickerBuilder()
        .addView(docsView)
        .enableFeature(google.picker.Feature.MULTISELECT_ENABLED)
        .setOAuthToken(accessToken)
        .setCallback(async (data: any) => {
          if (data.action === google.picker.Action.PICKED) {
            const picked = (data.docs || []).map((doc: any) => ({
              id: doc.id,
              name: doc.name,
              mimeType: doc.mimeType,
              isFolder: doc.mimeType === 'application/vnd.google-apps.folder',
              webViewLink: doc.url,
              iconLink: doc.iconUrl,
              scope: targetScope,
              visibility: targetVisibility,
              departmentId: targetDeptId,
              projectId: targetProjId,
            }));
            if (picked.length > 0) {
              setLinkingItems(true);
              try {
                const headers = await getAuthHeaders('application/json');
                const saveRes = await fetch('/api/google-drive/status', {
                  method: 'POST',
                  headers,
                  credentials: 'include',
                  body: JSON.stringify({ workspaceId, items: picked }),
                });
                if (saveRes.ok) {
                  await loadStatus({ silent: true });
                  setSuccessMsg(`✓ Linked ${picked.length} item${picked.length > 1 ? 's' : ''} from Google Drive.`);
                } else {
                  const errData = await saveRes.json().catch(() => ({}));
                  setErrorMsg(errData.error || 'Failed to save selected Drive items.');
                }
              } catch (err: any) {
                setErrorMsg(err?.message || 'Error linking selected items.');
              } finally {
                setLinkingItems(false);
              }
            }
          }
        });

      if (developerKey) builder.setDeveloperKey(developerKey);
      if (appId) builder.setAppId(appId);

      const picker = builder.build();
      picker.setVisible(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to open Google Picker.');
    }
  };

  const handleUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (activeFolderId) {
        formData.append('folderId', activeFolderId);
      }

      const headers = await getAuthHeaders();
      const res = await fetch('/api/google-drive/files', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: formData,
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || 'Upload failed.');

      if (activeFolderId) {
        await loadFolderContents(activeFolderId);
      } else if (data.file) {
        const targetScope = structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
        const targetDeptId = structureTab === 'teams' && selectedTeamFilter !== 'all' ? selectedTeamFilter : myDepartments[0]?.id || null;
        const targetProjId = structureTab === 'projects' && selectedProjectFilter !== 'all' ? selectedProjectFilter : myProjects[0]?.id || null;

        const statusHeaders = await getAuthHeaders('application/json');
        await fetch('/api/google-drive/status', {
          method: 'POST',
          headers: statusHeaders,
          credentials: 'include',
          body: JSON.stringify({
            workspaceId,
            items: [{
              ...data.file,
              isFolder: false,
              scope: targetScope,
              visibility: targetScope,
              departmentId: targetDeptId,
              projectId: targetProjId,
            }],
          }),
        });
        await loadStatus({ silent: true });
      }
      setSuccessMsg(`✓ Uploaded "${file.name}" to Google Drive.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to upload file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    setCreatingFolder(true);
    setErrorMsg(null);
    try {
      const folderName = newFolderName.trim();
      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/google-drive/files', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          name: folderName,
          parentFolderId: activeFolderId || undefined,
        }),
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || 'Failed to create folder.');

      setNewFolderOpen(false);
      setNewFolderName('');

      if (activeFolderId) {
        await loadFolderContents(activeFolderId);
      } else if (data.folder) {
        const targetScope = structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
        const targetDeptId = structureTab === 'teams' && selectedTeamFilter !== 'all' ? selectedTeamFilter : myDepartments[0]?.id || null;
        const targetProjId = structureTab === 'projects' && selectedProjectFilter !== 'all' ? selectedProjectFilter : myProjects[0]?.id || null;

        const statusHeaders = await getAuthHeaders('application/json');
        await fetch('/api/google-drive/status', {
          method: 'POST',
          headers: statusHeaders,
          credentials: 'include',
          body: JSON.stringify({
            workspaceId,
            items: [{
              ...data.folder,
              isFolder: true,
              scope: targetScope,
              visibility: targetScope,
              departmentId: targetDeptId,
              projectId: targetProjId,
            }],
          }),
        });
        await loadStatus({ silent: true });
      }
      setSuccessMsg(`✓ Created folder "${folderName}" in Google Drive.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create folder.');
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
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
        body: JSON.stringify({
          workspaceId,
          linkId: entry.linkId || null,
          driveFileId: entry.id,
          documentName: entry.name,
          mimeType: entry.mimeType,
          visibility: entry.visibility || 'company',
          departmentId: entry.departmentId || null,
          projectId: entry.projectId || null,
        }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data.error || 'Failed to index PDF for GodsEye.');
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
        `✓ Indexed "${entry.name}" for GodsEye (${data.totalPages} page${data.totalPages === 1 ? '' : 's'}).`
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
      setErrorMsg(err?.message || 'Failed to index PDF for GodsEye.');
    } finally {
      setIndexingDocId(null);
    }
  };

  const handleDirectAiPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAiPdf(true);
    setErrorMsg(null);
    try {
      const targetVisibility =
        structureTab === 'teams' ? 'team' : structureTab === 'projects' ? 'project' : 'company';
      const targetDeptId =
        structureTab === 'teams' && selectedTeamFilter !== 'all'
          ? selectedTeamFilter
          : myDepartments[0]?.id || '';
      const targetProjId =
        structureTab === 'projects' && selectedProjectFilter !== 'all'
          ? selectedProjectFilter
          : myProjects[0]?.id || '';

      const formData = new FormData();
      formData.append('file', file);
      formData.append('workspaceId', workspaceId);
      formData.append('visibility', targetVisibility);
      if (targetVisibility === 'team' && targetDeptId) {
        formData.append('departmentId', targetDeptId);
      }
      if (targetVisibility === 'project' && targetProjId) {
        formData.append('projectId', targetProjId);
      }

      const headers = await getAuthHeaders();
      const res = await fetch('/api/ai/ingest', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: formData,
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data.error || 'Failed to ingest PDF for GodsEye.');
      }

      await loadStatus({ silent: true });
      setSuccessMsg(
        `✓ Indexed "${file.name}" for GodsEye (${data.totalPages} page${data.totalPages === 1 ? '' : 's'}, ${data.vectorsInserted} vector${data.vectorsInserted === 1 ? '' : 's'}).`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to index PDF.');
    } finally {
      setUploadingAiPdf(false);
      if (aiPdfInputRef.current) aiPdfInputRef.current.value = '';
    }
  };

  // Move / Permissions modal handler
  const handleOpenMoveModal = (entry: DriveFileEntry) => {
    setMoveTarget(entry);
    const vis = entry.visibility || (entry.scope as DocumentVisibility) || 'company';
    setMoveVisibility(vis);
    setMoveDepartmentId(entry.departmentId || myDepartments[0]?.id || departmentsList[0]?.id || '');
    setMoveProjectId(entry.projectId || myProjects[0]?.id || projectsList[0]?.id || '');
    setMoveModalOpen(true);
  };

  const handleSaveMove = async () => {
    if (!moveTarget?.linkId) return;
    setMoving(true);
    setErrorMsg(null);
    try {
      const scope =
        moveVisibility === 'company'
          ? 'company'
          : moveVisibility === 'team'
          ? 'team'
          : moveVisibility === 'project'
          ? 'project'
          : 'company';

      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/google-drive/status', {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          id: moveTarget.linkId,
          scope,
          visibility: moveVisibility,
          departmentId: moveVisibility === 'team' ? moveDepartmentId : null,
          projectId: moveVisibility === 'project' ? moveProjectId : null,
        }),
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || 'Failed to update document structure.');

      await loadStatus({ silent: true });
      setMoveModalOpen(false);
      const destName = VISIBILITY_CONFIG[moveVisibility]?.label || 'Workspace';
      setSuccessMsg(`✓ Updated access to "${destName}".`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not update document location.');
    } finally {
      setMoving(false);
    }
  };

  const resetAddLinkModal = () => {
    setAddLinkOpen(false);
    setLinkUrl('');
    setLinkCheckError(null);
    setInspectedLink(null);
    setCustomLinkTitle('');
  };

  const handleInspectLink = async () => {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      setLinkCheckError('Please paste a Google Drive, Docs, Sheets, Slides, or Folder URL.');
      return;
    }
    setCheckingLink(true);
    setLinkCheckError(null);
    try {
      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/google-drive/inspect-link', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data.error || 'Could not inspect this link.');
      }
      setInspectedLink(data);
      setCustomLinkTitle(data.title || '');
    } catch (err: any) {
      setInspectedLink(null);
      setLinkCheckError(err?.message || 'Failed to check Google Drive link.');
    } finally {
      setCheckingLink(false);
    }
  };

  const handleSaveInspectedLink = async () => {
    if (!inspectedLink) return;
    setSavingLink(true);
    setLinkCheckError(null);
    try {
      const finalTitle = customLinkTitle.trim() || inspectedLink.title;
      const targetScope =
        addLinkVisibility === 'company'
          ? 'company'
          : addLinkVisibility === 'team'
          ? 'team'
          : addLinkVisibility === 'project'
          ? 'project'
          : 'company';

      const headers = await getAuthHeaders('application/json');
      const res = await fetch('/api/google-drive/status', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          workspaceId,
          items: [
            {
              id: inspectedLink.driveId,
              name: finalTitle,
              mimeType: inspectedLink.mimeType,
              isFolder: inspectedLink.isFolder,
              webViewLink: inspectedLink.webViewLink,
              scope: targetScope,
              visibility: addLinkVisibility,
              departmentId: addLinkVisibility === 'team' ? addLinkDepartmentId : null,
              projectId: addLinkVisibility === 'project' ? addLinkProjectId : null,
            },
          ],
        }),
      });
      const data = await readJson(res);
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save Drive link.');
      }
      resetAddLinkModal();
      await loadStatus({ silent: true });
      setSuccessMsg(`✓ Added "${finalTitle}" to Workspace Documents.`);
    } catch (err: any) {
      setLinkCheckError(err?.message || 'Could not save Drive link.');
    } finally {
      setSavingLink(false);
    }
  };

  // Convert raw DB links to DriveFileEntry with hierarchy & deduplication for Company Storage
  const {
    companyDeduplicatedEntries,
    companyDuplicatesCount,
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

  // Option A Counts:
  // - Company Storage: unique documents
  // - Teams: count of documents in user's own teams
  // - Projects: count of documents in user's own projects
  const myDeptIds = useMemo(() => new Set(myDepartments.map((d) => d.id)), [myDepartments]);
  const myProjIds = useMemo(() => new Set(myProjects.map((p) => p.id)), [myProjects]);

  const companyTotalCount = companyDeduplicatedEntries.length;
  const teamsTotalCount = allWorkspaceEntries.filter(
    (e) => e.departmentId && myDeptIds.has(e.departmentId)
  ).length;
  const projectsTotalCount = allWorkspaceEntries.filter(
    (e) => e.projectId && myProjIds.has(e.projectId)
  ).length;

  // Filter items by current structure view (Company Storage vs Teams vs Projects)
  // Option A Logic:
  // - Teams tab only shows documents belonging to myDepartments
  // - Projects tab only shows documents belonging to myProjects
  const currentStructureEntries: DriveFileEntry[] = useMemo(() => {
    if (activeFolderId) {
      return folderItems;
    }
    if (structureTab === 'company') {
      return companyDeduplicatedEntries;
    }
    if (structureTab === 'teams') {
      const userTeamDocs = allWorkspaceEntries.filter(
        (e) => e.departmentId && myDeptIds.has(e.departmentId)
      );
      if (selectedTeamFilter === 'all') return userTeamDocs;
      return userTeamDocs.filter((e) => e.departmentId === selectedTeamFilter);
    }
    if (structureTab === 'projects') {
      const userProjDocs = allWorkspaceEntries.filter(
        (e) => e.projectId && myProjIds.has(e.projectId)
      );
      if (selectedProjectFilter === 'all') return userProjDocs;
      return userProjDocs.filter((e) => e.projectId === selectedProjectFilter);
    }
    return companyDeduplicatedEntries;
  }, [
    activeFolderId,
    folderItems,
    structureTab,
    companyDeduplicatedEntries,
    allWorkspaceEntries,
    myDeptIds,
    myProjIds,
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

  // Helper to render Location badge
  const getLocationMeta = useCallback(
    (entry: DriveFileEntry) => {
      if (entry.scope === 'project' || entry.projectId) {
        const proj = projectsList.find((p) => p.id === entry.projectId);
        return {
          type: 'project',
          label: proj ? proj.name : 'Project',
          icon: <TopicRoundedIcon sx={{ fontSize: 13, color: '#38bdf8' }} />,
          color: '#38bdf8',
          bg: 'rgba(56, 189, 248, 0.12)',
        };
      }
      if (entry.scope === 'team' || entry.departmentId) {
        const dept = departmentsList.find((d) => d.id === entry.departmentId);
        return {
          type: 'team',
          label: dept ? dept.name : 'Team',
          icon: <GroupsRoundedIcon sx={{ fontSize: 13, color: '#a855f7' }} />,
          color: '#a855f7',
          bg: 'rgba(168, 85, 247, 0.12)',
        };
      }
      return {
        type: 'company',
        label: 'Company Storage',
        icon: <CorporateFareRoundedIcon sx={{ fontSize: 13, color: '#10b981' }} />,
        color: '#10b981',
        bg: 'rgba(16, 185, 129, 0.12)',
      };
    },
    [projectsList, departmentsList]
  );

  // Helper for visibility / access badge
  const getAccessBadge = (visibility?: DocumentVisibility) => {
    const vis = visibility || 'company';
    const cfg = VISIBILITY_CONFIG[vis];
    return (
      <Tooltip title={cfg.description}>
        <Chip
          size="sm"
          variant="plain"
          startDecorator={
            vis === 'company' ? (
              <PublicRoundedIcon sx={{ fontSize: 11, color: cfg.color }} />
            ) : vis === 'team' ? (
              <GroupsRoundedIcon sx={{ fontSize: 11, color: cfg.color }} />
            ) : vis === 'project' ? (
              <TopicRoundedIcon sx={{ fontSize: 11, color: cfg.color }} />
            ) : (
              <LockOutlinedIcon sx={{ fontSize: 11, color: cfg.color }} />
            )
          }
          sx={{
            fontSize: '0.66rem',
            fontWeight: 600,
            bgcolor: cfg.bg,
            color: cfg.color,
            borderRadius: linearTokens.radii.sm,
            height: 20,
            px: 0.75,
            border: `1px solid ${cfg.borderColor}`,
          }}
        >
          {cfg.badgeText}
        </Chip>
      </Tooltip>
    );
  };

  // Reusable Access & Scope Selector component for Add Link and Move modals
  const renderAccessSelector = (
    currentVis: DocumentVisibility,
    onChangeVis: (vis: DocumentVisibility) => void,
    selectedDeptId: string,
    onChangeDeptId: (id: string) => void,
    selectedProjId: string,
    onChangeProjId: (id: string) => void
  ) => {
    const tiers: DocumentVisibility[] = ['company', 'team', 'project', 'private'];

    return (
      <Box sx={{ mb: 2 }}>
        <Typography level="body-xs" sx={{ color: '#ffffff', mb: 0.75, fontWeight: 600 }}>
          Who can access this document?
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, mb: 1.5 }}>
          {tiers.map((tier) => {
            const cfg = VISIBILITY_CONFIG[tier];
            const isSelected = currentVis === tier;

            return (
              <Box {...pressable({ pressed: isSelected })}
                key={tier}
                onClick={() => onChangeVis(tier)}
                sx={{
                  p: 1.25,
                  borderRadius: linearTokens.radii.sm,
                  cursor: 'pointer',
                  bgcolor: isSelected ? cfg.bg : linearTokens.colors.subtle,
                  border: `1px solid ${isSelected ? cfg.color : linearTokens.colors.borderSubtle}`,
                  transition: 'all 120ms ease',
                  '&:hover': {
                    bgcolor: isSelected ? cfg.bg : 'rgba(255, 255, 255, 0.07)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.35 }}>
                  {tier === 'company' ? (
                    <CorporateFareRoundedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  ) : tier === 'team' ? (
                    <GroupsRoundedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  ) : tier === 'project' ? (
                    <TopicRoundedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  ) : (
                    <LockOutlinedIcon sx={{ fontSize: 16, color: cfg.color }} />
                  )}
                  <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#ffffff' }}>
                    {cfg.label}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '0.67rem', color: linearTokens.colors.textSecondary, lineHeight: 1.35 }}>
                  {cfg.description}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* If Team Only selected, pick from user's teams */}
        {currentVis === 'team' && (
          <Box sx={{ mt: 1 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, mb: 0.5 }}>
              Select Team:
            </Typography>
            {myDepartments.length === 0 ? (
              <Typography level="body-xs" sx={{ color: '#f0bf00' }}>
                You are not currently assigned to any team.
              </Typography>
            ) : (
              <Select
                size="sm"
                value={selectedDeptId || myDepartments[0]?.id}
                onChange={(_, val) => onChangeDeptId(val || '')}
                sx={{
                  width: '100%',
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  borderRadius: linearTokens.radii.sm,
                }}
                slotProps={{
                  listbox: {
                    sx: {
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      color: '#ffffff',
                    },
                  },
                }}
              >
                {myDepartments.map((dept) => (
                  <Option key={dept.id} value={dept.id} sx={{ color: '#ffffff', fontSize: '0.8rem' }}>
                    {dept.name}
                  </Option>
                ))}
              </Select>
            )}
          </Box>
        )}

        {/* If Project Team selected, pick from user's projects */}
        {currentVis === 'project' && (
          <Box sx={{ mt: 1 }}>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, mb: 0.5 }}>
              Select Project:
            </Typography>
            {myProjects.length === 0 ? (
              <Typography level="body-xs" sx={{ color: '#f0bf00' }}>
                You are not currently involved in any project.
              </Typography>
            ) : (
              <Select
                size="sm"
                value={selectedProjId || myProjects[0]?.id}
                onChange={(_, val) => onChangeProjId(val || '')}
                sx={{
                  width: '100%',
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  borderRadius: linearTokens.radii.sm,
                }}
                slotProps={{
                  listbox: {
                    sx: {
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      color: '#ffffff',
                    },
                  },
                }}
              >
                {myProjects.map((proj) => (
                  <Option key={proj.id} value={proj.id} sx={{ color: '#ffffff', fontSize: '0.8rem' }}>
                    {proj.name}
                  </Option>
                ))}
              </Select>
            )}
          </Box>
        )}
      </Box>
    );
  };

  const renderAddLinkModal = () => (
    <Modal open={addLinkOpen} onClose={resetAddLinkModal}>
      <ModalDialog
        sx={{
          outline: 'none',
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          borderRadius: linearTokens.radii.lg,
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
          maxWidth: 540,
          width: '94vw',
          p: 2.5,
          gap: 1.5,
          color: '#ffffff',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShieldOutlinedIcon sx={{ fontSize: 20, color: '#10b981' }} />
            <Typography level="title-md" sx={{ color: '#ffffff', fontWeight: 600 }}>
              Add Google Drive Link
            </Typography>
          </Box>
          <IconButton aria-label="Close"
            size="sm"
            variant="plain"
            onClick={resetAddLinkModal}
            sx={{ color: linearTokens.colors.textTertiary, '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' } }}
          >
            <CloseRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
        <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, lineHeight: 1.55 }}>
          Paste any Google Drive, Docs, Sheets, Slides, or Folder URL. You can configure whether it is open company-wide or restricted.
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
          <Input
            autoFocus
            placeholder="https://drive.google.com/file/d/... or /drive/folders/..."
            value={linkUrl}
            onChange={(e) => {
              setLinkUrl(e.target.value);
              if (linkCheckError) setLinkCheckError(null);
              if (inspectedLink) setInspectedLink(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleInspectLink();
              }
            }}
            sx={{
              flex: 1,
              bgcolor: linearTokens.colors.subtle,
              color: '#ffffff',
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              borderRadius: linearTokens.radii.sm,
              fontSize: '0.8125rem',
              outline: 'none',
              boxShadow: 'none',
              '& input': { color: '#ffffff', outline: 'none', boxShadow: 'none' },
              '& input::placeholder': { color: linearTokens.colors.textMuted },
              '& input:focus': { outline: 'none', boxShadow: 'none' },
              '&:focus-within': {
                borderColor: linearTokens.colors.borderFocus,
                outline: 'none',
                boxShadow: 'none',
              },
            }}
          />
          <Button
            size="sm"
            loading={checkingLink}
            onClick={handleInspectLink}
            sx={{
              bgcolor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              px: 2.2,
              borderRadius: linearTokens.radii.sm,
              border: 'none',
              '&:hover': {
                bgcolor: '#e6e6e6',
              },
            }}
          >
            Check Link
          </Button>
        </Box>

        {linkCheckError && (
          <Box
            sx={{
              mt: 0.5,
              p: 1.25,
              borderRadius: linearTokens.radii.sm,
              bgcolor: 'rgba(235, 87, 87, 0.12)',
              border: `1px solid rgba(235, 87, 87, 0.35)`,
              color: '#ffffff',
              fontSize: '0.78rem',
            }}
          >
            {linkCheckError}
          </Box>
        )}

        {inspectedLink && (
          <Box
            sx={{
              mt: 0.5,
              p: 2,
              borderRadius: linearTokens.radii.md,
              bgcolor: linearTokens.colors.subtle,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              color: '#ffffff',
            }}
          >
            {/* Status Badge */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                {getFileTypeMeta(inspectedLink.mimeType).icon}
                <Chip
                  size="sm"
                  sx={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                    color: '#ffffff',
                    borderRadius: linearTokens.radii.sm,
                  }}
                >
                  {getFileTypeMeta(inspectedLink.mimeType).label}
                </Chip>
              </Box>

              {inspectedLink.isPublic ? (
                <Chip
                  size="sm"
                  startDecorator={<PublicRoundedIcon sx={{ fontSize: 13, color: '#ffffff' }} />}
                  sx={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    bgcolor: 'rgba(39, 166, 68, 0.25)',
                    color: '#ffffff',
                    borderRadius: linearTokens.radii.sm,
                  }}
                >
                  Available to everyone
                </Chip>
              ) : (
                <Chip
                  size="sm"
                  startDecorator={<LockOutlinedIcon sx={{ fontSize: 13, color: '#ffffff' }} />}
                  sx={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    bgcolor: 'rgba(240, 191, 0, 0.25)',
                    color: '#ffffff',
                    borderRadius: linearTokens.radii.sm,
                  }}
                >
                  Private / Restricted
                </Chip>
              )}
            </Box>

            {/* Private Warning & Step-by-Step Instructions */}
            {!inspectedLink.isPublic && (
              <Box
                sx={{
                  mb: 2,
                  p: 1.5,
                  borderRadius: linearTokens.radii.sm,
                  bgcolor: 'rgba(240, 191, 0, 0.06)',
                  border: `1px solid rgba(240, 191, 0, 0.2)`,
                  borderLeft: '3px solid #f0bf00',
                  color: '#ffffff',
                }}
              >
                <Typography
                  level="title-sm"
                  sx={{
                    color: '#ffffff',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    mb: 0.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                  }}
                >
                  <InfoOutlinedIcon sx={{ fontSize: 15, color: '#f0bf00' }} />
                  Make this link available to everyone
                </Typography>
                <Typography
                  level="body-xs"
                  sx={{ color: '#ffffff', opacity: 0.9, lineHeight: 1.55, mb: 1.25 }}
                >
                  Right now this link requires sign-in, so teammates without direct Drive access won’t be able to open or preview it:
                </Typography>
                <Box
                  component="ol"
                  sx={{
                    m: 0,
                    pl: 2.2,
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    lineHeight: 1.65,
                  }}
                >
                  <li>Open the file in Google Drive and click <strong>Share</strong> (top right).</li>
                  <li>Under <strong>General access</strong>, change <em>Restricted</em> to <strong>Anyone with the link</strong>.</li>
                  <li>Click <strong>Done</strong>, then click <strong>Re-check Access</strong> below.</li>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
                  <Button
                    size="sm"
                    component="a"
                    href={inspectedLink.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    startDecorator={<OpenInNewRoundedIcon sx={{ fontSize: 13, color: '#000000' }} />}
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#000000',
                      bgcolor: '#ffffff',
                      borderRadius: linearTokens.radii.sm,
                      border: 'none',
                      '&:hover': {
                        bgcolor: '#e6e6e6',
                      },
                    }}
                  >
                    Open in Drive to Share
                  </Button>
                  <Button
                    size="sm"
                    loading={checkingLink}
                    onClick={handleInspectLink}
                    startDecorator={<RefreshRoundedIcon sx={{ fontSize: 13, color: '#000000' }} />}
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#000000',
                      bgcolor: '#ffffff',
                      borderRadius: linearTokens.radii.sm,
                      border: 'none',
                      '&:hover': {
                        bgcolor: '#e6e6e6',
                      },
                    }}
                  >
                    Re-check Access
                  </Button>
                </Box>
              </Box>
            )}

            {/* Editable Title */}
            <Typography level="body-xs" sx={{ color: '#ffffff', mb: 0.5, fontWeight: 500 }}>
              Document Title
            </Typography>
            <Input
              size="sm"
              value={customLinkTitle}
              onChange={(e) => setCustomLinkTitle(e.target.value)}
              placeholder="Enter a title for this document"
              sx={{
                bgcolor: linearTokens.colors.subtle,
                color: '#ffffff',
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                borderRadius: linearTokens.radii.sm,
                fontSize: '0.8125rem',
                mb: 2,
                outline: 'none',
                boxShadow: 'none',
                '& input': { color: '#ffffff', outline: 'none', boxShadow: 'none' },
                '& input::placeholder': { color: linearTokens.colors.textMuted },
                '& input:focus': { outline: 'none', boxShadow: 'none' },
                '&:focus-within': {
                  borderColor: linearTokens.colors.borderFocus,
                  outline: 'none',
                  boxShadow: 'none',
                },
              }}
            />

            {/* Granular Visibility & Access Control */}
            {renderAccessSelector(
              addLinkVisibility,
              setAddLinkVisibility,
              addLinkDepartmentId,
              setAddLinkDepartmentId,
              addLinkProjectId,
              setAddLinkProjectId
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
              <Button
                variant="outlined"
                size="sm"
                onClick={resetAddLinkModal}
                sx={{
                  color: '#ffffff',
                  borderColor: linearTokens.colors.borderSubtle,
                  bgcolor: 'transparent',
                  fontWeight: 500,
                  borderRadius: linearTokens.radii.sm,
                  '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' },
                }}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                loading={savingLink}
                onClick={handleSaveInspectedLink}
                sx={{
                  bgcolor: '#ffffff',
                  color: '#000000',
                  fontWeight: 600,
                  px: 2.5,
                  borderRadius: linearTokens.radii.sm,
                  border: 'none',
                  '&:hover': { bgcolor: '#e6e6e6' },
                }}
              >
                {inspectedLink.isPublic ? 'Add to Documents' : 'Save Anyway'}
              </Button>
            </Box>
          </Box>
        )}
      </ModalDialog>
    </Modal>
  );

  // Move / Permissions Modal
  const renderMoveModal = () => (
    <Modal open={moveModalOpen} onClose={() => setMoveModalOpen(false)}>
      <ModalDialog
        sx={{
          outline: 'none',
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          borderRadius: linearTokens.radii.lg,
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
          maxWidth: 480,
          width: '92vw',
          p: 2.5,
          color: '#ffffff',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShieldOutlinedIcon sx={{ fontSize: 20, color: '#10b981' }} />
            <Typography level="title-md" sx={{ color: '#ffffff', fontWeight: 600 }}>
              Access &amp; Location
            </Typography>
          </Box>
          <IconButton aria-label="Close"
            size="sm"
            variant="plain"
            onClick={() => setMoveModalOpen(false)}
            sx={{ color: linearTokens.colors.textTertiary, '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' } }}
          >
            <CloseRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, mb: 2 }}>
          Configure who can access &quot;{moveTarget?.name}&quot; across the workspace.
        </Typography>

        {renderAccessSelector(
          moveVisibility,
          setMoveVisibility,
          moveDepartmentId,
          setMoveDepartmentId,
          moveProjectId,
          setMoveProjectId
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
          <Button
            variant="outlined"
            size="sm"
            onClick={() => setMoveModalOpen(false)}
            sx={{
              color: '#ffffff',
              borderColor: linearTokens.colors.borderSubtle,
              bgcolor: 'transparent',
              fontWeight: 500,
              borderRadius: linearTokens.radii.sm,
              '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' },
            }}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            loading={moving}
            onClick={handleSaveMove}
            sx={{
              bgcolor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              px: 2.5,
              borderRadius: linearTokens.radii.sm,
              border: 'none',
              '&:hover': { bgcolor: '#e6e6e6' },
            }}
          >
            Save Access
          </Button>
        </Box>
      </ModalDialog>
    </Modal>
  );

  const docShimmerSx = {
    background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.03) 25%, rgba(255, 255, 255, 0.09) 50%, rgba(255, 255, 255, 0.03) 75%)',
    backgroundSize: '200% 100%',
    animation: 'docShimmer 1.6s ease-in-out infinite',
    '@keyframes docShimmer': {
      '0%': { backgroundPosition: '200% 0' },
      '100%': { backgroundPosition: '-200% 0' },
    },
  };

  const renderSkeletonRows = (count = 7) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, pt: 0.5 }}>
      {Array.from({ length: count }).map((_, idx) => {
        const nameWidths = ['52%', '68%', '44%', '62%', '58%', '74%', '48%'];
        return (
          <Box
            key={idx}
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr auto',
                sm: 'minmax(200px, 1fr) 200px 96px 72px 136px 196px',
              },
              alignItems: 'center',
              gap: 1.5,
              px: { xs: 1.5, md: 2 },
              minHeight: linearTokens.dimensions.rowHeight,
              py: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box sx={{ width: 18, height: 18, borderRadius: linearTokens.radii.xs, flexShrink: 0, ...docShimmerSx }} />
              <Box sx={{ width: nameWidths[idx % nameWidths.length], height: 12, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.75 }}>
              <Box sx={{ width: 88, height: 20, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
              <Box sx={{ width: 72, height: 20, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Box sx={{ width: 68, height: 20, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Box sx={{ width: 38, height: 11, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Box sx={{ width: 76, height: 11, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.75 }}>
              <Box sx={{ width: 22, height: 22, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
              <Box sx={{ width: 22, height: 22, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
              <Box sx={{ width: 22, height: 22, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
            </Box>
          </Box>
        );
      })}
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: '#000000', color: '#ffffff', minHeight: '100%' }}>
        {/* Header Skeleton */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            pb: 2,
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box sx={{ width: 190, height: 22, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
              <Box sx={{ width: 110, height: 20, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
            </Box>
            <Box sx={{ width: 240, height: 12, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 120, height: 30, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
            <Box sx={{ width: 140, height: 30, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
          </Box>
        </Box>

        {/* Structure Tabs Skeleton */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            pt: 2,
            pb: 1.5,
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
          }}
        >
          <Box sx={{ width: 148, height: 30, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
          <Box sx={{ width: 112, height: 30, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
          <Box sx={{ width: 118, height: 30, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
        </Box>

        {/* Sub-Bar Skeleton */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.5 }}>
          <Box sx={{ width: 160, height: 18, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
          <Box sx={{ width: { xs: 140, sm: 260 }, height: 30, borderRadius: linearTokens.radii.sm, ...docShimmerSx }} />
        </Box>

        {/* Table Header Skeleton */}
        <Box
          sx={{
            display: { xs: 'none', sm: 'grid' },
            gridTemplateColumns: 'minmax(200px, 1fr) 200px 96px 72px 136px 196px',
            gap: 1.5,
            px: { xs: 1.5, md: 2 },
            py: 0.85,
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
          }}
        >
          <Box sx={{ width: 42, height: 10, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
          <Box sx={{ width: 96, height: 10, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
          <Box sx={{ width: 36, height: 10, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
          <Box sx={{ width: 32, height: 10, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
          <Box sx={{ width: 58, height: 10, borderRadius: linearTokens.radii.xs, ...docShimmerSx }} />
          <Box sx={{ width: 50, height: 10, borderRadius: linearTokens.radii.xs, ml: 'auto', ...docShimmerSx }} />
        </Box>

        {renderSkeletonRows(7)}
      </Box>
    );
  }

  if (!connected && links.length === 0) {
    return (
      <Box sx={{ bgcolor: '#000000', color: '#ffffff', minHeight: '100%', py: 8 }}>
        <Box
          sx={{
            py: 6,
            px: 3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            maxWidth: 540,
            mx: 'auto',
            color: '#ffffff',
          }}
        >
          <Box
            sx={{
              width: 50,
              height: 50,
              borderRadius: linearTokens.radii.lg,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              bgcolor: linearTokens.colors.subtle,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2.5,
              color: '#ffffff',
            }}
          >
            <CloudQueueRoundedIcon sx={{ fontSize: 26, color: '#ffffff' }} />
          </Box>
          <Typography
            level="h3"
            sx={{ color: '#ffffff', fontWeight: 600, mb: 1, letterSpacing: '-0.02em' }}
          >
            Workspace Documents
          </Typography>
          <Typography
            level="body-md"
            sx={{ color: linearTokens.colors.textSecondary, lineHeight: 1.6, mb: 3 }}
          >
            Add shared Google Drive, Docs, Sheets, or Slides links instantly without connecting an API account—or connect your Google Drive to browse folders and upload files directly.
          </Typography>

          <Box
            sx={{
              p: 2,
              mb: 3.5,
              width: '100%',
              textAlign: 'left',
              borderRadius: linearTokens.radii.md,
              bgcolor: linearTokens.colors.subtle,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              color: '#ffffff',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
              <ShieldOutlinedIcon sx={{ fontSize: 16, color: '#10b981' }} />
              <Typography level="title-sm" sx={{ color: '#ffffff', fontWeight: 600 }}>
                Granular Permissions &amp; Structure
              </Typography>
            </Box>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, lineHeight: 1.55 }}>
              Choose whether each document is <strong>Company Wide</strong>, restricted to your <strong>Team</strong>, restricted to a <strong>Project</strong>, or kept <strong>Private</strong>.
            </Typography>
          </Box>

          {errorMsg && (
            <Box
              sx={{
                mb: 3,
                p: 1.5,
                width: '100%',
                borderRadius: linearTokens.radii.sm,
                bgcolor: '#1a0000',
                border: '1px solid rgba(235, 87, 87, 0.5)',
                color: '#ffffff',
                fontSize: '0.8rem',
              }}
            >
              {errorMsg}
            </Box>
          )}

          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5 }}>
            <Button
              size="lg"
              onClick={() => setAddLinkOpen(true)}
              startDecorator={<AddLinkRoundedIcon sx={{ fontSize: 18, color: '#000000' }} />}
              sx={{
                bgcolor: '#ffffff',
                color: '#000000',
                fontWeight: 600,
                px: 2.5,
                border: 'none',
                borderRadius: linearTokens.radii.sm,
                '&:hover': { bgcolor: '#e6e6e6' },
              }}
            >
              Add Drive Link
            </Button>

            <Button
              size="lg"
              onClick={handleConnectDrive}
              startDecorator={<AddToDriveRoundedIcon sx={{ fontSize: 18, color: '#000000' }} />}
              sx={{
                bgcolor: '#ffffff',
                color: '#000000',
                fontWeight: 600,
                px: 3,
                border: 'none',
                borderRadius: linearTokens.radii.sm,
                '&:hover': { bgcolor: '#e6e6e6' },
              }}
            >
              Connect Google Drive
            </Button>
          </Box>
        </Box>

        {/* Add Drive Link Modal */}
        {renderAddLinkModal()}
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: '#000000', color: '#ffffff', minHeight: '100%' }}>
      {/* Header Info & Connection Bar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          pb: 2,
          borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Typography
              level="h4"
              sx={{ color: '#ffffff', fontWeight: 600, letterSpacing: '-0.01em' }}
            >
              Workspace Documents
            </Typography>
            <Chip
              size="sm"
              variant="plain"
              startDecorator={
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: connected ? '#27a644' : '#f0bf00',
                  }}
                />
              }
              sx={{
                bgcolor: linearTokens.colors.subtle,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                color: linearTokens.colors.textSecondary,
                fontSize: '0.72rem',
                fontWeight: 500,
                borderRadius: linearTokens.radii.sm,
              }}
            >
              {connected
                ? `Drive Connected${googleEmail ? ` · ${googleEmail}` : ''}`
                : 'Link-Only Mode'}
            </Chip>
          </Box>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
            {activeFolderId
              ? `Exploring folder "${currentFolder.name}" · ${displayedEntries.length} item${displayedEntries.length === 1 ? '' : 's'}`
              : structureTab === 'company'
              ? `${folderCount} folder${folderCount === 1 ? '' : 's'}, ${fileCount} file${fileCount === 1 ? '' : 's'} in Company Storage${
                  companyDuplicatesCount > 0
                    ? ` · ${companyDuplicatesCount} duplicate${companyDuplicatesCount === 1 ? '' : 's'} hidden`
                    : ''
                }`
              : `${folderCount} folder${folderCount === 1 ? '' : 's'}, ${fileCount} file${fileCount === 1 ? '' : 's'} in ${
                  structureTab === 'teams'
                    ? selectedTeamFilter !== 'all'
                      ? myDepartments.find((d) => d.id === selectedTeamFilter)?.name || 'Team'
                      : 'My Teams'
                    : selectedProjectFilter !== 'all'
                    ? myProjects.find((p) => p.id === selectedProjectFilter)?.name || 'Project'
                    : 'My Projects'
                }`}
          </Typography>
        </Box>

        {/* Global Toolbar Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <input
            ref={fileInputRef}
            type="file"
            style={{ display: 'none' }}
            onChange={handleUploadChange}
          />
          <input
            ref={aiPdfInputRef}
            type="file"
            accept=".pdf,.txt,.md,.markdown,.py,.json,.csv,.ts,.tsx,.js,.jsx,.sql,.yaml,.yml"
            style={{ display: 'none' }}
            onChange={handleDirectAiPdfUpload}
          />

          <Button
            size="sm"
            loading={uploadingAiPdf}
            onClick={() => aiPdfInputRef.current?.click()}
            startDecorator={<AutoAwesomeOutlinedIcon sx={{ fontSize: 15, color: '#000000' }} />}
            sx={{
              bgcolor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              fontSize: '0.78rem',
              border: 'none',
              borderRadius: linearTokens.radii.sm,
              '&:hover': { bgcolor: '#e6e6e6' },
            }}
          >
            Index File for GodsEye
          </Button>

          <Button
            size="sm"
            onClick={() => setAddLinkOpen(true)}
            startDecorator={<AddLinkRoundedIcon sx={{ fontSize: 16, color: '#000000' }} />}
            sx={{
              bgcolor: '#ffffff',
              color: '#000000',
              fontWeight: 600,
              fontSize: '0.78rem',
              border: 'none',
              borderRadius: linearTokens.radii.sm,
              '&:hover': { bgcolor: '#e6e6e6' },
            }}
          >
            Add Drive Link
          </Button>

          {connected ? (
            <>
              <Button
                size="sm"
                onClick={handleOpenPicker}
                startDecorator={<AddToDriveRoundedIcon sx={{ fontSize: 16, color: '#000000' }} />}
                sx={{
                  bgcolor: '#ffffff',
                  color: '#000000',
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  border: 'none',
                  borderRadius: linearTokens.radii.sm,
                  '&:hover': { bgcolor: '#e6e6e6' },
                }}
              >
                Select from Drive
              </Button>

              <Button
                size="sm"
                loading={uploading}
                onClick={() => fileInputRef.current?.click()}
                startDecorator={<UploadFileOutlinedIcon sx={{ fontSize: 15, color: '#000000' }} />}
                sx={{
                  bgcolor: '#ffffff',
                  color: '#000000',
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  border: 'none',
                  borderRadius: linearTokens.radii.sm,
                  '&:hover': { bgcolor: '#e6e6e6' },
                }}
              >
                Upload File
              </Button>

              <Button
                size="sm"
                onClick={() => setNewFolderOpen(true)}
                startDecorator={<CreateNewFolderOutlinedIcon sx={{ fontSize: 15, color: '#000000' }} />}
                sx={{
                  bgcolor: '#ffffff',
                  color: '#000000',
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  border: 'none',
                  borderRadius: linearTokens.radii.sm,
                  '&:hover': { bgcolor: '#e6e6e6' },
                }}
              >
                New Folder
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              onClick={handleConnectDrive}
              startDecorator={<AddToDriveRoundedIcon sx={{ fontSize: 15, color: '#000000' }} />}
              sx={{
                bgcolor: '#ffffff',
                color: '#000000',
                fontWeight: 600,
                fontSize: '0.78rem',
                border: 'none',
                borderRadius: linearTokens.radii.sm,
                '&:hover': { bgcolor: '#e6e6e6' },
              }}
            >
              Connect Google Drive
            </Button>
          )}

          <Tooltip title="Refresh">
            <IconButton
              size="sm"
              variant="plain"
              onClick={() =>
                activeFolderId ? loadFolderContents(activeFolderId) : loadStatus()
              }
              sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)', color: '#ffffff' } }}
            >
              <RefreshRoundedIcon sx={{ fontSize: 17, color: '#ffffff' }} />
            </IconButton>
          </Tooltip>

          {connected && (
            <Tooltip title="Disconnect Google Drive">
              <IconButton
                size="sm"
                variant="plain"
                aria-label="Disconnect Google Drive"
                onClick={() => setConfirmDisconnectOpen(true)}
                sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)', color: '#ffffff' } }}
              >
                <LinkOffRoundedIcon sx={{ fontSize: 17, color: '#ffffff' }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* 3-Way Structure Bar: Company Storage | Teams | Projects */}
      {!activeFolderId && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            pt: 2,
            pb: 1.5,
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
          }}
        >
          {/* Structure Segmented Tabs */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
            <Box {...pressable({ pressed: structureTab === 'company' })}
              onClick={() => setStructureTab('company')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.8,
                px: 1.5,
                py: 0.6,
                borderRadius: linearTokens.radii.sm,
                cursor: 'pointer',
                bgcolor: structureTab === 'company' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: structureTab === 'company' ? '#ffffff' : linearTokens.colors.textSecondary,
                fontWeight: structureTab === 'company' ? 600 : 500,
                fontSize: '0.8125rem',
                transition: 'all 120ms ease',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)', color: '#ffffff' },
              }}
            >
              <CorporateFareRoundedIcon
                sx={{
                  fontSize: 16,
                  color: structureTab === 'company' ? '#10b981' : linearTokens.colors.textTertiary,
                }}
              />
              <span>Company Storage</span>
              <Chip
                size="sm"
                sx={{
                  fontSize: '0.65rem',
                  height: 18,
                  px: 0.6,
                  bgcolor: structureTab === 'company' ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                  color: '#ffffff',
                  borderRadius: linearTokens.radii.xs,
                }}
              >
                {companyTotalCount}
              </Chip>
              {companyDuplicatesCount > 0 && (
                <Tooltip title={`${companyDuplicatesCount} duplicate Google Drive item${companyDuplicatesCount === 1 ? '' : 's'} hidden in Company Storage (matched by unique Google Drive Resource ID)`}>
                  <Chip
                    size="sm"
                    sx={{
                      fontSize: '0.62rem',
                      height: 18,
                      px: 0.6,
                      bgcolor: 'rgba(255, 255, 255, 0.04)',
                      color: linearTokens.colors.textTertiary,
                      borderRadius: linearTokens.radii.xs,
                      fontWeight: 500,
                      border: 'none',
                    }}
                  >
                    {companyDuplicatesCount} hidden
                  </Chip>
                </Tooltip>
              )}
            </Box>

            <Box {...pressable({ pressed: structureTab === 'teams' })}
              onClick={() => setStructureTab('teams')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.8,
                px: 1.5,
                py: 0.6,
                borderRadius: linearTokens.radii.sm,
                cursor: 'pointer',
                bgcolor: structureTab === 'teams' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: structureTab === 'teams' ? '#ffffff' : linearTokens.colors.textSecondary,
                fontWeight: structureTab === 'teams' ? 600 : 500,
                fontSize: '0.8125rem',
                transition: 'all 120ms ease',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)', color: '#ffffff' },
              }}
            >
              <GroupsRoundedIcon
                sx={{
                  fontSize: 16,
                  color: structureTab === 'teams' ? '#a855f7' : linearTokens.colors.textTertiary,
                }}
              />
              <span>My Teams</span>
              <Chip
                size="sm"
                sx={{
                  fontSize: '0.65rem',
                  height: 18,
                  px: 0.6,
                  bgcolor: structureTab === 'teams' ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                  color: '#ffffff',
                  borderRadius: linearTokens.radii.xs,
                }}
              >
                {teamsTotalCount}
              </Chip>
            </Box>

            <Box {...pressable({ pressed: structureTab === 'projects' })}
              onClick={() => setStructureTab('projects')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.8,
                px: 1.5,
                py: 0.6,
                borderRadius: linearTokens.radii.sm,
                cursor: 'pointer',
                bgcolor: structureTab === 'projects' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: structureTab === 'projects' ? '#ffffff' : linearTokens.colors.textSecondary,
                fontWeight: structureTab === 'projects' ? 600 : 500,
                fontSize: '0.8125rem',
                transition: 'all 120ms ease',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)', color: '#ffffff' },
              }}
            >
              <TopicRoundedIcon
                sx={{
                  fontSize: 16,
                  color: structureTab === 'projects' ? '#38bdf8' : linearTokens.colors.textTertiary,
                }}
              />
              <span>My Projects</span>
              <Chip
                size="sm"
                sx={{
                  fontSize: '0.65rem',
                  height: 18,
                  px: 0.6,
                  bgcolor: structureTab === 'projects' ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                  color: '#ffffff',
                  borderRadius: linearTokens.radii.xs,
                }}
              >
                {projectsTotalCount}
              </Chip>
            </Box>
          </Box>

          {/* Option A Sub-Filters: Restricted to User's Teams or User's Projects */}
          {structureTab === 'teams' && myDepartments.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                Team:
              </Typography>
              <Select
                size="sm"
                value={selectedTeamFilter}
                onChange={(_, val) => setSelectedTeamFilter(val || 'all')}
                sx={{
                  minWidth: 170,
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  color: '#ffffff',
                  fontSize: '0.78rem',
                  borderRadius: linearTokens.radii.sm,
                  '&:hover': { bgcolor: linearTokens.colors.hover },
                }}
                slotProps={{
                  listbox: {
                    sx: {
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      color: '#ffffff',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.8)',
                    },
                  },
                }}
              >
                <Option value="all" sx={{ color: '#ffffff', fontSize: '0.78rem' }}>
                  All My Teams ({teamsTotalCount})
                </Option>
                {myDepartments.map((dept) => {
                  const count = allWorkspaceEntries.filter((e) => e.departmentId === dept.id).length;
                  return (
                    <Option key={dept.id} value={dept.id} sx={{ color: '#ffffff', fontSize: '0.78rem' }}>
                      {dept.name} ({count})
                    </Option>
                  );
                })}
              </Select>
            </Box>
          )}

          {structureTab === 'projects' && myProjects.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary }}>
                Project:
              </Typography>
              <Select
                size="sm"
                value={selectedProjectFilter}
                onChange={(_, val) => setSelectedProjectFilter(val || 'all')}
                sx={{
                  minWidth: 170,
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  color: '#ffffff',
                  fontSize: '0.78rem',
                  borderRadius: linearTokens.radii.sm,
                  '&:hover': { bgcolor: linearTokens.colors.hover },
                }}
                slotProps={{
                  listbox: {
                    sx: {
                      bgcolor: linearTokens.colors.elevated,
                      border: `1px solid ${linearTokens.colors.borderMedium}`,
                      color: '#ffffff',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.8)',
                    },
                  },
                }}
              >
                <Option value="all" sx={{ color: '#ffffff', fontSize: '0.78rem' }}>
                  All My Projects ({projectsTotalCount})
                </Option>
                {myProjects.map((proj) => {
                  const count = allWorkspaceEntries.filter((e) => e.projectId === proj.id).length;
                  return (
                    <Option key={proj.id} value={proj.id} sx={{ color: '#ffffff', fontSize: '0.78rem' }}>
                      {proj.name} ({count})
                    </Option>
                  );
                })}
              </Select>
            </Box>
          )}
        </Box>
      )}

      {/* Navigation Sub-Bar: Breadcrumbs + Live Search */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          py: 1.5,
        }}
      >
        {/* Breadcrumb Path */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${crumb.id || 'root'}-${idx}`}>
                {idx > 0 && (
                  <ChevronRightRoundedIcon
                    sx={{ fontSize: 15, color: linearTokens.colors.textMuted }}
                  />
                )}
                <Box {...pressable({ current: isLast })}
                  onClick={() => {
                    if (!isLast) {
                      setBreadcrumbs(breadcrumbs.slice(0, idx + 1));
                    }
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.6,
                    px: 0.75,
                    py: 0.35,
                    borderRadius: linearTokens.radii.xs,
                    cursor: isLast ? 'default' : 'pointer',
                    bgcolor: 'transparent',
                    border: 'none',
                    color: isLast ? '#ffffff' : linearTokens.colors.textTertiary,
                    '&:hover': !isLast
                      ? { color: '#ffffff', bgcolor: linearTokens.colors.hover }
                      : {},
                  }}
                >
                  {idx === 0 ? (
                    <FolderOpenRoundedIcon sx={{ fontSize: 15, color: isLast ? '#ffffff' : linearTokens.colors.textTertiary }} />
                  ) : (
                    <FolderOutlinedIcon sx={{ fontSize: 15, color: isLast ? '#ffffff' : linearTokens.colors.textTertiary }} />
                  )}
                  <Typography
                    sx={{
                      fontSize: '0.8rem',
                      fontWeight: isLast ? 600 : 400,
                      color: isLast ? '#ffffff' : linearTokens.colors.textTertiary,
                    }}
                  >
                    {crumb.name}
                  </Typography>
                </Box>
              </React.Fragment>
            );
          })}
        </Box>

        {/* Live Filter Input */}
        <Input
          size="sm"
          placeholder="Filter documents by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          startDecorator={<SearchRoundedIcon sx={{ fontSize: 15, color: linearTokens.colors.textTertiary }} />}
          endDecorator={
            searchQuery ? (
              <IconButton aria-label="Clear search" size="sm" variant="plain" onClick={() => setSearchQuery('')} sx={{ color: linearTokens.colors.textTertiary, '&:hover': { color: '#ffffff' } }}>
                <CloseRoundedIcon sx={{ fontSize: 13 }} />
              </IconButton>
            ) : null
          }
          sx={{
            width: { xs: '100%', sm: 260 },
            bgcolor: linearTokens.colors.subtle,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            borderRadius: linearTokens.radii.sm,
            color: '#ffffff',
            fontSize: '0.78rem',
            outline: 'none',
            boxShadow: 'none',
            '& input': { color: '#ffffff', outline: 'none', boxShadow: 'none' },
            '& input::placeholder': { color: linearTokens.colors.textMuted },
            '& input:focus': { outline: 'none', boxShadow: 'none' },
            '&:focus-within': {
              borderColor: linearTokens.colors.borderFocus,
              outline: 'none',
              boxShadow: 'none',
            },
          }}
        />
      </Box>

      {/* Linking Progress Toast */}
      {linkingItems && (
        <Box
          sx={{
            mb: 2,
            px: 2,
            py: 1.25,
            borderRadius: linearTokens.radii.sm,
            bgcolor: linearTokens.colors.subtle,
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            color: '#ffffff',
          }}
        >
          <CircularProgress size="sm" />
          <Typography level="body-xs" sx={{ color: '#ffffff', fontWeight: 500 }}>
            Linking selected items from Google Drive into this workspace...
          </Typography>
        </Box>
      )}

      {/* Success Notification Banner */}
      {successMsg && (
        <Box
          sx={{
            mb: 2,
            px: 2,
            py: 1.25,
            borderRadius: linearTokens.radii.sm,
            bgcolor: 'rgba(39, 166, 68, 0.25)',
            border: '1px solid #27a644',
            color: '#ffffff',
            fontSize: '0.8125rem',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckRoundedIcon sx={{ fontSize: 16, color: '#ffffff' }} />
            <span>{successMsg}</span>
          </Box>
          <IconButton aria-label="Dismiss message"
            size="sm"
            variant="plain"
            onClick={() => setSuccessMsg(null)}
            sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)' } }}
          >
            <CloseRoundedIcon sx={{ fontSize: 14, color: '#ffffff' }} />
          </IconButton>
        </Box>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <Box
          sx={{
            mb: 2,
            px: 2,
            py: 1.25,
            borderRadius: linearTokens.radii.sm,
            bgcolor: '#1a0000',
            border: '1px solid rgba(235, 87, 87, 0.5)',
            color: '#ffffff',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{errorMsg}</span>
          <IconButton aria-label="Dismiss error" size="sm" variant="plain" onClick={() => setErrorMsg(null)} sx={{ color: '#ffffff' }}>
            <CloseRoundedIcon sx={{ fontSize: 14, color: '#ffffff' }} />
          </IconButton>
        </Box>
      )}

      {/* Duplicates notice for Company Storage */}
      {structureTab === 'company' && !activeFolderId && companyDuplicatesCount > 0 && (
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1,
            py: 0.4,
            mb: 1.25,
            borderRadius: linearTokens.radii.xs,
            bgcolor: 'rgba(255, 255, 255, 0.025)',
            border: `1px solid ${linearTokens.colors.borderSubtle}`,
            color: linearTokens.colors.textTertiary,
            fontSize: '0.72rem',
          }}
        >
          <ContentCopyRoundedIcon sx={{ fontSize: 12, color: linearTokens.colors.textMuted }} />
          <span>
            {companyDuplicatesCount} duplicate {companyDuplicatesCount === 1 ? 'document' : 'documents'} hidden in Company Storage
          </span>
        </Box>
      )}

      {/* File Explorer Table */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'transparent',
          width: '100%',
        }}
      >
        <Box
          sx={{
            display: { xs: 'none', sm: 'grid' },
            gridTemplateColumns: 'minmax(200px, 1fr) 200px 96px 72px 136px 196px',
            gap: 1.5,
            px: { xs: 1.5, md: 2 },
            py: 0.85,
            borderBottom: `1px solid ${linearTokens.colors.borderSubtle}`,
            bgcolor: 'transparent',
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.04em',
            color: linearTokens.colors.textMuted,
            textTransform: 'uppercase',
          }}
        >
          <span>Name</span>
          <span>Location &amp; Access</span>
          <span>Type</span>
          <span>Size</span>
          <span>Modified</span>
          <span style={{ textAlign: 'right' }}>Actions</span>
        </Box>

        {folderLoading ? (
          renderSkeletonRows(6)
        ) : displayedEntries.length === 0 ? (
          <Box sx={{ py: 9, px: 3, textAlign: 'center', maxWidth: 440, mx: 'auto', color: '#ffffff' }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: linearTokens.radii.md,
                bgcolor: linearTokens.colors.subtle,
                border: `1px solid ${linearTokens.colors.borderSubtle}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2,
                color: linearTokens.colors.textTertiary,
              }}
            >
              {activeFolderId ? (
                <FolderOutlinedIcon sx={{ fontSize: 22 }} />
              ) : structureTab === 'teams' ? (
                <GroupsRoundedIcon sx={{ fontSize: 22, color: '#a855f7' }} />
              ) : structureTab === 'projects' ? (
                <TopicRoundedIcon sx={{ fontSize: 22, color: '#38bdf8' }} />
              ) : (
                <CloudQueueRoundedIcon sx={{ fontSize: 22 }} />
              )}
            </Box>
            <Typography level="title-sm" sx={{ color: '#ffffff', mb: 0.75, fontWeight: 600 }}>
              {searchQuery
                ? 'No matching files found'
                : activeFolderId
                ? folderRestricted
                  ? 'Folder access restricted'
                  : 'This folder is empty'
                : structureTab === 'teams'
                ? myDepartments.length === 0
                  ? 'You are not assigned to any team yet'
                  : selectedTeamFilter !== 'all'
                  ? `No documents found for ${myDepartments.find((d) => d.id === selectedTeamFilter)?.name || 'this team'}`
                  : 'No documents in your teams yet'
                : structureTab === 'projects'
                ? myProjects.length === 0
                  ? 'You are not assigned to any projects yet'
                  : selectedProjectFilter !== 'all'
                  ? `No documents found for ${myProjects.find((p) => p.id === selectedProjectFilter)?.name || 'this project'}`
                  : 'No documents in your projects yet'
                : 'No Google Drive documents linked yet'}
            </Typography>
            <Typography level="body-xs" sx={{ color: linearTokens.colors.textTertiary, lineHeight: 1.6, mb: 2.5 }}>
              {searchQuery
                ? `No documents matching "${searchQuery}". Clear your search query to view all items.`
                : activeFolderId
                ? folderRestricted
                  ? 'This folder is private in Google Drive. Change General access to "Anyone with the link" in Google Drive or pick it via "Select from Drive" to browse its contents here.'
                  : 'Upload files or create subfolders inside this Drive folder.'
                : structureTab === 'teams' && myDepartments.length === 0
                ? 'Team documents are restricted to team members. Once you are added to a team, documents will appear here.'
                : structureTab === 'projects' && myProjects.length === 0
                ? 'Project documents are restricted to project members. Once you are added to a project, documents will appear here.'
                : 'Click "Add Drive Link" to link documents directly to this category, or click the Move button on existing items in Company Storage.'}
            </Typography>
            {!searchQuery && (
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5 }}>
                <Button
                  size="sm"
                  onClick={() => setAddLinkOpen(true)}
                  startDecorator={<AddLinkRoundedIcon sx={{ fontSize: 15, color: '#000000' }} />}
                  sx={{
                    bgcolor: '#ffffff',
                    color: '#000000',
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: linearTokens.radii.sm,
                    '&:hover': { bgcolor: '#e6e6e6' },
                  }}
                >
                  Add Drive Link
                </Button>
                {connected && (
                  <Button
                    size="sm"
                    onClick={handleOpenPicker}
                    startDecorator={<AddToDriveRoundedIcon sx={{ fontSize: 15, color: '#000000' }} />}
                    sx={{
                      bgcolor: '#ffffff',
                      color: '#000000',
                      fontWeight: 600,
                      border: 'none',
                      borderRadius: linearTokens.radii.sm,
                      '&:hover': { bgcolor: '#e6e6e6' },
                    }}
                  >
                    Select from Drive
                  </Button>
                )}
              </Box>
            )}
          </Box>
        ) : (
          displayedEntries.map((entry) => {
            const isFolder = entry.mimeType === 'application/vnd.google-apps.folder';
            const lowerName = entry.name.toLowerCase();
            const isPdf =
              !isFolder &&
              (entry.mimeType.includes('pdf') ||
                lowerName.endsWith('.pdf') ||
                ['.txt', '.md', '.markdown', '.py', '.json', '.csv', '.ts', '.tsx', '.js', '.jsx', '.sql', '.yaml', '.yml'].some((ext) =>
                  lowerName.endsWith(ext)
                ) ||
                entry.mimeType.startsWith('text/') ||
                entry.mimeType.includes('python') ||
                entry.mimeType.includes('markdown'));
            const aiDocRecord =
              aiDocsByRef[entry.linkId || entry.id] || aiDocsByRef[`name:${entry.name}`];
            const aiStatus = aiDocRecord?.indexing_status || 'not_indexed';
            const typeMeta = getFileTypeMeta(entry.mimeType);
            const locMeta = getLocationMeta(entry);
            const isDocHighlighted = Boolean(
              (highlightDocId && aiDocRecord?.id && aiDocRecord.id === highlightDocId) ||
                (highlightDocName &&
                  entry.name &&
                  entry.name.toLowerCase() === highlightDocName.toLowerCase())
            );

            return (
              <Box {...pressable()}
                key={entry.id}
                ref={isDocHighlighted ? highlightedDocRef : undefined}
                onClick={() => {
                  if (isFolder) {
                    setBreadcrumbs((prev) => [...prev, { id: entry.id, name: entry.name }]);
                  } else {
                    setIframeLoading(true);
                    setPreviewItem(entry);
                  }
                }}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr auto',
                    sm: 'minmax(200px, 1fr) 200px 96px 72px 136px 196px',
                  },
                  alignItems: 'center',
                  gap: 1.5,
                  px: { xs: 1.5, md: 2 },
                  minHeight: linearTokens.dimensions.rowHeight,
                  py: { xs: 1, md: 0.75 },
                  cursor: 'pointer',
                  border: isDocHighlighted
                    ? '1px solid rgba(129, 140, 248, 0.30)'
                    : '1px solid transparent',
                  bgcolor: isDocHighlighted ? 'rgba(129, 140, 248, 0.09)' : 'transparent',
                  boxShadow: isDocHighlighted
                    ? '0 0 12px rgba(129, 140, 248, 0.08)'
                    : 'none',
                  color: '#ffffff',
                  borderRadius: linearTokens.radii.xs,
                  transition: 'background-color 0.6s ease-out, border-color 0.6s ease-out, box-shadow 0.6s ease-out',
                  '&:hover': {
                    bgcolor: isDocHighlighted ? 'rgba(129, 140, 248, 0.12)' : linearTokens.colors.hover,
                    '& .row-actions': { opacity: 1 },
                  },
                }}
              >
                {/* File / Folder Name with Icon & Duplicates Counter */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    {typeMeta.icon}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Typography
                        sx={{
                          fontSize: '0.84rem',
                          fontWeight: 500,
                          color: '#ffffff',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.name}
                      </Typography>
                      {entry.duplicateCount && entry.duplicateCount > 0 ? (
                        <Tooltip
                          title={`This Google Drive file has ${entry.duplicateCount} duplicate ${
                            entry.duplicateCount > 1 ? 'copies' : 'copy'
                          } linked elsewhere (${entry.duplicateLocations?.join(', ') || 'workspace'}). Hidden from Company Storage.`}
                        >
                          <Chip
                            size="sm"
                            variant="plain"
                            startDecorator={<ContentCopyRoundedIcon sx={{ fontSize: 10, color: linearTokens.colors.textMuted }} />}
                            sx={{
                              height: 18,
                              fontSize: '0.62rem',
                              fontWeight: 500,
                              bgcolor: 'rgba(255, 255, 255, 0.05)',
                              color: linearTokens.colors.textTertiary,
                              borderRadius: linearTokens.radii.xs,
                              px: 0.6,
                              flexShrink: 0,
                              border: 'none',
                            }}
                          >
                            +{entry.duplicateCount}
                          </Chip>
                        </Tooltip>
                      ) : null}
                      {isPdf && aiStatus !== 'not_indexed' && (
                        <Chip
                          size="sm"
                          variant="plain"
                          sx={{
                            height: 18,
                            fontSize: '0.62rem',
                            fontWeight: 500,
                            bgcolor:
                              aiStatus === 'indexed'
                                ? 'rgba(16, 185, 129, 0.12)'
                                : aiStatus === 'processing'
                                ? 'rgba(56, 189, 248, 0.12)'
                                : 'rgba(235, 87, 87, 0.12)',
                            color:
                              aiStatus === 'indexed'
                                ? '#10b981'
                                : aiStatus === 'processing'
                                ? '#38bdf8'
                                : '#eb5757',
                            borderRadius: linearTokens.radii.xs,
                            px: 0.6,
                            flexShrink: 0,
                            border: 'none',
                          }}
                        >
                          {aiStatus === 'indexed'
                            ? 'GodsEye Indexed'
                            : aiStatus === 'processing'
                            ? 'Indexing...'
                            : 'Index Failed'}
                        </Chip>
                      )}
                    </Box>
                    {isFolder && (
                      <Typography
                        level="body-xs"
                        sx={{ fontSize: '0.7rem', color: '#ffffff', opacity: 0.7 }}
                      >
                        Click to explore contents
                      </Typography>
                    )}
                  </Box>
                </Box>

                {/* Location & Access Badges */}
                <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                  <Chip
                    size="sm"
                    variant="plain"
                    startDecorator={locMeta.icon}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (entry.linkId) handleOpenMoveModal(entry);
                    }}
                    sx={{
                      cursor: entry.linkId ? 'pointer' : 'default',
                      fontSize: '0.7rem',
                      fontWeight: 500,
                      bgcolor: locMeta.bg,
                      color: locMeta.color,
                      borderRadius: linearTokens.radii.sm,
                      py: 0.2,
                      px: 0.75,
                      maxWidth: 110,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      border: 'none',
                      '&:hover': entry.linkId ? { opacity: 0.8 } : {},
                    }}
                  >
                    {locMeta.label}
                  </Chip>

                  {getAccessBadge(entry.visibility)}
                </Box>

                {/* Type Badge */}
                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Chip
                    size="sm"
                    sx={{
                      height: 20,
                      fontSize: '0.66rem',
                      fontWeight: 600,
                      bgcolor: 'rgba(255, 255, 255, 0.15)',
                      color: '#ffffff',
                      borderRadius: linearTokens.radii.sm,
                    }}
                  >
                    {typeMeta.label}
                  </Chip>
                </Box>

                {/* File Size */}
                <Typography
                  sx={{
                    fontSize: '0.74rem',
                    color: '#ffffff',
                    opacity: 0.85,
                    display: { xs: 'none', sm: 'block' },
                  }}
                >
                  {isFolder ? '—' : formatBytes(entry.size)}
                </Typography>

                {/* Date Modified + Uploader */}
                <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: '0.74rem',
                      color: '#ffffff',
                      opacity: 0.85,
                    }}
                  >
                    {formatDate(entry.modifiedTime)}
                  </Typography>
                  {entry.uploaderName && (
                    <Typography
                      sx={{
                        fontSize: '0.68rem',
                        color: linearTokens.colors.textTertiary,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      by {entry.uploaderName}
                    </Typography>
                  )}
                </Box>

                {/* Quick Row Actions */}
                <Box
                  onClick={(e) => e.stopPropagation()}
                  className="row-actions"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: 0.25,
                    minWidth: 0,
                  }}
                >
                  {/* Index for GodsEye (PDFs only) */}
                  {isPdf && (
                    <Tooltip
                      title={
                        aiStatus === 'indexed'
                          ? `Indexed for GodsEye (${aiDocRecord?.total_pages || '?'} pages) — Click to re-index`
                          : aiStatus === 'processing'
                          ? 'Indexing for GodsEye...'
                          : aiStatus === 'failed'
                          ? `Indexing failed: ${aiDocRecord?.error_message || 'Retry'}`
                          : 'Index for GodsEye (Not indexed)'
                      }
                    >
                      <IconButton
                        size="sm"
                        variant="plain"
                        disabled={indexingDocId === entry.id || aiStatus === 'processing'}
                        onClick={() => handleIndexDrivePdf(entry)}
                        sx={{
                          color:
                            aiStatus === 'indexed'
                              ? '#10b981'
                              : aiStatus === 'failed'
                              ? '#eb5757'
                              : '#ffffff',
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)' },
                        }}
                      >
                        {indexingDocId === entry.id || aiStatus === 'processing' ? (
                          <CircularProgress size="sm" sx={{ '--CircularProgress-size': '14px' }} />
                        ) : aiStatus === 'indexed' ? (
                          <CheckCircleRoundedIcon sx={{ fontSize: 16 }} />
                        ) : aiStatus === 'failed' ? (
                          <ErrorOutlineRoundedIcon sx={{ fontSize: 16 }} />
                        ) : (
                          <AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />
                        )}
                      </IconButton>
                    </Tooltip>
                  )}

                  {/* Access / Move / Categorize */}
                  {entry.linkId && (
                    <Tooltip title="Configure Access & Location">
                      <IconButton
                        size="sm"
                        variant="plain"
                        onClick={() => handleOpenMoveModal(entry)}
                        sx={{
                          color: '#ffffff',
                          '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)', color: '#ffffff' },
                        }}
                      >
                        <DriveFileMoveOutlinedIcon sx={{ fontSize: 16, color: '#ffffff' }} />
                      </IconButton>
                    </Tooltip>
                  )}

                  {!isFolder && (
                    <Tooltip title="Preview file">
                      <IconButton
                        size="sm"
                        variant="plain"
                        onClick={() => {
                          setIframeLoading(true);
                          setPreviewItem(entry);
                        }}
                        sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)', color: '#ffffff' } }}
                      >
                        <VisibilityOutlinedIcon sx={{ fontSize: 16, color: '#ffffff' }} />
                      </IconButton>
                    </Tooltip>
                  )}

                  {entry.webViewLink && (
                    <>
                      <Tooltip title={copiedId === entry.id ? 'Copied link!' : 'Copy Drive link'}>
                        <IconButton
                          size="sm"
                          variant="plain"
                          onClick={() => handleCopyLink(entry)}
                          sx={{
                            color: copiedId === entry.id ? '#27a644' : '#ffffff',
                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)' },
                          }}
                        >
                          {copiedId === entry.id ? (
                            <CheckRoundedIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ContentCopyRoundedIcon sx={{ fontSize: 15 }} />
                          )}
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Open in Google Drive">
                        <IconButton
                          size="sm"
                          variant="plain"
                          component="a"
                          href={entry.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ color: '#ffffff', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.15)' } }}
                        >
                          <OpenInNewRoundedIcon sx={{ fontSize: 16, color: '#ffffff' }} />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}

                  <Tooltip title={entry.linkId ? 'Unlink from workspace' : 'Delete from Drive'}>
                    <IconButton
                      size="sm"
                      variant="plain"
                      onClick={() => setDeleteTarget(entry)}
                      sx={{
                        color: '#ffffff',
                        '&:hover': { color: '#eb5757', bgcolor: 'rgba(235, 87, 87, 0.15)' },
                      }}
                    >
                      <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            );
          })
        )}
      </Box>

      {/* New Folder Modal */}
      <Modal open={newFolderOpen} onClose={() => setNewFolderOpen(false)}>
        <ModalDialog
          sx={{
            outline: 'none',
            bgcolor: linearTokens.colors.elevated,
            border: `1px solid ${linearTokens.colors.borderMedium}`,
            borderRadius: linearTokens.radii.lg,
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
            maxWidth: 420,
            width: '100%',
            p: 2.5,
            color: '#ffffff',
          }}
        >
          <Typography level="title-md" sx={{ color: '#ffffff', mb: 0.5, fontWeight: 600 }}>
            Create Google Drive Folder
          </Typography>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, mb: 2 }}>
            {activeFolderId
              ? `Creating subfolder inside "${currentFolder.name}".`
              : 'Creating a new folder in Google Drive linked to this workspace.'}
          </Typography>
          <Input
            autoFocus
            placeholder="Folder name (e.g. Q4 Financials, Design Specs)"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateFolder();
            }}
            sx={{
              bgcolor: linearTokens.colors.subtle,
              color: '#ffffff',
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              borderRadius: linearTokens.radii.sm,
              mb: 2.5,
              outline: 'none',
              boxShadow: 'none',
              '& input': { color: '#ffffff', outline: 'none', boxShadow: 'none' },
              '& input::placeholder': { color: linearTokens.colors.textMuted },
              '& input:focus': { outline: 'none', boxShadow: 'none' },
              '&:focus-within': {
                borderColor: linearTokens.colors.borderFocus,
                outline: 'none',
                boxShadow: 'none',
              },
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              variant="outlined"
              size="sm"
              onClick={() => setNewFolderOpen(false)}
              sx={{
                color: '#ffffff',
                borderColor: linearTokens.colors.borderSubtle,
                bgcolor: 'transparent',
                fontWeight: 500,
                borderRadius: linearTokens.radii.sm,
                '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' },
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              loading={creatingFolder}
              onClick={handleCreateFolder}
              sx={{
                bgcolor: '#ffffff',
                color: '#000000',
                fontWeight: 600,
                border: 'none',
                borderRadius: linearTokens.radii.sm,
                '&:hover': { bgcolor: '#e6e6e6' },
              }}
            >
              Create Folder
            </Button>
          </Box>
        </ModalDialog>
      </Modal>

      {/* File Preview Modal */}
      <Modal open={Boolean(previewItem)} onClose={() => setPreviewItem(null)}>
        <ModalDialog
          sx={{
            outline: 'none',
            bgcolor: linearTokens.colors.elevated,
            border: `1px solid ${linearTokens.colors.borderMedium}`,
            borderRadius: linearTokens.radii.lg,
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.95)',
            maxWidth: 900,
            width: '94vw',
            p: 2.5,
            color: '#ffffff',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              mb: 2,
              flexWrap: 'wrap',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
              {previewItem && getFileTypeMeta(previewItem.mimeType).icon}
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  level="title-md"
                  sx={{
                    color: '#ffffff',
                    fontWeight: 600,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {previewItem?.name}
                </Typography>
                <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary }}>
                  {previewItem && getFileTypeMeta(previewItem.mimeType).label} · {formatBytes(previewItem?.size)} · Modified {formatDate(previewItem?.modifiedTime)}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {previewItem?.webViewLink && (
                <>
                  <Button
                    size="sm"
                    onClick={() => previewItem && handleCopyLink(previewItem)}
                    startDecorator={
                      copiedId === previewItem?.id ? (
                        <CheckRoundedIcon sx={{ fontSize: 14, color: '#000000' }} />
                      ) : (
                        <ContentCopyRoundedIcon sx={{ fontSize: 14, color: '#000000' }} />
                      )
                    }
                    sx={{
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      bgcolor: '#ffffff',
                      color: '#000000',
                      border: 'none',
                      borderRadius: linearTokens.radii.sm,
                      '&:hover': { bgcolor: '#e6e6e6' },
                    }}
                  >
                    {copiedId === previewItem?.id ? 'Copied' : 'Copy Link'}
                  </Button>

                  <Button
                    size="sm"
                    component="a"
                    href={previewItem.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    startDecorator={<OpenInNewRoundedIcon sx={{ fontSize: 14, color: '#000000' }} />}
                    sx={{
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      bgcolor: '#ffffff',
                      color: '#000000',
                      border: 'none',
                      borderRadius: linearTokens.radii.sm,
                      '&:hover': { bgcolor: '#e6e6e6' },
                    }}
                  >
                    Open in Drive
                  </Button>
                </>
              )}
              <IconButton aria-label="Close preview"
                size="sm"
                variant="plain"
                onClick={() => setPreviewItem(null)}
                sx={{ color: linearTokens.colors.textTertiary, '&:hover': { bgcolor: linearTokens.colors.hover, color: '#ffffff' } }}
              >
                <CloseRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Box>
          </Box>

          {previewItem && (
            <Box sx={{ position: 'relative', width: '100%', height: { xs: 360, sm: 480, md: 540 } }}>
              {iframeLoading && (
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1.5,
                    bgcolor: '#000000',
                    borderRadius: linearTokens.radii.sm,
                    zIndex: 1,
                  }}
                >
                  <CircularProgress size="sm" />
                  <Typography level="body-xs" sx={{ color: '#ffffff' }}>
                    Loading preview from Google Drive...
                  </Typography>
                </Box>
              )}
              <Box
                component="iframe"
                src={`https://drive.google.com/file/d/${previewItem.id}/preview`}
                title={previewItem.name}
                onLoad={() => setIframeLoading(false)}
                sx={{
                  width: '100%',
                  height: '100%',
                  border: `1px solid ${linearTokens.colors.borderSubtle}`,
                  borderRadius: linearTokens.radii.sm,
                  bgcolor: '#000000',
                }}
              />
            </Box>
          )}
        </ModalDialog>
      </Modal>

      {/* Delete / Unlink Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.linkId ? 'Unlink from CEODesk?' : 'Delete from Google Drive?'}
        confirmLabel={deleteTarget?.linkId ? 'Unlink' : 'Delete file'}
        busyLabel={deleteTarget?.linkId ? 'Unlinking…' : 'Deleting…'}
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        {deleteTarget?.linkId ? (
          <>
            <ConfirmTarget>{deleteTarget?.name}</ConfirmTarget> will be removed from this workspace. The original
            stays in Google Drive, untouched.
          </>
        ) : (
          <>
            <ConfirmTarget>{deleteTarget?.name}</ConfirmTarget> will be deleted from Google Drive for everyone. This
            can't be undone.
          </>
        )}
      </ConfirmDialog>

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
        Documents already linked stay listed. To add or open Drive files again, connect again.
      </ConfirmDialog>

      {/* Access & Location (Move) Modal */}
      {renderMoveModal()}

      {/* Add Drive Link Modal */}
      {renderAddLinkModal()}
    </Box>
  );
};

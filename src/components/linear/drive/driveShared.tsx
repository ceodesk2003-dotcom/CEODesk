// Types, access-level config and pure helpers shared by the Drive document screens.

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

export interface LinkedDriveItem {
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

export interface DriveFileEntry {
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

export interface BreadcrumbNode {
  id: string | null;
  name: string;
}


/**
 * Extracts a unique canonical Google Drive resource ID (drive_file_id, drive_folder_id,
 * or canonical URL resource ID).
 * NOTE: Intentionally does NOT use item name for duplicity checks.
 */
export function extractDriveResourceId(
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

export function formatBytes(bytesStr?: string) {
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

export function formatDate(iso?: string) {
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

/** What kind of file a Drive item is, in words. */
export function getFileTypeMeta(mimeType: string): { label: string } {
  if (mimeType === 'application/vnd.google-apps.folder') return { label: 'Folder' };
  if (mimeType.includes('google-apps.document') || mimeType.includes('word')) return { label: 'Google Doc' };
  if (mimeType.includes('google-apps.spreadsheet') || mimeType.includes('sheet') || mimeType.includes('excel')) return { label: 'Google Sheet' };
  if (mimeType.includes('google-apps.presentation') || mimeType.includes('presentation') || mimeType.includes('powerpoint')) return { label: 'Google Slides' };
  if (mimeType.includes('pdf')) return { label: 'PDF Document' };
  if (mimeType.startsWith('image/')) return { label: 'Image' };
  return { label: 'File' };
}

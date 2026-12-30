// Types, access-level config and pure helpers shared by the Drive document screens.

import type { SvgIconComponent } from '@mui/icons-material';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';
import SlideshowOutlined from '@mui/icons-material/SlideshowOutlined';
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import MovieOutlined from '@mui/icons-material/MovieOutlined';
import AudiotrackOutlined from '@mui/icons-material/AudiotrackOutlined';
import CodeRounded from '@mui/icons-material/CodeRounded';
import TextSnippetOutlined from '@mui/icons-material/TextSnippetOutlined';
import FolderZipOutlined from '@mui/icons-material/FolderZipOutlined';
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined';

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
  /** On the linked folder: its link, which decides who may open it and what's inside. */
  linkId?: string;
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

const CODE_EXTENSIONS = ['.py', '.js', '.jsx', '.ts', '.tsx', '.json', '.sql', '.yaml', '.yml', '.html', '.css', '.sh'];
const TEXT_EXTENSIONS = ['.txt', '.md', '.markdown', '.rtf'];
const SHEET_EXTENSIONS = ['.csv', '.tsv', '.xls', '.xlsx'];
const ARCHIVE_EXTENSIONS = ['.zip', '.rar', '.7z', '.tar', '.gz'];

/**
 * The mark for a kind of file, read from its type and, when Drive gives a
 * vague type (octet-stream), from its name. One grey icon per kind.
 */
export function getFileTypeIcon(mimeType: string | null | undefined, name?: string | null): SvgIconComponent {
  const mime = (mimeType || '').toLowerCase();
  const lower = (name || '').toLowerCase();
  const ext = (list: string[]) => list.some((e) => lower.endsWith(e));
  if (mime === 'application/vnd.google-apps.folder') return FolderOutlined;
  if (mime.includes('google-apps.spreadsheet') || mime.includes('sheet') || mime.includes('excel') || mime.includes('csv') || ext(SHEET_EXTENSIONS)) return TableChartOutlined;
  if (mime.includes('google-apps.presentation') || mime.includes('presentation') || mime.includes('powerpoint') || ext(['.ppt', '.pptx', '.key'])) return SlideshowOutlined;
  if (mime.includes('pdf') || lower.endsWith('.pdf')) return PictureAsPdfOutlined;
  if (mime.includes('google-apps.document') || mime.includes('word') || ext(['.doc', '.docx', '.odt'])) return DescriptionOutlined;
  if (mime.startsWith('image/') || mime.includes('google-apps.drawing') || ext(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.heic'])) return ImageOutlined;
  if (mime.startsWith('video/') || ext(['.mp4', '.mov', '.webm', '.mkv', '.avi'])) return MovieOutlined;
  if (mime.startsWith('audio/') || ext(['.mp3', '.wav', '.m4a', '.aac', '.ogg'])) return AudiotrackOutlined;
  if (mime.includes('zip') || mime.includes('compressed') || mime.includes('x-tar') || ext(ARCHIVE_EXTENSIONS)) return FolderZipOutlined;
  if (mime.includes('json') || mime.includes('javascript') || mime.includes('typescript') || mime.includes('python') || mime.includes('sql') || mime.includes('yaml') || ext(CODE_EXTENSIONS)) return CodeRounded;
  if (mime.startsWith('text/') || mime.includes('markdown') || ext(TEXT_EXTENSIONS)) return TextSnippetOutlined;
  return InsertDriveFileOutlined;
}

const GODSEYE_READABLE_EXTENSIONS = ['.pdf', '.txt', '.md', '.markdown', '.py', '.json', '.csv', '.ts', '.tsx', '.js', '.jsx', '.sql', '.yaml', '.yml'];
const GODSEYE_READABLE_GOOGLE_TYPES = [
  'application/vnd.google-apps.document',
  'application/vnd.google-apps.spreadsheet',
  'application/vnd.google-apps.presentation',
];

/**
 * Whether GodsEye can read this kind of file: PDFs, Google Docs, Sheets and
 * Slides, and text files. A link whose type Google didn't tell us
 * (application/octet-stream) is let through; the server checks the bytes.
 */
export function godsEyeCanRead(mimeType: string, name: string): boolean {
  const mime = (mimeType || '').toLowerCase();
  if (mime === 'application/vnd.google-apps.folder') return false;
  if (GODSEYE_READABLE_GOOGLE_TYPES.includes(mime)) return true;
  const lower = (name || '').toLowerCase();
  return (
    mime.includes('pdf') ||
    mime === 'application/octet-stream' ||
    mime.startsWith('text/') ||
    mime.includes('python') ||
    mime.includes('markdown') ||
    mime.includes('json') ||
    GODSEYE_READABLE_EXTENSIONS.some((ext) => lower.endsWith(ext))
  );
}

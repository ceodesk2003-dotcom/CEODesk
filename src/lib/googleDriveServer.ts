import { createSupabaseServerClient } from './supabaseServer';
import { supabaseAdmin } from './supabaseAdmin';

// Google Drive connection (OAuth) is turned off (2026-12-17). CEODesk no longer
// connects to anyone's Google Drive. Docs keeps links to Drive files, and GodsEye
// reads only files whose sharing is "Anyone with the link" (downloadPublicDriveFile).
// The connection code is kept below as comments, unused.

// export const GOOGLE_DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
// export const GOOGLE_DRIVE_READONLY_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
// export const GOOGLE_DRIVE_SCOPES = `${GOOGLE_DRIVE_FILE_SCOPE} ${GOOGLE_DRIVE_READONLY_SCOPE}`;
// 
// export interface DriveConnectionRow {
//   id: string;
//   user_id: string;
//   google_email: string | null;
//   access_token: string;
//   refresh_token: string | null;
//   expiry_date: number | null;
//   scope: string;
// }
// 
// export function getGoogleOAuthConfig(origin?: string) {
//   const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
//   const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
//   const redirectUri =
//     process.env.GOOGLE_REDIRECT_URI ||
//     (origin ? `${origin}/api/google-drive/callback` : 'http://localhost:3000/api/google-drive/callback');
// 
//   if (!clientId || !clientSecret) {
//     throw new Error('Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET environment variables.');
//   }
// 
//   return { clientId, clientSecret, redirectUri };
// }
// 
// export function buildGoogleDriveAuthUrl(params: { state: string; origin: string }) {
//   const { clientId, redirectUri } = getGoogleOAuthConfig(params.origin);
//   const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
//   url.searchParams.set('client_id', clientId);
//   url.searchParams.set('redirect_uri', redirectUri);
//   url.searchParams.set('response_type', 'code');
//   // Per-file upload/create + read-only access for browsing imported/shared folders
//   url.searchParams.set('scope', GOOGLE_DRIVE_SCOPES);
//   url.searchParams.set('access_type', 'offline');
//   url.searchParams.set('prompt', 'consent');
//   url.searchParams.set('include_granted_scopes', 'false');
//   url.searchParams.set('state', params.state);
//   return url.toString();
// }
// 
// export async function exchangeCodeForTokens(code: string, origin: string) {
//   const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig(origin);
//   const body = new URLSearchParams({
//     code,
//     client_id: clientId,
//     client_secret: clientSecret,
//     redirect_uri: redirectUri,
//     grant_type: 'authorization_code',
//   });
// 
//   const res = await fetch('https://oauth2.googleapis.com/token', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//     body: body.toString(),
//   });
// 
//   const data = await res.json();
//   if (!res.ok) {
//     throw new Error(data.error_description || data.error || 'Failed to exchange Google OAuth code.');
//   }
//   return data as {
//     access_token: string;
//     refresh_token?: string;
//     expires_in: number;
//     scope?: string;
//     token_type?: string;
//   };
// }
// 
// export async function refreshGoogleAccessToken(refreshToken: string) {
//   const { clientId, clientSecret } = getGoogleOAuthConfig();
//   const body = new URLSearchParams({
//     client_id: clientId,
//     client_secret: clientSecret,
//     refresh_token: refreshToken,
//     grant_type: 'refresh_token',
//   });
// 
//   const res = await fetch('https://oauth2.googleapis.com/token', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//     body: body.toString(),
//   });
// 
//   const data = await res.json();
//   if (!res.ok) {
//     throw new Error(data.error_description || data.error || 'Failed to refresh Google Drive token.');
//   }
//   return data as {
//     access_token: string;
//     expires_in: number;
//     scope?: string;
//   };
// }
// 
// export async function fetchGoogleAboutEmail(accessToken: string): Promise<string | null> {
//   try {
//     const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)', {
//       headers: { Authorization: `Bearer ${accessToken}` },
//     });
//     if (!res.ok) return null;
//     const data = await res.json();
//     return data?.user?.emailAddress || null;
//   } catch {
//     return null;
//   }
// }

export async function getAuthenticatedSupabaseUser(request?: any) {
  // 1) Check Authorization header (Bearer <token>)
  if (request) {
    const authHeader =
      typeof request.headers?.get === 'function'
        ? request.headers.get('authorization')
        : request.headers?.authorization;

    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      if (token) {
        try {
          const { data, error } = await supabaseAdmin.auth.getUser(token);
          if (!error && data?.user) {
            return data.user;
          }
        } catch {
          // fallback to cookies
        }
      }
    }
  }

  // 2) Fallback to cookies via createSupabaseServerClient
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (!error && data?.user) {
      return data.user;
    }
  } catch {
    // ignore
  }

  return null;
}

// export async function getValidDriveTokenForUser(userId: string): Promise<{
//   accessToken: string;
//   connection: DriveConnectionRow;
// }> {
//   const { data, error } = await supabaseAdmin
//     .from('google_drive_connections')
//     .select('*')
//     .eq('user_id', userId)
//     .maybeSingle();
// 
//   if (error || !data) {
//     throw new Error('Google Drive is not connected for this user.');
//   }
// 
//   const connection = data as DriveConnectionRow;
//   const now = Date.now();
//   const expiresAt = Number(connection.expiry_date || 0);
// 
//   // Refresh 60s before expiry
//   if (expiresAt > 0 && now < expiresAt - 60_000) {
//     return { accessToken: connection.access_token, connection };
//   }
// 
//   if (!connection.refresh_token) {
//     throw new Error('Google Drive session expired. Please reconnect Google Drive.');
//   }
// 
//   const refreshed = await refreshGoogleAccessToken(connection.refresh_token);
//   const newExpiry = Date.now() + Number(refreshed.expires_in || 3600) * 1000;
// 
//   await supabaseAdmin
//     .from('google_drive_connections')
//     .update({
//       access_token: refreshed.access_token,
//       expiry_date: newExpiry,
//       updated_at: new Date().toISOString(),
//     })
//     .eq('user_id', userId);
// 
//   return {
//     accessToken: refreshed.access_token,
//     connection: {
//       ...connection,
//       access_token: refreshed.access_token,
//       expiry_date: newExpiry,
//     },
//   };
// }
// 
// export async function listDriveFolderItems(accessToken: string, folderId: string) {
//   const escapedId = folderId.replace(/'/g, "\\'");
//   const url = new URL('https://www.googleapis.com/drive/v3/files');
//   url.searchParams.set('q', `'${escapedId}' in parents and trashed = false`);
//   url.searchParams.set(
//     'fields',
//     'files(id,name,mimeType,size,modifiedTime,webViewLink,iconLink)'
//   );
//   url.searchParams.set('orderBy', 'folder,name');
//   url.searchParams.set('pageSize', '100');
//   url.searchParams.set('supportsAllDrives', 'true');
//   url.searchParams.set('includeItemsFromAllDrives', 'true');
// 
//   const res = await fetch(url.toString(), {
//     headers: { Authorization: `Bearer ${accessToken}` },
//   });
//   const data = await res.json();
//   if (!res.ok) {
//     throw new Error(data?.error?.message || 'Failed to list Google Drive folder contents.');
//   }
//   return (data.files || []) as Array<{
//     id: string;
//     name: string;
//     mimeType: string;
//     size?: string;
//     modifiedTime?: string;
//     webViewLink?: string;
//     iconLink?: string;
//   }>;
// }
// 
function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

export async function listPublicDriveFolderItems(folderId: string): Promise<{
  files: Array<{
    id: string;
    name: string;
    mimeType: string;
    size?: string;
    modifiedTime?: string;
    webViewLink?: string;
    iconLink?: string;
  }>;
  isRestricted: boolean;
}> {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    redirect: 'follow',
  });

  if (!res.ok || res.url.includes('accounts.google.com')) {
    return { files: [], isRestricted: true };
  }

  const html = await res.text();
  if (
    html.includes('accounts.google.com/ServiceLogin') ||
    html.includes('You need access') ||
    html.includes('Request access')
  ) {
    return { files: [], isRestricted: true };
  }

  const chunks = html.split('<div class="flip-entry" id="entry-').slice(1);
  const files: Array<{
    id: string;
    name: string;
    mimeType: string;
    size?: string;
    modifiedTime?: string;
    webViewLink?: string;
    iconLink?: string;
  }> = [];

  for (const chunk of chunks) {
    const idMatch = chunk.match(/^([a-zA-Z0-9_-]+)"/);
    if (!idMatch) continue;
    const id = idMatch[1];

    const hrefMatch = chunk.match(/<a href="([^"]+)"/);
    const webViewLink = hrefMatch ? decodeHtmlEntities(hrefMatch[1]) : undefined;

    const titleMatch = chunk.match(/<div class="flip-entry-title">([^<]+)<\/div>/);
    const name = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : id;

    const iconMatch = chunk.match(/<div class="flip-entry-list-icon"><img src="([^"]+)"/);
    const iconLink = iconMatch ? iconMatch[1] : undefined;

    let mimeType = 'application/octet-stream';
    if (webViewLink && webViewLink.includes('/folders/')) {
      mimeType = 'application/vnd.google-apps.folder';
    } else if (iconLink && iconLink.includes('/type/')) {
      mimeType = iconLink.split('/type/')[1] || mimeType;
    }

    const modMatch = chunk.match(/<div class="flip-entry-last-modified"><div>([^<]+)<\/div><\/div>/);
    const modifiedTime = modMatch ? modMatch[1].trim() : undefined;

    files.push({
      id,
      name,
      mimeType,
      modifiedTime,
      webViewLink,
      iconLink,
    });
  }

  // Sort folders first, then alphabetically by name
  files.sort((a, b) => {
    const aFolder = a.mimeType === 'application/vnd.google-apps.folder' ? 0 : 1;
    const bFolder = b.mimeType === 'application/vnd.google-apps.folder' ? 0 : 1;
    if (aFolder !== bFolder) return aFolder - bFolder;
    return a.name.localeCompare(b.name);
  });

  return { files, isRestricted: false };
}

// export async function createDriveSubfolder(
//   accessToken: string,
//   name: string,
//   parentFolderId?: string
// ) {
//   const metadata: Record<string, unknown> = {
//     name,
//     mimeType: 'application/vnd.google-apps.folder',
//   };
//   if (parentFolderId) {
//     metadata.parents = [parentFolderId];
//   }
// 
//   const res = await fetch(
//     'https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,modifiedTime,webViewLink,iconLink',
//     {
//       method: 'POST',
//       headers: {
//         Authorization: `Bearer ${accessToken}`,
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(metadata),
//     }
//   );
//   const data = await res.json();
//   if (!res.ok) {
//     throw new Error(data?.error?.message || 'Failed to create subfolder in Google Drive.');
//   }
//   return data;
// }
// 
// export async function uploadFileToDriveFolder(
//   accessToken: string,
//   params: {
//     fileName: string;
//     mimeType: string;
//     bytes: ArrayBuffer;
//     parentFolderId?: string;
//   }
// ) {
//   const boundary = `ceodesk_drive_${Date.now()}`;
//   const metadata: Record<string, unknown> = {
//     name: params.fileName,
//   };
//   if (params.parentFolderId) {
//     metadata.parents = [params.parentFolderId];
//   }
// 
//   const encoder = new TextEncoder();
//   const part1 = encoder.encode(
//     `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
//       metadata
//     )}\r\n--${boundary}\r\nContent-Type: ${params.mimeType || 'application/octet-stream'}\r\n\r\n`
//   );
//   const part2 = new Uint8Array(params.bytes);
//   const part3 = encoder.encode(`\r\n--${boundary}--`);
// 
//   const body = new Uint8Array(part1.length + part2.length + part3.length);
//   body.set(part1, 0);
//   body.set(part2, part1.length);
//   body.set(part3, part1.length + part2.length);
// 
//   const res = await fetch(
//     'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink,iconLink',
//     {
//       method: 'POST',
//       headers: {
//         Authorization: `Bearer ${accessToken}`,
//         'Content-Type': `multipart/related; boundary=${boundary}`,
//       },
//       body,
//     }
//   );
//   const data = await res.json();
//   if (!res.ok) {
//     throw new Error(data?.error?.message || 'Failed to upload file to Google Drive.');
//   }
//   return data;
// }
// 
// export async function deleteDriveFile(accessToken: string, fileId: string) {
//   const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
//     method: 'DELETE',
//     headers: { Authorization: `Bearer ${accessToken}` },
//   });
//   if (!res.ok && res.status !== 204) {
//     const data = await res.json().catch(() => ({}));
//     throw new Error(data?.error?.message || 'Failed to delete file from Google Drive.');
//   }
// }
// 
// export async function downloadDriveFileBytes(
//   accessToken: string,
//   fileId: string
// ): Promise<Buffer> {
//   const res = await fetch(
//     `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
//     {
//       headers: { Authorization: `Bearer ${accessToken}` },
//     }
//   );
//   if (!res.ok) {
//     const data = await res.json().catch(() => ({}));
//     throw new Error(
//       data?.error?.message || `Failed to download file from Google Drive (HTTP ${res.status}).`
//     );
//   }
//   const arrayBuffer = await res.arrayBuffer();
//   return Buffer.from(arrayBuffer);
// }

const GOOGLE_NATIVE_EXPORTS: Record<string, { mimeType: string; urlPath: (id: string) => string }> = {
  'application/vnd.google-apps.document': {
    mimeType: 'application/pdf',
    urlPath: (id) => `https://docs.google.com/document/d/${id}/export?format=pdf`,
  },
  'application/vnd.google-apps.presentation': {
    mimeType: 'application/pdf',
    urlPath: (id) => `https://docs.google.com/presentation/d/${id}/export/pdf`,
  },
  'application/vnd.google-apps.spreadsheet': {
    mimeType: 'text/csv',
    urlPath: (id) => `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`,
  },
};

export class DriveFileNotPublicError extends Error {
  constructor() {
    super(
      'GodsEye can only read files that anyone with the link can open. In Google Drive, choose Share and set General access to "Anyone with the link", then try again.'
    );
    this.name = 'DriveFileNotPublicError';
  }
}

/**
 * Downloads a Drive file whose sharing is "Anyone with the link", with no
 * Google account: Google Docs and Slides come back as PDF, Sheets as CSV.
 * Throws DriveFileNotPublicError when Google asks for a sign-in instead.
 */
export async function downloadPublicDriveFile(
  fileId: string,
  mimeType?: string | null
): Promise<{ bytes: Buffer; mimeType: string }> {
  if (!/^[a-zA-Z0-9_-]+$/.test(fileId)) throw new Error('Not a Google Drive file id.');
  const apiKey = process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_API_KEY || '';
  const native = mimeType ? GOOGLE_NATIVE_EXPORTS[mimeType] : undefined;

  const urls: string[] = [];
  if (native) {
    if (apiKey) {
      urls.push(
        `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=${encodeURIComponent(native.mimeType)}&key=${encodeURIComponent(apiKey)}`
      );
    }
    urls.push(native.urlPath(fileId));
  } else {
    if (apiKey) {
      urls.push(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${encodeURIComponent(apiKey)}`);
    }
    urls.push(`https://drive.google.com/uc?export=download&id=${fileId}`);
  }

  for (const url of urls) {
    let res: Response;
    try {
      res = await fetch(url, { redirect: 'follow', cache: 'no-store' });
    } catch {
      continue;
    }
    if (!res.ok || res.url.includes('accounts.google.com')) continue;
    const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    // A sign-in or "request access" page comes back as HTML, never the file.
    if (type === 'text/html') continue;
    const bytes = Buffer.from(await res.arrayBuffer());
    const looksPdf = bytes.subarray(0, 5).toString('latin1') === '%PDF-';
    return {
      bytes,
      // Drive serves uploaded files like .md as octet-stream: then the type saved with the link is the better guess.
      mimeType:
        native?.mimeType ||
        (looksPdf
          ? 'application/pdf'
          : (type && type !== 'application/octet-stream' ? type : '') || mimeType || 'application/octet-stream'),
    };
  }
  throw new DriveFileNotPublicError();
}

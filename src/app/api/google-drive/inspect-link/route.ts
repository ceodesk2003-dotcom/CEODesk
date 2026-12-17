import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSupabaseUser } from '../../../../lib/googleDriveServer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ParsedDriveUrl {
  driveId: string;
  isFolder: boolean;
  mimeType: string;
  canonicalUrl: string;
}

function parseGoogleDriveUrl(rawUrl: string): ParsedDriveUrl | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  // Only real Google addresses over https (not, say, evilgoogle.com): the
  // pasted address may be kept as the one that opens the file.
  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol !== 'https:' || (host !== 'google.com' && !host.endsWith('.google.com'))) {
    return null;
  }

  const path = parsed.pathname;

  // Folder: https://drive.google.com/drive/folders/<ID> or /drive/u/0/folders/<ID>
  const folderMatch = path.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) {
    const id = folderMatch[1];
    return {
      driveId: id,
      isFolder: true,
      mimeType: 'application/vnd.google-apps.folder',
      canonicalUrl: `https://drive.google.com/drive/folders/${id}`,
    };
  }

  // Google Docs: https://docs.google.com/document/d/<ID>/...
  const docMatch = path.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (docMatch) {
    const id = docMatch[1];
    return {
      driveId: id,
      isFolder: false,
      mimeType: 'application/vnd.google-apps.document',
      canonicalUrl: `https://docs.google.com/document/d/${id}/view`,
    };
  }

  // Google Sheets: https://docs.google.com/spreadsheets/d/<ID>/...
  const sheetMatch = path.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (sheetMatch) {
    const id = sheetMatch[1];
    return {
      driveId: id,
      isFolder: false,
      mimeType: 'application/vnd.google-apps.spreadsheet',
      canonicalUrl: `https://docs.google.com/spreadsheets/d/${id}/view`,
    };
  }

  // Google Slides: https://docs.google.com/presentation/d/<ID>/...
  const slideMatch = path.match(/\/presentation\/d\/([a-zA-Z0-9_-]+)/);
  if (slideMatch) {
    const id = slideMatch[1];
    return {
      driveId: id,
      isFolder: false,
      mimeType: 'application/vnd.google-apps.presentation',
      canonicalUrl: `https://docs.google.com/presentation/d/${id}/view`,
    };
  }

  // Generic Drive file: https://drive.google.com/file/d/<ID>/view
  const fileMatch = path.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) {
    const id = fileMatch[1];
    return {
      driveId: id,
      isFolder: false,
      mimeType: 'application/octet-stream',
      canonicalUrl: `https://drive.google.com/file/d/${id}/view`,
    };
  }

  // Legacy open?id=<ID> or uc?id=<ID>
  const queryId = parsed.searchParams.get('id');
  if (queryId && /^[a-zA-Z0-9_-]+$/.test(queryId)) {
    return {
      driveId: queryId,
      isFolder: false,
      mimeType: 'application/octet-stream',
      canonicalUrl: `https://drive.google.com/file/d/${queryId}/view`,
    };
  }

  return null;
}

/**
 * The address that opens this item, from its real type. A file stored in Drive
 * (a PDF, a .md, a .docx) only opens at drive.google.com/file/d/…; the
 * docs.google.com address works for native Google Docs, Sheets and Slides only.
 */
function openUrlFor(driveId: string, isFolder: boolean, mimeType: string): string {
  if (isFolder) return `https://drive.google.com/drive/folders/${driveId}`;
  if (mimeType === 'application/vnd.google-apps.document') return `https://docs.google.com/document/d/${driveId}/edit`;
  if (mimeType === 'application/vnd.google-apps.spreadsheet') return `https://docs.google.com/spreadsheets/d/${driveId}/edit`;
  if (mimeType === 'application/vnd.google-apps.presentation') return `https://docs.google.com/presentation/d/${driveId}/edit`;
  return `https://drive.google.com/file/d/${driveId}/view`;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

function cleanDriveTitle(rawTitle: string): string {
  return decodeHtmlEntities(rawTitle)
    .replace(/\s*-\s*Google Docs$/i, '')
    .replace(/\s*-\s*Google Sheets$/i, '')
    .replace(/\s*-\s*Google Slides$/i, '')
    .replace(/\s*-\s*Google Drive$/i, '')
    .trim();
}

/**
 * Checks public metadata via Google Drive v3 API using API key if available.
 * If the item is shared as "Anyone with the link", this succeeds with HTTP 200.
 */
async function inspectViaGoogleApi(driveId: string): Promise<{
  isPublic: boolean;
  title: string | null;
  mimeType?: string;
} | null> {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
  if (!apiKey) return null;

  try {
    const apiUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      driveId
    )}?key=${encodeURIComponent(apiKey)}&fields=id,name,mimeType,trashed`;

    const res = await fetch(apiUrl, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.name && !data.trashed) {
        return {
          isPublic: true,
          title: String(data.name).trim(),
          mimeType: data.mimeType || undefined,
        };
      }
    }

    if (res.status === 404 || res.status === 403) {
      // Could be restricted or API key restriction. Let HTML inspector verify as well.
      return null;
    }
  } catch (err) {
    // network or parse error, fallback to HTML scraping
  }

  return null;
}

async function inspectPublicMetadata(targetUrl: string): Promise<{
  isPublic: boolean;
  title: string | null;
  reason?: string;
}> {
  let currentUrl = targetUrl;

  for (let hop = 0; hop < 4; hop++) {
    const res = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      cache: 'no-store',
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location') || '';
      if (
        location.includes('accounts.google.com') ||
        location.includes('ServiceLogin') ||
        location.includes('signin')
      ) {
        return {
          isPublic: false,
          title: null,
          reason: 'Link requires Google sign-in (currently private or restricted).',
        };
      }
      if (!location) break;
      currentUrl = new URL(location, currentUrl).toString();
      continue;
    }

    if (res.status === 401 || res.status === 403) {
      return {
        isPublic: false,
        title: null,
        reason: 'Access denied (HTTP ' + res.status + '). Link is private.',
      };
    }

    if (res.status === 404) {
      return {
        isPublic: false,
        title: null,
        reason: 'File or folder not found (HTTP 404). Check the link URL.',
      };
    }

    const html = await res.text();

    // 1. Try og:title / twitter:title
    const ogTitleMatch =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:title["']/i);

    // 2. Try <title> tag
    const titleTagMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);

    // 3. Try embedded JSON title (common in Drive SPA payload)
    const jsonTitleMatch = html.match(/["']item-title["']\s*:\s*["']([^"']+)["']/i) ||
      html.match(/\["name",\s*"([^"]+)"\]/);

    const rawTitle = ogTitleMatch?.[1] || titleTagMatch?.[1] || jsonTitleMatch?.[1] || '';

    // Check if the title explicitly indicates sign-in wall or access request
    const isLoginPage =
      /sign in\s*-\s*google accounts/i.test(rawTitle) ||
      /google drive:\s*sign-in/i.test(rawTitle) ||
      /meet google drive/i.test(rawTitle) ||
      /you need access/i.test(rawTitle) ||
      /request access/i.test(rawTitle);

    // Specific access denied messages in body container
    const isAccessDeniedBody =
      /<\w+[^>]*class="[^"]*(?:error|denied|request-access)[^"]*"[^>]*>[\s\S]*?(?:you need access|request access|permission denied)/i.test(html);

    if (isLoginPage || isAccessDeniedBody) {
      return {
        isPublic: false,
        title: null,
        reason: 'This Google Drive item is restricted. Change access to "Anyone with the link".',
      };
    }

    const cleaned = cleanDriveTitle(rawTitle);
    const isGenericFallback =
      !cleaned ||
      cleaned.toLowerCase() === 'google drive' ||
      cleaned.toLowerCase() === 'google docs' ||
      cleaned.toLowerCase() === 'google sheets' ||
      cleaned.toLowerCase() === 'google slides';

    if (isGenericFallback) {
      // If we couldn't extract a specific item name, item may be restricted
      return {
        isPublic: false,
        title: null,
        reason: 'Could not read document title. Please check that link sharing is set to "Anyone with the link".',
      };
    }

    return {
      isPublic: true,
      title: cleaned,
    };
  }

  return {
    isPublic: false,
    title: null,
    reason: 'Could not verify public access for this link.',
  };
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const rawUrl = String(body.url || '').trim();

    if (!rawUrl) {
      return NextResponse.json({ error: 'Please paste a Google Drive URL.' }, { status: 400 });
    }

    const parsed = parseGoogleDriveUrl(rawUrl);
    if (!parsed) {
      return NextResponse.json(
        {
          error:
            'Unsupported URL. Please paste a valid Google Drive, Docs, Sheets, Slides, or Folder link.',
        },
        { status: 400 }
      );
    }

    // 1. Try public Drive v3 API first with API key (most accurate & returns real title + mimeType)
    const apiMeta = await inspectViaGoogleApi(parsed.driveId);

    // 2. Fallback to HTML inspection if API didn't resolve
    const meta = apiMeta || (await inspectPublicMetadata(parsed.canonicalUrl));

    const fallbackTitle = parsed.isFolder
      ? `Shared Drive Folder (${parsed.driveId.slice(0, 6)})`
      : `Shared Drive File (${parsed.driveId.slice(0, 6)})`;

    return NextResponse.json({
      driveId: parsed.driveId,
      isFolder: parsed.isFolder,
      mimeType: (apiMeta && apiMeta.mimeType) || parsed.mimeType,
      // Google told us the real type: build the address that opens it. Otherwise
      // keep the address that was pasted, which is known to open for its owner.
      webViewLink: apiMeta?.mimeType
        ? openUrlFor(parsed.driveId, parsed.isFolder, apiMeta.mimeType)
        : rawUrl,
      isPublic: meta.isPublic,
      title: meta.title || fallbackTitle,
      reason: ('reason' in meta ? meta.reason : null) || null,
    });
  } catch (err: any) {
    console.error('[google-drive/inspect-link POST] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to inspect Google Drive link.' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Google Drive connection is turned off (2026-12-17): CEODesk no longer connects
// to anyone's Google Drive. Docs keeps links to Drive files instead.
// The old code is kept below as comments, unused.
export async function GET() {
  return NextResponse.json(
    { error: 'Connecting Google Drive is turned off. Add a Drive link in Docs instead.' },
    { status: 410 }
  );
}

// import { NextRequest, NextResponse } from 'next/server';
// import crypto from 'crypto';
// import {
//   buildGoogleDriveAuthUrl,
//   getAuthenticatedSupabaseUser,
// } from '../../../../lib/googleDriveServer';
// 
// export const runtime = 'nodejs';
// export const dynamic = 'force-dynamic';
// 
// export async function GET(request: NextRequest) {
//   try {
//     const user = await getAuthenticatedSupabaseUser(request);
//     if (!user) {
//       return NextResponse.redirect(new URL('/auth/signin', request.url));
//     }
// 
//     const returnTo = request.nextUrl.searchParams.get('returnTo') || '/dashboard';
//     const nonce = crypto.randomBytes(16).toString('hex');
//     const statePayload = Buffer.from(
//       JSON.stringify({ userId: user.id, nonce, returnTo }),
//       'utf8'
//     ).toString('base64url');
// 
//     const authUrl = buildGoogleDriveAuthUrl({
//       state: statePayload,
//       origin: request.nextUrl.origin,
//     });
// 
//     const response = NextResponse.redirect(authUrl);
//     response.cookies.set('gdrive_oauth_state', `${user.id}:${nonce}`, {
//       httpOnly: true,
//       sameSite: 'lax',
//       secure: process.env.NODE_ENV === 'production',
//       path: '/',
//       maxAge: 600,
//     });
// 
//     return response;
//   } catch (err: any) {
//     console.error('[google-drive/auth] Error:', err);
//     return NextResponse.json(
//       { error: err?.message || 'Failed to start Google Drive OAuth.' },
//       { status: 500 }
//     );
//   }
// }

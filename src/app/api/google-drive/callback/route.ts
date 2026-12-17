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
// import {
//   exchangeCodeForTokens,
//   fetchGoogleAboutEmail,
//   getAuthenticatedSupabaseUser,
//   GOOGLE_DRIVE_FILE_SCOPE,
// } from '../../../../lib/googleDriveServer';
// import { supabaseAdmin } from '../../../../lib/supabaseAdmin';
// 
// export const runtime = 'nodejs';
// export const dynamic = 'force-dynamic';
// 
// export async function GET(request: NextRequest) {
//   const fallbackRedirect = new URL('/dashboard?view=documents', request.nextUrl.origin);
// 
//   try {
//     const code = request.nextUrl.searchParams.get('code');
//     const stateParam = request.nextUrl.searchParams.get('state');
//     const oauthError = request.nextUrl.searchParams.get('error');
// 
//     if (oauthError) {
//       fallbackRedirect.searchParams.set('drive_error', oauthError);
//       return NextResponse.redirect(fallbackRedirect);
//     }
// 
//     if (!code || !stateParam) {
//       fallbackRedirect.searchParams.set('drive_error', 'missing_code_or_state');
//       return NextResponse.redirect(fallbackRedirect);
//     }
// 
//     const user = await getAuthenticatedSupabaseUser(request);
//     if (!user) {
//       return NextResponse.redirect(new URL('/auth/signin', request.nextUrl.origin));
//     }
// 
//     const decodedState = JSON.parse(
//       Buffer.from(stateParam, 'base64url').toString('utf8')
//     ) as { userId: string; nonce: string; returnTo?: string };
// 
//     const cookieState = request.cookies.get('gdrive_oauth_state')?.value;
//     if (
//       !cookieState ||
//       cookieState !== `${user.id}:${decodedState.nonce}` ||
//       decodedState.userId !== user.id
//     ) {
//       fallbackRedirect.searchParams.set('drive_error', 'invalid_oauth_state');
//       return NextResponse.redirect(fallbackRedirect);
//     }
// 
//     const tokens = await exchangeCodeForTokens(code, request.nextUrl.origin);
//     const expiryDate = Date.now() + Number(tokens.expires_in || 3600) * 1000;
//     const googleEmail = await fetchGoogleAboutEmail(tokens.access_token);
// 
//     // Preserve existing refresh_token if Google omits it on re-consent
//     const { data: existing } = await supabaseAdmin
//       .from('google_drive_connections')
//       .select('refresh_token')
//       .eq('user_id', user.id)
//       .maybeSingle();
// 
//     const { error: upsertError } = await supabaseAdmin
//       .from('google_drive_connections')
//       .upsert(
//         {
//           user_id: user.id,
//           google_email: googleEmail,
//           access_token: tokens.access_token,
//           refresh_token: tokens.refresh_token || existing?.refresh_token || null,
//           expiry_date: expiryDate,
//           scope: tokens.scope || GOOGLE_DRIVE_FILE_SCOPE,
//           updated_at: new Date().toISOString(),
//         },
//         { onConflict: 'user_id' }
//       );
// 
//     if (upsertError) {
//       throw upsertError;
//     }
// 
//     // Only follow same-site paths. "https://evil.com" or "//evil.com" would leave the site.
//     const requested = decodedState.returnTo || '';
//     const safeReturn =
//       requested.startsWith('/') && !requested.startsWith('//') && !requested.startsWith('/\\')
//         ? requested
//         : '/dashboard?view=documents';
//     const targetUrl = new URL(safeReturn, request.nextUrl.origin);
//     targetUrl.searchParams.set('view', 'documents');
//     targetUrl.searchParams.set('drive', 'connected');
// 
//     const response = NextResponse.redirect(targetUrl);
//     response.cookies.delete('gdrive_oauth_state');
//     return response;
//   } catch (err: any) {
//     console.error('[google-drive/callback] Error:', err);
//     fallbackRedirect.searchParams.set(
//       'drive_error',
//       err?.message || 'oauth_callback_failed'
//     );
//     return NextResponse.redirect(fallbackRedirect);
//   }
// }

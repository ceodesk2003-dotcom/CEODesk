import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SUBJECT_MAX = 200;
const BODY_MAX = 2000;
const DEFAULT_BODY =
  'Hey {name}, We would love for you to join our workspace as {Position} in {workspace} to collaborate with your teammates effortlessly.';

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Removes line breaks so a subject can't add extra mail headers. */
function oneLine(text: string) {
  return text.replace(/[\r\n]+/g, ' ').trim();
}

function siteOrigin(req: NextRequest) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');
  return configured || req.nextUrl.origin;
}

/**
 * Emails an invitation that already exists in the database.
 *
 * The caller only names the invitation. Who receives the email, the role and
 * the join link all come from the stored row, which the database lets only
 * that workspace's managers read. So this cannot be used to mail arbitrary
 * people or links.
 */
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!accessToken) {
    return NextResponse.json({ error: 'Sign in to send invitations.' }, { status: 401 });
  }

  let payload: { invitationId?: unknown; subject?: unknown; body?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const invitationId = typeof payload.invitationId === 'string' ? payload.invitationId : '';
  if (!invitationId) {
    return NextResponse.json({ error: 'Missing invitation.' }, { status: 400 });
  }

  // Query as the signed-in user so the database's own access rules apply.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    }
  );

  const { data: userData, error: userError } = await supabase.auth.getUser(accessToken);
  if (userError || !userData?.user) {
    return NextResponse.json({ error: 'Your session has expired. Sign in again.' }, { status: 401 });
  }

  const { data: invitation, error: inviteError } = await supabase
    .from('workspace_invitations')
    .select('id, email, job_title, token, status, workspace_id')
    .eq('id', invitationId)
    .maybeSingle();
  if (inviteError || !invitation) {
    return NextResponse.json(
      { error: 'Invitation not found, or you are not allowed to send it.' },
      { status: 404 }
    );
  }
  if (invitation.status !== 'pending') {
    return NextResponse.json({ error: 'This invitation is no longer pending.' }, { status: 409 });
  }

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('name')
    .eq('id', invitation.workspace_id)
    .maybeSingle();
  const workspaceName = workspace?.name || 'CEODesk';
  const inviteLink = `${siteOrigin(req)}/auth/signup?token=${encodeURIComponent(invitation.token)}`;

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return NextResponse.json({ sent: false, smtpConfigured: false });
  }

  const recipientName = invitation.email.split('@')[0];
  const position = invitation.job_title || 'Team Member';
  const fill = (text: string) =>
    text
      .replace(/\{name\}/gi, recipientName)
      .replace(/\{position\}/gi, position)
      .replace(/\{workspace\}/gi, workspaceName);

  const rawSubject = typeof payload.subject === 'string' ? payload.subject : '';
  const rawBody = typeof payload.body === 'string' ? payload.body : '';
  const subject = oneLine(fill(rawSubject).slice(0, SUBJECT_MAX)) || `You’re invited to join ${workspaceName} on CEODesk!`;
  const body = fill((rawBody.trim() || DEFAULT_BODY).slice(0, BODY_MAX));

  const safeSubject = escapeHtml(subject);
  const safeBody = escapeHtml(body);
  const safeLink = escapeHtml(inviteLink);

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: process.env.FROM_EMAIL || process.env.SMTP_USER,
      to: invitation.email,
      subject,
      text: `${body}\n\nJoin here: ${inviteLink}`,
      html: `
      <div style="background:#f4f6fb;padding:40px 0;font-family:Arial,sans-serif;">
        <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.07);padding:36px 32px 28px 32px;">
          <div style="text-align:center;margin-bottom:28px;">
            <div style="font-size:24px;font-weight:700;color:#0066cc;letter-spacing:1px;margin-bottom:8px;">CEODesk</div>
            <div style="font-size:18px;font-weight:600;color:#222;margin-bottom:8px;">${safeSubject}</div>
          </div>
          <div style="font-size:16px;color:#222;margin-bottom:26px;white-space:pre-line;">${safeBody}</div>
          <div style="text-align:center;margin-bottom:24px;">
            <a href="${safeLink}" style="display:inline-block;padding:14px 32px;background-color:#0066cc;color:#fff;text-decoration:none;border-radius:6px;font-size:16px;font-weight:600;">Join workspace</a>
          </div>
          <div style="font-size:13px;color:#888;text-align:center;margin-bottom:12px;">
            If the button doesn’t work, copy and paste this link into your browser:
          </div>
          <div style="font-size:13px;word-break:break-all;text-align:center;margin-bottom:16px;">
            <a href="${safeLink}" style="color:#0066cc;">${safeLink}</a>
          </div>
          <div style="text-align:center;font-size:13px;color:#aaa;">— The CEODesk Team</div>
        </div>
      </div>`,
    });
    return NextResponse.json({ sent: true, smtpConfigured: true });
  } catch (err) {
    // Log without the invite link: it contains the secret token.
    console.error('[Invite API] Sending failed for invitation', invitation.id, (err as Error)?.message);
    return NextResponse.json({ error: 'The email server rejected the message. Copy the link and share it instead.' }, { status: 502 });
  }
}

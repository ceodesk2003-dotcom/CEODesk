'use client';

import { useCallback, useState } from 'react';
import {
  buildInviteLink,
  createInvitation,
  sendInvitationEmail,
  type InviteEmailOutcome,
} from '../../lib/supabaseService';
import { describeError } from '../../contexts/ToastContext';

/** 'lead' = a member who leads the teams chosen for them. */
export type InviteRole = 'member' | 'lead' | 'admin' | 'ceo';

export interface InviteRow {
  id: string;
  email: string;
  role: InviteRole;
  position: string;
  departmentIds: string[];
}

/** An invitation that now exists in the database, and whether its email went out. */
export interface InviteResult {
  invitationId: string;
  email: string;
  link: string;
  outcome: InviteEmailOutcome;
}

export interface InviteSummary {
  tone: 'success' | 'info' | 'error';
  lines: string[];
}

/** Most rows one send may hold, so a slip can't fire off hundreds of emails. */
export const MAX_INVITE_ROWS = 25;
/** Invites processed at the same time; keeps the email server from throttling us. */
const PARALLEL = 4;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let rowCounter = 0;
export function newInviteRow(patch: Partial<InviteRow> = {}): InviteRow {
  rowCounter += 1;
  return { id: `invite-row-${rowCounter}`, email: '', role: 'member', position: '', departmentIds: [], ...patch };
}

/** Splits pasted text like "a@x.com, b@y.com; c@z.com" into addresses. */
export function splitEmails(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((part) => part.trim().replace(/^<|>$/g, ''))
    .filter((part) => part.includes('@'));
}

async function mapInBatches<T, R>(items: T[], limit: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      out[index] = await run(items[index]);
    }
  });
  await Promise.all(workers);
  return out;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

type Options = {
  workspaceId?: string;
  invitedBy?: string | null;
  /** Teams every invite in this form joins (the team page passes its own team). */
  fixedDepartmentIds?: string[];
  /** Team leads may only invite people into a team, so each row needs one. */
  requireTeam?: boolean;
};

/**
 * Rows of people to invite, plus sending them all at once.
 *
 * After a send, rows whose invitation was created are removed, so pressing
 * Send again only retries the ones that failed instead of inviting the others twice.
 */
export function useBulkInvite({ workspaceId, invitedBy, fixedDepartmentIds, requireTeam }: Options) {
  const [rows, setRows] = useState<InviteRow[]>(() => [newInviteRow()]);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState<InviteResult[]>([]);
  const [summary, setSummary] = useState<InviteSummary | null>(null);

  const filledRows = rows.filter((r) => r.email.trim());

  const updateRow = useCallback((id: string, patch: Partial<InviteRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const addRow = useCallback(() => {
    setRows((prev) => (prev.length >= MAX_INVITE_ROWS ? prev : [...prev, newInviteRow()]));
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  }, []);

  /** Puts pasted addresses into this row and new rows after it. */
  const pasteEmails = useCallback((id: string, emails: string[]) => {
    setRows((prev) => {
      const at = prev.findIndex((r) => r.id === id);
      if (at < 0 || emails.length === 0) return prev;
      const base = prev[at];
      const room = MAX_INVITE_ROWS - prev.length;
      const extra = emails.slice(1, 1 + room).map((email) =>
        newInviteRow({ email, role: base.role, position: base.position, departmentIds: base.departmentIds })
      );
      const next = [...prev];
      next.splice(at, 1, { ...base, email: emails[0] }, ...extra);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setRows([newInviteRow()]);
    setResults([]);
    setSummary(null);
  }, []);

  /** Checks the rows before anything is saved. Returns a problem to show, or null. */
  const validate = (): string | null => {
    if (!workspaceId) return 'Open a workspace before inviting people.';
    if (filledRows.length === 0) return 'Enter at least one email address.';
    const bad = filledRows.find((r) => !EMAIL_PATTERN.test(r.email.trim()));
    if (bad) return `“${bad.email.trim()}” isn't a valid email address.`;
    const leadWithoutTeam = filledRows.find(
      (r) => r.role === 'lead' && r.departmentIds.length === 0 && (fixedDepartmentIds || []).length === 0
    );
    if (leadWithoutTeam) return `Choose which team ${leadWithoutTeam.email.trim()} will lead.`;
    if (requireTeam && (fixedDepartmentIds || []).length === 0) {
      const noTeam = filledRows.find((r) => r.departmentIds.length === 0);
      if (noTeam) return `Choose a team for ${noTeam.email.trim()}. You can invite people into the teams you lead.`;
    }
    const seen = new Set<string>();
    for (const r of filledRows) {
      const key = r.email.trim().toLowerCase();
      if (seen.has(key)) return `${r.email.trim()} is listed twice. Remove one of the rows.`;
      seen.add(key);
    }
    return null;
  };

  /** Creates and emails every filled row. Resolves true when everyone got an email. */
  const send = async (wording: { subject?: string; body?: string } = {}): Promise<boolean> => {
    if (sending) return false;
    const problem = validate();
    if (problem) {
      setSummary({ tone: 'error', lines: [problem] });
      return false;
    }

    setSending(true);
    setSummary(null);
    setResults([]);
    try {
      const attempts = await mapInBatches(filledRows, PARALLEL, async (row) => {
        const email = row.email.trim();
        try {
          const invitation = await createInvitation({
            workspaceId: workspaceId!,
            email,
            jobTitle: row.position.trim() || 'Team Member',
            // A team lead joins as a member who leads the chosen teams.
            role: row.role === 'lead' ? 'member' : row.role,
            departmentIds: Array.from(new Set([...(fixedDepartmentIds || []), ...row.departmentIds])),
            leadDepartmentIds:
              row.role === 'lead' ? Array.from(new Set([...(fixedDepartmentIds || []), ...row.departmentIds])) : [],
            invitedBy: invitedBy || null,
          });
          let outcome: InviteEmailOutcome;
          try {
            outcome = await sendInvitationEmail(invitation.id, wording);
          } catch (err) {
            outcome = { status: 'failed', error: describeError(err, 'Email could not be sent.') };
          }
          const result: InviteResult = {
            invitationId: invitation.id,
            email,
            link: buildInviteLink(invitation.token),
            outcome,
          };
          return { row, result };
        } catch (err) {
          return { row, error: describeError(err, "Couldn't create the invitation.") };
        }
      });

      const created = attempts.flatMap((a) => (a.result ? [a.result] : []));
      const notCreated = attempts.filter((a) => a.error);
      const sent = created.filter((r) => r.outcome.status === 'sent').length;
      const emailOff = created.filter((r) => r.outcome.status === 'email-off').length;
      const emailFailed = created.filter((r) => r.outcome.status === 'failed').length;

      setResults(created);
      // Keep only rows that still need inviting; their invitations don't exist yet.
      const retryIds = new Set(notCreated.map((a) => a.row.id));
      setRows((prev) => {
        const remaining = prev.filter((r) => retryIds.has(r.id));
        return remaining.length > 0 ? remaining : [newInviteRow()];
      });

      const lines: string[] = [];
      if (sent > 0) lines.push(`Invitation emailed to ${sent} ${plural(sent, 'person', 'people')}.`);
      if (emailOff > 0)
        lines.push(
          `Email isn't set up on this server, so ${emailOff} ${plural(emailOff, 'invitation was', 'invitations were')} saved without an email. Copy the ${plural(emailOff, 'link', 'links')} below and share ${plural(emailOff, 'it', 'them')}.`
        );
      if (emailFailed > 0)
        lines.push(
          `${emailFailed} ${plural(emailFailed, 'invitation was', 'invitations were')} saved but the email failed. Copy ${plural(emailFailed, 'its link', 'their links')} below.`
        );
      notCreated.forEach((a) => lines.push(`${a.row.email.trim()}: ${a.error} It's still in the form so you can try again.`));

      const tone: InviteSummary['tone'] =
        notCreated.length > 0 || emailFailed > 0 ? 'error' : emailOff > 0 ? 'info' : 'success';
      setSummary({ tone, lines });
      return tone === 'success';
    } finally {
      setSending(false);
    }
  };

  return {
    rows,
    filledCount: filledRows.length,
    sending,
    results,
    summary,
    updateRow,
    addRow,
    removeRow,
    pasteEmails,
    reset,
    send,
  };
}

/**
 * Roles someone may invite with: the master admin and CEO can invite anyone,
 * admins can invite members and team leads, team leads only members.
 */
export function inviteRoleOptions(access: {
  isTopLevel?: boolean;
  isManager?: boolean;
} | null | undefined): InviteRole[] {
  if (access?.isTopLevel) return ['member', 'lead', 'admin', 'ceo'];
  if (access?.isManager) return ['member', 'lead'];
  return ['member'];
}

'use client';

import React, { useState } from 'react';
import { Box, Button, IconButton, Input, Option, Select, Typography } from '@mui/joy';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { linearTokens } from '../../theme/linearTheme';
import { ShimmerBox } from '../linear/ShimmerSkeleton';
import { useToast } from '../../contexts/ToastContext';
import {
  MAX_INVITE_ROWS,
  splitEmails,
  type InviteResult,
  type InviteRole,
  type InviteRow,
  type InviteSummary,
} from './useBulkInvite';

const ROLE_LABELS: Record<InviteRole, string> = {
  member: 'Member',
  lead: 'Team lead',
  admin: 'Admin',
  ceo: 'CEO',
};

const headerSx = {
  color: linearTokens.colors.textSecondary,
  fontSize: linearTokens.typography.fontSize.mini,
};

type RowsProps = {
  rows: InviteRow[];
  disabled?: boolean;
  /** Show a shimmer skeleton while initial form options (like teams) are loading. */
  loading?: boolean;
  /** Owners may invite leads and CEOs; others only members (the database enforces this too). */
  /** Roles the inviter may hand out, in menu order. Leads may only invite members. */
  roleOptions: InviteRole[];
  /** Pass teams to show a "Teams" column; leave out when the form is for one team. */
  departments?: Array<{ id: string; name: string }>;
  onUpdate: (id: string, patch: Partial<InviteRow>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onPasteEmails: (id: string, emails: string[]) => void;
  /** Shown on the right of the "Add person" row, e.g. a "Customize email" toggle. */
  footerExtra?: React.ReactNode;
};

/** One line per person: email, role, position and (optionally) teams. */
export function InviteRowsEditor({
  rows,
  disabled,
  loading,
  roleOptions,
  departments,
  onUpdate,
  onAdd,
  onRemove,
  onPasteEmails,
  footerExtra,
}: RowsProps) {
  const showTeams = Boolean(departments && departments.length > 0);
  const [focusRowId, setFocusRowId] = useState<string | null>(null);
  const columns = showTeams
    ? 'minmax(180px, 1.4fr) minmax(140px, 1fr) minmax(130px, 1fr) minmax(150px, 1.1fr) 28px'
    : 'minmax(180px, 1.4fr) minmax(140px, 1fr) minmax(130px, 1fr) 28px';
  const atLimit = rows.length >= MAX_INVITE_ROWS;

  if (loading) {
    const skeletonCols =
      'minmax(180px, 1.4fr) minmax(140px, 1fr) minmax(130px, 1fr) minmax(150px, 1.1fr) 28px';
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }} aria-busy="true" aria-label="Loading invite form">
        <Box sx={{ display: { xs: 'none', md: 'grid' }, gridTemplateColumns: skeletonCols, gap: 1.25 }}>
          <ShimmerBox width={42} height={12} />
          <ShimmerBox width={36} height={12} />
          <ShimmerBox width={58} height={12} />
          <ShimmerBox width={48} height={12} />
          <span />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: skeletonCols }, gap: 1.25, alignItems: 'center' }}>
          <ShimmerBox height={32} />
          <ShimmerBox height={32} />
          <ShimmerBox height={32} />
          <ShimmerBox height={32} />
          <span />
        </Box>
      </Box>
    );
  }

  const handleAdd = () => {
    onAdd();
    // The new row is the last one once React re-renders; focus its email field.
    setFocusRowId('__last__');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Box
        aria-hidden
        sx={{ display: { xs: 'none', md: 'grid' }, gridTemplateColumns: columns, gap: 1.25 }}
      >
        <Typography level="body-xs" sx={headerSx}>Email</Typography>
        <Typography level="body-xs" sx={headerSx}>Role</Typography>
        <Typography level="body-xs" sx={headerSx}>Position</Typography>
        {showTeams && <Typography level="body-xs" sx={headerSx}>Teams</Typography>}
        <span />
      </Box>

      {rows.map((row, idx) => {
        const who = rows.length > 1 ? ` for person ${idx + 1}` : '';
        const shouldFocus = focusRowId === row.id || (focusRowId === '__last__' && idx === rows.length - 1 && idx > 0);
        return (
          <Box
            key={row.id}
            role="group"
            aria-label={`Person ${idx + 1}`}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: columns },
              gap: { xs: 0.75, md: 1.25 },
              alignItems: 'center',
              // On phones the fields stack, so separate each person visually.
              p: { xs: 1, md: 0 },
              border: { xs: `1px solid ${linearTokens.colors.borderSubtle}`, md: 'none' },
              borderRadius: { xs: linearTokens.radii.sm, md: 0 },
            }}
          >
            <Input
              size="sm"
              type="email"
              autoComplete="off"
              placeholder="name@company.com"
              value={row.email}
              disabled={disabled}
              autoFocus={shouldFocus}
              onFocus={() => shouldFocus && setFocusRowId(null)}
              onChange={(e) => onUpdate(row.id, { email: e.target.value })}
              onPaste={(e) => {
                const emails = splitEmails(e.clipboardData.getData('text'));
                if (emails.length > 1) {
                  e.preventDefault();
                  onPasteEmails(row.id, emails);
                }
              }}
              slotProps={{ input: { 'aria-label': `Email${who}` } }}
            />
            <Select
              size="sm"
              value={row.role}
              disabled={disabled}
              onChange={(_, val) => onUpdate(row.id, { role: (val as InviteRole) || 'member' })}
              slotProps={{ button: { 'aria-label': `Role${who}` } }}
              sx={{ minWidth: 0 }}
            >
              {roleOptions.map((r) => (
                <Option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </Option>
              ))}
            </Select>
            <Input
              size="sm"
              placeholder="Position, e.g. Designer"
              value={row.position}
              disabled={disabled}
              onChange={(e) => onUpdate(row.id, { position: e.target.value })}
              slotProps={{ input: { 'aria-label': `Position${who} (optional)` } }}
              sx={{ minWidth: 0 }}
            />
            {showTeams && (
              <Select
                multiple
                size="sm"
                placeholder="No team"
                value={row.departmentIds}
                disabled={disabled}
                onChange={(_, val) => onUpdate(row.id, { departmentIds: (val as string[]) || [] })}
                slotProps={{ button: { 'aria-label': `Teams${who} (optional)` } }}
                sx={{ minWidth: 0 }}
              >
                {departments!.map((d) => (
                  <Option key={d.id} value={d.id}>
                    {d.name}
                  </Option>
                ))}
              </Select>
            )}
            <IconButton
              type="button"
              size="sm"
              variant="plain"
              disabled={disabled || rows.length <= 1}
              onClick={() => onRemove(row.id)}
              aria-label={`Remove person ${idx + 1}`}
              sx={{
                justifySelf: { xs: 'end', md: 'auto' },
                width: 28,
                height: 28,
                minWidth: 28,
                minHeight: 28,
                color: linearTokens.colors.textMuted,
                visibility: rows.length > 1 ? 'visible' : 'hidden',
                '&:hover': { color: linearTokens.colors.severity.critical.color, bgcolor: linearTokens.colors.hover },
              }}
            >
              <CloseRoundedIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Box>
        );
      })}

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Button
            type="button"
            size="sm"
            variant="plain"
            startDecorator={<AddRoundedIcon sx={{ fontSize: 15 }} />}
            onClick={handleAdd}
            disabled={disabled || atLimit}
            sx={{
              color: linearTokens.colors.textSecondary,
              bgcolor: linearTokens.colors.subtle,
              border: `1px solid ${linearTokens.colors.borderSubtle}`,
              fontSize: linearTokens.typography.fontSize.mini,
              '&:hover': { bgcolor: linearTokens.colors.hover, color: linearTokens.colors.textPrimary },
            }}
          >
            Add person
          </Button>
          <Typography level="body-xs" sx={{ color: linearTokens.colors.textMuted }}>
            {atLimit ? `Up to ${MAX_INVITE_ROWS} people at a time.` : 'Tip: paste a list of emails to add several at once.'}
          </Typography>
        </Box>
        {footerExtra}
      </Box>
    </Box>
  );
}

const TONE_COLOR = {
  success: linearTokens.colors.status.done.color,
  info: linearTokens.colors.textSecondary,
  error: linearTokens.colors.severity.critical.color,
};

/** What happened on the last send, read out by screen readers. */
export function InviteSummaryMessage({ summary }: { summary: InviteSummary | null }) {
  return (
    <Box role="status" aria-live="polite">
      {summary?.lines.map((line) => (
        <Typography key={line} level="body-xs" sx={{ color: TONE_COLOR[summary.tone] }}>
          {line}
        </Typography>
      ))}
    </Box>
  );
}

const OUTCOME_LABEL = {
  sent: 'Emailed',
  'email-off': 'Not emailed',
  failed: 'Email failed',
} as const;

/** Each created invitation with its join link, so it can be shared by hand. */
export function InviteLinksList({ results }: { results: InviteResult[] }) {
  const toast = useToast();
  const [copied, setCopied] = useState<string | null>(null);
  if (results.length === 0) return null;

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((current) => (current === key ? null : current)), 2000);
    } catch {
      toast.warn("Couldn't copy to the clipboard. Select the link and copy it by hand.");
    }
  };

  const smallButtonSx = {
    minHeight: 24,
    px: 1,
    flexShrink: 0,
    fontSize: linearTokens.typography.fontSize.micro,
    color: linearTokens.colors.textPrimary,
    bgcolor: linearTokens.colors.elevated,
    border: `1px solid ${linearTokens.colors.borderMedium}`,
    '&:hover': { bgcolor: linearTokens.colors.hover },
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
        p: 1.25,
        borderRadius: linearTokens.radii.sm,
        bgcolor: linearTokens.colors.subtle,
        border: `1px solid ${linearTokens.colors.borderSubtle}`,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography level="body-xs" sx={{ color: linearTokens.colors.textSecondary, fontWeight: 600 }}>
          Invite links ({results.length})
        </Typography>
        {results.length > 1 && (
          <Button
            type="button"
            size="sm"
            variant="plain"
            sx={smallButtonSx}
            onClick={() => copy('all', results.map((r) => `${r.email}: ${r.link}`).join('\n'))}
          >
            {copied === 'all' ? 'Copied' : 'Copy all links'}
          </Button>
        )}
      </Box>
      {results.map((r) => (
        <Box key={r.invitationId} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            level="body-xs"
            sx={{ flex: 1, minWidth: 0, color: linearTokens.colors.textSecondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {r.email}
          </Typography>
          <Typography
            level="body-xs"
            title={r.outcome.status === 'failed' ? r.outcome.error : undefined}
            sx={{
              flexShrink: 0,
              color: r.outcome.status === 'sent' ? TONE_COLOR.success : r.outcome.status === 'failed' ? TONE_COLOR.error : TONE_COLOR.info,
            }}
          >
            {OUTCOME_LABEL[r.outcome.status]}
          </Typography>
          <Button
            type="button"
            size="sm"
            variant="plain"
            sx={smallButtonSx}
            aria-label={`Copy invite link for ${r.email}`}
            onClick={() => copy(r.invitationId, r.link)}
          >
            {copied === r.invitationId ? 'Copied' : 'Copy link'}
          </Button>
        </Box>
      ))}
    </Box>
  );
}

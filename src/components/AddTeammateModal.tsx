'use client';


import React, { useEffect, useState } from 'react';
import {
  Modal,
  ModalDialog,
  ModalClose,
  Typography,
  Stack,
  FormControl,
  FormLabel,
  FormHelperText,
  Input,
  Textarea,
  Button,
} from '@mui/joy';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { linearTokens, primaryButtonSx } from '../theme/linearTheme';
import { getDepartments } from '../lib/supabaseService';
import { getWorkspaceCache, setWorkspaceCacheField } from '../lib/sessionCache';
import { inviteRoleOptions, useBulkInvite } from './invite/useBulkInvite';
import { InviteLinksList, InviteRowsEditor, InviteSummaryMessage } from './invite/InviteRows';

// {name}, {Position} and {workspace} are filled in for each person by the server.
const DEFAULT_BODY =
  'Hey {name}, We would love for you to join our workspace as {Position} in {workspace} to collaborate with your teammates effortlessly.';

function defaultSubject(workspaceName: string) {
  return !workspaceName || workspaceName.toLowerCase() === 'ceodesk'
    ? 'You’re invited to join CEODesk!'
    : `You’re invited to join ${workspaceName} on CEODesk!`;
}

type Props = { open: boolean; onClose: () => void };

export default function AddTeammateModal({ open, onClose }: Props) {
  const { currentWorkspace, currentUser, capabilities } = useAuth();
  const toast = useToast();
  const workspaceName = currentWorkspace?.companyName || currentWorkspace?.name || '';
  const workspaceId = currentWorkspace?.id || '';
  const currentUid = currentUser?.uid || currentUser?.id;
  // Master admin/CEO: any role. Admins: members and leads. Leads: members of their own teams.
  // The database enforces the same rules.
  const roleOptions = inviteRoleOptions(capabilities);
  const isManager = Boolean(capabilities?.isManager);
  const ledTeamsKey = (capabilities?.leadDepartmentIds || []).join(',');

  const invite = useBulkInvite({ workspaceId, invitedBy: currentUid, requireTeam: !isManager });
  const cachedDepartments = workspaceId ? getWorkspaceCache(workspaceId)?.departments : undefined;
  const [departments, setDepartments] = useState<Array<{ id: string; name: string }>>(cachedDepartments || []);
  const [departmentsLoading, setDepartmentsLoading] = useState<boolean>(
    Boolean(workspaceId && !cachedDepartments)
  );
  const [showCustomMessage, setShowCustomMessage] = useState(false);
  const [emailSubject, setEmailSubject] = useState(defaultSubject(workspaceName));
  const [emailBody, setEmailBody] = useState(DEFAULT_BODY);

  // Each time the dialog opens it starts clean, with the current workspace's teams.
  const { reset } = invite;
  useEffect(() => {
    if (!open) return;
    reset();
    setShowCustomMessage(false);
    setEmailSubject(defaultSubject(workspaceName));
    setEmailBody(DEFAULT_BODY);
    if (!workspaceId) {
      setDepartmentsLoading(false);
      return;
    }
    // Team leads can only invite people into the teams they lead.
    const scopeDepts = (list: Array<{ id: string; name: string }>) => {
      if (isManager) return list;
      const led = ledTeamsKey ? ledTeamsKey.split(',') : [];
      return list.filter((d) => led.includes(d.id));
    };

    const cached = getWorkspaceCache(workspaceId)?.departments;
    if (cached && cached.length > 0) {
      setDepartments(scopeDepts(cached));
      setDepartmentsLoading(false);
    } else {
      setDepartmentsLoading(true);
    }
    let current = true;
    getDepartments(workspaceId)
      .then((depts) => {
        if (!current) return;
        const list = depts || [];
        setWorkspaceCacheField(workspaceId, 'departments', list);
        setDepartments(scopeDepts(list));
      })
      .catch((err) => current && toast.error(err, "Couldn't load teams. You can still invite people without one."))
      .finally(() => current && setDepartmentsLoading(false));
    return () => {
      current = false;
    };
    // toast is stable; re-run only when the dialog opens or the workspace changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, workspaceId, workspaceName, reset, isManager, ledTeamsKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const count = invite.filledCount;
    const allEmailed = await invite.send({ subject: emailSubject, body: emailBody });
    if (allEmailed) {
      toast.success(count === 1 ? 'Invitation sent.' : `${count} invitations sent.`);
      onClose();
    }
  };

  const count = invite.filledCount;

  return (
    <Modal open={open} onClose={() => !invite.sending && onClose()}>
      <ModalDialog
        aria-labelledby="invite-teammates-title"
        sx={{
          maxWidth: 920,
          width: '94vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          borderRadius: linearTokens.radii.lg,
          boxShadow: linearTokens.shadows.commandMenu,
          p: 2.5,
        }}
      >
        <ModalClose
          disabled={invite.sending}
          sx={{
            color: linearTokens.colors.textTertiary,
            '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover },
          }}
        />
        <Typography id="invite-teammates-title" level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
          Invite teammates
        </Typography>
        <Typography level="body-xs" sx={{ mb: 2, color: linearTokens.colors.textTertiary }}>
          Each person gets their own email with a link to join {workspaceName || 'your workspace'}.
        </Typography>

        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={1.75}>
            <InviteSummaryMessage summary={invite.summary} />
            <InviteLinksList results={invite.results} />

            <InviteRowsEditor
              rows={invite.rows}
              disabled={invite.sending}
              loading={departmentsLoading}
              roleOptions={roleOptions}
              departments={departments}
              onUpdate={invite.updateRow}
              onAdd={invite.addRow}
              onRemove={invite.removeRow}
              onPasteEmails={invite.pasteEmails}
              footerExtra={
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  aria-expanded={showCustomMessage}
                  onClick={() => setShowCustomMessage((v) => !v)}
                  sx={{ color: linearTokens.colors.textTertiary, fontWeight: 400, '&:hover': { color: linearTokens.colors.textPrimary } }}
                >
                  {showCustomMessage ? 'Hide email message' : 'Customize email message'}
                </Button>
              }
            />

            {showCustomMessage && (
              <>
                <FormControl>
                  <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>
                    Email subject
                  </FormLabel>
                  <Input
                    value={emailSubject}
                    disabled={invite.sending}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    slotProps={{ input: { maxLength: 200 } }}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>
                    Email message
                  </FormLabel>
                  <Textarea
                    minRows={3}
                    value={emailBody}
                    disabled={invite.sending}
                    onChange={(e) => setEmailBody(e.target.value)}
                    slotProps={{ textarea: { maxLength: 2000 } }}
                  />
                  <FormHelperText sx={{ color: linearTokens.colors.textMuted }}>
                    {'{name}'}, {'{Position}'} and {'{workspace}'} are filled in for each person. The join link is added below the message.
                  </FormHelperText>
                </FormControl>
              </>
            )}

            <Button
              type="submit"
              loading={invite.sending}
              disabled={count === 0}
              sx={{
                ...primaryButtonSx,
                mt: 0.5,
              }}
            >
              {count > 1 ? `Send ${count} invitations` : 'Send invitation'}
            </Button>
          </Stack>
        </form>
      </ModalDialog>
    </Modal>
  );
}
export { AddTeammateModal };

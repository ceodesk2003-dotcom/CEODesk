'use client';

import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalDialog,
  ModalClose,
  Typography,
  Stack,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Button,
  Select,
  Option,
  Box,
} from '@mui/joy';
import { useAuth } from '../contexts/AuthContext';
import { linearTokens } from '../theme/linearTheme';
import { createInvitation, getDepartments, buildInviteLink } from '../lib/supabaseService';
import { pressable } from '@/lib/a11y';
import { readJson } from '@/lib/utils';

export default function AddTeammateModal({ open, onClose }) {
  const { currentWorkspace, currentUser } = useAuth();
  const workspaceName = currentWorkspace?.companyName || currentWorkspace?.name || '';
  const workspaceId = currentWorkspace?.id || '';
  const currentUid = currentUser?.uid || currentUser?.id;
  // Only the workspace CEO or creator may invite CEOs and team leads (enforced in the database too).
  const canInviteLeads = Boolean(
    currentUid && (currentWorkspace?.CeoUid === currentUid || currentWorkspace?.createdByUid === currentUid)
  );
  const defaultSubject = `You’re invited to join ${workspaceName} on CEODesk!`;
  const defaultBody = `Hey {name}, We would love for you to join our workspace as {Position} in CEODesk to collaborate with your teammates effortlessly.`;
  const [email, setEmail] = useState('');
  const [position, setPosition] = useState('');
  const [role, setRole] = useState<'ceo' | 'member' | 'admin'>('member');
  const [departmentIds, setDepartmentIds] = useState<string[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [showCustomMessage, setShowCustomMessage] = useState(false);
  const [emailSubject, setEmailSubject] = useState(defaultSubject);
  const [emailBody, setEmailBody] = useState(defaultBody);
  const [bodyEdited, setBodyEdited] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (workspaceName) {
      setEmailSubject(
        workspaceName.toLowerCase() === 'ceodesk'
          ? 'You’re invited to join CEODesk!'
          : `You’re invited to join ${workspaceName} on CEODesk!`
      );
    }
  }, [workspaceName]);

  useEffect(() => {
    if (bodyEdited) return;
    const derivedName = email.includes('@')
      ? email.split('@')[0]
      : email.trim() || '{name}';
    const derivedPosition = position.trim() || '{Position}';
    setEmailBody(
      `Hey ${derivedName}, We would love for you to join our workspace as ${derivedPosition} in ${workspaceName || 'CEODesk'} to collaborate with your teammates effortlessly.`
    );
  }, [email, position, workspaceName, bodyEdited]);

  useEffect(() => {
    if (open && workspaceId) {
      getDepartments(workspaceId)
        .then((depts) => setDepartments(depts || []))
        .catch(() => {});
    }
  }, [open, workspaceId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    setCopied(false);
    try {
      if (!workspaceId) {
        throw new Error('Open a workspace before inviting teammates.');
      }
      const derivedName = email.includes('@') ? email.split('@')[0] : email.trim();
      const resolvedBody = emailBody
        .replace(/\{name\}/gi, derivedName || 'there')
        .replace(/\{position\}/gi, position.trim() || 'Team Member');

      // Store the pending invitation; the database generates the secret token.
      const invitation = await createInvitation({
        workspaceId,
        email,
        jobTitle: position,
        role,
        departmentIds,
        invitedBy: currentUid || null,
      });
      const inviteLink = buildInviteLink(invitation.token);

      const response = await fetch('/api/send-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: email,
          teamName: workspaceName,
          inviteLink,
          position,
          subject: emailSubject,
          body: resolvedBody,
        }),
      });
      const data = await readJson(response);
      if (response.ok && data.sent !== false) {
        setFeedback({ type: 'success', message: 'Invitation sent & tracked as Pending!' });
        setGeneratedLink(inviteLink);
        setEmail('');
        setPosition('');
        setRole('member');
        setBodyEdited(false);
        setTimeout(() => {
          setFeedback(null);
          setGeneratedLink('');
          onClose();
        }, 1500);
      } else if (response.ok && data.smtpConfigured === false) {
        setGeneratedLink(inviteLink);
        setFeedback({
          type: 'info',
          message: 'Invite saved as Pending. SMTP is not configured—copy the link below.',
        });
      } else {
        setGeneratedLink(inviteLink);
        setFeedback({ type: 'error', message: data.error || 'Failed to send invite.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = async () => {
    // A link only works once its invitation is saved, so copy only a saved invite's link.
    const link = generatedLink;
    if (!link) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalDialog
        sx={{
          maxWidth: '500px',
          width: '90vw',
          bgcolor: linearTokens.colors.elevated,
          border: `1px solid ${linearTokens.colors.borderMedium}`,
          borderRadius: linearTokens.radii.lg,
          boxShadow: linearTokens.shadows.commandMenu,
          p: 2.5,
        }}
      >
        <ModalClose sx={{ color: linearTokens.colors.textTertiary, '&:hover': { color: linearTokens.colors.textPrimary, bgcolor: linearTokens.colors.hover } }} />
        <Typography level="title-md" sx={{ color: linearTokens.colors.textPrimary, fontWeight: 600 }}>
          Invite Teammate
        </Typography>
        <Typography level="body-xs" sx={{ mb: 2.5, color: linearTokens.colors.textTertiary }}>
          Invite a team member to join your company workspace.
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={1.75}>
            {feedback && (
              <Typography
                level="body-xs"
                sx={{
                  color: feedback.type === 'success'
                    ? linearTokens.colors.status.done.color
                    : feedback.type === 'info'
                    ? linearTokens.colors.textSecondary
                    : linearTokens.colors.severity.critical.color,
                }}
              >
                {feedback.message}
              </Typography>
            )}

            {generatedLink && (
              <Button
                type="button"
                size="sm"
                variant="plain"
                onClick={handleCopyLink}
                sx={{
                  bgcolor: linearTokens.colors.subtle,
                  border: `1px solid ${linearTokens.colors.borderMedium}`,
                  color: linearTokens.colors.textPrimary,
                  fontSize: linearTokens.typography.fontSize.mini,
                  '&:hover': { bgcolor: linearTokens.colors.hover },
                }}
              >
                {copied ? 'Invite Link Copied!' : 'Copy Invite Link'}
              </Button>
            )}
            <FormControl>
              <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>Email Address</FormLabel>
              <Input
                placeholder="colleague@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormControl>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 1.5, alignItems: 'start' }}>
              <FormControl sx={{ minWidth: 0 }}>
                <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>Access Role</FormLabel>
                <Select
                  size="sm"
                  value={role}
                  onChange={(_, val) => setRole((val as 'ceo' | 'member' | 'admin') || 'member')}
                  sx={{ width: '100%', minWidth: 0 }}
                  slotProps={{
                    button: {
                      sx: {
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        minWidth: 0,
                      },
                    },
                  }}
                >
                  <Option value="member">Member (Execute & Report)</Option>
                  {canInviteLeads && <Option value="admin">Team Lead / Admin (Manage Teams & Projects)</Option>}
                  {canInviteLeads && <Option value="ceo">CEO / Executive (Full Access + Overview)</Option>}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 0 }}>
                <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>Position / Title</FormLabel>
                <Input
                  size="sm"
                  placeholder="e.g. ML Engineer"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  required
                  sx={{ width: '100%', minWidth: 0 }}
                />
              </FormControl>
            </Box>

            {departments.length > 0 && (
              <FormControl>
                <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>Teams</FormLabel>
                <Select
                  multiple
                  size="sm"
                  placeholder="Select teams (optional)"
                  value={departmentIds}
                  onChange={(_, val) => setDepartmentIds((val as string[]) || [])}
                >
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.name}</Option>
                  ))}
                </Select>
              </FormControl>
            )}

            <Box>
              <Typography {...pressable({ expanded: showCustomMessage })}
                level="body-xs"
                onClick={() => setShowCustomMessage(!showCustomMessage)}
                sx={{
                  color: linearTokens.colors.textTertiary,
                  cursor: 'pointer',
                  display: 'inline-block',
                  '&:hover': { color: linearTokens.colors.textPrimary },
                }}
              >
                {showCustomMessage ? 'Hide email message' : 'Customize email message'}
              </Typography>
            </Box>

            {showCustomMessage && (
              <>
                <FormControl>
                  <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>Email Subject</FormLabel>
                  <Input
                    placeholder="Invitation to join..."
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    required
                  />
                </FormControl>

                <FormControl>
                  <FormLabel sx={{ color: linearTokens.colors.textSecondary, fontSize: linearTokens.typography.fontSize.mini }}>Email Body</FormLabel>
                  <Textarea
                    placeholder="Hello, I'd like to invite you..."
                    minRows={3}
                    value={emailBody}
                    onChange={(e) => {
                      setBodyEdited(true);
                      setEmailBody(e.target.value);
                    }}
                    required
                  />
                </FormControl>
              </>
            )}

            <Button
              type="submit"
              sx={{
                mt: 1,
                bgcolor: linearTokens.colors.buttonPrimaryBg,
                color: linearTokens.colors.buttonPrimaryText,
                fontWeight: 600,
                '&:hover': { bgcolor: linearTokens.colors.buttonPrimaryHover },
              }}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Invitation'}
            </Button>
          </Stack>
        </form>
      </ModalDialog>
    </Modal>
  );
}
export { AddTeammateModal };

'use client';

import React, { useEffect } from 'react';
import { Box, Typography } from '@mui/joy';
import { linearTokens as t } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import TodoList from './TodoList';

/** The To-do page: a person's own list. No one else can see it. */
export default function TodosView({
  workspaceId,
  uid,
  issues,
  onOpenIssue,
  draft,
  draftKey = 0,
  onDraftUsed,
}: {
  workspaceId?: string | null;
  uid?: string | null;
  issues: any[];
  onOpenIssue: (issue: any) => void;
  draft?: string;
  /** Changes with each new draft, so the add box takes it. */
  draftKey?: number;
  /** The page has taken the draft: forget it, so the next visit starts empty. */
  onDraftUsed?: () => void;
}) {
  const { timeZone } = useAuth();
  useEffect(() => {
    if (draft) onDraftUsed?.();
    // Once, when a draft arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);
  return (
    <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2.5, md: 6, lg: 10 }, pt: { xs: 4, md: 9 }, pb: 12 }}>
      <Box sx={{ maxWidth: 760 }}>
        <Typography
          component="h1"
          sx={{ fontSize: t.typography.fontSize.title2, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}
        >
          To-do
        </Typography>
        <Typography sx={{ mt: 1, mb: 5, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>Only you can see this list.</Typography>
        <TodoList key={draftKey} workspaceId={workspaceId} uid={uid} timeZone={timeZone} issues={issues} onOpenIssue={onOpenIssue} autoFocus draft={draft} />
      </Box>
    </Box>
  );
}

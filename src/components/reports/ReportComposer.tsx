'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Textarea, Typography } from '@mui/joy';
import type { SxProps } from '@mui/joy/styles/types';
import { linearTokens as t, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { createNotification, setEodReportProjects, submitEodReport } from '../../lib/supabaseService';
import { localDate } from '../../lib/dates';
import TextButton from '../ui/TextButton';

export type ReportsScope = { teamId: string; memberUids: string[] } | { projectId: string };

type Mood = 'on_track' | 'at_risk' | 'blocked';

export const MOODS: { id: Mood; label: string; color: string }[] = [
  { id: 'on_track', label: 'On track', color: t.colors.textTertiary },
  { id: 'at_risk', label: 'At risk', color: t.colors.warn },
  { id: 'blocked', label: 'Blocked', color: t.colors.risk },
];

/** Whole days between two YYYY-MM-DD dates (b − a). */
export function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}

export function dayLabel(day: string, today: string) {
  const diff = daysBetween(day, today);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  const d = new Date(`${day}T12:00:00Z`);
  return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/**
 * Your daily update: the form on My report, also shown on the search page when
 * the words ask for it ("report"). It saves the update, the projects ticked, and
 * tells the leads who can help when it says blocked or at risk.
 */
export default function ReportComposer({
  scope,
  editing = null,
  autofocus = false,
  onCancel,
  onSent,
  todayReport,
  members = [],
  allMembers,
  projects = [],
  myProjects = [],
  announce = true,
  sx,
}: {
  /** Inside a team or project page: the update starts ticked for that project, and is filed under that team. */
  scope?: ReportsScope;
  /** An update being changed; none writes today's. */
  editing?: any | null;
  /** Put the cursor in it (and bring it into view) when it opens. */
  autofocus?: boolean;
  /** Shows Cancel. */
  onCancel?: () => void;
  /** Saved: isNew is false for an edit. */
  onSent: (isNew: boolean, saved: any) => void;
  /** Today's own update: undefined while checking, null when not written. A new one starts from your tasks only when null. */
  todayReport: any | null | undefined;
  members?: any[];
  /** Everyone in the workspace, only to find who to alert. */
  allMembers?: any[];
  /** Projects this person can see, to name the ones ticked. */
  projects?: any[];
  /** The projects this person is on: the ones they can tick. */
  myProjects?: any[];
  /** Say "Update sent." in a toast (the search page says it in place instead). */
  announce?: boolean;
  sx?: SxProps;
}) {
  const { currentWorkspace, currentUser, timeZone } = useAuth();
  const toast = useToast();
  const uid = currentUser?.uid || currentUser?.id;
  const todayStr = useMemo(() => localDate(timeZone), [timeZone]);
  const scopeTeam = scope && 'teamId' in scope ? scope : null;
  const scopeProject = scope && 'projectId' in scope ? scope : null;

  const [doneSummary, setDoneSummary] = useState<string>(editing?.done_summary || '');
  const [nextSummary, setNextSummary] = useState<string>(editing?.next_summary || '');
  const [blockers, setBlockers] = useState<string>(editing?.blockers || '');
  const [mood, setMood] = useState<Mood>((editing?.mood as Mood) || 'on_track');
  const [tickedProjects, setTickedProjects] = useState<string[]>(editing?.projectIds || []);
  const [submitting, setSubmitting] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const memberMap = useMemo(() => {
    const map: Record<string, any> = {};
    members.forEach((m) => (map[m.uid] = m));
    return map;
  }, [members]);
  const projectMap = useMemo(() => {
    const map: Record<string, any> = {};
    projects.forEach((p) => (map[p.id] = p));
    myProjects.forEach((p) => (map[p.id] = map[p.id] || p));
    return map;
  }, [projects, myProjects]);

  useEffect(() => {
    if (!autofocus) return;
    requestAnimationFrame(() => {
      composerRef.current?.focus();
      composerRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    });
  }, [autofocus]);

  // Written from a project's tab, a new update starts ticked for that project.
  useEffect(() => {
    if (scopeProject && todayReport === null && !editing) {
      setTickedProjects((prev) => (prev.length ? prev : [scopeProject.projectId]));
    }
  }, [scopeProject?.projectId, todayReport, editing]);
  // The projects you can tick: yours, plus any already ticked on the update being edited.
  const tickable = useMemo(() => {
    const list = myProjects.filter((p) => p.status !== 'completed' || tickedProjects.includes(p.id));
    tickedProjects.forEach((id) => {
      if (!list.some((p) => p.id === id) && projectMap[id]) list.push(projectMap[id]);
    });
    return list;
  }, [myProjects, tickedProjects, projectMap]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace?.id || !uid || !doneSummary.trim() || submitting) return;
    setSubmitting(true);
    try {
      const me = memberMap[uid];
      const targetDate = editing?.report_date || todayStr;
      const saved = await submitEodReport({
        workspaceId: currentWorkspace.id,
        userId: uid,
        departmentId: editing?.department_id || scopeTeam?.teamId || me?.departmentId || me?.departmentIds?.[0] || null,
        reportDate: targetDate,
        doneSummary,
        nextSummary,
        blockers,
        mood,
      });
      let shown = saved;
      if (saved?.id) {
        // The projects it was about. The update itself is already saved.
        try {
          const ids = await setEodReportProjects(currentWorkspace.id, saved.id, tickedProjects);
          shown = { ...saved, projectIds: ids };
        } catch (err) {
          shown = { ...saved, projectIds: editing?.projectIds || [] };
          toast.error(err, "Your update is saved, but the projects you ticked weren't. Edit it to try again.");
        }
      }
      if (mood === 'blocked' || mood === 'at_risk') {
        const actorName = currentUser?.name || currentUser?.email || 'Team member';
        const statusLabel = mood === 'blocked' ? 'blocked' : 'at risk';
        // Only the leads who can help: the person's team lead(s) and the lead of
        // each project they ticked, each once. The CEO and admins still see it on
        // Home; they are not told (decided 2026-12-20, same as a blocked task).
        const everyone = allMembers || members;
        const myTeamIds: string[] = me?.departmentIds || (me?.departmentId ? [me.departmentId] : []);
        const tickedNames = tickedProjects.map((id) => projectMap[id]?.name).filter(Boolean);
        const recipients = new Set<string>();
        everyone
          .filter((m) => (m.leadDepartmentIds || []).some((id: string) => myTeamIds.includes(id)))
          .forEach((m) => recipients.add(m.uid));
        tickedProjects.forEach((id) => {
          const leadId = projectMap[id]?.lead_id;
          if (leadId) recipients.add(leadId);
        });
        recipients.delete(uid);
        for (const recipient of Array.from(recipients)) {
          createNotification({
            workspaceId: currentWorkspace.id,
            userId: recipient,
            actorId: uid,
            type: 'eod_alert',
            title: `${actorName} is ${statusLabel}${tickedNames.length ? ` on ${tickedNames.join(', ')}` : ''}`,
            body: blockers.trim() || doneSummary.trim(),
            targetView: 'eod',
            targetId: saved?.id || null,
          }).catch(console.error);
        }
      }
      if (announce) toast.success(editing ? 'Update saved.' : 'Update sent.');
      onSent(!editing, shown);
    } catch (err) {
      toast.error(err, "Couldn't save your update. Your text is still here.");
    } finally {
      setSubmitting(false);
    }
  };

  const labelSx = {
    display: 'block',
    mb: 1,
    fontSize: t.typography.fontSize.small,
    letterSpacing: t.typography.tracking.small,
    color: t.colors.textTertiary,
  };
  const fieldSx = {
    ...quietFieldSx,
    ml: 0,
    px: 1.5,
    py: 1,
    bgcolor: t.colors.subtle,
    fontSize: t.typography.fontSize.regular,
    lineHeight: t.typography.lineHeight.body,
    '--Textarea-focusedThickness': '0px',
    '& textarea::placeholder': { color: t.colors.textTertiary, opacity: 1 },
  };

  return (
    <Box component="form" onSubmit={handleSubmit} aria-labelledby="eod-compose-title" sx={sx}>
      <Typography id="eod-compose-title" component="h2" sx={{ fontSize: t.typography.fontSize.large, fontWeight: t.typography.weights.normal, letterSpacing: t.typography.tracking.title, color: t.colors.textPrimary }}>
        {editing && editing.report_date !== todayStr ? `Your update for ${dayLabel(editing.report_date, todayStr)}` : 'Your update for today'}
      </Typography>

      <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box>
          <Typography component="label" htmlFor="eod-done" sx={labelSx}>What you finished</Typography>
          <Textarea
            slotProps={{ textarea: { id: 'eod-done', ref: composerRef } }}
            minRows={3}
            maxRows={10}
            placeholder="One thing per line"
            value={doneSummary}
            onChange={(e) => setDoneSummary(e.target.value)}
            required
            variant="plain"
            sx={{ ...fieldSx, color: t.colors.textPrimary }}
          />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
          <Box>
            <Typography component="label" htmlFor="eod-next" sx={labelSx}>Next</Typography>
            <Textarea slotProps={{ textarea: { id: 'eod-next' } }} minRows={2} maxRows={6} placeholder="Optional" value={nextSummary} onChange={(e) => setNextSummary(e.target.value)} variant="plain" sx={{ ...fieldSx, color: t.colors.textSecondary }} />
          </Box>
          <Box>
            <Typography component="label" htmlFor="eod-blockers" sx={labelSx}>Anything in your way</Typography>
            <Textarea slotProps={{ textarea: { id: 'eod-blockers' } }} minRows={2} maxRows={6} placeholder="Optional" value={blockers} onChange={(e) => setBlockers(e.target.value)} variant="plain" sx={{ ...fieldSx, color: t.colors.textSecondary }} />
          </Box>
        </Box>
      </Box>

      {tickable.length > 0 && (
        <Box role="group" aria-labelledby="eod-projects-label" sx={{ mt: 3 }}>
          <Typography id="eod-projects-label" sx={labelSx}>Projects you worked on</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', ml: -1, columnGap: 0.5 }}>
            {tickable.map((p) => {
              const on = tickedProjects.includes(p.id);
              return (
                <TextButton
                  key={p.id}
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => setTickedProjects((prev) => (on ? prev.filter((id) => id !== p.id) : [...prev, p.id]))}
                  sx={{
                    color: on ? t.colors.textPrimary : t.colors.textTertiary,
                    fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal,
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden
                    sx={{
                      mr: 1,
                      width: 10,
                      height: 10,
                      borderRadius: '3px',
                      border: `1.25px solid currentColor`,
                      bgcolor: on ? 'currentColor' : 'transparent',
                      transition: `background-color ${t.motion.fast} ease`,
                    }}
                  />
                  {p.name}
                </TextButton>
              );
            })}
          </Box>
        </Box>
      )}

      <Box sx={{ mt: 3.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <Box role="radiogroup" aria-label="How it’s going" sx={{ display: 'flex', ml: -1 }}>
          {MOODS.map((m) => {
            const on = mood === m.id;
            return (
              <TextButton
                key={m.id}
                role="radio"
                aria-checked={on}
                onClick={() => setMood(m.id)}
                sx={{
                  color: on ? (m.id === 'on_track' ? t.colors.textPrimary : m.color) : t.colors.textTertiary,
                  fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal,
                }}
              >
                {m.label}
              </TextButton>
            );
          })}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {onCancel && <TextButton onClick={onCancel}>Cancel</TextButton>}
          <Button size="sm" type="submit" disabled={!doneSummary.trim() || submitting} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
            {submitting ? 'Saving' : editing ? 'Save update' : 'Send update'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

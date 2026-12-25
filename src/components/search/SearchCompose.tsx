'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Input, Typography } from '@mui/joy';
import { linearTokens as t, primaryButtonSx, quietFieldSx } from '../../theme/linearTheme';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getEodReportsBetween } from '../../lib/supabaseService';
import { localDate } from '../../lib/dates';
import type { SearchCompose as Compose } from '../../lib/search/compose';
import type { HomePage } from '../../lib/home/intent';
import TextButton from '../ui/TextButton';
import Section from '../ui/Section';
import { RowListSkeleton } from '../linear/ShimmerSkeleton';
import ReportComposer from '../reports/ReportComposer';
import { createTaskAndTell } from '../linear/createTask';
import { useMyTodos } from '../todos/useMyTodos';

/** What the full New task window starts with when the search form hands over to it. */
export type TaskFormPrefill = {
  type: 'feature' | 'bug';
  title: string;
  dueDate: string | null;
  assigneeId?: string | null;
  departmentId?: string | null;
  projectId?: string | null;
};

type Shared = {
  workspaceId?: string;
  uid?: string | null;
  timeZone: string;
  /** Projects, teams and people this person can see. */
  projects: any[];
  teams: any[];
  people: any[];
  /** The whole workspace, only to find who to alert. */
  members: any[];
  onOpenIssue: (issueId: string) => void;
  onOpenPage: (page: HomePage) => void;
  onOpenTaskForm: (prefill: TaskFormPrefill) => void;
};

/**
 * Something to write, right on the search page ("report", "new task", "add a to-do …"):
 * the form itself, so the person types and saves without leaving search. Each form saves
 * exactly as its own page does, and opens empty: nothing from the search words is filled in.
 * Keyed by the form's kind by the page, so typing more words keeps what was entered.
 */
export default function SearchCompose({ compose, ...shared }: Shared & { compose: Compose }) {
  if (compose.kind === 'report') return <ReportForm {...shared} />;
  if (compose.kind === 'todo') return <TodoForm {...shared} />;
  return <TaskForm {...shared} type={compose.type} />;
}

// --- Daily update --------------------------------------------------------------------------

function ReportForm({ workspaceId, uid, timeZone, projects, people, members, onOpenPage }: Shared) {
  const today = useMemo(() => localDate(timeZone), [timeZone]);
  // Today's own update: undefined while checking, null when not written yet.
  const [mine, setMine] = useState<any | null | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!workspaceId || !uid) return;
    let live = true;
    getEodReportsBetween(workspaceId, today, today)
      .then((rows: any[]) => live && setMine((rows || []).find((r) => r.user_id === uid) || null))
      .catch(() => live && setMine(null));
    return () => {
      live = false;
    };
  }, [workspaceId, uid, today]);
  const myProjects = useMemo(
    () => projects.filter((p) => (Array.isArray(p.memberIds) && p.memberIds.includes(uid)) || (Boolean(uid) && p.lead_id === uid)),
    [projects, uid]
  );

  if (mine === undefined) return <RowListSkeleton rows={2} avatar={false} />;
  if (sent) return <Done words="Your update is sent." open="Open My report" onOpen={() => onOpenPage('eod')} />;
  if (mine && !editing) {
    return (
      <Line>
        <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>You sent today’s update.</Typography>
        <TextButton onClick={() => setEditing(true)}>Edit it</TextButton>
      </Line>
    );
  }
  return (
    <ReportComposer
      editing={editing ? mine : null}
      autofocus={editing}
      onCancel={editing ? () => setEditing(false) : undefined}
      onSent={(isNew, saved) => {
        if (saved) setMine(saved);
        setEditing(false);
        if (isNew) setSent(true);
      }}
      todayReport={mine}
      members={people}
      allMembers={members}
      projects={projects}
      myProjects={myProjects}
      announce={false}
      sx={{ mt: 0 }}
    />
  );
}

// --- Task or error -------------------------------------------------------------------------

/**
 * Where a task from the search page goes, by the New task rules: you own it; your team
 * when you're in only one; and that team's project when it has just one still running
 * (as openTaskForm fills it in). Null when that can't be decided: the full form asks.
 */
export function placeForSearchTask({ uid, people, teams, projects }: { uid?: string | null; people: any[]; teams: any[]; projects: any[] }) {
  if (!uid) return null;
  const me = people.find((m) => m.uid === uid);
  const myTeams: string[] = (me?.departmentIds || (me?.departmentId ? [me.departmentId] : [])).filter((id: string) => teams.some((d) => d.id === id));
  if (myTeams.length !== 1) return null;
  const team = teams.find((d) => d.id === myTeams[0]);
  const teamProjects = projects.filter((p) => p.department_id === team.id);
  if (!teamProjects.length) return { team, project: null as any };
  const running = teamProjects.filter((p) => p.status !== 'completed');
  if (running.length !== 1) return null;
  const project = running[0];
  // Not on it: the New task window asks first whether to add them, so it decides.
  const onIt = (Array.isArray(project.memberIds) && project.memberIds.includes(uid)) || project.lead_id === uid;
  return onIt ? { team, project } : null;
}

function TaskForm({
  type,
  workspaceId,
  uid,
  timeZone,
  projects,
  teams,
  people,
  onOpenIssue,
  onOpenTaskForm,
}: Shared & { type: 'feature' | 'bug' }) {
  const { currentUser } = useAuth();
  const toast = useToast();
  const isError = type === 'bug';
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<any | null>(null);
  const place = placeForSearchTask({ uid, people, teams, projects });
  // What the person entered here, carried to the full form.
  const prefill = (): TaskFormPrefill => ({ type, title: title.trim(), dueDate: due || null });

  const create = async () => {
    if (!title.trim() || saving || !workspaceId) return;
    if (!place) return onOpenTaskForm(prefill());
    if (!due) return setTried(true);
    setSaving(true);
    try {
      const task = await createTaskAndTell({
        workspaceId,
        currentUser,
        title,
        issueType: type,
        priority: isError ? 'high' : 'medium',
        severity: isError ? 'high' : null,
        assigneeId: uid || null,
        departmentId: place.team.id,
        projectId: place.project?.id || null,
        dueDate: due,
      });
      setCreated(task);
    } catch (err) {
      toast.error(err, "Couldn't create it. Your text is still here.");
    } finally {
      setSaving(false);
    }
  };
  const another = () => {
    setCreated(null);
    setTitle('');
    setDue('');
    setTried(false);
  };

  if (created) {
    return (
      <Done
        words={`${created.issue_key || (isError ? 'Error' : 'Task')} created.`}
        open="Open it"
        onOpen={() => created.id && onOpenIssue(created.id)}
        another={isError ? 'Report another' : 'Add another'}
        onAnother={another}
      />
    );
  }
  const where = place ? ['For you', place.team?.name, place.project?.name].filter(Boolean).join(' · ') : 'Its team and project are picked in More options.';
  return (
    <Section label={isError ? 'Report an error' : 'New task'} sx={{ mt: 0 }}>
      <Box component="form" onSubmit={(e: React.FormEvent) => (e.preventDefault(), create())}>
        <TextField label={isError ? 'What went wrong' : 'What needs doing'} value={title} onChange={setTitle} />
        <DayChoice label="Due" value={due} onChange={setDue} missing={tried && !due} timeZone={timeZone} />
        <Note>{where}</Note>
        <Actions>
          <TextButton type="button" onClick={() => onOpenTaskForm(prefill())}>More options</TextButton>
          <Button size="sm" type="submit" disabled={!title.trim() || saving} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
            {saving ? 'Creating' : 'Create'}
          </Button>
        </Actions>
      </Box>
    </Section>
  );
}

// --- To-do ---------------------------------------------------------------------------------

function TodoForm({ workspaceId, uid, timeZone, onOpenPage }: Shared) {
  const toast = useToast();
  const { add } = useMyTodos(workspaceId, uid);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState<string | null>(null);

  const submit = async () => {
    const text = title.trim();
    if (!text || saving) return;
    // Every to-do has a date (as on the To-do page): a plan with no day is easy to forget.
    if (!due) return setTried(true);
    setSaving(true);
    try {
      await add(text, { dueDate: due });
      setAdded(due);
    } catch (e) {
      toast.error(e, 'Couldn’t add it. Your text is still here.');
    } finally {
      setSaving(false);
    }
  };
  const another = () => {
    setAdded(null);
    setTitle('');
    setDue('');
    setTried(false);
  };

  if (added) {
    return (
      <Done
        words={`Added to your to-dos for ${dayWord(added, timeZone)}.`}
        open="Open To-do"
        onOpen={() => onOpenPage('todos')}
        another="Add another"
        onAnother={another}
      />
    );
  }
  return (
    <Section label="New to-do" sx={{ mt: 0 }}>
      <Box component="form" onSubmit={(e: React.FormEvent) => (e.preventDefault(), submit())}>
        <TextField label="Something to do" value={title} onChange={setTitle} />
        <DayChoice label="When" value={due} onChange={setDue} missing={tried && !due} timeZone={timeZone} />
        <Note>Only you can see your to-dos.</Note>
        <Actions>
          <Button size="sm" type="submit" disabled={!title.trim() || saving} sx={{ ...primaryButtonSx, minHeight: 34, px: 2 }}>
            {saving ? 'Adding' : 'Add'}
          </Button>
        </Actions>
      </Box>
    </Section>
  );
}

// --- Shared --------------------------------------------------------------------------------

function shortDate(day: string) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString([], { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function dayWord(day: string, timeZone: string) {
  if (day === localDate(timeZone)) return 'today';
  if (day === localDate(timeZone, 1)) return 'tomorrow';
  return shortDate(day);
}

/** A day in one click: Today, Tomorrow, or another from the calendar. Not picked when asked for: said in red. */
function DayChoice({
  label,
  value,
  onChange,
  missing,
  timeZone,
}: {
  label: string;
  value: string;
  onChange: (day: string) => void;
  missing: boolean;
  timeZone: string;
}) {
  const today = localDate(timeZone);
  const tomorrow = localDate(timeZone, 1);
  const other = Boolean(value) && value !== today && value !== tomorrow;
  const picker = useRef<HTMLInputElement | null>(null);
  const choice = (words: string, on: boolean, run: () => void) => (
    <TextButton
      type="button"
      aria-pressed={on}
      onClick={run}
      sx={{ color: on ? t.colors.textPrimary : t.colors.textTertiary, fontWeight: on ? t.typography.weights.medium : t.typography.weights.normal }}
    >
      {words}
    </TextButton>
  );
  return (
    <Box role="group" aria-label={label} sx={{ mt: 2, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1.5 }}>
      <Typography sx={{ fontSize: t.typography.fontSize.small, color: missing ? t.colors.risk : t.colors.textTertiary }}>
        {missing ? `${label}: pick a day` : label}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', ml: -1 }}>
        {choice('Today', value === today, () => onChange(today))}
        {choice('Tomorrow', value === tomorrow, () => onChange(tomorrow))}
        {choice(other ? shortDate(value) : 'Another day', other, () => {
          const el = picker.current;
          if (!el) return;
          try {
            el.showPicker();
          } catch {
            el.focus();
          }
        })}
        <input
          ref={picker}
          type="date"
          aria-label={`${label}: another day`}
          min={today}
          value={other ? value : ''}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          tabIndex={-1}
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none', colorScheme: 'dark' }}
        />
      </Box>
    </Box>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Input
      variant="plain"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={label}
      slotProps={{ input: { 'aria-label': label } }}
      sx={{
        ...quietFieldSx,
        ml: 0,
        px: 1.5,
        minHeight: 40,
        bgcolor: t.colors.subtle,
        fontSize: t.typography.fontSize.regular,
        color: t.colors.textPrimary,
        '--Input-focusedThickness': '0px',
        '& input::placeholder': { color: t.colors.textTertiary, opacity: 1 },
      }}
    />
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return <Typography sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}>{children}</Typography>;
}

function Actions({ children }: { children: React.ReactNode }) {
  return <Box sx={{ mt: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1.5 }}>{children}</Box>;
}

function Line({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1 }}>{children}</Box>;
}

/** Saved: what happened, where to see it, and (for tasks and to-dos) another. */
function Done({ words, open, onOpen, another, onAnother }: { words: string; open: string; onOpen: () => void; another?: string; onAnother?: () => void }) {
  return (
    <Line>
      <Box aria-hidden sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: t.colors.done, alignSelf: 'center' }} />
      <Typography role="status" sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textSecondary }}>
        {words}
      </Typography>
      <TextButton onClick={onOpen}>{open}</TextButton>
      {another && onAnother && <TextButton onClick={onAnother}>{another}</TextButton>}
    </Line>
  );
}

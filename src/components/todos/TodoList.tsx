'use client';

import React, { useMemo, useState } from 'react';
import { Box, Input, Option, Select, Typography } from '@mui/joy';
import { linearTokens as t, quietFieldSx } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import InlineEdit from '../ui/InlineEdit';
import EmptyState from '../ui/EmptyState';
import { RowListSkeleton } from '../linear/ShimmerSkeleton';
import { useToast } from '../../contexts/ToastContext';
import { dateInTimeZone } from '../../lib/dates';
import type { PersonalTodo } from '../../lib/supabaseService';
import { useMyTodos } from './useMyTodos';

const CLOSED = new Set(['done', 'canceled']);
/** Finished to-dos always in view, newest first; older ones wait behind a button. */
const DONE_SHOWN = 3;

/**
 * A person's own to-dos. On the To-do page: all of them, and a new one can
 * belong to one of your tasks. Inside a task (`issueId`): only that task's.
 * Only the owner ever sees these.
 */
export default function TodoList({
  workspaceId,
  uid,
  timeZone,
  issues,
  issueId,
  onOpenIssue,
  autoFocus,
  draft,
}: {
  workspaceId?: string | null;
  uid?: string | null;
  timeZone: string;
  /** Tasks the person can see; their own open ones can take a to-do. */
  issues: any[];
  /** Inside a task: only its to-dos, and new ones belong to it. */
  issueId?: string;
  onOpenIssue?: (issue: any) => void;
  autoFocus?: boolean;
  /** Words to start the add box with (from the Home search). */
  draft?: string;
}) {
  const toast = useToast();
  const { todos, status, retry, add, toggle, change, remove } = useMyTodos(workspaceId, uid);
  const [title, setTitle] = useState(draft || '');
  const [due, setDue] = useState('');
  const [forTask, setForTask] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  // Every to-do has a date: a plan with no day is easy to forget.
  const [tried, setTried] = useState(false);
  const today = dateInTimeZone(new Date(), timeZone);

  const mine = useMemo(() => (issueId ? todos.filter((x) => x.issue_id === issueId) : todos), [todos, issueId]);
  // Open first by due date (no date last), then the order they were added.
  const open = useMemo(
    () =>
      mine
        .filter((x) => !x.done_at)
        .sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999') || a.created_at.localeCompare(b.created_at)),
    [mine]
  );
  const done = useMemo(() => mine.filter((x) => x.done_at).sort((a, b) => (b.done_at || '').localeCompare(a.done_at || '')), [mine]);
  const myOpenTasks = useMemo(
    () => issues.filter((i) => i.assignee_id === uid && !CLOSED.has(i.status)).sort((a, b) => String(a.issue_key).localeCompare(String(b.issue_key))),
    [issues, uid]
  );
  const taskOf = (id: string | null) => (id ? issues.find((i) => i.id === id) : undefined);

  const submit = async () => {
    const text = title.trim();
    if (!text || adding) return;
    if (!due) {
      setTried(true);
      return;
    }
    setAdding(true);
    try {
      await add(text, { dueDate: due || null, issueId: issueId || forTask || null });
      setTitle('');
      setDue('');
      setForTask('');
      setTried(false);
    } catch (e) {
      toast.error(e, 'Couldn’t add it. Your text is still here.');
    } finally {
      setAdding(false);
    }
  };
  const run = (p: Promise<void>, fail: string) => p.catch((e) => toast.error(e, fail));

  const row = (todo: PersonalTodo) => {
    const isDone = Boolean(todo.done_at);
    const late = !isDone && todo.due_date && todo.due_date < today;
    const task = issueId ? undefined : taskOf(todo.issue_id);
    return (
      <Box
        key={todo.id}
        component="li"
        sx={{
          listStyle: 'none',
          display: 'grid',
          gridTemplateColumns: '28px minmax(0, 1fr) auto auto',
          alignItems: 'start',
          columnGap: 1,
          py: 0.75,
          '& .todo-remove': { opacity: 0 },
          '&:hover .todo-remove, &:focus-within .todo-remove': { opacity: 1 },
          '@media (hover: none)': { '& .todo-remove': { opacity: 1 } },
        }}
      >
        <Box
          component="button"
          type="button"
          role="checkbox"
          aria-checked={isDone}
          aria-label={isDone ? `Mark “${todo.title}” not done` : `Mark “${todo.title}” done`}
          onClick={() => run(toggle(todo), 'Couldn’t save that.')}
          sx={{
            mt: '5px',
            width: 16,
            height: 16,
            p: 0,
            borderRadius: '50%',
            border: `1.5px solid ${isDone ? t.colors.done : t.colors.textTertiary}`,
            bgcolor: isDone ? t.colors.done : 'transparent',
            cursor: 'pointer',
            transition: 'background-color 120ms ease, border-color 120ms ease',
            '&:active': { transform: 'scale(0.92)' },
            '&:focus-visible': { outline: `2px solid ${t.colors.textSecondary}`, outlineOffset: 2 },
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          {editing === todo.id ? (
            <InlineEdit
              initial={todo.title}
              label="Edit to-do"
              onCancel={() => setEditing(null)}
              onSave={async (text) => {
                await change(todo, { title: text });
                setEditing(null);
              }}
            />
          ) : (
            <Box
              component="button"
              type="button"
              onClick={() => setEditing(todo.id)}
              aria-label={`Edit “${todo.title}”`}
              sx={{
                display: 'block',
                width: '100%',
                p: 0,
                border: 0,
                background: 'none',
                textAlign: 'left',
                cursor: 'text',
                font: 'inherit',
                fontSize: t.typography.fontSize.regular,
                lineHeight: 1.6,
                color: isDone ? t.colors.textTertiary : t.colors.textPrimary,
                textDecoration: isDone ? 'line-through' : 'none',
                overflowWrap: 'anywhere',
              }}
            >
              {todo.title}
            </Box>
          )}
          {task && (
            <TextButton
              onClick={() => onOpenIssue?.(task)}
              sx={{ minHeight: 'auto', px: 0, mt: 0.25, fontSize: t.typography.fontSize.small, color: t.colors.textTertiary }}
            >
              {task.issue_key} {task.title}
            </TextButton>
          )}
        </Box>
        <Input
          type="date"
          variant="plain"
          size="sm"
          aria-label={`Due date of “${todo.title}”`}
          value={todo.due_date || ''}
          onChange={(e) => e.target.value && run(change(todo, { due_date: e.target.value }), 'Couldn’t save the date.')}
          sx={{
            ...quietFieldSx,
            width: 132,
            colorScheme: 'dark',
            fontSize: t.typography.fontSize.small,
            color: late ? t.colors.risk : todo.due_date ? t.colors.textSecondary : t.colors.textTertiary,
          }}
        />
        <TextButton className="todo-remove" aria-label={`Delete “${todo.title}”`} onClick={() => run(remove(todo), 'Couldn’t delete it.')} sx={{ color: t.colors.textTertiary }}>
          Delete
        </TextButton>
      </Box>
    );
  };

  return (
    <Box>
      {/* Add */}
      <Box
        component="form"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          void submit();
        }}
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 0.5, borderBottom: `1px solid ${t.colors.borderSubtle}`, pb: 1 }}
      >
        <Input
          autoFocus={autoFocus}
          variant="plain"
          aria-label="New to-do"
          placeholder={issueId ? 'Add a step for this task' : 'Add a to-do'}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={adding}
          sx={{
            flex: '1 1 240px',
            px: 0,
            bgcolor: 'transparent',
            fontSize: t.typography.fontSize.regular,
            '--Input-focusedThickness': '0px',
            '&:hover, &.Mui-focused': { bgcolor: 'transparent' },
            '& input::placeholder': { color: t.colors.textTertiary, opacity: 1 },
          }}
        />
        <Input
          type="date"
          variant="plain"
          size="sm"
          aria-label="Due date"
          aria-invalid={tried && !due}
          // Not the browser's own "required": its pop-up would stop the app's red field and message.
          slotProps={{ input: { 'aria-required': true } }}
          value={due}
          onChange={(e) => setDue(e.target.value)}
          sx={{
            ...quietFieldSx,
            width: 132,
            colorScheme: 'dark',
            fontSize: t.typography.fontSize.small,
            color: due ? t.colors.textSecondary : tried ? t.colors.risk : t.colors.textTertiary,
            ...(tried && !due ? { boxShadow: `inset 0 -1px 0 ${t.colors.risk}` } : {}),
          }}
        />
        {!issueId && myOpenTasks.length > 0 && (
          <Select
            variant="plain"
            size="sm"
            aria-label="For one of your tasks (optional)"
            placeholder="No task"
            value={forTask || null}
            onChange={(_, v) => setForTask((v as string) || '')}
            sx={{ ...quietFieldSx, minWidth: 140, maxWidth: 260, fontSize: t.typography.fontSize.small }}
          >
            <Option value="">No task</Option>
            {myOpenTasks.map((i) => (
              <Option key={i.id} value={i.id}>
                {i.issue_key} {i.title}
              </Option>
            ))}
          </Select>
        )}
        <TextButton type="submit" disabled={!title.trim() || adding}>
          {adding ? 'Adding' : 'Add'}
        </TextButton>
      </Box>

      {tried && !due && (
        <Typography role="alert" sx={{ mt: 1, fontSize: t.typography.fontSize.small, color: t.colors.risk }}>
          Choose a date.
        </Typography>
      )}

      {/* List */}
      {status === 'loading' && <Box sx={{ mt: 2 }}><RowListSkeleton rows={3} avatar={false} /></Box>}
      {status === 'failed' && (
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography sx={{ fontSize: t.typography.fontSize.regular, color: t.colors.textTertiary }}>Your to-dos didn’t load.</Typography>
          <TextButton onClick={() => void retry()}>Retry</TextButton>
        </Box>
      )}
      {status === 'ready' && open.length === 0 && done.length === 0 && (
        <Box sx={{ mt: 2 }}>
          <EmptyState>{issueId ? 'No steps yet.' : 'Nothing to do yet.'}</EmptyState>
        </Box>
      )}
      {open.length > 0 && (
        <Box component="ul" aria-label="To do" sx={{ m: 0, mt: 1.5, p: 0 }}>
          {open.map(row)}
        </Box>
      )}
      {done.length > 0 && (
        <Box sx={{ mt: 1.5 }}>
          <Box component="ul" aria-label="Done" sx={{ m: 0, p: 0 }}>
            {(showDone ? done : done.slice(0, DONE_SHOWN)).map(row)}
          </Box>
          {done.length > DONE_SHOWN && (
            <TextButton onClick={() => setShowDone((v) => !v)} sx={{ ml: -1, mt: 0.5 }}>
              {showDone ? 'Hide older done' : `Show ${done.length - DONE_SHOWN} more done`}
            </TextButton>
          )}
        </Box>
      )}
    </Box>
  );
}

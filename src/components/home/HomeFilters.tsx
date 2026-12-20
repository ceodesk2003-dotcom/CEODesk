'use client';

import React from 'react';
import { Box, Dropdown, ListItemDecorator, Menu, MenuButton, MenuItem } from '@mui/joy';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { linearTokens as t } from '../../theme/linearTheme';
import TextButton from '../ui/TextButton';
import {
  DUE_RANGES,
  OPEN_STATUSES,
  PAST_RANGES,
  type DateField,
  type DateRange,
  type Mood,
  type Named,
  type PeopleQuery,
  type ProjectQuery,
  type ReportQuery,
  type TaskQuery,
  type TaskType,
  type TeamQuery,
} from '../../lib/home/intent';

/**
 * The settings a Home widget was opened with, shown as small controls instead
 * of a sentence: [Blocked ×] [Engineering ×]. A control's word opens a menu to
 * change it; × takes it away. Nothing here is written by the AI.
 */

type Option = { value: string; label: string };
export type Chip = {
  key: string;
  label: string;
  /** Change it: pick one of these. */
  options?: Option[];
  current?: string;
  onPick?: (value: string) => void;
  /** Take it away (left out for settings a widget must keep, such as the days of a report list). */
  onRemove?: () => void;
};

export function FilterChips({ chips }: { chips: Chip[] }) {
  if (!chips.length) return null;
  return (
    <Box role="group" aria-label="Filters" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2, rowGap: 0.5, mb: 1.5 }}>
      {chips.map((c) => (
        <Box key={c.key} sx={{ display: 'inline-flex', alignItems: 'center', color: t.colors.textSecondary }}>
          {c.options?.length && c.onPick ? (
            <Dropdown>
              <MenuButton slots={{ root: TextButton }} aria-label={`Change ${c.label}`} sx={{ color: t.colors.textSecondary }}>
                {c.label}
              </MenuButton>
              <Menu placement="bottom-start" sx={{ minWidth: 200, maxHeight: 340, overflowY: 'auto', zIndex: 1400 }}>
                {c.options.map((o) => {
                  const on = o.value === c.current;
                  return (
                    <MenuItem
                      key={o.value}
                      role="menuitemradio"
                      aria-checked={on}
                      onClick={() => c.onPick?.(o.value)}
                      sx={{ minHeight: 34, color: on ? t.colors.textPrimary : t.colors.textSecondary }}
                    >
                      <ListItemDecorator sx={{ minInlineSize: 24, color: t.colors.textPrimary }}>{on && <CheckIcon sx={{ fontSize: 15 }} />}</ListItemDecorator>
                      {o.label}
                    </MenuItem>
                  );
                })}
              </Menu>
            </Dropdown>
          ) : (
            <Box component="span" sx={{ fontSize: t.typography.fontSize.regular }}>
              {c.label}
            </Box>
          )}
          {c.onRemove && (
            <Box
              component="button"
              type="button"
              onClick={c.onRemove}
              aria-label={`Remove ${c.label}`}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: { xs: 32, md: 24 },
                minHeight: { xs: 44, md: 32 },
                p: 0,
                border: 0,
                background: 'none',
                cursor: 'pointer',
                color: t.colors.textTertiary,
                borderRadius: '6px',
                transition: 'color 120ms ease',
                '@media (hover: hover) and (pointer: fine)': { '&:hover': { color: t.colors.textPrimary } },
                '&:focus-visible': { outline: `2px solid ${t.colors.textSecondary}`, outlineOffset: 1 },
              }}
            >
              <CloseIcon sx={{ fontSize: 14 }} />
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );
}

// --- Words for each setting (the app's own names) ------------------------------------------

export const STATUS_LABEL: Record<string, string> = {
  backlog: 'Backlog',
  todo: 'To do',
  in_progress: 'In progress',
  blocked: 'Blocked',
  in_review: 'In review',
  done: 'Done',
  canceled: 'Canceled',
};
const TYPE_LABEL: Record<TaskType, string> = { feature: 'Tasks', bug: 'Errors' };
const PRIORITY_LABEL: Record<string, string> = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };
export const MOOD_LABEL: Record<Mood, string> = { on_track: 'On track', at_risk: 'At risk', blocked: 'Blocked' };
const RANGE_LABEL: Record<DateRange, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  this_week: 'This week',
  last_week: 'Last week',
  last_7_days: 'Last 7 days',
  this_month: 'This month',
  last_month: 'Last month',
  last_30_days: 'Last 30 days',
  next_7_days: 'Next 7 days',
};
const FIELD_LABEL: Record<DateField, string> = { created: 'Created', finished: 'Finished', due: 'Due' };
const ROLE_LABEL: Record<string, string> = { admin: 'Admins', lead: 'Leads', member: 'Members' };

const OPEN = '__open';

export type Names = { teams: Named[]; projects: Named[]; people: Named[]; /** The searcher: "my tasks" needs no control saying their own name. */ me?: string | null };

const nameOf = (list: Named[], id: string) => list.find((x) => x.id === id)?.name || '';
const options = (list: Named[]): Option[] => list.map((x) => ({ value: x.id, label: x.name }));

/** One control for a list of ids (people, teams, projects): change picks one, × clears. */
function idsChip<Q>(q: Q, set: (q: Q) => void, field: keyof Q, list: Named[], prefix = '', me?: string | null): Chip | null {
  const ids = (q[field] as unknown as string[] | undefined) || [];
  if (!ids.length) return null;
  if (me && ids.length === 1 && ids[0] === me) return null;
  const names = ids.map((id) => nameOf(list, id)).filter(Boolean);
  if (!names.length) return null;
  return {
    key: String(field),
    label: `${prefix}${names.join(', ')}`,
    options: options(list),
    current: ids.length === 1 ? ids[0] : undefined,
    onPick: (v) => set({ ...q, [field]: [v] }),
    onRemove: () => set({ ...q, [field]: undefined }),
  };
}

function flagChip<Q>(q: Q, set: (q: Q) => void, field: keyof Q, label: string): Chip | null {
  if (!q[field]) return null;
  return { key: String(field), label, onRemove: () => set({ ...q, [field]: undefined }) };
}

function textChip<Q extends { text?: string }>(q: Q, set: (q: Q) => void): Chip | null {
  const text = (q.text || '').trim();
  if (!text) return null;
  return { key: 'text', label: `“${text}”`, onRemove: () => set({ ...q, text: undefined }) };
}

const clean = (list: (Chip | null)[]) => list.filter((c): c is Chip => Boolean(c));

export function taskChips(q: TaskQuery, set: (q: TaskQuery) => void, n: Names): Chip[] {
  const statuses = q.statuses || [];
  const isOpen = statuses.length === OPEN_STATUSES.length && OPEN_STATUSES.every((s) => statuses.includes(s));
  const status: Chip | null = statuses.length
    ? {
        key: 'status',
        label: isOpen ? 'Open' : statuses.map((s) => STATUS_LABEL[s] || s).join(', '),
        options: [{ value: OPEN, label: 'Open' }, ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))],
        current: isOpen ? OPEN : statuses.length === 1 ? statuses[0] : undefined,
        onPick: (v) => set({ ...q, statuses: v === OPEN ? [...OPEN_STATUSES] : [v] }),
        onRemove: () => set({ ...q, statuses: undefined }),
      }
    : null;
  const types = q.types || [];
  const type: Chip | null = types.length
    ? {
        key: 'type',
        label: types.map((x) => TYPE_LABEL[x]).join(', '),
        options: (Object.keys(TYPE_LABEL) as TaskType[]).map((value) => ({ value, label: TYPE_LABEL[value] })),
        current: types.length === 1 ? types[0] : undefined,
        onPick: (v) => set({ ...q, types: [v as TaskType] }),
        onRemove: () => set({ ...q, types: undefined }),
      }
    : null;
  const priorities = q.priorities || [];
  const priority: Chip | null = priorities.length
    ? {
        key: 'priority',
        label: priorities.map((p) => PRIORITY_LABEL[p] || p).join(', '),
        options: Object.entries(PRIORITY_LABEL).map(([value, label]) => ({ value, label })),
        current: priorities.length === 1 ? priorities[0] : undefined,
        onPick: (v) => set({ ...q, priorities: [v] }),
        onRemove: () => set({ ...q, priorities: undefined }),
      }
    : null;
  const date: Chip | null = q.date
    ? {
        key: 'date',
        label: `${FIELD_LABEL[q.date.field]} ${RANGE_LABEL[q.date.range].toLowerCase()}`,
        options: (q.date.field === 'due' ? DUE_RANGES : PAST_RANGES).map((r) => ({ value: r, label: RANGE_LABEL[r] })),
        current: q.date.range,
        onPick: (v) => set({ ...q, date: { field: q.date!.field, range: v as DateRange } }),
        onRemove: () => set({ ...q, date: undefined }),
      }
    : null;
  return clean([
    status,
    type,
    idsChip(q, set, 'assigneeIds', n.people, '', n.me),
    flagChip(q, set, 'unassigned', 'Unassigned'),
    idsChip(q, set, 'creatorIds', n.people, 'Created by ', n.me),
    idsChip(q, set, 'teamIds', n.teams),
    idsChip(q, set, 'projectIds', n.projects),
    priority,
    flagChip(q, set, 'overdue', 'Overdue'),
    date,
    textChip(q, set),
  ]);
}

export function reportChips(q: ReportQuery, set: (q: ReportQuery) => void, n: Names): Chip[] {
  const moods = q.moods || [];
  const mood: Chip | null = moods.length
    ? {
        key: 'mood',
        label: moods.map((m) => MOOD_LABEL[m]).join(', '),
        options: (Object.keys(MOOD_LABEL) as Mood[]).map((value) => ({ value, label: MOOD_LABEL[value] })),
        current: moods.length === 1 ? moods[0] : undefined,
        onPick: (v) => set({ ...q, moods: [v as Mood] }),
        onRemove: () => set({ ...q, moods: undefined }),
      }
    : null;
  return clean([
    // The days are always shown and can be changed, never removed.
    {
      key: 'range',
      label: RANGE_LABEL[q.range],
      options: PAST_RANGES.map((r) => ({ value: r, label: RANGE_LABEL[r] })),
      current: q.range,
      onPick: (v) => set({ ...q, range: v as DateRange }),
    },
    idsChip(q, set, 'personIds', n.people, '', n.me),
    idsChip(q, set, 'teamIds', n.teams),
    idsChip(q, set, 'projectIds', n.projects),
    mood,
    flagChip(q, set, 'withBlockers', 'With blockers'),
    textChip(q, set),
  ]);
}

export function peopleChips(q: PeopleQuery, set: (q: PeopleQuery) => void, n: Names): Chip[] {
  const roles = q.roles || [];
  const role: Chip | null = roles.length
    ? {
        key: 'roles',
        label: roles.map((r) => ROLE_LABEL[r] || r).join(', '),
        options: Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label })),
        current: roles.length === 1 ? roles[0] : undefined,
        onPick: (v) => set({ ...q, roles: [v] }),
        onRemove: () => set({ ...q, roles: undefined }),
      }
    : null;
  return clean([idsChip(q, set, 'personIds', n.people, '', n.me), idsChip(q, set, 'teamIds', n.teams), idsChip(q, set, 'projectIds', n.projects), role, textChip(q, set)]);
}

export function projectChips(q: ProjectQuery, set: (q: ProjectQuery) => void, n: Names): Chip[] {
  const status: Chip | null = q.status
    ? {
        key: 'status',
        label: q.status === 'finished' ? 'Finished' : 'Active',
        options: [
          { value: 'active', label: 'Active' },
          { value: 'finished', label: 'Finished' },
        ],
        current: q.status,
        onPick: (v) => set({ ...q, status: v as 'active' | 'finished' }),
        onRemove: () => set({ ...q, status: undefined }),
      }
    : null;
  return clean([
    idsChip(q, set, 'teamIds', n.teams),
    idsChip(q, set, 'leadIds', n.people, 'Led by ', n.me),
    idsChip(q, set, 'memberIds', n.people, '', n.me),
    status,
    textChip(q, set),
  ]);
}

export function teamChips(q: TeamQuery, set: (q: TeamQuery) => void, n: Names): Chip[] {
  return clean([idsChip(q, set, 'memberIds', n.people, '', n.me), idsChip(q, set, 'leadIds', n.people, 'Led by ', n.me), textChip(q, set)]);
}

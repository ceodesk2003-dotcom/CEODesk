import type { HomeWidget } from '../home/intent';

/**
 * Something to write, right on the search page: typing "report" shows your
 * daily update, "new task" the task form, "to-do" the to-do line, ready to
 * fill in and save without leaving search (as the mobile app's
 * lib/search/compose.dart). Every form opens empty: nothing from the search
 * words is filled in (decided 2026-12-25). Lists ("tasks", "reports",
 * "my to-dos") never show a form.
 */
export type SearchCompose =
  | { kind: 'report' }
  | { kind: 'task'; type: 'feature' | 'bug' }
  | { kind: 'todo' };

const REPORT_NOUN = /^(my |today'?s |daily |eod |the )*(report|update|eod|standup|stand-up|daily report|end of day report)$/;
const TASK_NOUN = /^(a |new |new a )?(task|issue)$/;
const BUG_NOUN = /^(a |new )?(bug|error)$/;
const TODO_NOUN = /^(a |new |my )?(to-?do|todo)$/;

export function composeFor(
  words: string,
  widgets: HomeWidget[],
  can: { writeReport: boolean; createTask: boolean }
): SearchCompose | null {
  const lower = words.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
  if (!lower) return null;
  const action = widgets.find((w): w is Extract<HomeWidget, { kind: 'action' }> => w.kind === 'action');

  if (can.writeReport && (action?.action === 'write_report' || REPORT_NOUN.test(lower))) return { kind: 'report' };
  if (action?.action === 'create_todo' || TODO_NOUN.test(lower)) return { kind: 'todo' };
  if (can.createTask) {
    if (action?.action === 'create_task') return { kind: 'task', type: action.task?.type === 'bug' ? 'bug' : 'feature' };
    if (TASK_NOUN.test(lower)) return { kind: 'task', type: 'feature' };
    if (BUG_NOUN.test(lower)) return { kind: 'task', type: 'bug' };
  }
  return null;
}

/** The search button a form takes the place of, so there is never both. */
export function commandOfCompose(c: SearchCompose): string {
  if (c.kind === 'report') return 'write_report';
  if (c.kind === 'todo') return 'create_todo';
  return c.type === 'bug' ? 'create_error' : 'create_issue';
}

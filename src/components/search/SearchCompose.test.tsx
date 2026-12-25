// Forms in search: the words pick the form (the real rules), and each form saves as its own page does.
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { classifyHome, type HomeIntentContext } from '../../lib/home/intent';
import { localDate } from '../../lib/dates';
import { composeFor } from '../../lib/search/compose';
import SearchCompose from './SearchCompose';

const svc = vi.hoisted(() => ({
  getEodReportsBetween: vi.fn(),
  submitEodReport: vi.fn(),
  setEodReportProjects: vi.fn(),
  getIssueComments: vi.fn(),
  createIssue: vi.fn(),
  createNotification: vi.fn(),
  getMyTodos: vi.fn(),
  addMyTodo: vi.fn(),
  updateMyTodo: vi.fn(),
  deleteMyTodo: vi.fn(),
  addIssueComment: vi.fn(),
}));
vi.mock('../../lib/supabaseService', () => svc);

const TZ = 'Asia/Kolkata';
const ME = { uid: 'u1', id: 'u1', name: 'Rohan Das', departmentIds: ['t1'] };
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ currentWorkspace: { id: 'w1' }, currentUser: ME, timeZone: TZ }),
}));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock('../../contexts/ToastContext', () => ({ useToast: () => toast }));

const TEAMS = [
  { id: 't1', name: 'Vision AI' },
  { id: 't2', name: 'Platform' },
];
const PROJECTS = [{ id: 'p1', name: 'Plates', department_id: 't1', status: 'active', memberIds: ['u1'] }];

function ctxFor(teams = [TEAMS[0]]): HomeIntentContext {
  return {
    uid: 'u1',
    role: 'member',
    teams,
    projects: PROJECTS.map((p) => ({ id: p.id, name: p.name })),
    people: [{ id: 'u1', name: ME.name }],
    timeZone: TZ,
    canUseGodsEye: false,
    canInvite: false,
    canCreateTask: true,
    canCreateTeam: false,
    canCreateProject: false,
  } as HomeIntentContext;
}

/** What the search page does with the words: the real rules, then the form (or none). */
function Search({ words, me = ME, teams = [TEAMS[0]], onOpenTaskForm = vi.fn(), onOpenIssue = vi.fn(), onOpenPage = vi.fn() }: any) {
  const compose = composeFor(words, classifyHome(words, ctxFor(teams)).widgets, { writeReport: true, createTask: true });
  if (!compose) return <p>No form</p>;
  return (
    <SearchCompose
      key={compose.kind}
      compose={compose}
      workspaceId="w1"
      uid="u1"
      timeZone={TZ}
      projects={PROJECTS}
      teams={teams}
      people={[me]}
      members={[me]}
      onOpenIssue={onOpenIssue}
      onOpenPage={onOpenPage}
      onOpenTaskForm={onOpenTaskForm}
    />
  );
}

beforeEach(() => {
  Object.values(svc).forEach((f) => f.mockReset());
  Object.values(toast).forEach((f) => f.mockReset());
  svc.getEodReportsBetween.mockResolvedValue([]);
  svc.getIssueComments.mockResolvedValue([]);
  svc.setEodReportProjects.mockResolvedValue([]);
  svc.createNotification.mockResolvedValue(null);
  svc.getMyTodos.mockResolvedValue([]);
});
afterEach(cleanup);

describe('forms in search', () => {
  test('"report" shows the daily update and sends it', async () => {
    svc.submitEodReport.mockImplementation(async (r: any) => ({ id: 'r1', user_id: r.userId, report_date: r.reportDate, done_summary: r.doneSummary }));
    const onOpenPage = vi.fn();
    render(<Search words="report" onOpenPage={onOpenPage} />);
    const done = await screen.findByPlaceholderText('One thing per line');
    fireEvent.change(done, { target: { value: 'Shipped the plates model' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send update' }));
    expect(await screen.findByText('Your update is sent.')).toBeTruthy();
    expect(svc.submitEodReport).toHaveBeenCalledWith(expect.objectContaining({ workspaceId: 'w1', userId: 'u1', reportDate: localDate(TZ), doneSummary: 'Shipped the plates model' }));
    fireEvent.click(screen.getByRole('button', { name: 'Open My report' }));
    expect(onOpenPage).toHaveBeenCalledWith('eod');
  });

  test('"report" when today’s update is already sent offers to edit it', async () => {
    svc.getEodReportsBetween.mockResolvedValue([{ id: 'r1', user_id: 'u1', report_date: localDate(TZ), done_summary: 'Done', mood: 'on_track' }]);
    render(<Search words="report" />);
    expect(await screen.findByText('You sent today’s update.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Edit it' }));
    expect(await screen.findByRole('button', { name: 'Save update' })).toBeTruthy();
  });

  test('a task for someone on one team with one running project: a day first, then created for them', async () => {
    svc.createIssue.mockImplementation(async (i: any) => ({ id: 'i9', issue_key: 'VIS-12', title: i.title }));
    const onOpenIssue = vi.fn();
    render(<Search words="create a task to fix the login page" onOpenIssue={onOpenIssue} />);
    expect(screen.getByText('New task')).toBeTruthy();
    expect((screen.getByLabelText('What needs doing') as HTMLInputElement).value).toBe('');
    fireEvent.change(screen.getByLabelText('What needs doing'), { target: { value: 'Fix the login page' } });
    expect(screen.getByText('For you · Vision AI · Plates')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(screen.getByText('Due: pick a day')).toBeTruthy();
    expect(svc.createIssue).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Tomorrow' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByText('VIS-12 created.')).toBeTruthy();
    expect(svc.createIssue).toHaveBeenCalledWith(
      expect.objectContaining({ workspaceId: 'w1', title: 'Fix the login page', issueType: 'feature', status: 'todo', priority: 'medium', assigneeId: 'u1', departmentId: 't1', projectId: 'p1', dueDate: localDate(TZ, 1) }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open it' }));
    expect(onOpenIssue).toHaveBeenCalledWith('i9');
  });

  test('a task for someone on several teams: Create opens the full form, filled in', () => {
    const onOpenTaskForm = vi.fn();
    const both = { ...ME, departmentIds: ['t1', 't2'] };
    render(<Search words="create a task to fix the login page" me={both} teams={TEAMS} onOpenTaskForm={onOpenTaskForm} />);
    expect(screen.getByText('Its team and project are picked in More options.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('What needs doing'), { target: { value: 'Fix the login page' } });
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(onOpenTaskForm).toHaveBeenCalledWith({ type: 'feature', title: 'Fix the login page', dueDate: localDate(TZ) });
    expect(svc.createIssue).not.toHaveBeenCalled();
  });

  test('"report a bug camera freezes" shows the error form, created high', async () => {
    svc.createIssue.mockImplementation(async (i: any) => ({ id: 'i10', issue_key: 'VIS-13', title: i.title }));
    render(<Search words="report a bug camera freezes" />);
    expect(screen.getByText('Report an error')).toBeTruthy();
    expect((screen.getByLabelText('What went wrong') as HTMLInputElement).value).toBe('');
    fireEvent.change(screen.getByLabelText('What went wrong'), { target: { value: 'Camera freezes' } });
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByText('VIS-13 created.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Report another' })).toBeTruthy();
    expect(svc.createIssue).toHaveBeenCalledWith(expect.objectContaining({ title: 'Camera freezes', issueType: 'bug', priority: 'high', severity: 'high', assigneeId: 'u1' }));
  });

  test('"add a to-do call Asha" needs a day, then adds it', async () => {
    svc.addMyTodo.mockImplementation(async (i: any) => ({ id: 'td1', workspace_id: i.workspaceId, user_id: i.userId, title: i.title, due_date: i.dueDate, done_at: null, issue_id: null, created_at: '' }));
    const onOpenPage = vi.fn();
    render(<Search words="add a to-do call Asha" onOpenPage={onOpenPage} />);
    expect(screen.getByText('New to-do')).toBeTruthy();
    expect(screen.getByText('Only you can see your to-dos.')).toBeTruthy();
    expect((screen.getByLabelText('Something to do') as HTMLInputElement).value).toBe('');
    fireEvent.change(screen.getByLabelText('Something to do'), { target: { value: 'Call Asha' } });

    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('When: pick a day')).toBeTruthy();
    expect(svc.addMyTodo).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Tomorrow' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(await screen.findByText('Added to your to-dos for tomorrow.')).toBeTruthy();
    expect(svc.addMyTodo).toHaveBeenCalledWith(expect.objectContaining({ workspaceId: 'w1', userId: 'u1', title: 'Call Asha', dueDate: localDate(TZ, 1) }));
    fireEvent.click(screen.getByRole('button', { name: 'Open To-do' }));
    expect(onOpenPage).toHaveBeenCalledWith('todos');
  });

  test('typing more search words never fills the form', () => {
    const { rerender } = render(<Search words="add a to-do call" />);
    rerender(<Search words="add a to-do call Asha" />);
    expect((screen.getByLabelText('Something to do') as HTMLInputElement).value).toBe('');
  });

  test('the daily update opens empty', async () => {
    render(<Search words="report" />);
    const done = (await screen.findByPlaceholderText('One thing per line')) as HTMLTextAreaElement;
    expect(done.value).toBe('');
    expect(screen.queryByText(/Started from your tasks/)).toBeNull();
  });

  test('"tasks" (a list) shows no form', () => {
    for (const words of ['tasks', 'blocked tasks', 'reports', 'my to-dos']) {
      render(<Search words={words} />);
      expect(screen.getByText('No form')).toBeTruthy();
      cleanup();
    }
  });
});

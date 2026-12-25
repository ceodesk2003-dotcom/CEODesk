// Forms in search: which words show which form (mobile lib/search/compose.dart).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyHome, type HomeIntentContext } from '../home/intent.ts';
import { composeFor } from './compose.ts';

const ctx: HomeIntentContext = {
  uid: 'u1',
  role: 'member',
  teams: [{ id: 't1', name: 'Vision AI' }],
  projects: [],
  people: [{ id: 'u1', name: 'Rohan Das' }],
  timeZone: 'Asia/Kolkata',
  canUseGodsEye: false,
  canInvite: false,
  canCreateTask: true,
  canCreateTeam: false,
  canCreateProject: false,
} as HomeIntentContext;
const ALL = { writeReport: true, createTask: true };
const formFor = (words: string, can = ALL, c = ctx) => composeFor(words, classifyHome(words, c).widgets, can);

test('the daily update: the write-report action, or the bare words', () => {
  for (const w of ['report', 'my report', "today's report", 'today’s report', 'daily report', 'update', 'eod', 'standup', 'write my report']) {
    assert.deepEqual(formFor(w), { kind: 'report' }, w);
  }
});

test('the daily update only for someone who writes reports', () => {
  for (const w of ['report', 'my report', 'write my report']) assert.notEqual(formFor(w, { ...ALL, writeReport: false })?.kind, 'report', w);
});

test('a to-do: the add action or the bare noun, always empty', () => {
  for (const w of ['add a to-do call Asha', 'to-do', 'todo', 'a to-do', 'new to-do']) assert.deepEqual(formFor(w), { kind: 'todo' }, w);
});

test('a task or an error, always empty', () => {
  assert.deepEqual(formFor('create a task to fix the login page'), { kind: 'task', type: 'feature' });
  assert.deepEqual(formFor('report a bug camera freezes'), { kind: 'task', type: 'bug' });
  for (const w of ['task', 'new task', 'issue']) assert.deepEqual(formFor(w), { kind: 'task', type: 'feature' }, w);
  for (const w of ['bug', 'error', 'new bug']) assert.deepEqual(formFor(w), { kind: 'task', type: 'bug' }, w);
});

test('no task form for someone who may not create tasks', () => {
  const cannot = { ...ctx, canCreateTask: false } as HomeIntentContext;
  for (const w of ['create a task to fix the login page', 'report a bug camera freezes', 'task', 'new bug']) {
    assert.equal(formFor(w, { ...ALL, createTask: false }, cannot), null, w);
  }
});

test('lists never show a form', () => {
  for (const w of ['tasks', 'blocked tasks', 'reports', 'my to-dos', 'my tasks', 'reports from yesterday', 'errors this week']) {
    assert.equal(formFor(w), null, w);
  }
});

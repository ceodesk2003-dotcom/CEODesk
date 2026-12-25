/**
 * The catalog's own check: run with `npm run test:search`.
 *
 * It fails when a section's example questions don't bring that section up in
 * search, when a section is missing its meaning or examples, or when a plain
 * search (a status, a name, a task key) gets swallowed by a section. So a new
 * section can't be added without being findable.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyHome, type HomeIntentContext } from '../home/intent.ts';
import { SECTIONS, repeatsSections, pickByMeaning, meaningIntents, SECTION_IDS, matchSection, runSection, sectionContext, type SectionInput } from './catalog.ts';
import type { HomeRole } from '../home/selectors.ts';

const ROLES: HomeRole[] = ['manager', 'lead', 'member'];

const people = [
  { id: 'u-ceo', name: 'Arjun Rao' },
  { id: 'u-lead', name: 'Kavya Iyer' },
  { id: 'u-rohan', name: 'Rohan Das' },
  { id: 'u-imran', name: 'Imran Shaikh' },
  { id: 'u-vikram', name: 'Vikram Singh' },
];
const teams = [
  { id: 't-vision', name: 'Vision AI' },
  { id: 't-platform', name: 'Platform' },
];
const projects = [
  { id: 'p-pilot', name: 'Signal Pilot (Phase 2)' },
  { id: 'p-face', name: 'Face clean-up v2' },
];

const ctxFor = (role: HomeRole, uid = 'u-ceo'): HomeIntentContext => ({
  uid,
  role,
  teams,
  projects,
  people,
  timeZone: 'Asia/Kolkata',
  canUseGodsEye: role !== 'member',
  canInvite: true,
  canCreateTask: true,
  canCreateTeam: true,
  canCreateProject: true,
});

// --- Every section is complete -----------------------------------------------------------

test('every section is in the catalog once, with its meaning, examples and phrases', () => {
  const ids = SECTIONS.map((s) => s.id);
  assert.deepEqual([...ids].sort(), [...SECTION_IDS].sort(), 'SECTION_IDS and SECTIONS must list the same sections');
  assert.equal(new Set(ids).size, ids.length, 'a section id is used twice');
  for (const s of SECTIONS) {
    assert.ok(s.name.trim(), `${s.id}: no name`);
    assert.ok(s.meaning.trim().length >= 40, `${s.id}: its meaning is too short for the search AI to tell it apart`);
    assert.ok(s.examples.length >= 3, `${s.id}: needs at least 3 example questions`);
    assert.ok(s.phrases.length >= 1, `${s.id}: needs phrases for the search rules`);
    assert.ok(s.roles.length >= 1, `${s.id}: no one may see it`);
    assert.ok(s.empty.trim(), `${s.id}: no words for when it is empty`);
  }
});

// --- Every example question brings its section up ----------------------------------------------

for (const s of SECTIONS) {
  for (const role of s.roles) {
    test(`search: "${s.name}" answers its examples (${role})`, () => {
      for (const q of s.examples) {
        const r = classifyHome(q, ctxFor(role));
        assert.deepEqual(r.widgets[0], { kind: 'section', id: s.id }, `"${q}" should bring up "${s.name}", got ${JSON.stringify(r.widgets[0])}`);
        assert.equal(r.confidence, 'high', `"${q}": the rules should be sure`);
      }
    });
  }
}

test('a section someone may not see is never matched for them', () => {
  for (const s of SECTIONS) {
    for (const role of ROLES.filter((r) => !s.roles.includes(r))) {
      for (const q of s.examples) assert.notEqual(matchSection(q, role)?.id, s.id, `${role} must not get "${s.name}"`);
    }
  }
});

// --- Plain searches keep their own lists -----------------------------------------------------

const PLAIN: [string, string][] = [
  ['blocked tasks', 'tasks'],
  ['tasks due today', 'tasks'],
  ['my tasks', 'tasks'],
  ['overdue tasks', 'tasks'],
  ['Vikram plans', 'reports'],
  ['blocked reports', 'reports'],
  ['CEO-130', 'search'],
  ['Vision AI', 'tasks'],
  ['Rohan Das', 'tasks'],
  ['who leads Vision AI', 'people'],
  ['create a task to fix the login page', 'action'],
  ['active projects', 'projects'],
];

for (const [q, kind] of PLAIN) {
  test(`search: "${q}" stays a ${kind} search`, () => {
    for (const role of ROLES) {
      const first = classifyHome(q, ctxFor(role)).widgets[0];
      assert.equal(first?.kind, kind, `"${q}" (${role}) became ${JSON.stringify(first)}`);
    }
  });
}

// --- What the sections hold --------------------------------------------------------------

const TODAY = '2026-12-24';
const NOW = new Date('2026-12-24T06:00:00Z');
const members = [
  { uid: 'u-ceo', name: 'Arjun Rao', role: 'admin', departmentIds: [], leadDepartmentIds: [] },
  { uid: 'u-lead', name: 'Kavya Iyer', departmentIds: ['t-vision'], leadDepartmentIds: ['t-vision'] },
  { uid: 'u-rohan', name: 'Rohan Das', departmentIds: ['t-vision'], leadDepartmentIds: [] },
  { uid: 'u-imran', name: 'Imran Shaikh', departmentIds: ['t-vision'], leadDepartmentIds: [] },
  { uid: 'u-vikram', name: 'Vikram Singh', departmentIds: ['t-platform'], leadDepartmentIds: ['t-platform'] },
];
const departments = teams;
const issues = [
  { id: 'i-gpu', title: 'Get more GPU hours', status: 'blocked', priority: 'high', issue_type: 'feature', assignee_id: 'u-imran', department_id: 't-vision', due_date: '2026-12-26' },
  { id: 'i-cam', title: 'Camera sends no images', status: 'blocked', priority: 'high', issue_type: 'bug', assignee_id: 'u-vikram', department_id: 't-platform', due_date: '2026-12-25' },
  { id: 'i-hire', title: 'Hire 2 ML engineers', status: 'todo', priority: 'urgent', issue_type: 'feature', assignee_id: null, department_id: 't-vision', due_date: '2027-01-07' },
  { id: 'i-budget', title: 'Approve the GPU budget', status: 'todo', priority: 'high', issue_type: 'feature', assignee_id: 'u-ceo', department_id: null, due_date: TODAY },
  { id: 'i-mixup', title: 'Plates mixed up', status: 'todo', priority: 'urgent', issue_type: 'bug', severity: 'critical', assignee_id: 'u-rohan', department_id: 't-vision', due_date: '2026-12-25' },
  { id: 'i-done', title: 'Pilot on 5 signals', status: 'done', priority: 'high', issue_type: 'feature', assignee_id: 'u-vikram', department_id: 't-platform', completed_at: '2026-12-23T08:00:00Z' },
];
const reports = [
  { id: 'r-rohan', user_id: 'u-rohan', department_id: 't-vision', report_date: '2026-12-23', mood: 'at_risk', blockers: 'Need 800 more Hindi plates.', done_summary: 'Labelled 1,200 plates.' },
  { id: 'r-imran', user_id: 'u-imran', department_id: 't-vision', report_date: '2026-12-23', mood: 'blocked', blockers: 'GPU limit is 2 cards.', done_summary: 'Asked for GPUs.' },
];
const allProjects = [
  { id: 'p-pilot', name: 'Signal Pilot (Phase 2)', status: 'active', department_id: 't-platform', description: 'Run on 40 live signals.' },
  { id: 'p-face', name: 'Face clean-up v2', status: 'active', department_id: 't-vision' },
  { id: 'p-v1', name: 'TrafficEye v1', status: 'completed', department_id: 't-vision' },
];

const inputFor = (role: HomeRole, uid: string, extra: Partial<SectionInput> = {}): SectionInput => ({
  issues,
  reports,
  members,
  departments,
  uid,
  firstName: 'Test',
  timeZone: 'Asia/Kolkata',
  role,
  teamIds: members.find((m) => m.uid === uid)?.departmentIds || [],
  ledTeamIds: members.find((m) => m.uid === uid)?.leadDepartmentIds || [],
  projects: allProjects,
  projectIds: allProjects.map((p) => p.id),
  now: NOW,
  ...extra,
});

test('every section builds for every role, even with no data', () => {
  for (const role of ROLES) {
    for (const s of SECTIONS) {
      const empty = sectionContext({ ...inputFor(role, 'u-ceo'), issues: [], reports: [], projects: [] });
      const r = runSection(s.id, empty);
      assert.ok(Array.isArray(r.items) && r.items.length === 0, `${s.id} (${role}) should be empty with no data`);
      runSection(s.id, sectionContext(inputFor(role, 'u-ceo')));
    }
  }
});

test('"Stuck" groups by team, gives the reason, and joins a blocked report to its task', () => {
  const c = sectionContext(inputFor('manager', 'u-ceo', { blockedNotes: { 'i-cam': 'Needs a city electrician.' } }));
  const r = runSection('stuck', c);
  const gpu = r.items.find((n) => n.issueId === 'i-gpu');
  assert.equal(gpu?.note, 'GPU limit is 2 cards.', "Imran's blocked report gives his blocked task its reason");
  assert.equal(r.items.find((n) => n.issueId === 'i-cam')?.note, 'Needs a city electrician.');
  assert.ok(!r.items.some((n) => n.report?.id === 'r-imran'), 'the report joined to the task is not a second row');
  assert.ok(r.items.some((n) => n.report?.id === 'r-rohan' && n.flag === 'At risk'), "Rohan's at-risk report is listed");
  assert.deepEqual([...new Set(r.items.map((n) => n.group))], ['Platform', 'Vision AI'], 'grouped by team');
});

test('"Stuck" shows a member only their own, and a lead only their teams', () => {
  const member = runSection('stuck', sectionContext(inputFor('member', 'u-rohan')));
  assert.ok(member.items.every((n) => n.whoId === 'u-rohan'), 'a member sees only their own');
  const lead = runSection('stuck', sectionContext(inputFor('lead', 'u-lead')));
  assert.ok(lead.items.length > 0 && lead.items.every((n) => n.group === 'Vision AI'), "a lead sees only their team's");
});

test('"Needs you" in search holds everything Home splits between "Today" and "Needs you"', () => {
  const c = sectionContext(inputFor('manager', 'u-ceo'));
  const search = runSection('needs_you', c);
  const homeNeeds = runSection('needs_you', c, 'home');
  const homeToday = runSection('today', c, 'home');
  const keys = (list: { key: string }[]) => list.map((n) => n.key).sort();
  assert.deepEqual(keys(search.items), keys([...homeNeeds.items, ...homeToday.items.filter((n) => n.issueId)]));
  assert.ok(search.items.some((n) => n.issueId === 'i-budget'), "the CEO's own task due today is there");
  assert.ok(search.items.some((n) => n.issueId === 'i-hire'), 'urgent work with no owner is there');
});

test('"Ahead" lists active projects and important work, not bugs or finished projects', () => {
  const r = runSection('ahead', sectionContext(inputFor('manager', 'u-ceo')));
  const projectsShown = r.items.filter((n) => n.projectId).map((n) => n.projectId);
  assert.deepEqual(projectsShown, ['p-pilot', 'p-face']);
  const tasks = r.items.filter((n) => n.issueId).map((n) => n.issueId);
  assert.ok(tasks.includes('i-hire') && tasks.includes('i-budget'));
  assert.ok(!tasks.includes('i-mixup') && !tasks.includes('i-cam') && !tasks.includes('i-done'), 'no bugs, blocked or finished work');
  assert.equal(tasks[0], 'i-hire', 'urgent first');
});

test('"Needs you": a blocked task that has its own reason still takes in its owner\'s blocked report (one row)', () => {
  const c = sectionContext(inputFor('lead', 'u-lead', { blockedNotes: { 'i-gpu': 'Waiting on the cloud provider.' } }));
  const r = runSection('needs_you', c);
  const imran = r.items.filter((n) => n.whoId === 'u-imran');
  assert.equal(imran.length, 1, 'one row for Imran');
  assert.equal(imran[0].note, 'Waiting on the cloud provider.', "the task's own reason stays");
});

test('search hides a Tasks list that only repeats a section, and keeps one that adds a task', () => {
  const today = { title: 'Today', items: [{ key: 'a', title: 'Approve the GPU budget', issueId: 'CEO-117' }] } as any;
  // "things i need to finish today?": Tasks (due today) holds only CEO-117, which Today already shows.
  assert.equal(repeatsSections(['CEO-117'], [today]), true);
  // A list with a task the section does not show stays.
  assert.equal(repeatsSections(['CEO-117', 'CEO-200'], [today]), false);
  // An empty list is not a repeat; its own empty rules decide.
  assert.equal(repeatsSections([], [today]), false);
  // No sections, nothing repeated.
  assert.equal(repeatsSections(['CEO-117'], []), false);
});

// Real gte-small scores (2026-12-24), as the search-embed Edge Function returns them.
const scored = (pairs: [string, number][]) => pairs.map(([id, score]) => ({ id, score }));

test('meaning: a clear match picks its section, whatever the wording', () => {
  assert.equal(pickByMeaning(scored([['ahead', 0.921], ['stuck', 0.83], ['today', 0.814]])), 'ahead'); // where is the company heading?
  assert.equal(pickByMeaning(scored([['stuck', 0.892], ['needs_you', 0.827], ['today', 0.804]])), 'stuck'); // any blockers?
  assert.equal(pickByMeaning(scored([['last_day', 0.895], ['today', 0.817], ['ahead', 0.808]])), 'last_day'); // what did we ship yesterday
  assert.equal(pickByMeaning(scored([['needs_you', 0.884], ['stuck', 0.824], ['today', 0.822]])), 'needs_you'); // who is waiting for my reply
  assert.equal(pickByMeaning(scored([['needs_you', 0.919], ['today', 0.839], ['ahead', 0.805]])), 'needs_you'); // anything urgent for me
});

test('meaning: a very strong match wins even with a close second', () => {
  assert.equal(pickByMeaning(scored([['today', 0.903], ['needs_you', 0.884], ['last_day', 0.879]])), 'today'); // things i nned to finish today?
  assert.equal(pickByMeaning(scored([['needs_you', 0.903], ['today', 0.893], ['last_day', 0.852]])), 'needs_you'); // things i need to finish today?
  assert.equal(pickByMeaning(scored([['today', 0.93], ['needs_you', 0.928]])), 'today'); // what do i need to do today
});

test('meaning: a close call or a plain search picks nothing (Gemini or the rules decide)', () => {
  assert.equal(pickByMeaning(scored([['today', 0.894], ['last_day', 0.875], ['needs_you', 0.869]])), null); // tasks i created today
  assert.equal(pickByMeaning(scored([['today', 0.896], ['needs_you', 0.884]])), null); // what should i finish today (Gemini)
  assert.equal(pickByMeaning(scored([['needs_you', 0.879], ['today', 0.877]])), null); // tasks due today
  assert.equal(pickByMeaning(scored([['today', 0.851], ['ahead', 0.784]])), null); // show me the plates dataset
  assert.equal(pickByMeaning(scored([['today', 0.765], ['ahead', 0.757]])), null); // GPU budget
  assert.equal(pickByMeaning(scored([['last_day', 0.875], ['today', 0.804]])), null); // what did rohan do yesterday
  assert.equal(pickByMeaning(null), null);
  assert.equal(pickByMeaning([]), null);
  // An id the catalog doesn't know is never picked.
  assert.equal(pickByMeaning(scored([['payroll', 0.97], ['today', 0.8]])), null);
});

test('meaning: every section is sent with its examples, so a new one is understood at once', () => {
  for (const role of ['manager', 'lead', 'member'] as const) {
    const sent = meaningIntents(role);
    assert.deepEqual(sent.map((s) => s.id).sort(), [...SECTION_IDS].sort());
    for (const s of sent) assert.ok(s.examples.length >= 3, `${s.id} needs example questions`);
  }
});

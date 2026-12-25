/**
 * Filter words in a search, understood by simple rules (no AI, no cost):
 * "blocked tasks in engineering", "my open bugs", "messages from Asha last week".
 * The words that are filters are taken out; the rest is searched as text.
 */
import { normalize } from './match';

export type SearchKind = 'task' | 'comment' | 'message' | 'report' | 'doc';

export type SearchFilters = {
  kinds?: SearchKind[];
  status?: string[];
  issueType?: string;
  assignee?: string;
  department?: string;
  project?: string;
  since?: string; // YYYY-MM-DD
};

export type ParsedSearch = {
  text: string;
  filters: SearchFilters;
  /** The filters in plain words, shown under the box ("Blocked tasks in Engineering"), or ''. */
  label: string;
};

type Named = { id: string; name: string };

const OPEN = ['backlog', 'todo', 'in_progress', 'blocked', 'in_review'];
const FILLER = new Set(['in', 'for', 'from', 'by', 'on', 'of', 'with', 'the', 'a', 'an', 'all', 'show', 'find', 'me', 'about', 'any', 'that', 'are', 'is', 'which', 'to', 'what', 'whats', 'who', 'where', 'list', 'get', 'there']);

const KIND_WORDS: Record<string, { kinds: SearchKind[]; issueType?: string; label: string }> = {
  task: { kinds: ['task'], label: 'Tasks' },
  tasks: { kinds: ['task'], label: 'Tasks' },
  issue: { kinds: ['task'], label: 'Tasks' },
  issues: { kinds: ['task'], label: 'Tasks' },
  bug: { kinds: ['task'], issueType: 'bug', label: 'Errors' },
  bugs: { kinds: ['task'], issueType: 'bug', label: 'Errors' },
  error: { kinds: ['task'], issueType: 'bug', label: 'Errors' },
  errors: { kinds: ['task'], issueType: 'bug', label: 'Errors' },
  message: { kinds: ['message'], label: 'Messages' },
  messages: { kinds: ['message'], label: 'Messages' },
  chat: { kinds: ['message'], label: 'Messages' },
  chats: { kinds: ['message'], label: 'Messages' },
  report: { kinds: ['report'], label: 'Reports' },
  reports: { kinds: ['report'], label: 'Reports' },
  update: { kinds: ['report'], label: 'Reports' },
  // A plan is the "next" part of a daily report.
  plan: { kinds: ['report'], label: 'Reports' },
  plans: { kinds: ['report'], label: 'Reports' },
  planned: { kinds: ['report'], label: 'Reports' },
  updates: { kinds: ['report'], label: 'Reports' },
  doc: { kinds: ['doc'], label: 'Docs' },
  docs: { kinds: ['doc'], label: 'Docs' },
  document: { kinds: ['doc'], label: 'Docs' },
  documents: { kinds: ['doc'], label: 'Docs' },
  file: { kinds: ['doc'], label: 'Docs' },
  files: { kinds: ['doc'], label: 'Docs' },
  comment: { kinds: ['comment'], label: 'Comments' },
  comments: { kinds: ['comment'], label: 'Comments' },
};

const STATUS_WORDS: Record<string, { status: string[]; label: string }> = {
  blocked: { status: ['blocked'], label: 'Blocked' },
  stuck: { status: ['blocked'], label: 'Blocked' },
  open: { status: OPEN, label: 'Open' },
  pending: { status: ['todo'], label: 'Pending' },
  todo: { status: ['todo'], label: 'Pending' },
  backlog: { status: ['backlog'], label: 'Backlog' },
  done: { status: ['done'], label: 'Finished' },
  finished: { status: ['done'], label: 'Finished' },
  completed: { status: ['done'], label: 'Finished' },
  canceled: { status: ['canceled'], label: 'Canceled' },
  cancelled: { status: ['canceled'], label: 'Canceled' },
};

const pad = (n: number) => String(n).padStart(2, '0');
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function sinceFor(phrase: string, now: Date): string | null {
  const d = new Date(now);
  if (phrase === 'today') return isoDay(d);
  if (phrase === 'yesterday') {
    d.setDate(d.getDate() - 1);
    return isoDay(d);
  }
  if (phrase === 'this week') {
    const day = (d.getDay() + 6) % 7; // Monday first
    d.setDate(d.getDate() - day);
    return isoDay(d);
  }
  if (phrase === 'last week') {
    d.setDate(d.getDate() - 7);
    return isoDay(d);
  }
  if (phrase === 'this month') return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`;
  if (phrase === 'last month') {
    d.setDate(d.getDate() - 30);
    return isoDay(d);
  }
  return null;
}

/**
 * One word that belongs to exactly one name in the list ("engineering" for
 * "TEST Engineering", "lead" for "TEST Lead"), so people can type the part
 * that tells names apart. Short and shared words don't count.
 */
function uniqueWordOwner(word: string, list: Named[]): Named | null {
  if (word.length < 4 || FILLER.has(word) || KIND_WORDS[word] || STATUS_WORDS[word] || DATE_WORDS.has(word)) return null;
  const owners = list.filter((n) => normalize(n.name).split(' ').includes(word));
  return owners.length === 1 ? owners[0] : null;
}

const DATE_WORDS = new Set(['today', 'yesterday', 'this', 'last', 'week', 'month', 'mine']);

/** Find a whole name (all its words, in order) inside the words; returns where it starts. */
function findName(words: string[], name: string): { at: number; len: number } | null {
  const nw = normalize(name).split(' ').filter(Boolean);
  if (!nw.length) return null;
  for (let i = 0; i + nw.length <= words.length; i++) {
    if (nw.every((w, k) => words[i + k] === w)) return { at: i, len: nw.length };
  }
  return null;
}

export function parseSearch(
  raw: string,
  ctx: { uid?: string | null; teams: Named[]; projects: Named[]; people: Named[]; now?: Date }
): ParsedSearch {
  const filters: SearchFilters = {};
  const part: { mine?: boolean; status?: string; kind?: string; where: string[]; by?: string; when?: string } = { where: [] };
  // Google-style text ("exact", -word, or): searched exactly as typed.
  if (/"|(^|\s)-\S|\sor\s/i.test(raw)) return { text: raw.trim(), filters, label: '' };

  let words = normalize(raw).split(' ').filter(Boolean);
  const used = new Array(words.length).fill(false);
  const take = (at: number, len: number) => {
    for (let k = at; k < at + len; k++) used[k] = true;
  };

  // Longest names first, so "Mobile App" wins over "Mobile".
  const byLength = (list: Named[]) => [...list].sort((a, b) => b.name.length - a.name.length);
  // A whole name, else one word only that name has ("engineering docs").
  const findPlace = (list: Named[]): { place: Named; at: number; len: number } | null => {
    for (const place of byLength(list)) {
      const hit = findName(words, place.name);
      if (hit && !used.slice(hit.at, hit.at + hit.len).some(Boolean)) return { place, ...hit };
    }
    for (let i = 0; i < words.length; i++) {
      if (used[i] || (i > 0 && ['by', 'from', 'of'].includes(words[i - 1]))) continue;
      const place = uniqueWordOwner(words[i], list);
      if (place) return { place, at: i, len: 1 };
    }
    return null;
  };
  const team = findPlace(ctx.teams);
  if (team) {
    filters.department = team.place.id;
    part.where.push(team.place.name);
    take(team.at, team.len);
  }
  const project = findPlace(ctx.projects);
  if (project) {
    filters.project = project.place.id;
    part.where.push(project.place.name);
    take(project.at, project.len);
  }
  // A person only after "by" or "from", or by their full name, so a word that
  // happens to be someone's name stays a search word. After "by" or "from",
  // the first name works, or any name word only that person has ("from lead").
  const afterBy = (i: number) => i > 0 && ['by', 'from', 'of'].includes(words[i - 1]) && !used[i];
  let personHit: { person: Named; at: number; len: number } | null = null;
  for (const person of byLength(ctx.people)) {
    const full = findName(words, person.name);
    if (full && !used.slice(full.at, full.at + full.len).some(Boolean)) {
      personHit = { person, ...full };
      break;
    }
  }
  if (!personHit) {
    for (const person of byLength(ctx.people)) {
      const first = normalize(person.name).split(' ')[0];
      // A first name two people share says nothing about who.
      if (ctx.people.filter((p) => normalize(p.name).split(' ')[0] === first).length > 1) continue;
      const at = words.findIndex((w, i) => w === first && afterBy(i));
      if (at >= 0) {
        personHit = { person, at, len: 1 };
        break;
      }
    }
  }
  if (!personHit) {
    const at = words.findIndex((w, i) => afterBy(i) && uniqueWordOwner(w, ctx.people));
    if (at >= 0) personHit = { person: uniqueWordOwner(words[at], ctx.people) as Named, at, len: 1 };
  }
  // A first name (or a name word only one person has) with nothing but kind,
  // status or date words around it ("Vikram plans", "Priya blocked tasks"):
  // there is no other topic, so the name can only mean that person.
  if (!personHit) {
    const filterWord = (w: string) => Boolean(KIND_WORDS[w] || STATUS_WORDS[w] || DATE_WORDS.has(w) || FILLER.has(w) || w === 'my');
    for (let i = 0; i < words.length && !personHit; i++) {
      if (used[i]) continue;
      const owner = uniqueWordOwner(words[i], ctx.people);
      if (owner && words.length > 1 && words.every((w, k) => k === i || used[k] || filterWord(w))) personHit = { person: owner, at: i, len: 1 };
    }
  }
  if (personHit) {
    filters.assignee = personHit.person.id;
    part.by = personHit.person.name;
    take(personHit.at, personHit.len);
  }

  for (const phrase of ['this week', 'last week', 'this month', 'last month', 'today', 'yesterday']) {
    const hit = findName(words, phrase);
    if (hit && !used.slice(hit.at, hit.at + hit.len).some(Boolean)) {
      const since = sinceFor(phrase, ctx.now || new Date());
      if (since) {
        filters.since = since;
        // "last week" counts back 7 days; the label says so.
        part.when = phrase === 'last week' ? 'in the last 7 days' : phrase === 'last month' ? 'in the last 30 days' : phrase;
        take(hit.at, hit.len);
      }
      break;
    }
  }

  words.forEach((w, i) => {
    if (used[i]) return;
    if ((w === 'my' || w === 'mine') && ctx.uid && !filters.assignee) {
      filters.assignee = ctx.uid;
      part.mine = true;
      used[i] = true;
    } else if (STATUS_WORDS[w] && !filters.status) {
      filters.status = STATUS_WORDS[w].status;
      part.status = STATUS_WORDS[w].label;
      used[i] = true;
    } else if (KIND_WORDS[w] && !filters.kinds) {
      filters.kinds = KIND_WORDS[w].kinds;
      if (KIND_WORDS[w].issueType) filters.issueType = KIND_WORDS[w].issueType;
      part.kind = KIND_WORDS[w].label;
      used[i] = true;
    }
  });
  // Status and "mine" are about tasks.
  if ((filters.status || filters.issueType) && !filters.kinds) {
    filters.kinds = ['task'];
    part.kind = 'Tasks';
  }
  // "Your blocked tasks in Engineering by Asha this week"
  const kind = part.kind || 'Results';
  const label = [
    part.mine ? 'Your' : '',
    part.status ? (part.mine ? part.status.toLowerCase() : part.status) : '',
    part.mine || part.status ? kind.toLowerCase() : kind,
    part.where.length ? `in ${part.where.join(', ')}` : '',
    part.by ? `by ${part.by}` : '',
    part.when || '',
  ]
    .filter(Boolean)
    .join(' ');

  const anyFilter = Object.keys(filters).length > 0;
  words = words.filter((w, i) => !used[i] && !(anyFilter && FILLER.has(w)));
  return { text: words.join(' '), filters, label: Object.keys(filters).length ? label : '' };
}

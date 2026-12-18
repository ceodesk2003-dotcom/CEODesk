/**
 * Matching names as you type, forgiving small typos ("logn" finds "Login").
 * Returns 0 for no match; higher is better (100 = the whole name).
 */

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Edit distance, stopping early once it passes `max`. */
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** One typed word against one word of the name: whole, start, or close enough. */
function wordScore(q: string, w: string): number {
  if (w === q) return 3;
  if (w.startsWith(q)) return 2;
  if (q.length >= 4) {
    const allowed = q.length >= 7 ? 2 : 1;
    // Compare with the start of the word, so "logn" matches "login" and "logins".
    if (within(q, w.slice(0, q.length), allowed) || within(q, w, allowed)) return 1;
  }
  return 0;
}

export function matchScore(text: string | null | undefined, query: string): number {
  if (!text) return 0;
  const t = normalize(text);
  const q = normalize(query);
  if (!t || !q) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  const tw = t.split(' ');
  const qw = q.split(' ');
  if (qw.length === 1 && tw.some((w) => w.startsWith(q))) return 80;
  // Every typed word must find a word in the name.
  let total = 0;
  for (const word of qw) {
    let best = 0;
    for (const w of tw) best = Math.max(best, wordScore(word, w));
    if (!best) return t.includes(q) ? 55 : 0;
    total += best;
  }
  // Every word starts a word of the name; otherwise at least one was a near miss (a typo).
  const exactish = total >= qw.length * 2;
  return exactish ? 70 : 50;
}

/** The best score over several fields (a name, its other words). */
export function bestScore(fields: (string | null | undefined)[], query: string): number {
  let best = 0;
  for (const f of fields) best = Math.max(best, matchScore(f, query));
  return best;
}

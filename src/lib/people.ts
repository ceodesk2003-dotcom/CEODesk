/**
 * How to show a person's name so two people with the same name can be told
 * apart in pickers, where there's nothing to hover. A unique name is shown as
 * it is; a shared one gets " · job title", or the start of the email address
 * when the titles match too. Lists show the plain name: hovering it says who.
 */

type Person = { uid?: string; name?: string | null; email?: string | null; jobTitle?: string | null };

const key = (s: string) => s.trim().toLowerCase();
const emailName = (email?: string | null) => (email ? email.split('@')[0] : '');

/** uid → the label to show for that person. */
export function personLabels(members: Person[]): Map<string, string> {
  const byName = new Map<string, Person[]>();
  for (const m of members) {
    if (!m?.uid) continue;
    const name = (m.name || '').trim() || emailName(m.email) || 'Someone';
    const list = byName.get(key(name)) || [];
    list.push({ ...m, name });
    byName.set(key(name), list);
  }

  const labels = new Map<string, string>();
  for (const group of byName.values()) {
    if (group.length === 1) {
      labels.set(group[0].uid!, group[0].name!);
      continue;
    }
    const titles = group.map((m) => key(m.jobTitle || ''));
    const titlesDiffer = new Set(titles).size === group.length && titles.every(Boolean);
    for (const m of group) {
      const extra = titlesDiffer ? m.jobTitle!.trim() : emailName(m.email);
      labels.set(m.uid!, extra ? `${m.name} · ${extra}` : m.name!);
    }
  }
  return labels;
}

/** Shorthand for one lookup with a fallback. */
export function labelFor(labels: Map<string, string>, uid?: string | null, fallback = 'Someone'): string {
  return (uid && labels.get(uid)) || fallback;
}

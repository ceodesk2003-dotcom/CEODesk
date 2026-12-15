let counter = 0;

/**
 * A realtime topic name that no other subscription in this tab shares.
 * supabase-js hands back the existing channel when a topic repeats, and
 * adding a listener to a channel that's already subscribed throws (e.g. the
 * same task open in two panels, or reopened while the old one is leaving).
 */
export function uniqueTopic(name: string): string {
  counter += 1;
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${name}:${counter}-${rand}`;
}

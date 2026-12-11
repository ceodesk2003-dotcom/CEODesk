/**
 * Calendar dates in a person's own time zone.
 *
 * EOD reports and "yesterday" on Home are calendar days for the person, not
 * UTC days: a report written at 1 am in Kolkata belongs to that day, not the
 * day before. Safe to use on the client and the server.
 */

export const FALLBACK_TIMEZONE = 'Asia/Kolkata';

export function isValidTimeZone(tz: unknown): tz is string {
  if (typeof tz !== 'string' || !tz.trim()) return false;
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** The profile's time zone, else the browser's, else the app default. */
export function resolveTimeZone(profileTz?: string | null): string {
  if (isValidTimeZone(profileTz)) return profileTz;
  try {
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (isValidTimeZone(browserTz)) return browserTz;
  } catch {
    // fall through
  }
  return FALLBACK_TIMEZONE;
}

/** YYYY-MM-DD of `date` as seen in `timeZone`. */
export function dateInTimeZone(date: Date, timeZone: string): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Today (offsetDays = 0), yesterday (-1), … as YYYY-MM-DD in `timeZone`. */
export function localDate(timeZone: string, offsetDays = 0, now: Date = new Date()): string {
  const today = dateInTimeZone(now, timeZone);
  if (!offsetDays) return today;
  const [y, m, d] = today.split('-').map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return shifted.toISOString().slice(0, 10);
}

/** Whether an ISO timestamp falls on the given local calendar day. */
export function isOnLocalDate(iso: string | null | undefined, day: string, timeZone: string): boolean {
  if (!iso) return false;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return dateInTimeZone(date, timeZone) === day;
}

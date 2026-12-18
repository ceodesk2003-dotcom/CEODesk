import { supabaseAdmin } from '../supabaseAdmin';

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

export interface ResolvedDateRange {
  startIso: string;
  endIso: string;
  startMs: number;
  endMs: number;
  label: string;
  timeZone: string;
}

export function isValidIanaTimezone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function getUserTimezone(userId?: string | null): Promise<string> {
  if (!userId) return DEFAULT_TIMEZONE;
  try {
    const { data } = await supabaseAdmin
      .from('profiles')
      .select('timezone')
      .eq('id', userId)
      .maybeSingle();
    const tz = data?.timezone?.trim();
    if (tz && isValidIanaTimezone(tz)) {
      return tz;
    }
  } catch {
    // fallback
  }
  return DEFAULT_TIMEZONE;
}

export function formatTimestampInTimezone(
  isoOrDate: string | Date,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  try {
    const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
    if (Number.isNaN(d.getTime())) return String(isoOrDate);
    const safeTz = isValidIanaTimezone(timeZone) ? timeZone : DEFAULT_TIMEZONE;
    return new Intl.DateTimeFormat('en-US', {
      timeZone: safeTz,
      // The weekday helps GodsEye place "Friday" in a message correctly.
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(d);
  } catch {
    return String(isoOrDate);
  }
}

/**
 * Returns { year, month (1-12), day (1-31), weekday (0=Sun..6=Sat) } in the target IANA timezone.
 */
function getZonedParts(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: weekdayMap[map.weekday] ?? 0,
  };
}

/**
 * Converts a local wall-clock time (year, month 1-12, day 1-31, hour, min, sec)
 * in `timeZone` into an exact UTC Date.
 */
function zonedWallClockToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): Date {
  // Initial guess in UTC
  const guessMs = Date.UTC(year, month - 1, day, hour, minute, second);
  const guessDate = new Date(guessMs);
  // Compute offset by formatting guessDate in target timezone
  const tzStr = guessDate.toLocaleString('en-US', { timeZone });
  const utcStr = guessDate.toLocaleString('en-US', { timeZone: 'UTC' });
  const offsetMs = new Date(tzStr).getTime() - new Date(utcStr).getTime();
  return new Date(guessMs - offsetMs);
}

function parseTimeOfDay(query: string): { hour: number; minute: number } | null {
  // Match e.g. "around 3 PM", "at 2:45 PM", "14:45", "3pm"
  const ampmMatch = query.match(/\b(?:at|around|near|by)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (ampmMatch) {
    let hour = Number(ampmMatch[1]);
    const minute = Number(ampmMatch[2] || 0);
    const mer = ampmMatch[3].toLowerCase();
    if (hour >= 1 && hour <= 12 && minute >= 0 && minute <= 59) {
      if (mer === 'pm' && hour !== 12) hour += 12;
      if (mer === 'am' && hour === 12) hour = 0;
      return { hour, minute };
    }
  }
  const match24 = query.match(/\b(?:at|around)\s*(\d{1,2}):(\d{2})\b/i);
  if (match24) {
    const hour = Number(match24[1]);
    const minute = Number(match24[2]);
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      return { hour, minute };
    }
  }
  return null;
}

const MONTH_MAP: Record<string, number> = {
  january: 1, jan: 1,
  february: 2, feb: 2,
  march: 3, mar: 3,
  april: 4, apr: 4,
  may: 5,
  june: 6, jun: 6,
  july: 7, jul: 7,
  august: 8, aug: 8,
  september: 9, sep: 9, sept: 9,
  october: 10, oct: 10,
  november: 11, nov: 11,
  december: 12, dec: 12,
};

const WEEKDAY_NAMES = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

export function resolveRelativeDateRange(
  query: string,
  timeZone: string = DEFAULT_TIMEZONE,
  nowDate: Date = new Date()
): ResolvedDateRange | null {
  const safeTz = isValidIanaTimezone(timeZone) ? timeZone : DEFAULT_TIMEZONE;
  const lower = query.toLowerCase();
  const zonedNow = getZonedParts(nowDate, safeTz);
  const timeOfDay = parseTimeOfDay(query);

  let targetStart: { y: number; m: number; d: number } | null = null;
  let targetEnd: { y: number; m: number; d: number } | null = null;
  let label = '';

  const shiftDays = (daysDelta: number) => {
    const base = new Date(Date.UTC(zonedNow.year, zonedNow.month - 1, zonedNow.day + daysDelta));
    return {
      y: base.getUTCFullYear(),
      m: base.getUTCMonth() + 1,
      d: base.getUTCDate(),
    };
  };

  if (/\byesterday\b/.test(lower)) {
    const yest = shiftDays(-1);
    targetStart = yest;
    targetEnd = yest;
    label = 'yesterday';
  } else if (/\btoday\b/.test(lower)) {
    const tod = shiftDays(0);
    targetStart = tod;
    targetEnd = tod;
    label = 'today';
  } else if (/\blast week\b/.test(lower)) {
    // The calendar week before this one, Monday to Sunday. The label carries
    // the dates so the answer can name them.
    const sinceMonday = (zonedNow.weekday + 6) % 7;
    targetStart = shiftDays(-sinceMonday - 7);
    targetEnd = shiftDays(-sinceMonday - 1);
    const fmt = (p: { y: number; m: number; d: number }) =>
      new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(
        new Date(Date.UTC(p.y, p.m - 1, p.d))
      );
    label = `last week (${fmt(targetStart)} to ${fmt(targetEnd)}, ${targetEnd.y})`;
  } else {
    // Check ISO date YYYY-MM-DD
    const isoMatch = lower.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
    if (isoMatch) {
      const y = Number(isoMatch[1]);
      const m = Number(isoMatch[2]);
      const d = Number(isoMatch[3]);
      targetStart = { y, m, d };
      targetEnd = { y, m, d };
      label = `${isoMatch[0]}`;
    } else {
      // Check "last Monday", "on Monday", etc.
      const weekdayRegex = new RegExp(`\\b(?:last\\s+)?(${WEEKDAY_NAMES.join('|')})\\b`, 'i');
      const wdMatch = lower.match(weekdayRegex);
      if (wdMatch) {
        const targetWd = WEEKDAY_NAMES.indexOf(wdMatch[1].toLowerCase());
        let diff = zonedNow.weekday - targetWd;
        if (diff <= 0) diff += 7;
        const target = shiftDays(-diff);
        targetStart = target;
        targetEnd = target;
        label = `last ${wdMatch[1]}`;
      } else {
        // Check "December 3" or "3 December" or "Dec 3, 2026"
        const monthKeys = Object.keys(MONTH_MAP).join('|');
        const m1 = lower.match(new RegExp(`\\b(${monthKeys})\\s+(\\d{1,2})(?:,?\\s+(\\d{4}))?\\b`, 'i'));
        const m2 = lower.match(new RegExp(`\\b(\\d{1,2})\\s+(${monthKeys})(?:,?\\s+(\\d{4}))?\\b`, 'i'));
        if (m1) {
          const m = MONTH_MAP[m1[1].toLowerCase()];
          const d = Number(m1[2]);
          const y = m1[3] ? Number(m1[3]) : zonedNow.year;
          targetStart = { y, m, d };
          targetEnd = { y, m, d };
          label = m1[0];
        } else if (m2) {
          const d = Number(m2[1]);
          const m = MONTH_MAP[m2[2].toLowerCase()];
          const y = m2[3] ? Number(m2[3]) : zonedNow.year;
          targetStart = { y, m, d };
          targetEnd = { y, m, d };
          label = m2[0];
        }
      }
    }
  }

  // If only a time of day was given ("around 3 PM") without a date, default to today
  if (!targetStart && timeOfDay) {
    const tod = shiftDays(0);
    targetStart = tod;
    targetEnd = tod;
    label = 'today';
  }

  if (!targetStart || !targetEnd) return null;

  let startUtc = zonedWallClockToUtc(
    targetStart.y,
    targetStart.m,
    targetStart.d,
    0,
    0,
    0,
    safeTz
  );
  let endUtc = zonedWallClockToUtc(
    targetEnd.y,
    targetEnd.m,
    targetEnd.d,
    23,
    59,
    59,
    safeTz
  );

  // If a specific time of day ("around 3 PM") was mentioned, narrow window to ±90 minutes
  if (timeOfDay && targetStart.y === targetEnd.y && targetStart.m === targetEnd.m && targetStart.d === targetEnd.d) {
    const centerUtc = zonedWallClockToUtc(
      targetStart.y,
      targetStart.m,
      targetStart.d,
      timeOfDay.hour,
      timeOfDay.minute,
      0,
      safeTz
    );
    const windowMs = 90 * 60 * 1000;
    startUtc = new Date(centerUtc.getTime() - windowMs);
    endUtc = new Date(centerUtc.getTime() + windowMs);
    label = `${label} around ${timeOfDay.hour}:${String(timeOfDay.minute).padStart(2, '0')}`;
  }

  return {
    startIso: startUtc.toISOString(),
    endIso: endUtc.toISOString(),
    startMs: startUtc.getTime(),
    endMs: endUtc.getTime(),
    label,
    timeZone: safeTz,
  };
}

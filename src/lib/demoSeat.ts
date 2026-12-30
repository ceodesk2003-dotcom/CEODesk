/**
 * The demo visitor's name in place of their seat's (asked for 2026-12-30).
 *
 * The demo company's people are shared accounts: whoever comes in as the member
 * is signed in as "Rohan Das". The visitor gives their own name at the start,
 * and everywhere the app shows the seat's name it shows theirs instead: "Meera
 * (you)", Meera's tasks, "@Meera" in a message, "Sent for Meera's review" in an
 * AI answer. Only what is shown changes: the records keep the seat's name, so
 * the next visitor in that seat is never shown someone else's.
 */

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export type SeatSwap = {
  /** Seat name → visitor name, for text shown on screen. */
  toScreen: (text: string) => string;
  /** Visitor name → seat's full name, for words sent to the server (a question to GodsEye). */
  toSeat: (text: string) => string;
  /** Could the text hold the seat's name? A quick test before swapping. */
  has: (text: string) => boolean;
};

/**
 * Swaps for one seat and one visitor, or null when there is nothing to swap.
 *
 * The full name and the first name alone are both the seat's ("Rohan Das",
 * "@Rohan", "Rohan's"); the last name alone is not (it may be someone else's).
 * A first name followed by the start of the last name at the end of the text
 * ("Rohan D", as an answer types out) is the full name arriving, so it is
 * swapped whole: the visitor never sees "Meera D" flash by.
 */
export function seatSwap(seatName: string | null | undefined, visitorName: string | null | undefined): SeatSwap | null {
  const seat = String(seatName || '').replace(/\s+/g, ' ').trim();
  const visitor = String(visitorName || '').replace(/\s+/g, ' ').trim();
  if (!seat || !visitor || seat === visitor) return null;
  const [first, ...rest] = seat.split(' ');
  const last = rest.join(' ');
  if (!first) return null;

  // After the first name: the last name, or any start of it at the very end of the text.
  const lastOptions = last
    ? [`${escape(last)}\\b`, ...Array.from({ length: last.length - 1 }, (_, i) => `${escape(last.slice(0, last.length - 1 - i))}$`)]
    : [];
  const lastPart = lastOptions.length ? `(?:\\s+(?:${lastOptions.join('|')}))?` : '';
  const seatRe = new RegExp(`\\b${escape(first)}${lastPart}(?![\\w-])`, 'g');
  const quick = new RegExp(`\\b${escape(first)}\\b`);
  // Not when it is the start of someone else's full name: a visitor called Meera
  // asking about "Meera Pillai" means the colleague, not themselves.
  const visitorRe = new RegExp(`(?<![\\w-])${escape(visitor)}(?![\\w-])(?!\\s+\\p{Lu})`, 'gu');

  return {
    has: (text) => quick.test(text),
    toScreen: (text) => (quick.test(text) ? text.replace(seatRe, visitor) : text),
    toSeat: (text) => text.replace(visitorRe, seat),
  };
}

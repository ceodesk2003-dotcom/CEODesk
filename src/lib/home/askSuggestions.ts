import type { HomeRole } from './selectors';

/**
 * Questions to start asking GodsEye from: general and personal, true on any
 * day, so no AI or guesswork is needed to write them. Each role gets the ones
 * that fit its work.
 */
const QUESTIONS: Record<HomeRole, string[]> = {
  member: ['What should I focus on today?', 'What’s pending on my plate?', 'Is anything of mine overdue?'],
  lead: ['What should I focus on today?', 'What’s pending in my teams?', 'Who in my teams needs help?'],
  manager: ['What should I focus on today?', 'What’s pending across the company?', 'Where are we falling behind?'],
};

export function askSuggestionsFor(role: HomeRole): string[] {
  return QUESTIONS[role] || QUESTIONS.member;
}

/**
 * GodsEye reads records with dates written next to day words
 * ("Friday [= Friday, December 18, 2026]"). If an answer copies that form,
 * show it in plain words: "Friday, December 18, 2026".
 */
export function plainDates(text: string): string {
  return String(text || '').replace(
    /\b(?:(?:next|last|this)\s+)?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday|today|tomorrow|yesterday)\s*\[=\s*([^\]]+)\]/gi,
    '$1'
  );
}

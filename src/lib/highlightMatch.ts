/**
 * Matches a rendered message, comment, or EOD report against a GodsEye source snippet.
 * Handles multi-message chunk snippets by checking individual lines or leading prefix.
 */
export function matchesHighlightSnippet(
  candidateText?: string | null,
  highlightSnippet?: string | null
): boolean {
  if (!candidateText || !highlightSnippet) return false;

  const normCandidate = candidateText.replace(/\s+/g, ' ').trim().toLowerCase();
  if (!normCandidate) return false;

  const lines = highlightSnippet
    .split(/\n+/)
    .map((l) => l.replace(/^[^:]{2,40}:\s*/, '').replace(/\s+/g, ' ').trim().toLowerCase())
    .filter((l) => l.length >= 12);

  for (const line of lines) {
    const probe = line.slice(0, 64);
    if (normCandidate.includes(probe)) return true;
  }

  const normSnippet = highlightSnippet.replace(/\s+/g, ' ').trim().toLowerCase();
  if (normSnippet.length >= 12 && normCandidate.includes(normSnippet.slice(0, 64))) {
    return true;
  }
  if (normCandidate.length >= 12 && normSnippet.includes(normCandidate.slice(0, 64))) {
    return true;
  }

  return false;
}

/**
 * "Stale code" errors: the browser still runs an older copy of the app and asks
 * for a piece of code that the server no longer has (after a deploy, or after
 * the dev server rebuilt). A fresh page load always fixes it, so the app
 * reloads once by itself instead of showing an error.
 */

const STALE_CODE_PATTERNS = [
  /ChunkLoadError/i,
  /Loading (CSS )?chunk [\w-]+ failed/i,
  /module factory is not available/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
];

const RELOAD_KEY = 'ceodesk:stale-code-reload-at';
/** One automatic reload per this long, so a real fault can never loop. */
const RELOAD_GUARD_MS = 30_000;

export function isStaleCodeError(error: unknown): boolean {
  if (!error) return false;
  const name = typeof error === 'object' && error && 'name' in error ? String((error as any).name) : '';
  const message =
    typeof error === 'string'
      ? error
      : typeof error === 'object' && error && 'message' in error
      ? String((error as any).message)
      : '';
  const text = `${name} ${message}`;
  return STALE_CODE_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * Reloads the page to get the current code, at most once per 30 seconds.
 * Returns false when a reload was already tried just now (show an error instead).
 */
export function reloadForFreshCode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_GUARD_MS) return false;
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Storage blocked: still reload once; the guard can't be kept.
  }
  window.location.reload();
  return true;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}


/**
 * Reads a fetch response body as JSON without throwing when the server sent
 * HTML or nothing (e.g. a 500 page). Check `res.ok` yourself afterwards.
 */
export async function readJson<T = any>(res: Response): Promise<T> {
  try {
    return (await res.json()) as T;
  } catch {
    return {} as T;
  }
}

/** True when an error came from an AbortController cancelling the request. */
export function isAbortError(err: unknown): boolean {
  return (err as { name?: string } | null)?.name === 'AbortError';
}

/**
 * One Escape closes one layer. When a menu (a Select) inside a window is open,
 * Escape closes the menu and the window stays. Use it in a Modal's onClose:
 *   onClose={(event, reason) => { if (isMenuEscape(event, reason)) return; ... }}
 */
export function isMenuEscape(event: unknown, reason?: string): boolean {
  if (reason !== 'escapeKeyDown') return false;
  const target = (event as { target?: unknown } | null)?.target;
  return target instanceof HTMLElement && Boolean(target.closest('[aria-expanded="true"], [role="listbox"]'));
}

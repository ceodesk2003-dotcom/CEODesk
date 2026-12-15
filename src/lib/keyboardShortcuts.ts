'use client';

export type OperatingSystem = 'mac' | 'windows' | 'other';

export function detectOS(): OperatingSystem {
  if (typeof navigator === 'undefined') return 'other';
  const navAny = navigator as any;
  const platform = (
    navAny.userAgentData?.platform ||
    navigator.platform ||
    navigator.userAgent ||
    ''
  ).toLowerCase();

  if (platform.includes('mac')) return 'mac';
  if (platform.includes('win')) return 'windows';
  return 'other';
}

export function isMacOS(): boolean {
  return detectOS() === 'mac';
}

export function getModKeyLabel(): 'Cmd' | 'Ctrl' {
  return isMacOS() ? 'Cmd' : 'Ctrl';
}

export function formatShortcut(key: string): string {
  return `${getModKeyLabel()} + ${key.toUpperCase()}`;
}

export function isModPressed(e: KeyboardEvent): boolean {
  return isMacOS() ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

/**
 * Every app-wide shortcut, in one place, so what's shown always matches what
 * works. `then` means press one key after the other (G, then H); otherwise
 * the keys are held together.
 */
export type ShortcutId =
  | 'palette'
  | 'shortcuts'
  | 'home'
  | 'notifications'
  | 'tasks'
  | 'teams'
  | 'projects'
  | 'reports'
  | 'docs'
  | 'godseye'
  | 'newTask'
  | 'reportError';

export type Shortcut = { keys: string[]; then?: boolean };

export function shortcutFor(id: ShortcutId, mac: boolean): Shortcut {
  const mod = mac ? '⌘' : 'Ctrl';
  const map: Record<ShortcutId, Shortcut> = {
    palette: { keys: [mod, 'K'] },
    shortcuts: { keys: [mod, '/'] },
    // ⌘H (hides the window on a Mac), ⌘T and ⌘N (new tab, new window) never
    // reach the page, so Home and Teams use O and G.
    home: { keys: [mod, 'O'] },
    notifications: { keys: [mod, 'U'] },
    tasks: { keys: [mod, 'I'] },
    teams: { keys: [mod, 'G'] },
    projects: { keys: [mod, 'P'] },
    reports: { keys: [mod, 'J'] },
    docs: { keys: [mod, 'D'] },
    godseye: { keys: [mod, 'E'] },
    newTask: { keys: [mod, 'A'] },
    reportError: { keys: [mod, 'B'] },
  };
  return map[id];
}

/** "⌘ K": for titles and screen readers. */
export function shortcutText(s: Shortcut): string {
  return s.keys.join(s.then ? ' then ' : ' ');
}

/**
 * A dialog, side panel or task panel is showing. Panels that stay in the page
 * while closed are aria-hidden, so they don't count.
 */
export function isOverlayOpen(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.querySelector('[role="dialog"]:not([aria-hidden="true"]), [role="alertdialog"]:not([aria-hidden="true"])')
  );
}

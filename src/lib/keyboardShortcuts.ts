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

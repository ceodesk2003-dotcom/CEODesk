'use client';

import type { SearchTarget } from '../components/linear/CommandPalette';

export const OPEN_TARGET_EVENT = 'ceodesk:open-target';

/**
 * Open a task, message, report, team or project from anywhere, the way a search
 * result does. The app shell listens for it, so deep components need no
 * callbacks passed down to them.
 */
export function openTarget(target: SearchTarget) {
  window.dispatchEvent(new CustomEvent<SearchTarget>(OPEN_TARGET_EVENT, { detail: target }));
}

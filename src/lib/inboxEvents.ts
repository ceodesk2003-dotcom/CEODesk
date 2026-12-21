/**
 * Opens the Inbox at the conversation with one person, from anywhere in the
 * app (a person's card, a mention). The app shell listens. Detail: { uid }.
 */
export const OPEN_INBOX_EVENT = 'ceodesk:open-inbox';

export function openInboxWith(uid: string) {
  if (typeof window === 'undefined' || !uid) return;
  window.dispatchEvent(new CustomEvent(OPEN_INBOX_EVENT, { detail: { uid } }));
}

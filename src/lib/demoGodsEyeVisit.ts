/**
 * The demo's GodsEye conversation, kept only in this browser tab for this visit.
 *
 * Demo visitors who pick the same role share one account, so a saved history would
 * show one visitor's questions to the next and feed them into follow-ups. In the
 * demo nothing is saved (a database trigger also drops any demo row): the GodsEye
 * page and Ask GodsEye on Home share this store instead, so "Continue in GodsEye"
 * still carries the conversation over, and a reload starts afresh.
 */
import type { LiveStarter } from './liveStore';

type Message = Record<string, any>;

const visits = new Map<string, Message[]>();
const listeners = new Map<string, Set<() => void>>();

export const demoVisitKey = (workspaceId: string | undefined, uid: string | undefined) =>
  workspaceId && uid ? `godseye-visit:${workspaceId}:${uid}` : null;

export function demoVisitMessages(key: string | null): Message[] {
  return (key && visits.get(key)) || [];
}

export function addDemoVisitMessage(key: string | null, message: Message) {
  if (!key) return;
  visits.set(key, [...demoVisitMessages(key), message]);
  listeners.get(key)?.forEach((l) => l());
}

/** The live resource for the GodsEye page: this visit's messages, as they are added. */
export function demoVisitStarter(key: string): LiveStarter<Message[]> {
  return ({ set }) => {
    const update = () => set(demoVisitMessages(key));
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key)!.add(update);
    update();
    return { stop: () => void listeners.get(key)?.delete(update) };
  };
}

/** What GodsEye is sent for follow-ups ("and who owns it?"): this visit's last few messages. */
export function demoVisitHistory(messages: Message[]): { sender: string; text: string }[] {
  return messages
    .filter((m) => !m.isError && typeof m.text === 'string' && m.text.trim())
    .slice(-6)
    .map((m) => ({ sender: m.sender === 'user' ? 'user' : 'ai', text: String(m.text).slice(0, 4000) }));
}

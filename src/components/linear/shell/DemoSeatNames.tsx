'use client';

import { useEffect, useMemo } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { seatSwap, type SeatSwap } from '../../../lib/demoSeat';
import { useDemoVisitorName } from './DemoWelcome';

/** The demo visitor's name in place of their seat's, or null outside the demo (see lib/demoSeat). */
export function useDemoSeat(): SeatSwap | null {
  const { currentWorkspace, currentUser } = useAuth();
  const isDemo = Boolean(currentWorkspace?.isDemo);
  const visitor = useDemoVisitorName(isDemo);
  const seat = currentUser?.name || `${currentUser?.firstname || ''} ${currentUser?.lastname || ''}`.trim();
  return useMemo(() => (isDemo ? seatSwap(seat, visitor) : null), [isDemo, seat, visitor]);
}

/**
 * A list of people with the seat shown under the visitor's name (and so with
 * their initial on its face). Outside the demo, the list as it is.
 */
export function useSeatMembers<T extends { uid?: string }>(list: T[]): T[] {
  const { currentUser, currentWorkspace } = useAuth();
  const seat = useDemoSeat();
  const visitor = useDemoVisitorName(Boolean(currentWorkspace?.isDemo));
  const uid = currentUser?.uid || currentUser?.id;
  return useMemo(
    () => (seat && visitor && uid ? list.map((m) => (m.uid === uid ? { ...m, name: visitor, firstname: visitor, lastname: '' } : m)) : list),
    [list, seat, visitor, uid]
  );
}

// Text the person is writing is theirs: it is never changed under them.
const EDITABLE = 'input, textarea, [contenteditable=""], [contenteditable="true"]';
const ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt'];

/**
 * Everything on screen that comes from the records (a message, a report, a task's
 * description, an AI answer) says the visitor's name where it says the seat's.
 * Watches the page as it changes, so text that arrives later or types out is
 * swapped too. What React renders stays React's: a text node it changes again
 * is swapped again, and one this already swapped is left alone.
 */
export default function DemoSeatNames({ swap }: { swap: SeatSwap }) {
  useEffect(() => {
    // What this set each node to, so a swap that still holds the seat's name
    // (a visitor called "Rohan Das Jr") is never swapped again.
    const mine = new WeakMap<Node, string>();
    const mineAttr = new WeakMap<Element, Record<string, string>>();
    const editable = (node: Node) => {
      const el = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
      return Boolean(el?.closest(EDITABLE));
    };
    const text = (node: Node) => {
      const value = node.nodeValue || '';
      if (mine.get(node) === value || !swap.has(value) || editable(node)) return;
      const next = swap.toScreen(value);
      mine.set(node, next);
      if (next !== value) node.nodeValue = next;
    };
    const attributes = (el: Element) => {
      for (const name of ATTRIBUTES) {
        const value = el.getAttribute(name);
        const set = mineAttr.get(el) || {};
        if (!value || set[name] === value || !swap.has(value)) continue;
        const next = swap.toScreen(value);
        set[name] = next;
        mineAttr.set(el, set);
        if (next !== value) el.setAttribute(name, next);
      }
    };
    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) return text(root);
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const el = root as Element;
      if (el.closest(EDITABLE)) return;
      attributes(el);
      const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let n = nodes.nextNode(); n; n = nodes.nextNode()) {
        if (n.nodeType === Node.TEXT_NODE) text(n);
        else attributes(n as Element);
      }
    };

    walk(document.body);
    const watcher = new MutationObserver((changes) => {
      for (const c of changes) {
        if (c.type === 'characterData') text(c.target);
        else if (c.type === 'attributes') attributes(c.target as Element);
        else c.addedNodes.forEach(walk);
      }
    });
    watcher.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
    return () => watcher.disconnect();
  }, [swap]);
  return null;
}

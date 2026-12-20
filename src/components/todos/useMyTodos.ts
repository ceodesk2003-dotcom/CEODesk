'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { addMyTodo, deleteMyTodo, getMyTodos, updateMyTodo, type PersonalTodo } from '../../lib/supabaseService';

/**
 * The signed-in person's own to-dos, shared by the To-do page and each task's
 * "Your to-dos" so a change in one shows in the other at once. Only the owner
 * can read these (the database refuses everyone else).
 */

type State = { todos: PersonalTodo[]; status: 'loading' | 'ready' | 'failed' };
const EMPTY: State = { todos: [], status: 'loading' };

const stores = new Map<string, { state: State; listeners: Set<() => void>; loading?: Promise<void> }>();

function storeOf(key: string) {
  let s = stores.get(key);
  if (!s) {
    s = { state: EMPTY, listeners: new Set() };
    stores.set(key, s);
  }
  return s;
}

function set(key: string, next: State | ((s: State) => State)) {
  const s = storeOf(key);
  s.state = typeof next === 'function' ? next(s.state) : next;
  s.listeners.forEach((l) => l());
}

function load(key: string, workspaceId: string, userId: string, force = false) {
  const s = storeOf(key);
  if (s.loading && !force) return s.loading;
  if (s.state.status === 'ready' && !force) return Promise.resolve();
  s.loading = getMyTodos(workspaceId, userId)
    .then((todos) => set(key, { todos, status: 'ready' }))
    .catch(() => set(key, (st) => ({ ...st, status: st.status === 'ready' ? 'ready' : 'failed' })))
    .finally(() => {
      s.loading = undefined;
    });
  return s.loading;
}

export function useMyTodos(workspaceId?: string | null, userId?: string | null) {
  const key = workspaceId && userId ? `${workspaceId}|${userId}` : '';
  const state = useSyncExternalStore(
    (cb) => {
      if (!key) return () => {};
      const s = storeOf(key);
      s.listeners.add(cb);
      return () => s.listeners.delete(cb);
    },
    () => (key ? storeOf(key).state : EMPTY),
    () => EMPTY
  );

  useEffect(() => {
    if (key && workspaceId && userId) void load(key, workspaceId, userId);
  }, [key, workspaceId, userId]);

  const patch = (id: string, change: Partial<PersonalTodo>) =>
    set(key, (st) => ({ ...st, todos: st.todos.map((x) => (x.id === id ? { ...x, ...change } : x)) }));

  return {
    todos: state.todos,
    status: state.status,
    retry: () => (key && workspaceId && userId ? load(key, workspaceId, userId, true) : undefined),
    add: async (title: string, extra: { dueDate?: string | null; issueId?: string | null } = {}) => {
      if (!workspaceId || !userId) return;
      const created = await addMyTodo({ workspaceId, userId, title, ...extra });
      set(key, (st) => ({ ...st, todos: [...st.todos, created] }));
    },
    toggle: async (todo: PersonalTodo) => {
      const done_at = todo.done_at ? null : new Date().toISOString();
      patch(todo.id, { done_at });
      try {
        await updateMyTodo(todo.id, { done_at });
      } catch (e) {
        patch(todo.id, { done_at: todo.done_at });
        throw e;
      }
    },
    change: async (todo: PersonalTodo, change: { title?: string; due_date?: string | null; issue_id?: string | null }) => {
      patch(todo.id, change);
      try {
        await updateMyTodo(todo.id, change);
      } catch (e) {
        patch(todo.id, { title: todo.title, due_date: todo.due_date, issue_id: todo.issue_id });
        throw e;
      }
    },
    remove: async (todo: PersonalTodo) => {
      set(key, (st) => ({ ...st, todos: st.todos.filter((x) => x.id !== todo.id) }));
      try {
        await deleteMyTodo(todo.id);
      } catch (e) {
        set(key, (st) => ({ ...st, todos: [...st.todos, todo] }));
        throw e;
      }
    },
  };
}

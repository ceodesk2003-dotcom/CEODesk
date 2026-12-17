import { clearLiveStore } from './liveStore';

// Lightweight in-memory session cache so switching views/tabs never re-fetches
// or flashes loading spinners within the same active browser session.

interface WorkspaceCacheEntry {
  departments?: any[];
  projects?: any[];
  issues?: any[];
  members?: any[];
  invitations?: any[];
  chats: Record<string, any[]>;
  /** The Docs page's last Drive links and indexing, and when it was loaded. */
  drive?: {
    loadedAt: number;
    // Google Drive connection is turned off (2026-12-17).
    // connected: boolean;
    // googleEmail: string | null;
    // accessToken: string | null;
    links: any[];
    userDepartmentIds: string[];
    userProjectIds: string[];
    isAdmin: boolean | null;
    aiDocsByRef: Record<string, any>;
  };
}

const workspaceCache: Record<string, WorkspaceCacheEntry> = {};

export function getWorkspaceCache(workspaceId: string): WorkspaceCacheEntry {
  if (!workspaceCache[workspaceId]) {
    workspaceCache[workspaceId] = { chats: {} };
  }
  return workspaceCache[workspaceId];
}

export function setWorkspaceCacheField<K extends keyof WorkspaceCacheEntry>(
  workspaceId: string,
  key: K,
  value: WorkspaceCacheEntry[K]
) {
  const entry = getWorkspaceCache(workspaceId);
  entry[key] = value;
}

export function clearSessionCache() {
  Object.keys(workspaceCache).forEach((k) => delete workspaceCache[k]);
  clearLiveStore();
}

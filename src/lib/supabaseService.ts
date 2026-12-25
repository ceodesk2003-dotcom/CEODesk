'use client';

import { supabase } from './supabaseClient';
import { localDate, resolveTimeZone } from './dates';
import { uniqueTopic } from './realtimeTopic';

// Helper to format Date into YYYY-MM-DD
export const getTodayDateKey = () => new Date().toISOString().split('T')[0];

// ==============================================================================
// AUTH & USERS
// ==============================================================================

export async function signOutUser() {
  // This browser only: demo visitors share accounts, and a global sign-out
  // would end every other visitor's session too.
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
  return true;
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined,
    },
  });
  if (error) throw error;
  return data;
}

/**
 * Wraps a subscription's reload so only the newest response is delivered and
 * nothing is delivered after unsubscribing. Realtime events can trigger several
 * reloads in a row, and their responses can arrive out of order; without this a
 * slow, older response could overwrite newer data (or data for another screen).
 */
/**
 * Loads data for a live subscription and delivers only fresh results.
 *
 * The first call loads straight away. After that, calls (one per realtime
 * event) are coalesced: events within 150 ms become one reload, and while a
 * reload is running further events queue at most one more. A burst of 50
 * edits therefore costs two reloads instead of fifty, with the same result.
 */
export function latestOnly<T>(
  load: () => Promise<T>,
  deliver: (data: T) => void,
  label: string,
  onError?: (err: unknown) => void
) {
  let active = true;
  let started = false;
  let inFlight = false;
  let queued = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const exec = async () => {
    inFlight = true;
    queued = false;
    try {
      const data = await load();
      if (active && !queued) deliver(data);
    } catch (err) {
      if (active && !queued) {
        console.error(`Error fetching ${label}:`, err);
        onError?.(err);
      }
    } finally {
      inFlight = false;
      if (active && queued) exec();
    }
  };

  const run = () => {
    if (!active) return;
    if (!started) {
      started = true;
      exec();
      return;
    }
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (!active) return;
      if (inFlight) queued = true;
      else exec();
    }, 150);
  };

  return {
    run,
    stop: () => {
      active = false;
      if (timer) clearTimeout(timer);
    },
  };
}

export function subscribeToAuthChanges(callback) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
    callback(session?.user || null, event);
  });
  return () => subscription?.unsubscribe();
}

export async function checkUserExistsByEmail(email) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, email')
    .eq('email', email)
    .maybeSingle();

  if (error) return null;
  return data;
}

export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching profile:', error);
  }
  return data || null;
}

export async function updateProfile(userId: any, data: any) {
  const { name, firstName, lastName, jobTitle, avatarUrl } = data || {};
  let fName = firstName;
  let lName = lastName;
  if (name !== undefined) {
    const parts = name.trim().split(' ');
    fName = parts[0] || '';
    lName = parts.slice(1).join(' ') || '';
  }

  // Retrieve user email if not provided
  let userEmail = data?.email;
  if (!userEmail) {
    try {
      const { data: authUser } = await supabase.auth.getUser();
      userEmail = authUser?.user?.email;
    } catch (e) {
      // ignore
    }
  }

  const updates: any = {
    id: userId,
    updated_at: new Date().toISOString(),
  };
  if (userEmail) updates.email = userEmail;
  if (fName !== undefined) updates.first_name = fName;
  if (lName !== undefined) updates.last_name = lName;
  if (avatarUrl !== undefined) updates.avatar_url = avatarUrl;

  let result = null;
  try {
    const { data: res, error } = await supabase
      .from('profiles')
      .upsert(updates, { onConflict: 'id' })
      .select()
      .maybeSingle();

    if (error) {
      console.warn('Profile upsert warning:', error);
    } else {
      result = res;
    }
  } catch (err) {
    console.warn('Error in profiles table upsert:', err);
  }

  // Sync with Supabase Auth user metadata
  try {
    const metaUpdates: any = {};
    if (fName !== undefined) metaUpdates.first_name = fName;
    if (lName !== undefined) metaUpdates.last_name = lName;
    if (name || fName || lName) {
      const full = name || `${fName || ''} ${lName || ''}`.trim();
      metaUpdates.name = full;
      metaUpdates.full_name = full;
    }
    if (jobTitle !== undefined) metaUpdates.job_title = jobTitle;
    if (avatarUrl !== undefined) metaUpdates.avatar_url = avatarUrl;

    await supabase.auth.updateUser({
      data: metaUpdates
    });
  } catch (err) {
    // Non-fatal
  }

  return result || {
    id: userId,
    first_name: fName,
    last_name: lName,
    name: name || `${fName || ''} ${lName || ''}`.trim(),
    job_title: jobTitle,
    email: userEmail
  };
}

// ==============================================================================
// WORKSPACES
// ==============================================================================
export async function createWorkspace(workspaceData, userId) {
  const wsName = workspaceData.name || workspaceData.companyName || 'My Workspace';

  // Ensure user profile exists to satisfy foreign key constraints
  try {
    const { data: authUser } = await supabase.auth.getUser();
    if (authUser?.user) {
      await supabase.from('profiles').upsert({
        id: authUser.user.id,
        first_name: authUser.user.user_metadata?.first_name || authUser.user.email?.split('@')[0] || 'User',
        last_name: authUser.user.user_metadata?.last_name || '',
        email: authUser.user.email || '',
      // Only adds a missing profile; an existing name is never overwritten.
      }, { onConflict: 'id', ignoreDuplicates: true });
    }
  } catch (profileErr) {
    console.warn('Profile check warning:', profileErr);
  }

  const { data: workspace, error: wsError } = await supabase
    .from('workspaces')
    .insert({
      name: wsName,
      description: workspaceData.companyDescription || workspaceData.description || '',
      industry: workspaceData.industry || 'Technology',
      company_size: workspaceData.companySize || '1-10 employees',
      ceo_id: null,
      created_by: userId,
    })
    .select()
    .single();

  if (wsError) throw wsError;

  // Add creator as Workspace Admin, preserving their typed position/job title
  const { error: memberError } = await supabase
    .from('workspace_members')
    .insert({
      workspace_id: workspace.id,
      user_id: userId,
      job_title: workspaceData.userJobTitle || workspaceData.jobTitle || 'Admin',
      role: 'admin',
    });

  if (memberError) throw memberError;

  return workspace.id;
}

export async function getUserWorkspaces(userId) {
  const { data, error } = await supabase
    .from('workspace_members')
    .select(`
      workspace_id,
      job_title,
      role,
      department_id,
      last_accessed_at,
      workspaces:workspace_id (*)
    `)
    .eq('user_id', userId);

  if (error) throw error;

  // Teams this person leads, per workspace. '*' keeps this working before the
  // is_lead column exists (older databases simply have no leads).
  const { data: teamRows } = await supabase
    .from('department_members')
    .select('*')
    .eq('user_id', userId);
  const ledByWorkspace: Record<string, string[]> = {};
  (teamRows || []).forEach((row: any) => {
    if (!row.is_lead) return;
    (ledByWorkspace[row.workspace_id] ||= []).push(row.department_id);
  });

  const workspacesMap = {};
  (data || []).forEach(item => {
    if (item.workspaces) {
      workspacesMap[item.workspaces.id] = {
        id: item.workspaces.id,
        companyName: item.workspaces.name,
        companyDescription: item.workspaces.description,
        companySize: item.workspaces.company_size,
        UsersTitle: item.job_title,
        role: item.role,
        departmentId: item.department_id || null,
        lastAccessedDate: item.last_accessed_at,
        CeoUid: item.workspaces.ceo_id,
        createdByUid: item.workspaces.created_by,
        masterAdminUid: item.workspaces.master_admin_id || item.workspaces.created_by || null,
        leadDepartmentIds: ledByWorkspace[item.workspaces.id] || [],
      };
    }
  });

  return workspacesMap;
}

export async function getWorkspaceDetails(workspaceId) {
  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('id', workspaceId)
    .maybeSingle();

  if (error) throw error;
  // Deleted, or not yours to see: no workspace (callers decide where to go).
  if (!data) return null;

  // Also fetch departments
  const { data: departments } = await supabase
    .from('departments')
    .select('*')
    .eq('workspace_id', workspaceId);

  return {
    id: data.id,
    companyName: data.name,
    companyDescription: data.description,
    industry: data.industry,
    companySize: data.company_size,
    CeoUid: data.ceo_id,
    createdByUid: data.created_by,
    masterAdminUid: data.master_admin_id || data.created_by || null,
    /** The shared demo company (Drishti Labs), rebuilt every night. */
    isDemo: Boolean(data.is_demo),
    Departments: (departments || []).map(d => ({
      id: d.id,
      name: d.name,
      createdByUid: d.created_by,
      time: d.created_at,
    })),
  };
}

export async function joinWorkspace(userId, workspaceId, userTitle = 'Employee', explicitRole?: 'ceo' | 'admin' | 'member') {
  const role =
    explicitRole ||
    (userTitle === 'CEO' ? 'ceo' : userTitle === 'Admin' ? 'admin' : 'member');
  const { error } = await supabase
    .from('workspace_members')
    .upsert({
      workspace_id: workspaceId,
      user_id: userId,
      job_title: userTitle,
      role,
      last_accessed_at: new Date().toISOString(),
    }, {
      onConflict: 'workspace_id,user_id',
    });

  if (error) throw error;
  return true;
}

export function subscribeToWorkspace(workspaceId, callback) {
  const loader = latestOnly(
    async () => {
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .eq('workspace_id', workspaceId);
      if (error) throw error;
      const depts = (data || []).map(d => ({
        id: d.id,
        name: d.name,
        createdByUid: d.created_by,
        time: d.created_at,
      }));
      return { Departments: depts };
    },
    callback,
    'departments'
  );
  const fetchDepartments = loader.run;

  fetchDepartments();

  const channel = supabase
    .channel(uniqueTopic(`departments-${workspaceId}`))
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'departments',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      fetchDepartments();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}
// ==============================================================================




export function subscribeToUserWorkspaces(userId, callback) {
  const loader = latestOnly(() => getUserWorkspaces(userId), callback, 'user workspaces');
  const fetchWorkspaces = loader.run;

  fetchWorkspaces();

  const channel = supabase
    .channel(uniqueTopic(`user-workspaces-${userId}`))
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'workspace_members',
      filter: `user_id=eq.${userId}`,
    }, () => {
      fetchWorkspaces();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}
// ==============================================================================




// ==============================================================================
// DEPARTMENTS
// ==============================================================================
export async function createDepartment(workspaceId, departmentData) {
  const { data, error } = await supabase
    .from('departments')
    .insert({
      workspace_id: workspaceId,
      name: departmentData.name,
      created_by: departmentData.createdByUid,
    })
    .select()
    .single();

  if (error) throw error;
  return data.id;
}

export async function updateDepartment(workspaceId, departmentId, name) {
  const { data, error } = await supabase
    .from('departments')
    .update({ name: name.trim() })
    .eq('id', departmentId)
    .eq('workspace_id', workspaceId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteDepartment(workspaceId, departmentId) {
  const { error } = await supabase
    .from('departments')
    .delete()
    .eq('id', departmentId)
    .eq('workspace_id', workspaceId);

  if (error) throw error;
  return true;
}

export async function getDepartments(workspaceId) {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .eq('workspace_id', workspaceId);

  if (error) throw error;
  return (data || []).map(d => ({
    id: d.id,
    name: d.name,
    createdByUid: d.created_by,
    time: d.created_at,
  }));
}

// ==============================================================================
// CHAT MESSAGES (Department Channels & Project Channels)
// ==============================================================================
// A channel is a team ({ departmentId }), a project ({ projectId }) or the
// whole company ({ company: true }: no team and no project on the message).
// A private conversation between two people is { conversationId }: its
// messages live in direct_messages, which only those two can read (migration 61).
const isCompanyTarget = (channelTarget: any) => typeof channelTarget === 'object' && Boolean(channelTarget?.company);
const conversationOf = (channelTarget: any): string | null =>
  typeof channelTarget === 'object' && channelTarget?.conversationId ? String(channelTarget.conversationId) : null;
/** The table a channel's messages are in. */
export const messageTableOf = (channelTarget: any) => (conversationOf(channelTarget) ? 'direct_messages' : 'chat_messages');

export async function addChatMessage(workspaceId, channelTarget, dateKey, message) {
  const conversationId = conversationOf(channelTarget);
  if (conversationId) {
    // The database fills the workspace, the sender's name and title.
    const { data, error } = await supabase
      .from('direct_messages')
      .insert({
        conversation_id: conversationId,
        sender_id: message.message_by_uid || null,
        sender_name: message.message_by || 'Member',
        message: message.message,
        date_key: dateKey || getTodayDateKey(),
        ...(message.reply_to_id ? { reply_to_id: message.reply_to_id } : {}),
      })
      .select('id')
      .single();
    if (error) throw error;
    return String(data.id);
  }

  const isProject = typeof channelTarget === 'object' && channelTarget?.projectId;
  const departmentId = isCompanyTarget(channelTarget)
    ? null
    : typeof channelTarget === 'object' ? (channelTarget?.departmentId || null) : channelTarget;
  const projectId = isProject ? channelTarget.projectId : null;

  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      workspace_id: workspaceId,
      department_id: departmentId,
      project_id: projectId,
      sender_id: message.message_by_uid || null,
      sender_name: message.message_by || 'Anonymous',
      sender_title: message.title || 'Member',
      message: message.message,
      date_key: dateKey || getTodayDateKey(),
      // Only sent for replies, so plain messages work before migration 24 is applied.
      ...(message.reply_to_id ? { reply_to_id: message.reply_to_id } : {}),
    })
    .select('id')
    .single();

  if (error) throw error;
  /** The new message's id, so the sender can match it when it arrives. */
  return String(data.id);
}

/**
 * Supabase can't filter DELETE events (they carry only the row's id), so a
 * listener filtered by workspace or user never hears about deletions. Listen
 * to every delete on the table and reload only when the id is one we're showing.
 */
function trackIds<T>(callback: (rows: T) => void, idsOf: (rows: T) => string[]) {
  const known = new Set<string>();
  return {
    known,
    callback: (rows: T) => {
      known.clear();
      idsOf(rows).forEach((id) => id && known.add(id));
      callback(rows);
    },
    isKnownDelete: (payload: any) => Boolean(payload?.old?.id && known.has(payload.old.id)),
  };
}

const PAGE_ROWS = 1000;

/**
 * Supabase returns at most 1,000 rows per request. Reads every page so long
 * channels, histories and task lists aren't silently cut off. `build` must
 * return a fresh query with a stable order (end it with a unique column).
 */
async function fetchAllRows<T = any>(build: () => any): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_ROWS) {
    const { data, error } = await build().range(from, from + PAGE_ROWS - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < PAGE_ROWS) return rows;
  }
}

/**
 * A channel's latest `limit` messages (oldest first), and whether earlier ones
 * exist. Without a limit, the whole history.
 */
export async function getChatMessages(
  workspaceId,
  channelTarget,
  limit?: number
): Promise<{ chatData: Record<string, any[]>; hasMore: boolean }> {
  const isProject = typeof channelTarget === 'object' && channelTarget?.projectId;
  const departmentId = typeof channelTarget === 'object' ? channelTarget?.departmentId : channelTarget;

  const conversationId = conversationOf(channelTarget);
  const base = (ascending: boolean) => {
    const query = supabase
      .from(messageTableOf(channelTarget))
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending })
      .order('id', { ascending });
    if (conversationId) return query.eq('conversation_id', conversationId);
    if (isCompanyTarget(channelTarget)) return query.is('department_id', null).is('project_id', null);
    return isProject
      ? query.eq('project_id', channelTarget.projectId)
      : query.eq('department_id', departmentId);
  };

  let data: any[];
  let hasMore = false;
  if (limit && limit > 0) {
    // Newest first, one extra to learn whether there's more, then back to oldest first.
    const { data: rows, error } = await base(false).limit(limit + 1);
    if (error) throw error;
    hasMore = (rows || []).length > limit;
    data = (rows || []).slice(0, limit).reverse();
  } else {
    data = await fetchAllRows(() => base(true));
  }

  const chatData = {};
  (data || []).forEach(row => {
    const dKey = row.date_key || row.created_at.split('T')[0];
    if (!chatData[dKey]) chatData[dKey] = [];
    chatData[dKey].push({
      id: row.id,
      message_by: row.sender_name,
      message_by_uid: row.sender_id,
      title: row.sender_title,
      message: row.message,
      timestamp: row.created_at,
      reply_to_id: row.reply_to_id || null,
      edited_at: row.edited_at || null,
    });
  });

  return { chatData, hasMore };
}

export function subscribeToChannelChat(
  workspaceId,
  channelTarget,
  callback: (chatData: Record<string, any[]>, meta: { hasMore: boolean }) => void,
  limit?: number
) {
  const isProject = typeof channelTarget === 'object' && channelTarget?.projectId;
  const targetId = isProject ? channelTarget.projectId : (typeof channelTarget === 'object' ? channelTarget?.departmentId : channelTarget);
  const company = isCompanyTarget(channelTarget);
  const conversationId = conversationOf(channelTarget);
  const table = messageTableOf(channelTarget);
  // Live filters can't say "no team and no project", so the company channel
  // listens to the workspace and keeps only messages with neither.
  const filterCol = conversationId ? 'conversation_id' : company ? 'workspace_id' : isProject ? 'project_id' : 'department_id';
  const filterId = conversationId || (company ? workspaceId : targetId);
  const isHere = (row: any) => !company || (!row?.department_id && !row?.project_id);

  const knownIds = new Set<string>();
  const loader = latestOnly(
    () => getChatMessages(workspaceId, channelTarget, limit),
    ({ chatData, hasMore }) => {
      knownIds.clear();
      Object.values(chatData || {}).forEach((day: any) => day.forEach((m: any) => knownIds.add(m.id)));
      callback(chatData, { hasMore });
    },
    'chat messages'
  );
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(uniqueTopic(`chat-${company ? 'company' : filterCol}-${filterId}`))
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table,
      filter: `${filterCol}=eq.${filterId}`,
    }, (payload: any) => {
      if (isHere(payload?.new)) fetchAll();
    })
    .on('postgres_changes', {
      event: 'UPDATE',
      schema: 'public',
      table,
      filter: `${filterCol}=eq.${filterId}`,
    }, (payload: any) => {
      if (isHere(payload?.new)) fetchAll();
    })
    // Delete events can't be filtered by channel; reload only if it was here.
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table }, (payload: any) => {
      if (payload?.old?.id && knownIds.has(payload.old.id)) fetchAll();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}
// ==============================================================================


/** Unread messages per channel ('company', 'team:<id>', 'project:<id>'), for the navigation. */
export async function getChannelUnreadCounts(workspaceId: string): Promise<Record<string, number>> {
  const { data, error } = await supabase.rpc('channel_unread_counts', { p_workspace_id: workspaceId });
  if (error) throw error;
  const out: Record<string, number> = {};
  (data || []).forEach((row: any) => {
    out[row.channel] = Number(row.unread) || 0;
  });
  return out;
}

/** You have seen everything in this channel up to now. */
export async function markChannelRead(workspaceId: string, userId: string, channel: string) {
  const { error } = await supabase
    .from('channel_reads')
    .upsert(
      { workspace_id: workspaceId, user_id: userId, channel, last_read_at: new Date().toISOString() },
      { onConflict: 'user_id,workspace_id,channel' }
    );
  if (error) throw error;
}

/** Calls back when a message is posted anywhere in the workspace you can see. */
export function subscribeToWorkspaceChatInserts(workspaceId: string, onInsert: (row: any) => void) {
  const channel = supabase
    .channel(uniqueTopic(`chat-unread-${workspaceId}`))
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `workspace_id=eq.${workspaceId}` },
      (payload: any) => onInsert(payload?.new)
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToDepartmentChat(workspaceId, departmentId, callback) {
  return subscribeToChannelChat(workspaceId, { departmentId }, (chatData) => callback(chatData));
}

// ==============================================================================
// TEAM MANAGEMENT
// ==============================================================================
export async function getTeamMembers(workspaceId) {
  const [{ data, error }, { data: deptMembers }] = await Promise.all([
    supabase
      .from('workspace_members')
      .select(`
        id,
        user_id,
        job_title,
        role,
        department_id,
        departments:department_id (
          id,
          name
        ),
        profiles:user_id (
          id,
          first_name,
          last_name,
          email,
          avatar_url
        )
      `)
      .eq('workspace_id', workspaceId),
    supabase
      .from('department_members')
      .select(`
        *,
        departments:department_id (
          id,
          name
        )
      `)
      .eq('workspace_id', workspaceId),
  ]);

  if (error) throw error;

  const userDeptsMap: Record<string, { id: string; name: string }[]> = {};
  const userLeadMap: Record<string, string[]> = {};
  (deptMembers || []).forEach((dm: any) => {
    if (!userDeptsMap[dm.user_id]) userDeptsMap[dm.user_id] = [];
    if (dm.is_lead && dm.department_id) (userLeadMap[dm.user_id] ||= []).push(dm.department_id);
    if (dm.department_id) {
      userDeptsMap[dm.user_id].push({
        id: dm.department_id,
        name: dm.departments?.name || 'Team',
      });
    }
  });

  return (data || []).map(row => {
    // Teams come only from department_members, the same rule the database
    // uses for access (migration 32). The old workspace_members.department_id
    // is not used: someone removed from their last team would still look like
    // a member of it.
    const joinedDepts = userDeptsMap[row.user_id] || [];
    return {
      id: row.id,
      uid: row.user_id,
      name: row.profiles ? `${row.profiles.first_name || ''} ${row.profiles.last_name || ''}`.trim() : 'Member',
      email: row.profiles?.email || '',
      avatarUrl: row.profiles?.avatar_url || '',
      avatar_url: row.profiles?.avatar_url || '',
      jobTitle: row.job_title,
      role: row.role,
      departmentIds: joinedDepts.map(d => d.id),
      departmentNames: joinedDepts.map(d => d.name),
      departmentId: joinedDepts[0]?.id || null,
      departmentName: joinedDepts[0]?.name || null,
      leadDepartmentIds: userLeadMap[row.user_id] || [],
    };
  });
}

export async function removeTeammateFromTeam(workspaceId, uid) {
  const { error } = await supabase
    .from('workspace_members')
    .delete()
    .eq('workspace_id', workspaceId)
    .eq('user_id', uid);

  if (error) throw error;
  return true;
}

export async function updateTeammateJobTitle(workspaceId, uid, newTitle) {
  const { error } = await supabase
    .from('workspace_members')
    .update({ job_title: newTitle })
    .eq('workspace_id', workspaceId)
    .eq('user_id', uid);

  if (error) throw error;
  return true;
}

export async function updateTeammateRole(workspaceId, uid, nextRole: 'ceo' | 'admin' | 'member') {
  const { error } = await supabase
    .from('workspace_members')
    .update({ role: nextRole })
    .eq('workspace_id', workspaceId)
    .eq('user_id', uid);

  if (error) throw error;
  // Only the member's role changes. Workspace ownership (workspaces.ceo_id) is
  // deliberately left alone: giving someone the CEO role must not hand them the workspace.
  return true;
}

/**
 * Adds and removes one person's team memberships. Only the listed teams are
 * touched, so editing someone never drops them from teams you can't see.
 */
export async function updateMemberTeams(
  workspaceId: string,
  uid: string,
  { add = [], remove = [] }: { add?: string[]; remove?: string[] }
) {
  const toAdd = Array.from(new Set(add.filter(Boolean)));
  const toRemove = Array.from(new Set(remove.filter(Boolean))).filter((id) => !toAdd.includes(id));

  if (toRemove.length > 0) {
    const { error } = await supabase
      .from('department_members')
      .delete()
      .eq('workspace_id', workspaceId)
      .eq('user_id', uid)
      .in('department_id', toRemove);
    if (error) throw error;
  }

  if (toAdd.length > 0) {
    const { error } = await supabase
      .from('department_members')
      .upsert(
        toAdd.map((deptId) => ({ workspace_id: workspaceId, department_id: deptId, user_id: uid })),
        { onConflict: 'department_id,user_id', ignoreDuplicates: true }
      );
    if (error) throw error;
  }

  // Keep the legacy primary department_id in step (best effort: leads may not
  // be allowed to edit someone else's membership row).
  const { data: remaining } = await supabase
    .from('department_members')
    .select('department_id')
    .eq('workspace_id', workspaceId)
    .eq('user_id', uid);
  await supabase
    .from('workspace_members')
    .update({ department_id: remaining?.[0]?.department_id || null })
    .eq('workspace_id', workspaceId)
    .eq('user_id', uid);

  return true;
}

/** Sets someone's teams to exactly `departmentIds`, changing only what differs from `currentIds`. */
export async function setTeammateDepartments(
  workspaceId: string,
  uid: string,
  departmentIds: string[],
  currentIds: string[] = []
) {
  const next = new Set(departmentIds.filter(Boolean));
  const prev = new Set(currentIds.filter(Boolean));
  return updateMemberTeams(workspaceId, uid, {
    add: [...next].filter((id) => !prev.has(id)),
    remove: [...prev].filter((id) => !next.has(id)),
  });
}

/** Makes someone a lead of a team (adding them to it first if needed), or takes the lead away. */
export async function setTeamLead(workspaceId: string, departmentId: string, uid: string, isLead: boolean) {
  const { error } = await supabase
    .from('department_members')
    .upsert(
      { workspace_id: workspaceId, department_id: departmentId, user_id: uid, is_lead: isLead },
      { onConflict: 'department_id,user_id' }
    );
  if (error) throw error;
  return true;
}

/** Hands master admin to another member. Allowed for the master admin and the CEO. */
export async function transferMasterAdmin(workspaceId: string, newMasterUid: string) {
  const { error } = await supabase.rpc('transfer_master_admin', {
    ws_id: workspaceId,
    new_master: newMasterUid,
  });
  if (error) throw error;
  return true;
}

/** Permanently deletes a workspace and everything in it. Master admin or CEO only. */
export async function deleteWorkspace(workspaceId: string) {
  // Done on the server so the AI's copies in Zilliz are removed too.
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Your session has expired. Sign in again.');

  const res = await fetch('/api/workspaces/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ workspaceId }),
  });
  let json: any = {};
  try {
    json = await res.json();
  } catch {
    // Non-JSON error page.
  }
  if (!res.ok || !json.deleted) throw new Error(json.error || 'Couldn’t delete the workspace. Try again.');
  return true;
}

export async function updateTeammateDepartment(workspaceId, uid, departmentId, currentIds: string[] = []) {
  return setTeammateDepartments(workspaceId, uid, departmentId ? [departmentId] : [], currentIds);
}

export async function getTeamMemberCount(workspaceId) {
  const { count, error } = await supabase
    .from('workspace_members')
    .select('*', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId);

  if (error) return 0;
  return count || 0;
}

export async function getAllUsersInWorkspace(workspaceId) {
  const members = await getTeamMembers(workspaceId);
  return members.map(m => ({
    // The membership row's id, so a removal can be recognised (see subscribeToWorkspacePeople).
    membershipId: m.id,
    uid: m.uid,
    name: m.name,
    firstname: m.name.split(' ')[0] || '',
    lastname: m.name.split(' ').slice(1).join(' ') || '',
    email: m.email,
    avatarUrl: m.avatarUrl || '',
    avatar_url: m.avatar_url || '',
    jobTitle: m.jobTitle,
    UsersTitle: m.jobTitle,
    role: m.role,
    departmentIds: m.departmentIds || [],
    departmentNames: m.departmentNames || [],
    departmentId: m.departmentId || null,
    departmentName: m.departmentName || null,
    leadDepartmentIds: m.leadDepartmentIds || [],
  }));
}

// ==============================================================================
// STORAGE & DEPARTMENT FILES
// ==============================================================================
export async function uploadFileToStorage(file, path) {
  const cleanPath = path.replace(/^\/+/, '');
  const { error } = await supabase.storage
    .from('department-files')
    .upload(cleanPath, file, { upsert: true });

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from('department-files')
    .getPublicUrl(cleanPath);

  return publicUrl;
}

export async function deleteFileFromStorage(path) {
  const cleanPath = path.replace(/^\/+/, '');
  const { error } = await supabase.storage
    .from('department-files')
    .remove([cleanPath]);

  if (error) throw error;
  return true;
}

export async function uploadDepartmentFile({ workspaceId, departmentId, file, description, uploaderName, uploaderId }) {
  const filePath = `${workspaceId}/${departmentId}/${Date.now()}_${file.name}`;
  const downloadUrl = await uploadFileToStorage(file, filePath);

  const { data, error } = await supabase
    .from('department_files')
    .insert({
      workspace_id: workspaceId,
      department_id: departmentId,
      file_name: file.name,
      file_description: description || '',
      file_path: filePath,
      download_url: downloadUrl,
      file_size: file.size || 0,
      mime_type: file.type || 'application/octet-stream',
      uploaded_by: uploaderId || null,
      uploader_name: uploaderName || 'Anonymous',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteDepartmentFile(fileId, filePath) {
  if (filePath) {
    try {
      await deleteFileFromStorage(filePath);
    } catch (e) {
      console.warn('Storage file deletion error:', e);
    }
  }
  return deleteOwn('department_files', fileId, 'file');
}

export async function getFiles(workspaceId, departmentId) {
  const { data, error } = await supabase
    .from('department_files')
    .select('*')
    .eq('workspace_id', workspaceId)
    .eq('department_id', departmentId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const filesMap = {};
  (data || []).forEach(row => {
    filesMap[row.id] = {
      files: [{
        file_id: row.id,
        file_name: row.file_name,
        file_description: row.file_description,
        uploaded_by: row.uploader_name,
        time: row.created_at,
        downloadURL: row.download_url,
        documentId: row.id,
      }],
    };
  });

  return filesMap;
}

// ==============================================================================
// GODSEYE CHAT
// ==============================================================================
export async function addGodsEyeChatMessage(workspaceId, uid, dateKey, message) {
  const metadata: Record<string, unknown> = {};
  if (Array.isArray(message?.sources) && message.sources.length > 0) {
    metadata.sources = message.sources;
  }
  // The documents GodsEye read for this answer. The server leaves the answer
  // out of later history if this person loses access to one of them.
  if (Array.isArray(message?.documentIds) && message.documentIds.length > 0) {
    metadata.documentIds = message.documentIds;
  }

  const { error } = await supabase
    .from('godseye_chats')
    .insert({
      workspace_id: workspaceId,
      user_id: uid,
      sender: message.sender || 'user',
      message: message.text,
      date_key: dateKey || getTodayDateKey(),
      metadata,
    });

  if (error) throw error;
  return true;
}

export async function getGodsEyeChatMessages(workspaceId, uid) {
  const data = await fetchAllRows(() =>
    supabase
      .from('godseye_chats')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('user_id', uid)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
  );

  const chatMap = {};
  (data || []).forEach(row => {
    const dKey = row.date_key || row.created_at.split('T')[0];
    if (!chatMap[dKey]) chatMap[dKey] = [];
    chatMap[dKey].push({
      id: row.id,
      sender: row.sender,
      text: row.message,
      timestamp: row.created_at,
      sources: Array.isArray(row.metadata?.sources) ? row.metadata.sources : [],
    });
  });

  return chatMap;
}

export function subscribeToGodsEyeChat(workspaceId, uid, callback, onError?: (err: unknown) => void) {
  const loader = latestOnly(
    async () => {
      const chatData = await getGodsEyeChatMessages(workspaceId, uid);
      const sortedDates = Object.keys(chatData).sort();
      const msgs = [];
      sortedDates.forEach(dateKey => {
        chatData[dateKey].forEach(msg => msgs.push(msg));
      });
      return msgs;
    },
    callback,
    'GodsEye chat messages',
    onError
  );
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(uniqueTopic(`godseye-${workspaceId}-${uid}`))
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'godseye_chats',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      fetchAll();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}

// ==============================================================================
// COMPANY OS: PROJECTS, UNIFIED ISSUES, AND ISSUE DISCUSSIONS
// ==============================================================================
export async function getProjects(workspaceId, departmentId = null) {
  let query = supabase
    .from('projects')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (departmentId) {
    query = query.eq('department_id', departmentId);
  }

  const [{ data, error }, { data: pmRows }] = await Promise.all([
    query,
    supabase
      .from('project_members')
      .select('project_id, user_id')
      .eq('workspace_id', workspaceId),
  ]);

  if (error) throw error;

  const membersByProject: Record<string, string[]> = {};
  (pmRows || []).forEach((r: any) => {
    if (!membersByProject[r.project_id]) membersByProject[r.project_id] = [];
    membersByProject[r.project_id].push(r.user_id);
  });

  return (data || []).map((p: any) => ({
    ...p,
    memberIds: membersByProject[p.id] || [],
  }));
}

export async function setProjectMembers(workspaceId, projectId, memberIds: string[]) {
  const cleanIds = Array.from(new Set((memberIds || []).filter(Boolean)));

  const { error: delError } = await supabase
    .from('project_members')
    .delete()
    .eq('workspace_id', workspaceId)
    .eq('project_id', projectId);

  if (delError) throw delError;

  if (cleanIds.length > 0) {
    const { error: insError } = await supabase
      .from('project_members')
      .insert(
        cleanIds.map((uid) => ({
          workspace_id: workspaceId,
          project_id: projectId,
          user_id: uid,
        }))
      );
    if (insError) throw insError;
  }

  return true;
}

export async function createProject({
  workspaceId,
  departmentId = null,
  name,
  description = '',
  leadId = null,
  memberIds = [],
  createdBy = null,
}) {
  const { data, error } = await supabase
    .from('projects')
    .insert({
      workspace_id: workspaceId,
      department_id: departmentId || null,
      name: name.trim(),
      description: description.trim(),
      status: 'active',
      lead_id: leadId || null,
      created_by: createdBy || null,
    })
    .select()
    .single();

  if (error) throw error;

  const initialMembers = Array.from(
    new Set([...(memberIds || []), ...(leadId ? [leadId] : [])].filter(Boolean))
  );
  if (initialMembers.length > 0) {
    await setProjectMembers(workspaceId, data.id, initialMembers);
  }

  return { ...data, memberIds: initialMembers };
}

export async function updateProject(projectId, updates) {
  const { data, error } = await supabase
    .from('projects')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', projectId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProject(projectId) {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId);

  if (error) throw error;
  return true;
}

/**
 * Members and teams of a workspace, kept live: someone joins, leaves, changes
 * role or team, or a team is added or removed. Deletes aren't filtered (see
 * trackIds): a removed membership or team is checked by id; a removed team
 * membership carries no workspace id, so any such removal reloads the members.
 */
export function subscribeToWorkspacePeople(
  workspaceId,
  onMembers: (members: any[]) => void,
  onDepartments: (departments: any[]) => void,
  onError?: (what: 'members' | 'departments', err: unknown) => void
) {
  const trackedMembers = trackIds<any[]>(onMembers, (rows) => (rows || []).map((r: any) => r.membershipId));
  const trackedDepts = trackIds<any[]>(onDepartments, (rows) => (rows || []).map((r: any) => r.id));
  const members = latestOnly(
    async () => (await getAllUsersInWorkspace(workspaceId)) || [],
    trackedMembers.callback,
    'workspace members',
    (err) => onError?.('members', err)
  );
  const depts = latestOnly(
    async () => (await getDepartments(workspaceId)) || [],
    trackedDepts.callback,
    'teams',
    (err) => onError?.('departments', err)
  );

  members.run();
  depts.run();

  const channel = supabase
    .channel(uniqueTopic(`people-${workspaceId}`))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'workspace_members', filter: `workspace_id=eq.${workspaceId}` }, () => members.run())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'department_members', filter: `workspace_id=eq.${workspaceId}` }, () => members.run())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'departments', filter: `workspace_id=eq.${workspaceId}` }, () => {
      depts.run();
      members.run();
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'workspace_members' }, (payload: any) => {
      if (trackedMembers.isKnownDelete(payload)) members.run();
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'department_members' }, () => members.run())
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'departments' }, (payload: any) => {
      if (trackedDepts.isKnownDelete(payload)) {
        depts.run();
        members.run();
      }
    })
    .subscribe();

  return () => {
    members.stop();
    depts.stop();
    supabase.removeChannel(channel);
  };
}

export function subscribeToWorkspaceProjects(workspaceId, callback) {
  const tracked = trackIds<any[]>(callback, (rows) => (rows || []).map((r: any) => r.id));
  const loader = latestOnly(() => getProjects(workspaceId), tracked.callback, 'projects');
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(uniqueTopic(`projects-${workspaceId}`))
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'projects',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      fetchAll();
    })
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'project_members',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      fetchAll();
    })
    // Deletes aren't filtered (see trackIds). A deleted project is checked by id;
    // a removed membership row carries no project id, so any removal reloads.
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'projects' }, (payload: any) => {
      if (tracked.isKnownDelete(payload)) fetchAll();
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'project_members' }, () => {
      fetchAll();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}

export async function getIssues(workspaceId, filters: {
  issueType?: string;
  projectId?: string;
  departmentId?: string;
  assigneeId?: string;
  status?: string;
} = {}) {
  return fetchAllRows(() => {
    let query = supabase
      .from('issues')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false });

    if (filters.issueType && filters.issueType !== 'all') {
      query = query.eq('issue_type', filters.issueType);
    }
    if (filters.projectId && filters.projectId !== 'all') {
      query = query.eq('project_id', filters.projectId);
    }
    if (filters.departmentId && filters.departmentId !== 'all') {
      query = query.eq('department_id', filters.departmentId);
    }
    if (filters.assigneeId && filters.assigneeId !== 'all') {
      query = query.eq('assignee_id', filters.assigneeId);
    }
    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    return query;
  });
}

export async function createIssue({
  workspaceId,
  departmentId = null,
  projectId = null,
  title,
  description = '',
  issueType = 'feature',
  status = 'todo',
  priority = 'medium',
  severity = null,
  errorSnippet = '',
  assigneeId = null,
  reporterId = null,
  dueDate = null,
  needsReview = false,
}: {
  workspaceId: string;
  departmentId?: string | null;
  projectId?: string | null;
  title: string;
  description?: string;
  issueType?: string;
  status?: string;
  priority?: string;
  severity?: string | null;
  errorSnippet?: string;
  assigneeId?: string | null;
  reporterId?: string | null;
  dueDate?: string | null;
  /** The creator checks the work before it counts as finished (migration 62). */
  needsReview?: boolean;
}) {
  const { data, error } = await supabase
    .from('issues')
    .insert({
      issue_key: null, // assigned by the database (assign_issue_key trigger)
      workspace_id: workspaceId,
      department_id: departmentId || null,
      project_id: projectId || null,
      title: title.trim(),
      description: description.trim(),
      issue_type: issueType,
      status,
      priority,
      severity: issueType === 'bug' ? (severity || 'high') : null,
      error_snippet: errorSnippet || '',
      assignee_id: assigneeId || null,
      reporter_id: reporterId || null,
      due_date: dueDate || null,
      // Only sent when ticked, and never for a task you give yourself.
      ...(needsReview && assigneeId && assigneeId !== reporterId ? { needs_review: true } : {}),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateIssue(issueId, updates) {
  const { data, error } = await supabase
    .from('issues')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', issueId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Only the person who created a row can delete it (migration 28). The database
 * then removes nothing instead of failing, so check that a row went.
 */
async function deleteOwn(table: string, id: string, what: string) {
  const { data, error } = await supabase.from(table).delete().eq('id', id).select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error(`Only the person who created this ${what} can delete it.`);
  return true;
}

export async function deleteIssue(issueId) {
  return deleteOwn('issues', issueId, 'task');
}

export async function deleteIssueComment(commentId: string) {
  return deleteOwn('issue_comments', commentId, 'comment');
}

export async function deleteChatMessage(messageId: string, table: 'chat_messages' | 'direct_messages' = 'chat_messages') {
  return deleteOwn(table, messageId, 'message');
}

/**
 * Own comments and messages can be edited for 5 minutes after posting
 * (migration 29). Outside that, or for someone else's, nothing is updated.
 */
async function editOwn(table: string, id: string, patch: Record<string, string>, what: string) {
  const { data, error } = await supabase.from(table).update(patch).eq('id', id).select('*');
  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error(`A ${what} can only be edited by the person who wrote it, within 5 minutes of posting.`);
  }
  return data[0];
}

export async function editIssueComment(commentId: string, body: string) {
  return editOwn('issue_comments', commentId, { body: body.trim() }, 'comment');
}

export async function editChatMessage(messageId: string, message: string, table: 'chat_messages' | 'direct_messages' = 'chat_messages') {
  return editOwn(table, messageId, { message: message.trim() }, 'message');
}

// ==============================================================================
// INBOX: private conversations between two people (migration 61)
// ==============================================================================

export type InboxConversation = {
  id: string;
  otherUserId: string;
  createdAt: string;
  lastMessage: string | null;
  lastSenderId: string | null;
  lastAt: string | null;
  unread: number;
};

/** Your conversations, newest first, with the last message and how many are new. */
export async function getDirectInbox(workspaceId: string): Promise<InboxConversation[]> {
  // GET (the function only reads): the client then retries a dropped connection.
  const { data, error } = await supabase.rpc('direct_inbox', { p_workspace_id: workspaceId }, { get: true });
  if (error) throw error;
  return (data || []).map((row: any) => ({
    id: String(row.conversation_id),
    otherUserId: String(row.other_user_id),
    createdAt: row.created_at,
    lastMessage: row.last_message ?? null,
    lastSenderId: row.last_sender_id ?? null,
    lastAt: row.last_at ?? null,
    unread: Number(row.unread) || 0,
  }));
}

/** Opens your conversation with this person, creating it the first time. Returns its id. */
export async function startDirectConversation(workspaceId: string, otherUserId: string): Promise<string> {
  const { data, error } = await supabase.rpc('start_direct_conversation', { p_workspace_id: workspaceId, p_other: otherUserId });
  if (error) throw error;
  return String(data);
}

/**
 * Calls back when anything changes in your conversations: a new message, an
 * edit, a delete, or a new conversation. The database only sends you the
 * rows of your own conversations.
 */
export function subscribeToDirectInbox(workspaceId: string, onChange: (row: any) => void) {
  const channel = supabase
    .channel(uniqueTopic(`inbox-${workspaceId}`))
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages', filter: `workspace_id=eq.${workspaceId}` }, (p: any) =>
      onChange(p?.new)
    )
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'direct_messages', filter: `workspace_id=eq.${workspaceId}` }, (p: any) =>
      onChange(p?.new)
    )
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'direct_messages' }, (p: any) => onChange(p?.old))
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_conversations', filter: `workspace_id=eq.${workspaceId}` }, (p: any) =>
      onChange(p?.new)
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToWorkspaceIssues(workspaceId, callback) {
  const tracked = trackIds<any[]>(callback, (rows) => (rows || []).map((r: any) => r.id));
  const loader = latestOnly(() => getIssues(workspaceId), tracked.callback, 'issues');
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(uniqueTopic(`issues-${workspaceId}`))
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'issues',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      fetchAll();
    })
    .on('postgres_changes', {
      event: 'UPDATE',
      schema: 'public',
      table: 'issues',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      fetchAll();
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'issues' }, (payload: any) => {
      if (tracked.isKnownDelete(payload)) fetchAll();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}

export async function getIssueComments(issueId) {
  const { data, error } = await supabase
    .from('issue_comments')
    .select('*')
    .eq('issue_id', issueId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function addIssueComment({
  workspaceId,
  issueId,
  authorId,
  authorName,
  authorTitle = 'Member',
  body,
  replyToId = null,
}: {
  workspaceId: string;
  issueId: string;
  authorId?: string | null;
  authorName?: string;
  authorTitle?: string;
  body: string;
  /** The comment this one answers, if it's a reply. */
  replyToId?: string | null;
}) {
  const { data, error } = await supabase
    .from('issue_comments')
    .insert({
      workspace_id: workspaceId,
      issue_id: issueId,
      author_id: authorId || null,
      author_name: authorName || 'Member',
      author_title: authorTitle || 'Member',
      body: body.trim(),
      ...(replyToId ? { reply_to_id: replyToId } : {}),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export function subscribeToIssueComments(issueId, callback, onError?: (err: unknown) => void) {
  const knownIds = new Set<string>();
  const loader = latestOnly(
    () => getIssueComments(issueId),
    (rows) => {
      knownIds.clear();
      (rows || []).forEach((c: any) => knownIds.add(c.id));
      callback(rows);
    },
    'issue comments',
    onError
  );
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(uniqueTopic(`issue-comments-${issueId}`))
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'issue_comments',
      filter: `issue_id=eq.${issueId}`,
    }, () => {
      fetchAll();
    })
    // Delete events can't be filtered by task; reload only if it was here.
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'issue_comments' }, (payload: any) => {
      if (payload?.old?.id && knownIds.has(payload.old.id)) fetchAll();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}

// ==============================================================================
// WORKSPACE INVITATIONS (pending, accepted, rejected, revoked)
// ==============================================================================
export async function createInvitation({
  workspaceId,
  email,
  jobTitle = 'Employee',
  role = 'member',
  departmentId = null,
  departmentIds = [],
  leadDepartmentIds = [],
  invitedBy = null,
}: {
  workspaceId: string;
  email: string;
  jobTitle?: string;
  role?: string;
  departmentId?: string | null;
  departmentIds?: string[];
  /** Teams the person will lead once they join (they also join these teams). */
  leadDepartmentIds?: string[];
  invitedBy?: string | null;
}) {
  const cleanLeadIds = Array.from(new Set((leadDepartmentIds || []).filter(Boolean)));
  const cleanDeptIds = Array.from(
    new Set([...(departmentIds || []), ...(departmentId ? [departmentId] : []), ...cleanLeadIds].filter(Boolean))
  );

  const allowedRole = role === 'ceo' ? 'ceo' : role === 'admin' ? 'admin' : 'member';

  const { data, error } = await supabase
    .from('workspace_invitations')
    .insert({
      workspace_id: workspaceId,
      email: email.trim().toLowerCase(),
      job_title: jobTitle.trim() || 'Employee',
      role: allowedRole,
      department_id: cleanDeptIds[0] || null,
      department_ids: cleanDeptIds,
      ...(cleanLeadIds.length > 0 ? { lead_department_ids: cleanLeadIds } : {}),
      // The database replaces this with a random token (see trg_set_invitation_token).
      token: 'pending',
      status: 'pending',
      invited_by: invitedBy || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getWorkspaceInvitations(workspaceId) {
  const { data, error } = await supabase
    .from('workspace_invitations')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export function subscribeToWorkspaceInvitations(workspaceId, callback) {
  const loader = latestOnly(() => getWorkspaceInvitations(workspaceId), callback, 'invitations');
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(uniqueTopic(`invitations-${workspaceId}`))
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'workspace_invitations',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      fetchAll();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}

export async function respondToInvitation(token: string, status: 'accepted' | 'rejected') {
  const { data, error } = await supabase.rpc('respond_to_invitation', {
    invite_token: token,
    next_status: status,
  });

  if (error) throw error;
  return !!data;
}

export type InviteEmailOutcome =
  | { status: 'sent' }
  | { status: 'email-off' }
  | { status: 'failed'; error: string };

/**
 * Emails an invitation that already exists. The server reads the recipient
 * and link from the stored invitation; only the wording comes from here.
 * {name}, {Position} and {workspace} in the subject or body are filled in per person.
 */
export async function sendInvitationEmail(
  invitationId: string,
  wording: { subject?: string; body?: string } = {}
): Promise<InviteEmailOutcome> {
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) return { status: 'failed', error: 'Your session has expired. Sign in again.' };

  const res = await fetch('/api/send-invite', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ invitationId, subject: wording.subject, body: wording.body }),
  });
  let json: any = {};
  try {
    json = await res.json();
  } catch {
    // Non-JSON error page.
  }
  if (res.ok && json.sent) return { status: 'sent' };
  if (res.ok && json.smtpConfigured === false) return { status: 'email-off' };
  return { status: 'failed', error: json.error || `Email could not be sent (${res.status}).` };
}

export function buildInviteLink(token: string) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/auth/signup?token=${encodeURIComponent(token)}`;
}

export type InvitationPreview = {
  workspaceId: string;
  workspaceName: string;
  email: string;
  jobTitle: string;
  role: 'ceo' | 'admin' | 'member';
  status: string;
  expired: boolean;
};

/** Reads the public details of an invitation. Returns null if the token is unknown. */
export async function getInvitationPreview(token: string): Promise<InvitationPreview | null> {
  const { data, error } = await supabase.rpc('get_invitation_preview', { invite_token: token });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  return {
    workspaceId: row.workspace_id,
    workspaceName: row.workspace_name,
    email: row.email,
    jobTitle: row.job_title,
    role: row.role === 'ceo' || row.role === 'admin' ? row.role : 'member',
    status: row.status,
    expired: !!row.expired,
  };
}

/**
 * Accepts an invitation for the signed-in user. The workspace, role and teams
 * come only from the invitation stored in the database. Returns the workspace id.
 */
export async function acceptWorkspaceInvitation(token: string): Promise<string> {
  const { data, error } = await supabase.rpc('accept_workspace_invitation', {
    invite_token: token,
  });

  if (error) throw error;
  return data as string;
}

export async function revokeInvitation(invitationId: string) {
  const { data, error } = await supabase
    .from('workspace_invitations')
    .update({ status: 'revoked', responded_at: new Date().toISOString() })
    .eq('id', invitationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==============================================================================
// EOD REPORTS (END-OF-DAY PROGRESS UPDATES)
// ==============================================================================
export async function submitEodReport({
  workspaceId,
  userId,
  departmentId = null,
  reportDate,
  doneSummary,
  nextSummary = '',
  blockers = '',
  mood = 'on_track',
}: {
  workspaceId: string;
  userId: string;
  departmentId?: string | null;
  reportDate?: string;
  doneSummary: string;
  nextSummary?: string;
  blockers?: string;
  mood?: 'on_track' | 'at_risk' | 'blocked';
}) {
  const dateStr = reportDate || localDate(resolveTimeZone());
  const { data, error } = await supabase
    .from('eod_reports')
    .upsert(
      {
        workspace_id: workspaceId,
        user_id: userId,
        department_id: departmentId || null,
        report_date: dateStr,
        done_summary: doneSummary.trim(),
        next_summary: nextSummary.trim(),
        blockers: blockers.trim(),
        mood,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'workspace_id,user_id,report_date' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteEodReport(reportId: string) {
  const { error } = await supabase
    .from('eod_reports')
    .delete()
    .eq('id', reportId);

  if (error) throw error;
  return true;
}

export async function getWorkspaceEodReports(workspaceId: string) {
  const { data, error } = await supabase
    .from('eod_reports')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('report_date', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('Error fetching EOD reports:', error);
    return [];
  }
  return data || [];
}

/** A report row with the projects its author ticked, as `projectIds`. */
function withProjectIds(row: any) {
  const { eod_report_projects, ...rest } = row || {};
  return { ...rest, projectIds: (eod_report_projects || []).map((x: any) => x.project_id) };
}

/**
 * The projects a report was about: replaces the ticks on one report.
 * The database lets authors tick only projects they're on (managers: any).
 */
export async function setEodReportProjects(workspaceId: string, reportId: string, projectIds: string[]) {
  const wanted = Array.from(new Set(projectIds.filter(Boolean)));
  const { data: current, error: readError } = await supabase
    .from('eod_report_projects')
    .select('project_id')
    .eq('report_id', reportId);
  if (readError) throw readError;
  const have = new Set((current || []).map((r: any) => r.project_id));
  const remove = Array.from(have).filter((id) => !wanted.includes(id as string));
  const add = wanted.filter((id) => !have.has(id));
  if (remove.length > 0) {
    const { error } = await supabase.from('eod_report_projects').delete().eq('report_id', reportId).in('project_id', remove);
    if (error) throw error;
  }
  if (add.length > 0) {
    const { error } = await supabase
      .from('eod_report_projects')
      .insert(add.map((projectId) => ({ workspace_id: workspaceId, report_id: reportId, project_id: projectId })));
    if (error) throw error;
  }
  return wanted;
}

/** EOD reports with report_date between `from` and `to` (YYYY-MM-DD, inclusive). */
export async function getEodReportsBetween(workspaceId: string, from: string, to: string) {
  const { data, error } = await supabase
    .from('eod_reports')
    .select('*, eod_report_projects(project_id)')
    .eq('workspace_id', workspaceId)
    .gte('report_date', from)
    .lte('report_date', to)
    .order('report_date', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching EOD reports for date range:', error);
    throw error;
  }
  return (data || []).map(withProjectIds);
}

/** One report you can read, with its ticked projects, or null. */
export async function getEodReportById(reportId: string) {
  const { data, error } = await supabase
    .from('eod_reports')
    .select('*, eod_report_projects(project_id)')
    .eq('id', reportId)
    .maybeSingle();
  if (error || !data) return null;
  return withProjectIds(data);
}

/**
 * The most recent report date before `beforeDate` (YYYY-MM-DD) that this person
 * can see, or null. With `userId`, only that person's own reports count.
 */
export async function getLatestEodReportDate(workspaceId: string, beforeDate: string, userId?: string): Promise<string | null> {
  let query = supabase
    .from('eod_reports')
    .select('report_date')
    .eq('workspace_id', workspaceId)
    .lt('report_date', beforeDate);
  if (userId) query = query.eq('user_id', userId);
  const { data, error } = await query
    .order('report_date', { ascending: false })
    .limit(1);
  if (error) return null;
  return data?.[0]?.report_date || null;
}

/**
 * What reviewers last asked to change, per task: the newest "Changes asked: …"
 * comment of each task given. For the owner's Home row.
 */
/** Each task's latest comment that starts with `prefix` ("Changes asked: ", "Blocked: "), without the prefix. */
export async function getCommentNotes(issueIds: string[], prefix: string): Promise<Record<string, string>> {
  if (issueIds.length === 0) return {};
  const { data, error } = await supabase
    .from('issue_comments')
    .select('issue_id, body, created_at')
    .in('issue_id', issueIds)
    .like('body', `${prefix.replace(/[%_\\]/g, (c) => `\\${c}`)}%`)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  const out: Record<string, string> = {};
  for (const row of data || []) {
    if (out[row.issue_id]) continue;
    const words = String(row.body || '').slice(prefix.length).trim();
    if (words) out[row.issue_id] = words;
  }
  return out;
}

export const getChangesAskedNotes = (issueIds: string[]) => getCommentNotes(issueIds, 'Changes asked: ');

/** One task's status changes, oldest first: for its review history. */
export async function getTaskStatusHistory(issueId: string) {
  const { data, error } = await supabase
    .from('issue_status_events')
    .select('from_status, to_status, actor_id, created_at')
    .eq('issue_id', issueId)
    .order('created_at', { ascending: true })
    .limit(200);
  if (error) throw error;
  return data || [];
}

/** Status changes since `sinceIso`, newest first (needs migration 23). */
export async function getIssueStatusEvents(workspaceId: string, sinceIso: string, untilIso?: string) {
  let query = supabase
    .from('issue_status_events')
    .select('*')
    .eq('workspace_id', workspaceId)
    .gte('created_at', sinceIso);
  if (untilIso) query = query.lt('created_at', untilIso);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(1000);

  if (error) {
    console.error('Error fetching issue status history:', error);
    return [];
  }
  return data || [];
}

export function subscribeToWorkspaceEodReports(workspaceId: string, callback: (reports: any[]) => void) {
  const tracked = trackIds<any[]>(callback, (rows) => (rows || []).map((r: any) => r.id));
  const loader = latestOnly(() => getWorkspaceEodReports(workspaceId), tracked.callback, 'EOD reports');
  const fetchReports = loader.run;
  fetchReports();

  const channel = supabase
    .channel(uniqueTopic(`eod-reports-${workspaceId}`))
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'eod_reports',
        filter: `workspace_id=eq.${workspaceId}`,
      },
      () => {
        fetchReports();
      }
    )
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'eod_reports' }, (payload: any) => {
      if (tracked.isKnownDelete(payload)) fetchReports();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}

// ==============================================================================
// IN-APP NOTIFICATIONS
// ==============================================================================
export async function createNotification({
  workspaceId,
  userId,
  actorId = null,
  type,
  title,
  body = '',
  targetView = 'issues',
  targetId = null,
}: {
  workspaceId: string;
  userId: string;
  actorId?: string | null;
  type: string;
  title: string;
  body?: string;
  targetView?: string;
  targetId?: string | null;
}) {
  if (!workspaceId || !userId || (actorId && userId === actorId)) return null;
  const { error } = await supabase
    .from('notifications')
    .insert({
      workspace_id: workspaceId,
      user_id: userId,
      actor_id: actorId || null,
      type,
      title,
      body,
      target_view: targetView,
      target_id: targetId || null,
    });

  if (error) {
    console.warn('Notification insert warning:', error);
    return null;
  }
  return true;
}

export async function createNotificationsForMentions({
  workspaceId,
  text,
  actorId,
  actorName,
  members,
  targetView,
  targetId = null,
  contextLabel,
}: {
  workspaceId: string;
  text: string;
  actorId?: string | null;
  actorName: string;
  members: any[];
  targetView: string;
  targetId?: string | null;
  contextLabel: string;
}): Promise<string[]> {
  if (!workspaceId || !text || !members?.length) return [];
  const lowerText = text.toLowerCase();
  const notifiedIds: string[] = [];

  for (const m of members) {
    if (!m?.uid || (actorId && m.uid === actorId)) continue;
    const name = (m.name || '').trim();
    const email = (m.email || '').trim();
    const mentionedByName = name && lowerText.includes(`@${name.toLowerCase()}`);
    const mentionedByEmail = email && lowerText.includes(`@${email.toLowerCase()}`);
    if (mentionedByName || mentionedByEmail) {
      notifiedIds.push(m.uid);
      await createNotification({
        workspaceId,
        userId: m.uid,
        actorId,
        type: 'mention',
        title: `${actorName} mentioned you in ${contextLabel}`,
        body: text.length > 140 ? `${text.slice(0, 140)}...` : text,
        targetView,
        targetId,
      });
    }
  }
  return notifiedIds;
}

export async function getWorkspaceNotifications(workspaceId: string, userId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('workspace_id', workspaceId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(60);

  if (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
  return data || [];
}

/** Exact unread count (the list itself is capped at 60 rows). */
export async function getUnreadNotificationCount(workspaceId: string, userId: string) {
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId)
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) {
    console.error('Error counting unread notifications:', error);
    return null;
  }
  return count ?? 0;
}

export function subscribeToNotifications(
  workspaceId: string,
  userId: string,
  callback: (items: any[]) => void
) {
  const tracked = trackIds<any[]>(callback, (rows) => (rows || []).map((r: any) => r.id));
  const loader = latestOnly(() => getWorkspaceNotifications(workspaceId, userId), tracked.callback, 'notifications');
  const fetchItems = loader.run;
  fetchItems();

  const channel = supabase
    .channel(uniqueTopic(`notifications-${workspaceId}-${userId}`))
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      () => {
        fetchItems();
      }
    )
    // Removed when their task is deleted; deletes can't be filtered by user.
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notifications' }, (payload: any) => {
      if (tracked.isKnownDelete(payload)) fetchItems();
    })
    .subscribe();

  return () => {
    loader.stop();
    supabase.removeChannel(channel);
  };
}

export async function markNotificationRead(notificationId: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);

  if (error) throw error;
  return true;
}

export async function markAllNotificationsRead(workspaceId: string, userId: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('workspace_id', workspaceId)
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) throw error;
  return true;
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export type SearchRow = {
  kind: 'task' | 'comment' | 'message' | 'report' | 'doc';
  id: string;
  title: string | null;
  /** The matching passage; matched words sit between  and . */
  snippet: string | null;
  issue_id: string | null;
  department_id: string | null;
  project_id: string | null;
  user_id: string | null;
  status: string | null;
  ref_at: string | null;
  score: number;
};

/**
 * Words inside tasks, comments, messages, reports and docs. Runs as the person
 * searching, so it finds only what they can already open.
 */
export async function searchWorkspace(
  workspaceId: string,
  text: string,
  filters: { kinds?: string[]; status?: string[]; issueType?: string; assignee?: string; department?: string; project?: string; since?: string } = {}
): Promise<SearchRow[]> {
  const { data, error } = await supabase.rpc('search_workspace', {
    p_workspace_id: workspaceId,
    p_query: text,
    p_kinds: filters.kinds || null,
    p_status: filters.status || null,
    p_issue_type: filters.issueType || null,
    p_assignee: filters.assignee || null,
    p_department: filters.department || null,
    p_project: filters.project || null,
    p_since: filters.since || null,
  });
  if (error) throw error;
  return (data || []) as SearchRow[];
}

/** A search that found nothing: only its words, not who searched. */
export async function recordSearchMiss(workspaceId: string, query: string) {
  const q = query.trim().slice(0, 200);
  if (q.length < 2) return;
  await supabase.from('search_misses').insert({ workspace_id: workspaceId, query: q });
}

/**
 * Close in meaning ("payment problem" finds "checkout failing"). Goes through the
 * app's server, which turns the words into a vector; the database search still
 * runs as the person searching. Empty when it's not available.
 */
export async function searchWorkspaceMeaning(
  workspaceId: string,
  text: string,
  filters: Record<string, unknown> = {},
  signal?: AbortSignal
): Promise<SearchRow[]> {
  // The search-embed Edge Function turns the words into a gte-small vector and
  // searches as the signed-in person, so their access rules still apply.
  const { data, error } = await supabase.functions.invoke('search-embed', {
    body: { mode: 'query', workspaceId, text, filters },
    signal,
  });
  if (error || !data) return [];
  return (data.rows || []) as SearchRow[];
}

/**
 * How close the words are in meaning to each intent's example questions (search's sections).
 * Only the words and the examples are read, no company data. Null when it's not available.
 */
export async function scoreSearchMeaning(
  text: string,
  intents: { id: string; examples: string[] }[],
  signal?: AbortSignal
): Promise<{ id: string; score: number }[] | null> {
  const { data, error } = await supabase.functions.invoke('search-embed', {
    body: { mode: 'intent', text, intents },
    signal,
  });
  // Still working out the examples' vectors (just after a change): not an answer yet.
  if (error || !data || data.unavailable || data.warming || !Array.isArray(data.scores)) return null;
  return data.scores as { id: string; score: number }[];
}

/** Searches that found nothing, newest first (admins only; others get none). */
export async function getSearchMisses(workspaceId: string, sinceDays = 30): Promise<{ query: string; created_at: string }[]> {
  const since = new Date(Date.now() - sinceDays * 86400000).toISOString();
  const { data, error } = await supabase
    .from('search_misses')
    .select('query, created_at')
    .eq('workspace_id', workspaceId)
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return data || [];
}

/** Where a task is mentioned by its key (#CEO-101): messages, other tasks' comments, daily reports. Newest first; only what you may see. */
export type IssueMention = {
  kind: 'message' | 'comment' | 'report';
  id: string;
  title: string | null;
  snippet: string | null;
  issue_id: string | null;
  department_id: string | null;
  project_id: string | null;
  user_id: string | null;
  status: string | null;
  ref_at: string | null;
};

export async function getIssueMentions(issueId: string): Promise<IssueMention[]> {
  const { data, error } = await supabase.rpc('issue_mentions', { p_issue_id: issueId });
  if (error) throw error;
  return (data || []) as IssueMention[];
}

/**
 * Change your own name. The profile row is the source everyone else reads;
 * a failed save throws (unlike updateProfile), so the screen never claims it
 * worked. The sign-in record's copy is updated after, best effort.
 */
export async function updateMyName(userId: string, firstName: string, lastName: string) {
  const first = firstName.trim();
  const last = lastName.trim();
  if (!first) throw new Error('Enter your first name.');
  const { data, error } = await supabase
    .from('profiles')
    .update({ first_name: first, last_name: last, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('Your profile wasn’t found. Sign out and in, then try again.');
  const full = `${first} ${last}`.trim();
  try {
    await supabase.auth.updateUser({ data: { first_name: first, last_name: last, name: full, full_name: full } });
  } catch (err) {
    console.warn('Name saved; the sign-in record still has the old one.', err);
  }
  return { firstName: first, lastName: last, name: full };
}

// --- Personal to-dos ---------------------------------------------------------------
// Each person's own list. The database lets only the owner read or change a
// to-do (migration 55); nothing here reads anyone else's.

export type PersonalTodo = {
  id: string;
  workspace_id: string;
  user_id: string;
  issue_id: string | null;
  title: string;
  due_date: string | null;
  done_at: string | null;
  created_at: string;
};

export async function getMyTodos(workspaceId: string, userId: string): Promise<PersonalTodo[]> {
  const { data, error } = await supabase
    .from('personal_todos')
    .select('id, workspace_id, user_id, issue_id, title, due_date, done_at, created_at')
    .eq('workspace_id', workspaceId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []) as PersonalTodo[];
}

export async function addMyTodo(input: { workspaceId: string; userId: string; title: string; dueDate?: string | null; issueId?: string | null }): Promise<PersonalTodo> {
  const { data, error } = await supabase
    .from('personal_todos')
    .insert({
      workspace_id: input.workspaceId,
      user_id: input.userId,
      title: input.title.trim(),
      due_date: input.dueDate || null,
      issue_id: input.issueId || null,
    })
    .select('id, workspace_id, user_id, issue_id, title, due_date, done_at, created_at')
    .single();
  if (error) throw error;
  return data as PersonalTodo;
}

export async function updateMyTodo(id: string, patch: { title?: string; due_date?: string | null; done_at?: string | null; issue_id?: string | null }) {
  const { error } = await supabase.from('personal_todos').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteMyTodo(id: string) {
  const { error } = await supabase.from('personal_todos').delete().eq('id', id);
  if (error) throw error;
}

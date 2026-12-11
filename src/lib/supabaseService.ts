'use client';

import { supabase } from './supabaseClient';

// Helper to format Date into YYYY-MM-DD
export const getTodayDateKey = () => new Date().toISOString().split('T')[0];

// ==============================================================================
// AUTH & USERS
// ==============================================================================

export async function signOutUser() {
  const { error } = await supabase.auth.signOut();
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
function latestOnly<T>(
  load: () => Promise<T>,
  deliver: (data: T) => void,
  label: string,
  onError?: (err: unknown) => void
) {
  let active = true;
  let latest = 0;
  const run = async () => {
    const requestId = ++latest;
    try {
      const data = await load();
      if (active && requestId === latest) deliver(data);
    } catch (err) {
      if (active && requestId === latest) {
        console.error(`Error fetching ${label}:`, err);
        onError?.(err);
      }
    }
  };
  return {
    run,
    stop: () => {
      active = false;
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
      }, { onConflict: 'id' });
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
    .single();

  if (error) throw error;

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
    .channel(`departments-${workspaceId}`)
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
    .channel(`user-workspaces-${userId}`)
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
export async function addChatMessage(workspaceId, channelTarget, dateKey, message) {
  const isProject = typeof channelTarget === 'object' && channelTarget?.projectId;
  const departmentId = typeof channelTarget === 'object' ? (channelTarget?.departmentId || null) : channelTarget;
  const projectId = isProject ? channelTarget.projectId : null;

  const { error } = await supabase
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
    });

  if (error) throw error;
  return true;
}

export async function getChatMessages(workspaceId, channelTarget) {
  const isProject = typeof channelTarget === 'object' && channelTarget?.projectId;
  const departmentId = typeof channelTarget === 'object' ? channelTarget?.departmentId : channelTarget;

  let query = supabase
    .from('chat_messages')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });

  if (isProject) {
    query = query.eq('project_id', channelTarget.projectId);
  } else {
    query = query.eq('department_id', departmentId);
  }

  const { data, error } = await query;
  if (error) throw error;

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
    });
  });

  return chatData;
}

export function subscribeToChannelChat(workspaceId, channelTarget, callback) {
  const isProject = typeof channelTarget === 'object' && channelTarget?.projectId;
  const targetId = isProject ? channelTarget.projectId : (typeof channelTarget === 'object' ? channelTarget?.departmentId : channelTarget);
  const filterCol = isProject ? 'project_id' : 'department_id';

  const loader = latestOnly(() => getChatMessages(workspaceId, channelTarget), callback, 'chat messages');
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(`chat-${filterCol}-${targetId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'chat_messages',
      filter: `${filterCol}=eq.${targetId}`,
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


export function subscribeToDepartmentChat(workspaceId, departmentId, callback) {
  return subscribeToChannelChat(workspaceId, { departmentId }, callback);
}

// ==============================================================================
// DAILY TASKS
// ==============================================================================
export async function addDailyTask(workspaceId, departmentId, dateKey, taskData) {
  const { error } = await supabase
    .from('daily_tasks')
    .insert({
      id: taskData.id ? String(taskData.id).match(/^[0-9a-fA-F-]{36}$/) ? taskData.id : undefined : undefined,
      workspace_id: workspaceId,
      department_id: departmentId === 'personal' ? null : departmentId,
      user_id: taskData.uid,
      user_name: taskData.user || 'Member',
      user_title: taskData.title || 'Member',
      text: taskData.text,
      completed: taskData.completed || false,
      finish_date: taskData.finishDate || null,
      date_key: dateKey || getTodayDateKey(),
    });

  if (error) throw error;
  return true;
}

export async function addUserDailyTask(uid, workspaceId, departmentId, taskData) {
  return addDailyTask(workspaceId, departmentId, getTodayDateKey(), { ...taskData, uid });
}

export async function updateDailyTaskCompletion(workspaceId, departmentId, dateKey, taskId, completed) {
  const { error } = await supabase
    .from('daily_tasks')
    .update({ completed, updated_at: new Date().toISOString() })
    .eq('id', taskId);

  if (error) throw error;
  return true;
}

export async function updateUserDailyTaskCompletion(uid, workspaceId, departmentId, dateKey, taskId, completed) {
  return updateDailyTaskCompletion(workspaceId, departmentId, dateKey, taskId, completed);
}

export async function deleteDailyTask(workspaceId, departmentId, dateKey, taskId) {
  const { error } = await supabase
    .from('daily_tasks')
    .delete()
    .eq('id', taskId);

  if (error) throw error;
  return true;
}

export async function getUserDailyTasks(userId, workspaceId) {
  const { data, error } = await supabase
    .from('daily_tasks')
    .select('*')
    .eq('user_id', userId)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });

  if (error) throw error;

  const tasksData = {};
  (data || []).forEach(row => {
    const dKey = row.date_key || row.created_at.split('T')[0];
    if (!tasksData[dKey]) tasksData[dKey] = [];
    tasksData[dKey].push({
      id: row.id,
      text: row.text,
      completed: row.completed,
      user: row.user_name,
      uid: row.user_id,
      title: row.user_title,
      finishDate: row.finish_date,
      departmentId: row.department_id || 'personal',
      timestamp: row.created_at,
    });
  });

  return tasksData;
}

export function subscribeToDailyTasks(workspaceId, departmentId, callback) {
  const channel = supabase
    .channel(`daily-tasks-${workspaceId}-${departmentId || 'all'}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'daily_tasks',
      filter: `workspace_id=eq.${workspaceId}`,
    }, () => {
      callback();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
// ==============================================================================




export function subscribeToUserDailyTasks(userId, workspaceId, callback) {
  const loader = latestOnly(() => getUserDailyTasks(userId, workspaceId), callback, 'user daily tasks');
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(`user-daily-tasks-${userId}-${workspaceId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'daily_tasks',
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




export async function getDailyTasks(workspaceId, departmentId) {
  let query = supabase
    .from('daily_tasks')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });

  if (departmentId && departmentId !== 'personal') {
    query = query.eq('department_id', departmentId);
  }

  const { data, error } = await query;
  if (error) throw error;

  const tasksData = {};
  (data || []).forEach(row => {
    const dKey = row.date_key || row.created_at.split('T')[0];
    if (!tasksData[dKey]) tasksData[dKey] = [];
    tasksData[dKey].push({
      id: row.id,
      text: row.text,
      completed: row.completed,
      user: row.user_name,
      uid: row.user_id,
      title: row.user_title,
      finishDate: row.finish_date,
      departmentId: row.department_id || 'personal',
      timestamp: row.created_at,
    });
  });

  return tasksData;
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
    const joinedDepts = userDeptsMap[row.user_id] || [];
    if (joinedDepts.length === 0 && row.department_id) {
      joinedDepts.push({
        id: row.department_id,
        name: (row.departments as any)?.name || 'Team',
      });
    }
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
  const { error, count } = await supabase
    .from('workspaces')
    .delete({ count: 'exact' })
    .eq('id', workspaceId);
  if (error) throw error;
  if (!count) throw new Error('Only the master admin or the CEO can delete this workspace.');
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
  const { error } = await supabase
    .from('department_files')
    .delete()
    .eq('id', fileId);

  if (error) throw error;
  return true;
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
  const metadata =
    Array.isArray(message?.sources) && message.sources.length > 0
      ? { sources: message.sources }
      : {};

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
  const { data, error } = await supabase
    .from('godseye_chats')
    .select('*')
    .eq('workspace_id', workspaceId)
    .eq('user_id', uid)
    .order('created_at', { ascending: true });

  if (error) throw error;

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

export function subscribeToGodsEyeChat(workspaceId, uid, callback) {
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
    'GodsEye chat messages'
  );
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(`godseye-${workspaceId}-${uid}`)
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

export function subscribeToWorkspaceProjects(workspaceId, callback) {
  const loader = latestOnly(() => getProjects(workspaceId), callback, 'projects');
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(`projects-${workspaceId}`)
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
  let query = supabase
    .from('issues')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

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

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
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
}) {
  const { count } = await supabase
    .from('issues')
    .select('*', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId);

  const prefix = issueType === 'bug' ? 'ERR' : 'CEO';
  const issueKey = `${prefix}-${(count || 0) + 101}`;

  const { data, error } = await supabase
    .from('issues')
    .insert({
      issue_key: issueKey,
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

export async function deleteIssue(issueId) {
  const { error } = await supabase
    .from('issues')
    .delete()
    .eq('id', issueId);

  if (error) throw error;
  return true;
}

export function subscribeToWorkspaceIssues(workspaceId, callback) {
  const loader = latestOnly(() => getIssues(workspaceId), callback, 'issues');
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(`issues-${workspaceId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'issues',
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
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export function subscribeToIssueComments(issueId, callback, onError?: (err: unknown) => void) {
  const loader = latestOnly(() => getIssueComments(issueId), callback, 'issue comments', onError);
  const fetchAll = loader.run;

  fetchAll();

  const channel = supabase
    .channel(`issue-comments-${issueId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'issue_comments',
      filter: `issue_id=eq.${issueId}`,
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
    .channel(`invitations-${workspaceId}`)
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
  const dateStr = reportDate || new Date().toISOString().slice(0, 10);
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

export function subscribeToWorkspaceEodReports(workspaceId: string, callback: (reports: any[]) => void) {
  const loader = latestOnly(() => getWorkspaceEodReports(workspaceId), callback, 'EOD reports');
  const fetchReports = loader.run;
  fetchReports();

  const channel = supabase
    .channel(`eod-reports-${workspaceId}`)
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

export function subscribeToNotifications(
  workspaceId: string,
  userId: string,
  callback: (items: any[]) => void
) {
  const loader = latestOnly(() => getWorkspaceNotifications(workspaceId, userId), callback, 'notifications');
  const fetchItems = loader.run;
  fetchItems();

  const channel = supabase
    .channel(`notifications-${workspaceId}-${userId}`)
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

import { getDepartments } from '../lib/supabaseService';

/**
 * Returns a map of departmentId to departmentName for a workspace.
 * @param {string} workspaceId
 * @returns {Promise<Object>} departmentId -> departmentName
 */
export async function getDepartmentIdNameMap(workspaceId) {
  const map = {};
  if (!workspaceId) return map;
  try {
    const departments = await getDepartments(workspaceId);
    departments.forEach(dept => {
      map[dept.id] = dept.name;
    });
  } catch (err) {
    console.error('getDepartmentIdNameMap error:', err);
  }
  return map;
}

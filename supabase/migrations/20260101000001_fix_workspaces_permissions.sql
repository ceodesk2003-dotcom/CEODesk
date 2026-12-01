-- ==============================================================================
-- Migration: Fix Permissions for Workspaces and All Public Tables
-- Resolves: "permission denied for table workspaces"
-- ==============================================================================

-- 1. Ensure public schema usage for authenticated and anon roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres, service_role;

-- 2. Grant table, sequence, and routine privileges to anon and authenticated roles
-- (Note: Row Level Security will still enforce row-level access control)
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- 3. Set default privileges so future tables and sequences automatically inherit permissions
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;

-- 4. Re-verify Row Level Security is active and profile columns exist
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS job_title text DEFAULT 'Software engineer';
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workspace_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.department_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.department_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.godseye_chats ENABLE ROW LEVEL SECURITY;

-- 5. Refine Workspaces RLS policies
DROP POLICY IF EXISTS "Members can view workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Authenticated users can create workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "CEO can update workspace" ON public.workspaces;
DROP POLICY IF EXISTS "CEO can delete workspace" ON public.workspaces;

CREATE POLICY "Members can view workspaces"
  ON public.workspaces FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = ceo_id
    OR (select auth.uid()) = created_by
    OR public.is_workspace_member(id)
  );

CREATE POLICY "Authenticated users can create workspaces"
  ON public.workspaces FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = created_by
    OR (select auth.uid()) = ceo_id
  );

CREATE POLICY "CEO can update workspace"
  ON public.workspaces FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = ceo_id OR (select auth.uid()) = created_by)
  WITH CHECK ((select auth.uid()) = ceo_id OR (select auth.uid()) = created_by);

CREATE POLICY "CEO can delete workspace"
  ON public.workspaces FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = ceo_id OR (select auth.uid()) = created_by);

-- 6. Refine Workspace Members RLS policies
DROP POLICY IF EXISTS "Members can view other members in their workspaces" ON public.workspace_members;
DROP POLICY IF EXISTS "Users or workspace admins can add members" ON public.workspace_members;
DROP POLICY IF EXISTS "CEO can update member titles" ON public.workspace_members;
DROP POLICY IF EXISTS "CEO or user can delete membership" ON public.workspace_members;

CREATE POLICY "Members can view other members in their workspaces"
  ON public.workspace_members FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR public.is_workspace_member(workspace_id)
  );

CREATE POLICY "Users or workspace admins can add members"
  ON public.workspace_members FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.workspaces w
      WHERE w.id = workspace_id AND (w.ceo_id = (select auth.uid()) OR w.created_by = (select auth.uid()))
    )
  );

CREATE POLICY "CEO can update member titles"
  ON public.workspace_members FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.workspaces w
      WHERE w.id = workspace_id AND (w.ceo_id = (select auth.uid()) OR w.created_by = (select auth.uid()))
    )
  )
  WITH CHECK (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.workspaces w
      WHERE w.id = workspace_id AND (w.ceo_id = (select auth.uid()) OR w.created_by = (select auth.uid()))
    )
  );

CREATE POLICY "CEO or user can delete membership"
  ON public.workspace_members FOR DELETE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.workspaces w
      WHERE w.id = workspace_id AND (w.ceo_id = (select auth.uid()) OR w.created_by = (select auth.uid()))
    )
  );

-- 7. Ensure profile exists for any existing users
INSERT INTO public.profiles (id, first_name, last_name, email)
SELECT 
  u.id,
  COALESCE(u.raw_user_meta_data->>'first_name', split_part(u.email, '@', 1)),
  COALESCE(u.raw_user_meta_data->>'last_name', ''),
  u.email
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

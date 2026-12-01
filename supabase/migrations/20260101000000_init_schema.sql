-- ==============================================================================
-- CEODesk - Complete Supabase PostgreSQL Schema Migration
-- ==============================================================================

-- 1. Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ==============================================================================
-- 2. Profiles Table (extends Supabase auth.users)
-- ==============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null,
  last_name text default '',
  email text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Trigger to automatically create profile on Supabase auth user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, first_name, last_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    new.email
  )
  on conflict (id) do update set
    email = excluded.email,
    updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists and recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ==============================================================================
-- 3. Workspaces Table
-- ==============================================================================
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  industry text default '',
  company_size text default '',
  ceo_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- 4. Workspace Members Table
-- ==============================================================================
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  job_title text not null default 'Employee',
  role text not null default 'member' check (role in ('ceo', 'admin', 'member')),
  last_accessed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint uq_workspace_member unique (workspace_id, user_id)
);

-- Helper function to check if current user is member of a workspace
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id
    and user_id = (select auth.uid())
  );
$$ language sql security definer stable;

-- ==============================================================================
-- 5. Workspace Invitations Table
-- ==============================================================================
create table if not exists public.workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null,
  job_title text not null default 'Employee',
  token text unique not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days')
);

-- ==============================================================================
-- 6. Departments Table
-- ==============================================================================
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint uq_workspace_department unique (workspace_id, name)
);

-- ==============================================================================
-- 7. Chat Messages Table
-- ==============================================================================
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  sender_title text default 'Member',
  message text not null,
  date_key date not null default current_date,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 8. Daily Tasks Table
-- ==============================================================================
create table if not exists public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  user_name text not null,
  user_title text default 'Member',
  text text not null,
  completed boolean not null default false,
  finish_date text,
  date_key date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- 9. Department Files Table
-- ==============================================================================
create table if not exists public.department_files (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete cascade,
  file_name text not null,
  file_description text default '',
  file_path text not null,
  download_url text,
  file_size bigint default 0,
  mime_type text default 'application/octet-stream',
  uploaded_by uuid references public.profiles(id) on delete set null,
  uploader_name text default '',
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 10. GodsEye Chats Table (CEO AI Co-pilot history)
-- ==============================================================================
create table if not exists public.godseye_chats (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  sender text not null check (sender in ('user', 'ai', 'GodsEye')),
  message text not null,
  date_key date not null default current_date,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 11. Performance Indexes
-- ==============================================================================
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_workspace_members_ws on public.workspace_members(workspace_id);
create index if not exists idx_departments_ws on public.departments(workspace_id);
create index if not exists idx_chat_messages_dept_date on public.chat_messages(department_id, date_key, created_at asc);
create index if not exists idx_chat_messages_ws on public.chat_messages(workspace_id);
create index if not exists idx_daily_tasks_user_ws on public.daily_tasks(user_id, workspace_id, date_key);
create index if not exists idx_daily_tasks_dept on public.daily_tasks(department_id, date_key);
create index if not exists idx_daily_tasks_ws on public.daily_tasks(workspace_id);
create index if not exists idx_department_files_dept on public.department_files(department_id);
create index if not exists idx_godseye_chats_user_ws on public.godseye_chats(user_id, workspace_id, date_key);

-- ==============================================================================
-- 12. Row Level Security (RLS)
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invitations enable row level security;
alter table public.departments enable row level security;
alter table public.chat_messages enable row level security;
alter table public.daily_tasks enable row level security;
alter table public.department_files enable row level security;
alter table public.godseye_chats enable row level security;

-- Profiles Policies
create policy "Users can view all profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Workspaces Policies
create policy "Members can view workspaces"
  on public.workspaces for select
  to authenticated
  using (
    (select auth.uid()) = ceo_id
    or (select auth.uid()) = created_by
    or public.is_workspace_member(id)
  );

create policy "Authenticated users can create workspaces"
  on public.workspaces for insert
  to authenticated
  with check ((select auth.uid()) = created_by);

create policy "CEO can update workspace"
  on public.workspaces for update
  to authenticated
  using ((select auth.uid()) = ceo_id or (select auth.uid()) = created_by)
  with check ((select auth.uid()) = ceo_id or (select auth.uid()) = created_by);

create policy "CEO can delete workspace"
  on public.workspaces for delete
  to authenticated
  using ((select auth.uid()) = ceo_id or (select auth.uid()) = created_by);

-- Workspace Members Policies
create policy "Members can view other members in their workspaces"
  on public.workspace_members for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or public.is_workspace_member(workspace_id)
  );

create policy "Users or workspace admins can add members"
  on public.workspace_members for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

create policy "CEO can update member titles"
  on public.workspace_members for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  )
  with check (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

create policy "CEO or user can delete membership"
  on public.workspace_members for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

-- Departments Policies
create policy "Workspace members can view departments"
  on public.departments for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "Workspace members can create departments"
  on public.departments for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

create policy "Creator or CEO can delete department"
  on public.departments for delete
  to authenticated
  using (
    (select auth.uid()) = created_by
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

-- Chat Messages Policies
create policy "Workspace members can view chat messages"
  on public.chat_messages for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "Workspace members can send chat messages"
  on public.chat_messages for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

-- Daily Tasks Policies
create policy "Workspace members can view daily tasks"
  on public.daily_tasks for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "Workspace members can insert daily tasks"
  on public.daily_tasks for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

create policy "Task owner or CEO can update daily tasks"
  on public.daily_tasks for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  )
  with check (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

create policy "Task owner or CEO can delete daily tasks"
  on public.daily_tasks for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

-- Department Files Policies
create policy "Workspace members can view department files"
  on public.department_files for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "Workspace members can upload department files"
  on public.department_files for insert
  to authenticated
  with check (public.is_workspace_member(workspace_id));

create policy "File uploader or CEO can delete files"
  on public.department_files for delete
  to authenticated
  using (
    (select auth.uid()) = uploaded_by
    or exists (
      select 1 from public.workspaces w
      where w.id = workspace_id and (w.ceo_id = (select auth.uid()) or w.created_by = (select auth.uid()))
    )
  );

-- GodsEye Chats Policies
create policy "Users can view and manage their own GodsEye chats"
  on public.godseye_chats for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ==============================================================================
-- 13. Enable Supabase Realtime
-- ==============================================================================
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'chat_messages') then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'daily_tasks') then
    alter publication supabase_realtime add table public.daily_tasks;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'departments') then
    alter publication supabase_realtime add table public.departments;
  end if;
end $$;

-- ==============================================================================
-- 14. Supabase Storage Setup (department-files bucket)
-- ==============================================================================
insert into storage.buckets (id, name, public)
values ('department-files', 'department-files', true)
on conflict (id) do nothing;

create policy "Public Access to department-files"
  on storage.objects for select
  to authenticated, anon
  using (bucket_id = 'department-files');

create policy "Authenticated users can upload to department-files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'department-files');

create policy "Users can delete own uploads in department-files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'department-files');

-- ==============================================================================
-- 15. Roles and Schema Permissions
-- ==============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant all on schema public to postgres, service_role;

grant all on all tables in schema public to postgres, anon, authenticated, service_role;
grant all on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all on all routines in schema public to postgres, anon, authenticated, service_role;

alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on routines to postgres, anon, authenticated, service_role;


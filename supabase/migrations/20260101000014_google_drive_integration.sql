-- Google Drive Integration (Free-tier drive.file scope only)
-- Links Google Drive OAuth tokens and Picker-selected folder/file references
-- to the existing Supabase authenticated user without disrupting Supabase Auth.

create table if not exists public.google_drive_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  google_email text,
  access_token text not null,
  refresh_token text,
  expiry_date bigint,
  scope text not null default 'https://www.googleapis.com/auth/drive.file',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.google_drive_connections enable row level security;

create policy "Users can view own Google Drive connection"
  on public.google_drive_connections for select
  using (auth.uid() = user_id);

create policy "Users can insert own Google Drive connection"
  on public.google_drive_connections for insert
  with check (auth.uid() = user_id);

create policy "Users can update own Google Drive connection"
  on public.google_drive_connections for update
  using (auth.uid() = user_id);

create policy "Users can delete own Google Drive connection"
  on public.google_drive_connections for delete
  using (auth.uid() = user_id);

create table if not exists public.google_drive_links (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  drive_file_id text,
  drive_folder_id text,
  name text not null,
  mime_type text,
  is_folder boolean not null default false,
  web_view_link text,
  icon_link text,
  created_at timestamptz not null default now()
);

create unique index if not exists google_drive_links_unique_folder
  on public.google_drive_links (workspace_id, user_id, drive_folder_id)
  where drive_folder_id is not null;

create unique index if not exists google_drive_links_unique_file
  on public.google_drive_links (workspace_id, user_id, drive_file_id)
  where drive_file_id is not null;

alter table public.google_drive_links enable row level security;

create policy "Users can view own Google Drive links"
  on public.google_drive_links for select
  using (auth.uid() = user_id);

create policy "Users can insert own Google Drive links"
  on public.google_drive_links for insert
  with check (auth.uid() = user_id);

create policy "Users can update own Google Drive links"
  on public.google_drive_links for update
  using (auth.uid() = user_id);

create policy "Users can delete own Google Drive links"
  on public.google_drive_links for delete
  using (auth.uid() = user_id);

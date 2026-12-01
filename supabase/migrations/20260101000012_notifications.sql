-- ==============================================================================
-- CEODesk - In-App Notifications
-- ==============================================================================

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  type text not null,
  title text not null,
  body text not null default '',
  target_view text not null default 'issues',
  target_id text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_ws
  on public.notifications (workspace_id, user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "Users can view own notifications" on public.notifications;
create policy "Users can view own notifications"
  on public.notifications for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Workspace members can create notifications" on public.notifications;
create policy "Workspace members can create notifications"
  on public.notifications for insert
  with check (is_workspace_member(workspace_id));

drop policy if exists "Users can update own notifications" on public.notifications;
create policy "Users can update own notifications"
  on public.notifications for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own notifications" on public.notifications;
create policy "Users can delete own notifications"
  on public.notifications for delete
  using ((select auth.uid()) = user_id);

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when others then
  null;
end $$;

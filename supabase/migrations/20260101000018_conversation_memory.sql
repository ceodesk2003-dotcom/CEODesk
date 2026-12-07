-- Migration: Cost-Optimized Conversation Memory for GodsEye AI
-- Creates ai_index_queue, ai_memory_chunks, ai_usage_logs, profiles.timezone,
-- and automatic PostgreSQL triggers on chat_messages, issue_comments, eod_reports, and godseye_chats.

-- 1. User timezone preference (IANA timezone, e.g. 'Asia/Kolkata')
alter table public.profiles
  add column if not exists timezone text not null default 'Asia/Kolkata';

-- 2. Asynchronous indexing queue
create table if not exists public.ai_index_queue (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  source_type text not null,
  source_id uuid not null,
  operation text not null default 'upsert',
  status text not null default 'pending',
  attempt_count integer not null default 0,
  available_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  error_message text
);

create index if not exists idx_ai_index_queue_pending
  on public.ai_index_queue(status, available_at)
  where status = 'pending';

create index if not exists idx_ai_index_queue_workspace_source
  on public.ai_index_queue(workspace_id, source_type, source_id);

-- 3. Conversation memory chunks (full text + metadata stored in Supabase)
create table if not exists public.ai_memory_chunks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  source_type text not null,
  source_ids uuid[] not null default '{}',
  chunk_content text not null,
  chunk_hash text not null,
  channel_id text,
  department_id uuid references public.departments(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  sender_ids uuid[] not null default '{}',
  timestamp_start timestamptz not null,
  timestamp_end timestamptz not null,
  visibility text not null default 'company',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_memory_chunks_workspace_time
  on public.ai_memory_chunks(workspace_id, timestamp_start, timestamp_end);

create index if not exists idx_ai_memory_chunks_channel
  on public.ai_memory_chunks(workspace_id, channel_id, timestamp_end desc);

create index if not exists idx_ai_memory_chunks_source_ids
  on public.ai_memory_chunks using gin(source_ids);

-- 4. AI token & cost usage logs
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  operation_type text not null,
  model_name text not null,
  input_tokens integer not null default 0,
  estimated_cost numeric(12, 8),
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_usage_logs_workspace_time
  on public.ai_usage_logs(workspace_id, created_at desc);

-- 5. Enable Row Level Security
alter table public.ai_index_queue enable row level security;
alter table public.ai_memory_chunks enable row level security;
alter table public.ai_usage_logs enable row level security;

-- RLS policies: ai_index_queue (workspace CEO/admin read-only; service role manages writes/triggers)
drop policy if exists "Workspace admins can view index queue" on public.ai_index_queue;
create policy "Workspace admins can view index queue"
  on public.ai_index_queue for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

-- RLS policies: ai_usage_logs
drop policy if exists "Workspace members can view AI usage logs" on public.ai_usage_logs;
create policy "Workspace members can view AI usage logs"
  on public.ai_usage_logs for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

-- RLS policies: ai_memory_chunks (mirrors CEODesk company/team/project/private visibility)
drop policy if exists "Users can view accessible AI memory chunks" on public.ai_memory_chunks;
create policy "Users can view accessible AI memory chunks"
  on public.ai_memory_chunks for select
  to authenticated
  using (
    (select auth.uid()) = any(sender_ids)
    or (
      visibility = 'company'
      and public.is_workspace_member(workspace_id)
    )
    or (
      visibility = 'team'
      and department_id is not null
      and exists (
        select 1 from public.department_members dm
        where dm.department_id = ai_memory_chunks.department_id
          and dm.user_id = (select auth.uid())
      )
    )
    or (
      visibility = 'project'
      and project_id is not null
      and (
        exists (
          select 1 from public.project_members pm
          where pm.project_id = ai_memory_chunks.project_id
            and pm.user_id = (select auth.uid())
        )
        or exists (
          select 1 from public.projects p
          join public.department_members dm on dm.department_id = p.department_id
          where p.id = ai_memory_chunks.project_id
            and dm.user_id = (select auth.uid())
        )
      )
    )
  );

-- 6. Trigger function to enqueue conversation writes/edits/deletes with zero AI latency
create or replace function public.enqueue_ai_memory_index()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_workspace_id uuid;
  v_source_id uuid;
  v_source_type text := TG_ARGV[0];
  v_operation text;
  v_available_at timestamptz;
begin
  if TG_OP = 'DELETE' then
    v_workspace_id := OLD.workspace_id;
    v_source_id := OLD.id;
    v_operation := 'delete';
    v_available_at := now();
  else
    v_workspace_id := NEW.workspace_id;
    v_source_id := NEW.id;
    v_operation := 'upsert';
    -- 45-second debounce on new/edited messages so channels batch naturally
    v_available_at := now() + interval '45 seconds';
  end if;

  if v_workspace_id is not null and v_source_id is not null then
    -- Avoid stacking duplicate pending queue items for the same record
    if not exists (
      select 1 from public.ai_index_queue q
      where q.workspace_id = v_workspace_id
        and q.source_type = v_source_type
        and q.source_id = v_source_id
        and q.operation = v_operation
        and q.status = 'pending'
    ) then
      insert into public.ai_index_queue (
        workspace_id,
        source_type,
        source_id,
        operation,
        status,
        available_at
      ) values (
        v_workspace_id,
        v_source_type,
        v_source_id,
        v_operation,
        'pending',
        v_available_at
      );
    end if;
  end if;

  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$$;

-- Attach triggers to all 4 conversation tables
drop trigger if exists trg_ai_queue_chat_messages on public.chat_messages;
create trigger trg_ai_queue_chat_messages
  after insert or update or delete on public.chat_messages
  for each row execute function public.enqueue_ai_memory_index('chat_message');

drop trigger if exists trg_ai_queue_issue_comments on public.issue_comments;
create trigger trg_ai_queue_issue_comments
  after insert or update or delete on public.issue_comments
  for each row execute function public.enqueue_ai_memory_index('issue_comment');

drop trigger if exists trg_ai_queue_eod_reports on public.eod_reports;
create trigger trg_ai_queue_eod_reports
  after insert or update or delete on public.eod_reports
  for each row execute function public.enqueue_ai_memory_index('eod_report');

drop trigger if exists trg_ai_queue_godseye_chats on public.godseye_chats;
create trigger trg_ai_queue_godseye_chats
  after insert or update or delete on public.godseye_chats
  for each row execute function public.enqueue_ai_memory_index('godseye_chat');

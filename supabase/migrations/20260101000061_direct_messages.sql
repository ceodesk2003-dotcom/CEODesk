-- Inbox: private conversations between two people of the same workspace.
--
-- Decided 2026-12-21:
--   * Anyone in the company may message anyone else in it.
--   * Two people only. Group talk stays in team and project channels.
--   * Only the two people can read a conversation. Not the CEO, not admins,
--     not GodsEye, not search. That's why these are tables of their own and
--     not rows in chat_messages: nothing that reads chat_messages (GodsEye,
--     memory, search, the briefing) can ever see them.
--
-- 1. direct_conversations: one row per pair of people per workspace.
--    Created only through start_direct_conversation(), which returns the
--    existing one if the pair already has it.
-- 2. direct_messages: the messages. Same shape as chat_messages, so the chat
--    screen shows both. Edit your own for 5 minutes (6 in the database, as in
--    migration 29), delete your own.
-- 3. channel_reads accepts 'dm:<conversation id>', for unread counts.
-- 4. direct_inbox(): the person's conversations, newest first, with the last
--    message and the unread count.

-- 1. Conversations ----------------------------------------------------------

create table if not exists public.direct_conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  -- The two people, smaller id first, so a pair has exactly one row.
  user_low uuid not null references public.profiles(id) on delete cascade,
  user_high uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint direct_pair_order check (user_low < user_high),
  constraint uq_direct_pair unique (workspace_id, user_low, user_high)
);

create index if not exists idx_direct_conversations_low on public.direct_conversations (user_low, workspace_id);
create index if not exists idx_direct_conversations_high on public.direct_conversations (user_high, workspace_id);

alter table public.direct_conversations enable row level security;

drop policy if exists "The two people see their conversation" on public.direct_conversations;
create policy "The two people see their conversation"
  on public.direct_conversations for select to authenticated
  using (
    (select auth.uid()) in (user_low, user_high)
    and public.is_workspace_member(workspace_id)
  );
-- No insert, update or delete policies: conversations are created only by
-- start_direct_conversation() below, and never changed by the app.

-- Is the signed-in person one of the two people, and still in the workspace?
create or replace function public.is_direct_participant(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from direct_conversations c
    join workspace_members wm
      on wm.workspace_id = c.workspace_id and wm.user_id = (select auth.uid())
    where c.id = p_conversation_id
      and (select auth.uid()) in (c.user_low, c.user_high)
  );
$$;

revoke execute on function public.is_direct_participant(uuid) from public, anon;
grant execute on function public.is_direct_participant(uuid) to authenticated;

-- Can the signed-in person still write here: both people are still in the workspace.
create or replace function public.can_write_direct(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from direct_conversations c
    where c.id = p_conversation_id
      and (select auth.uid()) in (c.user_low, c.user_high)
      and exists (select 1 from workspace_members wm where wm.workspace_id = c.workspace_id and wm.user_id = c.user_low)
      and exists (select 1 from workspace_members wm where wm.workspace_id = c.workspace_id and wm.user_id = c.user_high)
  );
$$;

revoke execute on function public.can_write_direct(uuid) from public, anon;
grant execute on function public.can_write_direct(uuid) to authenticated;

-- Open (or create) the conversation with one other person of the workspace.
create or replace function public.start_direct_conversation(p_workspace_id uuid, p_other uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  low uuid;
  high uuid;
  conv uuid;
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  if p_other is null or p_other = me then
    raise exception 'Choose someone else to message.';
  end if;
  if not exists (select 1 from workspace_members where workspace_id = p_workspace_id and user_id = me) then
    raise exception 'You are not in this workspace.';
  end if;
  if not exists (select 1 from workspace_members where workspace_id = p_workspace_id and user_id = p_other) then
    raise exception 'That person is not in this workspace.';
  end if;

  low := least(me, p_other);
  high := greatest(me, p_other);

  insert into direct_conversations (workspace_id, user_low, user_high)
  values (p_workspace_id, low, high)
  on conflict (workspace_id, user_low, user_high) do nothing;

  select id into conv
  from direct_conversations
  where workspace_id = p_workspace_id and user_low = low and user_high = high;
  return conv;
end;
$$;

revoke execute on function public.start_direct_conversation(uuid, uuid) from public, anon;
grant execute on function public.start_direct_conversation(uuid, uuid) to authenticated;

-- 2. Messages ---------------------------------------------------------------

create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  conversation_id uuid not null references public.direct_conversations(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  sender_title text default 'Member',
  message text not null,
  date_key date not null default current_date,
  reply_to_id uuid references public.direct_messages(id) on delete set null,
  edited_at timestamptz,
  created_at timestamptz not null default now(),
  constraint direct_message_not_empty check (btrim(message) <> '')
);

create index if not exists idx_direct_messages_conversation on public.direct_messages (conversation_id, created_at desc, id desc);
create index if not exists idx_direct_messages_workspace on public.direct_messages (workspace_id, created_at);
create index if not exists idx_direct_messages_reply on public.direct_messages (reply_to_id);
create index if not exists idx_direct_messages_sender on public.direct_messages (sender_id);

alter table public.direct_messages enable row level security;

drop policy if exists "The two people read their messages" on public.direct_messages;
create policy "The two people read their messages"
  on public.direct_messages for select to authenticated
  using (public.is_direct_participant(conversation_id));

drop policy if exists "The two people write as themselves" on public.direct_messages;
create policy "The two people write as themselves"
  on public.direct_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and public.can_write_direct(conversation_id)
  );

drop policy if exists "Sender can edit recent direct messages" on public.direct_messages;
create policy "Sender can edit recent direct messages"
  on public.direct_messages for update to authenticated
  using ((select auth.uid()) = sender_id and created_at > now() - interval '6 minutes')
  with check ((select auth.uid()) = sender_id);

drop policy if exists "Sender can delete own direct messages" on public.direct_messages;
create policy "Sender can delete own direct messages"
  on public.direct_messages for delete to authenticated
  using ((select auth.uid()) = sender_id);

-- On insert: the workspace comes from the conversation, the name and title
-- from the sender's profile (never from the app), and a reply must answer a
-- message of the same conversation.
create or replace function public.prepare_direct_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ws uuid;
begin
  select workspace_id into ws from direct_conversations where id = new.conversation_id;
  if ws is null then
    raise exception 'That conversation does not exist.';
  end if;
  new.workspace_id := ws;
  new.message := btrim(new.message);
  new.edited_at := null;
  new.created_at := now();

  select coalesce(nullif(btrim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), ''), p.email, 'Member')
    into new.sender_name
  from profiles p
  where p.id = new.sender_id;
  new.sender_name := coalesce(new.sender_name, 'Member');

  select coalesce(nullif(btrim(wm.job_title), ''), 'Member')
    into new.sender_title
  from workspace_members wm
  where wm.workspace_id = ws and wm.user_id = new.sender_id;
  new.sender_title := coalesce(new.sender_title, 'Member');

  if new.reply_to_id is not null and not exists (
    select 1 from direct_messages m where m.id = new.reply_to_id and m.conversation_id = new.conversation_id
  ) then
    raise exception 'You can only reply to a message in this conversation.';
  end if;
  return new;
end;
$$;

-- A trigger function only: nobody calls it through the API.
revoke execute on function public.prepare_direct_message() from public, anon, authenticated;

drop trigger if exists trg_prepare_direct_message on public.direct_messages;
create trigger trg_prepare_direct_message
  before insert on public.direct_messages
  for each row execute function public.prepare_direct_message();

-- On update: only the text can change (as for channel messages, migration 29).
create or replace function public.guard_direct_message_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.message is distinct from old.message then
    if btrim(coalesce(new.message, '')) = '' then
      raise exception 'A message can''t be empty.';
    end if;
    new.message := btrim(new.message);
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;
  new.id := old.id;
  new.workspace_id := old.workspace_id;
  new.conversation_id := old.conversation_id;
  new.sender_id := old.sender_id;
  new.sender_name := old.sender_name;
  new.sender_title := old.sender_title;
  new.date_key := old.date_key;
  new.created_at := old.created_at;
  if new.reply_to_id is not null then
    new.reply_to_id := old.reply_to_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_direct_message_update on public.direct_messages;
create trigger trg_guard_direct_message_update
  before update on public.direct_messages
  for each row execute function public.guard_direct_message_update();

-- 3. Read marks for conversations -------------------------------------------

alter table public.channel_reads drop constraint if exists channel_reads_channel_format;
alter table public.channel_reads add constraint channel_reads_channel_format check (
  channel = 'company'
  or channel ~ '^(team|project|dm):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
);

-- 4. The inbox --------------------------------------------------------------
-- SECURITY INVOKER: the row rules above decide what is listed and counted.

create or replace function public.direct_inbox(p_workspace_id uuid)
returns table (
  conversation_id uuid,
  other_user_id uuid,
  created_at timestamptz,
  last_message text,
  last_sender_id uuid,
  last_at timestamptz,
  unread bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    c.id,
    case when c.user_low = auth.uid() then c.user_high else c.user_low end,
    c.created_at,
    last.message,
    last.sender_id,
    last.created_at,
    (
      select count(*)
      from direct_messages m
      where m.conversation_id = c.id
        and m.sender_id is distinct from auth.uid()
        and m.created_at > coalesce(
          (select cr.last_read_at from channel_reads cr
            where cr.user_id = auth.uid() and cr.workspace_id = c.workspace_id and cr.channel = 'dm:' || c.id),
          '-infinity'::timestamptz)
    )
  from direct_conversations c
  left join lateral (
    select m.message, m.sender_id, m.created_at
    from direct_messages m
    where m.conversation_id = c.id
    order by m.created_at desc, m.id desc
    limit 1
  ) last on true
  where c.workspace_id = p_workspace_id
    and auth.uid() in (c.user_low, c.user_high)
  order by coalesce(last.created_at, c.created_at) desc;
$$;

revoke execute on function public.direct_inbox(uuid) from public, anon;
grant execute on function public.direct_inbox(uuid) to authenticated;

-- Live updates: new messages and new conversations reach the two people.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'direct_messages'
  ) then
    alter publication supabase_realtime add table public.direct_messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'direct_conversations'
  ) then
    alter publication supabase_realtime add table public.direct_conversations;
  end if;
end $$;

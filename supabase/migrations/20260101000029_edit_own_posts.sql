-- Editing your own task comments and channel messages, for 5 minutes after
-- posting. Only the text can change; edited_at records that it was edited.
--
-- Window: the app offers Edit for 5 minutes. The database accepts the save
-- for one more minute, so an edit started at 4:50 isn't lost while typing.

alter table public.issue_comments add column if not exists edited_at timestamptz;
alter table public.chat_messages add column if not exists edited_at timestamptz;

drop policy if exists "Author can edit recent issue comments" on public.issue_comments;
create policy "Author can edit recent issue comments"
  on public.issue_comments for update to authenticated
  using ((select auth.uid()) = author_id and created_at > now() - interval '6 minutes')
  with check ((select auth.uid()) = author_id);

drop policy if exists "Sender can edit recent chat messages" on public.chat_messages;
create policy "Sender can edit recent chat messages"
  on public.chat_messages for update to authenticated
  using ((select auth.uid()) = sender_id and created_at > now() - interval '6 minutes')
  with check ((select auth.uid()) = sender_id);

-- Only the text can change. reply_to_id may only be cleared (the original was
-- deleted: ON DELETE SET NULL), never pointed somewhere else.
create or replace function public.guard_issue_comment_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.body is distinct from old.body then
    if btrim(coalesce(new.body, '')) = '' then
      raise exception 'A comment can''t be empty.';
    end if;
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;
  new.id := old.id;
  new.workspace_id := old.workspace_id;
  new.issue_id := old.issue_id;
  new.author_id := old.author_id;
  new.author_name := old.author_name;
  new.author_title := old.author_title;
  new.created_at := old.created_at;
  if new.reply_to_id is not null then
    new.reply_to_id := old.reply_to_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_issue_comment_update on public.issue_comments;
create trigger trg_guard_issue_comment_update
  before update on public.issue_comments
  for each row execute function public.guard_issue_comment_update();

create or replace function public.guard_chat_message_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.message is distinct from old.message then
    if btrim(coalesce(new.message, '')) = '' then
      raise exception 'A message can''t be empty.';
    end if;
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;
  new.id := old.id;
  new.workspace_id := old.workspace_id;
  new.department_id := old.department_id;
  new.project_id := old.project_id;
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

drop trigger if exists trg_guard_chat_message_update on public.chat_messages;
create trigger trg_guard_chat_message_update
  before update on public.chat_messages
  for each row execute function public.guard_chat_message_update();

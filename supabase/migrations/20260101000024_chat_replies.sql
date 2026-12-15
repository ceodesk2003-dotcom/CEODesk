-- Replies in channels: a message can answer an earlier message in the same channel.
-- If the original is deleted, the reply stays and simply loses its link.

alter table public.chat_messages
  add column if not exists reply_to_id uuid references public.chat_messages(id) on delete set null;

create index if not exists idx_chat_messages_reply_to on public.chat_messages(reply_to_id)
  where reply_to_id is not null;

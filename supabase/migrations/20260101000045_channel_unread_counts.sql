-- Unread messages per channel, for the counts in the navigation.
--
-- One call returns every channel the person has unread messages in:
--   'company', 'team:<department id>' or 'project:<project id>'.
-- A message is unread when someone else sent it after the person last opened
-- that channel (channel_reads, migration 44). A channel never opened counts
-- from when the person joined the workspace, so a new member doesn't start
-- with the whole history marked as new.
--
-- SECURITY INVOKER: the chat_messages row rules decide what is counted, so a
-- channel the person can't open is never counted.

create or replace function public.channel_unread_counts(p_workspace_id uuid)
returns table (channel text, unread bigint)
language sql
stable
security invoker
set search_path = public
as $$
  with joined as (
    select coalesce(min(wm.created_at), now()) as at
    from workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
  ),
  reads as (
    select cr.channel, cr.last_read_at
    from channel_reads cr
    where cr.workspace_id = p_workspace_id
      and cr.user_id = auth.uid()
  ),
  msgs as (
    select
      case
        when m.project_id is not null then 'project:' || m.project_id
        when m.department_id is not null then 'team:' || m.department_id
        else 'company'
      end as channel,
      m.created_at
    from chat_messages m, joined
    where m.workspace_id = p_workspace_id
      and m.sender_id is distinct from auth.uid()
      and m.created_at > joined.at
  )
  select msgs.channel, count(*)::bigint as unread
  from msgs
  left join reads using (channel)
  where msgs.created_at > coalesce(reads.last_read_at, '-infinity'::timestamptz)
  group by msgs.channel;
$$;

revoke execute on function public.channel_unread_counts(uuid) from public, anon;
grant execute on function public.channel_unread_counts(uuid) to authenticated;

-- When a task was given to its current assignee.
--
-- Set by the database only: now() when a task is created with an assignee or
-- its assignee changes, cleared when it has no one. Whatever the client sends
-- is ignored, like completed_at.

alter table public.issues add column if not exists assigned_at timestamptz;

create or replace function public.set_issue_timestamps()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
begin
  new.updated_at := now();

  if new.status = 'done' and (tg_op = 'INSERT' or old.status is distinct from 'done') then
    new.completed_at := now();
  elsif new.status <> 'done' then
    new.completed_at := null;
  elsif tg_op = 'UPDATE' then
    -- Still done: keep the original completion time whatever the client sent.
    new.completed_at := old.completed_at;
  end if;

  if new.assignee_id is null then
    new.assigned_at := null;
  elsif tg_op = 'INSERT' or new.assignee_id is distinct from old.assignee_id then
    new.assigned_at := now();
  else
    -- Same assignee: keep the original time whatever the client sent.
    new.assigned_at := old.assigned_at;
  end if;

  return new;
end;
$function$;

-- Existing tasks: the time is known only where the app sent the assignee a
-- notice. Others stay empty rather than show a guessed time. The trigger is
-- off for this one update so it neither clears the value nor bumps updated_at.
alter table public.issues disable trigger trg_set_issue_timestamps;

update public.issues i
set assigned_at = n.created_at
from (
  select distinct on (target_id, user_id) target_id, user_id, created_at
  from public.notifications
  where type = 'issue_assigned' and target_view = 'issues'
  order by target_id, user_id, created_at desc
) n
where i.assignee_id is not null
  and i.assigned_at is null
  and n.target_id = i.id::text
  and n.user_id = i.assignee_id;

alter table public.issues enable trigger trg_set_issue_timestamps;

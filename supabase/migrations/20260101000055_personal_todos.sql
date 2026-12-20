-- Personal to-dos: each person's own list, seen and changed only by that person.
-- Not tasks: no one else (not admins, not leads, not GodsEye) reads them.
-- A to-do can stand alone, or belong to a task assigned to its owner.

create table if not exists public.personal_todos (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  -- The task it helps with; the to-do stays if the task is deleted.
  issue_id uuid references public.issues(id) on delete set null,
  title text not null check (char_length(btrim(title)) between 1 and 500),
  due_date date,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists personal_todos_owner_idx on public.personal_todos (user_id, workspace_id, done_at);
create index if not exists personal_todos_issue_idx on public.personal_todos (issue_id) where issue_id is not null;

alter table public.personal_todos enable row level security;
revoke all on public.personal_todos from anon;

drop policy if exists "Own to-dos: read" on public.personal_todos;
create policy "Own to-dos: read" on public.personal_todos
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Own to-dos: add" on public.personal_todos;
create policy "Own to-dos: add" on public.personal_todos
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.is_workspace_member(workspace_id));

drop policy if exists "Own to-dos: change" on public.personal_todos;
create policy "Own to-dos: change" on public.personal_todos
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.is_workspace_member(workspace_id));

drop policy if exists "Own to-dos: delete" on public.personal_todos;
create policy "Own to-dos: delete" on public.personal_todos
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- Linking to a task: only a task in the same workspace that is assigned to the owner.
-- Checked when the link is made or changed, so a later reassignment doesn't lock the to-do.
create or replace function public.personal_todo_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.issue_id is not null and (tg_op = 'INSERT' or new.issue_id is distinct from old.issue_id) then
    if not exists (
      select 1 from public.issues i
      where i.id = new.issue_id
        and i.workspace_id = new.workspace_id
        and i.assignee_id = new.user_id
    ) then
      raise exception 'A to-do can only belong to a task assigned to you.' using errcode = '42501';
    end if;
  end if;
  if tg_op = 'UPDATE' and (new.user_id is distinct from old.user_id or new.workspace_id is distinct from old.workspace_id) then
    raise exception 'A to-do stays with its owner.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists personal_todo_guard on public.personal_todos;
create trigger personal_todo_guard
  before insert or update on public.personal_todos
  for each row execute function public.personal_todo_guard();

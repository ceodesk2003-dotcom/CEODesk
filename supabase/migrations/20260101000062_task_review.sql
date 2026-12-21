-- Task review (decided 2026-12-21).
--
-- A task the creator marks "Needs review" can't be finished by its owner.
-- The owner sends it for review (status In review); a reviewer approves it
-- (Finished) or sends it back with what needs to change (In progress).
--
-- Reviewers: the creator, the lead of the task's team, the lead of the task's
-- project, the CEO and admins. Never the owner, unless the owner gave the
-- task to themself (then there's nobody else to ask).
--
-- 1. issues.needs_review: the tick. Only reviewers may change it.
-- 2. issues.changes_asked_at: when the task was last sent back. Kept by the
--    database (the app can't set it): set when a task leaves In review for
--    an open status, cleared when it goes back to review or is closed.
-- 3. guard_issue_update(): the two review rules, added to the checks of
--    migration 60.
-- The history (sent for review, sent back, approved) is issue_status_events.

alter table public.issues add column if not exists needs_review boolean not null default false;
alter table public.issues add column if not exists changes_asked_at timestamptz;

-- Is the signed-in person a reviewer of this task?
create or replace function public.is_task_reviewer(
  p_workspace_id uuid,
  p_reporter_id uuid,
  p_assignee_id uuid,
  p_department_id uuid,
  p_project_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    -- The owner never reviews their own work, unless they gave it to themself.
    ((select auth.uid()) is distinct from p_assignee_id or p_assignee_id = p_reporter_id)
    and (
      (select auth.uid()) = p_reporter_id
      or public.is_workspace_manager(p_workspace_id)
      or (p_department_id is not null and public.is_team_lead(p_department_id))
      or exists (
        select 1 from projects p
        where p.id = p_project_id and p.workspace_id = p_workspace_id and p.lead_id = (select auth.uid())
      )
    );
$$;

revoke execute on function public.is_task_reviewer(uuid, uuid, uuid, uuid, uuid) from public, anon;
grant execute on function public.is_task_reviewer(uuid, uuid, uuid, uuid, uuid) to authenticated;

create or replace function public.guard_issue_update()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
declare
  reviewer boolean;
begin
  -- When the task was last sent back: kept here, whoever makes the change.
  if new.status in ('in_review', 'done', 'canceled') then
    new.changes_asked_at := null;
  elsif old.status = 'in_review' and new.status is distinct from old.status then
    new.changes_asked_at := now();
  else
    new.changes_asked_at := old.changes_asked_at;
  end if;

  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if new.workspace_id is distinct from old.workspace_id
     or new.reporter_id is distinct from old.reporter_id
     or new.issue_key is distinct from old.issue_key
     or new.created_at is distinct from old.created_at then
    raise exception 'A task''s workspace, creator and key can''t be changed.'
      using errcode = '42501';
  end if;

  if new.department_id is distinct from old.department_id
     and new.department_id is not null
     and not exists (select 1 from public.departments d
                     where d.id = new.department_id and d.workspace_id = new.workspace_id) then
    raise exception 'That team isn''t in this workspace.' using errcode = '42501';
  end if;

  if new.project_id is distinct from old.project_id
     and new.project_id is not null
     and not exists (select 1 from public.projects p
                     where p.id = new.project_id and p.workspace_id = new.workspace_id) then
    raise exception 'That project isn''t in this workspace.' using errcode = '42501';
  end if;

  -- Review rules. Checked against the task as it was, so changing the owner
  -- or team in the same save can't make someone a reviewer.
  if new.needs_review is distinct from old.needs_review
     or (old.needs_review and new.status = 'done' and old.status is distinct from 'done') then
    reviewer := public.is_task_reviewer(old.workspace_id, old.reporter_id, old.assignee_id, old.department_id, old.project_id);
    if new.needs_review is distinct from old.needs_review and not reviewer then
      raise exception 'Only the person who gave the task, or a lead, can change whether it needs a review.'
        using errcode = '42501';
    end if;
    if old.needs_review and new.status = 'done' and old.status is distinct from 'done' and not reviewer then
      raise exception 'This task needs a review. Send it for review.' using errcode = '42501';
    end if;
  end if;

  return new;
end $function$;

-- Retest of the review plan (2026-12-21): when the owner took their own work
-- back out of review, the task was marked "Changes asked" although nobody
-- asked for changes. Only someone other than the owner sets that mark now.
-- The rest of guard_issue_update() is as in migration 62.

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
  elsif old.status = 'in_review' and new.status is distinct from old.status
        and (select auth.uid()) is distinct from old.assignee_id then
    -- Someone other than the owner moved it out of review: changes were asked.
    -- The owner taking their own work back out of review asks nothing.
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

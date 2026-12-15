-- Task keys (CEO-108, ERR-109) are assigned by the database.
-- The app used to count the issues it could see; with scoped reads a member
-- sees fewer rows, so counting would hand out duplicate keys. The trigger
-- numbers from every task in the workspace, under a per-workspace lock so two
-- simultaneous creates can't take the same number. Keys with other prefixes
-- (imported or seeded) are left as given.

create or replace function public.assign_issue_key()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  if new.issue_key is null or new.issue_key ~ '^(CEO|ERR)-[0-9]+$' then
    perform pg_advisory_xact_lock(hashtextextended('issue_key:' || new.workspace_id::text, 0));
    select coalesce(max(substring(issue_key from '[0-9]+$')::int), 100) + 1 into n
      from public.issues
      where workspace_id = new.workspace_id
        and issue_key ~ '^(CEO|ERR)-[0-9]+$';
    new.issue_key := (case when new.issue_type = 'bug' then 'ERR' else 'CEO' end) || '-' || n;
  end if;
  return new;
end $$;

drop trigger if exists issues_assign_key on public.issues;
create trigger issues_assign_key
  before insert on public.issues
  for each row execute function public.assign_issue_key();

create unique index if not exists issues_workspace_key_unique
  on public.issues (workspace_id, issue_key);

-- department_members / project_members inserts check only the row's
-- workspace_id, not that the team or project belongs to that workspace.
-- Count a membership only when the row's workspace matches the team's or
-- project's own workspace, so a row pointing at another tenant grants nothing.
create or replace function public.my_department_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(distinct dm.department_id), '{}')
  from public.department_members dm
  join public.departments d
    on d.id = dm.department_id
   and d.workspace_id = dm.workspace_id
  where dm.user_id = (select auth.uid());
$$;

create or replace function public.my_project_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(distinct p), '{}')
  from (
    select pr.id as p
    from public.projects pr
    where pr.department_id = any (public.my_department_ids())
    union
    select pm.project_id
    from public.project_members pm
    join public.projects pr
      on pr.id = pm.project_id
     and pr.workspace_id = pm.workspace_id
    where pm.user_id = (select auth.uid())
  ) s;
$$;

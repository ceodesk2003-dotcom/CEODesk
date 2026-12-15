-- Members may update their own workspace_members row, and the legacy
-- department_id column on it is not guarded. Team scope must therefore come
-- only from department_members, which only managers and leads can write.
create or replace function public.my_department_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(distinct dm.department_id), '{}')
  from public.department_members dm
  where dm.user_id = (select auth.uid());
$$;

-- Demo company (retest 40, H6): the CEO of a 12-person startup is in every
-- team and on both active projects, so the CEO's side menu lists them.
-- Patches reset_demo_company() from migration 65 in place, then rebuilds.

do $$
declare
  def text := pg_get_functiondef('public.reset_demo_company()'::regprocedure);
  teams_old constant text := '(203, 109, true), (203, 110, false)
  ) as x(dept, p, lead);';
  teams_new constant text := '(203, 109, true), (203, 110, false),
    (201, 101, false), (202, 101, false), (203, 101, false)
  ) as x(dept, p, lead);';
  projects_old constant text := '    select demo_uuid(301), demo_uuid(101)
  ) p';
  projects_new constant text := '    select demo_uuid(301), demo_uuid(101)
    union
    select demo_uuid(302), demo_uuid(101)
    union
    select demo_uuid(303), demo_uuid(101)
  ) p';
begin
  if position(teams_new in def) = 0 then
    if position(teams_old in def) = 0 then
      raise exception 'reset_demo_company(): team list not found';
    end if;
    def := replace(def, teams_old, teams_new);
  end if;
  if position(projects_new in def) = 0 then
    if position(projects_old in def) = 0 then
      raise exception 'reset_demo_company(): project list not found';
    end if;
    def := replace(def, projects_old, projects_new);
  end if;
  execute def;
end;
$$;

revoke execute on function public.reset_demo_company() from public, anon, authenticated, service_role;

select public.reset_demo_company();

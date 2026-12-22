-- The demo company (Drishti Labs) for clients and investors.
--
-- One shared workspace, marked is_demo, lives next to real workspaces in this
-- project. Visitors open a private link (/demo), give the demo password, and
-- are signed in as one of three demo people: the CEO, a team lead or a member.
-- The database keeps them from changing anything that matters outside the
-- day: no invitations, no member or role changes, no team changes, no
-- deleting the workspace or projects, no new workspaces, no profile edits.
-- Everything is rebuilt every night at 00:00 India time (migration 65).
--
-- The password is set by the owner in the SQL editor and is stored only as a
-- bcrypt hash:   select public.set_demo_password('…');

-- 1. Marks --------------------------------------------------------------------

alter table public.workspaces add column if not exists is_demo boolean not null default false;
alter table public.profiles add column if not exists is_demo boolean not null default false;
-- The three people a visitor can sign in as. The other demo people never sign in.
alter table public.profiles add column if not exists demo_role text;
alter table public.profiles drop constraint if exists profiles_demo_role_check;
alter table public.profiles add constraint profiles_demo_role_check check (demo_role in ('ceo', 'lead', 'member'));
create unique index if not exists profiles_demo_role_key on public.profiles (demo_role) where demo_role is not null;

-- 2. The password, wrong tries, and passes ----------------------------------------
-- Row rules on, no policies: only the functions below read these tables.

create table if not exists public.demo_settings (
  id int primary key default 1 check (id = 1),
  password_hash text,
  updated_at timestamptz not null default now()
);
alter table public.demo_settings enable row level security;

create table if not exists public.demo_attempts (
  id bigserial primary key,
  ip text not null,
  created_at timestamptz not null default now()
);
create index if not exists demo_attempts_ip_time on public.demo_attempts (ip, created_at);
alter table public.demo_attempts enable row level security;

-- After the right password: a pass for 8 hours, so switching role doesn't ask again.
create table if not exists public.demo_passes (
  token text primary key,
  expires_at timestamptz not null
);
alter table public.demo_passes enable row level security;

create or replace function public.set_demo_password(p_password text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if char_length(coalesce(p_password, '')) < 8 then
    raise exception 'Use at least 8 characters for the demo password.';
  end if;
  insert into demo_settings (id, password_hash, updated_at)
  values (1, extensions.crypt(p_password, extensions.gen_salt('bf')), now())
  on conflict (id) do update set password_hash = excluded.password_hash, updated_at = now();
  -- A new password ends every open pass.
  delete from demo_passes;
end;
$$;
revoke execute on function public.set_demo_password(text) from public, anon, authenticated, service_role;

-- 'ok:<pass>', 'wrong', 'wait' (10 wrong tries in 15 minutes) or 'off' (no password set).
create or replace function public.check_demo_password(p_password text, p_ip text)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_tries int;
  v_token text;
begin
  delete from demo_attempts where created_at < now() - interval '1 day';
  delete from demo_passes where expires_at < now();
  select count(*) into v_tries
    from demo_attempts
    where ip = coalesce(p_ip, '') and created_at > now() - interval '15 minutes';
  if v_tries >= 10 then
    return 'wait';
  end if;
  select password_hash into v_hash from demo_settings where id = 1;
  if v_hash is null then
    return 'off';
  end if;
  if extensions.crypt(coalesce(p_password, ''), v_hash) <> v_hash then
    insert into demo_attempts (ip) values (coalesce(p_ip, ''));
    return 'wrong';
  end if;
  v_token := encode(extensions.gen_random_bytes(24), 'hex');
  insert into demo_passes (token, expires_at) values (v_token, now() + interval '8 hours');
  return 'ok:' || v_token;
end;
$$;

create or replace function public.check_demo_pass(p_token text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (select 1 from demo_passes where token = p_token and expires_at > now());
$$;

-- The email of the demo person for a role, for the sign-in route.
create or replace function public.demo_account_email(p_role text)
returns text
language sql
security definer
set search_path = public
as $$
  select email from profiles where demo_role = p_role and is_demo;
$$;

revoke execute on function public.check_demo_password(text, text) from public, anon, authenticated;
revoke execute on function public.check_demo_pass(text) from public, anon, authenticated;
revoke execute on function public.demo_account_email(text) from public, anon, authenticated;
grant execute on function public.check_demo_password(text, text) to service_role;
grant execute on function public.check_demo_pass(text) to service_role;
grant execute on function public.demo_account_email(text) to service_role;

-- 3. What a visitor can't change ------------------------------------------------------
-- Runs as the visitor (not security definer), so current_user tells a visitor
-- ('authenticated') from the nightly rebuild ('postgres').

create or replace function public.guard_demo_workspace()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_row jsonb;
  v_ws uuid;
begin
  if current_user not in ('authenticated', 'anon') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  v_row := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  v_ws := case when tg_table_name = 'workspaces' then (v_row ->> 'id')::uuid else (v_row ->> 'workspace_id')::uuid end;

  -- Opening a workspace stamps "last opened": that one change is fine.
  if tg_table_name = 'workspace_members' and tg_op = 'UPDATE'
     and (to_jsonb(new) - 'last_accessed_at') = (to_jsonb(old) - 'last_accessed_at') then
    return new;
  end if;

  if exists (select 1 from workspaces w where w.id = v_ws and w.is_demo) then
    raise exception 'This is turned off in the demo.' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

drop trigger if exists trg_demo_guard on public.workspaces;
create trigger trg_demo_guard before update or delete on public.workspaces
  for each row execute function public.guard_demo_workspace();
drop trigger if exists trg_demo_guard on public.workspace_members;
create trigger trg_demo_guard before insert or update or delete on public.workspace_members
  for each row execute function public.guard_demo_workspace();
drop trigger if exists trg_demo_guard on public.workspace_invitations;
create trigger trg_demo_guard before insert on public.workspace_invitations
  for each row execute function public.guard_demo_workspace();
drop trigger if exists trg_demo_guard on public.departments;
create trigger trg_demo_guard before insert or update or delete on public.departments
  for each row execute function public.guard_demo_workspace();
drop trigger if exists trg_demo_guard on public.department_members;
create trigger trg_demo_guard before insert or update or delete on public.department_members
  for each row execute function public.guard_demo_workspace();
drop trigger if exists trg_demo_guard on public.projects;
create trigger trg_demo_guard before delete on public.projects
  for each row execute function public.guard_demo_workspace();
drop trigger if exists trg_demo_guard on public.project_members;
create trigger trg_demo_guard before delete on public.project_members
  for each row execute function public.guard_demo_workspace();

-- Demo people can't make workspaces of their own, or change who they are.
create or replace function public.guard_demo_person()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if tg_table_name = 'workspaces' then
    if exists (select 1 from profiles p where p.id = (select auth.uid()) and p.is_demo) then
      raise exception 'This is turned off in the demo.' using errcode = '42501';
    end if;
  elsif old.is_demo and (
    new.first_name is distinct from old.first_name or new.last_name is distinct from old.last_name
    or new.email is distinct from old.email or new.avatar_url is distinct from old.avatar_url
    or new.is_demo is distinct from old.is_demo or new.demo_role is distinct from old.demo_role
  ) then
    raise exception 'This is turned off in the demo.' using errcode = '42501';
  elsif not old.is_demo and (new.is_demo or new.demo_role is not null) then
    raise exception 'Only the demo company has demo people.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_demo_person on public.workspaces;
create trigger trg_demo_person before insert on public.workspaces
  for each row execute function public.guard_demo_person();
drop trigger if exists trg_demo_person on public.profiles;
create trigger trg_demo_person before update on public.profiles
  for each row execute function public.guard_demo_person();

-- 4. The demo stays out of the AI memory index -------------------------------------
-- The index lives outside the database (Zilliz), so the nightly rebuild could
-- not clean it. GodsEye answers demo questions from the records themselves.

create or replace function public.enqueue_ai_memory_index()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_workspace_id uuid;
  v_source_id uuid;
  v_source_type text := TG_ARGV[0];
  v_operation text;
  v_available_at timestamptz;
begin
  if TG_OP = 'DELETE' then
    v_workspace_id := OLD.workspace_id;
    v_source_id := OLD.id;
    v_operation := 'delete';
    v_available_at := now();
  else
    v_workspace_id := NEW.workspace_id;
    v_source_id := NEW.id;
    v_operation := 'upsert';
    v_available_at := now() + interval '45 seconds';
  end if;

  if v_workspace_id is not null and v_source_id is not null
     and exists (select 1 from public.workspaces w where w.id = v_workspace_id and not w.is_demo) then
    if not exists (
      select 1 from public.ai_index_queue q
      where q.workspace_id = v_workspace_id
        and q.source_type = v_source_type
        and q.source_id = v_source_id
        and q.operation = v_operation
        and q.status = 'pending'
    ) then
      insert into public.ai_index_queue (
        workspace_id, source_type, source_id, operation, status, available_at
      ) values (
        v_workspace_id, v_source_type, v_source_id, v_operation, 'pending', v_available_at
      );
    end if;
  end if;

  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$$;

-- 5. The twelve demo people --------------------------------------------------------
-- Accounts that never receive email (they sign in only through /demo). The
-- profile is made by the usual on_auth_user_created trigger.

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, is_sso_user, is_anonymous
)
select
  '00000000-0000-0000-0000-000000000000', p.id, 'authenticated', 'authenticated', p.email, '', now(),
  '', '', '', '', '', '', '', '',
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('first_name', p.first_name, 'last_name', p.last_name, 'full_name', p.first_name || ' ' || p.last_name),
  now(), now(), false, false
from (values
  ('d5000000-0000-4000-8000-000000000101'::uuid, 'arjun@demo.ceodesk.space', 'Arjun', 'Rao'),
  ('d5000000-0000-4000-8000-000000000102'::uuid, 'kavya@demo.ceodesk.space', 'Kavya', 'Iyer'),
  ('d5000000-0000-4000-8000-000000000103'::uuid, 'rohan@demo.ceodesk.space', 'Rohan', 'Das'),
  ('d5000000-0000-4000-8000-000000000104'::uuid, 'sneha@demo.ceodesk.space', 'Sneha', 'Kulkarni'),
  ('d5000000-0000-4000-8000-000000000105'::uuid, 'imran@demo.ceodesk.space', 'Imran', 'Shaikh'),
  ('d5000000-0000-4000-8000-000000000106'::uuid, 'priya@demo.ceodesk.space', 'Priya', 'Nair'),
  ('d5000000-0000-4000-8000-000000000107'::uuid, 'vikram@demo.ceodesk.space', 'Vikram', 'Singh'),
  ('d5000000-0000-4000-8000-000000000108'::uuid, 'ananya@demo.ceodesk.space', 'Ananya', 'Bose'),
  ('d5000000-0000-4000-8000-000000000109'::uuid, 'farhan@demo.ceodesk.space', 'Farhan', 'Qureshi'),
  ('d5000000-0000-4000-8000-000000000110'::uuid, 'meera@demo.ceodesk.space', 'Meera', 'Pillai'),
  ('d5000000-0000-4000-8000-000000000111'::uuid, 'nikhil@demo.ceodesk.space', 'Nikhil', 'Jain'),
  ('d5000000-0000-4000-8000-000000000112'::uuid, 'divya@demo.ceodesk.space', 'Divya', 'Menon')
) as p(id, email, first_name, last_name)
where not exists (select 1 from auth.users u where u.id = p.id);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text, 'email',
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       now(), now(), now()
from auth.users u
where u.id::text like 'd5000000-0000-4000-8000-0000000001%'
  and not exists (select 1 from auth.identities i where i.user_id = u.id and i.provider = 'email');

update public.profiles
set is_demo = true,
    timezone = 'Asia/Kolkata',
    demo_role = case id
      when 'd5000000-0000-4000-8000-000000000101' then 'ceo'
      when 'd5000000-0000-4000-8000-000000000102' then 'lead'
      when 'd5000000-0000-4000-8000-000000000103' then 'member'
    end
where id::text like 'd5000000-0000-4000-8000-0000000001%';

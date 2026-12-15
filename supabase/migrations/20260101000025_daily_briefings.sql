-- Nightly briefings for Home.
--
-- At 00:30 in each person's own time zone, pg_cron wakes the `daily-briefings`
-- Edge Function, which writes that person's briefing about the previous day
-- with Gemini and stores it here. Home only reads the stored text.
--
-- The cron job runs every 15 minutes but does no work and makes no request
-- unless someone has just reached 00:30 (or an earlier attempt failed), so
-- 00:30 is exact for every time zone, including :30 and :45 offsets.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- ---------------------------------------------------------------------------
-- Stored briefings: one per person, workspace and local morning.
-- ---------------------------------------------------------------------------
create table if not exists public.daily_briefings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  -- The person's local date the briefing is for (the morning it is read).
  briefing_date date not null,
  -- The working day it describes (usually the day before). Null when quiet.
  covers_date date,
  -- written: by the model tonight; reused: same facts as the last one, text copied;
  -- quiet: nothing happened and nothing is waiting, so no model call; failed: retried later.
  status text not null check (status in ('written', 'reused', 'quiet', 'failed')),
  -- The text, with {day} where the day goes and at most one **phrase** to brighten.
  body text,
  -- SHA-256 of the facts the text was written from; equal facts reuse the text.
  facts_hash text,
  model text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  attempts integer not null default 1,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id, briefing_date)
);

alter table public.daily_briefings enable row level security;

-- People read only their own briefings. Only the job (service role) writes.
drop policy if exists "Read own daily briefings" on public.daily_briefings;
create policy "Read own daily briefings"
  on public.daily_briefings for select
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.daily_briefings from anon, authenticated;
grant select on public.daily_briefings to authenticated;
grant all on public.daily_briefings to service_role;

-- ---------------------------------------------------------------------------
-- Secrets: the function's address and a random key only the cron call knows.
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'project_url') then
    perform vault.create_secret('https://bhpxltmaisvrbvyorvqu.supabase.co', 'project_url');
  end if;
  if not exists (select 1 from vault.secrets where name = 'daily_briefings_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'daily_briefings_secret');
  end if;
end $$;

-- The function checks the key it was called with here, so the key never has
-- to be copied anywhere by hand.
create or replace function public.check_daily_briefings_secret(p_secret text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'daily_briefings_secret' and decrypted_secret = p_secret
  );
$$;

revoke all on function public.check_daily_briefings_secret(text) from public, anon, authenticated;
grant execute on function public.check_daily_briefings_secret(text) to service_role;

-- ---------------------------------------------------------------------------
-- The dispatcher: calls the function only when someone is due.
-- ---------------------------------------------------------------------------
create or replace function public.dispatch_daily_briefings()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_due boolean;
  v_url text;
  v_secret text;
begin
  -- Someone is due when it's between 00:30 and 03:00 where they are and they
  -- have no briefing for today yet (or only a failed one, tried fewer than 3 times).
  with zones as (
    -- Only zones Postgres knows; anything else falls back to the app default.
    select p.id, coalesce(tz.name, 'Asia/Kolkata') as name
    from public.profiles p
    left join pg_catalog.pg_timezone_names tz on tz.name = p.timezone
  )
  select exists (
    select 1
    from public.workspace_members wm
    join zones z on z.id = wm.user_id
    where (now() at time zone z.name)::time >= time '00:30'
      and (now() at time zone z.name)::time < time '03:00'
      and not exists (
        select 1 from public.daily_briefings b
        where b.workspace_id = wm.workspace_id
          and b.user_id = wm.user_id
          and b.briefing_date = (now() at time zone z.name)::date
          and (b.status <> 'failed' or b.attempts >= 3)
      )
  ) into v_due;

  if not v_due then
    return;
  end if;

  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'project_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'daily_briefings_secret';
  if v_url is null or v_secret is null then
    raise warning 'daily briefings: project_url or daily_briefings_secret is missing from Vault';
    return;
  end if;

  perform net.http_post(
    url := v_url || '/functions/v1/daily-briefings',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-briefings-secret', v_secret
    ),
    body := jsonb_build_object('source', 'cron'),
    timeout_milliseconds := 150000
  );
end;
$$;

revoke all on function public.dispatch_daily_briefings() from public, anon, authenticated;

-- Every 15 minutes, so 00:30 lands exactly in every time zone.
do $$
begin
  if exists (select 1 from cron.job where jobname = 'daily-briefings') then
    perform cron.unschedule('daily-briefings');
  end if;
  perform cron.schedule('daily-briefings', '*/15 * * * *', 'select public.dispatch_daily_briefings();');
end $$;

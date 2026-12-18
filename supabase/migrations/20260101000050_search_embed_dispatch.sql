-- Each Edge Function call may use about 2 s of CPU (Supabase limit), so one
-- call embeds at most 6 short items or one long doc passage (it stops after
-- about 2,400 characters). When more rows wait, the minute's cron run sends up
-- to 4 calls. A call that fails leaves its row claimed; after 2 minutes it is
-- taken again.
create or replace function public.dispatch_search_embed()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_url text;
  v_waiting int;
  v_calls int;
begin
  select count(*) into v_waiting from public.search_embed_queue
  where claimed_at is null or claimed_at < now() - interval '2 minutes';
  if v_waiting = 0 then
    return;
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'project_url';
  if v_url is null then
    raise warning 'search embed: project_url is missing from Vault';
    return;
  end if;
  v_calls := least(ceil(v_waiting / 6.0)::int, 4);
  for i in 1..v_calls loop
    perform net.http_post(
      url := v_url || '/functions/v1/search-embed',
      headers := jsonb_build_object('Content-Type', 'application/json'),
      body := jsonb_build_object('mode', 'drain'),
      timeout_milliseconds := 60000
    );
  end loop;
end;
$$;
revoke all on function public.dispatch_search_embed() from public, anon, authenticated;

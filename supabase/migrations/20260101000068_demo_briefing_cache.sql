-- ==============================================================================
-- CEODesk - Keep the demo briefings across the nightly rebuild
-- ==============================================================================
-- The demo company is rebuilt every night with the same story, so its briefings
-- would be rewritten by the model every night with the same words. The last text
-- for each demo person is kept here (outside the demo workspace, which the
-- rebuild deletes) and reused while the story stays the same.
-- Read and written only by the daily-briefings function (service role).

create table if not exists public.demo_briefing_cache (
  user_id uuid primary key,
  facts_hash text not null,
  body text not null,
  sources jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.demo_briefing_cache enable row level security;
revoke all on public.demo_briefing_cache from anon, authenticated;

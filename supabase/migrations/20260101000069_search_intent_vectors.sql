-- Meaning vectors of search's example questions (the sections' examples), worked out once by the
-- search-embed Edge Function and kept here, so a search only has to read its own words.
-- Holds no company data: only the app's own example questions. Only the service role reads it.
create table if not exists public.search_intent_vectors (
  text text primary key,
  embedding real[] not null,
  created_at timestamptz not null default now()
);
alter table public.search_intent_vectors enable row level security;
revoke all on public.search_intent_vectors from anon, authenticated;

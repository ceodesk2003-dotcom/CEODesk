-- What the marked phrases in a nightly briefing point to, so Home can link them:
-- {"t1": {"type": "issue", "id": …}, "r1": {"type": "report", "id": …, "uid": …, "date": …},
--  "p1": {"type": "person", "uid": …}}. The body marks them as [[t1|words]].
alter table public.daily_briefings
  add column if not exists sources jsonb not null default '{}'::jsonb;

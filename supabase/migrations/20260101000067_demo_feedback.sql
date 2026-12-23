-- Ratings from demo visitors: how clearly they understood what is going on at
-- Drishti Labs, given when they leave the demo. Only the demo accounts can add
-- one, as the person they are viewing as. No one reads them through the app;
-- they are read in the database. The nightly demo rebuild does not touch them.
-- The visitor's name is not stored.

create table if not exists public.demo_feedback (
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in ('ceo', 'lead', 'member')),
  rating smallint not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 1000),
  created_at timestamptz not null default now()
);

alter table public.demo_feedback enable row level security;

drop policy if exists demo_feedback_insert on public.demo_feedback;
create policy demo_feedback_insert on public.demo_feedback
  for insert to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_demo and p.demo_role = demo_feedback.role
    )
  );

revoke all on public.demo_feedback from anon;
grant insert on public.demo_feedback to authenticated;

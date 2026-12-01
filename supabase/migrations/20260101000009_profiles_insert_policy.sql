-- ==============================================================================
-- CEODesk - Allow users to insert/upsert their own row in public.profiles
-- ==============================================================================

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check ((select auth.uid()) = id);

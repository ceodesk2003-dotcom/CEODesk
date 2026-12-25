-- The demo saves no GodsEye conversation. Its visitors who pick the same role share one
-- account, so a saved history would show one visitor's questions to the next and feed them
-- into follow-ups. The app keeps the demo's conversation in the visitor's tab
-- (src/lib/demoGodsEyeVisit.ts); this drops any demo row that still arrives (an old tab).
create or replace function public.skip_demo_godseye_chat()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.workspaces w where w.id = new.workspace_id and w.is_demo) then
    return null;
  end if;
  return new;
end;
$$;

revoke all on function public.skip_demo_godseye_chat() from public, anon, authenticated;

drop trigger if exists trg_skip_demo_godseye_chat on public.godseye_chats;
create trigger trg_skip_demo_godseye_chat
  before insert on public.godseye_chats
  for each row execute function public.skip_demo_godseye_chat();

-- What visitors already saved goes now (the nightly rebuild would remove it at midnight anyway).
delete from public.godseye_chats g
using public.workspaces w
where w.id = g.workspace_id and w.is_demo;

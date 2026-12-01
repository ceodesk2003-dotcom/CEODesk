-- ==============================================================================
-- CEODesk - Delete unread notifications when the target issue/task is deleted
-- ==============================================================================

create or replace function public.cleanup_unread_issue_notifications()
returns trigger as $$
begin
  delete from public.notifications
  where target_view = 'issues'
    and target_id = old.id::text
    and is_read = false;
  return old;
end;
$$ language plpgsql security definer;

drop trigger if exists on_issue_deleted_cleanup_notifications on public.issues;
create trigger on_issue_deleted_cleanup_notifications
  after delete on public.issues
  for each row execute function public.cleanup_unread_issue_notifications();

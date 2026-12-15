-- Only the person who created something can delete it: no override for CEOs,
-- admins, leads or assignees.
--   issues          -> reporter (who created the task, bug or error)
--   issue_comments  -> author
--   chat_messages   -> sender (before this, nobody could delete a message)
--   department_files, daily_tasks -> uploader / owner
-- eod_reports, ai_documents, google_drive_links and notifications were
-- already limited to their owner.

drop policy if exists "Reporter, Assignee, or CEO can delete issues" on public.issues;
create policy "Reporter can delete issues"
  on public.issues for delete to authenticated
  using ((select auth.uid()) = reporter_id);

drop policy if exists "Author or CEO can delete issue comments" on public.issue_comments;
create policy "Author can delete issue comments"
  on public.issue_comments for delete to authenticated
  using ((select auth.uid()) = author_id);

drop policy if exists "Sender can delete chat messages" on public.chat_messages;
create policy "Sender can delete chat messages"
  on public.chat_messages for delete to authenticated
  using ((select auth.uid()) = sender_id);

drop policy if exists "File uploader or CEO can delete files" on public.department_files;
create policy "Uploader can delete files"
  on public.department_files for delete to authenticated
  using ((select auth.uid()) = uploaded_by);

drop policy if exists "Task owner or CEO can delete daily tasks" on public.daily_tasks;
create policy "Owner can delete daily tasks"
  on public.daily_tasks for delete to authenticated
  using ((select auth.uid()) = user_id);

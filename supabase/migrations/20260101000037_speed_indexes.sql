-- Step 4 (speed): indexes for the newest-first reads the app now makes.
-- Channel history pages by created_at within one team or project channel;
-- GodsEye memory reads the newest chat messages and comments in a workspace.

create index if not exists idx_chat_messages_dept_created
  on public.chat_messages (department_id, created_at desc, id desc);

create index if not exists idx_chat_messages_project_created
  on public.chat_messages (project_id, created_at desc, id desc)
  where project_id is not null;

create index if not exists idx_chat_messages_ws_created
  on public.chat_messages (workspace_id, created_at desc);

create index if not exists idx_issue_comments_ws_created
  on public.issue_comments (workspace_id, created_at desc);

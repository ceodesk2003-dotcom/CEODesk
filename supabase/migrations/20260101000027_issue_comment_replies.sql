-- Replies in a task's discussion: a comment can answer an earlier comment on the same task.
-- If the original is deleted, the reply stays and simply loses its link.

alter table public.issue_comments
  add column if not exists reply_to_id uuid references public.issue_comments(id) on delete set null;

create index if not exists idx_issue_comments_reply_to on public.issue_comments(reply_to_id)
  where reply_to_id is not null;

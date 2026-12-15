-- Who asked, so GodsEye can apply a per-person rate limit.
alter table public.ai_usage_logs add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_ai_usage_logs_user_answers
  on public.ai_usage_logs (user_id, created_at desc)
  where operation_type = 'chat_answer';

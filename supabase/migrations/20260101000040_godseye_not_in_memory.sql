-- GodsEye's own chat is no longer company memory.
--
-- GodsEye's earlier answers were indexed and then read back as "company
-- memory" for later questions. One invented answer (a TV ad decision) was
-- repeated as a fact. Answers are not records, so:
--   1. new GodsEye messages are not queued for memory indexing;
--   2. queued GodsEye jobs are removed;
--   3. the memory pieces built from GodsEye chat are removed.
-- The GodsEye conversation itself (godseye_chats) is not changed. Search
-- copies of the removed pieces in Zilliz have no row any more, and the app
-- ignores GodsEye chat results, so they are never used.

drop trigger if exists trg_ai_queue_godseye_chats on public.godseye_chats;

delete from public.ai_index_queue where source_type = 'godseye_chat';

delete from public.ai_memory_chunks where source_type = 'godseye_chat';

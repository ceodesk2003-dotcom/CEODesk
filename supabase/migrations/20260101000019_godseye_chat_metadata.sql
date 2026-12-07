-- Store structured source snippets on GodsEye AI responses so clickable source cards persist across reloads
ALTER TABLE public.godseye_chats
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

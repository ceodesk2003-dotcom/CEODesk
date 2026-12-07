-- Migration: AI Documents & Chunks for CEODesk RAG Pipeline
-- Stores full extracted PDF page content, structured JSON (tables, charts, formulas),
-- and indexing status in Supabase PostgreSQL with strict workspace & visibility RLS.

create table if not exists public.ai_documents (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  document_name text not null,
  source_type text not null default 'upload',
  source_ref text,
  mime_type text not null default 'application/pdf',
  visibility text not null default 'company',
  department_id uuid references public.departments(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  owner_id uuid not null,
  total_pages integer not null default 0,
  indexing_status text not null default 'not_indexed',
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_document_chunks (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  document_id uuid not null references public.ai_documents(id) on delete cascade,
  chunk_index integer not null,
  page_number integer not null,
  element_type text not null default 'page',
  content_text text not null,
  structured_content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_ai_documents_workspace
  on public.ai_documents(workspace_id);

create index if not exists idx_ai_documents_source_ref
  on public.ai_documents(workspace_id, source_ref);

create index if not exists idx_ai_documents_status
  on public.ai_documents(workspace_id, indexing_status);

create index if not exists idx_ai_document_chunks_doc
  on public.ai_document_chunks(document_id, page_number);

create index if not exists idx_ai_document_chunks_workspace
  on public.ai_document_chunks(workspace_id);

-- Enable Row Level Security
alter table public.ai_documents enable row level security;
alter table public.ai_document_chunks enable row level security;

-- Helper expression for ai_documents visibility
drop policy if exists "Users can view accessible AI documents" on public.ai_documents;
create policy "Users can view accessible AI documents"
  on public.ai_documents for select
  to authenticated
  using (
    owner_id = (select auth.uid())
    or (
      visibility = 'company'
      and public.is_workspace_member(workspace_id::uuid)
    )
    or (
      visibility = 'team'
      and department_id is not null
      and exists (
        select 1 from public.department_members dm
        where dm.department_id = ai_documents.department_id
          and dm.user_id = (select auth.uid())
      )
    )
    or (
      visibility = 'project'
      and project_id is not null
      and (
        exists (
          select 1 from public.project_members pm
          where pm.project_id = ai_documents.project_id
            and pm.user_id = (select auth.uid())
        )
        or exists (
          select 1 from public.projects p
          join public.department_members dm on dm.department_id = p.department_id
          where p.id = ai_documents.project_id
            and dm.user_id = (select auth.uid())
        )
      )
    )
  );

drop policy if exists "Workspace members can insert own AI documents" on public.ai_documents;
create policy "Workspace members can insert own AI documents"
  on public.ai_documents for insert
  to authenticated
  with check (
    owner_id = (select auth.uid())
    and public.is_workspace_member(workspace_id::uuid)
  );

drop policy if exists "Owners can update own AI documents" on public.ai_documents;
create policy "Owners can update own AI documents"
  on public.ai_documents for update
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "Owners can delete own AI documents" on public.ai_documents;
create policy "Owners can delete own AI documents"
  on public.ai_documents for delete
  to authenticated
  using (owner_id = (select auth.uid()));

-- RLS for ai_document_chunks (inherits access from parent ai_documents)
drop policy if exists "Users can view accessible AI document chunks" on public.ai_document_chunks;
create policy "Users can view accessible AI document chunks"
  on public.ai_document_chunks for select
  to authenticated
  using (
    exists (
      select 1 from public.ai_documents d
      where d.id = ai_document_chunks.document_id
        and (
          d.owner_id = (select auth.uid())
          or (
            d.visibility = 'company'
            and public.is_workspace_member(d.workspace_id::uuid)
          )
          or (
            d.visibility = 'team'
            and d.department_id is not null
            and exists (
              select 1 from public.department_members dm
              where dm.department_id = d.department_id
                and dm.user_id = (select auth.uid())
            )
          )
          or (
            d.visibility = 'project'
            and d.project_id is not null
            and (
              exists (
                select 1 from public.project_members pm
                where pm.project_id = d.project_id
                  and pm.user_id = (select auth.uid())
              )
              or exists (
                select 1 from public.projects p
                join public.department_members dm on dm.department_id = p.department_id
                where p.id = d.project_id
                  and dm.user_id = (select auth.uid())
              )
            )
          )
        )
    )
  );

drop policy if exists "Owners can insert own AI document chunks" on public.ai_document_chunks;
create policy "Owners can insert own AI document chunks"
  on public.ai_document_chunks for insert
  to authenticated
  with check (
    exists (
      select 1 from public.ai_documents d
      where d.id = ai_document_chunks.document_id
        and d.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Owners can delete own AI document chunks" on public.ai_document_chunks;
create policy "Owners can delete own AI document chunks"
  on public.ai_document_chunks for delete
  to authenticated
  using (
    exists (
      select 1 from public.ai_documents d
      where d.id = ai_document_chunks.document_id
        and d.owner_id = (select auth.uid())
    )
  );

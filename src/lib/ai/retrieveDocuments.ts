import { supabaseAdmin } from '../supabaseAdmin';
import { generateEmbedding } from './gemini';
import { searchDocumentChunks } from './zilliz';

export interface RetrievedDocumentChunk {
  chunkId: string;
  documentId: string;
  documentName: string;
  pageNumber: number;
  elementType: string;
  score: number;
  visibility: string;
  contentText: string;
  structuredContent: any;
}

export async function getUserWorkspaceAccessContext(
  workspaceId: string,
  userId: string
): Promise<{
  isMember: boolean;
  isCeo: boolean;
  isLead: boolean;
  leadDeptIds: Set<string>;
  role: string;
  userDeptIds: Set<string>;
  userProjIds: Set<string>;
  projDeptMap: Record<string, string>;
  /** Every team and project id in this workspace, to validate ids sent by a client. */
  workspaceDeptIds: Set<string>;
  workspaceProjIds: Set<string>;
  /** The shared demo company: nothing is added from outside it (no Drive links, no uploads). */
  isDemo: boolean;
}> {
  const [
    { data: ws },
    { data: wsMember },
    { data: deptRows },
    { data: projRows },
    { data: allProjects },
    { data: allDepartments },
  ] = await Promise.all([
    supabaseAdmin
      .from('workspaces')
      .select('*')
      .eq('id', workspaceId)
      .maybeSingle(),
    supabaseAdmin
      .from('workspace_members')
      .select('role, department_id')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .maybeSingle(),
    supabaseAdmin
      .from('department_members')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId),
    supabaseAdmin
      .from('project_members')
      .select('project_id')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId),
    supabaseAdmin
      .from('projects')
      .select('id, department_id, lead_id')
      .eq('workspace_id', workspaceId),
    supabaseAdmin
      .from('departments')
      .select('id')
      .eq('workspace_id', workspaceId),
  ]);

  // Managers (master admin, CEO, admins) see everything shared in the workspace.
  // The field keeps its old name because callers use it as "sees everything".
  const isMasterAdmin = Boolean(ws?.master_admin_id && ws.master_admin_id === userId);
  const isCeo =
    isMasterAdmin ||
    ws?.ceo_id === userId ||
    wsMember?.role === 'ceo' ||
    wsMember?.role === 'admin' ||
    wsMember?.role === 'owner';
  const isMember = Boolean(isCeo || wsMember);
  const role = ws?.ceo_id === userId || wsMember?.role === 'ceo' ? 'ceo' : String(wsMember?.role || (isMasterAdmin ? 'admin' : 'member'));
  const leadDeptIds = new Set<string>(
    (deptRows || []).filter((r: any) => r.is_lead).map((r: any) => String(r.department_id))
  );

  const workspaceDeptIds = new Set<string>((allDepartments || []).map((d: any) => String(d.id)));
  const workspaceProjIds = new Set<string>((allProjects || []).map((p: any) => String(p.id)));

  // Teams come only from department_members (written by managers and leads),
  // and only teams that belong to this workspace.
  const userDeptIds = new Set<string>(
    (deptRows || [])
      .map((r: any) => String(r.department_id))
      .filter((id: string) => id && workspaceDeptIds.has(id))
  );
  // Projects you are on or lead, and every project of a team you lead
  // (same rule as the database's my_project_ids). Being in a team no longer
  // opens all of that team's projects.
  const userProjIds = new Set<string>([
    ...(projRows || [])
      .map((r: any) => String(r.project_id))
      .filter((id: string) => id && workspaceProjIds.has(id)),
    ...(allProjects || [])
      .filter((p: any) => p.lead_id === userId || (p.department_id && leadDeptIds.has(String(p.department_id))))
      .map((p: any) => String(p.id)),
  ]);
  const projDeptMap: Record<string, string> = {};
  (allProjects || []).forEach((p: any) => {
    if (p.id && p.department_id) projDeptMap[p.id] = p.department_id;
  });

  return {
    isMember,
    isCeo,
    role,
    isLead: leadDeptIds.size > 0,
    leadDeptIds,
    userDeptIds,
    userProjIds,
    projDeptMap,
    workspaceDeptIds,
    workspaceProjIds,
    isDemo: Boolean(ws?.is_demo),
  };
}

export type WorkspaceAccessContext = Awaited<ReturnType<typeof getUserWorkspaceAccessContext>>;

/** Who may read a task (the issues RLS rule, migration 57). */
export function canSeeTask(
  ctx: WorkspaceAccessContext,
  userId: string,
  t: { department_id?: string | null; project_id?: string | null; assignee_id?: string | null; reporter_id?: string | null }
): boolean {
  if (!ctx.isMember) return false;
  return Boolean(
    ctx.isCeo ||
      (t.department_id && ctx.leadDeptIds.has(String(t.department_id))) ||
      (t.project_id && ctx.userProjIds.has(String(t.project_id))) ||
      t.assignee_id === userId ||
      t.reporter_id === userId
  );
}

/** Who may read a daily report (the eod_reports RLS rule, migration 57). */
export function canSeeReport(
  ctx: WorkspaceAccessContext,
  userId: string,
  r: { user_id?: string | null; department_id?: string | null; projectIds?: string[] }
): boolean {
  if (!ctx.isMember) return false;
  return Boolean(
    r.user_id === userId ||
      ctx.isCeo ||
      (r.department_id && ctx.leadDeptIds.has(String(r.department_id))) ||
      (r.projectIds || []).some((id) => ctx.userProjIds.has(String(id)))
  );
}

const VISIBILITIES = ['company', 'team', 'project', 'private'] as const;
export type DocVisibility = (typeof VISIBILITIES)[number];

/**
 * Checks the visibility, team and project a client wants to give a document
 * or Drive link. Teams and projects must belong to the workspace; people who
 * aren't managers can only file under their own teams and visible projects.
 */
export function validateDocumentScope(
  ctx: WorkspaceAccessContext,
  input: { visibility?: unknown; departmentId?: unknown; projectId?: unknown }
):
  | { ok: true; visibility: DocVisibility; departmentId: string | null; projectId: string | null }
  | { ok: false; error: string } {
  if (!ctx.isMember) return { ok: false, error: 'You are not a member of this workspace.' };

  const visibility = (input.visibility ?? 'company') as DocVisibility;
  if (!VISIBILITIES.includes(visibility)) return { ok: false, error: 'Unknown visibility.' };

  const departmentId = input.departmentId ? String(input.departmentId) : null;
  const projectId = input.projectId ? String(input.projectId) : null;

  if (departmentId) {
    if (!ctx.workspaceDeptIds.has(departmentId)) return { ok: false, error: 'That team is not in this workspace.' };
    if (!ctx.isCeo && !ctx.userDeptIds.has(departmentId)) {
      return { ok: false, error: 'You can only file documents under your own teams.' };
    }
  }
  if (projectId) {
    if (!ctx.workspaceProjIds.has(projectId)) return { ok: false, error: 'That project is not in this workspace.' };
    if (!ctx.isCeo && !ctx.userProjIds.has(projectId)) return { ok: false, error: 'You can only file documents under your own projects.' };
  }
  if (visibility === 'team' && !departmentId) return { ok: false, error: 'Choose a team for a team-only document.' };
  if (visibility === 'project' && !projectId) return { ok: false, error: 'Choose a project for a project-only document.' };

  return { ok: true, visibility, departmentId, projectId };
}

export function canUserAccessDocument(
  doc: {
    workspace_id: string;
    owner_id: string;
    visibility: string;
    department_id: string | null;
    project_id: string | null;
  },
  workspaceId: string,
  userId: string,
  ctx: Awaited<ReturnType<typeof getUserWorkspaceAccessContext>>
): boolean {
  if (!ctx.isMember) return false;
  if (doc.workspace_id !== workspaceId) return false;
  if (doc.owner_id === userId) return true;
  if (ctx.isCeo) return doc.visibility !== 'private';

  const vis = doc.visibility || 'company';
  if (vis === 'company') return true;
  if (vis === 'team') {
    return Boolean(doc.department_id && ctx.userDeptIds.has(doc.department_id));
  }
  if (vis === 'project') {
    if (!doc.project_id) return false;
    return ctx.userProjIds.has(doc.project_id);
  }
  if (vis === 'private') {
    return doc.owner_id === userId;
  }
  return false;
}

export async function retrieveDocuments(params: {
  question: string;
  workspaceId: string;
  userId: string;
  topK?: number;
  /** Optional: reuse an access check and question embedding already made for this request. */
  accessCtx?: WorkspaceAccessContext;
  queryVector?: Promise<number[]>;
}): Promise<RetrievedDocumentChunk[]> {
  const { question, workspaceId, userId, topK = 5 } = params;

  if (!workspaceId || !userId || !question.trim()) {
    return [];
  }

  // 1. Verify workspace membership & permissions server-side
  const accessCtx = params.accessCtx || (await getUserWorkspaceAccessContext(workspaceId, userId));
  if (!accessCtx.isMember) {
    return [];
  }

  // 2. Embed the user's question with the exact same embedding model
  const queryVector = await (params.queryVector || generateEmbedding(question, 'RETRIEVAL_QUERY'));

  // 3. Search Zilliz collection (fetch slightly more candidates to account for visibility filtering)
  const [zillizHits, namedChunks] = await Promise.all([
    searchDocumentChunks({
      vector: queryVector,
      workspaceId,
      topK: topK * 3,
    }),
    // A document named in the question is always included: a search by
    // meaning alone can rank other documents above it.
    chunksOfNamedDocuments(question, workspaceId, userId, accessCtx).catch((err) => {
      console.warn('[retrieveDocuments] name match skipped:', err?.message || err);
      return [] as RetrievedDocumentChunk[];
    }),
  ]);

  if (!zillizHits.length) {
    return namedChunks;
  }

  const chunkIds = Array.from(
    new Set(zillizHits.map((h) => h.chunk_id || h.id).filter(Boolean))
  );

  // 4. Fetch full structured content & parent document metadata from Supabase
  const { data: chunks, error } = await supabaseAdmin
    .from('ai_document_chunks')
    .select(
      `
      id,
      workspace_id,
      document_id,
      page_number,
      element_type,
      content_text,
      structured_content,
      ai_documents!inner (
        id,
        workspace_id,
        document_name,
        visibility,
        department_id,
        project_id,
        owner_id,
        indexing_status
      )
    `
    )
    .in('id', chunkIds)
    .eq('workspace_id', workspaceId);

  if (error || !chunks) {
    console.error('[retrieveDocuments] Supabase chunk fetch error:', error?.message);
    return [];
  }

  const chunkMap = new Map<string, any>();
  for (const row of chunks) {
    chunkMap.set(row.id, row);
  }

  // 5. Re-check access permissions & preserve Zilliz similarity order
  const results: RetrievedDocumentChunk[] = [];
  for (const hit of zillizHits) {
    const chunkId = hit.chunk_id || hit.id;
    const row = chunkMap.get(chunkId);
    if (!row) continue;

    const doc = Array.isArray(row.ai_documents)
      ? row.ai_documents[0]
      : row.ai_documents;
    if (!doc || doc.indexing_status !== 'indexed') continue;

    const allowed = canUserAccessDocument(doc, workspaceId, userId, accessCtx);
    if (!allowed) continue;

    results.push({
      chunkId: row.id,
      documentId: doc.id,
      documentName: doc.document_name,
      pageNumber: row.page_number,
      elementType: row.element_type || 'page',
      score: hit.score,
      visibility: doc.visibility,
      contentText: row.content_text,
      structuredContent: row.structured_content,
    });

    if (results.length >= topK) break;
  }

  if (!namedChunks.length) return results;
  const namedIds = new Set(namedChunks.map((c) => c.chunkId));
  return [...namedChunks, ...results.filter((r) => !namedIds.has(r.chunkId))].slice(
    0,
    topK + namedChunks.length
  );
}

/** Lower case, single spaces, no file extension: "Report Q3.PDF" → "report q3". */
export function normalizeDocumentName(name: string): string {
  return String(name || '')
    .toLowerCase()
    .replace(/\.[a-z0-9]{1,5}$/, '')
    .replace(/[_\s]+/g, ' ')
    .trim();
}

/** Names written in quotes after the word "document" or "file":
 *  the document “TEST Scope Sales”, the file "plan.pdf". */
export function quotedDocumentNames(question: string): string[] {
  const names: string[] = [];
  const pattern = /\b(?:document|doc|file)s?\s+(?:named\s+|called\s+)?[“"'‘]([^”"'’]{2,150})[”"'’]/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(String(question || '')))) names.push(match[1].trim());
  return names;
}

const NAMED_DOCUMENT_PAGES = 3;
const NAMED_DOCUMENT_MAX = 2;

/** The first pages of up to 2 documents that the question names and this person can see. */
async function chunksOfNamedDocuments(
  question: string,
  workspaceId: string,
  userId: string,
  accessCtx: WorkspaceAccessContext
): Promise<RetrievedDocumentChunk[]> {
  const asked = normalizeDocumentName(question);
  const quoted = quotedDocumentNames(question).map(normalizeDocumentName);
  if (!asked) return [];

  const { data: docs, error } = await supabaseAdmin
    .from('ai_documents')
    .select('id, workspace_id, document_name, visibility, department_id, project_id, owner_id, indexing_status')
    .eq('workspace_id', workspaceId)
    .eq('indexing_status', 'indexed');
  if (error || !docs?.length) return [];

  const named = docs
    .filter((doc: any) => {
      const name = normalizeDocumentName(doc.document_name);
      if (name.length < 4) return false;
      // A quoted part of a name counts too: “Scope Sales” finds "TEST Scope Sales".
      return (
        asked.includes(name) ||
        quoted.some((q) => q.length >= 4 && (q === name || name.includes(q)))
      );
    })
    .filter((doc: any) => canUserAccessDocument(doc, workspaceId, userId, accessCtx))
    // The longest name first: "plan 2027" before "plan".
    .sort((a: any, b: any) => String(b.document_name).length - String(a.document_name).length)
    .slice(0, NAMED_DOCUMENT_MAX);
  if (!named.length) return [];

  const pages = await Promise.all(
    named.map((doc: any) =>
      supabaseAdmin
        .from('ai_document_chunks')
        .select('id, page_number, element_type, content_text, structured_content')
        .eq('document_id', doc.id)
        .eq('workspace_id', workspaceId)
        .order('page_number', { ascending: true })
        .limit(NAMED_DOCUMENT_PAGES)
        .then(({ data }) =>
          (data || []).map((row: any) => ({
            chunkId: row.id,
            documentId: doc.id,
            documentName: doc.document_name,
            pageNumber: row.page_number,
            elementType: row.element_type || 'page',
            // Named in the question: ranked as a strong match.
            score: 1,
            visibility: doc.visibility,
            contentText: row.content_text,
            structuredContent: row.structured_content,
          }))
        )
    )
  );
  return pages.flat();
}

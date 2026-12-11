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
}> {
  const [
    { data: ws },
    { data: wsMember },
    { data: deptRows },
    { data: projRows },
    { data: allProjects },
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
      .select('id, department_id')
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

  const userDeptIds = new Set<string>(
    [
      ...(deptRows || []).map((r: any) => String(r.department_id)),
      ...(wsMember?.department_id ? [String(wsMember.department_id)] : []),
    ].filter(Boolean)
  );
  const userProjIds = new Set<string>(
    (projRows || []).map((r: any) => String(r.project_id)).filter(Boolean)
  );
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
  };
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
    const isDirect = ctx.userProjIds.has(doc.project_id);
    const isTeamInvolved =
      doc.project_id in ctx.projDeptMap &&
      ctx.userDeptIds.has(ctx.projDeptMap[doc.project_id]);
    return Boolean(isDirect || isTeamInvolved);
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
}): Promise<RetrievedDocumentChunk[]> {
  const { question, workspaceId, userId, topK = 5 } = params;

  if (!workspaceId || !userId || !question.trim()) {
    return [];
  }

  // 1. Verify workspace membership & permissions server-side
  const accessCtx = await getUserWorkspaceAccessContext(workspaceId, userId);
  if (!accessCtx.isMember) {
    return [];
  }

  // 2. Embed the user's question with the exact same embedding model
  const queryVector = await generateEmbedding(question, 'RETRIEVAL_QUERY');

  // 3. Search Zilliz collection (fetch slightly more candidates to account for visibility filtering)
  const zillizHits = await searchDocumentChunks({
    vector: queryVector,
    workspaceId,
    topK: topK * 3,
  });

  if (!zillizHits.length) {
    return [];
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

  return results;
}

// Zilliz Cloud for GodsEye on Supabase: the same searches, writes and
// deletes as the web's src/lib/ai/zilliz.ts, over Zilliz's REST API v2
// (https://docs.zilliz.com/reference/restful/search-v2) because the web's
// Node SDK speaks gRPC. Same collections, fields, filters and results.
//
// The collections are made by the web (ensure…Collection there); here a
// missing collection means nothing has been stored yet: searches find
// nothing and writes are skipped, so an answer still comes from live data.

export const ZILLIZ_COLLECTION_NAME = Deno.env.get('ZILLIZ_COLLECTION') || 'ceodesk_document_chunks';
export const ZILLIZ_CONVERSATION_COLLECTION_NAME =
  Deno.env.get('ZILLIZ_CONVERSATION_COLLECTION') || 'ceodesk_conversation_chunks';
export const EMBEDDING_DIMENSION = Number(Deno.env.get('GEMINI_EMBEDDING_DIMENSION') || 768);

export interface ZillizSearchResult {
  id: string;
  score: number;
  workspace_id: string;
  document_id: string;
  chunk_id: string;
  page_number: number;
  element_type: string;
  visibility: string;
  department_id: string;
  project_id: string;
  owner_id: string;
}

export interface ConversationChunkVector {
  id: string;
  embedding: number[];
  workspace_id: string;
  chunk_id: string;
  source_type: string;
  channel_id: string;
  department_id: string;
  project_id: string;
  visibility: string;
  timestamp_start: number;
  timestamp_end: number;
}

export interface ConversationSearchResult {
  id: string;
  score: number;
  workspace_id: string;
  chunk_id: string;
  source_type: string;
  channel_id: string;
  department_id: string;
  project_id: string;
  visibility: string;
  timestamp_start: number;
  timestamp_end: number;
}

function sanitizeFilterValue(val: string): string {
  return String(val || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

// deno-lint-ignore no-explicit-any
async function call(path: string, body: Record<string, unknown>): Promise<any> {
  const endpoint = (Deno.env.get('ZILLIZ_ENDPOINT') || '').trim().replace(/\/+$/, '');
  const token = (Deno.env.get('ZILLIZ_TOKEN') || '').trim();
  if (!endpoint || !token) {
    throw new Error('Zilliz Cloud is not configured. Set the ZILLIZ_ENDPOINT and ZILLIZ_TOKEN secrets.');
  }
  const res = await fetch(`${endpoint}/v2/vectordb/${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || (json.code !== undefined && json.code !== 0)) {
    throw new Error(`Zilliz ${path} failed: ${json.message || res.status}`);
  }
  return json;
}

const known = new Map<string, boolean>();

/** Whether the web has made this collection (asked once per function start). */
async function hasCollection(name: string): Promise<boolean> {
  if (known.get(name)) return true;
  const json = await call('collections/has', { collectionName: name });
  const has = Boolean(json?.data?.has);
  if (has) known.set(name, true);
  return has;
}

export async function searchDocumentChunks(params: {
  vector: number[];
  workspaceId: string;
  topK?: number;
  extraFilter?: string;
}): Promise<ZillizSearchResult[]> {
  if (!(await hasCollection(ZILLIZ_COLLECTION_NAME))) return [];
  const wsFilter = `workspace_id == "${sanitizeFilterValue(params.workspaceId)}"`;
  const filter = params.extraFilter ? `(${wsFilter}) and (${params.extraFilter})` : wsFilter;
  const json = await call('entities/search', {
    collectionName: ZILLIZ_COLLECTION_NAME,
    data: [params.vector],
    annsField: 'embedding',
    limit: params.topK || 5,
    filter,
    searchParams: { metricType: 'COSINE' },
    outputFields: [
      'id',
      'workspace_id',
      'document_id',
      'chunk_id',
      'page_number',
      'element_type',
      'visibility',
      'department_id',
      'project_id',
      'owner_id',
    ],
  });
  // deno-lint-ignore no-explicit-any
  return (json.data || []).map((r: any) => ({
    id: String(r.id),
    score: Number(r.distance || 0),
    workspace_id: String(r.workspace_id || ''),
    document_id: String(r.document_id || ''),
    chunk_id: String(r.chunk_id || ''),
    page_number: Number(r.page_number || 1),
    element_type: String(r.element_type || 'page'),
    visibility: String(r.visibility || 'company'),
    department_id: String(r.department_id || ''),
    project_id: String(r.project_id || ''),
    owner_id: String(r.owner_id || ''),
  }));
}

export async function upsertConversationChunks(
  chunks: ConversationChunkVector[]
): Promise<{ upsertCount: number }> {
  if (!chunks.length) return { upsertCount: 0 };
  if (!(await hasCollection(ZILLIZ_CONVERSATION_COLLECTION_NAME))) return { upsertCount: 0 };
  const data = chunks.map((c) => ({
    id: String(c.id).slice(0, 128),
    embedding: c.embedding,
    workspace_id: String(c.workspace_id || '').slice(0, 128),
    chunk_id: String(c.chunk_id || c.id).slice(0, 128),
    source_type: String(c.source_type || 'chat_message').slice(0, 64),
    channel_id: String(c.channel_id || '').slice(0, 128),
    department_id: String(c.department_id || '').slice(0, 128),
    project_id: String(c.project_id || '').slice(0, 128),
    visibility: String(c.visibility || 'company').slice(0, 32),
    timestamp_start: Math.floor(Number(c.timestamp_start || 0)),
    timestamp_end: Math.floor(Number(c.timestamp_end || 0)),
  }));
  const json = await call('entities/upsert', { collectionName: ZILLIZ_CONVERSATION_COLLECTION_NAME, data });
  return { upsertCount: Number(json?.data?.upsertCount ?? data.length) };
}

export async function searchConversationChunks(params: {
  vector: number[];
  workspaceId: string;
  topK?: number;
  startMs?: number | null;
  endMs?: number | null;
}): Promise<ConversationSearchResult[]> {
  if (!(await hasCollection(ZILLIZ_CONVERSATION_COLLECTION_NAME))) return [];
  const filters: string[] = [`workspace_id == "${sanitizeFilterValue(params.workspaceId)}"`];
  if (typeof params.startMs === 'number' && Number.isFinite(params.startMs)) {
    filters.push(`timestamp_end >= ${Math.floor(params.startMs)}`);
  }
  if (typeof params.endMs === 'number' && Number.isFinite(params.endMs)) {
    filters.push(`timestamp_start <= ${Math.floor(params.endMs)}`);
  }
  const json = await call('entities/search', {
    collectionName: ZILLIZ_CONVERSATION_COLLECTION_NAME,
    data: [params.vector],
    annsField: 'embedding',
    limit: params.topK || 6,
    filter: filters.join(' and '),
    searchParams: { metricType: 'COSINE' },
    outputFields: [
      'id',
      'workspace_id',
      'chunk_id',
      'source_type',
      'channel_id',
      'department_id',
      'project_id',
      'visibility',
      'timestamp_start',
      'timestamp_end',
    ],
  });
  // deno-lint-ignore no-explicit-any
  return (json.data || []).map((r: any) => ({
    id: String(r.id),
    score: Number(r.distance || 0),
    workspace_id: String(r.workspace_id || ''),
    chunk_id: String(r.chunk_id || r.id),
    source_type: String(r.source_type || 'chat_message'),
    channel_id: String(r.channel_id || ''),
    department_id: String(r.department_id || ''),
    project_id: String(r.project_id || ''),
    visibility: String(r.visibility || 'company'),
    timestamp_start: Number(r.timestamp_start || 0),
    timestamp_end: Number(r.timestamp_end || 0),
  }));
}

export async function deleteConversationChunksByIds(chunkIds: string[], workspaceId?: string): Promise<void> {
  if (!chunkIds.length) return;
  if (!(await hasCollection(ZILLIZ_CONVERSATION_COLLECTION_NAME))) return;
  const idList = chunkIds.map((id) => `"${sanitizeFilterValue(id)}"`).join(', ');
  let filter = `id in [${idList}]`;
  if (workspaceId) filter = `(${filter}) and (workspace_id == "${sanitizeFilterValue(workspaceId)}")`;
  await call('entities/delete', { collectionName: ZILLIZ_CONVERSATION_COLLECTION_NAME, filter });
}

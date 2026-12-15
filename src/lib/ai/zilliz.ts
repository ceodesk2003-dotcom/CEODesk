import { MilvusClient, DataType, MetricType, IndexType } from '@zilliz/milvus2-sdk-node';

export const ZILLIZ_COLLECTION_NAME =
  process.env.ZILLIZ_COLLECTION || 'ceodesk_document_chunks';

export const ZILLIZ_CONVERSATION_COLLECTION_NAME =
  process.env.ZILLIZ_CONVERSATION_COLLECTION || 'ceodesk_conversation_chunks';

export const EMBEDDING_DIMENSION = Number(
  process.env.GEMINI_EMBEDDING_DIMENSION || 768
);

export interface DocumentChunkVector {
  id: string;
  embedding: number[];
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

let cachedClient: MilvusClient | null = null;

function sanitizeFilterValue(val: string): string {
  return String(val || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function getMilvusClient(): MilvusClient {
  if (cachedClient) return cachedClient;

  const address = process.env.ZILLIZ_ENDPOINT?.trim();
  const token = process.env.ZILLIZ_TOKEN?.trim();

  if (!address || !token) {
    throw new Error(
      'Zilliz Cloud is not configured. Please set ZILLIZ_ENDPOINT and ZILLIZ_TOKEN in .env.local.'
    );
  }

  cachedClient = new MilvusClient({
    address,
    token,
  });

  return cachedClient;
}

export async function listCollections(): Promise<string[]> {
  const client = getMilvusClient();
  const res = await client.showCollections();
  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz showCollections failed: ${res.status.reason}`);
  }
  return (res as any).collection_names || (res.data || []).map((c: any) => c.name).filter(Boolean);
}

export async function checkZillizConnection(): Promise<{
  connected: boolean;
  collections: string[];
}> {
  const collections = await listCollections();
  return {
    connected: true,
    collections,
  };
}

export async function describeCollection(collectionName = ZILLIZ_COLLECTION_NAME) {
  const client = getMilvusClient();
  const res = await client.describeCollection({
    collection_name: collectionName,
  });
  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz describeCollection failed: ${res.status.reason}`);
  }
  return res;
}

export async function ensureDocumentChunksCollection(): Promise<{
  collection: string;
  created: boolean;
}> {
  const client = getMilvusClient();
  const existing = await listCollections();

  if (existing.includes(ZILLIZ_COLLECTION_NAME)) {
    const desc = await describeCollection(ZILLIZ_COLLECTION_NAME);
    const embField = desc.schema?.fields?.find((f: any) => f.name === 'embedding');
    const dimParam = embField?.type_params?.find((p: any) => p.key === 'dim');
    const existingDim = dimParam ? Number(dimParam.value) : null;

    if (existingDim && existingDim !== EMBEDDING_DIMENSION) {
      throw new Error(
        `Existing collection "${ZILLIZ_COLLECTION_NAME}" has embedding dimension ${existingDim}, expected ${EMBEDDING_DIMENSION}.`
      );
    }

    await client.loadCollectionSync({
      collection_name: ZILLIZ_COLLECTION_NAME,
    });

    return { collection: ZILLIZ_COLLECTION_NAME, created: false };
  }

  const createRes = await client.createCollection({
    collection_name: ZILLIZ_COLLECTION_NAME,
    fields: [
      {
        name: 'id',
        description: 'Unique primary key',
        data_type: DataType.VarChar,
        is_primary_key: true,
        autoID: false,
        max_length: 128,
      },
      {
        name: 'embedding',
        description: `${EMBEDDING_DIMENSION}-dimensional dense vector`,
        data_type: DataType.FloatVector,
        dim: EMBEDDING_DIMENSION,
      },
      {
        name: 'workspace_id',
        description: 'Company workspace isolation ID',
        data_type: DataType.VarChar,
        max_length: 128,
        // Each company's pieces are stored together, so a search only reads
        // that company's data. Can only be set when the collection is created.
        is_partition_key: true,
      },
      {
        name: 'document_id',
        description: 'Supabase ai_documents.id reference',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'chunk_id',
        description: 'Supabase ai_document_chunks.id reference',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'page_number',
        description: 'Original PDF page number',
        data_type: DataType.Int32,
      },
      {
        name: 'element_type',
        description: 'text, table, chart, formula, or page',
        data_type: DataType.VarChar,
        max_length: 64,
      },
      {
        name: 'visibility',
        description: 'company, team, project, or private',
        data_type: DataType.VarChar,
        max_length: 32,
      },
      {
        name: 'department_id',
        description: 'Team/department reference',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'project_id',
        description: 'Project reference',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'owner_id',
        description: 'Document owner user ID',
        data_type: DataType.VarChar,
        max_length: 128,
      },
    ],
  });

  if (createRes.error_code && createRes.error_code !== 'Success') {
    throw new Error(`Failed to create collection: ${createRes.reason}`);
  }

  const indexRes = await client.createIndex({
    collection_name: ZILLIZ_COLLECTION_NAME,
    field_name: 'embedding',
    index_type: IndexType.AUTOINDEX,
    metric_type: MetricType.COSINE,
  });

  if (indexRes.error_code && indexRes.error_code !== 'Success') {
    throw new Error(`Failed to create index: ${indexRes.reason}`);
  }

  await client.loadCollectionSync({
    collection_name: ZILLIZ_COLLECTION_NAME,
  });

  return { collection: ZILLIZ_COLLECTION_NAME, created: true };
}

export async function insertDocumentChunks(
  chunks: DocumentChunkVector[]
): Promise<{ insertCount: number }> {
  if (!chunks.length) return { insertCount: 0 };

  await ensureDocumentChunksCollection();
  const client = getMilvusClient();

  const normalized = chunks.map((c) => ({
    id: String(c.id).slice(0, 128),
    embedding: c.embedding,
    workspace_id: String(c.workspace_id || '').slice(0, 128),
    document_id: String(c.document_id || '').slice(0, 128),
    chunk_id: String(c.chunk_id || '').slice(0, 128),
    page_number: Number(c.page_number || 1),
    element_type: String(c.element_type || 'page').slice(0, 64),
    visibility: String(c.visibility || 'company').slice(0, 32),
    department_id: String(c.department_id || '').slice(0, 128),
    project_id: String(c.project_id || '').slice(0, 128),
    owner_id: String(c.owner_id || '').slice(0, 128),
  }));

  const res = await client.insert({
    collection_name: ZILLIZ_COLLECTION_NAME,
    data: normalized,
  });

  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz insert failed: ${res.status.reason}`);
  }

  // Ensure data is flushed & searchable for immediate prototype queries
  await client.flushSync({ collection_names: [ZILLIZ_COLLECTION_NAME] });

  return { insertCount: Number(res.insert_cnt || normalized.length) };
}

export async function searchDocumentChunks(params: {
  vector: number[];
  workspaceId: string;
  topK?: number;
  extraFilter?: string;
}): Promise<ZillizSearchResult[]> {
  await ensureDocumentChunksCollection();
  const client = getMilvusClient();

  const wsFilter = `workspace_id == "${sanitizeFilterValue(params.workspaceId)}"`;
  const filter = params.extraFilter ? `(${wsFilter}) and (${params.extraFilter})` : wsFilter;

  const res = await client.search({
    collection_name: ZILLIZ_COLLECTION_NAME,
    vector: params.vector,
    limit: params.topK || 5,
    metric_type: MetricType.COSINE,
    filter,
    output_fields: [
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

  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz search failed: ${res.status.reason}`);
  }

  return (res.results || []).map((r: any) => ({
    id: String(r.id),
    score: Number(r.score || 0),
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

export async function deleteDocumentVectors(
  documentId: string,
  workspaceId?: string
): Promise<void> {
  const existing = await listCollections();
  if (!existing.includes(ZILLIZ_COLLECTION_NAME)) return;

  const client = getMilvusClient();
  let filter = `document_id == "${sanitizeFilterValue(documentId)}"`;
  if (workspaceId) {
    filter = `(${filter}) and (workspace_id == "${sanitizeFilterValue(workspaceId)}")`;
  }

  const res = await client.delete({
    collection_name: ZILLIZ_COLLECTION_NAME,
    filter,
  });

  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz delete failed: ${res.status.reason}`);
  }
}

export async function deleteVectorById(id: string): Promise<void> {
  const existing = await listCollections();
  if (!existing.includes(ZILLIZ_COLLECTION_NAME)) return;

  const client = getMilvusClient();
  const res = await client.delete({
    collection_name: ZILLIZ_COLLECTION_NAME,
    filter: `id == "${sanitizeFilterValue(id)}"`,
  });

  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz delete failed: ${res.status.reason}`);
  }
}

// ==============================================================================
// CONVERSATION MEMORY COLLECTION: ceodesk_conversation_chunks
// ==============================================================================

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

export async function ensureConversationChunksCollection(): Promise<{
  collection: string;
  created: boolean;
}> {
  const client = getMilvusClient();
  const existing = await listCollections();

  if (existing.includes(ZILLIZ_CONVERSATION_COLLECTION_NAME)) {
    const desc = await describeCollection(ZILLIZ_CONVERSATION_COLLECTION_NAME);
    const embField = desc.schema?.fields?.find((f: any) => f.name === 'embedding');
    const dimParam = embField?.type_params?.find((p: any) => p.key === 'dim');
    const existingDim = dimParam ? Number(dimParam.value) : null;

    if (existingDim && existingDim !== EMBEDDING_DIMENSION) {
      throw new Error(
        `Existing collection "${ZILLIZ_CONVERSATION_COLLECTION_NAME}" has embedding dimension ${existingDim}, expected ${EMBEDDING_DIMENSION}.`
      );
    }

    await client.loadCollectionSync({
      collection_name: ZILLIZ_CONVERSATION_COLLECTION_NAME,
    });

    return { collection: ZILLIZ_CONVERSATION_COLLECTION_NAME, created: false };
  }

  const createRes = await client.createCollection({
    collection_name: ZILLIZ_CONVERSATION_COLLECTION_NAME,
    fields: [
      {
        name: 'id',
        description: 'Unique primary key (Supabase ai_memory_chunks.id)',
        data_type: DataType.VarChar,
        is_primary_key: true,
        autoID: false,
        max_length: 128,
      },
      {
        name: 'embedding',
        description: `${EMBEDDING_DIMENSION}-dimensional dense vector`,
        data_type: DataType.FloatVector,
        dim: EMBEDDING_DIMENSION,
      },
      {
        name: 'workspace_id',
        description: 'Workspace isolation ID',
        data_type: DataType.VarChar,
        max_length: 128,
        is_partition_key: true,
      },
      {
        name: 'chunk_id',
        description: 'Supabase ai_memory_chunks.id reference',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'source_type',
        description: 'chat_message, issue_comment, eod_report, or godseye_chat',
        data_type: DataType.VarChar,
        max_length: 64,
      },
      {
        name: 'channel_id',
        description: 'Channel/context identifier',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'department_id',
        description: 'Team/department ID',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'project_id',
        description: 'Project ID',
        data_type: DataType.VarChar,
        max_length: 128,
      },
      {
        name: 'visibility',
        description: 'company, team, project, or private',
        data_type: DataType.VarChar,
        max_length: 32,
      },
      {
        name: 'timestamp_start',
        description: 'Earliest message UTC epoch ms',
        data_type: DataType.Int64,
      },
      {
        name: 'timestamp_end',
        description: 'Latest message UTC epoch ms',
        data_type: DataType.Int64,
      },
    ],
  });

  if (createRes.error_code && createRes.error_code !== 'Success') {
    throw new Error(`Failed to create conversation collection: ${createRes.reason}`);
  }

  const indexRes = await client.createIndex({
    collection_name: ZILLIZ_CONVERSATION_COLLECTION_NAME,
    field_name: 'embedding',
    index_type: IndexType.AUTOINDEX,
    metric_type: MetricType.COSINE,
  });

  if (indexRes.error_code && indexRes.error_code !== 'Success') {
    throw new Error(`Failed to create conversation index: ${indexRes.reason}`);
  }

  await client.loadCollectionSync({
    collection_name: ZILLIZ_CONVERSATION_COLLECTION_NAME,
  });

  return { collection: ZILLIZ_CONVERSATION_COLLECTION_NAME, created: true };
}

export async function upsertConversationChunks(
  chunks: ConversationChunkVector[]
): Promise<{ upsertCount: number }> {
  if (!chunks.length) return { upsertCount: 0 };

  await ensureConversationChunksCollection();
  const client = getMilvusClient();

  const normalized = chunks.map((c) => ({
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

  const res = await client.upsert({
    collection_name: ZILLIZ_CONVERSATION_COLLECTION_NAME,
    data: normalized,
  });

  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz conversation upsert failed: ${res.status.reason}`);
  }

  await client.flushSync({ collection_names: [ZILLIZ_CONVERSATION_COLLECTION_NAME] });

  return { upsertCount: Number((res as any).upsert_cnt || normalized.length) };
}

export async function searchConversationChunks(params: {
  vector: number[];
  workspaceId: string;
  topK?: number;
  startMs?: number | null;
  endMs?: number | null;
}): Promise<ConversationSearchResult[]> {
  await ensureConversationChunksCollection();
  const client = getMilvusClient();

  const filters: string[] = [
    `workspace_id == "${sanitizeFilterValue(params.workspaceId)}"`,
  ];
  if (typeof params.startMs === 'number' && Number.isFinite(params.startMs)) {
    filters.push(`timestamp_end >= ${Math.floor(params.startMs)}`);
  }
  if (typeof params.endMs === 'number' && Number.isFinite(params.endMs)) {
    filters.push(`timestamp_start <= ${Math.floor(params.endMs)}`);
  }

  const res = await client.search({
    collection_name: ZILLIZ_CONVERSATION_COLLECTION_NAME,
    vector: params.vector,
    limit: params.topK || 6,
    metric_type: MetricType.COSINE,
    filter: filters.join(' and '),
    output_fields: [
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

  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz conversation search failed: ${res.status.reason}`);
  }

  return (res.results || []).map((r: any) => ({
    id: String(r.id),
    score: Number(r.score || 0),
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

export async function deleteConversationChunksByIds(
  chunkIds: string[],
  workspaceId?: string
): Promise<void> {
  if (!chunkIds.length) return;
  const existing = await listCollections();
  if (!existing.includes(ZILLIZ_CONVERSATION_COLLECTION_NAME)) return;

  const client = getMilvusClient();
  const idList = chunkIds.map((id) => `"${sanitizeFilterValue(id)}"`).join(', ');
  let filter = `id in [${idList}]`;
  if (workspaceId) {
    filter = `(${filter}) and (workspace_id == "${sanitizeFilterValue(workspaceId)}")`;
  }

  const res = await client.delete({
    collection_name: ZILLIZ_CONVERSATION_COLLECTION_NAME,
    filter,
  });

  if (res.status?.error_code && res.status.error_code !== 'Success') {
    throw new Error(`Zilliz conversation delete failed: ${res.status.reason}`);
  }
}

// ==============================================================================
// WORKSPACE DELETION
// ==============================================================================

/**
 * Removes everything a deleted workspace left in both collections (document
 * pieces and conversation memory). Supabase's copies are removed by the
 * database itself (migration 38).
 */
export async function deleteWorkspaceVectors(workspaceId: string): Promise<void> {
  if (!workspaceId) return;
  const existing = await listCollections();
  const client = getMilvusClient();
  const filter = `workspace_id == "${sanitizeFilterValue(workspaceId)}"`;

  for (const collection of [ZILLIZ_COLLECTION_NAME, ZILLIZ_CONVERSATION_COLLECTION_NAME]) {
    if (!existing.includes(collection)) continue;
    const res = await client.delete({ collection_name: collection, filter });
    if (res.status?.error_code && res.status.error_code !== 'Success') {
      throw new Error(`Zilliz delete for workspace failed in ${collection}: ${res.status.reason}`);
    }
  }
}

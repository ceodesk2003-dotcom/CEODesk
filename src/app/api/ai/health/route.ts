import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSupabaseUser } from '@/lib/googleDriveServer';
import {
  ZILLIZ_COLLECTION_NAME,
  EMBEDDING_DIMENSION,
  checkZillizConnection,
  ensureDocumentChunksCollection,
  insertDocumentChunks,
  searchDocumentChunks,
  deleteVectorById,
} from '@/lib/ai/zilliz';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Health check disabled in production.' }, { status: 403 });
    }

    const user = await getAuthenticatedSupabaseUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const conn = await checkZillizConnection();
    const ensured = await ensureDocumentChunksCollection();

    const testId = `health_test_${Date.now()}`;
    const testWorkspace = '__health_check__';
    const testVector = Array.from({ length: EMBEDDING_DIMENSION }, (_, i) =>
      i === 0 ? 1.0 : 0.01 * ((i % 7) + 1)
    );

    // 1. Insert temporary test vector
    await insertDocumentChunks([
      {
        id: testId,
        embedding: testVector,
        workspace_id: testWorkspace,
        document_id: 'health_doc',
        chunk_id: 'health_chunk',
        page_number: 1,
        element_type: 'page',
        visibility: 'private',
        department_id: '',
        project_id: '',
        owner_id: user.id,
      },
    ]);

    // 2. Search using the same vector
    const searchResults = await searchDocumentChunks({
      vector: testVector,
      workspaceId: testWorkspace,
      topK: 3,
    });
    const found = searchResults.some((r) => r.id === testId);

    // 3. Delete temporary test vector
    await deleteVectorById(testId);

    return NextResponse.json({
      zilliz: conn.connected ? 'connected' : 'disconnected',
      collection: ensured.collection,
      collection_exists: true,
      collection_count: conn.collections.length,
      insert_test: 'passed',
      search_test: found ? 'passed' : 'failed',
      delete_test: 'passed',
      gemini_configured: Boolean(process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY2),
    });
  } catch (err: any) {
    console.error('[ai/health GET] Error:', err?.message || err);
    return NextResponse.json(
      {
        zilliz: 'error',
        collection: ZILLIZ_COLLECTION_NAME,
        error: err?.message || 'Zilliz health check failed.',
      },
      { status: 500 }
    );
  }
}

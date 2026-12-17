import { supabaseAdmin } from '../supabaseAdmin';
import { generateEmbedding, getGeminiChatModel } from './gemini';
import { logAiUsage } from './memoryWorker';
import { processPdfDocument } from './pdfProcessor';
import {
  isPdfFile,
  isSupportedTextFile,
  processTextDocument,
} from './textProcessor';
import {
  deleteDocumentVectors,
  insertDocumentChunks,
  DocumentChunkVector,
} from './zilliz';

export interface IngestDocumentParams {
  workspaceId: string;
  ownerId: string;
  documentName: string;
  pdfBuffer: Buffer;
  sourceType?: 'upload' | 'google_drive';
  sourceRef?: string | null;
  mimeType?: string;
  visibility?: 'company' | 'team' | 'project' | 'private';
  departmentId?: string | null;
  projectId?: string | null;
}

export type IngestPdfParams = IngestDocumentParams;

export interface IngestPdfResult {
  documentId: string;
  documentName: string;
  totalPages: number;
  chunksStored: number;
  vectorsInserted: number;
  indexingStatus: 'indexed';
}

export async function ingestDocument(
  params: IngestDocumentParams
): Promise<IngestPdfResult> {
  const {
    workspaceId,
    ownerId,
    documentName,
    pdfBuffer,
    sourceType = 'upload',
    sourceRef = null,
    mimeType = 'application/pdf',
    visibility = 'company',
    departmentId = null,
    projectId = null,
  } = params;

  let documentId: string | null = null;

  // Check for existing document with same source_ref in this workspace for safe re-indexing
  if (sourceRef) {
    const { data: existingDoc } = await supabaseAdmin
      .from('ai_documents')
      .select('id')
      .eq('workspace_id', workspaceId)
      .eq('source_ref', sourceRef)
      .maybeSingle();

    if (existingDoc?.id) {
      documentId = existingDoc.id;
      await deleteDocumentVectors(documentId, workspaceId);
      await supabaseAdmin
        .from('ai_document_chunks')
        .delete()
        .eq('document_id', documentId);

      await supabaseAdmin
        .from('ai_documents')
        .update({
          document_name: documentName,
          // Reading again also corrects who owns it (it follows the link's owner).
          owner_id: ownerId,
          visibility,
          department_id: departmentId,
          project_id: projectId,
          indexing_status: 'processing',
          error_message: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', documentId);
    }
  }

  if (!documentId) {
    const { data: insertedDoc, error: insertErr } = await supabaseAdmin
      .from('ai_documents')
      .insert({
        workspace_id: workspaceId,
        document_name: documentName,
        source_type: sourceType,
        source_ref: sourceRef,
        mime_type: mimeType,
        visibility,
        department_id: departmentId,
        project_id: projectId,
        owner_id: ownerId,
        total_pages: 0,
        indexing_status: 'processing',
      })
      .select('id')
      .single();

    if (insertErr || !insertedDoc?.id) {
      throw new Error(
        `Failed to create ai_documents record: ${insertErr?.message || 'Unknown error'}`
      );
    }
    documentId = insertedDoc.id;
  }

  try {
    // 1. Process document based on file type (PDF via Gemini multimodal, or text/md/py chunking)
    let processed;
    if (isPdfFile(documentName, mimeType)) {
      processed = await processPdfDocument(pdfBuffer, documentName);
    } else if (isSupportedTextFile(documentName, mimeType)) {
      processed = processTextDocument(pdfBuffer, documentName);
    } else {
      throw new Error(
        `Unsupported file format for "${documentName}". Supported formats: PDF, TXT, MD, PY, JSON, CSV, TS, JS, SQL, YAML.`
      );
    }

    // 2. Save structured page chunks to Supabase
    const chunkRows = processed.pages.map((page, index) => ({
      workspace_id: workspaceId,
      document_id: documentId,
      chunk_index: index,
      page_number: page.pageNumber,
      element_type: page.elementType,
      content_text: page.searchableText,
      structured_content: page.structured,
    }));

    const { data: savedChunks, error: chunksErr } = await supabaseAdmin
      .from('ai_document_chunks')
      .insert(chunkRows)
      .select('id, chunk_index, page_number, element_type, content_text');

    if (chunksErr || !savedChunks) {
      throw new Error(
        `Failed to store document chunks in Supabase: ${chunksErr?.message || 'Unknown error'}`
      );
    }

    // 3. Generate embeddings for each chunk using Gemini Embedding model
    const zillizVectors: DocumentChunkVector[] = [];
    for (const chunk of savedChunks) {
      const embedding = await generateEmbedding(
        chunk.content_text,
        'RETRIEVAL_DOCUMENT'
      );
      zillizVectors.push({
        id: chunk.id,
        embedding,
        workspace_id: workspaceId,
        document_id: documentId,
        chunk_id: chunk.id,
        page_number: chunk.page_number,
        element_type: chunk.element_type || 'page',
        visibility,
        department_id: departmentId || '',
        project_id: projectId || '',
        owner_id: ownerId,
      });
    }

    // 4. Insert vectors into Zilliz Cloud (must succeed before marking indexed)
    const { insertCount } = await insertDocumentChunks(zillizVectors);

    // 5. Mark ai_documents as indexed
    const { error: updateErr } = await supabaseAdmin
      .from('ai_documents')
      .update({
        total_pages: processed.totalPages,
        indexing_status: 'indexed',
        error_message: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', documentId);

    if (updateErr) {
      throw new Error(`Failed to update indexing status: ${updateErr.message}`);
    }

    // Record the AI work for this file: reading each PDF page (Gemini counts a
    // PDF page as about 258 input tokens, plus the instructions) and the
    // embeddings of the stored text. Estimates, like the other usage rows.
    const pdfPages = isPdfFile(documentName, mimeType) ? processed.totalPages : 0;
    const embeddedChars = savedChunks.reduce((n: number, c: any) => n + String(c.content_text || '').length, 0);
    await logAiUsage({
      workspaceId,
      userId: ownerId,
      operationType: 'document_index',
      modelName: pdfPages ? `${getGeminiChatModel()} + gemini-embedding-001` : 'gemini-embedding-001',
      inputTokens: pdfPages * (258 + 250) + Math.ceil(embeddedChars / 4),
    }).catch(() => {});

    return {
      documentId,
      documentName,
      totalPages: processed.totalPages,
      chunksStored: savedChunks.length,
      vectorsInserted: insertCount,
      indexingStatus: 'indexed',
    };
  } catch (err: any) {
    // Cleanup any partial Zilliz vectors so failed state never leaves stale vectors
    if (documentId) {
      await deleteDocumentVectors(documentId, workspaceId).catch(() => {});
      await supabaseAdmin
        .from('ai_documents')
        .update({
          indexing_status: 'failed',
          error_message: err?.message || 'Document ingestion failed.',
          updated_at: new Date().toISOString(),
        })
        .eq('id', documentId);
    }
    throw err;
  }
}

export const ingestPdfDocument = ingestDocument;

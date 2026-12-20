import { supabaseAdmin } from '../supabaseAdmin';
import { generateEmbedding, getGeminiEmbeddingModel } from './gemini';
import { buildMemoryChunks, NormalizedMemoryRecord } from './memoryChunker';
import {
  deleteConversationChunksByIds,
  upsertConversationChunks,
  ConversationChunkVector,
} from './zilliz';

export interface ProcessQueueResult {
  claimed: number;
  channelsProcessed: number;
  chunksUpserted: number;
  chunksDeleted: number;
  embeddingsGenerated: number;
  skippedUnchanged: number;
  failed: number;
}

export async function logAiUsage(params: {
  workspaceId: string;
  operationType: 'memory_embed' | 'query_embed' | 'chat_answer' | 'chat_summary' | 'document_index' | 'home_intent';
  modelName: string;
  inputTokens: number;
  estimatedCost?: number | null;
  userId?: string | null;
}): Promise<void> {
  try {
    await supabaseAdmin.from('ai_usage_logs').insert({
      workspace_id: params.workspaceId,
      operation_type: params.operationType,
      model_name: params.modelName,
      input_tokens: Math.max(0, Math.round(params.inputTokens)),
      estimated_cost: params.estimatedCost ?? null,
      user_id: params.userId ?? null,
    });
  } catch {
    // Usage logging must never break primary workflows
  }
}

function estimateTokensRough(text: string): number {
  return Math.ceil((text || '').length / 4);
}

async function fetchChannelContextRecords(params: {
  workspaceId: string;
  sourceType: 'chat_message' | 'issue_comment' | 'eod_report' | 'godseye_chat';
  sourceId: string;
}): Promise<{
  channelId: string;
  records: NormalizedMemoryRecord[];
} | null> {
  const { workspaceId, sourceType, sourceId } = params;

  if (sourceType === 'chat_message') {
    const { data: targetMsg } = await supabaseAdmin
      .from('chat_messages')
      .select('id, workspace_id, department_id, project_id, date_key')
      .eq('id', sourceId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!targetMsg) return null;

    // A message with no team and no project is in the company channel.
    let channelId = `company:${workspaceId}:${targetMsg.date_key}`;
    let channelLabel = 'Company';
    let visibility: 'company' | 'team' | 'project' = 'company';

    let query = supabaseAdmin
      .from('chat_messages')
      .select('id, workspace_id, department_id, project_id, sender_id, sender_name, message, date_key, created_at')
      .eq('workspace_id', workspaceId)
      .eq('date_key', targetMsg.date_key)
      .order('created_at', { ascending: true });

    if (targetMsg.project_id) {
      const { data: proj } = await supabaseAdmin
        .from('projects')
        .select('name')
        .eq('id', targetMsg.project_id)
        .maybeSingle();
      channelId = `project:${targetMsg.project_id}:${targetMsg.date_key}`;
      channelLabel = proj?.name ? `Project: ${proj.name}` : 'Project Channel';
      visibility = 'project';
      query = query.eq('project_id', targetMsg.project_id);
    } else if (targetMsg.department_id) {
      const { data: dept } = await supabaseAdmin
        .from('departments')
        .select('name')
        .eq('id', targetMsg.department_id)
        .maybeSingle();
      channelId = `dept:${targetMsg.department_id}:${targetMsg.date_key}`;
      channelLabel = dept?.name || 'Team Channel';
      visibility = 'team';
      query = query.eq('department_id', targetMsg.department_id).is('project_id', null);
    } else {
      // Only the company channel's own messages. Without this, a company
      // message gathered every team and project message of that day and
      // filed them as visible to the whole company.
      query = query.is('department_id', null).is('project_id', null);
    }

    const { data: rows } = await query;
    const records: NormalizedMemoryRecord[] = (rows || []).map((r: any) => ({
      sourceId: r.id,
      sourceType: 'chat_message',
      workspaceId: r.workspace_id,
      channelId,
      channelLabel,
      departmentId: r.department_id || null,
      projectId: r.project_id || null,
      senderId: r.sender_id || null,
      senderName: r.sender_name || 'Member',
      visibility,
      content: r.message || '',
      createdAt: r.created_at,
    }));

    return { channelId, records };
  }

  if (sourceType === 'issue_comment') {
    const { data: targetComment } = await supabaseAdmin
      .from('issue_comments')
      .select('id, workspace_id, issue_id')
      .eq('id', sourceId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!targetComment) return null;

    const { data: issue } = await supabaseAdmin
      .from('issues')
      .select('id, issue_key, title, department_id, project_id')
      .eq('id', targetComment.issue_id)
      .maybeSingle();

    const { data: rows } = await supabaseAdmin
      .from('issue_comments')
      .select('id, workspace_id, issue_id, author_id, author_name, body, created_at')
      .eq('workspace_id', workspaceId)
      .eq('issue_id', targetComment.issue_id)
      .order('created_at', { ascending: true });

    const channelId = `issue:${targetComment.issue_id}`;
    const channelLabel = issue?.issue_key
      ? `Issue ${issue.issue_key}: ${issue.title}`
      : 'Issue Discussion';
    const visibility: 'company' | 'team' | 'project' = issue?.project_id
      ? 'project'
      : issue?.department_id
      ? 'team'
      : 'company';

    const records: NormalizedMemoryRecord[] = (rows || []).map((r: any) => ({
      sourceId: r.id,
      sourceType: 'issue_comment',
      workspaceId: r.workspace_id,
      channelId,
      channelLabel,
      departmentId: issue?.department_id || null,
      projectId: issue?.project_id || null,
      senderId: r.author_id || null,
      senderName: r.author_name || 'Member',
      visibility,
      content: r.body || '',
      createdAt: r.created_at,
    }));

    return { channelId, records };
  }

  if (sourceType === 'eod_report') {
    const { data: r } = await supabaseAdmin
      .from('eod_reports')
      .select('id, workspace_id, user_id, department_id, report_date, done_summary, next_summary, blockers, mood, created_at')
      .eq('id', sourceId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (!r) return null;

    const [{ data: profile }, { data: dept }] = await Promise.all([
      supabaseAdmin
        .from('profiles')
        .select('first_name, last_name, email')
        .eq('id', r.user_id)
        .maybeSingle(),
      r.department_id
        ? supabaseAdmin.from('departments').select('name').eq('id', r.department_id).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    const senderName =
      profile?.first_name
        ? `${profile.first_name} ${profile.last_name || ''}`.trim()
        : profile?.email || 'Team Member';
    const channelId = `eod:${r.id}`;
    const channelLabel = dept?.name ? `EOD Report (${dept.name})` : 'EOD Report';
    const content = [
      `Report Date: ${r.report_date} | Mood: ${r.mood || 'on_track'}`,
      `Done: ${r.done_summary || ''}`,
      r.next_summary ? `Next: ${r.next_summary}` : '',
      r.blockers ? `Blockers: ${r.blockers}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return {
      channelId,
      records: [
        {
          sourceId: r.id,
          sourceType: 'eod_report',
          workspaceId: r.workspace_id,
          channelId,
          channelLabel,
          departmentId: r.department_id || null,
          projectId: null,
          senderId: r.user_id,
          senderName,
          // A report with no team is only its author's (the database rule, migration 46).
          visibility: r.department_id ? 'team' : 'private',
          content,
          createdAt: r.created_at,
        },
      ],
    };
  }

  if (sourceType === 'godseye_chat') {
    // GodsEye's own chat is not indexed as company memory: its earlier answers
    // are not records, and a wrong one was repeated as fact. Old jobs finish
    // here without indexing anything.
    return null;
  }

  return null;
}

/**
 * Rebuilds a channel/context batch and updates Supabase + Zilliz idempotently.
 */
async function syncChannelMemory(params: {
  workspaceId: string;
  sourceType: 'chat_message' | 'issue_comment' | 'eod_report' | 'godseye_chat';
  channelId: string;
  records: NormalizedMemoryRecord[];
}): Promise<{
  upserted: number;
  deleted: number;
  embeddingsGenerated: number;
  skippedUnchanged: number;
}> {
  const { workspaceId, sourceType, channelId, records } = params;

  const builtChunks = buildMemoryChunks(records);

  // Fetch existing chunks in Supabase for this channel
  const { data: existingRows } = await supabaseAdmin
    .from('ai_memory_chunks')
    .select('id, chunk_hash')
    .eq('workspace_id', workspaceId)
    .eq('channel_id', channelId);

  const existingList = existingRows || [];
  const existingByHash = new Map<string, string>();
  for (const row of existingList) {
    existingByHash.set(row.chunk_hash, row.id);
  }

  const retainedIds = new Set<string>();
  const vectorsToUpsert: ConversationChunkVector[] = [];
  let embeddingsGenerated = 0;
  let skippedUnchanged = 0;
  let totalInputTokens = 0;

  for (const chunk of builtChunks) {
    const existingId = existingByHash.get(chunk.chunkHash);
    if (existingId) {
      // Unchanged chunk — skip embedding API call completely!
      retainedIds.add(existingId);
      skippedUnchanged++;
      continue;
    }

    const { data: insertedChunk, error: insErr } = await supabaseAdmin
      .from('ai_memory_chunks')
      .insert({
        workspace_id: workspaceId,
        source_type: chunk.sourceType,
        source_ids: chunk.sourceIds,
        chunk_content: chunk.chunkContent,
        chunk_hash: chunk.chunkHash,
        channel_id: chunk.channelId,
        department_id: chunk.departmentId,
        project_id: chunk.projectId,
        sender_ids: chunk.senderIds,
        timestamp_start: chunk.timestampStart,
        timestamp_end: chunk.timestampEnd,
        visibility: chunk.visibility,
      })
      .select('id')
      .single();

    if (insErr || !insertedChunk?.id) {
      throw new Error(`Failed inserting ai_memory_chunks: ${insErr?.message}`);
    }

    retainedIds.add(insertedChunk.id);

    const embedding = await generateEmbedding(chunk.chunkContent, 'RETRIEVAL_DOCUMENT');
    embeddingsGenerated++;
    totalInputTokens += estimateTokensRough(chunk.chunkContent);

    vectorsToUpsert.push({
      id: insertedChunk.id,
      embedding,
      workspace_id: workspaceId,
      chunk_id: insertedChunk.id,
      source_type: sourceType,
      channel_id: chunk.channelId,
      department_id: chunk.departmentId || '',
      project_id: chunk.projectId || '',
      visibility: chunk.visibility,
      timestamp_start: new Date(chunk.timestampStart).getTime(),
      timestamp_end: new Date(chunk.timestampEnd).getTime(),
    });
  }

  if (vectorsToUpsert.length > 0) {
    await upsertConversationChunks(vectorsToUpsert);
    await logAiUsage({
      workspaceId,
      operationType: 'memory_embed',
      modelName: getGeminiEmbeddingModel(),
      inputTokens: totalInputTokens,
    });
  }

  // Delete obsolete/stale chunks for this channel from both Zilliz and Supabase
  const staleIds = existingList
    .map((r: any) => r.id)
    .filter((id: string) => !retainedIds.has(id));

  if (staleIds.length > 0) {
    await deleteConversationChunksByIds(staleIds, workspaceId);
    await supabaseAdmin
      .from('ai_memory_chunks')
      .delete()
      .in('id', staleIds);
  }

  return {
    upserted: vectorsToUpsert.length,
    deleted: staleIds.length,
    embeddingsGenerated,
    skippedUnchanged,
  };
}

/**
 * Handles a deleted source_id by finding any ai_memory_chunks containing it,
 * removing the deleted message, and rebuilding or deleting the chunk.
 */
async function handleDeletedSourceRecord(params: {
  workspaceId: string;
  sourceType: 'chat_message' | 'issue_comment' | 'eod_report' | 'godseye_chat';
  sourceId: string;
}): Promise<{ upserted: number; deleted: number; embeddingsGenerated: number }> {
  const { workspaceId, sourceType, sourceId } = params;

  const { data: affectedChunks } = await supabaseAdmin
    .from('ai_memory_chunks')
    .select('id, channel_id, source_ids')
    .eq('workspace_id', workspaceId)
    .contains('source_ids', [sourceId]);

  if (!affectedChunks || affectedChunks.length === 0) {
    return { upserted: 0, deleted: 0, embeddingsGenerated: 0 };
  }

  let totalUpserted = 0;
  let totalDeleted = 0;
  let totalEmbeddings = 0;

  for (const chunk of affectedChunks) {
    const remainingIds: string[] = (chunk.source_ids || []).filter(
      (id: string) => id !== sourceId
    );

    if (remainingIds.length === 0) {
      await deleteConversationChunksByIds([chunk.id], workspaceId);
      await supabaseAdmin.from('ai_memory_chunks').delete().eq('id', chunk.id);
      totalDeleted++;
      continue;
    }

    // Rebuild from a surviving sibling record in the same channel
    const siblingId = remainingIds[0];
    const ctx = await fetchChannelContextRecords({
      workspaceId,
      sourceType,
      sourceId: siblingId,
    });

    if (!ctx || ctx.records.length === 0) {
      await deleteConversationChunksByIds([chunk.id], workspaceId);
      await supabaseAdmin.from('ai_memory_chunks').delete().eq('id', chunk.id);
      totalDeleted++;
    } else {
      const res = await syncChannelMemory({
        workspaceId,
        sourceType,
        channelId: ctx.channelId,
        records: ctx.records,
      });
      totalUpserted += res.upserted;
      totalDeleted += res.deleted;
      totalEmbeddings += res.embeddingsGenerated;
    }
  }

  return {
    upserted: totalUpserted,
    deleted: totalDeleted,
    embeddingsGenerated: totalEmbeddings,
  };
}

export async function processPendingMemoryQueue(options?: {
  workspaceId?: string | null;
  limit?: number;
  ignoreDebounce?: boolean;
}): Promise<ProcessQueueResult> {
  const limit = options?.limit ?? 50;
  const nowIso = new Date().toISOString();

  // Jobs that are due, plus jobs whose run stopped before finishing (the
  // server was stopped or timed out): those are taken again once their
  // lease (below) runs out.
  const due = <T extends { or: (filter: string) => T; eq: (c: string, v: any) => T }>(q: T): T => {
    const pending = options?.ignoreDebounce ? 'status.eq.pending' : `and(status.eq.pending,available_at.lte."${nowIso}")`;
    const stalled = `and(status.eq.processing,available_at.lte."${nowIso}")`;
    const filtered = q.or(`${pending},${stalled}`);
    return options?.workspaceId ? filtered.eq('workspace_id', options.workspaceId) : filtered;
  };

  const { data: candidates, error } = await due(
    supabaseAdmin.from('ai_index_queue').select('id').order('created_at', { ascending: true }).limit(limit) as any
  );
  if (error) {
    throw new Error(`Failed to fetch ai_index_queue: ${error.message}`);
  }

  // Claim them in one step. Only rows still due are updated, so when two
  // runs start together (two questions at once) each job goes to one of
  // them, and Gemini is never paid twice for the same work. The claim is a
  // 5-minute lease: if this run stops, the job becomes due again.
  let queueItems: any[] = [];
  if (candidates && candidates.length > 0) {
    const leaseIso = new Date(Date.now() + 5 * 60_000).toISOString();
    const { data: claimed, error: claimError } = await due(
      supabaseAdmin
        .from('ai_index_queue')
        .update({ status: 'processing', available_at: leaseIso })
        .in('id', candidates.map((c: any) => c.id)) as any
    ).select('*');
    if (claimError) {
      throw new Error(`Failed to claim ai_index_queue items: ${claimError.message}`);
    }
    queueItems = (claimed || []).sort((a: any, b: any) => String(a.created_at).localeCompare(String(b.created_at)));
  }

  if (!queueItems || queueItems.length === 0) {
    return {
      claimed: 0,
      channelsProcessed: 0,
      chunksUpserted: 0,
      chunksDeleted: 0,
      embeddingsGenerated: 0,
      skippedUnchanged: 0,
      failed: 0,
    };
  }

  let chunksUpserted = 0;
  let chunksDeleted = 0;
  let embeddingsGenerated = 0;
  let skippedUnchanged = 0;
  let failed = 0;
  const processedChannels = new Set<string>();

  for (const item of queueItems) {
    try {
      if (item.operation === 'delete') {
        const delRes = await handleDeletedSourceRecord({
          workspaceId: item.workspace_id,
          sourceType: item.source_type,
          sourceId: item.source_id,
        });
        chunksUpserted += delRes.upserted;
        chunksDeleted += delRes.deleted;
        embeddingsGenerated += delRes.embeddingsGenerated;
      } else {
        const ctx = await fetchChannelContextRecords({
          workspaceId: item.workspace_id,
          sourceType: item.source_type,
          sourceId: item.source_id,
        });

        if (ctx && !processedChannels.has(`${item.workspace_id}:${ctx.channelId}`)) {
          processedChannels.add(`${item.workspace_id}:${ctx.channelId}`);
          const syncRes = await syncChannelMemory({
            workspaceId: item.workspace_id,
            sourceType: item.source_type,
            channelId: ctx.channelId,
            records: ctx.records,
          });
          chunksUpserted += syncRes.upserted;
          chunksDeleted += syncRes.deleted;
          embeddingsGenerated += syncRes.embeddingsGenerated;
          skippedUnchanged += syncRes.skippedUnchanged;
        }
      }

      // Done: the job is removed, so the list holds only work still to do.
      await supabaseAdmin.from('ai_index_queue').delete().eq('id', item.id);
    } catch (err: any) {
      failed++;
      const nextAttempt = Number(item.attempt_count || 0) + 1;
      await supabaseAdmin
        .from('ai_index_queue')
        .update({
          status: nextAttempt >= 5 ? 'failed' : 'pending',
          attempt_count: nextAttempt,
          available_at: new Date(Date.now() + 60_000 * nextAttempt).toISOString(),
          error_message: err?.message || 'Queue processing error',
        })
        .eq('id', item.id);
    }
  }

  return {
    claimed: queueItems.length,
    channelsProcessed: processedChannels.size,
    chunksUpserted,
    chunksDeleted,
    embeddingsGenerated,
    skippedUnchanged,
    failed,
  };
}

/**
 * Brings one workspace's memory up to date before GodsEye answers a question
 * there (the memory is filled on demand: there's no schedule).
 *
 * It works in small batches until nothing is due or `budgetMs` has passed;
 * then the answer goes ahead. Work still running at that point finishes in
 * the background, and anything left over is picked up by the next question.
 * Messages from the last few seconds are still waiting out their 45-second
 * grouping delay; GodsEye reads those directly anyway.
 * Never throws: a memory problem must not stop the answer.
 */
export async function catchUpWorkspaceMemory(workspaceId: string, budgetMs = 6000): Promise<void> {
  const BATCH = 25;
  const deadline = Date.now() + budgetMs;
  const work = (async () => {
    while (Date.now() < deadline) {
      const res = await processPendingMemoryQueue({ workspaceId, limit: BATCH });
      if (res.claimed < BATCH) break;
    }
  })().catch((err) => {
    console.error('[memory catch-up] Failed for workspace', workspaceId, err?.message || err);
  });
  let timer: ReturnType<typeof setTimeout> | null = null;
  await Promise.race([work, new Promise<void>((resolve) => (timer = setTimeout(resolve, budgetMs)))]);
  if (timer) clearTimeout(timer);
}

import { supabaseAdmin } from '../supabaseAdmin';
import { generateEmbedding, getGeminiEmbeddingModel } from './gemini';
import { logAiUsage } from './memoryWorker';
import { getUserWorkspaceAccessContext } from './retrieveDocuments';
import {
  formatTimestampInTimezone,
  getUserTimezone,
  resolveRelativeDateRange,
  ResolvedDateRange,
} from './timezone';
import { searchConversationChunks } from './zilliz';

export interface MemoryNavigationTarget {
  kind: 'channel' | 'project_channel' | 'issue' | 'eod' | 'document' | 'godseye';
  departmentId?: string | null;
  projectId?: string | null;
  issueId?: string | null;
  issueKey?: string | null;
  documentId?: string | null;
}

export interface RetrievedMemoryItem {
  id: string;
  sourceType: 'chat_message' | 'issue_comment' | 'eod_report' | 'godseye_chat';
  authorName: string;
  channelLabel: string;
  content: string;
  createdAtUtc: string;
  createdAtLocal: string;
  retrievalSource: 'supabase_sql' | 'zilliz_semantic';
  score?: number;
  target?: MemoryNavigationTarget;
}

export interface HybridMemoryResult {
  timeZone: string;
  resolvedRange: ResolvedDateRange | null;
  items: RetrievedMemoryItem[];
}

function canUserAccessMemory(
  record: {
    workspace_id: string;
    visibility: string;
    department_id: string | null;
    project_id: string | null;
    sender_ids?: string[];
    owner_id?: string | null;
  },
  workspaceId: string,
  userId: string,
  ctx: Awaited<ReturnType<typeof getUserWorkspaceAccessContext>>
): boolean {
  if (!ctx.isMember) return false;
  if (record.workspace_id !== workspaceId) return false;
  if (record.owner_id === userId) return true;
  if (Array.isArray(record.sender_ids) && record.sender_ids.includes(userId)) {
    return true;
  }

  const vis = record.visibility || 'company';
  if (vis === 'private') {
    return record.owner_id === userId || Boolean(record.sender_ids?.includes(userId));
  }
  if (ctx.isCeo) return true;
  if (vis === 'company') return true;
  if (vis === 'team') {
    return Boolean(record.department_id && ctx.userDeptIds.has(record.department_id));
  }
  if (vis === 'project') {
    if (!record.project_id) return false;
    const isDirect = ctx.userProjIds.has(record.project_id);
    const isTeamInvolved =
      record.project_id in ctx.projDeptMap &&
      ctx.userDeptIds.has(ctx.projDeptMap[record.project_id]);
    return Boolean(isDirect || isTeamInvolved);
  }
  return false;
}

async function fetchExactAndRecentFromSupabase(params: {
  workspaceId: string;
  userId: string;
  timeZone: string;
  resolvedRange: ResolvedDateRange | null;
  accessCtx: Awaited<ReturnType<typeof getUserWorkspaceAccessContext>>;
}): Promise<{ items: RetrievedMemoryItem[]; coveredSourceIds: Set<string> }> {
  const { workspaceId, userId, timeZone, resolvedRange, accessCtx } = params;

  // Lookup department and project names for human-readable channel labels
  const [{ data: depts }, { data: projs }] = await Promise.all([
    supabaseAdmin.from('departments').select('id, name').eq('workspace_id', workspaceId),
    supabaseAdmin.from('projects').select('id, name').eq('workspace_id', workspaceId),
  ]);
  const deptNameMap = new Map<string, string>(
    (depts || []).map((d: any) => [d.id, d.name])
  );
  const projNameMap = new Map<string, string>(
    (projs || []).map((p: any) => [p.id, p.name])
  );

  // If no explicit range was asked, look at the last 72 hours for recent/unindexed context
  const defaultSinceIso = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
  const startIso = resolvedRange ? resolvedRange.startIso : defaultSinceIso;
  const endIso = resolvedRange ? resolvedRange.endIso : new Date().toISOString();

  const [chatRes, commentRes, eodRes, godsEyeRes] = await Promise.all([
    supabaseAdmin
      .from('chat_messages')
      .select('id, workspace_id, department_id, project_id, sender_id, sender_name, message, created_at')
      .eq('workspace_id', workspaceId)
      .gte('created_at', startIso)
      .lte('created_at', endIso)
      .order('created_at', { ascending: false })
      .limit(30),
    supabaseAdmin
      .from('issue_comments')
      .select('id, workspace_id, issue_id, author_id, author_name, body, created_at, issues(issue_key, title, department_id, project_id)')
      .eq('workspace_id', workspaceId)
      .gte('created_at', startIso)
      .lte('created_at', endIso)
      .order('created_at', { ascending: false })
      .limit(20),
    supabaseAdmin
      .from('eod_reports')
      .select('id, workspace_id, user_id, department_id, report_date, done_summary, next_summary, blockers, mood, created_at, profiles(first_name, last_name, email)')
      .eq('workspace_id', workspaceId)
      .gte('created_at', startIso)
      .lte('created_at', endIso)
      .order('created_at', { ascending: false })
      .limit(15),
    // GodsEye's own chat is not read as company memory (see below).
    Promise.resolve({ data: [] as any[] }),
  ]);

  const items: RetrievedMemoryItem[] = [];
  const coveredSourceIds = new Set<string>();

  for (const r of chatRes.data || []) {
    const vis = r.project_id ? 'project' : r.department_id ? 'team' : 'company';
    if (
      !canUserAccessMemory(
        {
          workspace_id: r.workspace_id,
          visibility: vis,
          department_id: r.department_id,
          project_id: r.project_id,
          owner_id: r.sender_id,
        },
        workspaceId,
        userId,
        accessCtx
      )
    ) {
      continue;
    }

    const channelLabel = r.project_id
      ? `Project: ${projNameMap.get(r.project_id) || 'Project'}`
      : r.department_id
      ? `${deptNameMap.get(r.department_id) || 'Team'} channel`
      : 'Workspace channel';

    coveredSourceIds.add(r.id);
    items.push({
      id: r.id,
      sourceType: 'chat_message',
      authorName: r.sender_name || 'Team Member',
      channelLabel,
      content: r.message || '',
      createdAtUtc: r.created_at,
      createdAtLocal: formatTimestampInTimezone(r.created_at, timeZone),
      retrievalSource: 'supabase_sql',
      target: r.project_id
        ? { kind: 'project_channel', projectId: r.project_id, departmentId: r.department_id }
        : { kind: 'channel', departmentId: r.department_id },
    });
  }

  for (const r of commentRes.data || []) {
    const iss: any = Array.isArray(r.issues) ? r.issues[0] : r.issues;
    const vis = iss?.project_id ? 'project' : iss?.department_id ? 'team' : 'company';
    if (
      !canUserAccessMemory(
        {
          workspace_id: r.workspace_id,
          visibility: vis,
          department_id: iss?.department_id || null,
          project_id: iss?.project_id || null,
          owner_id: r.author_id,
        },
        workspaceId,
        userId,
        accessCtx
      )
    ) {
      continue;
    }

    const channelLabel = iss?.issue_key
      ? `Issue ${iss.issue_key} (${iss.title})`
      : 'Issue Comment';

    coveredSourceIds.add(r.id);
    items.push({
      id: r.id,
      sourceType: 'issue_comment',
      authorName: r.author_name || 'Team Member',
      channelLabel,
      content: r.body || '',
      createdAtUtc: r.created_at,
      createdAtLocal: formatTimestampInTimezone(r.created_at, timeZone),
      retrievalSource: 'supabase_sql',
      target: {
        kind: 'issue',
        issueId: r.issue_id,
        issueKey: iss?.issue_key || null,
        departmentId: iss?.department_id || null,
        projectId: iss?.project_id || null,
      },
    });
  }

  for (const r of eodRes.data || []) {
    // A report with no team is only its author's (the database rule, migration 46).
    const vis = r.department_id ? 'team' : 'private';
    if (
      !canUserAccessMemory(
        {
          workspace_id: r.workspace_id,
          visibility: vis,
          department_id: r.department_id,
          project_id: null,
          owner_id: r.user_id,
        },
        workspaceId,
        userId,
        accessCtx
      )
    ) {
      continue;
    }

    const prof: any = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles;
    const authorName = prof?.first_name
      ? `${prof.first_name} ${prof.last_name || ''}`.trim()
      : prof?.email || 'Team Member';
    const channelLabel = r.department_id
      ? `EOD Report (${deptNameMap.get(r.department_id) || 'Team'})`
      : 'EOD Report';

    const content = [
      `Date: ${r.report_date} | Mood: ${r.mood || 'on_track'}`,
      `Done: ${r.done_summary || ''}`,
      r.next_summary ? `Next: ${r.next_summary}` : '',
      r.blockers ? `Blockers: ${r.blockers}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    coveredSourceIds.add(r.id);
    items.push({
      id: r.id,
      sourceType: 'eod_report',
      authorName,
      channelLabel,
      content,
      createdAtUtc: r.created_at,
      createdAtLocal: formatTimestampInTimezone(r.created_at, timeZone),
      retrievalSource: 'supabase_sql',
      target: {
        kind: 'eod',
        departmentId: r.department_id || null,
      },
    });
  }

  for (const r of godsEyeRes.data || []) {
    coveredSourceIds.add(r.id);
    items.push({
      id: r.id,
      sourceType: 'godseye_chat',
      authorName: r.sender === 'ai' || r.sender === 'GodsEye' ? 'GodsEye AI' : 'You',
      channelLabel: 'GodsEye AI Chat',
      content: r.message || '',
      createdAtUtc: r.created_at,
      createdAtLocal: formatTimestampInTimezone(r.created_at, timeZone),
      retrievalSource: 'supabase_sql',
    });
  }

  return { items, coveredSourceIds };
}

export async function retrieveHybridConversationMemory(params: {
  question: string;
  workspaceId: string;
  userId: string;
  topK?: number;
  /** Optional: reuse an access check and question embedding already made for this request. */
  accessCtx?: Awaited<ReturnType<typeof getUserWorkspaceAccessContext>>;
  queryVector?: Promise<number[]>;
}): Promise<HybridMemoryResult> {
  const { question, workspaceId, userId, topK = 6 } = params;
  const timeZone = await getUserTimezone(userId);
  const resolvedRange = resolveRelativeDateRange(question, timeZone);

  const accessCtx = params.accessCtx || (await getUserWorkspaceAccessContext(workspaceId, userId));
  if (!accessCtx.isMember) {
    return { timeZone, resolvedRange, items: [] };
  }

  // A. Exact & Recent Supabase SQL Retrieval
  const { items: sqlItems, coveredSourceIds } = await fetchExactAndRecentFromSupabase({
    workspaceId,
    userId,
    timeZone,
    resolvedRange,
    accessCtx,
  });

  // B. Semantic Zilliz Retrieval
  const semanticItems: RetrievedMemoryItem[] = [];
  try {
    const queryVector = await (params.queryVector || generateEmbedding(question, 'RETRIEVAL_QUERY'));
    await logAiUsage({
      workspaceId,
      operationType: 'query_embed',
      modelName: getGeminiEmbeddingModel(),
      inputTokens: Math.ceil(question.length / 4),
    });

    const hits = await searchConversationChunks({
      vector: queryVector,
      workspaceId,
      topK: topK * 2,
      startMs: resolvedRange ? resolvedRange.startMs : null,
      endMs: resolvedRange ? resolvedRange.endMs : null,
    });

    if (hits.length > 0) {
      const chunkIds = Array.from(new Set(hits.map((h) => h.chunk_id || h.id)));
      const { data: chunks } = await supabaseAdmin
        .from('ai_memory_chunks')
        .select('*')
        .in('id', chunkIds)
        .eq('workspace_id', workspaceId);

      const chunkMap = new Map<string, any>();
      (chunks || []).forEach((c: any) => chunkMap.set(c.id, c));

      // Resolve issue_id for historical issue_comment chunks so clicking opens the exact issue drawer
      const commentIdsToResolve = (chunks || [])
        .filter((c: any) => c.source_type === 'issue_comment' && Array.isArray(c.source_ids) && c.source_ids[0])
        .map((c: any) => c.source_ids[0]);
      const commentToIssueId = new Map<string, string>();
      if (commentIdsToResolve.length > 0) {
        const { data: commentRows } = await supabaseAdmin
          .from('issue_comments')
          .select('id, issue_id')
          .in('id', commentIdsToResolve);
        (commentRows || []).forEach((cr: any) => {
          if (cr.id && cr.issue_id) commentToIssueId.set(cr.id, cr.issue_id);
        });
      }

      for (const hit of hits) {
        const chunk = chunkMap.get(hit.chunk_id || hit.id);
        if (!chunk) continue;
        // GodsEye's own earlier answers are not company records. Fed back as
        // "memory", one wrong answer was repeated as fact in later answers.
        if (chunk.source_type === 'godseye_chat') continue;

        if (
          !canUserAccessMemory(
            {
              workspace_id: chunk.workspace_id,
              // Reports with no team were once stored as company-wide; they are the author's only.
              visibility: chunk.source_type === 'eod_report' && !chunk.department_id ? 'private' : chunk.visibility,
              department_id: chunk.department_id,
              project_id: chunk.project_id,
              sender_ids: chunk.sender_ids,
            },
            workspaceId,
            userId,
            accessCtx
          )
        ) {
          continue;
        }

        // Skip chunk if all of its source_ids are already covered by exact SQL results
        const sourceIds: string[] = chunk.source_ids || [];
        if (
          sourceIds.length > 0 &&
          sourceIds.every((id) => coveredSourceIds.has(id))
        ) {
          continue;
        }

        const resolvedIssueId =
          chunk.source_type === 'issue_comment' && sourceIds[0]
            ? commentToIssueId.get(sourceIds[0]) || null
            : null;

        const target: MemoryNavigationTarget =
          chunk.source_type === 'issue_comment'
            ? {
                kind: 'issue',
                issueId: resolvedIssueId,
                departmentId: chunk.department_id || null,
                projectId: chunk.project_id || null,
              }
            : chunk.source_type === 'eod_report'
            ? {
                kind: 'eod',
                departmentId: chunk.department_id || null,
              }
            : chunk.source_type === 'godseye_chat'
            ? { kind: 'godseye' }
            : chunk.project_id
            ? {
                kind: 'project_channel',
                projectId: chunk.project_id,
                departmentId: chunk.department_id || null,
              }
            : {
                kind: 'channel',
                departmentId: chunk.department_id || null,
              };

        semanticItems.push({
          id: chunk.id,
          sourceType: chunk.source_type,
          authorName: 'Historical Conversation',
          channelLabel: chunk.channel_id || chunk.source_type,
          content: chunk.chunk_content,
          createdAtUtc: chunk.timestamp_start,
          createdAtLocal: `${formatTimestampInTimezone(
            chunk.timestamp_start,
            timeZone
          )} – ${formatTimestampInTimezone(chunk.timestamp_end, timeZone)}`,
          retrievalSource: 'zilliz_semantic',
          score: hit.score,
          target,
        });

        if (semanticItems.length >= topK) break;
      }
    }
  } catch (err: any) {
    console.warn('[retrieveHybridConversationMemory] Semantic search skipped:', err?.message);
  }

  // C. Combine and sort chronologically by original UTC timestamp
  const combined = [...semanticItems, ...sqlItems].sort(
    (a, b) => new Date(a.createdAtUtc).getTime() - new Date(b.createdAtUtc).getTime()
  );

  return {
    timeZone,
    resolvedRange,
    items: combined,
  };
}

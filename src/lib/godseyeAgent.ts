import { supabaseAdmin as supabase } from './supabaseAdmin';
import Fuse from 'fuse.js';
import { StateGraph, START, END } from '@langchain/langgraph';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage } from '@langchain/core/messages';
import { generateEmbedding, getGeminiChatModel } from './ai/gemini';
import {
  canUserAccessDocument,
  getUserWorkspaceAccessContext,
  normalizeDocumentName,
  quotedDocumentNames,
  retrieveDocuments,
  RetrievedDocumentChunk,
  WorkspaceAccessContext,
} from './ai/retrieveDocuments';
import {
  retrieveHybridConversationMemory,
  HybridMemoryResult,
} from './ai/retrieveMemory';
import { logAiUsage } from './ai/memoryWorker';
import { DEFAULT_TIMEZONE, formatTimestampInTimezone, getUserTimezone } from './ai/timezone';
import { dateInTimeZone, isOnLocalDate } from './dates';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY2 || process.env.GEMINI_API_KEY;

/**
 * Same model and settings as before; only failure handling changes: a failed
 * call is retried at most twice (LangChain's default is six, so one question
 * could be billed seven times and hang for minutes during an outage).
 */
function chatModel(temperature: number) {
  return new ChatGoogleGenerativeAI({
    apiKey: GEMINI_API_KEY,
    model: getGeminiChatModel(),
    temperature,
    maxRetries: 2,
  });
}


const CONVERSATIONAL_PROMPT = `
You are GodsEye, an executive assistant AI for CEODesk. Write clean, uncluttered, plain-language answers.

STYLE & CLARITY RULES:
1. Be concise and direct: lead with a 1–2 sentence takeaway, followed by short, scannable bullets only if needed. Avoid long paragraphs or wordy parentheticals.
2. Use simple, everyday language so anyone can understand without technical, marketing, or finance knowledge (translate jargon into what it actually means for customers, deadlines, or the business).
3. Keep helpful anchors: **people's names** (bold), *team/project names* (italics), and task IDs (e.g., ERR-103, CEO-105).
4. Do NOT repeat inline "(Source, Date, Time)" citations on every bullet—clickable source cards appear right below your reply. Only include exact dates/times inline when the user asks "when" something happened or when a deadline matters.

ACCURACY RULES:
5. Use only the records below: LIVE TASKS, team records, conversation memory and documents. Earlier GodsEye answers in the conversation history are not records. They can be out of date or wrong, so never repeat a fact from them that the records don't support.
6. LIVE TASKS is the current truth for tasks: key, type, status, severity, owner, team, project and due date. Name a task's owner only as written there. "No owner" means nobody owns it. Use each status word exactly as written: "Pending" means not started yet; never add a stage such as "review" unless the status is "In Review".
7. Never invent decisions, reasons, dates, numbers or people. A task's title is not a decision and not a reason. If the records don't answer the question, say so plainly first, naming what was asked about (for example: "I don't find <the thing asked about> in the records."). You may then mention a related record, marked clearly as related, not as the answer. When the question describes a document loosely ("the sales document", "our pricing file"), answer from the retrieved document that matches the description and name it (for example: "TEST Scope Sales says …"). Don't say that you don't find a document with that name: a description is not a name.
8. For questions about errors, risks or urgent work, check LIVE TASKS for errors and their severity, blocked tasks and overdue due dates.
9. Tasks are activity. If LIVE TASKS has tasks for a team, never say that the team had no activity or no updates. If there are no messages or reports, say that, and then give the tasks.
10. A person is "at risk" or "blocked" only if they sent an end-of-day report with that mood. Describe a risky task (a critical error, a blocked or overdue task) as a task risk, with its owner. Never say that its owner is at risk.
11. Never add closing filler ("Is there anything else I can help you with?") or AI signatures.
`;

async function getAccessibleDepartments(
  workspaceId: string,
  userId?: string,
  knownCtx?: WorkspaceAccessContext | null
) {
  if (!workspaceId) return [];
  try {
    const [{ data, error }, accessCtx] = await Promise.all([
      supabase
        .from('departments')
        .select('id, name, workspace_id')
        .eq('workspace_id', workspaceId),
      knownCtx
        ? Promise.resolve(knownCtx)
        : userId
        ? getUserWorkspaceAccessContext(workspaceId, userId)
        : Promise.resolve(null),
    ]);
    if (error) throw error;
    const allDepts = data || [];
    if (!accessCtx) return [];
    if (!accessCtx.isMember) return [];
    if (accessCtx.isCeo) return allDepts;
    return allDepts.filter((d: any) => accessCtx.userDeptIds.has(String(d.id)));
  } catch (error: any) {
    console.error('[getAccessibleDepartments] Error:', error.message || error);
    return [];
  }
}

function findDepartmentByName(departmentName: string, depts: any[]) {
  try {
    if (!depts.length) return null;
    const fuse = new Fuse(depts, { keys: ['name'], threshold: 0.3, includeScore: true });
    const results = fuse.search(departmentName);
    if (results.length) {
      return results[0].item;
    }
    return null;
  } catch (error: any) {
    console.error('[findDepartmentByName] Error:', error.message || error);
    return null;
  }
}

async function retrieveChatsFromDB(
  departmentName: string,
  date: string,
  workspaceId: string,
  timeZone: string,
  depts: any[]
) {
  if (!workspaceId) return [];
  try {
    const dept: any = findDepartmentByName(departmentName, depts);
    if (!dept) return [];
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('department_id', dept.id)
      .eq('date_key', date)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return (data || []).map((msg: any) => {
      const localTime = formatTimestampInTimezone(msg.created_at, timeZone);
      return `[${localTime}] ${msg.sender_name}: ${msg.message}`;
    });
  } catch (error: any) {
    console.error('[retrieveChatsFromDB] Error:', error.message || error);
    return [];
  }
}

/** Names for people, by id. profiles has first_name and last_name (there is no name column). */
async function loadPersonNames(ids: string[]): Promise<Record<string, string>> {
  const names: Record<string, string> = {};
  if (!ids.length) return names;
  const { data: people, error } = await supabase.from('profiles').select('id, first_name, last_name, email').in('id', ids);
  if (error) console.warn('[GodsEye] names not loaded:', error.message);
  for (const p of people || []) {
    names[p.id] = [p.first_name, p.last_name].filter(Boolean).join(' ').trim() || p.email || 'Someone';
  }
  return names;
}

// The words the app shows for each status.
const STATUS_WORDS: Record<string, string> = {
  backlog: 'Backlog',
  todo: 'Pending',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  in_review: 'In Review',
  done: 'Finished',
  canceled: 'Canceled',
};

const TYPE_WORDS: Record<string, string> = { feature: 'task', bug: 'error', todo: 'todo' };

/**
 * The tasks this person can see right now, by the same rule as the database
 * (issues RLS): managers see every task; others see their teams' and projects'
 * tasks and the ones they own or created. Open tasks, plus tasks finished in
 * the last 7 days. GodsEye gets these on every question, however it is worded,
 * so it never answers about work it wasn't shown.
 */
async function retrieveLiveTasks(
  workspaceId: string,
  userId: string,
  ctx: WorkspaceAccessContext | null,
  timeZone: string
): Promise<string[]> {
  if (!workspaceId || !userId || !ctx?.isMember) return [];
  try {
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const [{ data: rows, error }, { data: depts }, { data: projects }] = await Promise.all([
      supabase
        .from('issues')
        .select('id, issue_key, title, issue_type, status, priority, severity, department_id, project_id, assignee_id, reporter_id, due_date, completed_at, updated_at')
        .eq('workspace_id', workspaceId)
        .or(`status.not.in.(done,canceled),completed_at.gte."${weekAgo}"`)
        .order('updated_at', { ascending: false })
        .limit(400),
      supabase.from('departments').select('id, name').eq('workspace_id', workspaceId),
      supabase.from('projects').select('id, name').eq('workspace_id', workspaceId),
    ]);
    if (error) throw error;

    const visible = (rows || []).filter(
      (i: any) =>
        ctx.isCeo ||
        (i.department_id && ctx.userDeptIds.has(String(i.department_id))) ||
        (i.project_id && ctx.userProjIds.has(String(i.project_id))) ||
        i.assignee_id === userId ||
        i.reporter_id === userId
    );
    if (!visible.length) return [];

    const personIds = Array.from(new Set(visible.map((i: any) => i.assignee_id).filter(Boolean)));
    const names: Record<string, string> = {};
    if (personIds.length) {
      Object.assign(names, await loadPersonNames(personIds as string[]));
    }
    const deptName: Record<string, string> = {};
    (depts || []).forEach((d: any) => (deptName[d.id] = d.name));
    const projName: Record<string, string> = {};
    (projects || []).forEach((p: any) => (projName[p.id] = p.name));
    const today = dateInTimeZone(new Date(), timeZone);

    // Open work first (most urgent at the top), then recently finished.
    const rank = (i: any) => (['done', 'canceled'].includes(i.status) ? 1 : 0);
    visible.sort((a: any, b: any) => rank(a) - rank(b));

    return visible.slice(0, 150).map((i: any) => {
      const parts = [
        `${i.issue_key || 'Task'} "${i.title}"`,
        `type ${TYPE_WORDS[i.issue_type] || i.issue_type || 'task'}`,
        `status ${STATUS_WORDS[i.status] || i.status}`,
        i.issue_type === 'bug' && i.severity ? `severity ${i.severity}` : `priority ${i.priority || 'none'}`,
        `owner ${i.assignee_id ? names[i.assignee_id] || 'Someone' : 'No owner'}`,
        `team ${i.department_id ? deptName[i.department_id] || 'a team' : 'none'}`,
      ];
      if (i.project_id) parts.push(`project ${projName[i.project_id] || 'a project'}`);
      if (i.due_date) parts.push(`due ${i.due_date}${i.due_date < today && !['done', 'canceled'].includes(i.status) ? ' (overdue)' : ''}`);
      if (i.status === 'done' && i.completed_at) parts.push(`finished ${dateInTimeZone(new Date(i.completed_at), timeZone)}`);
      return `- ${parts.join(', ')}`;
    });
  } catch (error: any) {
    console.error('[retrieveLiveTasks] Error:', error.message || error);
    return [];
  }
}

function formatLiveTasksForPrompt(lines: string[] | null | undefined): string {
  return lines && lines.length
    ? lines.join('\n')
    : 'No open or recently finished tasks that this person can see.';
}

/**
 * Work for one team on one local calendar day: tasks finished that day, tasks
 * still open, and the day's EOD reports. (Replaces the retired daily_tasks table.)
 */
async function retrieveTasksFromDB(
  departmentName: string,
  date: string,
  workspaceId: string,
  depts: any[],
  timeZone: string = DEFAULT_TIMEZONE
) {
  if (!workspaceId) return [];
  try {
    const dept: any = findDepartmentByName(departmentName, depts);
    if (!dept) return [];

    const [issuesRes, reportsRes] = await Promise.all([
      supabase
        .from('issues')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('department_id', dept.id)
        .order('updated_at', { ascending: false })
        .limit(300),
      supabase
        .from('eod_reports')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('department_id', dept.id)
        .eq('report_date', date),
    ]);
    if (issuesRes.error) throw issuesRes.error;
    if (reportsRes.error) throw reportsRes.error;

    const issues = issuesRes.data || [];
    const reports = reportsRes.data || [];
    const personIds = Array.from(
      new Set([...issues.map((i: any) => i.assignee_id), ...reports.map((r: any) => r.user_id)].filter(Boolean))
    );
    const names: Record<string, string> = {};
    if (personIds.length) {
      Object.assign(names, await loadPersonNames(personIds));
    }
    const who = (id?: string | null) => (id ? names[id] || 'Someone' : 'No owner');

    const lines: string[] = [];
    for (const issue of issues) {
      // completed_at exists after migration 23; before that, updated_at is the best guess.
      const finishedAt = issue.completed_at || (issue.status === 'done' ? issue.updated_at : null);
      const finishedThatDay = finishedAt && isOnLocalDate(finishedAt, date, timeZone);
      const open = !['done', 'canceled'].includes(issue.status);
      if (!finishedThatDay && !open) continue;
      const due = issue.due_date ? ` (due ${issue.due_date})` : '';
      lines.push(
        `- Task ${issue.issue_key || ''} "${issue.title}": ${finishedThatDay ? `finished on ${date}` : STATUS_WORDS[issue.status] || issue.status}, priority ${issue.priority}${due}, owner ${who(issue.assignee_id)}`
      );
    }
    for (const r of reports) {
      lines.push(
        `- EOD report from ${who(r.user_id)} for ${r.report_date} (${String(r.mood).replace('_', ' ')}): did "${r.done_summary}"${r.next_summary ? `; next "${r.next_summary}"` : ''}${r.blockers ? `; blockers "${r.blockers}"` : ''}`
      );
    }
    return lines;
  } catch (error: any) {
    console.error('[retrieveTasksFromDB] Error:', error.message || error);
    return [];
  }
}

async function getRecentChatHistory(workspaceId: string, userId: string) {
  if (!workspaceId || !userId) return [];
  try {
    const { data, error } = await supabase
      .from('godseye_chats')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      // Enough for a follow-up question ("and who owns it?"). Older answers are
      // left out: they are not records and can carry an old mistake forward.
      .limit(6);

    if (error) throw error;

    return (data || []).reverse().map((msg: any) => ({
      role: msg.sender === 'GodsEye' || msg.sender === 'ai' ? 'assistant' : 'user',
      content: msg.message,
      timestamp: msg.created_at,
      documentIds: documentIdsOfSavedAnswer(msg.metadata),
    }));
  } catch (error: any) {
    console.error('[getRecentChatHistory] Error:', error.message || error);
    return [];
  }
}

/** The documents an earlier answer read: every one it was given (saved since
 *  2026-12-17) plus the document sources shown under it (older answers). */
function documentIdsOfSavedAnswer(metadata: any): string[] {
  const ids = new Set<string>();
  if (Array.isArray(metadata?.documentIds)) {
    metadata.documentIds.forEach((id: unknown) => typeof id === 'string' && id && ids.add(id));
  }
  if (Array.isArray(metadata?.sources)) {
    metadata.sources.forEach((src: any) => {
      const id = src?.target?.kind === 'document' ? src.target.documentId : null;
      if (typeof id === 'string' && id) ids.add(id);
    });
  }
  return [...ids];
}

const WITHHELD_ANSWER =
  '(This earlier answer used a document you can no longer see, or one GodsEye no longer reads. It was left out.)';

/**
 * Earlier answers are sent back to the model for follow-up questions. An
 * answer that quoted a document must not outlive the person's access to it:
 * if the document was removed from GodsEye, or its access changed so this
 * person can't see it, the answer is replaced by a note. The check uses the
 * live ai_documents rows, the same rule as document search.
 */
async function withholdAnswersFromLostDocuments(
  history: any[],
  workspaceId: string,
  userId: string,
  accessCtx: WorkspaceAccessContext
) {
  const allIds = [
    ...new Set(
      history.flatMap((msg: any) => (msg.role === 'assistant' ? msg.documentIds || [] : []))
    ),
  ];
  if (!allIds.length) return history;

  const { data, error } = await supabase
    .from('ai_documents')
    .select('id, workspace_id, owner_id, visibility, department_id, project_id, indexing_status')
    .in('id', allIds);
  // If the check can't run, leave out every answer that used a document.
  const rows = error ? [] : data || [];
  const visible = new Set(
    rows
      .filter(
        (doc: any) =>
          doc.indexing_status === 'indexed' &&
          canUserAccessDocument(doc, workspaceId, userId, accessCtx)
      )
      .map((doc: any) => doc.id)
  );

  // A left-out answer also loses its document list: its text never reaches
  // the AI, so a new answer must not inherit those documents (see documentIds
  // in runGodsEyeAgent). Before, they were passed on, and one deleted document
  // made every later answer look like it used that document.
  return history.map((msg: any) =>
    msg.role === 'assistant' && (msg.documentIds || []).some((id: string) => !visible.has(id))
      ? { ...msg, content: WITHHELD_ANSWER, documentIds: [] }
      : msg
  );
}

function parseDate(query: string) {
  try {
    const isoMatch = query.match(/\d{4}-\d{2}-\d{2}/);
    if (isoMatch) return isoMatch[0];
    return new Date().toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

function formatDate(isoDate: string) {
  try {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

function isDepartmentQuery(query: string) {
  const dataQueries = [
    'status', 'update', 'report', 'summary', 'activities',
    "what's happening", 'what is happening', 'progress', 'news',
    'today', 'yesterday', 'department', 'team', 'activity',
    'going on', 'briefing',
  ];
  const historyQueries = [
    'remember', 'what did i', 'previous', 'last time', 'earlier',
    'before', 'first question', 'earlier question', 'previous question',
    'what was i', 'what have we', 'our conversation', 'our discussion',
    'who mentioned', 'when was', 'show me the exact', 'around ',
  ];
  const lowerQuery = query.toLowerCase();
  if (historyQueries.some((term) => lowerQuery.includes(term))) {
    return false;
  }
  return dataQueries.some((term) => lowerQuery.includes(term));
}

function formatRetrievedDocsForPrompt(chunks: RetrievedDocumentChunk[]): string {
  if (!chunks || chunks.length === 0) {
    return 'No matching indexed company documents were retrieved for this query.';
  }
  return chunks
    .map((c, idx) => {
      const structuredJson = c.structuredContent
        ? JSON.stringify(c.structuredContent)
        : '';
      return `[Document Chunk ${idx + 1}]
Source: ${c.documentName} | Page ${c.pageNumber} | Element: ${c.elementType} | Similarity: ${c.score.toFixed(3)}
Extracted Text:
${c.contentText}
${structuredJson ? `Structured Data (JSON):\n${structuredJson}` : ''}`;
    })
    .join('\n\n---\n\n');
}

function formatMemoryForPrompt(memory: HybridMemoryResult | null): string {
  if (!memory || !memory.items.length) {
    return 'No matching historical or recent conversation records found in this workspace.';
  }
  const rangeNote = memory.resolvedRange
    ? `Resolved Date/Time Filter (${memory.timeZone}): "${memory.resolvedRange.label}" (${memory.resolvedRange.startIso} to ${memory.resolvedRange.endIso})`
    : `User Timezone: ${memory.timeZone}`;

  const lines = memory.items.map((item, idx) => {
    const srcTag =
      item.retrievalSource === 'supabase_sql'
        ? 'EXACT_SQL_RECORD'
        : `SEMANTIC_MEMORY (score: ${item.score?.toFixed(3) ?? 'n/a'})`;
    return `[Memory ${idx + 1}] [${srcTag}]
Time (${memory.timeZone}): ${item.createdAtLocal} (UTC: ${item.createdAtUtc})
Author: ${item.authorName} | Channel/Source: ${item.channelLabel}
Content:
${item.content}`;
  });

  return `${rangeNote}\n\n${lines.join('\n\n---\n\n')}`;
}

const agentState = {
  ceo_query: { value: null },
  workspace_id: { value: null },
  user_id: { value: null },
  chat_history: { value: null },
  retrieved_docs: { value: null },
  retrieved_memory: { value: null },
  is_data_query: { value: null },
  parsed_departments: { value: null },
  parsed_date: { value: null },
  chat_logs: { value: null },
  task_data: { value: null },
  llm_summary: { value: null },
  final_response: { value: null },
  error_message: { value: null },
  history_available: { value: null },
  access_ctx: { value: null },
  accessible_depts: { value: null },
  live_tasks: { value: null },
  missing_named_document: { value: null },
};

async function get_chat_history_node(state: any) {
  try {
    const history = await getRecentChatHistory(state.workspace_id, state.user_id);
    return {
      chat_history: history,
      history_available: history && history.length > 0,
      error_message: null,
    };
  } catch (error: any) {
    return { chat_history: [], history_available: false, error_message: error.message };
  }
}

async function retrieve_context_node(state: any) {
  if (!state.workspace_id || !state.user_id) {
    return { retrieved_docs: [], retrieved_memory: null };
  }

  // One access check and one embedding of the question, shared by both
  // searches (each used to make its own; the results are identical).
  const accessCtx = await getUserWorkspaceAccessContext(state.workspace_id, state.user_id);
  const queryVector = generateEmbedding(state.ceo_query, 'RETRIEVAL_QUERY');
  queryVector.catch(() => {}); // each search handles a failed embedding itself

  const tasksPromise = getUserTimezone(state.user_id)
    .catch(() => DEFAULT_TIMEZONE)
    .then((tz) => retrieveLiveTasks(state.workspace_id, state.user_id, accessCtx, tz));

  const [docs, memory, liveTasks, checkedHistory] = await Promise.all([
    retrieveDocuments({
      question: state.ceo_query,
      workspaceId: state.workspace_id,
      userId: state.user_id,
      topK: 5,
      accessCtx,
      queryVector,
    }).catch((err) => {
      console.warn('[GodsEye retrieveDocuments] skipped:', err?.message || err);
      return [] as RetrievedDocumentChunk[];
    }),
    retrieveHybridConversationMemory({
      question: state.ceo_query,
      workspaceId: state.workspace_id,
      userId: state.user_id,
      topK: 6,
      accessCtx,
      queryVector,
    }).catch((err) => {
      console.warn('[GodsEye retrieveHybridConversationMemory] skipped:', err?.message || err);
      return null;
    }),
    tasksPromise,
    withholdAnswersFromLostDocuments(
      state.chat_history || [],
      state.workspace_id,
      state.user_id,
      accessCtx
    ).catch((err) => {
      // Never fall back to the unchecked history: send none instead.
      console.warn('[GodsEye history check] failed:', err?.message || err);
      return [];
    }),
  ]);

  // A document named in quotes that search did not return: this person can't
  // see it, or it isn't in GodsEye. Search always includes a named document
  // that the person can see (retrieveDocuments), so this is a reliable "no".
  const foundNames = new Set(
    (docs || []).map((d: RetrievedDocumentChunk) => normalizeDocumentName(d.documentName))
  );
  // Lenient on purpose: “Sales” for "TEST Scope Sales" counts as found, so a
  // short name never gets a wrong "not found".
  const isFound = (name: string) => {
    const asked = normalizeDocumentName(name);
    return [...foundNames].some((found) => found.includes(asked) || asked.includes(found));
  };
  const missingNamedDocument =
    quotedDocumentNames(state.ceo_query).find((name) => !isFound(name)) || null;

  return {
    retrieved_docs: docs,
    retrieved_memory: memory,
    access_ctx: accessCtx,
    live_tasks: liveTasks,
    chat_history: checkedHistory,
    missing_named_document: missingNamedDocument,
  };
}

async function determine_query_type_node(state: any) {
  return {
    is_data_query: !state.missing_named_document && isDepartmentQuery(state.ceo_query),
    error_message: null,
  };
}

async function conversational_response_node(state: any) {
  // A fixed answer, without the AI: asked to "say only that", the AI still
  // added details from other documents (eighth retest, Z6.2). The same words
  // are used for a document that doesn't exist and for one this person can't
  // see, so the answer doesn't tell whether a hidden document exists.
  if (state.missing_named_document) {
    return {
      final_response: `I don't find the document “${state.missing_named_document}” among the documents you can see in GodsEye.`,
      retrieved_docs: [],
      retrieved_memory: null,
      error_message: null,
    };
  }
  try {
    const query = state.ceo_query;
    const history = state.chat_history || [];
    const retrievedDocs: RetrievedDocumentChunk[] = state.retrieved_docs || [];
    const retrievedMemory: HybridMemoryResult | null = state.retrieved_memory || null;

    const formattedHistory =
      history.length > 0
        ? history
            .map(
              (msg: any, index: number) =>
                `[Message ${index + 1}] ${msg.role === 'user' ? 'CEO' : 'GodsEye'}: ${msg.content}`
            )
            .join('\n\n')
        : 'No previous conversation history available.';

    const docsContext = formatRetrievedDocsForPrompt(retrievedDocs);
    const memoryContext = formatMemoryForPrompt(retrievedMemory);

    const prompt = `${CONVERSATIONAL_PROMPT}

CURRENT TIME (UTC): ${new Date().toISOString()}
USER TIMEZONE: ${retrievedMemory?.timeZone || DEFAULT_TIMEZONE}

CONVERSATION HISTORY (earlier answers are not records; see rule 5):
${formattedHistory}

LIVE TASKS (current, from the task list):
${formatLiveTasksForPrompt(state.live_tasks)}

COMPANY CONVERSATION MEMORY (Hybrid Supabase SQL + Zilliz Semantic):
${memoryContext}

RETRIEVED COMPANY DOCUMENTS (from Zilliz + Supabase):
${docsContext}

CURRENT QUERY:
CEO: ${query}`;

    const modelName = getGeminiChatModel();
    const resp = await chatModel(0.25).invoke([new HumanMessage(prompt)]);

    if (state.workspace_id) {
      await logAiUsage({
        workspaceId: state.workspace_id,
        userId: state.user_id,
        operationType: 'chat_answer',
        modelName,
        inputTokens: Math.ceil(prompt.length / 4),
      });
    }

    const response = (resp.content as any).toString().trim();
    return { final_response: response, error_message: null };
  } catch (error: any) {
    // A failure is reported as an error, never as an answer: answers are saved
    // to the chat history and read back as context for later questions.
    throw new GodsEyeAnswerError(error?.message || 'Answer failed');
  }
}

async function parse_query_node(state: any) {
  try {
    const query = state.ceo_query;
    const depts = await getAccessibleDepartments(state.workspace_id, state.user_id, state.access_ctx);
    const deptNames = depts.map((d: any) => d.name);
    if (!deptNames.length) {
      return { parsed_departments: [], parsed_date: parseDate(query), accessible_depts: depts, error_message: null };
    }
    // The teams named in the question, else every team this person can see.
    // (This used to be a separate AI call; a plain name match is faster, free,
    // and can't pick a team that wasn't asked about.)
    const lowerQuery = String(query || '').toLowerCase();
    const wordsOf = (n: string) => String(n || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    // A word that appears in more than one team name ("test" in "TEST Sales"
    // and "TEST Engineering") doesn't point to one team, so it doesn't count.
    const wordUse: Record<string, number> = {};
    deptNames.forEach((n: string) => new Set(wordsOf(n)).forEach((w) => (wordUse[w] = (wordUse[w] || 0) + 1)));
    const queryWords = new Set(wordsOf(lowerQuery));
    const fullMatches = deptNames.filter((n: string) => {
      const name = String(n || '').toLowerCase().trim();
      return Boolean(name) && lowerQuery.includes(name);
    });
    const named = fullMatches.length
      ? fullMatches
      : deptNames.filter((n: string) => wordsOf(n).some((w) => wordUse[w] === 1 && queryWords.has(w)));
    const date = parseDate(query);
    const chosen = named.length ? named : deptNames;
    return { parsed_departments: chosen, parsed_date: date, accessible_depts: depts, error_message: null };
  } catch (error: any) {
    return { parsed_departments: null, parsed_date: null, error_message: error.message };
  }
}

async function retrieve_data_node(state: any) {
  try {
    const { parsed_departments, workspace_id, retrieved_memory, ceo_query } = state;
    if (!parsed_departments) throw new Error('No departments parsed');
    const tz = retrieved_memory?.timeZone || DEFAULT_TIMEZONE;
    const depts = state.accessible_depts || [];
    // Everything uses the person's own calendar day: chat date keys, tasks and
    // EOD reports are all stored by local day. (startIso is that day's midnight
    // expressed in UTC, so its UTC date can be the day before; and "today" in
    // UTC is still yesterday in India before 05:30.)
    const explicitDate = ceo_query.match(/\d{4}-\d{2}-\d{2}/)?.[0];
    const localTarget = retrieved_memory?.resolvedRange
      ? dateInTimeZone(new Date(retrieved_memory.resolvedRange.startIso), tz)
      : explicitDate || dateInTimeZone(new Date(), tz);
    const chatLogs: Record<string, any> = {};
    const taskData: Record<string, any> = {};
    await Promise.all(
      parsed_departments.map(async (dept: string) => {
        const [chats, tasks] = await Promise.all([
          retrieveChatsFromDB(dept, localTarget, workspace_id, tz, depts),
          retrieveTasksFromDB(dept, localTarget, workspace_id, depts, tz),
        ]);
        chatLogs[dept] = chats;
        taskData[dept] = tasks;
      })
    );
    return { chat_logs: chatLogs, task_data: taskData, parsed_date: localTarget, error_message: null };
  } catch (error: any) {
    return { chat_logs: null, task_data: null, error_message: error.message };
  }
}

/**
 * Collects each team's records for the day as plain lines: chat messages,
 * tasks and end-of-day reports. There is no AI step here. An AI summary per
 * team used to sit between the records and the answer; it saw the question
 * but not the accuracy rules, and wrote claims that no record supports (for
 * example a TV ad "put on hold" for a deck task). The answer now reads the
 * records themselves.
 */
const MAX_CHAT_LINES_PER_TEAM = 60;

async function summarize_data_node(state: any) {
  try {
    const { chat_logs, task_data } = state;
    const records: Record<string, string> = {};
    for (const dept of Object.keys(chat_logs || {})) {
      const logs: string[] = chat_logs[dept] || [];
      const tasks: string[] = task_data?.[dept] || [];
      if (!logs.length && !tasks.length) {
        records[dept] = 'No messages, tasks or end-of-day reports for this day.';
        continue;
      }
      // The newest messages, if the day was long.
      const shown = logs.slice(-MAX_CHAT_LINES_PER_TEAM);
      const skipped = logs.length - shown.length;
      records[dept] = [
        'Messages:',
        shown.length ? shown.join('\n') : 'No messages this day.',
        skipped > 0 ? `(${skipped} earlier messages this day are not shown.)` : '',
        'Tasks and end-of-day reports:',
        tasks.length ? tasks.join('\n') : 'No tasks or end-of-day reports for this day.',
      ]
        .filter(Boolean)
        .join('\n');
    }
    return { llm_summary: records, error_message: null };
  } catch (error: any) {
    return { llm_summary: null, error_message: error.message };
  }
}

async function format_response_node(state: any) {
  try {
    const { llm_summary, parsed_date, ceo_query, retrieved_docs, retrieved_memory } = state;
    const formattedDate = formatDate(parsed_date);
    const docsContext = formatRetrievedDocsForPrompt(retrieved_docs || []);
    const memoryContext = formatMemoryForPrompt(retrieved_memory || null);

    const prompt = `${CONVERSATIONAL_PROMPT}

CURRENT TIME (UTC): ${new Date().toISOString()}
USER TIMEZONE: ${retrieved_memory?.timeZone || DEFAULT_TIMEZONE}

CEO: ${ceo_query}

LIVE TASKS (current, from the task list):
${formatLiveTasksForPrompt(state.live_tasks)}

TEAM RECORDS FOR ${formattedDate} (the records themselves; nothing here is a summary):
${Object.entries(llm_summary || {}).map(([dept, text]) => `## ${dept}\n${text}`).join('\n\n') || 'No team records found.'}

COMPANY CONVERSATION MEMORY (Hybrid Supabase SQL + Zilliz Semantic):
${memoryContext}

RETRIEVED COMPANY DOCUMENTS (from Zilliz + Supabase):
${docsContext}`;

    const modelName = getGeminiChatModel();
    const resp = await chatModel(0.3).invoke([new HumanMessage(prompt)]);

    if (state.workspace_id) {
      await logAiUsage({
        workspaceId: state.workspace_id,
        userId: state.user_id,
        operationType: 'chat_answer',
        modelName,
        inputTokens: Math.ceil(prompt.length / 4),
      });
    }

    const response = (resp.content as any).toString().trim();
    return { final_response: response };
  } catch (error: any) {
    throw new GodsEyeAnswerError(error?.message || 'Answer failed');
  }
}

async function handle_error_node(state: any): Promise<never> {
  throw new GodsEyeAnswerError(state.error_message || 'Unknown error');
}

/** Raised when GodsEye couldn't produce an answer; the API turns it into an error response. */
export class GodsEyeAnswerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GodsEyeAnswerError';
  }
}

let compiledGraph: any = null;

function getGraph() {
  if (compiledGraph) return compiledGraph;
  const workflow: any = new StateGraph({ channels: agentState } as any);
  workflow.addNode('get_chat_history', get_chat_history_node);
  workflow.addNode('retrieve_context', retrieve_context_node);
  workflow.addNode('determine_query_type', determine_query_type_node);
  workflow.addNode('conversational_response', conversational_response_node);
  workflow.addNode('parse_query', parse_query_node);
  workflow.addNode('retrieve_data', retrieve_data_node);
  workflow.addNode('summarize_data', summarize_data_node);
  workflow.addNode('format_response', format_response_node);
  workflow.addNode('handle_error', handle_error_node);

  workflow.addEdge(START, 'get_chat_history');
  workflow.addEdge('get_chat_history', 'retrieve_context');
  workflow.addEdge('retrieve_context', 'determine_query_type');
  workflow.addConditionalEdges(
    'determine_query_type',
    (s: any) => (s.is_data_query ? 'data_path' : 'conversation_path'),
    { data_path: 'parse_query', conversation_path: 'conversational_response' }
  );
  workflow.addConditionalEdges(
    'parse_query',
    (s: any) => (s.error_message ? 'error' : 'continue'),
    { continue: 'retrieve_data', error: 'handle_error' }
  );
  workflow.addConditionalEdges(
    'retrieve_data',
    (s: any) => (s.error_message ? 'error' : 'continue'),
    { continue: 'summarize_data', error: 'handle_error' }
  );
  workflow.addConditionalEdges(
    'summarize_data',
    (s: any) => (s.error_message ? 'error' : 'continue'),
    { continue: 'format_response', error: 'handle_error' }
  );
  workflow.addEdge('format_response', END);
  workflow.addEdge('conversational_response', END);
  workflow.addEdge('handle_error', END);

  compiledGraph = workflow.compile();
  return compiledGraph;
}

export async function runGodsEyeAgent(
  query: string,
  context: { workspaceId: string; userId: string }
) {
  const graph = getGraph();
  const finalState = await graph.invoke({
    ceo_query: query,
    workspace_id: context.workspaceId,
    user_id: context.userId,
  });
  const queryLower = query.toLowerCase();
  const isBroadQuery =
    Boolean(finalState.retrieved_memory?.resolvedRange) ||
    /\b(overview|status|summary|summarize|blockers?|progress|happening|all teams|today|yesterday|recent|last|week|monday|updates?)\b/i.test(
      queryLower
    );

  const STOPWORDS = new Set([
    'the', 'and', 'for', 'are', 'was', 'were', 'has', 'have', 'had', 'did', 'does',
    'can', 'could', 'will', 'would', 'should', 'may', 'might', 'must', 'how', 'what',
    'when', 'where', 'which', 'who', 'whom', 'why', 'with', 'from', 'into', 'onto',
    'about', 'this', 'that', 'these', 'those', 'they', 'them', 'their', 'our', 'your',
    'been', 'being', 'there', 'here', 'not', 'but', 'all', 'any', 'some', 'more',
    'team', 'things', 'moving', 'implemented', 'implement', 'explain', 'tell', 'show',
  ]);

  const queryTerms = queryLower
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

  const countTermHits = (text: string): number => {
    const hay = text.toLowerCase();
    let hits = 0;
    for (const term of queryTerms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(hay)) {
        hits++;
      }
    }
    return hits;
  };

  const memoryItems = (finalState.retrieved_memory?.items || [])
    .filter((m: any) => m.sourceType !== 'godseye_chat')
    .map((m: any) => {
      const termHits = countTermHits(`${m.channelLabel || ''} ${m.content || ''}`);
      const semanticScore = m.retrievalSource === 'zilliz_semantic' ? Number(m.score || 0) : 0;
      return {
        item: m,
        termHits,
        semanticScore,
        relevance: termHits * 2 + semanticScore,
      };
    })
    .filter((entry: any) => {
      if (isBroadQuery) return true;
      return entry.termHits > 0 || entry.semanticScore >= 0.68;
    })
    .sort((a: any, b: any) => {
      if (b.relevance !== a.relevance) return b.relevance - a.relevance;
      const aTime = new Date(a.item.createdAtUtc || 0).getTime();
      const bTime = new Date(b.item.createdAtUtc || 0).getTime();
      return bTime - aTime;
    });

  const formatShortLocalTime = (rawLocal: string, utcFallback?: string): string => {
    if (utcFallback) {
      try {
        const d = new Date(utcFallback);
        if (!isNaN(d.getTime())) {
          return d.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          });
        }
      } catch {
        // fallback below
      }
    }
    return String(rawLocal || '')
      .replace(/\s*GMT[+-]\d{1,2}:\d{2}/g, '')
      .split('–')[0]
      .trim();
  };

  const cleanMemorySnippet = (raw: string): { snippet: string; extractedChannel?: string; extractedAuthor?: string } => {
    const text = String(raw || '').trim();
    const channelMatch = text.match(/\[Channel:\s*([^\]]+)\]/);
    const authorMatch = text.match(/\[Author:\s*([^\]]+)\]/);
    const cleaned = text
      .replace(/\[\d{4}-\d{2}-\d{2}T[^\]]+\]\s*/g, '')
      .replace(/\[Author:\s*([^\]]+)\]\s*/g, '')
      .replace(/\[Channel:\s*[^\]]+\]\s*/g, '')
      .replace(/Report Date:\s*[^|]+\|\s*Mood:\s*[^|]+\|\s*/gi, '')
      .replace(/\s*\|\s*/g, ' · ')
      .trim();
    return {
      snippet: cleaned.slice(0, 220),
      extractedChannel: channelMatch?.[1]?.trim(),
      extractedAuthor: authorMatch?.[1]?.trim(),
    };
  };

  const memorySources = memoryItems.slice(0, 6).map(({ item: m, relevance }: any) => {
    const { snippet, extractedChannel, extractedAuthor } = cleanMemorySnippet(m.content);
    const rawTitle = String(m.channelLabel || '');
    const isInternalKey = /^(dept|proj|issue|eod|godseye|workspace):/i.test(rawTitle);
    const title = isInternalKey && extractedChannel ? extractedChannel : rawTitle;
    const authorName =
      m.authorName === 'Historical Conversation' && extractedAuthor
        ? extractedAuthor
        : m.authorName;

    return {
      id: m.id,
      kind: m.sourceType as 'chat_message' | 'issue_comment' | 'eod_report',
      title,
      authorName,
      timestampLocal: formatShortLocalTime(m.createdAtLocal, m.createdAtUtc),
      snippet,
      target: m.target || null,
      _relevance: relevance,
    };
  });

  const cleanDocSnippet = (raw: string): string => {
    return String(raw || '')
      .replace(/^Document:\s*[^|]+\|\s*Section\s*\d+\s*/i, '')
      .replace(/&?nbsp;/gi, ' ')
      .replace(/\\([#*_`~>])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220);
  };

  const docSources = (finalState.retrieved_docs || [])
    .map((d: RetrievedDocumentChunk) => {
      const termHits = countTermHits(`${d.documentName} ${d.contentText}`);
      return {
        doc: d,
        termHits,
        relevance: termHits * 2 + Number(d.score || 0),
      };
    })
    .filter((entry: any) => {
      if (isBroadQuery) return entry.doc.score >= 0.45 || entry.termHits > 0;
      return entry.doc.score >= 0.48 || entry.termHits > 0;
    })
    .slice(0, 4)
    .map(({ doc: d, relevance }: any) => ({
      id: `${d.documentId}-p${d.pageNumber}`,
      kind: 'document' as const,
      title: d.documentName,
      authorName: null,
      timestampLocal: `Page ${d.pageNumber}`,
      pageNumber: d.pageNumber,
      score: d.score,
      snippet: cleanDocSnippet(d.contentText),
      target: {
        kind: 'document' as const,
        documentId: d.documentId,
      },
      _relevance: relevance,
    }));

  const combinedSources = [...docSources, ...memorySources]
    .sort((a: any, b: any) => (b._relevance || 0) - (a._relevance || 0))
    .slice(0, 6)
    .map(({ _relevance, ...rest }: any) => rest);

  return {
    response: finalState.final_response,
    sources: combinedSources,
    // Every document the answer was given, shown as a source or not, plus
    // the documents behind the earlier answers it was given (a follow-up can
    // repeat them). Saved with the answer, so the answer is left out of later
    // history if this person loses access to one of them.
    documentIds: [
      ...new Set([
        ...(finalState.retrieved_docs || []).map((d: RetrievedDocumentChunk) => d.documentId),
        ...(finalState.chat_history || []).flatMap((msg: any) =>
          msg.role === 'assistant' ? msg.documentIds || [] : []
        ),
      ]),
    ],
    memoryCount: finalState.retrieved_memory?.items?.length || 0,
  };
}

import { supabaseAdmin as supabase } from './supabaseAdmin';
import Fuse from 'fuse.js';
import { StateGraph, START, END } from '@langchain/langgraph';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage } from '@langchain/core/messages';
import { getGeminiChatModel } from './ai/gemini';
import {
  getUserWorkspaceAccessContext,
  retrieveDocuments,
  RetrievedDocumentChunk,
} from './ai/retrieveDocuments';
import {
  retrieveHybridConversationMemory,
  HybridMemoryResult,
} from './ai/retrieveMemory';
import { logAiUsage } from './ai/memoryWorker';
import { DEFAULT_TIMEZONE, formatTimestampInTimezone } from './ai/timezone';
import { dateInTimeZone, isOnLocalDate } from './dates';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY2 || process.env.GEMINI_API_KEY;

const SUMMARIZATION_PROMPT = `
You are GodsEye, an executive assistant AI for CEODesk. Write clean, minimal, jargon-free summaries.

STYLE RULES:
1. Keep it brief, calm, and scannable—use 1 short summary sentence and at most 3–5 concise bullet points.
2. Explain everything in plain, everyday language (translate technical, finance, or marketing jargon into simple words).
3. Keep key anchors: **people's names** (bold), *team/project names* (italics), and task IDs (e.g., ERR-103, CEO-105).
4. Do NOT clutter bullets with repeated inline "(Channel, Date, Time)" citations—source cards are already shown below your answer. Only mention dates/times when relevant to a deadline or timeline.
5. Never add closing filler ("Is there anything else I can help you with?") or AI signatures.
`;

const CONVERSATIONAL_PROMPT = `
You are GodsEye, an executive assistant AI for CEODesk. Write clean, uncluttered, plain-language answers.

STYLE & CLARITY RULES:
1. Be concise and direct: lead with a 1–2 sentence takeaway, followed by short, scannable bullets only if needed. Avoid long paragraphs or wordy parentheticals.
2. Use simple, everyday language so anyone can understand without technical, marketing, or finance knowledge (translate jargon into what it actually means for customers, deadlines, or the business).
3. Keep helpful anchors: **people's names** (bold), *team/project names* (italics), and task IDs (e.g., ERR-103, CEO-105).
4. Do NOT repeat inline "(Source, Date, Time)" citations on every bullet—clickable source cards appear right below your reply. Only include exact dates/times inline when the user asks "when" something happened or when a deadline matters.

ACCURACY RULES:
5. Never guess or invent names, messages, timestamps, or facts not present in the retrieved context.
6. If something is missing from the retrieved data, state that briefly and clearly.
7. Never add closing filler ("Is there anything else I can help you with?") or AI signatures.
`;

async function getAccessibleDepartments(workspaceId: string, userId?: string) {
  if (!workspaceId) return [];
  try {
    const [{ data, error }, accessCtx] = await Promise.all([
      supabase
        .from('departments')
        .select('id, name, workspace_id')
        .eq('workspace_id', workspaceId),
      userId ? getUserWorkspaceAccessContext(workspaceId, userId) : Promise.resolve(null),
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

async function findDepartmentByName(departmentName: string, workspaceId: string, userId?: string) {
  if (!workspaceId) return null;
  try {
    const depts = await getAccessibleDepartments(workspaceId, userId);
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
  userId?: string
) {
  if (!workspaceId) return [];
  try {
    const dept: any = await findDepartmentByName(departmentName, workspaceId, userId);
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

const STATUS_WORDS: Record<string, string> = {
  backlog: 'backlog',
  todo: 'to do',
  in_progress: 'in progress',
  blocked: 'blocked',
  in_review: 'in review',
  done: 'done',
  canceled: 'canceled',
};

/**
 * Work for one team on one local calendar day: tasks finished that day, tasks
 * still open, and the day's EOD reports. (Replaces the retired daily_tasks table.)
 */
async function retrieveTasksFromDB(
  departmentName: string,
  date: string,
  workspaceId: string,
  userId?: string,
  timeZone: string = DEFAULT_TIMEZONE
) {
  if (!workspaceId) return [];
  try {
    const dept: any = await findDepartmentByName(departmentName, workspaceId, userId);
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
      const { data: people } = await supabase.from('profiles').select('id, name').in('id', personIds);
      for (const p of people || []) names[p.id] = p.name || 'Someone';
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
      .limit(20);

    if (error) throw error;

    return (data || []).reverse().map((msg: any) => ({
      role: msg.sender === 'GodsEye' || msg.sender === 'ai' ? 'assistant' : 'user',
      content: msg.message,
      timestamp: msg.created_at,
    }));
  } catch (error: any) {
    console.error('[getRecentChatHistory] Error:', error.message || error);
    return [];
  }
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

  const [docs, memory] = await Promise.all([
    retrieveDocuments({
      question: state.ceo_query,
      workspaceId: state.workspace_id,
      userId: state.user_id,
      topK: 5,
    }).catch((err) => {
      console.warn('[GodsEye retrieveDocuments] skipped:', err?.message || err);
      return [] as RetrievedDocumentChunk[];
    }),
    retrieveHybridConversationMemory({
      question: state.ceo_query,
      workspaceId: state.workspace_id,
      userId: state.user_id,
      topK: 6,
    }).catch((err) => {
      console.warn('[GodsEye retrieveHybridConversationMemory] skipped:', err?.message || err);
      return null;
    }),
  ]);

  return { retrieved_docs: docs, retrieved_memory: memory };
}

async function determine_query_type_node(state: any) {
  return { is_data_query: isDepartmentQuery(state.ceo_query), error_message: null };
}

async function conversational_response_node(state: any) {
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

CONVERSATION HISTORY:
${formattedHistory}

COMPANY CONVERSATION MEMORY (Hybrid Supabase SQL + Zilliz Semantic):
${memoryContext}

RETRIEVED COMPANY DOCUMENTS (from Zilliz + Supabase):
${docsContext}

CURRENT QUERY:
CEO: ${query}`;

    const modelName = getGeminiChatModel();
    const llm = new ChatGoogleGenerativeAI({
      apiKey: GEMINI_API_KEY,
      model: modelName,
      temperature: 0.25,
    });
    const resp = await llm.invoke([new HumanMessage(prompt)]);

    if (state.workspace_id) {
      await logAiUsage({
        workspaceId: state.workspace_id,
        operationType: 'chat_answer',
        modelName,
        inputTokens: Math.ceil(prompt.length / 4),
      });
    }

    const response = (resp.content as any).toString().trim();
    return { final_response: response, error_message: null };
  } catch (error: any) {
    return {
      final_response:
        "I'm sorry, I couldn't process your request properly. Please try again with a different question.",
      error_message: error.message,
    };
  }
}

async function parse_query_node(state: any) {
  try {
    const query = state.ceo_query;
    const depts = await getAccessibleDepartments(state.workspace_id, state.user_id);
    const deptNames = depts.map((d: any) => d.name);
    if (!deptNames.length) {
      return { parsed_departments: [], parsed_date: parseDate(query), error_message: null };
    }
    const llm = new ChatGoogleGenerativeAI({
      apiKey: GEMINI_API_KEY,
      model: getGeminiChatModel(),
      temperature: 0.2,
    });
    const prompt = `You are an expert. CEO asks: "${query}". Available departments: ${deptNames.join(', ')}. Return a JSON array of mentioned departments or ["all"].`;
    const resp = await llm.invoke([new HumanMessage(prompt)]);
    let parsed: any;
    try {
      parsed = JSON.parse(
        (resp.content as any).toString().trim().replace(/```json|```/g, '')
      );
    } catch {
      parsed = ['all'];
    }
    const date = parseDate(query);
    let chosen = parsed.includes('all')
      ? deptNames
      : parsed.filter((d: any) => deptNames.includes(d));
    if (!chosen.length) chosen = deptNames;
    return { parsed_departments: chosen, parsed_date: date, error_message: null };
  } catch (error: any) {
    return { parsed_departments: null, parsed_date: null, error_message: error.message };
  }
}

async function retrieve_data_node(state: any) {
  try {
    const { parsed_departments, parsed_date, workspace_id, user_id, retrieved_memory } = state;
    if (!parsed_departments) throw new Error('No departments parsed');
    const tz = retrieved_memory?.timeZone || DEFAULT_TIMEZONE;
    const targetDate = retrieved_memory?.resolvedRange
      ? retrieved_memory.resolvedRange.startIso.slice(0, 10)
      : parsed_date;
    // Tasks and EOD reports use the person's calendar day (startIso is that day's
    // midnight expressed in UTC, so its UTC date can be the day before).
    const localTarget = retrieved_memory?.resolvedRange
      ? dateInTimeZone(new Date(retrieved_memory.resolvedRange.startIso), tz)
      : parsed_date;
    const chatLogs: Record<string, any> = {};
    const taskData: Record<string, any> = {};
    for (const dept of parsed_departments) {
      chatLogs[dept] = await retrieveChatsFromDB(dept, targetDate, workspace_id, tz, user_id);
      taskData[dept] = await retrieveTasksFromDB(dept, localTarget, workspace_id, user_id, tz);
    }
    return { chat_logs: chatLogs, task_data: taskData, error_message: null };
  } catch (error: any) {
    return { chat_logs: null, task_data: null, error_message: error.message };
  }
}

async function summarize_data_node(state: any) {
  try {
    const { chat_logs, task_data, parsed_date, ceo_query } = state;
    const summaries: Record<string, string> = {};
    for (const dept in chat_logs) {
      const logs = chat_logs[dept];
      const tasks = task_data[dept];
      if (!logs.length && !tasks.length) {
        summaries[dept] = 'No chat activity or tasks recorded for this date.';
        continue;
      }
      const prompt = `${SUMMARIZATION_PROMPT}
CEO query: "${ceo_query}"
Department: ${dept}
Date: ${formatDate(parsed_date)}

CHAT LOGS:
${logs.length ? logs.join('\n') : 'No chat activity recorded for this day.'}

TASKS AND EOD REPORTS:
${tasks.length ? tasks.join('\n') : 'No tasks or EOD reports recorded for this day.'}`;

      const llm = new ChatGoogleGenerativeAI({
        apiKey: GEMINI_API_KEY,
        model: getGeminiChatModel(),
        temperature: 0.3,
      });
      const resp = await llm.invoke([new HumanMessage(prompt)]);
      summaries[dept] =
        (resp.content as any).toString().trim() ||
        'No significant activity or tasks recorded for this department.';
    }
    return { llm_summary: summaries, error_message: null };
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

DEPARTMENT SUMMARIES FOR ${formattedDate}:
${Object.entries(llm_summary || {}).map(([dept, summary]) => `${dept}: ${summary}`).join('\n\n') || 'No department updates found.'}

COMPANY CONVERSATION MEMORY (Hybrid Supabase SQL + Zilliz Semantic):
${memoryContext}

RETRIEVED COMPANY DOCUMENTS (from Zilliz + Supabase):
${docsContext}`;

    const modelName = getGeminiChatModel();
    const llm = new ChatGoogleGenerativeAI({
      apiKey: GEMINI_API_KEY,
      model: modelName,
      temperature: 0.3,
    });
    const resp = await llm.invoke([new HumanMessage(prompt)]);

    if (state.workspace_id) {
      await logAiUsage({
        workspaceId: state.workspace_id,
        operationType: 'chat_answer',
        modelName,
        inputTokens: Math.ceil(prompt.length / 4),
      });
    }

    const response = (resp.content as any).toString().trim();
    return { final_response: response };
  } catch (error: any) {
    return { final_response: `Error formatting response: ${error.message}` };
  }
}

async function handle_error_node(state: any) {
  const msg = state.error_message || 'Unknown error';
  return {
    final_response: `I'm sorry, I ran into a technical issue while processing your request. Error: ${msg}\n\nIs there anything else I can help you with?\n\n*Generated by GodsEye, an AI assistant built and trained by CEODesk.*`,
  };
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
    memoryCount: finalState.retrieved_memory?.items?.length || 0,
  };
}

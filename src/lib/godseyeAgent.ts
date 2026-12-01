import { supabaseAdmin as supabase } from './supabaseAdmin';
import Fuse from 'fuse.js';
import { StateGraph, START, END } from '@langchain/langgraph';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage } from '@langchain/core/messages';

const VERBOSE = process.env.VERBOSE === 'true';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY2 || process.env.GEMINI_API_KEY;
const MODEL_NAME = 'gemini-1.5-pro';

const SUMMARIZATION_PROMPT = `
You are GodsEye, an executive assistant AI built by CEODesk. Your task is to provide a clear, detailed summary of department activities based on chat logs.

When summarizing, follow these guidelines:
1. Provide a comprehensive yet concise overview of key discussions and activities
2. Highlight important decisions, problems, and achievements
3. Identify actionable items or pending issues
4. Use clear, non-technical language accessible to all staff members
5. Organize information in a readable format with proper paragraphs
6. Maintain a professional, informative tone
7. People's Names should be in bold and departments name should be semi-bold.
8. You do not have access to any tools other then limited access to database, you don't have tools to contact or any access to physical world, don't do any promises related on that.
9. At the end just ask, "Is there anything else I can help you with?"

Chat logs are provided below. Create a brief summary that the CEO can quickly understand.
`;

const CONVERSATIONAL_PROMPT = `
You are GodsEye, an executive assistant AI built by CEODesk. You have a friendly, helpful, and natural conversational style.

IMPORTANT GUIDELINES:
1. BE CONVERSATIONAL - respond like a helpful human assistant would, not like a robotic system
2. REMEMBER CONTEXT - refer to previous conversations when relevant
3. BE ADAPTABLE - if the CEO asks about something unrelated to department data, engage normally
4. ACKNOWLEDGE CONTENT GAPS - if asked about departments with no data, explain this naturally
5. USE NATURAL TRANSITIONS - when shifting topics or providing updates, do so smoothly
6. SHOW PERSONALITY - be warm, professional and occasionally use light humor when appropriate
7. ASK CLARIFYING QUESTIONS - if the query is ambiguous, ask for clarification
8. BE CONCISE - provide valuable information without unnecessary verbosity
9. FORMATTING - Format all people's names in BOLD (using **Name**) and department names in SEMI-BOLD (using *Department*)
10. AVOID PROMISES - Do not promise things you cannot do as you only have limited database access
11. END MESSAGES - End your responses with "Is there anything else I can help you with?"
12. ALWAYS CHECK CHAT HISTORY - Review the chat history before crafting your response

CRITICAL: YOU MUST USE THE PROVIDED CHAT HISTORY TO ANSWER QUESTIONS ABOUT PREVIOUS CONVERSATIONS. When asked about previous questions, messages, or topics, reference the actual content in the conversation history rather than stating there is no history.

Your conversation history and the CEO's current query are provided below. Respond in a natural, helpful manner.
`;

async function getAllDepartments() {
  try {
    const { data, error } = await supabase.from('departments').select('id, name, workspace_id');
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('[getAllDepartments] Error:', error.message || error);
    return [];
  }
}

async function findDepartmentByName(departmentName) {
  try {
    const depts = await getAllDepartments();
    if (!depts.length) return null;
    const fuse = new Fuse(depts, { keys: ['name'], threshold: 0.3, includeScore: true });
    const results = fuse.search(departmentName);
    if (results.length) {
      return results[0].item;
    }
    return null;
  } catch (error) {
    console.error('[findDepartmentByName] Error:', error.message || error);
    return null;
  }
}

async function retrieveChatsFromDB(departmentName: any, date: any) {
  try {
    const dept: any = await findDepartmentByName(departmentName);
    if (!dept) return [];
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('department_id', dept.id)
      .eq('date_key', date)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return (data || []).map(msg => {
      const time = new Date(msg.created_at).toLocaleTimeString('en-US', { hour12: false });
      return `[${time}] ${msg.sender_name}: ${msg.message}`;
    });
  } catch (error: any) {
    console.error('[retrieveChatsFromDB] Error:', error.message || error);
    return [];
  }
}

async function retrieveTasksFromDB(departmentName: any, date: any) {
  try {
    const dept: any = await findDepartmentByName(departmentName);
    if (!dept) return [];
    const { data, error } = await supabase
      .from('daily_tasks')
      .select('*')
      .eq('department_id', dept.id)
      .eq('date_key', date)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return (data || []).map(task => {
      return `- ${task.text || 'Untitled task'}: (Status: ${task.completed === true ? 'task completed' : 'task not completed'}) (finish by Date: ${task.finish_date || 'No finish date added'}): User: ${task.user_name}: User Title: ${task.user_title}`;
    });
  } catch (error: any) {
    console.error('[retrieveTasksFromDB] Error:', error.message || error);
    return [];
  }
}

async function getRecentChatHistory() {
  try {
    const { data, error } = await supabase
      .from('godseye_chats')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) throw error;

    return (data || []).reverse().map(msg => ({
      role: msg.sender === 'GodsEye' || msg.sender === 'ai' ? 'assistant' : 'user',
      content: msg.message,
      timestamp: msg.created_at,
    }));
  } catch (error) {
    console.error('[getRecentChatHistory] Error:', error.message || error);
    return [];
  }
}

function parseDate(query) {
  try {
    const isoMatch = query.match(/\d{4}-\d{2}-\d{2}/);
    if (isoMatch) return isoMatch[0];
    const slashMatch = query.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
    if (slashMatch) {
      const [ , d, m, y ] = slashMatch;
      const day = d.padStart(2,'0');
      const month = m.padStart(2,'0');
      const year = y.length === 2 ? `20${y}` : y;
      return `${year}-${month}-${day}`;
    }
    return new Date().toISOString().split('T')[0];
  } catch (error) {
    return new Date().toISOString().split('T')[0];
  }
}

function formatDate(isoDate) {
  try {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  } catch (error) {
    return isoDate;
  }
}

function isDepartmentQuery(query) {
  const dataQueries = [
    'status', 'update', 'report', 'summary', 'activities',
    "what's happening", 'what is happening', 'progress', 'news',
    'today', 'yesterday', 'department', 'team', 'activity',
    'going on', 'briefing'
  ];
  const historyQueries = [
    'remember', 'what did i', 'previous', 'last time', 'earlier', 
    'before', 'first question', 'earlier question', 'previous question',
    'what was i', 'what have we', 'our conversation', 'our discussion'
  ];
  const lowerQuery = query.toLowerCase();
  if (historyQueries.some(term => lowerQuery.includes(term))) {
    return false;
  }
  return dataQueries.some(term => lowerQuery.includes(term));
}

const agentState = {
  ceo_query: { value: null },
  chat_history: { value: null },
  is_data_query: { value: null },
  parsed_departments: { value: null },
  parsed_date: { value: null },
  chat_logs: { value: null },
  task_data: { value: null },
  llm_summary: { value: null },
  final_response: { value: null },
  error_message: { value: null },
  history_available: { value: null }
};

async function get_chat_history_node(state) {
  try {
    const history = await getRecentChatHistory();
    return { 
      chat_history: history, 
      history_available: history && history.length > 0,
      error_message: null 
    };
  } catch(error) {
    return { chat_history: [], history_available: false, error_message: error.message };
  }
}

async function determine_query_type_node(state) {
  return { is_data_query: isDepartmentQuery(state.ceo_query), error_message: null };
}

async function conversational_response_node(state) {
  try {
    const query = state.ceo_query;
    const history = state.chat_history || [];
    let formattedHistory = history.length > 0 
      ? history.map((msg, index) => `[Message ${index + 1}] ${msg.role === 'user' ? 'CEO' : 'GodsEye'}: ${msg.content}`).join('\n\n')
      : "No previous conversation history available.";

    const prompt = `${CONVERSATIONAL_PROMPT}

CONVERSATION HISTORY:
${formattedHistory}

CURRENT QUERY:
CEO: ${query}

Please respond as GodsEye in a natural, conversational manner. Remember to format people's names in BOLD (using **Name**) and department names in SEMI-BOLD (using *Department*). End your response with "Is there anything else I can help you with?"`;

    const llm = new ChatGoogleGenerativeAI({ apiKey: GEMINI_API_KEY, model: MODEL_NAME, temperature: 0.7 });
    const resp = await llm.invoke([new HumanMessage(prompt)]);
    let response = (resp.content as any).toString().trim();
    const signature = "*Generated by GodsEye, an AI assistant built and trained by CEODesk.*";
    let finalResponse = response.includes(signature) ? response : `${response}\n\n${signature}`;
    return { final_response: finalResponse, error_message: null };
  } catch(error: any) {
    return { 
      final_response: "I'm sorry, I couldn't process your request properly. Let's try again with a different question.\n\nIs there anything else I can help you with?\n\n*Generated by GodsEye, an AI assistant built and trained by CEODesk.*",
      error_message: error.message 
    };
  }
}

async function parse_query_node(state: any) {
  try {
    const query = state.ceo_query;
    const depts = await getAllDepartments();
    const deptNames = depts.map((d: any) => d.name);
    const llm = new ChatGoogleGenerativeAI({ apiKey: GEMINI_API_KEY, model: MODEL_NAME, temperature: 0.2 });
    const prompt = `You are an expert. CEO asks: "${query}". Available departments: ${deptNames.join(', ')}. Return a JSON array of mentioned departments or ["all"].`;
    const resp = await llm.invoke([new HumanMessage(prompt)]);
    let parsed: any;
    try { parsed = JSON.parse((resp.content as any).toString().trim().replace(/```json|```/g, '')); } catch(e) { parsed = ['all']; }
    const date = parseDate(query);
    let chosen = parsed.includes('all') ? deptNames : parsed.filter((d: any) => deptNames.includes(d));
    if (!chosen.length) chosen = deptNames;
    return { parsed_departments: chosen, parsed_date: date, error_message: null };
  } catch(error: any) {
    return { parsed_departments: null, parsed_date: null, error_message: error.message };
  }
}

async function retrieve_data_node(state) {
  try {
    const { parsed_departments, parsed_date } = state;
    if (!parsed_departments) throw new Error('No departments parsed');
    const chatLogs = {};
    const taskData = {};
    for (const dept of parsed_departments) {
      chatLogs[dept] = await retrieveChatsFromDB(dept, parsed_date);
      taskData[dept] = await retrieveTasksFromDB(dept, parsed_date);
    }
    return { chat_logs: chatLogs, task_data: taskData, error_message: null };
  } catch(error) {
    return { chat_logs: null, task_data: null, error_message: error.message };
  }
}

async function summarize_data_node(state) {
  try {
    const { chat_logs, task_data, parsed_date, ceo_query } = state;
    const summaries = {};
    for (const dept in chat_logs) {
      const logs = chat_logs[dept];
      const tasks = task_data[dept];
      const prompt = `${SUMMARIZATION_PROMPT}
CEO query: "${ceo_query}"
Department: ${dept}
Date: ${formatDate(parsed_date)}

CHAT LOGS:
${logs.length ? logs.join('\n') : 'No chat activity recorded for this day.'}

DAILY TASKS:
${tasks.length ? tasks.join('\n') : 'No tasks recorded for this day.'}`;

      const llm = new ChatGoogleGenerativeAI({ apiKey: GEMINI_API_KEY, model: MODEL_NAME, temperature: 0.4 });
      const resp = await llm.invoke([new HumanMessage(prompt)]);
      summaries[dept] = (resp.content as any).toString().trim() || 'No significant activity or tasks recorded for this department today.';
    }
    return { llm_summary: summaries, error_message: null };
  } catch(error: any) {
    return { llm_summary: null, error_message: error.message };
  }
}

async function format_response_node(state: any) {
  try {
    const { llm_summary, parsed_date, ceo_query } = state;
    const formattedDate = formatDate(parsed_date);
    const prompt = `${CONVERSATIONAL_PROMPT}
CEO: ${ceo_query}

DEPARTMENT SUMMARIES FOR ${formattedDate}:
${Object.entries(llm_summary || {}).map(([dept, summary]) => `${dept}: ${summary}`).join('\n\n')}

Create a natural, conversational response that incorporates the department summaries. End your response with "Is there anything else I can help you with?"`;

    const llm = new ChatGoogleGenerativeAI({ apiKey: GEMINI_API_KEY, model: MODEL_NAME, temperature: 0.6 });
    const resp = await llm.invoke([new HumanMessage(prompt)]);
    let response = (resp.content as any).toString().trim();
    const signature = "*Generated by GodsEye, an AI assistant built and trained by CEODesk.*";
    let finalResponse = response.includes(signature) ? response : `${response}\n\n${signature}`;
    return { final_response: finalResponse };
  } catch(error: any) {
    return { final_response: `Error formatting response: ${error.message}` };
  }
}

async function handle_error_node(state: any) {
  const msg = state.error_message || 'Unknown error';
  return { 
    final_response: `I'm sorry, I ran into a technical issue while processing your request. Error: ${msg}\n\nIs there anything else I can help you with?\n\n*Generated by GodsEye, an AI assistant built and trained by CEODesk.*`
  };
}

let compiledGraph: any = null;

function getGraph() {
  if (compiledGraph) return compiledGraph;
  const workflow: any = new StateGraph({ channels: agentState } as any);
  workflow.addNode('get_chat_history', get_chat_history_node);
  workflow.addNode('determine_query_type', determine_query_type_node);
  workflow.addNode('conversational_response', conversational_response_node);
  workflow.addNode('parse_query', parse_query_node);
  workflow.addNode('retrieve_data', retrieve_data_node);
  workflow.addNode('summarize_data', summarize_data_node);
  workflow.addNode('format_response', format_response_node);
  workflow.addNode('handle_error', handle_error_node);

  workflow.addEdge(START, 'get_chat_history');
  workflow.addEdge('get_chat_history', 'determine_query_type');
  workflow.addConditionalEdges(
    'determine_query_type',
    (s: any) => s.is_data_query ? 'data_path' : 'conversation_path',
    { data_path: 'parse_query', conversation_path: 'conversational_response' }
  );
  workflow.addConditionalEdges(
    'parse_query', 
    (s: any) => s.error_message ? 'error' : 'continue',
    { continue: 'retrieve_data', error: 'handle_error' }
  );
  workflow.addConditionalEdges(
    'retrieve_data', 
    (s: any) => s.error_message ? 'error' : 'continue',
    { continue: 'summarize_data', error: 'handle_error' }
  );
  workflow.addConditionalEdges(
    'summarize_data', 
    (s: any) => s.error_message ? 'error' : 'continue',
    { continue: 'format_response', error: 'handle_error' }
  );
  workflow.addEdge('format_response', END);
  workflow.addEdge('conversational_response', END);
  workflow.addEdge('handle_error', END);

  compiledGraph = workflow.compile();
  return compiledGraph;
}

export async function runGodsEyeAgent(query: any) {
  const graph = getGraph();
  const finalState = await graph.invoke({ ceo_query: query });
  return finalState.final_response;
}

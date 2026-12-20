import { GoogleGenAI } from '@google/genai';

export const EMBEDDING_DIMENSION = Number(
  process.env.GEMINI_EMBEDDING_DIMENSION || 768
);

export function getGeminiChatModel(): string {
  const configured = process.env.GEMINI_CHAT_MODEL?.trim();
  if (!configured || configured.startsWith('your_')) {
    return 'gemini-3.5-flash-lite';
  }
  return configured;
}

export function getGeminiEmbeddingModel(): string {
  const configured = process.env.GEMINI_EMBEDDING_MODEL?.trim();
  if (!configured || configured.startsWith('your_')) {
    return 'gemini-embedding-001';
  }
  return configured;
}

export function getGeminiApiKey(): string {
  const key = (process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY2 || '').trim();
  if (!key || key.startsWith('your_')) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please set a valid GEMINI_API_KEY in .env.local.'
    );
  }
  return key;
}

let cachedAi: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({ apiKey });
  }
  return cachedAi;
}

export interface ExtractedTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface StructuredPageContent {
  page_number: number;
  text: string;
  tables: ExtractedTable[];
  charts: string[];
  formulas: string[];
  diagrams: string[];
  entities: string[];
}

export async function generateEmbedding(
  text: string,
  taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY' = 'RETRIEVAL_DOCUMENT'
): Promise<number[]> {
  const ai = getGeminiClient();
  const model = getGeminiEmbeddingModel();
  const cleanText = text.trim() || 'empty';

  const response = await ai.models.embedContent({
    model,
    contents: cleanText,
    config: {
      outputDimensionality: EMBEDDING_DIMENSION,
      taskType: taskType as any,
    },
  });

  const values = response.embeddings?.[0]?.values;
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error(`Gemini embedding returned empty vector for model "${model}".`);
  }

  if (values.length !== EMBEDDING_DIMENSION) {
    throw new Error(
      `Gemini embedding dimension mismatch: got ${values.length}, expected ${EMBEDDING_DIMENSION}.`
    );
  }

  return values;
}

function normalizeStructuredPage(
  raw: any,
  pageNumber: number
): StructuredPageContent {
  const safeTables: ExtractedTable[] = Array.isArray(raw?.tables)
    ? raw.tables.map((t: any) => ({
        title: typeof t?.title === 'string' ? t.title : 'Table',
        headers: Array.isArray(t?.headers) ? t.headers.map(String) : [],
        rows: Array.isArray(t?.rows)
          ? t.rows.map((r: any) => (Array.isArray(r) ? r.map(String) : []))
          : [],
      }))
    : [];

  return {
    page_number: pageNumber,
    text: typeof raw?.text === 'string' ? raw.text.trim() : '',
    tables: safeTables,
    charts: Array.isArray(raw?.charts) ? raw.charts.map(String).filter(Boolean) : [],
    formulas: Array.isArray(raw?.formulas) ? raw.formulas.map(String).filter(Boolean) : [],
    diagrams: Array.isArray(raw?.diagrams) ? raw.diagrams.map(String).filter(Boolean) : [],
    entities: Array.isArray(raw?.entities) ? raw.entities.map(String).filter(Boolean) : [],
  };
}

export async function extractStructuredPageWithGemini(
  pagePdfBuffer: Buffer,
  pageNumber: number,
  documentName: string
): Promise<StructuredPageContent> {
  const ai = getGeminiClient();
  const model = getGeminiChatModel();

  const prompt = `You are a precision document-extraction engine for CEODesk.
Inspect page ${pageNumber} of the PDF document "${documentName}".

Extract all information faithfully WITHOUT inventing any numbers, table cells, or chart values that are not visibly present on this page.

Return ONLY valid JSON matching this exact structure:
{
  "page_number": ${pageNumber},
  "text": "Full extracted prose/normal text on this page...",
  "tables": [
    {
      "title": "Table title or caption",
      "headers": ["Col 1", "Col 2"],
      "rows": [["val1", "val2"]]
    }
  ],
  "charts": ["Detailed description of any chart/graph and its exact visible values/trends"],
  "formulas": ["Any mathematical formulas present"],
  "diagrams": ["Description of any diagrams or important visual figures"],
  "entities": ["Key entities, metrics, quarters, products, or people mentioned"]
}`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: pagePdfBuffer.toString('base64'),
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  });

  const rawText = (response.text || '').trim();
  if (!rawText) {
    throw new Error(`Gemini returned empty extraction for page ${pageNumber}.`);
  }

  let parsed: any;
  try {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Gemini returned invalid JSON on page ${pageNumber}.`);
  }

  return normalizeStructuredPage(parsed, pageNumber);
}

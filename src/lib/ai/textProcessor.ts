import { ProcessedPdfPage, ProcessedPdfResult } from './pdfProcessor';

export const SUPPORTED_TEXT_EXTENSIONS = [
  '.txt',
  '.md',
  '.markdown',
  '.py',
  '.json',
  '.csv',
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.sql',
  '.yaml',
  '.yml',
];

export function isSupportedTextFile(
  fileName: string,
  mimeType?: string | null
): boolean {
  const lowerName = (fileName || '').toLowerCase();
  if (SUPPORTED_TEXT_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
    return true;
  }
  const lowerMime = (mimeType || '').toLowerCase();
  if (
    lowerMime.startsWith('text/') ||
    lowerMime.includes('markdown') ||
    lowerMime.includes('python') ||
    lowerMime === 'application/json'
  ) {
    return true;
  }
  return false;
}

export function isPdfFile(
  fileName: string,
  mimeType?: string | null
): boolean {
  const lowerName = (fileName || '').toLowerCase();
  const lowerMime = (mimeType || '').toLowerCase();
  return lowerMime === 'application/pdf' || lowerName.endsWith('.pdf');
}

function splitTextIntoChunks(
  rawText: string,
  maxChunkChars = 1800,
  overlapChars = 200
): string[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  if (normalized.length <= maxChunkChars) return [normalized];

  const chunks: string[] = [];
  let start = 0;

  while (start < normalized.length) {
    let end = Math.min(start + maxChunkChars, normalized.length);

    if (end < normalized.length) {
      // Prefer breaking on double newline, single newline, or space
      const slice = normalized.slice(start, end);
      const lastDoubleNewline = slice.lastIndexOf('\n\n');
      const lastNewline = slice.lastIndexOf('\n');
      const lastSpace = slice.lastIndexOf(' ');

      if (lastDoubleNewline > maxChunkChars * 0.4) {
        end = start + lastDoubleNewline;
      } else if (lastNewline > maxChunkChars * 0.4) {
        end = start + lastNewline;
      } else if (lastSpace > maxChunkChars * 0.5) {
        end = start + lastSpace;
      }
    }

    const chunkText = normalized.slice(start, end).trim();
    if (chunkText) {
      chunks.push(chunkText);
    }

    if (end >= normalized.length) break;
    start = Math.max(end - overlapChars, start + 1);
  }

  return chunks;
}

export function processTextDocument(
  fileBuffer: Buffer,
  documentName: string
): ProcessedPdfResult {
  const text = fileBuffer.toString('utf8');
  const rawChunks = splitTextIntoChunks(text);

  if (rawChunks.length === 0) {
    throw new Error(`The file "${documentName}" is empty.`);
  }

  const maxPrototypeChunks = 50;
  const limitedChunks = rawChunks.slice(0, maxPrototypeChunks);

  const pages: ProcessedPdfPage[] = limitedChunks.map((chunkText, idx) => {
    const sectionNumber = idx + 1;
    const searchableText = `Document: ${documentName} | Section ${sectionNumber}\n\n${chunkText}`;
    return {
      pageNumber: sectionNumber,
      elementType: 'text',
      searchableText,
      structured: {
        page_number: sectionNumber,
        text: chunkText,
        tables: [],
        charts: [],
        formulas: [],
        diagrams: [],
        entities: [],
      },
    };
  });

  return {
    totalPages: pages.length,
    pages,
  };
}

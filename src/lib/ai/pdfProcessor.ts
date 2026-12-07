import { PDFDocument } from 'pdf-lib';
import {
  extractStructuredPageWithGemini,
  StructuredPageContent,
} from './gemini';

export interface ProcessedPdfPage {
  pageNumber: number;
  elementType: 'page' | 'table' | 'chart' | 'formula' | 'text';
  searchableText: string;
  structured: StructuredPageContent;
}

export interface ProcessedPdfResult {
  totalPages: number;
  pages: ProcessedPdfPage[];
}

export function buildSearchablePageText(
  page: StructuredPageContent,
  documentName: string
): string {
  const parts: string[] = [];
  parts.push(`Document: ${documentName} | Page ${page.page_number}`);

  if (page.text) {
    parts.push(`Text:\n${page.text}`);
  }

  if (page.tables.length > 0) {
    const tableBlocks = page.tables.map((t) => {
      const headerLine = t.headers.length ? t.headers.join(' | ') : '';
      const rowLines = t.rows.map((r) => r.join(' | ')).join('\n');
      return `Table (${t.title}):\n${headerLine}\n${rowLines}`.trim();
    });
    parts.push(tableBlocks.join('\n\n'));
  }

  if (page.charts.length > 0) {
    parts.push(`Charts:\n${page.charts.map((c) => `- ${c}`).join('\n')}`);
  }

  if (page.formulas.length > 0) {
    parts.push(`Formulas:\n${page.formulas.map((f) => `- ${f}`).join('\n')}`);
  }

  if (page.diagrams.length > 0) {
    parts.push(`Diagrams:\n${page.diagrams.map((d) => `- ${d}`).join('\n')}`);
  }

  if (page.entities.length > 0) {
    parts.push(`Entities: ${page.entities.join(', ')}`);
  }

  return parts.join('\n\n').trim();
}

export async function processPdfDocument(
  pdfBuffer: Buffer,
  documentName: string
): Promise<ProcessedPdfResult> {
  const sourcePdf = await PDFDocument.load(pdfBuffer);
  const totalPages = sourcePdf.getPageCount();

  if (totalPages === 0) {
    throw new Error('The uploaded PDF has 0 pages.');
  }

  const maxPrototypePages = 25;
  if (totalPages > maxPrototypePages) {
    throw new Error(
      `PDF has ${totalPages} pages. The current prototype supports up to ${maxPrototypePages} pages per synchronous upload.`
    );
  }

  const pages: ProcessedPdfPage[] = [];

  for (let i = 0; i < totalPages; i++) {
    const singlePageDoc = await PDFDocument.create();
    const [copiedPage] = await singlePageDoc.copyPages(sourcePdf, [i]);
    singlePageDoc.addPage(copiedPage);
    const singlePageBytes = await singlePageDoc.save();
    const singlePageBuffer = Buffer.from(singlePageBytes);

    const pageNumber = i + 1;
    const structured = await extractStructuredPageWithGemini(
      singlePageBuffer,
      pageNumber,
      documentName
    );

    const searchableText = buildSearchablePageText(structured, documentName);
    const elementType: ProcessedPdfPage['elementType'] =
      structured.tables.length > 0
        ? 'table'
        : structured.charts.length > 0
        ? 'chart'
        : structured.formulas.length > 0
        ? 'formula'
        : 'page';

    pages.push({
      pageNumber,
      elementType,
      searchableText,
      structured,
    });
  }

  return {
    totalPages,
    pages,
  };
}

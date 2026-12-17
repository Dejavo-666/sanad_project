import 'server-only';
import { parse, type HTMLElement, type Node } from 'node-html-parser';
import { extractText, getDocumentProxy } from 'unpdf';
import { z } from 'zod';
import { AppError, isAppError } from '@/lib/errors';
import { aiStatus, getAi, type Ai } from '@/server/ai';
import {
  buildDocumentOcrSystemPrompt,
  buildDocumentOcrUserPrompt,
} from './prompts';
import { MAX_DOCUMENT_BYTES, MAX_DOCUMENT_PAGES } from './types';

export const MIN_EXTRACTED_PAGE_CHARS = 40;
export const OCR_BATCH_SIZE = 5;
export const MAX_OCR_PAGES = 60;
const MAX_OCR_INLINE_PDF_BYTES = 20 * 1024 * 1024;

export type ExtractedPage = {
  page: number;
  text: string;
};

export type DocumentExtractionResult = {
  pages: ExtractedPage[];
  totalPages: number;
  unreadablePages: number[];
  titleFromContent: string | null;
};

export type ExtractPdfOptions = {
  userId: string;
  projectId?: string;
  ai?: Ai;
  onProgress?: (fraction: number) => Promise<void>;
};

const ocrBatchResponseSchema = z.object({
  pages: z.array(
    z.object({
      page: z.number().int().min(1),
      text: z.string(),
    }),
  ),
});

function isPasswordPdfError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const name =
    'name' in error && typeof (error as { name?: unknown }).name === 'string'
      ? (error as { name: string }).name
      : '';
  const message =
    'message' in error &&
    typeof (error as { message?: unknown }).message === 'string'
      ? (error as { message: string }).message
      : '';
  return name === 'PasswordException' || /password/i.test(message);
}

function cleanExtractedPageText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u0000/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractPdfPages(
  buffer: Buffer,
  options: ExtractPdfOptions,
): Promise<DocumentExtractionResult> {
  if (!Buffer.isBuffer(buffer) || buffer.byteLength === 0) {
    throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
  }
  if (buffer.byteLength > MAX_DOCUMENT_BYTES) {
    throw new AppError('too_large', 413, {
      detail: 'document_too_large',
      maxBytes: MAX_DOCUMENT_BYTES,
    });
  }

  let proxy: Awaited<ReturnType<typeof getDocumentProxy>> | null = null;
  let totalPages = 0;
  let rawPageTexts: string[] = [];

  try {
    proxy = await getDocumentProxy(new Uint8Array(buffer));
    totalPages = proxy.numPages;

    if (!Number.isInteger(totalPages) || totalPages <= 0) {
      throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
    }
    if (totalPages > MAX_DOCUMENT_PAGES) {
      throw new AppError('too_large', 413, {
        detail: 'too_many_pages',
        maxPages: MAX_DOCUMENT_PAGES,
        pages: totalPages,
      });
    }

    const extracted = await extractText(proxy, { mergePages: false });
    rawPageTexts = Array.isArray(extracted.text)
      ? extracted.text
      : [extracted.text];
  } catch (error) {
    if (isAppError(error)) {
      throw error;
    }
    if (isPasswordPdfError(error)) {
      throw new AppError('bad_request', 400, {
        detail: 'pdf_password_protected',
      });
    }
    throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
  } finally {
    if (proxy) {
      await proxy.loadingTask.destroy().catch(() => {});
    }
  }

  const pages: ExtractedPage[] = [];
  const sparsePageNumbers: number[] = [];

  for (let i = 0; i < totalPages; i += 1) {
    const pageNumber = i + 1;
    const text = cleanExtractedPageText(rawPageTexts[i] ?? '');
    pages.push({ page: pageNumber, text });
    if (text.length < MIN_EXTRACTED_PAGE_CHARS) {
      sparsePageNumbers.push(pageNumber);
    }
  }

  const unreadablePages: number[] = [];

  if (sparsePageNumbers.length > 0) {
    const pagesForOcr = sparsePageNumbers.slice(0, MAX_OCR_PAGES);
    const overflowPages = sparsePageNumbers.slice(MAX_OCR_PAGES);
    unreadablePages.push(...overflowPages);

    const canUseAi =
      Boolean(options.ai) ||
      (aiStatus().available && buffer.byteLength <= MAX_OCR_INLINE_PDF_BYTES);

    if (!canUseAi || buffer.byteLength > MAX_OCR_INLINE_PDF_BYTES) {
      unreadablePages.push(...pagesForOcr);
    } else {
      const ai = options.ai ?? getAi();
      const totalBatches = Math.ceil(pagesForOcr.length / OCR_BATCH_SIZE);

      for (let batchIdx = 0; batchIdx < totalBatches; batchIdx += 1) {
        const batchPages = pagesForOcr.slice(
          batchIdx * OCR_BATCH_SIZE,
          (batchIdx + 1) * OCR_BATCH_SIZE,
        );
        const batchSet = new Set(batchPages);

        try {
          const ocrResult = await ai.generate(
            {
              userId: options.userId,
              purpose: 'documents.ocr',
              projectId: options.projectId,
            },
            {
              schema: ocrBatchResponseSchema,
              system: buildDocumentOcrSystemPrompt(),
              parts: [
                {
                  kind: 'document',
                  mime: 'application/pdf',
                  data: buffer,
                },
                {
                  kind: 'text',
                  text: buildDocumentOcrUserPrompt(batchPages),
                },
              ],
              tier: 'lite',
              maxOutputTokens: 8192,
            },
          );

          const returnedPages = new Set<number>();
          for (const item of ocrResult.pages) {
            if (!batchSet.has(item.page)) {
              continue;
            }
            const cleaned = cleanExtractedPageText(item.text);
            const target = pages[item.page - 1];
            if (target && cleaned.length > target.text.length) {
              target.text = cleaned;
            }
            if (cleaned.length >= MIN_EXTRACTED_PAGE_CHARS) {
              returnedPages.add(item.page);
            }
          }

          for (const pageNum of batchPages) {
            const target = pages[pageNum - 1];
            if (
              !returnedPages.has(pageNum) &&
              (!target || target.text.length < MIN_EXTRACTED_PAGE_CHARS)
            ) {
              unreadablePages.push(pageNum);
            }
          }
        } catch {
          // If OCR fails (e.g. missing key, budget reached, or scripted mode without OCR fixture),
          // record which pages could not be read rather than losing already extracted text.
          unreadablePages.push(...batchPages);
        }

        if (options.onProgress) {
          await options.onProgress((batchIdx + 1) / totalBatches);
        }
      }
    }
  }

  const uniqueUnreadable = Array.from(new Set(unreadablePages)).sort(
    (a, b) => a - b,
  );

  return {
    pages,
    totalPages,
    unreadablePages: uniqueUnreadable,
    titleFromContent: null,
  };
}

const STRIP_HTML_SELECTORS =
  'script, style, noscript, nav, header, footer, iframe, svg, template';

const HEADING_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
const BLOCK_CONTAINER_TAGS = new Set([
  'ARTICLE',
  'ASIDE',
  'BODY',
  'DIV',
  'DL',
  'FIGURE',
  'HTML',
  'MAIN',
  'SECTION',
]);

function collapseInlineWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function isHtmlElement(node: Node): node is HTMLElement {
  return node.nodeType === 1;
}

function formatTableLines(tableEl: HTMLElement): string[] {
  const lines: string[] = [];
  const rows = tableEl.querySelectorAll('tr');
  for (const row of rows) {
    const cells = row
      .querySelectorAll('th, td')
      .map((cell) => collapseInlineWhitespace(cell.text))
      .filter((cell) => cell.length > 0);
    if (cells.length > 0) {
      lines.push(cells.join(' | '));
    }
  }
  return lines;
}

function collectHtmlBlocks(node: Node, out: string[]): void {
  if (!isHtmlElement(node)) {
    const text = collapseInlineWhitespace(node.text);
    if (text.length > 0) {
      out.push(text);
    }
    return;
  }

  const tag = (node.rawTagName ?? '').toUpperCase();

  if (HEADING_TAGS.has(tag)) {
    const level = Number.parseInt(tag.slice(1), 10);
    const headingText = collapseInlineWhitespace(node.text);
    if (headingText.length > 0) {
      out.push(`${'#'.repeat(Math.max(1, Math.min(6, level)))} ${headingText}`);
    }
    return;
  }

  if (tag === 'TABLE') {
    const tableLines = formatTableLines(node);
    if (tableLines.length > 0) {
      out.push(tableLines.join('\n'));
    }
    return;
  }

  if (tag === 'UL' || tag === 'OL') {
    const listLines: string[] = [];
    let itemNum = 1;
    for (const child of node.childNodes) {
      if (isHtmlElement(child) && (child.rawTagName ?? '').toUpperCase() === 'LI') {
        const itemText = collapseInlineWhitespace(child.text);
        if (itemText.length > 0) {
          listLines.push(
            tag === 'OL' ? `${itemNum}. ${itemText}` : `- ${itemText}`,
          );
          itemNum += 1;
        }
      }
    }
    if (listLines.length > 0) {
      out.push(listLines.join('\n'));
    }
    return;
  }

  if (tag === 'PRE') {
    const preText = node.text.replace(/\r\n/g, '\n').trim();
    if (preText.length > 0) {
      out.push(preText);
    }
    return;
  }

  if (
    tag === 'P' ||
    tag === 'BLOCKQUOTE' ||
    tag === 'DT' ||
    tag === 'DD' ||
    tag === 'FIGCAPTION'
  ) {
    const text = collapseInlineWhitespace(node.text);
    if (text.length > 0) {
      out.push(text);
    }
    return;
  }

  if (BLOCK_CONTAINER_TAGS.has(tag) || tag === '') {
    const hasBlockChildren = node.childNodes.some((child) => {
      if (!isHtmlElement(child)) {
        return false;
      }
      const childTag = (child.rawTagName ?? '').toUpperCase();
      return (
        HEADING_TAGS.has(childTag) ||
        BLOCK_CONTAINER_TAGS.has(childTag) ||
        childTag === 'P' ||
        childTag === 'TABLE' ||
        childTag === 'UL' ||
        childTag === 'OL' ||
        childTag === 'PRE' ||
        childTag === 'BLOCKQUOTE'
      );
    });

    if (hasBlockChildren) {
      for (const child of node.childNodes) {
        collectHtmlBlocks(child, out);
      }
    } else {
      const text = collapseInlineWhitespace(node.text);
      if (text.length > 0) {
        out.push(text);
      }
    }
    return;
  }

  const text = collapseInlineWhitespace(node.text);
  if (text.length > 0) {
    out.push(text);
  }
}

export function extractHtmlDocument(buffer: Buffer): DocumentExtractionResult {
  const html = buffer.toString('utf8');
  const root = parse(html, { comment: false });

  const titleEl = root.querySelector('title');
  const titleFromContent = titleEl
    ? collapseInlineWhitespace(titleEl.text).slice(0, 200) || null
    : null;

  for (const el of root.querySelectorAll(STRIP_HTML_SELECTORS)) {
    el.remove();
  }

  const body = root.querySelector('body') ?? root;
  const blocks: string[] = [];
  for (const child of body.childNodes) {
    collectHtmlBlocks(child, blocks);
  }

  const text = blocks.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();

  return {
    pages: [{ page: 1, text }],
    totalPages: 1,
    unreadablePages: [],
    titleFromContent,
  };
}

export function extractPlainTextDocument(
  buffer: Buffer,
): DocumentExtractionResult {
  const text = cleanExtractedPageText(buffer.toString('utf8'));
  return {
    pages: [{ page: 1, text }],
    totalPages: 1,
    unreadablePages: [],
    titleFromContent: null,
  };
}

import 'server-only';
import { buildSharedSystemPrompt } from '@/server/ai/prompts';

export function buildDocumentOcrSystemPrompt(): string {
  return buildSharedSystemPrompt({
    extra: [
      'You are performing optical character recognition (OCR) on selected pages of a technical manual PDF.',
      'Transcribe all visible text, headings, labels, model codes, and tables accurately in the original language of each page.',
      'For tables, separate cells on each row with " | " and put one row per line.',
      'Do not summarize, translate, or invent text that is not visible on the page. Return JSON matching the schema.',
    ],
  });
}

export function buildDocumentOcrUserPrompt(pageNumbers: readonly number[]): string {
  const list = pageNumbers.join(', ');
  return `Transcribe ONLY the following 1-based PDF page numbers in order: ${list}. Return each page's exact 1-based page number and its full visible text. If a page is blank or illegible, return an empty string for that page.`;
}

export function buildDocumentDescribeSystemPrompt(): string {
  return buildSharedSystemPrompt({
    extra: [
      'Inspect the first pages of a technical manual or reference document and propose its metadata.',
      'Extract only what is clearly stated in the text: title, publisher or manufacturer name, primary ISO 639-1 language code (such as "en" or "ar"), and any specific product model codes covered.',
      'Copy model codes and series names exactly, keeping hyphens, spaces and punctuation as printed; do not expand abbreviations or guess extra models.',
      'Use null for any field that is not stated in the text, and an empty array if no specific model codes appear.',
      'Return JSON matching the schema.',
    ],
  });
}

export function buildDocumentDescribeUserPrompt(sampleText: string): string {
  return `Propose the title, publisher, primary language code, and covered product model codes from the opening pages below:\n\n${sampleText}`;
}

export function buildQueryTranslateSystemPrompt(targetLanguage: string): string {
  return buildSharedSystemPrompt({
    extra: [
      `Translate the user's technical search query into language "${targetLanguage}" for searching a technical manual.`,
      'Preserve all model numbers, part numbers, error codes, and measurement units verbatim.',
      'Return concise search terms in JSON matching the schema.',
    ],
  });
}

export function buildQueryTranslateUserPrompt(query: string): string {
  return `Translate this manual search query:\n${query}`;
}

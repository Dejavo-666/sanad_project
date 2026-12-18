import 'server-only';
import { buildSharedSystemPrompt } from '@/server/ai/prompts';
import {
  MANUAL_SEARCH_MAX_QUERIES,
  buildManualSearchQueries,
  type ManualSearchProductSummary,
} from './types';

const MANUAL_SEARCH_INSTRUCTIONS: readonly string[] = [
  'You search the web for official manuals for exactly one confirmed product.',
  'Find pages that hold the original service manual, installation manual, parts catalogue or service bulletin for exactly this model.',
  'List official manufacturer sites first and prefer them. Use trustworthy documentation sources when an official site is not available.',
  'Only report pages that exist in the search results. Never invent a link, manual, model or specification.',
  'Check the year, series, model code and market in the page title and snippet; do not offer a manual for a different year or series as if it were exact.',
  'When only related models were found and not the exact model, state clearly and plainly that only related models were found. Never present a related model as the exact model.',
  'Give each useful page as a citation link with a clear title. Keep the answer short, factual and in plain language.',
  `Use at most ${MANUAL_SEARCH_MAX_QUERIES} search queries built only from the manufacturer, model and kind of manual supplied. Never add serial numbers, VINs, personal names, addresses or the user's own words to a query.`,
];

export function buildManualSearchSystemPrompt(): string {
  return buildSharedSystemPrompt({
    extra: MANUAL_SEARCH_INSTRUCTIONS,
  });
}

export function buildManualSearchUserPrompt(queries: readonly string[]): string {
  const list = queries
    .slice(0, MANUAL_SEARCH_MAX_QUERIES)
    .map((query, index) => `${index + 1}. ${query}`)
    .join('\n');
  return [
    'Search the web with these prepared queries only:',
    list,
    '',
    'Find pages that hold the original service manual, installation manual, parts catalogue or service bulletin for exactly this model.',
    'Prefer official manufacturer sites first. If you find only related models, say so plainly in the answer.',
  ].join('\n');
}

export const buildManualSearchPrompt = buildManualSearchUserPrompt;
export const buildManualSearchUserMessage = buildManualSearchUserPrompt;

export function buildManualSearchPrompts(queries: readonly string[]): {
  system: string;
  prompt: string;
} {
  return {
    system: buildManualSearchSystemPrompt(),
    prompt: buildManualSearchUserPrompt(queries),
  };
}

export function buildManualSearchPromptsForProduct(
  product: ManualSearchProductSummary,
): { system: string; prompt: string; queries: string[] } {
  const queries = buildManualSearchQueries({
    itemType: product.itemType,
    manufacturer: product.manufacturer,
    model: product.model,
    engineCode: null,
    attributes: [],
    searchTerms: [],
  });
  return {
    ...buildManualSearchPrompts(queries),
    queries,
  };
}

export { buildManualSearchQueries };

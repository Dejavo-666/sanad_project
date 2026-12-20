// Pure query parsing without AI; intentionally omits 'server-only'.
import { FILLER_WORDS, TOOL_TERMS } from './query-terms';
import {
  cleanQueryText,
  detectSizesInNormalized,
  extractCodesFromNormalized,
  normalizeQueryText,
} from './query-syntax';
import {
  buildWordVariants,
  normalizeWordToken,
  tokenizeNormalizedText,
} from './word-variants';
import type {
  ParsedQuery,
  QueryContext,
  QuerySize,
  SearchFilters,
  NormalizedSearchFilters,
} from './types';

export { cleanQueryText, normalizeQueryText };
export {
  compactCodeKey,
  containsExactCode,
  detectSizesInNormalized,
  extractCodesFromNormalized,
  extractModelCodes,
  extractSizes,
  textContainsExactCode,
  type TextSpan,
} from './query-syntax';
export type {
  NormalizedSearchFilters,
  ParsedQuery,
  QueryContext,
  QuerySize,
  SearchFilters,
};

const EMPTY_CONTEXT: QueryContext = {
  manufacturers: [],
  categories: [],
  localTerms: [],
};

function phraseTokens(phrase: string): string[] {
  return tokenizeNormalizedText(normalizeQueryText(phrase));
}

function tokenMatchesTerm(token: string, termToken: string): boolean {
  if (token === termToken) return true;
  return buildWordVariants(termToken).some(
    (variant) => token === variant || token.startsWith(variant),
  );
}

function phraseInTokens(
  tokens: readonly string[],
  phrase: readonly string[],
): boolean {
  if (phrase.length === 0 || phrase.length > tokens.length) return false;
  for (let start = 0; start <= tokens.length - phrase.length; start += 1) {
    let matches = true;
    for (let offset = 0; offset < phrase.length; offset += 1) {
      if (!tokenMatchesTerm(tokens[start + offset] ?? '', phrase[offset] ?? '')) {
        matches = false;
        break;
      }
    }
    if (matches) return true;
  }
  return false;
}

export function parseQuery(
  raw: string,
  context: QueryContext = EMPTY_CONTEXT,
): ParsedQuery {
  const cleaned = cleanQueryText(raw);
  const normalized = normalizeQueryText(cleaned);
  if (!cleaned || !normalized) {
    return {
      raw: cleaned,
      cleaned,
      text: cleaned,
      normalized,
      words: [],
      meaningWords: [],
      codes: [],
      sizes: [],
      manufacturers: [],
      categories: [],
      tools: [],
      localTerms: [],
    };
  }

  const { sizes, spans: sizeSpans } = detectSizesInNormalized(normalized);
  const { codes, spans: codeSpans } = extractCodesFromNormalized(
    normalized,
    sizeSpans,
  );

  const tokenMatches = Array.from(
    normalized.matchAll(/[\p{L}\p{N}]+/gu),
  ).map((item) => item[0]);
  const words: string[] = [];
  for (const token of tokenMatches) {
    if (FILLER_WORDS.has(token)) continue;
    if (!words.includes(token)) words.push(token);
  }

  const maskedChars = normalized.split('');
  for (const span of [...sizeSpans, ...codeSpans]) {
    for (
      let index = Math.max(0, span.start);
      index < Math.min(maskedChars.length, span.end);
      index += 1
    ) {
      maskedChars[index] = ' ';
    }
  }
  const meaningWords: string[] = [];
  for (const token of tokenizeNormalizedText(maskedChars.join(''))) {
    if (FILLER_WORDS.has(token)) continue;
    if (!meaningWords.includes(token)) meaningWords.push(token);
  }

  const queryTokens = tokenizeNormalizedText(normalized);
  const queryTokenSet = new Set(queryTokens);
  const manufacturers = context.manufacturers.filter((manufacturer) => {
    const nameTokens = phraseTokens(manufacturer);
    if (nameTokens.length === 0) return false;
    if (queryTokenSet.has(nameTokens[0] ?? '')) return true;
    return phraseInTokens(queryTokens, nameTokens);
  });

  const categories: string[] = [];
  for (const category of context.categories) {
    const enMatch = phraseInTokens(queryTokens, phraseTokens(category.name.en));
    const arMatch = phraseInTokens(queryTokens, phraseTokens(category.name.ar));
    if ((enMatch || arMatch) && !categories.includes(category.slug)) {
      categories.push(category.slug);
    }
  }

  const tools: string[] = [];
  for (const tool of TOOL_TERMS) {
    const matched = [...tool.en, ...tool.ar].some((name) =>
      phraseInTokens(queryTokens, phraseTokens(name)),
    );
    if (matched && !tools.includes(tool.key)) {
      tools.push(tool.key);
    }
  }

  const localTerms: string[] = [];
  for (const term of context.localTerms) {
    const matched = term.local.some((phrase) =>
      phraseInTokens(queryTokens, phraseTokens(phrase)),
    );
    if (!matched) continue;
    if (!localTerms.includes(term.key)) localTerms.push(term.key);
    for (const translated of [term.en, term.ar]) {
      for (const token of phraseTokens(translated)) {
        if (!FILLER_WORDS.has(token) && !words.includes(token)) {
          words.push(token);
        }
      }
    }
  }

  return {
    raw: cleaned,
    cleaned,
    text: cleaned,
    normalized,
    words,
    meaningWords,
    codes,
    sizes,
    manufacturers,
    categories,
    tools,
    localTerms,
  };
}

export function normalizeSearchFilters(
  filters: SearchFilters | undefined,
): NormalizedSearchFilters {
  const type = filters?.type?.trim().toLowerCase() || undefined;
  const category = filters?.category?.trim() || undefined;
  const manufacturer = filters?.manufacturer?.trim() || undefined;
  const sort = filters?.sort === 'newest' ? 'newest' : 'best';
  return {
    type,
    category,
    manufacturer,
    manufacturerNormalized: manufacturer
      ? normalizeWordToken(manufacturer)
      : undefined,
    onlyMine: filters?.onlyMine === true,
    sort,
  };
}

export function normalizeFilterWord(value: string): string {
  return normalizeWordToken(value);
}

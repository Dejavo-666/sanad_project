// Pure word-variant helpers shared by SQL queries and in-memory matching; omits 'server-only'.
import { normalizeSearch } from '@/lib/search-normalize';
import {
  ARABIC_PREFIXES,
  ARABIC_PREFIX_FORMS,
  ARABIC_PRONOUN_SUFFIXES,
  INVISIBLE_QUERY_CHAR_RE,
} from './query-terms';

const ARABIC_LETTER_RE = /[\u0600-\u06FF]/;

export function normalizeWordToken(value: string): string {
  return normalizeSearch(
    value.normalize('NFKC').replace(INVISIBLE_QUERY_CHAR_RE, ''),
  )
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .trim();
}

function stripArabicPrefix(word: string): string {
  for (const prefix of ARABIC_PREFIXES) {
    if (word.startsWith(prefix) && word.length - prefix.length >= 2) {
      return word.slice(prefix.length);
    }
  }
  return word;
}

function stripArabicSuffix(word: string): string {
  for (const suffix of ARABIC_PRONOUN_SUFFIXES) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}

function decimalSearchToken(rawWord: string): string | null {
  const value = rawWord
    .normalize('NFKC')
    .replace(INVISIBLE_QUERY_CHAR_RE, '')
    .trim()
    .toLowerCase()
    .replace(/[\u066B,]/g, '.');
  return /^\d+(?:\.\d+)?$/.test(value) ? value : null;
}

/** Prefix bases used with PostgreSQL `:*` and for in-memory word matching. */
export function buildWordVariants(rawWord: string): string[] {
  const decimal = decimalSearchToken(rawWord);
  if (decimal) {
    return [decimal];
  }
  const word = normalizeWordToken(rawWord);
  if (!word) {
    return [];
  }

  const results = new Set<string>();
  if (ARABIC_LETTER_RE.test(word)) {
    const stem = stripArabicPrefix(word);
    const stems = new Set<string>([word, stem]);
    const suffixStripped = stripArabicSuffix(stem);
    if (suffixStripped !== stem) {
      stems.add(suffixStripped);
    }
    const suffixStrippedWord = stripArabicSuffix(word);
    if (suffixStrippedWord !== word) {
      stems.add(suffixStrippedWord);
    }

    const pluralBases = new Set<string>(stems);
    for (const base of stems) {
      if (base.endsWith('ه') && base.length >= 3) {
        const withoutHa = base.slice(0, -1);
        for (const suffix of ['ات', 'تين', 'تان', 'ين', 'ون', 'ان']) {
          pluralBases.add(`${withoutHa}${suffix}`);
        }
      }
    }

    for (const base of pluralBases) {
      results.add(base);
      for (const prefix of ARABIC_PREFIX_FORMS) {
        if (prefix === '') {
          continue;
        }
        results.add(`${prefix}${base}`);
      }
    }
  } else {
    results.add(word);
    if (word.length > 3 && word.endsWith('s')) {
      results.add(word.slice(0, -1));
      if (word.endsWith('es') && word.length > 4) {
        results.add(word.slice(0, -2));
      }
    }
  }

  return Array.from(results).filter((item) => item.length > 0);
}

export function tokenStartsWordVariant(token: string, variant: string): boolean {
  if (/\d/.test(variant)) {
    return token === variant;
  }
  return token === variant || token.startsWith(variant);
}

export function hasNumberSearchWord(words: readonly string[]): boolean {
  return words.some((word) => /^\d/.test(word));
}

export function textMatchesWord(
  textTokens: readonly string[],
  rawWord: string,
): boolean {
  const variants = buildWordVariants(rawWord);
  if (variants.length === 0) {
    return false;
  }
  for (const token of textTokens) {
    for (const variant of variants) {
      if (tokenStartsWordVariant(token, variant)) {
        return true;
      }
    }
  }
  return false;
}

export function countWordMatches(
  textTokens: readonly string[],
  words: readonly string[],
): number {
  let matched = 0;
  for (const word of words) {
    if (textMatchesWord(textTokens, word)) {
      matched += 1;
    }
  }
  return matched;
}

export function tokenizeNormalizedText(text: string): string[] {
  const tokens =
    text
      .normalize('NFKC')
      .replace(INVISIBLE_QUERY_CHAR_RE, '')
      .toLowerCase()
      .match(/\d+(?:[.,\u066B]\d+)+|[\p{L}\p{N}]+/gu) ?? [];
  return tokens.map((token) =>
    /^\d+(?:[.,\u066B]\d+)+$/.test(token)
      ? token.replace(/[\u066B,]/g, '.')
      : token,
  );
}

export function countWordsInText(
  normalizedText: string,
  words: readonly string[],
): number {
  const tokens = tokenizeNormalizedText(normalizedText);
  return countWordMatches(tokens, words);
}

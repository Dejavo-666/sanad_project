// Pure query syntax helpers (normalisation, sizes, model codes); omits 'server-only'.
import { normalizeSearch } from '@/db/text';
import {
  CODE_COUNTING_WORDS,
  FILLER_WORDS,
  INVISIBLE_QUERY_CHAR_RE,
  SIZE_UNIT_PATTERN,
} from './query-terms';
import {
  SEARCH_MAX_QUERY_CHARS,
  type QuerySize,
} from './types';

export type TextSpan = { start: number; end: number };

export function cleanQueryText(raw: unknown): string {
  const value = typeof raw === 'string' ? raw : '';
  return value
    .normalize('NFKC')
    .replace(INVISIBLE_QUERY_CHAR_RE, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, SEARCH_MAX_QUERY_CHARS);
}

export function normalizeQueryText(raw: unknown): string {
  return normalizeSearch(cleanQueryText(raw)).replace(/\s+/g, ' ').trim();
}

export function compactCodeKey(value: string): string {
  return normalizeSearch(
    value.normalize('NFKC').replace(INVISIBLE_QUERY_CHAR_RE, ''),
  )
    .toUpperCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function maskSpans(text: string, spans: readonly TextSpan[]): string {
  if (spans.length === 0) return text;
  const chars = text.split('');
  for (const span of spans) {
    for (
      let index = Math.max(0, span.start);
      index < Math.min(chars.length, span.end);
      index += 1
    ) {
      chars[index] = ' ';
    }
  }
  return chars.join('');
}

function overlaps(span: TextSpan, existing: readonly TextSpan[]): boolean {
  return existing.some(
    (item) => span.start < item.end && span.end > item.start,
  );
}

function addPatternMatches(
  text: string,
  pattern: RegExp,
  kind: QuerySize['kind'],
  spans: TextSpan[],
  sizes: QuerySize[],
): void {
  pattern.lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  while (match !== null) {
    const value = match[0].trim();
    const start = match.index + match[0].indexOf(value);
    const span = { start, end: start + value.length };
    if (value.length > 0 && !overlaps(span, spans)) {
      spans.push(span);
      sizes.push({ raw: value, normalized: value, kind });
    }
    if (match[0].length === 0) {
      pattern.lastIndex += 1;
    }
    match = pattern.exec(text);
  }
}

export function detectSizesInNormalized(
  normalized: string,
): { sizes: QuerySize[]; spans: TextSpan[] } {
  const spans: TextSpan[] = [];
  const sizes: QuerySize[] = [];
  const unit = `(?:${SIZE_UNIT_PATTERN})`;
  const number = String.raw`\d+(?:[.,]\d+)?`;
  const unitEnd = String.raw`(?![a-z0-9\u0600-\u06FF])`;

  addPatternMatches(
    normalized,
    /\b(?:pn|dn)\s*\d+(?:[.,]\d+)?\b/gu,
    'pipe_class',
    spans,
    sizes,
  );
  addPatternMatches(
    normalized,
    /\bm\s?\d+(?:[.,]\d+)?(?:\s*[x×]\s*\d+(?:[.,]\d+)?)?\b/gu,
    'thread',
    spans,
    sizes,
  );
  addPatternMatches(
    normalized,
    new RegExp(
      String.raw`(?<![\p{L}\p{N}])${number}\s*(?:[–—]|--|-|\bto\b)\s*${number}(?:\s*${unit}${unitEnd})?`,
      'gu',
    ),
    'range',
    spans,
    sizes,
  );
  addPatternMatches(
    normalized,
    new RegExp(
      String.raw`(?<![\p{L}\p{N}])\d+\s*[⁄/]\s*\d+(?:\s*(?:["″]|${unit}${unitEnd}))?`,
      'gu',
    ),
    'fraction',
    spans,
    sizes,
  );
  addPatternMatches(
    normalized,
    new RegExp(
      String.raw`(?<![\p{L}\p{N}])[-+]?${number}\s*${unit}${unitEnd}`,
      'gu',
    ),
    'dimension',
    spans,
    sizes,
  );
  addPatternMatches(
    normalized,
    /[½¼¾⅛⅜⅝⅞]/gu,
    'fraction',
    spans,
    sizes,
  );

  spans.sort((a, b) => a.start - b.start);
  return { sizes, spans };
}

export function extractSizes(raw: string): QuerySize[] {
  const normalized = normalizeQueryText(raw);
  return detectSizesInNormalized(normalized).sizes;
}

type CodeExtraction = {
  codes: string[];
  spans: TextSpan[];
};

export function extractCodesFromNormalized(
  normalized: string,
  sizeSpans: readonly TextSpan[],
): CodeExtraction {
  const masked = maskSpans(normalized, sizeSpans);
  const tokenPattern = /[\p{L}\p{N}]+(?:[-._/][\p{L}\p{N}]+)*/gu;
  const tokens: Array<{ text: string; start: number; end: number }> = [];
  let match: RegExpExecArray | null = tokenPattern.exec(masked);
  while (match !== null) {
    tokens.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
    match = tokenPattern.exec(masked);
  }

  const codes: string[] = [];
  const spans: TextSpan[] = [];
  const isLatinWord = (token: string) => /^[a-z]+$/.test(token);
  const isDigits = (token: string) => /^\d+$/.test(token);
  const overlapsExisting = (start: number, end: number) =>
    spans.some((span) => start < span.end && end > span.start);
  const addCode = (code: string, start: number, end: number) => {
    if (code.length < 4 || overlapsExisting(start, end)) return;
    if (!codes.includes(code)) {
      codes.push(code);
    }
    spans.push({ start, end });
  };
  const allowedLetterPart = (candidate: string) =>
    isLatinWord(candidate) &&
    candidate.length >= 1 &&
    candidate.length <= 4 &&
    !FILLER_WORDS.has(candidate) &&
    !CODE_COUNTING_WORDS.has(candidate);

  let index = 0;
  while (index < tokens.length) {
    const token = tokens[index]!;
    const compact = token.text.replace(/[-._/]/g, '');
    const mixed =
      /^[a-z0-9\-._/]+$/i.test(token.text) &&
      /[a-z]/i.test(compact) &&
      /\d/.test(compact);

    if (mixed) {
      addCode(compact.toUpperCase(), token.start, token.end);
      index += 1;
      continue;
    }

    if (!isDigits(token.text)) {
      index += 1;
      continue;
    }

    let digitEnd = index;
    let digitCount = 0;
    while (digitEnd < tokens.length && isDigits(tokens[digitEnd]!.text)) {
      digitCount += tokens[digitEnd]!.text.length;
      digitEnd += 1;
    }
    if (digitCount < 3) {
      index = Math.max(digitEnd, index + 1);
      continue;
    }
    const firstDigit = tokens[index]!;
    const lastDigit = tokens[digitEnd - 1]!;
    if (overlapsExisting(firstDigit.start, lastDigit.end)) {
      index = digitEnd;
      continue;
    }

    let left = index;
    let leftLetters = 0;
    while (left > 0) {
      const candidate = tokens[left - 1]!;
      if (!allowedLetterPart(candidate.text)) break;
      if (leftLetters + candidate.text.length > 4) break;
      if (overlapsExisting(candidate.start, candidate.end)) break;
      leftLetters += candidate.text.length;
      left -= 1;
    }

    let right = digitEnd - 1;
    let rightLetters = 0;
    while (right + 1 < tokens.length) {
      const candidate = tokens[right + 1]!;
      if (!allowedLetterPart(candidate.text)) break;
      if (rightLetters + candidate.text.length > 4) break;
      if (overlapsExisting(candidate.start, candidate.end)) break;
      rightLetters += candidate.text.length;
      right += 1;
    }

    if (leftLetters + rightLetters > 0) {
      const runTokens = tokens.slice(left, right + 1);
      const key = runTokens
        .map((item) => item.text.toUpperCase())
        .join('')
        .replace(/[^A-Z0-9]/g, '');
      addCode(key, runTokens[0]!.start, runTokens[runTokens.length - 1]!.end);
    }
    index = right + 1;
  }

  return { codes, spans };
}

export function extractModelCodes(raw: string): string[] {
  const normalized = normalizeQueryText(raw);
  if (!normalized) return [];
  const { spans: sizeSpans } = detectSizesInNormalized(normalized);
  return extractCodesFromNormalized(normalized, sizeSpans).codes;
}

export function containsExactCode(
  texts: readonly string[],
  codes: readonly string[],
): boolean {
  if (codes.length === 0) return false;
  const found = new Set<string>();
  for (const text of texts) {
    for (const code of extractModelCodes(text)) {
      found.add(code);
    }
  }
  return codes.some((code) => found.has(code));
}

export function textContainsExactCode(text: string, code: string): boolean {
  return extractModelCodes(text).includes(code);
}

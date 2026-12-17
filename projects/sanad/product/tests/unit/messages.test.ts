import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ERROR_CODES } from '@/lib/errors';

const MESSAGES_DIR = path.join(process.cwd(), 'messages');
const EN_DIR = path.join(MESSAGES_DIR, 'en');
const AR_DIR = path.join(MESSAGES_DIR, 'ar');

function listJsonFiles(dir: string): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name)
    .sort();
}

function flattenMessages(
  obj: Record<string, unknown>,
  prefix = '',
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result[fullKey] = value;
    } else if (
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value)
    ) {
      Object.assign(
        result,
        flattenMessages(value as Record<string, unknown>, fullKey),
      );
    } else {
      throw new Error(`Unexpected non-string message value at key "${fullKey}"`);
    }
  }

  return result;
}

const BRANCHING_TYPES = new Set(['plural', 'select', 'selectordinal']);

function skipWhitespace(text: string, start: number): number {
  let i = start;
  while (i < text.length && /\s/.test(text[i] ?? '')) {
    i += 1;
  }
  return i;
}

function skipQuoted(text: string, start: number): number {
  let i = start + 1;
  while (i < text.length) {
    if (text[i] === "'") {
      if (text[i + 1] === "'") {
        i += 2;
        continue;
      }
      return i + 1;
    }
    i += 1;
  }
  return i;
}

function scanMessage(
  text: string,
  start: number,
  stopAtClosingBrace: boolean,
  names: Set<string>,
): number {
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "'") {
      const next = text[i + 1];
      if (next === "'") {
        i += 2;
        continue;
      }
      if (next === '{' || next === '}') {
        i = skipQuoted(text, i);
        continue;
      }
      i += 1;
      continue;
    }

    if (ch === '}' && stopAtClosingBrace) {
      return i + 1;
    }

    if (ch === '{') {
      i = scanArgument(text, i + 1, names);
      continue;
    }

    i += 1;
  }
  return i;
}

function scanBranches(
  text: string,
  start: number,
  names: Set<string>,
): number {
  let i = start;
  while (i < text.length) {
    i = skipWhitespace(text, i);
    if (i >= text.length) {
      return i;
    }
    if (text[i] === '}') {
      return i + 1;
    }

    const tokenStart = i;
    while (
      i < text.length &&
      text[i] !== '{' &&
      text[i] !== '}' &&
      !/\s/.test(text[i] ?? '')
    ) {
      i += 1;
    }
    const token = text.slice(tokenStart, i);

    if (token.startsWith('offset:')) {
      continue;
    }

    i = skipWhitespace(text, i);
    if (text[i] === '{') {
      i = scanMessage(text, i + 1, true, names);
    } else if (i === tokenStart) {
      i += 1;
    }
  }
  return i;
}

function scanArgument(
  text: string,
  start: number,
  names: Set<string>,
): number {
  let i = skipWhitespace(text, start);
  const nameStart = i;
  while (
    i < text.length &&
    text[i] !== ',' &&
    text[i] !== '}' &&
    !/\s/.test(text[i] ?? '')
  ) {
    i += 1;
  }
  const name = text.slice(nameStart, i).trim();
  if (name.length > 0) {
    names.add(name);
  }

  i = skipWhitespace(text, i);
  if (i >= text.length) {
    return i;
  }
  if (text[i] === '}') {
    return i + 1;
  }

  if (text[i] === ',') {
    i = skipWhitespace(text, i + 1);
    const typeStart = i;
    while (
      i < text.length &&
      text[i] !== ',' &&
      text[i] !== '}' &&
      !/\s/.test(text[i] ?? '')
    ) {
      i += 1;
    }
    const argType = text.slice(typeStart, i).trim().toLowerCase();
    i = skipWhitespace(text, i);

    if (text[i] === ',') {
      i += 1;
      if (BRANCHING_TYPES.has(argType)) {
        return scanBranches(text, i, names);
      }
    }
  }

  let depth = 1;
  while (i < text.length && depth > 0) {
    const ch = text[i];
    if (ch === "'") {
      const next = text[i + 1];
      if (next === "'") {
        i += 2;
        continue;
      }
      if (next === '{' || next === '}') {
        i = skipQuoted(text, i);
        continue;
      }
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
    }
    i += 1;
  }
  return i;
}

function extractPlaceholders(text: string): string[] {
  const names = new Set<string>();
  scanMessage(text, 0, false, names);
  return Array.from(names).sort();
}

function readMessageFile(filePath: string): Record<string, string> {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed: unknown = JSON.parse(raw);

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(`Expected JSON object in ${filePath}`);
  }

  return flattenMessages(parsed as Record<string, unknown>);
}

describe('messages', () => {
  it('has matching JSON file sets in English and Arabic', () => {
    const enFiles = listJsonFiles(EN_DIR);
    const arFiles = listJsonFiles(AR_DIR);

    expect(enFiles.length).toBeGreaterThan(0);
    expect(arFiles).toEqual(enFiles);
  });

  it('matches keys, rejects empty strings, and matches placeholders across every file', () => {
    const files = listJsonFiles(EN_DIR);

    for (const fileName of files) {
      const enMessages = readMessageFile(path.join(EN_DIR, fileName));
      const arMessages = readMessageFile(path.join(AR_DIR, fileName));

      const enKeys = Object.keys(enMessages).sort();
      const arKeys = Object.keys(arMessages).sort();

      expect(arKeys, `Key mismatch in ${fileName}`).toEqual(enKeys);

      for (const key of enKeys) {
        const enValue = enMessages[key];
        const arValue = arMessages[key];

        expect(
          enValue?.trim().length,
          `Empty English message in ${fileName}:${key}`,
        ).toBeGreaterThan(0);
        expect(
          arValue?.trim().length,
          `Empty Arabic message in ${fileName}:${key}`,
        ).toBeGreaterThan(0);

        const enPlaceholders = extractPlaceholders(enValue ?? '');
        const arPlaceholders = extractPlaceholders(arValue ?? '');

        expect(
          arPlaceholders,
          `Placeholder mismatch in ${fileName}:${key}`,
        ).toEqual(enPlaceholders);
      }
    }
  });

  it('defines a friendly message for every ErrorCode in both languages', () => {
    const enErrors = readMessageFile(path.join(EN_DIR, 'errors.json'));
    const arErrors = readMessageFile(path.join(AR_DIR, 'errors.json'));

    for (const code of ERROR_CODES) {
      expect(enErrors[code]?.trim().length, `Missing en error: ${code}`).toBeGreaterThan(0);
      expect(arErrors[code]?.trim().length, `Missing ar error: ${code}`).toBeGreaterThan(0);
    }
  });
});

describe('extractPlaceholders', () => {
  it('matches plural messages with single-word branches across English and Arabic', () => {
    const en = extractPlaceholders('{count, plural, =0 {None} other {# projects}}');
    const ar = extractPlaceholders('{count, plural, =0 {لا شيء} other {# مشروع}}');

    expect(en).toEqual(['count']);
    expect(ar).toEqual(['count']);
    expect(ar).toEqual(en);
  });

  it('detects differing simple placeholder names', () => {
    expect(extractPlaceholders('{name}')).not.toEqual(extractPlaceholders('{nam}'));
  });

  it('extracts nested placeholders inside plural and select branches', () => {
    expect(
      extractPlaceholders(
        '{count, plural, one {{name} has one} other {{name} has #}}',
      ),
    ).toEqual(['count', 'name']);

    expect(
      extractPlaceholders(
        '{role, select, admin {Admin {name}} other {Member {name}}}',
      ),
    ).toEqual(['name', 'role']);

    expect(
      extractPlaceholders(
        '{count, plural, offset:1 =0 {None} =1 {{name}} other {{name} and # others}}',
      ),
    ).toEqual(['count', 'name']);
  });

  it('handles contractions and ICU-quoted literal braces', () => {
    expect(
      extractPlaceholders("It's {brand}'s guide for '{literal}'"),
    ).toEqual(['brand']);
  });
});

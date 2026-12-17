// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { sql, type SQL } from 'drizzle-orm';

const ARABIC_ALEF_VARIANTS = /[\u0622\u0623\u0625\u0671]/g;
const ARABIC_DIACRITICS_AND_TATWEEL =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
const ARABIC_INDIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(ARABIC_ALEF_VARIANTS, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(ARABIC_DIACRITICS_AND_TATWEEL, '')
    .replace(ARABIC_INDIC_DIGITS, (digit) => {
      const code = digit.charCodeAt(0);
      const base = code >= 0x06f0 ? 0x06f0 : 0x0660;
      return String(code - base);
    });
}

export function toSearchVector(text: string): SQL {
  return sql`to_tsvector('simple', ${normalizeSearch(text)})`;
}

export function toSearchQuery(text: string): SQL {
  return sql`websearch_to_tsquery('simple', ${normalizeSearch(text)})`;
}

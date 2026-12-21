// Pure display helpers usable in browser and server; intentionally omits 'server-only'.
import type { LocaleCode } from '@/db/schema';
import {
  flattenTokens,
  type GuideFactLookup,
} from '@/modules/guides/tokens';
import arSearch from '../../../messages/ar/search.json' with { type: 'json' };
import enSearch from '../../../messages/en/search.json' with { type: 'json' };

const FIX_TOKEN_RE = /\{\{\s*(?:fact\s*:[^{}]+?|need\s*:[^{}]+?|check)\s*\}\}/gi;

export function getSearchMessages(locale: LocaleCode): typeof enSearch {
  return (locale === 'ar' ? arSearch : enSearch) as typeof enSearch;
}

export function getCheckValueLabel(locale: LocaleCode): string {
  return String(getSearchMessages(locale).checkValue);
}

export function resolveDisplayText(
  text: string,
  locale: LocaleCode,
  facts: GuideFactLookup = [],
): string {
  if (!text) return '';
  return flattenTokens(text, facts, getCheckValueLabel(locale));
}

export function sanitizeFixDisplayText(
  text: string,
  locale: LocaleCode,
): string {
  if (!text) return '';
  const label = getCheckValueLabel(locale);
  const withoutNeed = text.replace(FIX_TOKEN_RE, label);
  return flattenTokens(withoutNeed, [], label);
}

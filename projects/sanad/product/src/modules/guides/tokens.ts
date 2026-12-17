// Pure token resolution usable in both browser and server; intentionally omits 'server-only'.
import type { TrustLevel } from '@/db/schema';
import type { GuideFactTokenView } from './types';

export type GuideFactLookup =
  | readonly GuideFactTokenView[]
  | ReadonlyMap<string, GuideFactTokenView>
  | Readonly<Record<string, GuideFactTokenView>>;

export type ResolvedTokenTextPart = {
  type: 'text';
  kind: 'text';
  text: string;
};

export type ResolvedTokenFactPart = {
  type: 'fact';
  kind: 'fact';
  text: string;
  token: string;
  factId: string;
  fact: GuideFactTokenView;
  name: string;
  value: string;
  unit: string;
  trust: TrustLevel | null;
};

export type ResolvedTokenCheckPart = {
  type: 'check';
  kind: 'check';
  text: string;
  token: string;
  factId?: string;
  reason: 'check_marker' | 'unknown_fact';
};

export type ResolvedTokenPart =
  | ResolvedTokenTextPart
  | ResolvedTokenFactPart
  | ResolvedTokenCheckPart;

function buildFactMap(lookup: GuideFactLookup): Map<string, GuideFactTokenView> {
  if (Array.isArray(lookup)) {
    const map = new Map<string, GuideFactTokenView>();
    for (const fact of lookup as readonly GuideFactTokenView[]) {
      if (fact && typeof fact.id === 'string') {
        map.set(fact.id, fact);
      }
    }
    return map;
  }
  if (lookup instanceof Map) {
    return new Map(
      Array.from(
        (lookup as ReadonlyMap<string, GuideFactTokenView>).entries(),
      ).filter(
        (entry): entry is [string, GuideFactTokenView] =>
          typeof entry[0] === 'string' &&
          typeof entry[1] === 'object' &&
          entry[1] !== null,
      ),
    );
  }
  const map = new Map<string, GuideFactTokenView>();
  if (lookup && typeof lookup === 'object') {
    for (const [key, fact] of Object.entries(
      lookup as Record<string, GuideFactTokenView>,
    )) {
      if (fact && typeof fact === 'object') {
        map.set(fact.id || key, fact);
      }
    }
  }
  return map;
}

function formatFactText(fact: GuideFactTokenView): string {
  const unit = (fact.unit ?? '').trim();
  const value = String(fact.value ?? '').trim();
  return unit ? `${value} ${unit}` : value;
}

export function resolveTokens(
  text: string,
  facts: GuideFactLookup,
): ResolvedTokenPart[] {
  if (!text) {
    return [];
  }
  const factMap = buildFactMap(facts ?? []);
  const parts: ResolvedTokenPart[] = [];
  const pattern = /\{\{\s*([^{}]+?)\s*\}\}/g;
  let cursor = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  const pushText = (value: string) => {
    if (value.length > 0) {
      parts.push({ type: 'text', kind: 'text', text: value });
    }
  };

  while (match !== null) {
    const start = match.index;
    const end = start + match[0].length;
    pushText(text.slice(cursor, start));
    const token = (match[1] ?? '').trim();
    if (/^check$/i.test(token)) {
      parts.push({
        type: 'check',
        kind: 'check',
        text: '{{check}}',
        token: '{{check}}',
        reason: 'check_marker',
      });
    } else if (/^fact\s*:/i.test(token)) {
      const factId = token.replace(/^fact\s*:\s*/i, '').trim();
      const fact = factMap.get(factId);
      if (fact) {
        parts.push({
          type: 'fact',
          kind: 'fact',
          text: formatFactText(fact),
          token: `{{fact:${factId}}}`,
          factId,
          fact,
          name: fact.name,
          value: String(fact.value ?? ''),
          unit: (fact.unit ?? '').trim(),
          trust: fact.trust ?? null,
        });
      } else {
        parts.push({
          type: 'check',
          kind: 'check',
          text: '{{check}}',
          token: `{{fact:${factId}}}`,
          factId,
          reason: 'unknown_fact',
        });
      }
    } else {
      pushText(match[0]);
    }
    cursor = end;
    match = pattern.exec(text);
  }
  pushText(text.slice(cursor));
  return parts;
}

/** True when the text contains a fact or manual-check token that the screen must replace. */
export function hasResolvableToken(text: string): boolean {
  if (!text || !text.includes('{{')) {
    return false;
  }
  return resolveTokens(text, []).some((part) => part.type !== 'text');
}

/**
 * Plain-text form of resolved tokens. Used for clipboard text, spoken text and
 * labels that cannot hold a FactChip. Fact tokens become "value unit"; check
 * markers become checkLabel.
 */
export function flattenTokens(
  text: string,
  facts: GuideFactLookup,
  checkLabel = '',
): string {
  if (!text) {
    return '';
  }
  return resolveTokens(text, facts)
    .map((part) => (part.type === 'check' ? checkLabel : part.text))
    .join('');
}

import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { guides, projects } from '@/db/schema';
import { AppError } from '@/lib/errors';
import type { TrustLevel } from '@/db/schema';
import {
  guideContentSchema,
  type GuideContent,
  type GuideFactTokenView,
  type GuideView,
} from './types';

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
          typeof entry[0] === 'string' && typeof entry[1] === 'object' && entry[1] !== null,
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
    if (token === 'check') {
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

export function parseStoredGuideContent(raw: unknown): GuideContent {
  const parsed = guideContentSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }
  const record =
    typeof raw === 'object' && raw !== null && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const fallback = {
    overview: record.overview ?? {},
    tools: Array.isArray(record.tools) ? record.tools : [],
    materials: Array.isArray(record.materials) ? record.materials : [],
    preparation: record.preparation ?? {},
    steps: Array.isArray(record.steps) ? record.steps : [],
    troubleshooting: Array.isArray(record.troubleshooting)
      ? record.troubleshooting
      : [],
    finalCheck: record.finalCheck ?? {},
    emergency: record.emergency ?? {},
    sources: Array.isArray(record.sources) ? record.sources : [],
  };
  const retried = guideContentSchema.safeParse(fallback);
  if (retried.success) {
    return retried.data;
  }
  return guideContentSchema.parse({
    overview: {},
    preparation: {},
    finalCheck: {},
    emergency: {},
  });
}

export function toGuideView(row: typeof guides.$inferSelect): GuideView {
  const checks =
    typeof row.checks === 'object' &&
    row.checks !== null &&
    !Array.isArray(row.checks)
      ? row.checks
      : {};
  return {
    id: row.id,
    projectId: row.projectId,
    version: row.version,
    locale: row.locale,
    content: parseStoredGuideContent(row.content),
    riskLevel: row.riskLevel,
    status: row.status,
    trust: row.trust,
    checks,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getActiveGuide(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<GuideView | null> {
  const db = opts.db ?? (await getDb());
  const [projectRow] = await db
    .select({
      id: projects.id,
      activeGuideId: projects.activeGuideId,
    })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!projectRow) {
    throw new AppError('not_found', 404);
  }
  if (!projectRow.activeGuideId) {
    return null;
  }
  const [guideRow] = await db
    .select()
    .from(guides)
    .where(
      and(
        eq(guides.id, projectRow.activeGuideId),
        eq(guides.projectId, projectId),
      ),
    )
    .limit(1);
  return guideRow ? toGuideView(guideRow) : null;
}

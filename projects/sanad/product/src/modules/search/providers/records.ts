import 'server-only';
import {
  and,
  asc,
  cosineDistance,
  desc,
  eq,
  isNotNull,
  lte,
  sql,
} from 'drizzle-orm';
import { projectRecords } from '@/db/schema';
import { normalizeSearch } from '@/lib/search-normalize';
import {
  buildSnippet,
  finalizeProviderHits,
  MAX_MEANING_DISTANCE,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '../ranking';
import { containsExactCode } from '../query';
import { buildWordTsQuery } from '../word-query';
import { countWordsInText, hasNumberSearchWord } from '../word-variants';
import { resolveDisplayText } from '../display';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '../types';

const CANDIDATE_LIMIT = 160;

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length > 0) out.push(trimmed);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return;
  }
  if (typeof value === 'object' && value !== null) {
    for (const child of Object.values(value as Record<string, unknown>)) {
      collectStrings(child, out);
    }
  }
}

function recordText(summary: Record<string, unknown>): string {
  const strings: string[] = [];
  collectStrings(summary, strings);
  return strings.join(' ');
}

function readString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : null;
}

function recordDisplay(titleValue: unknown, summary: Record<string, unknown>) {
  const title = readString(titleValue) ?? readString(summary.title) ?? 'Record';
  const solution = readString(summary.solution);
  const sentences = Array.isArray(summary.sentences)
    ? summary.sentences.filter((item): item is string => typeof item === 'string')
    : [];
  const symptoms = Array.isArray(summary.symptoms)
    ? summary.symptoms.filter((item): item is string => typeof item === 'string')
    : [];
  const snippetSource =
    solution || sentences.join(' ') || symptoms.join(', ') || title;
  return {
    title,
    snippetSource,
    categorySlug:
      readString(summary.categorySlug) ?? readString(summary.category),
    manufacturer: readString(summary.manufacturer),
    model: readString(summary.model),
    itemType: readString(summary.itemType),
  };
}

type RecordRow = {
  id: string;
  projectId: string;
  summary: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
};

async function searchRecords(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? { onlyMine: false, sort: 'best' as const };
  const queryVector = ctx?.queryVector ?? null;
  const wordQuery = buildWordTsQuery(q);
  const candidates: CandidateHit[] = [];

  const baseSelect = {
    id: projectRecords.id,
    projectId: projectRecords.projectId,
    summary: projectRecords.summary,
    createdAt: projectRecords.createdAt,
    updatedAt: projectRecords.updatedAt,
  } as const;

  const toCandidate = (
    row: RecordRow,
    extra: Partial<CandidateHit> = {},
  ): CandidateHit => {
    const display = recordDisplay(row.summary.title, row.summary);
    const text = recordText(row.summary);
    return {
      key: `record:${row.id}`,
      type: 'record',
      title: resolveDisplayText(display.title, caller.locale),
      snippet: buildSnippet(
        resolveDisplayText(display.snippetSource, caller.locale),
        [...q.codes, ...q.words],
      ),
      href: `/${caller.locale}/projects/${row.projectId}#project-record`,
      trust: 'own',
      exact: containsExactCode([text], q.codes),
      meta: {
        recordId: row.id,
        projectId: row.projectId,
        categorySlug: display.categorySlug,
        manufacturer: display.manufacturer,
        model: display.model,
        itemType: display.itemType,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
      ...extra,
    };
  };

  if (wordQuery) {
    const rankExpr = sql<number>`ts_rank_cd(${projectRecords.search}, ${wordQuery})`;
    const wordRows = await db
      .select({ ...baseSelect, rank: rankExpr })
      .from(projectRecords)
      .where(
        and(
          eq(projectRecords.userId, caller.id),
          eq(projectRecords.hidden, false),
          sql`${projectRecords.search} @@ ${wordQuery}`,
        ),
      )
      .orderBy(desc(rankExpr), desc(projectRecords.updatedAt))
      .limit(CANDIDATE_LIMIT);
    const guardedRows = hasNumberSearchWord(q.words)
      ? wordRows.filter(
          (row) =>
            countWordsInText(normalizeSearch(recordText(row.summary)), q.words) >
            0,
        )
      : wordRows;
    guardedRows.forEach((row, index) => {
      candidates.push(toCandidate(row, { wordRank: index + 1 }));
    });
  }

  if (queryVector) {
    const distance = cosineDistance(projectRecords.embedding, queryVector);
    const meaningRows = await db
      .select({ ...baseSelect, distance })
      .from(projectRecords)
      .where(
        and(
          eq(projectRecords.userId, caller.id),
          eq(projectRecords.hidden, false),
          isNotNull(projectRecords.embedding),
          lte(distance, MAX_MEANING_DISTANCE),
        ),
      )
      .orderBy(asc(distance), desc(projectRecords.updatedAt))
      .limit(CANDIDATE_LIMIT);
    meaningRows.forEach((row, index) => {
      candidates.push(toCandidate(row, { meaningRank: index + 1 }));
    });
  }

  if (q.codes.length > 0) {
    const allRows = await db
      .select(baseSelect)
      .from(projectRecords)
      .where(
        and(
          eq(projectRecords.userId, caller.id),
          eq(projectRecords.hidden, false),
        ),
      );
    for (const row of allRows) {
      const text = recordText(row.summary);
      if (containsExactCode([text], q.codes)) {
        candidates.push(toCandidate(row, { exact: true }));
      }
    }
  }

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.records,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const recordsSearchProvider: SearchProvider = {
  key: 'records',
  weight: SEARCH_WEIGHTS.records,
  group: 'projects',
  search: (user, q, limit, ctx) => searchRecords(user, q, limit, ctx),
};

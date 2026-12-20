import 'server-only';
import {
  and,
  asc,
  cosineDistance,
  desc,
  eq,
  inArray,
  isNotNull,
  lte,
  or,
  sql,
} from 'drizzle-orm';
import { documentChunks, documents, type LocaleCode } from '@/db/schema';
import { normalizeSearch } from '@/lib/search-normalize';
import {
  documentSourceToTrustLevel,
  getDocumentFileUrl,
} from '@/modules/documents/types';
import {
  buildSnippet,
  finalizeProviderHits,
  MAX_MEANING_DISTANCE,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '../ranking';
import { resolveDisplayText } from '../display';
import { compactCodeKey, extractModelCodes } from '../query';
import { buildWordTsQuery } from '../word-query';
import { countWordsInText, hasNumberSearchWord } from '../word-variants';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '../types';

const CANDIDATE_LIMIT = 160;

type DocumentChunkCandidate = {
  id: string;
  documentId: string;
  pageFrom: number;
  pageTo: number;
  section: string | null;
  text: string;
  title: string;
  sourceType: 'manufacturer' | 'standard' | 'professional' | 'user';
  publisher: string | null;
  models: string[];
  createdAt: Date;
  updatedAt: Date;
};

function hasCodeInChunk(
  row: Pick<DocumentChunkCandidate, 'models' | 'text' | 'title'>,
  codes: readonly string[],
): boolean {
  if (codes.length === 0) return false;
  const models = Array.isArray(row.models) ? row.models : [];
  const modelHit = codes.some((code) =>
    models.some(
      (model) =>
        compactCodeKey(model) === code ||
        extractModelCodes(model).includes(code),
    ),
  );
  if (modelHit) return true;
  const textCodes = new Set([
    ...extractModelCodes(row.title),
    ...extractModelCodes(row.text),
  ]);
  return codes.some((code) => textCodes.has(code));
}

function toCandidate(
  row: DocumentChunkCandidate,
  callerLocale: LocaleCode,
  q: ParsedQuery,
): CandidateHit {
  const trust = documentSourceToTrustLevel(row.sourceType);
  return {
    key: `chunk:${row.id}`,
    type: 'document',
    title: resolveDisplayText(row.title, callerLocale),
    snippet: buildSnippet(
      resolveDisplayText(row.text, callerLocale),
      [...q.codes, ...q.words],
    ),
    href: getDocumentFileUrl(row.documentId, row.pageFrom),
    trust,
    exact: hasCodeInChunk(row, q.codes),
    meta: {
      documentId: row.documentId,
      documentTitle: row.title,
      page: row.pageFrom,
      pageFrom: row.pageFrom,
      pageTo: row.pageTo,
      section: row.section,
      sourceType: row.sourceType,
      publisher: row.publisher,
      models: row.models,
      manufacturer: row.publisher,
      locale: callerLocale,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    },
  };
}

async function searchDocuments(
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
    id: documentChunks.id,
    documentId: documentChunks.documentId,
    pageFrom: documentChunks.pageFrom,
    pageTo: documentChunks.pageTo,
    section: documentChunks.section,
    text: documentChunks.text,
    title: documents.title,
    sourceType: documents.sourceType,
    publisher: documents.publisher,
    models: documents.models,
    createdAt: documents.createdAt,
    updatedAt: documents.updatedAt,
  } as const;

  if (wordQuery) {
    const rankExpr = sql<number>`ts_rank_cd(${documentChunks.search}, ${wordQuery})`;
    const wordRows = await db
      .select({ ...baseSelect, rank: rankExpr })
      .from(documentChunks)
      .innerJoin(documents, eq(documentChunks.documentId, documents.id))
      .where(
        and(
          eq(documents.ownerId, caller.id),
          eq(documents.status, 'ready'),
          sql`${documentChunks.search} @@ ${wordQuery}`,
        ),
      )
      .orderBy(
        desc(rankExpr),
        asc(documentChunks.pageFrom),
        asc(documentChunks.id),
      )
      .limit(CANDIDATE_LIMIT);

    const guardedRows = hasNumberSearchWord(q.words)
      ? wordRows.filter(
          (row) => countWordsInText(normalizeSearch(row.text), q.words) > 0,
        )
      : wordRows;
    guardedRows.forEach((row, index) => {
      const candidate = toCandidate(row, caller.locale, q);
      candidate.wordRank = index + 1;
      candidates.push(candidate);
    });
  }

  if (queryVector) {
    const distance = cosineDistance(documentChunks.embedding, queryVector);
    const meaningRows = await db
      .select({ ...baseSelect, distance })
      .from(documentChunks)
      .innerJoin(documents, eq(documentChunks.documentId, documents.id))
      .where(
        and(
          eq(documents.ownerId, caller.id),
          eq(documents.status, 'ready'),
          isNotNull(documentChunks.embedding),
          lte(distance, MAX_MEANING_DISTANCE),
        ),
      )
      .orderBy(
        asc(distance),
        asc(documentChunks.pageFrom),
        asc(documentChunks.id),
      )
      .limit(CANDIDATE_LIMIT);

    meaningRows.forEach((row, index) => {
      const candidate = toCandidate(row, caller.locale, q);
      candidate.meaningRank = index + 1;
      candidates.push(candidate);
    });
  }

  if (q.codes.length > 0) {
    const docs = await db
      .select({
        id: documents.id,
        title: documents.title,
        sourceType: documents.sourceType,
        publisher: documents.publisher,
        models: documents.models,
        createdAt: documents.createdAt,
        updatedAt: documents.updatedAt,
      })
      .from(documents)
      .where(
        and(eq(documents.ownerId, caller.id), eq(documents.status, 'ready')),
      );
    const matchingDocs = docs.filter((doc) =>
      q.codes.some((code) =>
        (Array.isArray(doc.models) ? doc.models : []).some(
          (model) =>
            compactCodeKey(model) === code ||
            extractModelCodes(model).includes(code),
        ),
      ),
    );
    const codeConditions = q.codes.flatMap((code) => {
      const pattern = `%${code.toLowerCase()}%`;
      return [
        sql`regexp_replace(sanad_search_normalize(${documentChunks.text}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`,
        sql`regexp_replace(sanad_search_normalize(${documents.title}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`,
      ];
    });
    const codeRows = await db
      .select({
        ...baseSelect,
        docTitle: documents.title,
      })
      .from(documentChunks)
      .innerJoin(documents, eq(documentChunks.documentId, documents.id))
      .where(
        and(
          eq(documents.ownerId, caller.id),
          eq(documents.status, 'ready'),
          or(...codeConditions),
        ),
      )
      .orderBy(
        asc(documentChunks.documentId),
        asc(documentChunks.pageFrom),
        asc(documentChunks.id),
      )
      .limit(CANDIDATE_LIMIT);
    for (const row of codeRows) {
      if (!hasCodeInChunk(row, q.codes)) continue;
      const candidate = toCandidate(row, caller.locale, q);
      candidate.exact = true;
      candidates.push(candidate);
    }
    if (matchingDocs.length > 0) {
      const docIds = matchingDocs.map((doc) => doc.id);
      const chunkRows = await db
        .select({
          ...baseSelect,
          docTitle: documents.title,
        })
        .from(documentChunks)
        .innerJoin(documents, eq(documentChunks.documentId, documents.id))
        .where(inArray(documentChunks.documentId, docIds))
        .orderBy(
          asc(documentChunks.documentId),
          asc(documentChunks.pageFrom),
          asc(documentChunks.id),
        )
        .limit(CANDIDATE_LIMIT);
      const firstChunkByDoc = new Map<string, (typeof chunkRows)[number]>();
      for (const chunk of chunkRows) {
        if (!firstChunkByDoc.has(chunk.documentId)) {
          firstChunkByDoc.set(chunk.documentId, chunk);
        }
      }
      for (const doc of matchingDocs) {
        const firstChunk = firstChunkByDoc.get(doc.id);
        if (firstChunk) {
          const candidate = toCandidate(firstChunk, caller.locale, q);
          candidate.exact = true;
          candidates.push(candidate);
        } else {
          const modelsText = Array.isArray(doc.models) ? doc.models.join(', ') : '';
          const candidate: CandidateHit = {
            key: `model:${doc.id}`,
            type: 'document',
            title: resolveDisplayText(doc.title, caller.locale),
            snippet: buildSnippet(
              resolveDisplayText(modelsText || doc.title, caller.locale),
              [...q.codes],
            ),
            href: getDocumentFileUrl(doc.id, 1),
            trust: documentSourceToTrustLevel(doc.sourceType),
            exact: true,
            meta: {
              documentId: doc.id,
              documentTitle: doc.title,
              page: 1,
              pageFrom: 1,
              pageTo: 1,
              section: null,
              sourceType: doc.sourceType,
              publisher: doc.publisher,
              models: doc.models,
              manufacturer: doc.publisher,
              createdAt: doc.createdAt.toISOString(),
              updatedAt: doc.updatedAt.toISOString(),
            },
          };
          candidates.push(candidate);
        }
      }
    }
  }

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.documents,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const documentsSearchProvider: SearchProvider = {
  key: 'documents',
  weight: SEARCH_WEIGHTS.documents,
  group: 'documents',
  search: (user, q, limit, ctx) => searchDocuments(user, q, limit, ctx),
};

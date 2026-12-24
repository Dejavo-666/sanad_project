import 'server-only';
import {
  and,
  asc,
  cosineDistance,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lte,
  sql,
} from 'drizzle-orm';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import {
  documentChunks,
  documentPages,
  documents,
  projectDocuments,
  projects,
  type DocumentSourceType,
} from '@/db/schema';
import { normalizeSearch, toSearchQuery } from '@/db/text';
import { aiStatus, getAi, type Ai } from '@/server/ai';
import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
import {
  buildQueryTranslateSystemPrompt,
  buildQueryTranslateUserPrompt,
} from './prompts';
import type { Passage, SearchPassagesInput } from './types';

export const RRF_K = 60;
const VECTOR_CANDIDATE_LIMIT = 40;
const WORD_CANDIDATE_LIMIT = 40;
const EXACT_CODE_CANDIDATE_LIMIT = 40;
const DEFAULT_SEARCH_LIMIT = 12;
// Guide generation and the assistant search the manuals many times for one
// request, so the limit is generous, and over it the word search answers alone.
export const DOCUMENT_SEARCH_RATE_LIMIT = 300;
export const DOCUMENT_SEARCH_RATE_WINDOW_SECONDS = 60 * 60;

export function getDocumentSearchRateLimitKey(userId: string): string {
  return getUserRateLimitKey('documents-search', userId);
}

export type SearchPassagesOptions = {
  db?: Db;
  ai?: Ai;
};

const translatedQuerySchema = z.object({
  translatedQuery: z.string().trim().min(1).max(500),
});

const QUERY_STOP_WORDS = new Set([
  // English question / glue words
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'can',
  'do',
  'does',
  'for',
  'from',
  'how',
  'i',
  'in',
  'is',
  'it',
  'my',
  'of',
  'on',
  'or',
  'should',
  'the',
  'this',
  'to',
  'what',
  'when',
  'where',
  'which',
  'who',
  'why',
  'with',
  // Arabic question / glue words (normalized via normalizeSearch)
  'ما',
  'ماذا',
  'كيف',
  'اين',
  'متي',
  'هل',
  'لماذا',
  'من',
  'في',
  'علي',
  'الي',
  'عن',
  'هو',
  'هي',
  'هذا',
  'هذه',
  'ذلك',
  'تلك',
  'مع',
  'او',
  'ان',
  'التي',
  'الذي',
  'كم',
]);

function escapeLikePattern(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

export function detectQueryLanguage(text: string): 'ar' | 'en' | null {
  let arabicCount = 0;
  let latinCount = 0;

  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (
      (code >= 0x0600 && code <= 0x06ff) ||
      (code >= 0x0750 && code <= 0x077f) ||
      (code >= 0x08a0 && code <= 0x08ff)
    ) {
      arabicCount += 1;
    } else if (
      (code >= 0x41 && code <= 0x5a) ||
      (code >= 0x61 && code <= 0x7a)
    ) {
      latinCount += 1;
    }
  }

  if (arabicCount === 0 && latinCount === 0) {
    return null;
  }
  return arabicCount >= latinCount ? 'ar' : 'en';
}

function normalizeLanguageCode(lang: string | null | undefined): string | null {
  if (!lang) {
    return null;
  }
  const primary = lang.trim().toLowerCase().split(/[-_]/)[0];
  return primary && primary.length >= 2 ? primary : null;
}

export function extractExactCodes(query: string): string[] {
  // Normalize Arabic-Indic digits to ASCII digits so mixed model codes match.
  const normalizedDigits = query.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) => {
    const code = d.charCodeAt(0);
    const base = code >= 0x06f0 ? 0x06f0 : 0x0660;
    return String(code - base);
  });

  const regex =
    /(?:^|[\s,;:()[\]{}"'«»؟?!])([A-Za-z0-9][A-Za-z0-9._/-]{1,63})(?=$|[\s,;:()[\]{}"'«»؟?!])/g;
  const seen = new Set<string>();
  const codes: string[] = [];

  for (const match of normalizedDigits.matchAll(regex)) {
    const rawToken = (match[1] ?? '').replace(/[.,;:!?]+$/, '');
    if (rawToken.length < 2) {
      continue;
    }
    const hasLetter = /[A-Za-z]/.test(rawToken);
    const hasDigit = /\d/.test(rawToken);
    if (!hasLetter || !hasDigit) {
      continue;
    }
    const key = rawToken.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      codes.push(rawToken);
    }
  }

  return codes;
}

function buildOrTsQueryString(text: string): string | null {
  const normalized = normalizeSearch(text);
  const rawTokens = normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
  if (rawTokens.length === 0) {
    return null;
  }

  const meaningful = rawTokens.filter(
    (token) => token.length >= 2 && !QUERY_STOP_WORDS.has(token),
  );
  const chosen = meaningful.length > 0 ? meaningful : rawTokens;
  const unique = Array.from(new Set(chosen)).slice(0, 16);
  return unique.length > 0 ? unique.join(' | ') : null;
}

function extractCenteredSnippet(
  pageText: string,
  code: string,
  maxChars = 1_200,
): string {
  const trimmed = pageText.trim();
  if (trimmed.length <= maxChars) {
    return trimmed;
  }
  const idx = trimmed.toLowerCase().indexOf(code.toLowerCase());
  if (idx < 0) {
    return trimmed.slice(0, maxChars).trim();
  }
  const half = Math.floor(maxChars / 2);
  let start = Math.max(0, idx - half);
  if (start > 0) {
    const nextSpace = trimmed.indexOf(' ', start);
    if (nextSpace > start && nextSpace < idx) {
      start = nextSpace + 1;
    }
  }
  const end = Math.min(trimmed.length, start + maxChars);
  return trimmed.slice(start, end).trim();
}

type CandidateDoc = {
  id: string;
  title: string;
  sourceType: DocumentSourceType;
  language: string | null;
  suggestedLanguage: string | null;
  models: string[];
};

type CandidatePassage = {
  key: string;
  documentId: string;
  pageFrom: number;
  pageTo: number;
  section: string | null;
  text: string;
  score: number;
};

function passageMentionsAnyModel(
  passage: { text: string; section: string | null },
  normalizedModels: readonly string[],
): boolean {
  if (normalizedModels.length === 0) {
    return false;
  }
  const haystack = `${passage.section ?? ''}\n${passage.text}`.toLowerCase();
  return normalizedModels.some((model) => haystack.includes(model));
}

async function resolveCandidateDocuments(
  db: Db,
  userId: string,
  input: SearchPassagesInput,
): Promise<CandidateDoc[]> {
  if (input.documentIds && input.documentIds.length === 0) {
    return [];
  }

  let scopedDocIds: string[] | null = input.documentIds
    ? Array.from(new Set(input.documentIds))
    : null;

  if (input.projectId) {
    const [ownedProject] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(
        and(eq(projects.id, input.projectId), eq(projects.userId, userId)),
      )
      .limit(1);

    if (!ownedProject) {
      return [];
    }

    const linkedRows = await db
      .select({ documentId: projectDocuments.documentId })
      .from(projectDocuments)
      .where(eq(projectDocuments.projectId, input.projectId));

    const linkedIds = linkedRows.map((row) => row.documentId);
    if (linkedIds.length === 0) {
      return [];
    }

    if (scopedDocIds !== null) {
      const linkedSet = new Set(linkedIds);
      scopedDocIds = scopedDocIds.filter((id) => linkedSet.has(id));
      if (scopedDocIds.length === 0) {
        return [];
      }
    } else {
      scopedDocIds = linkedIds;
    }
  }

  const conditions = [
    eq(documents.ownerId, userId),
    eq(documents.status, 'ready'),
  ];
  if (scopedDocIds !== null) {
    conditions.push(inArray(documents.id, scopedDocIds));
  }

  const rows = await db
    .select({
      id: documents.id,
      title: documents.title,
      sourceType: documents.sourceType,
      language: documents.language,
      suggestedMeta: documents.suggestedMeta,
      models: documents.models,
    })
    .from(documents)
    .where(and(...conditions));

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    sourceType: row.sourceType,
    language: normalizeLanguageCode(row.language),
    suggestedLanguage: normalizeLanguageCode(row.suggestedMeta?.language),
    models: Array.isArray(row.models) ? row.models : [],
  }));
}

async function translateQueryIfNeeded(
  userId: string,
  projectId: string | undefined,
  query: string,
  candidateDocs: readonly CandidateDoc[],
  ai: Ai | null,
): Promise<string[]> {
  if (!ai) {
    return [];
  }

  const queryLang = detectQueryLanguage(query);
  if (!queryLang) {
    return [];
  }

  const targetLangs = new Set<string>();
  for (const doc of candidateDocs) {
    const docLang = doc.language ?? doc.suggestedLanguage;
    if (docLang && docLang !== queryLang) {
      targetLangs.add(docLang);
    }
  }

  if (targetLangs.size === 0) {
    return [];
  }

  const translations: string[] = [];
  for (const targetLang of Array.from(targetLangs).slice(0, 2)) {
    try {
      const response = await ai.generate(
        {
          userId,
          purpose: 'documents.translate_query',
          projectId,
        },
        {
          schema: translatedQuerySchema,
          system: buildQueryTranslateSystemPrompt(targetLang),
          parts: [
            { kind: 'text', text: buildQueryTranslateUserPrompt(query) },
          ],
          tier: 'lite',
          maxOutputTokens: 128,
        },
      );
      const translated = response.translatedQuery.trim();
      if (
        translated.length > 0 &&
        translated.toLowerCase() !== query.toLowerCase()
      ) {
        translations.push(translated);
      }
    } catch {
      // Fall back to searching with the original query when translation is unavailable.
    }
  }

  return translations;
}

export async function searchPassages(
  userId: string,
  input: SearchPassagesInput,
  opts: SearchPassagesOptions = {},
): Promise<Passage[]> {
  const query = input.query.trim();
  if (query.length === 0) {
    return [];
  }

  const limit = Math.max(
    1,
    Math.min(50, Math.round(input.limit ?? DEFAULT_SEARCH_LIMIT)),
  );
  const db = opts.db ?? (await getDb());

  const candidateDocs = await resolveCandidateDocuments(db, userId, input);
  if (candidateDocs.length === 0) {
    return [];
  }

  const docById = new Map<string, CandidateDoc>(
    candidateDocs.map((doc) => [doc.id, doc]),
  );
  const allowedDocIds = candidateDocs.map((doc) => doc.id);

  const canUseAi = Boolean(opts.ai) || aiStatus().available;
  let ai = canUseAi ? (opts.ai ?? getAi()) : null;
  if (ai) {
    const { allowed } = await rateLimit(
      getDocumentSearchRateLimitKey(userId),
      DOCUMENT_SEARCH_RATE_LIMIT,
      DOCUMENT_SEARCH_RATE_WINDOW_SECONDS,
      { db },
    );
    if (!allowed) {
      ai = null;
    }
  }

  const translatedQueries = await translateQueryIfNeeded(
    userId,
    input.projectId,
    query,
    candidateDocs,
    ai,
  );
  const queryVariants = [query, ...translatedQueries];

  const fused = new Map<string, CandidatePassage>();

  const addRankedList = (
    items: readonly {
      key: string;
      documentId: string;
      pageFrom: number;
      pageTo: number;
      section: string | null;
      text: string;
    }[],
    weight: number,
  ): void => {
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index]!;
      const contribution = weight / (RRF_K + index + 1);
      const existing = fused.get(item.key);
      if (existing) {
        existing.score += contribution;
      } else {
        fused.set(item.key, {
          ...item,
          score: contribution,
        });
      }
    }
  };

  for (let variantIdx = 0; variantIdx < queryVariants.length; variantIdx += 1) {
    const q = queryVariants[variantIdx]!;
    const variantWeight = variantIdx === 0 ? 1.0 : 0.9;

    // 1. Nearest 40 by pgvector cosine distance.
    if (ai) {
      try {
        const vectors = await ai.embed(
          {
            userId,
            purpose: 'documents.search',
            projectId: input.projectId,
          },
          [q],
          'query',
        );
        const queryVector = vectors[0];
        if (queryVector) {
          const distance = cosineDistance(documentChunks.embedding, queryVector);
          const vectorRows = await db
            .select({
              id: documentChunks.id,
              documentId: documentChunks.documentId,
              pageFrom: documentChunks.pageFrom,
              pageTo: documentChunks.pageTo,
              section: documentChunks.section,
              text: documentChunks.text,
              distance,
            })
            .from(documentChunks)
            .where(
              and(
                inArray(documentChunks.documentId, allowedDocIds),
                isNotNull(documentChunks.embedding),
              ),
            )
            .orderBy(asc(distance))
            .limit(VECTOR_CANDIDATE_LIMIT);

          addRankedList(
            vectorRows.map((row) => ({
              key: `chunk:${row.id}`,
              documentId: row.documentId,
              pageFrom: row.pageFrom,
              pageTo: row.pageTo,
              section: row.section,
              text: row.text,
            })),
            variantWeight,
          );
        }
      } catch {
        // Continue with word search and exact code search if embedding fails.
      }
    }

    // 2. Best 40 by normalized full-text search (strict websearch AND + relaxed OR fallback).
    const strictQuery = toSearchQuery(q);
    const strictRank = sql<number>`ts_rank_cd(${documentChunks.search}, ${strictQuery})`;
    const strictWordRows = await db
      .select({
        id: documentChunks.id,
        documentId: documentChunks.documentId,
        pageFrom: documentChunks.pageFrom,
        pageTo: documentChunks.pageTo,
        section: documentChunks.section,
        text: documentChunks.text,
        rank: strictRank,
      })
      .from(documentChunks)
      .where(
        and(
          inArray(documentChunks.documentId, allowedDocIds),
          sql`${documentChunks.search} @@ ${strictQuery}`,
        ),
      )
      .orderBy(desc(strictRank), asc(documentChunks.pageFrom))
      .limit(WORD_CANDIDATE_LIMIT);

    const seenWordChunkIds = new Set<string>(strictWordRows.map((row) => row.id));
    const combinedWordRows = strictWordRows.map((row) => ({
      key: `chunk:${row.id}`,
      documentId: row.documentId,
      pageFrom: row.pageFrom,
      pageTo: row.pageTo,
      section: row.section,
      text: row.text,
    }));

    if (combinedWordRows.length < WORD_CANDIDATE_LIMIT) {
      const orQueryStr = buildOrTsQueryString(q);
      if (orQueryStr) {
        const orQuery = sql`to_tsquery('simple', ${orQueryStr})`;
        const orRank = sql<number>`ts_rank_cd(${documentChunks.search}, ${orQuery})`;
        const orRows = await db
          .select({
            id: documentChunks.id,
            documentId: documentChunks.documentId,
            pageFrom: documentChunks.pageFrom,
            pageTo: documentChunks.pageTo,
            section: documentChunks.section,
            text: documentChunks.text,
            rank: orRank,
          })
          .from(documentChunks)
          .where(
            and(
              inArray(documentChunks.documentId, allowedDocIds),
              sql`${documentChunks.search} @@ ${orQuery}`,
            ),
          )
          .orderBy(desc(orRank), asc(documentChunks.pageFrom))
          .limit(WORD_CANDIDATE_LIMIT);

        for (const row of orRows) {
          if (seenWordChunkIds.has(row.id)) {
            continue;
          }
          seenWordChunkIds.add(row.id);
          combinedWordRows.push({
            key: `chunk:${row.id}`,
            documentId: row.documentId,
            pageFrom: row.pageFrom,
            pageTo: row.pageTo,
            section: row.section,
            text: row.text,
          });
          if (combinedWordRows.length >= WORD_CANDIDATE_LIMIT) {
            break;
          }
        }
      }
    }

    if (combinedWordRows.length > 0) {
      addRankedList(combinedWordRows, variantWeight);
    }
  }

  // 3. Literal exact-code search (letters and digits together) in document_pages.
  const exactCodes = extractExactCodes(query);
  for (const code of exactCodes) {
    const pattern = `%${escapeLikePattern(code)}%`;
    const matchingPages = await db
      .select({
        documentId: documentPages.documentId,
        page: documentPages.page,
        text: documentPages.text,
      })
      .from(documentPages)
      .where(
        and(
          inArray(documentPages.documentId, allowedDocIds),
          sql`${documentPages.text} ILIKE ${pattern} ESCAPE '\\'`,
        ),
      )
      .orderBy(asc(documentPages.page))
      .limit(EXACT_CODE_CANDIDATE_LIMIT);

    if (matchingPages.length === 0) {
      continue;
    }

    const codeRankedItems: {
      key: string;
      documentId: string;
      pageFrom: number;
      pageTo: number;
      section: string | null;
      text: string;
    }[] = [];

    for (const pageRow of matchingPages) {
      // Find the chunk covering this page that contains the code literally.
      const chunkRows = await db
        .select({
          id: documentChunks.id,
          documentId: documentChunks.documentId,
          pageFrom: documentChunks.pageFrom,
          pageTo: documentChunks.pageTo,
          section: documentChunks.section,
          text: documentChunks.text,
        })
        .from(documentChunks)
        .where(
          and(
            eq(documentChunks.documentId, pageRow.documentId),
            lte(documentChunks.pageFrom, pageRow.page),
            gte(documentChunks.pageTo, pageRow.page),
            sql`${documentChunks.text} ILIKE ${pattern} ESCAPE '\\'`,
          ),
        )
        .limit(1);

      const chunk = chunkRows[0];
      if (chunk) {
        codeRankedItems.push({
          key: `chunk:${chunk.id}`,
          documentId: chunk.documentId,
          pageFrom: chunk.pageFrom,
          pageTo: chunk.pageTo,
          section: chunk.section,
          text: chunk.text,
        });
      } else {
        codeRankedItems.push({
          key: `page:${pageRow.documentId}:${pageRow.page}`,
          documentId: pageRow.documentId,
          pageFrom: pageRow.page,
          pageTo: pageRow.page,
          section: null,
          text: extractCenteredSnippet(pageRow.text, code),
        });
      }
    }

    addRankedList(codeRankedItems, 1.5);
  }

  const normalizedModels = (input.models ?? [])
    .map((m) => m.trim().toLowerCase())
    .filter((m) => m.length > 0);

  const ranked = Array.from(fused.values())
    .map((candidate) => {
      const doc = docById.get(candidate.documentId);
      if (!doc) {
        return null;
      }
      const mentionsModel = passageMentionsAnyModel(candidate, normalizedModels);
      return {
        passage: {
          documentId: candidate.documentId,
          title: doc.title,
          sourceType: doc.sourceType,
          pageFrom: candidate.pageFrom,
          pageTo: candidate.pageTo,
          section: candidate.section,
          text: candidate.text,
          score: Number(candidate.score.toFixed(6)),
        } satisfies Passage,
        mentionsModel,
      };
    })
    .filter(
      (entry): entry is { passage: Passage; mentionsModel: boolean } =>
        entry !== null,
    );

  ranked.sort((a, b) => {
    if (a.mentionsModel !== b.mentionsModel) {
      return a.mentionsModel ? -1 : 1;
    }
    if (b.passage.score !== a.passage.score) {
      return b.passage.score - a.passage.score;
    }
    if (a.passage.documentId !== b.passage.documentId) {
      return a.passage.documentId.localeCompare(b.passage.documentId);
    }
    return a.passage.pageFrom - b.passage.pageFrom;
  });

  return ranked.slice(0, limit).map((entry) => entry.passage);
}

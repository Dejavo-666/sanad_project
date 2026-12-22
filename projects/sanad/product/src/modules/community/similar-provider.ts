import 'server-only';
import { and, desc, eq, isNotNull, isNull, ne, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { posts } from '@/db/schema';
import { normalizeSearch } from '@/db/text';
import type {
  SimilarProvider,
  SimilarProviderResult,
  SimilarQuery,
  SummaryPart,
  SummaryTool,
} from '@/modules/records/types';
import { isVerifiedHashValid } from '@/modules/moderation/verify-hash';
import { resolveCommunityDb, visiblePostsWhere } from './feed';
import { parseShareSnapshot } from './view-helpers';
import type { ShareProblem, ShareSnapshot, ShareTool } from './types';

export type VerifiedCommunityOptions = {
  db?: Db;
  limit?: number;
  excludeProjectId?: string | null;
};

function shareStrings(value: unknown, out: string[], depth = 0): void {
  if (value === null || value === undefined || depth > 6) return;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) out.push(trimmed);
    return;
  }
  if (typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) shareStrings(item, out, depth + 1);
    return;
  }
  for (const item of Object.values(value as Record<string, unknown>)) {
    shareStrings(item, out, depth + 1);
  }
}

function shareText(share: ShareSnapshot): string {
  const parts: string[] = [];
  shareStrings(share, parts);
  return parts.join('\n');
}

const SIMILAR_STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'by', 'can', 'could',
  'did', 'do', 'does', 'for', 'from', 'had', 'has', 'have', 'how', 'i', 'in',
  'into', 'is', 'it', 'its', 'my', 'of', 'on', 'or', 'our', 'please', 'should',
  'so', 'some', 'that', 'the', 'their', 'them', 'then', 'there', 'these',
  'they', 'this', 'those', 'to', 'too', 'was', 'we', 'were', 'what', 'when',
  'where', 'which', 'who', 'why', 'will', 'with', 'would', 'your', 'problem',
  'problems', 'issue', 'issues', 'trouble', 'fault', 'faults', 'fix',
  'fixing', 'repair', 'repairing', 'solution', 'help', 'need', 'want', 'work',
  'working', 'not', 'no', 'wont', 'cannot', 'cant', 'doesnt', 'dont', 'whats',
  'keep', 'keeps', 'kept', 'still', 'very', 'really', 'also', 'just', 'again',
  'after', 'before', 'during', 'near', 'around', 'even', 'myself', 'yourself',
  'ما', 'ماذا', 'كيف', 'اين', 'متي', 'هل', 'لماذا', 'من', 'في', 'علي', 'الي',
  'عن', 'هو', 'هي', 'هذا', 'هذه', 'ذلك', 'تلك', 'مع', 'او', 'ان', 'التي',
  'الذي', 'كم', 'عندي', 'لدي', 'مشكله', 'مشكلة', 'مشاكل', 'عطل', 'اصلاح',
  'تصليح', 'حل', 'اريد', 'ابغي', 'احتاج', 'لا', 'لم', 'لن', 'هناك', 'ثم',
  'على', 'إلى', 'أو', 'أن', 'عندما', 'حتى', 'لأن', 'لكن', 'و', 'ف',
]);

function tokenize(text: string): string[] {
  const normalized = normalizeSearch(text);
  const out: string[] = [];
  for (const raw of normalized.match(/[\p{L}\p{N}]+/gu) ?? []) {
    let word = raw;
    if (/[\u0600-\u06ff]/.test(word) && word.startsWith('ال') && word.length > 3) {
      word = word.slice(2);
    }
    if (word.length < 2 || SIMILAR_STOP_WORDS.has(word) || SIMILAR_STOP_WORDS.has(raw)) {
      continue;
    }
    out.push(word);
  }
  return out;
}

function normalizedCode(value: string | null | undefined): string {
  return normalizeSearch(value ?? '').replace(/[^\p{L}\p{N}]+/gu, '');
}

function problemValues(share: ShareSnapshot): {
  causes: string[];
  solutions: string[];
  problems: string[];
} {
  const problems = Array.isArray(share.problems) ? share.problems : [];
  const causes: string[] = [];
  const solutions: string[] = [];
  const labels: string[] = [];
  for (const item of problems as ShareProblem[]) {
    if (typeof item.problem === 'string' && item.problem.trim()) {
      labels.push(item.problem.trim());
    }
    if (typeof item.cause === 'string' && item.cause.trim()) {
      causes.push(item.cause.trim());
    }
    if (typeof item.solution === 'string' && item.solution.trim()) {
      solutions.push(item.solution.trim());
    }
  }
  return { causes, solutions, problems: labels };
}

function shareTools(share: ShareSnapshot): ShareTool[] {
  return Array.isArray(share.tools) ? share.tools : [];
}

function toParts(tools: ShareTool[]): SummaryPart[] {
  return tools.map((tool, index) => ({
    key: `community-part-${index}`,
    name: tool.name,
    spec: tool.spec ?? null,
    quantity: tool.quantity ?? undefined,
  }));
}

function toTools(tools: ShareTool[]): SummaryTool[] {
  return tools.map((tool, index) => ({
    key: `community-tool-${index}`,
    name: tool.name,
    size: tool.spec ?? null,
    purpose: tool.quantity ?? null,
  }));
}

function queryTextOf(query: SimilarQuery): string {
  const product = query.product ?? {};
  return [
    query.text,
    product.itemType ?? '',
    product.type ?? '',
    product.manufacturer ?? '',
    product.model ?? '',
    product.engineCode ?? '',
  ]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join('\n');
}

function queryWordsOf(query: SimilarQuery): string[] {
  const seen = new Set<string>();
  const words: string[] = [];
  for (const word of tokenize(queryTextOf(query))) {
    if (!seen.has(word)) {
      seen.add(word);
      words.push(word);
    }
  }
  return words;
}

export async function findVerifiedCommunitySolutions(
  userId: string,
  query: SimilarQuery,
  opts: VerifiedCommunityOptions = {},
): Promise<SimilarProviderResult[]> {
  const db = await resolveCommunityDb(opts.db);
  const limit = Math.max(
    1,
    Math.min(
      20,
      typeof opts.limit === 'number' && Number.isFinite(opts.limit)
        ? Math.floor(opts.limit)
        : 5,
    ),
  );
  const text = typeof query.text === 'string' ? query.text.trim() : '';
  if (!text && !query.product) return [];
  const queryWords = queryWordsOf(query);
  if (queryWords.length === 0) return [];

  const tsTerms = new Set<string>();
  for (const word of queryWords) {
    const cleanedWord = word.replace(/[\\'":&|!()<>*]/g, '');
    if (!cleanedWord) continue;
    tsTerms.add(cleanedWord);
    if (/[\u0600-\u06ff]/.test(cleanedWord) && !cleanedWord.startsWith('ال')) {
      tsTerms.add(`ال${cleanedWord}`);
    }
  }
  const tsQuery = Array.from(tsTerms).join(' | ');
  if (!tsQuery) return [];

  const shareSql = sql<string>`coalesce(
    jsonb_path_query_array(${posts.share}, '$.** ? (@.type() == "string")')::text,
    ''
  )`;
  const documentText = sql<string>`coalesce(${posts.title}, '') || ' ' || ${shareSql} || ' ' || coalesce(${posts.body}, '') || ' ' || coalesce(${posts.videoDescription}, '')`;
  const document = sql`to_tsvector('simple', sanad_search_normalize(${documentText}))`;
  const wordQuery = sql`to_tsquery('simple', ${tsQuery})`;
  const rows = await db
    .select({ post: posts })
    .from(posts)
    .where(
      and(
        visiblePostsWhere(userId),
        eq(posts.status, 'published'),
        isNull(posts.heldAt),
        eq(posts.kind, 'project'),
        ne(posts.userId, userId),
        isNotNull(posts.verifiedAt),
        isNotNull(posts.verifiedHash),
        sql`${document} @@ ${wordQuery}`,
      ),
    )
    .orderBy(desc(posts.verifiedAt), desc(posts.publishedAt), desc(posts.id))
    .limit(Math.max(limit * 6, 30));

  const productManufacturer = normalizedCode(query.product?.manufacturer);
  const productModel = normalizedCode(query.product?.model);
  const results: Array<{ result: SimilarProviderResult; score: number; date: number }> =
    [];

  for (const row of rows) {
    const post = row.post;
    if (opts.excludeProjectId && post.projectId === opts.excludeProjectId) {
      continue;
    }
    if (!isVerifiedHashValid(post)) continue;
    const share = parseShareSnapshot(post.share) ?? {
      title: post.title,
      outcome: 'running' as const,
    };
    const documentTextValue = [
      post.title,
      post.body,
      post.videoDescription ?? '',
      shareText(share),
    ]
      .filter((part) => part.trim().length > 0)
      .join('\n');
    const docTokens = new Set(tokenize(documentTextValue));
    const found = queryWords.filter((word) => docTokens.has(word)).length;
    const shareRatio = queryWords.length > 0 ? found / queryWords.length : 0;
    if (shareRatio < 0.3 - 1e-9) continue;

    const normalizedDoc = normalizeSearch(documentTextValue);
    const normalizedDocCode = normalizedDoc.replace(/[^\p{L}\p{N}]+/gu, '');
    let productMatch = false;
    if (productModel && productModel.length >= 2) {
      productMatch =
        normalizedDocCode.includes(productModel) ||
        normalizedDoc.includes(productModel);
    }
    if (!productMatch && productManufacturer && productManufacturer.length >= 2) {
      productMatch =
        normalizedDocCode.includes(productManufacturer) ||
        normalizedDoc.includes(productManufacturer);
    }
    const rawScore =
      0.55 + 0.45 * shareRatio + (productMatch ? 0.1 : 0);
    const score = Math.max(0, Math.min(1, rawScore));
    const values = problemValues(share);
    const tools = shareTools(share);
    const fault =
      typeof share.description === 'string' && share.description.trim()
        ? share.description.trim()
        : post.body.trim() || post.title;
    const dateValue =
      post.publishedAt?.getTime() ??
      post.verifiedAt?.getTime() ??
      post.createdAt.getTime();
    results.push({
      score,
      date: dateValue,
      result: {
        id: `post:${post.id}`,
        providerKey: 'verified-community',
        title: post.title,
        fault,
        score,
        cause: values.causes.length > 0 ? values.causes.join('\n') : null,
        solution: values.solutions.length > 0 ? values.solutions.join('\n') : null,
        symptoms: values.problems,
        problems: values.problems,
        parts: toParts(tools),
        tools: toTools(tools),
        outcome:
          typeof share.outcome === 'string' ? share.outcome : 'solved',
        rating: null,
        date: new Date(dateValue).toISOString(),
        completedAt: null,
        photos: [],
        sentences: [],
        description:
          typeof share.description === 'string' ? share.description : null,
        categorySlug: post.categorySlug,
        manufacturer: productMatch
          ? query.product?.manufacturer ?? null
          : null,
        model: productMatch ? query.product?.model ?? null : null,
        itemType: query.product?.itemType ?? query.product?.type ?? null,
      },
    });
  }
  results.sort((left, right) => right.score - left.score || right.date - left.date);
  return results.slice(0, limit).map((entry) => entry.result);
}

export const verifiedCommunitySimilarProvider: SimilarProvider = (
  userId,
  query,
  opts,
) =>
  findVerifiedCommunitySolutions(userId, query, {
    db: opts.db,
    limit: opts.limit,
    excludeProjectId: opts.excludeProjectId,
  });

export const verifiedCommunityProvider = verifiedCommunitySimilarProvider;
export const similarProvider = verifiedCommunitySimilarProvider;
export default verifiedCommunitySimilarProvider;

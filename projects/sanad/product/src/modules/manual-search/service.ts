import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, gte, inArray, lte, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  documents,
  jobs,
  manufacturerDomains,
  manualSearches,
  projectDocuments,
  projects,
} from '@/db/schema';
import { getAuthSecret } from '@/lib/env';
import { AppError } from '@/lib/errors';
import {
  ingestFromUrl,
  listProjectDocuments,
  listUserDocuments,
  toDocumentView,
  type DocumentsServiceOptions,
} from '@/modules/documents/service';
import type {
  DocumentIngestMeta,
  DocumentView,
  IngestDocumentResult,
} from '@/modules/documents/types';
import { getConfirmedProduct } from '@/modules/identification/service';
import type { ConfirmedProduct } from '@/modules/identification/types';
import { aiStatus, getAi, type Ai } from '@/server/ai';
import type { JobHandle } from '@/server/jobs';
import { enqueueJob, registerJob } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { enforceRateLimit } from '@/server/rate-limit';
import { consume } from '@/modules/plans/service';
import {
  MANUAL_SEARCH_CLEANUP_JOB_TYPE,
  MANUAL_SEARCH_JOB_TYPE,
  manualSearchCleanupJobPayloadSchema,
  MANUAL_SEARCH_MAX_QUERIES,
  MANUAL_SEARCH_PURPOSE,
  MANUAL_SEARCH_RATE_LIMIT,
  MANUAL_SEARCH_RATE_WINDOW_SECONDS,
  MANUAL_SEARCH_REUSE_DAYS,
  MANUAL_SEARCH_TTL_DAYS,
  annotateManualSearchAnswer,
  assessManualFit,
  buildManualSearchProductKey,
  buildManualSearchQueries,
  documentMatchesConfirmedProduct,
  documentModelList,
  formatManualSearchQuery,
  manualSearchJobPayloadSchema,
  sanitizeStoredAnswer,
  type ManualFitAssessment,
  type ManualSearchAnswer,
  type ManualSearchJobPayload,
  type ManualSearchJobResult,
  type ManualSearchLinkView,
  type ManualSearchProductSummary,
  type ManualSearchStartResult,
  type ManualSearchView,
  type ManufacturerDomainEntry,
} from './types';
import {
  buildManualSearchPrompt,
  buildManualSearchSystemPrompt,
} from './prompts';

export type ManualSearchServiceOptions = {
  db?: Db;
  ai?: Ai;
  now?: Date;
};

export type { ManualSearchStartResult, ManualSearchView };

export type ManualSearchJobDeps = {
  db?: Db;
  ai?: Ai;
  now?: Date;
};

const GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY =
  '__sanadManualSearchJobTestDeps__' as const;

type GlobalWithManualSearchJobState = typeof globalThis & {
  [GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY]?: ManualSearchJobDeps | null;
};

export function setManualSearchJobDepsForTests(
  deps: ManualSearchJobDeps | null,
): void {
  const store = globalThis as GlobalWithManualSearchJobState;
  store[GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY] = deps;
}

function getTestJobDeps(): ManualSearchJobDeps | undefined {
  const store = globalThis as GlobalWithManualSearchJobState;
  return store[GLOBAL_MANUAL_SEARCH_JOB_DEPS_KEY] ?? undefined;
}

function toProductSummary(product: ConfirmedProduct): ManualSearchProductSummary {
  return {
    itemType: product.itemType,
    manufacturer: product.manufacturer,
    model: product.model,
    doubt: product.doubt,
  };
}

function isDbLike(value: unknown): value is Db {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { select?: unknown }).select === 'function' &&
    typeof (value as { insert?: unknown }).insert === 'function'
  );
}

export function ensureManualSearchJobsRegistered(): void {
  registerJob(
    MANUAL_SEARCH_JOB_TYPE,
    manualSearchJobPayloadSchema,
    async (payload, handle) => {
      const testDeps = getTestJobDeps();
      return runManualSearchJob(
        payload,
        handle,
        testDeps ? { ...testDeps } : undefined,
      );
    },
  );
  registerJob(
    MANUAL_SEARCH_CLEANUP_JOB_TYPE,
    manualSearchCleanupJobPayloadSchema,
    async (payload, handle) => {
      const testDeps = getTestJobDeps();
      return runManualSearchCleanupJob(
        payload,
        handle,
        testDeps ? { db: testDeps.db, now: testDeps.now } : {},
      );
    },
  );
}

export function getManualSearchRateLimitKey(userId: string): string {
  const digest = crypto
    .createHmac('sha256', getAuthSecret())
    .update(`manual-search:${userId}`, 'utf8')
    .digest('hex');
  return `manual-search:${digest}`;
}

const manualSearchStartLocks = new Map<string, Promise<void>>();

async function withManualSearchStartLock<T>(
  key: string,
  run: () => Promise<T>,
): Promise<T> {
  const previous = manualSearchStartLocks.get(key) ?? Promise.resolve();
  let releaseCurrent!: () => void;
  const current = new Promise<void>((resolve) => {
    releaseCurrent = resolve;
  });
  const tail = previous.then(() => current);
  manualSearchStartLocks.set(key, tail);
  await previous.catch(() => undefined);
  try {
    return await run();
  } finally {
    releaseCurrent();
    if (manualSearchStartLocks.get(key) === tail) {
      manualSearchStartLocks.delete(key);
    }
  }
}

async function requireOwnedProjectRow(
  db: Db,
  userId: string,
  projectId: string,
): Promise<typeof projects.$inferSelect> {
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row;
}

export function resolveManualSearchDbAndNow(
  optsOrDb?: Db | { db?: Db; now?: Date },
  maybeNow?: Date,
): { db?: Db; now: Date } {
  if (isDbLike(optsOrDb)) {
    return { db: optsOrDb, now: maybeNow ?? new Date() };
  }
  const opts = optsOrDb ?? {};
  return { db: opts.db, now: opts.now ?? new Date() };
}

export async function deleteExpiredManualSearches(
  optsOrDb?:
    | Db
    | {
        db?: Db;
        now?: Date;
      },
  maybeNow?: Date,
): Promise<number> {
  const { db: dbOverride, now } = resolveManualSearchDbAndNow(
    optsOrDb,
    maybeNow,
  );
  const db = dbOverride ?? (await getDb());
  const deleted = await db
    .delete(manualSearches)
    .where(lte(manualSearches.expiresAt, now))
    .returning({ id: manualSearches.id });
  return deleted.length;
}

export const cleanupExpiredManualSearches = deleteExpiredManualSearches;
export const purgeExpiredManualSearches = deleteExpiredManualSearches;
export const deleteExpiredManualSearchRows = deleteExpiredManualSearches;

export async function runManualSearchCleanupJob(
  _payload: Record<string, never> = {},
  _handle?: Pick<JobHandle, 'userId' | 'jobId' | 'setProgress'>,
  opts: { db?: Db; now?: Date } = {},
): Promise<{ deleted: number }> {
  void _payload;
  void _handle;
  const deleted = await deleteExpiredManualSearches(opts);
  return { deleted };
}

async function loadManufacturerDomains(
  db: Db,
): Promise<ManufacturerDomainEntry[]> {
  const rows = await db
    .select({
      domain: manufacturerDomains.domain,
      manufacturer: manufacturerDomains.manufacturer,
    })
    .from(manufacturerDomains);
  return rows;
}

function buildViewFromRow(
  row: typeof manualSearches.$inferSelect,
  domains: readonly ManufacturerDomainEntry[],
): ManualSearchView {
  const answer = sanitizeStoredAnswer(row.answer);
  const annotations = annotateManualSearchAnswer(answer, domains);
  return {
    id: row.id,
    projectId: row.projectId,
    query: row.query,
    answer,
    links: annotations.links,
    expiresAt: row.expiresAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    hasOfficialLink: annotations.hasOfficialLink,
    hasRedirectLink: annotations.hasRedirectLink,
    nothingOfficial: annotations.nothingOfficial,
  };
}

export async function getManualSearchById(
  userId: string,
  projectId: string,
  searchId: string,
  opts: { db?: Db } = {},
): Promise<ManualSearchView | null> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);
  const now = new Date();
  const [row] = await db
    .select()
    .from(manualSearches)
    .where(
      and(
        eq(manualSearches.id, searchId),
        eq(manualSearches.projectId, projectId),
        eq(manualSearches.userId, userId),
        gte(manualSearches.expiresAt, now),
      ),
    )
    .limit(1);
  if (!row) {
    return null;
  }
  const domains = await loadManufacturerDomains(db);
  return buildViewFromRow(row, domains);
}

export async function getLatestManualSearch(
  userId: string,
  projectId: string,
  opts: { db?: Db; now?: Date } = {},
): Promise<ManualSearchView | null> {
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  await requireOwnedProjectRow(db, userId, projectId);
  await deleteExpiredManualSearches({ db, now });

  const product = await getConfirmedProduct(userId, projectId, { db });
  const queries = product ? buildManualSearchQueries(product) : [];
  const storedQuery = queries.length > 0 ? formatManualSearchQuery(queries) : null;

  // Filter by the current product's query in the database, so a stored
  // result is found however many newer results exist for other products.
  const rows = await db
    .select()
    .from(manualSearches)
    .where(
      and(
        eq(manualSearches.projectId, projectId),
        eq(manualSearches.userId, userId),
        gte(manualSearches.expiresAt, now),
        ...(storedQuery ? [eq(manualSearches.query, storedQuery)] : []),
      ),
    )
    .orderBy(desc(manualSearches.createdAt), desc(manualSearches.id))
    .limit(1);

  const row = rows[0] ?? null;
  if (!row) {
    return null;
  }
  const domains = await loadManufacturerDomains(db);
  return buildViewFromRow(row, domains);
}

export const getManualSearchResult = getLatestManualSearch;
export const getProjectManualSearch = getLatestManualSearch;

async function findReusableManualSearch(
  db: Db,
  userId: string,
  projectId: string,
  storedQuery: string,
  now: Date,
): Promise<typeof manualSearches.$inferSelect | null> {
  const reusableSince = new Date(
    now.getTime() - MANUAL_SEARCH_REUSE_DAYS * 24 * 60 * 60 * 1000,
  );
  const rows = await db
    .select()
    .from(manualSearches)
    .where(
      and(
        eq(manualSearches.userId, userId),
        eq(manualSearches.projectId, projectId),
        eq(manualSearches.query, storedQuery),
        gte(manualSearches.expiresAt, now),
        gte(manualSearches.createdAt, reusableSince),
      ),
    )
    .orderBy(desc(manualSearches.createdAt), desc(manualSearches.id))
    .limit(1);
  return rows[0] ?? null;
}

// Runs inside the transaction that holds the advisory lock for dedupeKey.
async function enqueueManualSearchLocked(
  db: Db,
  userId: string,
  projectId: string,
  dedupeKey: string,
  now: Date,
  opts: ManualSearchServiceOptions,
): Promise<ManualSearchStartResult> {
  const [activeJob] = await db
    .select({ id: jobs.id })
    .from(jobs)
    .where(
      and(
        eq(jobs.userId, userId),
        eq(jobs.dedupeKey, dedupeKey),
        inArray(jobs.status, ['queued', 'running']),
      ),
    )
    .limit(1);
  if (activeJob) {
    return { jobId: activeJob.id, cached: false };
  }

  if (!opts.ai) {
    const status = aiStatus();
    if (!status.available) {
      if (status.reason === 'budget_reached') {
        throw new AppError('budget_reached', 429);
      }
      throw new AppError('ai_unavailable', 503);
    }
  }

  ensureManualSearchJobsRegistered();
  const jobId = await enqueueJob(
    MANUAL_SEARCH_JOB_TYPE,
    userId,
    { projectId } satisfies ManualSearchJobPayload,
    {
      dedupeKey,
      projectId,
      db,
    },
  );
  await consume(userId, 'manual_searches', 1, { db, jobId, now });
  return { jobId, cached: false };
}

export async function startManualSearch(
  userId: string,
  projectId: string,
  opts: ManualSearchServiceOptions = {},
): Promise<ManualSearchStartResult> {
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  await deleteExpiredManualSearches({ db, now });
  await requireOwnedProjectRow(db, userId, projectId);

  const product = await getConfirmedProduct(userId, projectId, { db });
  if (!product) {
    throw new AppError('bad_request', 400, {
      detail: 'no_confirmed_product',
    });
  }

  const queries = buildManualSearchQueries(product);
  if (queries.length === 0) {
    throw new AppError('bad_request', 400, {
      detail: 'no_product_details',
    });
  }
  const storedQuery = formatManualSearchQuery(queries);

  const reusable = await findReusableManualSearch(
    db,
    userId,
    projectId,
    storedQuery,
    now,
  );
  if (reusable) {
    const domains = await loadManufacturerDomains(db);
    const search = buildViewFromRow(reusable, domains);
    return {
      jobId: null,
      cached: true,
      search,
      result: search,
      answer: search.answer,
    };
  }

  const productKey = buildManualSearchProductKey(product, queries);
  const dedupeDigest = crypto
    .createHash('sha256')
    .update(`${userId}:${projectId}:${productKey}`)
    .digest('hex')
    .slice(0, 32);
  const dedupeKey = `manual-search:${dedupeDigest}`;

  // Two guards stop a double charge of the daily limit when the same search
  // is started twice at once: the in-process lock below, and a database
  // guard that also holds across server processes. The database guard is a
  // transaction-scoped advisory lock on the dedupe key: the check for an
  // active job, the rate-limit charge and the job insert run in one
  // transaction, so a second request for the same product waits, then sees
  // the job the first one created and is not charged. The jobs table's
  // unique index on active dedupe keys still prevents a second job. If the
  // limit is reached the transaction rolls back, so a refused request is
  // not counted.
  return withManualSearchStartLock<ManualSearchStartResult>(
    `${userId}:${dedupeKey}`,
    async (): Promise<ManualSearchStartResult> =>
      db.transaction(async (tx) => {
        await tx.execute(
          sql`SELECT pg_advisory_xact_lock(hashtextextended(${dedupeKey}, 0))`,
        );
        return enqueueManualSearchLocked(
          tx as unknown as Db,
          userId,
          projectId,
          dedupeKey,
          now,
          opts,
        );
      }),
  );
}

function resolveAiForManualSearch(
  opts: ManualSearchServiceOptions,
  db: Db,
): Ai {
  if (opts.ai) {
    return opts.ai;
  }
  const status = aiStatus();
  if (!status.available) {
    if (status.reason === 'budget_reached') {
      throw new AppError('budget_reached', 429);
    }
    throw new AppError('ai_unavailable', 503);
  }
  void db;
  return getAi();
}

export async function executeManualSearch(
  userId: string,
  projectId: string,
  opts: ManualSearchServiceOptions = {},
): Promise<ManualSearchView> {
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  await requireOwnedProjectRow(db, userId, projectId);

  const product = await getConfirmedProduct(userId, projectId, { db });
  if (!product) {
    throw new AppError('bad_request', 400, {
      detail: 'no_confirmed_product',
    });
  }
  const queries = buildManualSearchQueries(product);
  if (queries.length === 0) {
    throw new AppError('bad_request', 400, {
      detail: 'no_product_details',
    });
  }

  await enforceRateLimit(
    getManualSearchRateLimitKey(userId),
    MANUAL_SEARCH_RATE_LIMIT,
    MANUAL_SEARCH_RATE_WINDOW_SECONDS,
    { db, now },
  );

  const ai = resolveAiForManualSearch(opts, db);
  const answer = await ai.search(
    {
      userId,
      purpose: MANUAL_SEARCH_PURPOSE,
      projectId,
    },
    {
      system: buildManualSearchSystemPrompt(),
      prompt: buildManualSearchPrompt(queries),
    },
  );
  const storedAnswer: ManualSearchAnswer = sanitizeStoredAnswer(answer);
  const storedQuery = formatManualSearchQuery(queries);
  const expiresAt = new Date(
    now.getTime() + MANUAL_SEARCH_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
  const id = crypto.randomUUID();

  await db.insert(manualSearches).values({
    id,
    userId,
    projectId,
    query: storedQuery,
    answer: storedAnswer as unknown as Record<string, unknown>,
    expiresAt,
    createdAt: now,
  });

  const domains = await loadManufacturerDomains(db);
  const annotations = annotateManualSearchAnswer(storedAnswer, domains);
  return {
    id,
    projectId,
    query: storedQuery,
    answer: storedAnswer,
    links: annotations.links,
    expiresAt: expiresAt.toISOString(),
    createdAt: now.toISOString(),
    hasOfficialLink: annotations.hasOfficialLink,
    hasRedirectLink: annotations.hasRedirectLink,
    nothingOfficial: annotations.nothingOfficial,
  };
}

export async function runManualSearchJob(
  payload: ManualSearchJobPayload,
  handle: JobHandle,
  opts: ManualSearchServiceOptions = {},
): Promise<ManualSearchJobResult> {
  const parsedPayload = manualSearchJobPayloadSchema.parse(payload);
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  await handle.setProgress(10, 'searching');

  const product = await getConfirmedProduct(
    handle.userId,
    parsedPayload.projectId,
    { db },
  );
  if (!product) {
    throw new AppError('bad_request', 400, {
      detail: 'no_confirmed_product',
    });
  }
  const queries = buildManualSearchQueries(product);
  if (queries.length === 0) {
    throw new AppError('bad_request', 400, {
      detail: 'no_product_details',
    });
  }

  await enforceRateLimit(
    getManualSearchRateLimitKey(handle.userId),
    MANUAL_SEARCH_RATE_LIMIT,
    MANUAL_SEARCH_RATE_WINDOW_SECONDS,
    { db, now },
  );

  const ai = resolveAiForManualSearch(opts, db);
  const answer = await ai.search(
    {
      userId: handle.userId,
      purpose: MANUAL_SEARCH_PURPOSE,
      projectId: parsedPayload.projectId,
    },
    {
      system: buildManualSearchSystemPrompt(),
      prompt: buildManualSearchPrompt(queries),
    },
  );
  const storedAnswer = sanitizeStoredAnswer(answer);
  const storedQuery = formatManualSearchQuery(queries);
  const expiresAt = new Date(
    now.getTime() + MANUAL_SEARCH_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
  const searchId = crypto.randomUUID();

  await handle.setProgress(85, 'saving');
  await db.insert(manualSearches).values({
    id: searchId,
    userId: handle.userId,
    projectId: parsedPayload.projectId,
    query: storedQuery,
    answer: storedAnswer as unknown as Record<string, unknown>,
    expiresAt,
    createdAt: now,
  });
  await handle.setProgress(100, 'saving');

  logEvent('info', 'manual_search.saved', {
    searchId,
    projectId: parsedPayload.projectId,
    citationCount: storedAnswer.citations.length,
  });

  return {
    searchId,
    projectId: parsedPayload.projectId,
    expiresAt: expiresAt.toISOString(),
  };
}

export const executeManualSearchJob = runManualSearchJob;

export async function runManualSearch(
  payload: ManualSearchJobPayload,
  handle: JobHandle,
  opts?: ManualSearchServiceOptions,
): Promise<ManualSearchJobResult>;
export async function runManualSearch(
  userId: string,
  projectId: string,
  opts?: ManualSearchServiceOptions,
): Promise<ManualSearchView>;
export async function runManualSearch(
  first: string | ManualSearchJobPayload,
  second: string | JobHandle,
  opts: ManualSearchServiceOptions = {},
): Promise<ManualSearchJobResult | ManualSearchView> {
  if (typeof first !== 'string') {
    return runManualSearchJob(first, second as JobHandle, opts);
  }
  return executeManualSearch(first, second as string, opts);
}

async function refreshProjectDocumentFits(
  db: Db,
  projectId: string,
): Promise<void> {
  const product = await getConfirmedProduct(projectId, { db });
  if (!product) {
    return;
  }
  const links = await db
    .select({
      documentId: projectDocuments.documentId,
      fits: projectDocuments.fits,
      doc: documents,
    })
    .from(projectDocuments)
    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
    .where(eq(projectDocuments.projectId, projectId));
  for (const link of links) {
    const assessment = assessManualFit(product, documentModelList(link.doc));
    if (assessment === 'different' && link.fits) {
      await db
        .update(projectDocuments)
        .set({ fits: false })
        .where(
          and(
            eq(projectDocuments.projectId, projectId),
            eq(projectDocuments.documentId, link.documentId),
          ),
        );
    }
  }
}

export async function getUsableDocuments(
  projectId: string,
  opts?: { db?: Db } | Db,
): Promise<DocumentView[]>;
export async function getUsableDocuments(
  db: Db,
  projectId: string,
): Promise<DocumentView[]>;
export async function getUsableDocuments(
  first: string | Db,
  second?: string | { db?: Db } | Db,
): Promise<DocumentView[]> {
  const projectId = typeof first === 'string' ? first : (second as string);
  const opts =
    typeof first === 'string'
      ? isDbLike(second)
        ? { db: second }
        : ((second as { db?: Db } | undefined) ?? {})
      : { db: first };
  const db = opts.db ?? (await getDb());
  await refreshProjectDocumentFits(db, projectId);

  const rows = await db
    .select({
      doc: documents,
      fits: projectDocuments.fits,
    })
    .from(projectDocuments)
    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
    .where(
      and(
        eq(projectDocuments.projectId, projectId),
        eq(projectDocuments.fits, true),
        eq(documents.status, 'ready'),
      ),
    );

  const rank: Record<string, number> = {
    manufacturer: 0,
    standard: 1,
    professional: 2,
    user: 3,
  };
  const usable = rows.map((row) => ({
    ...toDocumentView(row.doc),
    fits: row.fits,
  }));
  usable.sort((a, b) => {
    const rankDiff = (rank[a.sourceType] ?? 9) - (rank[b.sourceType] ?? 9);
    if (rankDiff !== 0) {
      return rankDiff;
    }
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
  return usable;
}

export async function listMatchingOwnDocuments(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<DocumentView[]> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);
  const product = await getConfirmedProduct(userId, projectId, { db });
  if (!product) {
    return [];
  }
  const all = await listUserDocuments(userId, { db });
  return all.filter((document) =>
    documentMatchesConfirmedProduct(product, document),
  );
}

export const listMatchingDocumentsForProduct = listMatchingOwnDocuments;

export async function evaluateProjectDocumentFit(
  projectId: string,
  documentId: string,
  opts: { db?: Db } = {},
): Promise<{ assessment: ManualFitAssessment; fits: boolean }> {
  const db = opts.db ?? (await getDb());
  const [document] = await db
    .select()
    .from(documents)
    .where(eq(documents.id, documentId))
    .limit(1);
  if (!document) {
    throw new AppError('not_found', 404);
  }
  const product = await getConfirmedProduct(projectId, { db });
  const assessment = assessManualFit(product, documentModelList(document));
  const fits = assessment !== 'different';
  await db
    .update(projectDocuments)
    .set({ fits })
    .where(
      and(
        eq(projectDocuments.projectId, projectId),
        eq(projectDocuments.documentId, documentId),
      ),
    );
  return { assessment, fits };
}

export async function addFoundManual(
  userId: string,
  projectId: string,
  url: string,
  meta: DocumentIngestMeta = {},
  opts: DocumentsServiceOptions = {},
): Promise<IngestDocumentResult> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);
  const result = await ingestFromUrl(
    userId,
    url,
    {
      ...meta,
      projectId,
    },
    {
      db,
      storage: opts.storage,
      ai: opts.ai,
      fetchOptions: opts.fetchOptions,
    },
  );
  if (result.document.status === 'ready') {
    await evaluateProjectDocumentFit(projectId, result.document.id, { db });
  }
  return result;
}

export const addManualFromSearch = addFoundManual;
export const addFoundManualToProject = addFoundManual;

export async function getMatchingDocumentsBeforeSearch(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<DocumentView[]> {
  return listMatchingOwnDocuments(userId, projectId, opts);
}

export async function listProjectDocumentsForManualSearch(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<DocumentView[]> {
  return listProjectDocuments(projectId, { userId, db: opts.db });
}

export async function getManualSearchProduct(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<ManualSearchProductSummary | null> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);
  const product = await getConfirmedProduct(userId, projectId, { db });
  return product ? toProductSummary(product) : null;
}

export const MANUAL_SEARCH_MAX_QUERIES_EXPORT = MANUAL_SEARCH_MAX_QUERIES;
export const MANUAL_SEARCH_CLEANUP_JOB = MANUAL_SEARCH_CLEANUP_JOB_TYPE;

export type { ManualSearchLinkView };
export { assessManualFit, buildManualSearchQueries };
export {
  MANUAL_SEARCH_CLEANUP_JOB_TYPE,
  MANUAL_SEARCH_JOB_TYPE,
  MANUAL_SEARCH_PURPOSE,
  MANUAL_SEARCH_RATE_WINDOW_SECONDS,
  MANUAL_SEARCH_REUSE_DAYS,
  MANUAL_SEARCH_TTL_DAYS,
};

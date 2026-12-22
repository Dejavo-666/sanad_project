import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import arDocuments from '../../../messages/ar/documents.json' with { type: 'json' };
import enDocuments from '../../../messages/en/documents.json' with { type: 'json' };
import { getDb, type Db } from '@/db/client';
import {
  documentChunks,
  documentPages,
  documents,
  facts,
  jobs,
  manufacturerDomains,
  projectDocuments,
  projects,
  uploads,
  type DocumentSourceType,
  type DocumentSuggestedMeta,
  type LocaleCode,
} from '@/db/schema';
import { toSearchVector } from '@/db/text';
import { AppError, isAppError, type ErrorCode } from '@/lib/errors';
import { getConfirmedProduct } from '@/modules/identification/service';
import {
  assessManualFit,
  documentModelList,
} from '@/modules/manual-search/types';
import { deleteUpload } from '@/modules/uploads/service';
import { assertWithinTotal, getUsage } from '@/modules/plans/service';
import { getPlanLimits } from '@/modules/plans/limits';
import { aiStatus, getAi, type Ai } from '@/server/ai';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import {
  buildUploadStorageKey,
  getStorage,
  type Storage,
} from '@/server/storage';
import { chunkPages } from './chunk';
import {
  extractHtmlDocument,
  extractPdfPages,
  extractPlainTextDocument,
  type ExtractedPage,
} from './extract';
import {
  safeFetchDocument,
  validateDocumentUrl,
  type AllowedDocumentMime,
  type SafeFetchOptions,
} from './fetcher';
import {
  buildDocumentDescribeSystemPrompt,
  buildDocumentDescribeUserPrompt,
} from './prompts';
import {
  DOCUMENTS_INGEST_JOB_TYPE,
  documentIngestJobPayloadSchema,
  getDocumentFileUrl,
  matchManufacturerDomain,
  MAX_DOCUMENT_BYTES,
  MAX_DOCUMENT_PAGES,
  MAX_DOCUMENT_PUBLISHER_CHARS,
  MAX_DOCUMENT_TITLE_CHARS,
  normalizeModelList,
  type DocumentDetailView,
  type DocumentErrorCode,
  type DocumentIngestMeta,
  type DocumentView,
  type IngestDocumentResult,
  type UpdateDocumentInput,
} from './types';

export { searchPassages } from './search';

const CHUNK_STORE_BATCH_SIZE = 100;
const DESCRIBE_MAX_PAGES = 5;
const DESCRIBE_MAX_SAMPLE_CHARS = 12_000;

export type DocumentsServiceOptions = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  fetchOptions?: SafeFetchOptions;
};

type TestJobDeps = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  fetchOptions?: SafeFetchOptions;
};

const GLOBAL_DOC_JOB_DEPS_KEY = '__sanadDocumentsJobTestDeps__' as const;
const GLOBAL_DOC_JOB_REGISTERED_KEY = '__sanadDocumentsJobRegistered__' as const;

type GlobalWithDocJobState = typeof globalThis & {
  [GLOBAL_DOC_JOB_DEPS_KEY]?: TestJobDeps | null;
  [GLOBAL_DOC_JOB_REGISTERED_KEY]?: boolean;
};

export function setDocumentsJobDepsForTests(deps: TestJobDeps | null): void {
  const store = globalThis as GlobalWithDocJobState;
  store[GLOBAL_DOC_JOB_DEPS_KEY] = deps;
}

const documentDescribeSchema = z.object({
  title: z.string().trim().min(1).max(MAX_DOCUMENT_TITLE_CHARS).nullable(),
  publisher: z
    .string()
    .trim()
    .min(1)
    .max(MAX_DOCUMENT_PUBLISHER_CHARS)
    .nullable(),
  language: z.string().trim().min(2).max(16).nullable(),
  models: z.array(z.string().trim().min(1).max(80)).max(30),
});

const DOCUMENT_ERROR_CATALOGUES = {
  en: enDocuments.errors,
  ar: arDocuments.errors,
} as const;

function sanitizeDocumentTitle(raw: string | null | undefined, fallback: string): string {
  const cleaned = (raw ?? '').replace(/\s+/g, ' ').trim();
  if (cleaned.length > 0) {
    return cleaned.slice(0, MAX_DOCUMENT_TITLE_CHARS);
  }
  return fallback.slice(0, MAX_DOCUMENT_TITLE_CHARS);
}

function deriveTitleFromFileName(originalName: string): string {
  const withoutExt = originalName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return sanitizeDocumentTitle(withoutExt, 'Uploaded manual');
}

function deriveTitleFromUrl(url: URL): string {
  const segments = url.pathname.split('/').filter((s) => s.length > 0);
  const last = segments.at(-1);
  if (last) {
    try {
      const decoded = decodeURIComponent(last)
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim();
      if (decoded.length > 0) {
        return decoded.slice(0, MAX_DOCUMENT_TITLE_CHARS);
      }
    } catch {
      // Ignore malformed percent-encoding and fall back to hostname.
    }
  }
  return sanitizeDocumentTitle(url.hostname, 'Web manual');
}

function extensionForMime(mime: AllowedDocumentMime): string {
  switch (mime) {
    case 'application/pdf':
      return 'pdf';
    case 'text/html':
      return 'html';
    case 'text/plain':
      return 'txt';
  }
}

function extractDocumentErrorCode(error: unknown): DocumentErrorCode {
  if (isAppError(error)) {
    const details = error.details;
    if (
      typeof details === 'object' &&
      details !== null &&
      'detail' in details &&
      typeof (details as { detail?: unknown }).detail === 'string'
    ) {
      const detail = (details as { detail: string }).detail;
      switch (detail) {
        case 'invalid_url':
        case 'ssrf_blocked':
        case 'robots_disallowed':
        case 'source_access_denied':
        case 'too_many_redirects':
        case 'fetch_timeout':
        case 'fetch_failed':
        case 'document_too_large':
        case 'unsupported_type':
        case 'too_many_pages':
        case 'pdf_password_protected':
        case 'pdf_corrupt':
        case 'empty_document':
        case 'document_limit_reached':
          return detail;
      }
    }
    if (error.code === 'too_large') return 'document_too_large';
    if (error.code === 'unsupported_type') return 'unsupported_type';
    if (error.code === 'limit_reached') return 'document_limit_reached';
  }
  return 'internal';
}

export function toDocumentView(
  row: typeof documents.$inferSelect,
): DocumentView {
  const hasFile = Boolean(row.uploadId || row.storageKey);
  return {
    id: row.id,
    title: row.title,
    publisher: row.publisher,
    sourceType: row.sourceType,
    sourceUrl: row.sourceUrl,
    uploadId: row.uploadId,
    mime: row.mime,
    models: Array.isArray(row.models) ? row.models : [],
    language: row.language,
    pages: row.pages,
    status: row.status,
    errorCode: row.errorCode,
    suggestedMeta: row.suggestedMeta ?? null,
    unreadablePages: Array.isArray(row.unreadablePages)
      ? row.unreadablePages
      : [],
    hasFile,
    fileUrl: hasFile ? getDocumentFileUrl(row.id) : null,
    fits: true,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function refreshDocumentFitsForLinkedProjects(
  db: Db,
  documentId: string,
): Promise<void> {
  const links = await db
    .select({ projectId: projectDocuments.projectId })
    .from(projectDocuments)
    .where(eq(projectDocuments.documentId, documentId));
  if (links.length === 0) {
    return;
  }
  const [doc] = await db
    .select()
    .from(documents)
    .where(eq(documents.id, documentId))
    .limit(1);
  if (!doc) {
    return;
  }
  const models = documentModelList(doc);
  for (const link of links) {
    try {
      const product = await getConfirmedProduct(link.projectId, { db });
      if (!product) {
        continue;
      }
      const assessment = assessManualFit(product, models);
      const fits = assessment !== 'different';
      await db
        .update(projectDocuments)
        .set({ fits })
        .where(
          and(
            eq(projectDocuments.projectId, link.projectId),
            eq(projectDocuments.documentId, documentId),
          ),
        );
    } catch {
      // Fit comparison is advisory metadata; never fail ingestion because of it.
    }
  }
}

function resolveInitialSourceType(meta?: DocumentIngestMeta): {
  sourceType: DocumentSourceType;
  adminVerified: boolean;
} {
  if (
    meta?.actorRole === 'admin' &&
    (meta.sourceType === 'standard' || meta.sourceType === 'professional')
  ) {
    return { sourceType: meta.sourceType, adminVerified: true };
  }
  return { sourceType: 'user', adminVerified: false };
}

export async function assertUserUnderDocumentLimit(
  db: Db,
  userId: string,
): Promise<void> {
  const usage = await getUsage(userId, { db });
  const documentsUsage = usage.find((item) => item.metric === 'documents');
  if (!documentsUsage || documentsUsage.unlimited) {
    return;
  }
  if (documentsUsage.used >= documentsUsage.limit) {
    throw new AppError('limit_reached', 429, {
      metric: 'documents',
      limit: documentsUsage.limit,
      used: documentsUsage.used,
      resetsAt: null,
      detail: 'document_limit_reached',
      maxDocuments: documentsUsage.limit,
    });
  }
}

export async function refreshDocumentSourceTypes(
  dbOverride?: Db,
): Promise<number> {
  const db = dbOverride ?? (await getDb());
  const domains = await db
    .select({
      domain: manufacturerDomains.domain,
      manufacturer: manufacturerDomains.manufacturer,
    })
    .from(manufacturerDomains);
  const rows = await db
    .select({
      id: documents.id,
      sourceUrl: documents.sourceUrl,
      sourceType: documents.sourceType,
      publisher: documents.publisher,
      verifiedBy: documents.verifiedBy,
    })
    .from(documents)
    .where(sql`${documents.sourceUrl} is not null`);
  let changed = 0;
  for (const row of rows) {
    if (
      row.verifiedBy !== null &&
      (row.sourceType === 'standard' || row.sourceType === 'professional')
    ) {
      continue;
    }
    if (!row.sourceUrl) continue;
    let host = '';
    try {
      host = new URL(row.sourceUrl).hostname;
    } catch {
      continue;
    }
    const matched = matchManufacturerDomain(host, domains);
    const nextType: DocumentSourceType = matched ? 'manufacturer' : 'user';
    const nextPublisher = matched ? matched.manufacturer : row.publisher;
    if (
      nextType !== row.sourceType ||
      (matched !== null && nextPublisher !== row.publisher)
    ) {
      await db
        .update(documents)
        .set({
          sourceType: nextType,
          publisher: nextPublisher,
          updatedAt: new Date(),
        })
        .where(eq(documents.id, row.id));
      changed += 1;
    }
  }
  return changed;
}

export async function findActiveIngestJobId(
  db: Db,
  userId: string,
  documentId: string,
): Promise<string | null> {
  const dedupeKey = `documents:ingest:${userId}:${documentId}`;
  const [row] = await db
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

  return row?.id ?? null;
}

async function requireOwnedProjectId(
  db: Db,
  userId: string,
  projectId: string,
): Promise<string> {
  const [row] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);

  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row.id;
}

async function linkDocumentRow(
  db: Db,
  projectId: string,
  documentId: string,
): Promise<void> {
  await db
    .insert(projectDocuments)
    .values({
      id: crypto.randomUUID(),
      projectId,
      documentId,
      createdAt: new Date(),
    })
    .onConflictDoNothing();
}

export function ensureDocumentsJobsRegistered(): void {
  const store = globalThis as GlobalWithDocJobState;
  registerJob(
    DOCUMENTS_INGEST_JOB_TYPE,
    documentIngestJobPayloadSchema,
    async (payload, handle) => {
      const testDeps = store[GLOBAL_DOC_JOB_DEPS_KEY] ?? undefined;
      return processDocumentIngest(
        payload.documentId,
        handle.userId,
        handle,
        testDeps,
      );
    },
  );
  store[GLOBAL_DOC_JOB_REGISTERED_KEY] = true;
}

async function enqueueIngestJob(
  userId: string,
  documentId: string,
  projectId: string | null | undefined,
  db: Db,
): Promise<string> {
  ensureDocumentsJobsRegistered();
  return enqueueJob(
    DOCUMENTS_INGEST_JOB_TYPE,
    userId,
    { documentId },
    {
      dedupeKey: `documents:ingest:${userId}:${documentId}`,
      projectId: projectId ?? undefined,
      db,
    },
  );
}

async function cleanupDuplicateUpload(
  userId: string,
  duplicateUploadId: string,
  keepUploadId: string | null,
  db: Db,
  storage: Storage,
): Promise<void> {
  if (duplicateUploadId === keepUploadId) {
    return;
  }
  try {
    await deleteUpload(userId, duplicateUploadId, { db, storage });
  } catch (error) {
    if (
      !isAppError(error) ||
      (error.code !== 'conflict' && error.code !== 'not_found')
    ) {
      throw error;
    }
  }
}

export async function ingestUpload(
  userId: string,
  uploadId: string,
  meta: DocumentIngestMeta = {},
  opts: DocumentsServiceOptions = {},
): Promise<IngestDocumentResult> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const [uploadRow] = await db
    .select()
    .from(uploads)
    .where(and(eq(uploads.id, uploadId), eq(uploads.userId, userId)))
    .limit(1);

  if (!uploadRow) {
    throw new AppError('not_found', 404);
  }

  if (uploadRow.kind !== 'document' || uploadRow.mime !== 'application/pdf') {
    throw new AppError('unsupported_type', 415, { detail: 'unsupported_type' });
  }

  if (uploadRow.size > MAX_DOCUMENT_BYTES) {
    throw new AppError('too_large', 413, {
      detail: 'document_too_large',
      maxBytes: MAX_DOCUMENT_BYTES,
    });
  }

  if (uploadRow.pages !== null && uploadRow.pages > MAX_DOCUMENT_PAGES) {
    throw new AppError('too_large', 413, {
      detail: 'too_many_pages',
      maxPages: MAX_DOCUMENT_PAGES,
      pages: uploadRow.pages,
    });
  }

  const projectId =
    meta.projectId && meta.projectId.trim().length > 0
      ? await requireOwnedProjectId(db, userId, meta.projectId.trim())
      : null;

  // Deduplicate by content hash (same file for the same user returns the existing row).
  const [existingByHash] = await db
    .select()
    .from(documents)
    .where(
      and(
        eq(documents.ownerId, userId),
        eq(documents.contentSha256, uploadRow.sha256),
      ),
    )
    .limit(1);

  if (existingByHash) {
    if (projectId) {
      await linkDocumentRow(db, projectId, existingByHash.id);
      if (existingByHash.status === 'ready') {
        await refreshDocumentFitsForLinkedProjects(db, existingByHash.id);
      }
    }

    if (existingByHash.status === 'failed') {
      const attachUpload = existingByHash.uploadId === null;
      const keepUploadId = attachUpload ? uploadRow.id : existingByHash.uploadId;
      await cleanupDuplicateUpload(
        userId,
        uploadRow.id,
        keepUploadId,
        db,
        storage,
      );

      const [resetRow] = await db
        .update(documents)
        .set({
          status: 'pending',
          errorCode: null,
          ...(attachUpload ? { uploadId: uploadRow.id, storageKey: null } : {}),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(documents.id, existingByHash.id),
            eq(documents.ownerId, userId),
          ),
        )
        .returning();

      const jobId = await enqueueIngestJob(
        userId,
        existingByHash.id,
        projectId,
        db,
      );

      return {
        document: toDocumentView(resetRow ?? existingByHash),
        jobId,
        deduplicated: true,
        restarted: true,
      };
    }

    await cleanupDuplicateUpload(
      userId,
      uploadRow.id,
      existingByHash.uploadId,
      db,
      storage,
    );

    const existingJobId =
      existingByHash.status === 'pending' ||
      existingByHash.status === 'processing'
        ? await findActiveIngestJobId(db, userId, existingByHash.id)
        : null;
    return {
      document: toDocumentView(existingByHash),
      jobId: existingJobId,
      deduplicated: true,
      restarted: false,
    };
  }

  const { sourceType, adminVerified } = resolveInitialSourceType(meta);
  const documentId = crypto.randomUUID();
  const now = new Date();

  const inserted = await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await assertWithinTotal(txDb, userId, 'documents', 1);
    const [row] = await txDb
      .insert(documents)
      .values({
        id: documentId,
        ownerId: userId,
        title: sanitizeDocumentTitle(
          meta.title,
          deriveTitleFromFileName(uploadRow.originalName),
        ),
        publisher: meta.publisher?.trim()
          ? meta.publisher.trim().slice(0, MAX_DOCUMENT_PUBLISHER_CHARS)
          : null,
        sourceType,
        sourceUrl: null,
        uploadId: uploadRow.id,
        storageKey: null,
        mime: uploadRow.mime,
        contentSha256: uploadRow.sha256,
        suggestedMeta: null,
        unreadablePages: [],
        models: normalizeModelList(meta.models),
        language: meta.language?.trim() || null,
        pages: uploadRow.pages ?? 0,
        status: 'pending',
        errorCode: null,
        verifiedBy: adminVerified ? userId : null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    if (!row) {
      throw new AppError('internal', 500);
    }
    if (projectId) {
      await linkDocumentRow(txDb, projectId, row.id);
    }
    return row;
  });

  if (!inserted) {
    throw new AppError('internal', 500);
  }

  const jobId = await enqueueIngestJob(userId, inserted.id, projectId, db);

  return {
    document: toDocumentView(inserted),
    jobId,
    deduplicated: false,
    restarted: false,
  };
}

export async function ingestFromUrl(
  userId: string,
  url: string,
  meta: DocumentIngestMeta = {},
  opts: DocumentsServiceOptions = {},
): Promise<IngestDocumentResult> {
  const parsedUrl = validateDocumentUrl(url);
  const normalizedUrl = parsedUrl.toString();
  const db = opts.db ?? (await getDb());

  const projectId =
    meta.projectId && meta.projectId.trim().length > 0
      ? await requireOwnedProjectId(db, userId, meta.projectId.trim())
      : null;

  // Deduplicate by URL for the same user.
  const [existingByUrl] = await db
    .select()
    .from(documents)
    .where(
      and(
        eq(documents.ownerId, userId),
        eq(documents.sourceUrl, normalizedUrl),
      ),
    )
    .limit(1);

  if (existingByUrl) {
    if (projectId) {
      await linkDocumentRow(db, projectId, existingByUrl.id);
      if (existingByUrl.status === 'ready') {
        await refreshDocumentFitsForLinkedProjects(db, existingByUrl.id);
      }
    }

    if (existingByUrl.status === 'failed') {
      const [resetRow] = await db
        .update(documents)
        .set({
          status: 'pending',
          errorCode: null,
          storageKey: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(documents.id, existingByUrl.id),
            eq(documents.ownerId, userId),
          ),
        )
        .returning();

      const jobId = await enqueueIngestJob(
        userId,
        existingByUrl.id,
        projectId,
        db,
      );

      return {
        document: toDocumentView(resetRow ?? existingByUrl),
        jobId,
        deduplicated: true,
        restarted: true,
      };
    }

    const existingJobId =
      existingByUrl.status === 'pending' ||
      existingByUrl.status === 'processing'
        ? await findActiveIngestJobId(db, userId, existingByUrl.id)
        : null;
    return {
      document: toDocumentView(existingByUrl),
      jobId: existingJobId,
      deduplicated: true,
      restarted: false,
    };
  }

  const { sourceType, adminVerified } = resolveInitialSourceType(meta);
  const documentId = crypto.randomUUID();
  const now = new Date();

  const inserted = await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await assertWithinTotal(txDb, userId, 'documents', 1);
    const [row] = await txDb
      .insert(documents)
      .values({
        id: documentId,
        ownerId: userId,
        title: sanitizeDocumentTitle(meta.title, deriveTitleFromUrl(parsedUrl)),
        publisher: meta.publisher?.trim()
          ? meta.publisher.trim().slice(0, MAX_DOCUMENT_PUBLISHER_CHARS)
          : null,
        sourceType,
        sourceUrl: normalizedUrl,
        uploadId: null,
        storageKey: null,
        mime: null,
        contentSha256: null,
        suggestedMeta: null,
        unreadablePages: [],
        models: normalizeModelList(meta.models),
        language: meta.language?.trim() || null,
        pages: 0,
        status: 'pending',
        errorCode: null,
        verifiedBy: adminVerified ? userId : null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    if (!row) {
      throw new AppError('internal', 500);
    }
    if (projectId) {
      await linkDocumentRow(txDb, projectId, row.id);
    }
    return row;
  });

  if (!inserted) {
    throw new AppError('internal', 500);
  }

  const jobId = await enqueueIngestJob(userId, inserted.id, projectId, db);

  return {
    document: toDocumentView(inserted),
    jobId,
    deduplicated: false,
    restarted: false,
  };
}

async function proposeMetadataFromOpeningPages(
  userId: string,
  pages: readonly ExtractedPage[],
  ai: Ai | null,
): Promise<DocumentSuggestedMeta | null> {
  if (!ai) {
    return null;
  }

  const opening = pages
    .slice(0, DESCRIBE_MAX_PAGES)
    .map((p) => `[Page ${p.page}]\n${p.text}`)
    .join('\n\n')
    .trim();

  if (opening.length < 20) {
    return null;
  }

  const sample = opening.slice(0, DESCRIBE_MAX_SAMPLE_CHARS);

  try {
    const proposed = await ai.generate(
      {
        userId,
        purpose: 'documents.describe',
      },
      {
        schema: documentDescribeSchema,
        system: buildDocumentDescribeSystemPrompt(),
        parts: [
          {
            kind: 'text',
            text: buildDocumentDescribeUserPrompt(sample),
          },
        ],
        tier: 'lite',
        maxOutputTokens: 512,
      },
    );

    const models = normalizeModelList(proposed.models);
    if (
      !proposed.title &&
      !proposed.publisher &&
      !proposed.language &&
      models.length === 0
    ) {
      return null;
    }

    return {
      title: proposed.title,
      publisher: proposed.publisher,
      language: proposed.language,
      models,
    };
  } catch {
    return null;
  }
}

export async function processDocumentIngest(
  documentId: string,
  userId: string,
  handle?: Pick<JobHandle, 'setProgress'>,
  opts: DocumentsServiceOptions = {},
): Promise<{
  documentId: string;
  pages: number;
  chunks: number;
  unreadablePages: number[];
}> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();
  const canUseAi = Boolean(opts.ai) || aiStatus().available;
  const ai = canUseAi ? (opts.ai ?? getAi()) : null;

  const setProgress = async (pct: number, stageKey: string): Promise<void> => {
    if (handle) {
      await handle.setProgress(pct, stageKey);
    }
  };

  const [doc] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.ownerId, userId)))
    .limit(1);

  if (!doc) {
    throw new AppError('not_found', 404);
  }

  await db
    .update(documents)
    .set({ status: 'processing', errorCode: null, updatedAt: new Date() })
    .where(eq(documents.id, doc.id));

  let writtenStorageKey: string | null = null;

  try {
    let rawBuffer: Buffer;
    let resolvedMime: AllowedDocumentMime;
    let resolvedSourceType: DocumentSourceType = doc.sourceType;
    let resolvedPublisher: string | null = doc.publisher;
    let resolvedTitle = doc.title;
    let resolvedSha256 = doc.contentSha256;
    let resolvedStorageKey = doc.storageKey;

    if (doc.uploadId) {
      await setProgress(15, 'reading');

      const [uploadRow] = await db
        .select()
        .from(uploads)
        .where(and(eq(uploads.id, doc.uploadId), eq(uploads.userId, userId)))
        .limit(1);

      if (!uploadRow) {
        throw new AppError('not_found', 404);
      }

      rawBuffer = await storage.get(uploadRow.storageKey);
      resolvedMime = 'application/pdf';
      resolvedSha256 =
        uploadRow.sha256 ||
        crypto.createHash('sha256').update(rawBuffer).digest('hex');
    } else if (doc.sourceUrl) {
      await setProgress(10, 'downloading');

      const fetched = await safeFetchDocument(doc.sourceUrl, opts.fetchOptions);
      rawBuffer = fetched.data;
      resolvedMime = fetched.mime;
      resolvedSha256 = crypto
        .createHash('sha256')
        .update(rawBuffer)
        .digest('hex');

      // Determine source_type from final host against manufacturer_domains.
      // Admin-verified standard/professional stays intact; otherwise only an
      // exact or subdomain match in manufacturer_domains grants 'manufacturer'.
      if (
        !(
          doc.verifiedBy !== null &&
          (doc.sourceType === 'standard' || doc.sourceType === 'professional')
        )
      ) {
        const domainRows = await db
          .select({
            domain: manufacturerDomains.domain,
            manufacturer: manufacturerDomains.manufacturer,
          })
          .from(manufacturerDomains);

        const matched = matchManufacturerDomain(fetched.finalHost, domainRows);
        if (matched) {
          resolvedSourceType = 'manufacturer';
          resolvedPublisher = matched.manufacturer;
        } else {
          resolvedSourceType = 'user';
        }
      }

      const ext = extensionForMime(resolvedMime);
      const key = buildUploadStorageKey(
        userId,
        `doc-${doc.id}`,
        `source.${ext}`,
      );
      await storage.put(key, rawBuffer, resolvedMime);
      writtenStorageKey = key;
      resolvedStorageKey = key;
      try {
        await db.transaction(async (tx) => {
          const txDb = tx as unknown as Db;
          await assertWithinTotal(txDb, userId, 'storage', rawBuffer.byteLength, {
            storage,
          });
          await txDb
            .update(documents)
            .set({
              storageKey: resolvedStorageKey,
              mime: resolvedMime,
              contentSha256: resolvedSha256,
              sourceType: resolvedSourceType,
              publisher: resolvedPublisher,
              updatedAt: new Date(),
            })
            .where(eq(documents.id, doc.id));
        });
      } catch (error) {
        await storage.delete(key).catch((deleteError) => {
          logEvent('warn', 'document.storage_cleanup_failed', {
            documentId: doc.id,
            reason: deleteError instanceof Error ? deleteError.name : 'unknown',
          });
        });
        writtenStorageKey = null;
        throw error;
      }
    } else {
      throw new AppError('bad_request', 400, { detail: 'empty_document' });
    }

    await setProgress(25, 'reading');

    const extracted =
      resolvedMime === 'application/pdf'
        ? await extractPdfPages(rawBuffer, {
            userId,
            ai: ai ?? undefined,
            onProgress: async (fraction) => {
              await setProgress(25 + Math.round(fraction * 30), 'reading');
            },
          })
        : resolvedMime === 'text/html'
          ? extractHtmlDocument(rawBuffer)
          : extractPlainTextDocument(rawBuffer);

    if (
      extracted.titleFromContent &&
      doc.sourceUrl &&
      doc.title === deriveTitleFromUrl(new URL(doc.sourceUrl))
    ) {
      resolvedTitle = sanitizeDocumentTitle(
        extracted.titleFromContent,
        resolvedTitle,
      );
    }

    await setProgress(60, 'indexing');

    const suggestedMeta = await proposeMetadataFromOpeningPages(
      userId,
      extracted.pages,
      ai,
    );

    const chunks = chunkPages(extracted.pages);

    // Clear any prior pages/chunks in case of retry.
    await db.transaction(async (tx) => {
      await tx
        .delete(documentChunks)
        .where(eq(documentChunks.documentId, doc.id));
      await tx
        .delete(documentPages)
        .where(eq(documentPages.documentId, doc.id));

      for (
        let start = 0;
        start < extracted.pages.length;
        start += CHUNK_STORE_BATCH_SIZE
      ) {
        const batch = extracted.pages.slice(
          start,
          start + CHUNK_STORE_BATCH_SIZE,
        );
        await tx.insert(documentPages).values(
          batch.map((entry) => ({
            id: crypto.randomUUID(),
            documentId: doc.id,
            page: entry.page,
            text: entry.text,
            createdAt: new Date(),
          })),
        );
      }
    });

    // Embed and store chunks in batches of 100.
    const totalChunkBatches = Math.max(
      1,
      Math.ceil(chunks.length / CHUNK_STORE_BATCH_SIZE),
    );

    for (let batchIdx = 0; batchIdx < totalChunkBatches; batchIdx += 1) {
      const batch = chunks.slice(
        batchIdx * CHUNK_STORE_BATCH_SIZE,
        (batchIdx + 1) * CHUNK_STORE_BATCH_SIZE,
      );
      if (batch.length === 0) {
        break;
      }

      let embeddings: (number[] | null)[] = batch.map(() => null);
      if (ai) {
        try {
          const textsToEmbed = batch.map((chunk) =>
            chunk.section
              ? `${resolvedTitle}\n${chunk.section}\n\n${chunk.text}`
              : `${resolvedTitle}\n\n${chunk.text}`,
          );
          const titlesToEmbed = batch.map((chunk) =>
            chunk.section
              ? `${resolvedTitle} — ${chunk.section}`
              : resolvedTitle,
          );
          const vectors = await ai.embed(
            { userId, purpose: 'documents.embed' },
            textsToEmbed,
            'document',
            titlesToEmbed,
          );
          embeddings = batch.map((_, idx) => vectors[idx] ?? null);
        } catch {
          // Continue storing normalized full-text search chunks even if embeddings fail.
          embeddings = batch.map(() => null);
        }
      }

      await db.insert(documentChunks).values(
        batch.map((chunk, idx) => ({
          id: crypto.randomUUID(),
          documentId: doc.id,
          pageFrom: chunk.pageFrom,
          pageTo: chunk.pageTo,
          section: chunk.section,
          text: chunk.text,
          search: toSearchVector(chunk.text),
          embedding: embeddings[idx] ?? null,
          createdAt: new Date(),
        })),
      );

      const pct = 65 + Math.round(((batchIdx + 1) / totalChunkBatches) * 33);
      await setProgress(pct, 'indexing');
    }

    await db
      .update(documents)
      .set({
        title: resolvedTitle,
        publisher: resolvedPublisher,
        sourceType: resolvedSourceType,
        storageKey: resolvedStorageKey,
        mime: resolvedMime,
        contentSha256: resolvedSha256,
        pages: extracted.totalPages,
        suggestedMeta,
        unreadablePages: extracted.unreadablePages,
        status: 'ready',
        errorCode: null,
        updatedAt: new Date(),
      })
      .where(eq(documents.id, doc.id));

    await refreshDocumentFitsForLinkedProjects(db, doc.id);

    await setProgress(100, 'indexing');

    logEvent('info', 'document.ingested', {
      documentId: doc.id,
      sourceType: resolvedSourceType,
      pages: extracted.totalPages,
      chunks: chunks.length,
      unreadablePages: extracted.unreadablePages.length,
    });

    return {
      documentId: doc.id,
      pages: extracted.totalPages,
      chunks: chunks.length,
      unreadablePages: extracted.unreadablePages,
    };
  } catch (error) {
    if (writtenStorageKey) {
      await storage.delete(writtenStorageKey).catch(() => {});
    }

    const docErrorCode = extractDocumentErrorCode(error);
    await db
      .update(documents)
      .set({
        status: 'failed',
        errorCode: docErrorCode,
        ...(writtenStorageKey ? { storageKey: null } : {}),
        updatedAt: new Date(),
      })
      .where(eq(documents.id, doc.id));

    logEvent('error', 'document.ingest_failed', {
      documentId: doc.id,
      errorCode: docErrorCode,
    });

    throw error;
  }
}

/**
 * Returns the extracted text for a single 1-based page of a document.
 * When `opts.userId` is omitted, no ownership check is performed; callers
 * without `userId` must check document ownership themselves.
 */
export async function getPageText(
  documentId: string,
  page: number,
  opts: { userId?: string; db?: Db } = {},
): Promise<string | null> {
  if (!Number.isInteger(page) || page < 1) {
    return null;
  }
  const db = opts.db ?? (await getDb());

  if (opts.userId) {
    const [row] = await db
      .select({ text: documentPages.text })
      .from(documentPages)
      .innerJoin(documents, eq(documentPages.documentId, documents.id))
      .where(
        and(
          eq(documentPages.documentId, documentId),
          eq(documentPages.page, page),
          eq(documents.ownerId, opts.userId),
        ),
      )
      .limit(1);
    return row?.text ?? null;
  }

  const [row] = await db
    .select({ text: documentPages.text })
    .from(documentPages)
    .where(
      and(
        eq(documentPages.documentId, documentId),
        eq(documentPages.page, page),
      ),
    )
    .limit(1);

  return row?.text ?? null;
}

export async function linkDocument(
  projectId: string,
  documentId: string,
  opts: { userId?: string; db?: Db } = {},
): Promise<{ linked: true }> {
  const db = opts.db ?? (await getDb());

  const [projectRow] = await db
    .select({ id: projects.id, userId: projects.userId })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  const [docRow] = await db
    .select({ id: documents.id, ownerId: documents.ownerId })
    .from(documents)
    .where(eq(documents.id, documentId))
    .limit(1);

  if (!projectRow || !docRow) {
    throw new AppError('not_found', 404);
  }

  if (opts.userId) {
    if (projectRow.userId !== opts.userId || docRow.ownerId !== opts.userId) {
      throw new AppError('not_found', 404);
    }
  } else if (projectRow.userId !== docRow.ownerId) {
    throw new AppError('not_found', 404);
  }

  await linkDocumentRow(db, projectId, documentId);
  await refreshDocumentFitsForLinkedProjects(db, documentId);
  return { linked: true };
}

export async function unlinkDocument(
  userId: string,
  projectId: string,
  documentId: string,
  opts: DocumentsServiceOptions = {},
): Promise<{ unlinked: true }> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectId(db, userId, projectId);

  await db
    .delete(projectDocuments)
    .where(
      and(
        eq(projectDocuments.projectId, projectId),
        eq(projectDocuments.documentId, documentId),
      ),
    );

  return { unlinked: true };
}

async function refreshProjectDocumentFitsForProject(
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

export async function listProjectDocuments(
  projectId: string,
  opts: { userId?: string; db?: Db } = {},
): Promise<DocumentView[]> {
  const db = opts.db ?? (await getDb());

  if (opts.userId) {
    await requireOwnedProjectId(db, opts.userId, projectId);
  }
  await refreshProjectDocumentFitsForProject(db, projectId);

  const conditions = [eq(projectDocuments.projectId, projectId)];
  if (opts.userId) {
    conditions.push(eq(documents.ownerId, opts.userId));
  }

  const rows = await db
    .select({ doc: documents, fits: projectDocuments.fits })
    .from(projectDocuments)
    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
    .where(and(...conditions))
    .orderBy(desc(projectDocuments.createdAt));

  return rows.map((row) => ({
    ...toDocumentView(row.doc),
    fits: row.fits,
  }));
}

export async function listUserDocuments(
  userId: string,
  opts: DocumentsServiceOptions = {},
): Promise<DocumentView[]> {
  const db = opts.db ?? (await getDb());
  const rows = await db
    .select()
    .from(documents)
    .where(eq(documents.ownerId, userId))
    .orderBy(desc(documents.createdAt));

  return rows.map(toDocumentView);
}

export async function getDocument(
  userId: string,
  documentId: string,
  opts: DocumentsServiceOptions = {},
): Promise<DocumentDetailView> {
  const db = opts.db ?? (await getDb());
  const [row] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.ownerId, userId)))
    .limit(1);

  if (!row) {
    throw new AppError('not_found', 404);
  }

  let extractedText: string | null = null;
  if (row.mime !== 'application/pdf') {
    const pageRows = await db
      .select({ text: documentPages.text })
      .from(documentPages)
      .where(eq(documentPages.documentId, row.id))
      .orderBy(asc(documentPages.page));
    if (pageRows.length > 0) {
      extractedText = pageRows.map((p) => p.text).join('\n\n');
    }
  }

  return {
    ...toDocumentView(row),
    extractedText,
  };
}

export async function updateDocumentMetadata(
  userId: string,
  documentId: string,
  input: UpdateDocumentInput,
  opts: DocumentsServiceOptions = {},
): Promise<DocumentView> {
  const db = opts.db ?? (await getDb());
  const [row] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.ownerId, userId)))
    .limit(1);

  if (!row) {
    throw new AppError('not_found', 404);
  }

  // User metadata edits and accepting suggestions NEVER alter sourceType.
  const updates: Partial<typeof documents.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (input.acceptSuggestion && row.suggestedMeta) {
    if (row.suggestedMeta.title) {
      updates.title = row.suggestedMeta.title.slice(0, MAX_DOCUMENT_TITLE_CHARS);
    }
    if (row.suggestedMeta.publisher && row.sourceType !== 'manufacturer') {
      updates.publisher = row.suggestedMeta.publisher.slice(
        0,
        MAX_DOCUMENT_PUBLISHER_CHARS,
      );
    }
    if (row.suggestedMeta.language) {
      updates.language = row.suggestedMeta.language;
    }
    if (row.suggestedMeta.models.length > 0) {
      updates.models = normalizeModelList([
        ...row.models,
        ...row.suggestedMeta.models,
      ]);
    }
    updates.suggestedMeta = null;
  } else if (input.dismissSuggestion) {
    updates.suggestedMeta = null;
  }

  if (input.title !== undefined) {
    updates.title = sanitizeDocumentTitle(input.title, row.title);
  }
  if (input.publisher !== undefined) {
    const trimmed = input.publisher?.trim() ?? '';
    updates.publisher =
      trimmed.length > 0
        ? trimmed.slice(0, MAX_DOCUMENT_PUBLISHER_CHARS)
        : null;
  }
  if (input.language !== undefined) {
    const trimmed = input.language?.trim() ?? '';
    updates.language = trimmed.length > 0 ? trimmed : null;
  }
  if (input.models !== undefined) {
    updates.models = normalizeModelList(input.models);
  }

  const [updated] = await db
    .update(documents)
    .set(updates)
    .where(and(eq(documents.id, documentId), eq(documents.ownerId, userId)))
    .returning();

  if (!updated) {
    throw new AppError('not_found', 404);
  }

  await refreshDocumentFitsForLinkedProjects(db, updated.id);
  return toDocumentView(updated);
}

export async function getDocumentFileForOwner(
  userId: string,
  documentId: string,
  opts: DocumentsServiceOptions = {},
): Promise<{ data: Buffer; mime: string; fileName: string }> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const [doc] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.ownerId, userId)))
    .limit(1);

  if (!doc) {
    throw new AppError('not_found', 404);
  }

  if (doc.uploadId) {
    const [uploadRow] = await db
      .select()
      .from(uploads)
      .where(and(eq(uploads.id, doc.uploadId), eq(uploads.userId, userId)))
      .limit(1);

    if (!uploadRow) {
      throw new AppError('not_found', 404);
    }

    const data = await storage.get(uploadRow.storageKey);
    return {
      data,
      mime: uploadRow.mime,
      fileName: uploadRow.originalName,
    };
  }

  if (doc.storageKey) {
    const data = await storage.get(doc.storageKey);
    const mime = doc.mime ?? 'application/pdf';
    const ext =
      mime === 'application/pdf'
        ? 'pdf'
        : mime === 'text/html'
          ? 'html'
          : 'txt';
    const safeBase = doc.title.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'manual';
    return {
      data,
      mime,
      fileName: `${safeBase}.${ext}`,
    };
  }

  throw new AppError('not_found', 404);
}

export async function deleteDocument(
  userId: string,
  documentId: string,
  opts: DocumentsServiceOptions = {},
): Promise<{ deleted: true; id: string }> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const [doc] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.ownerId, userId)))
    .limit(1);

  if (!doc) {
    throw new AppError('not_found', 404);
  }

  await db.transaction(async (tx) => {
    // Facts taken from this document become unverified (document_id null, verified false).
    await tx
      .update(facts)
      .set({
        documentId: null,
        verified: false,
        updatedAt: new Date(),
      })
      .where(eq(facts.documentId, documentId));

    // Cascading FKs remove document_pages, document_chunks (with embeddings), and project_documents.
    await tx
      .delete(documents)
      .where(and(eq(documents.id, documentId), eq(documents.ownerId, userId)));
  });

  if (doc.storageKey) {
    await storage.delete(doc.storageKey).catch(() => {});
  }

  if (doc.uploadId) {
    try {
      await deleteUpload(userId, doc.uploadId, { db, storage });
    } catch (error) {
      if (
        !isAppError(error) ||
        (error.code !== 'conflict' && error.code !== 'not_found')
      ) {
        throw error;
      }
    }
  }

  logEvent('info', 'document.deleted', { documentId: doc.id });

  return { deleted: true, id: doc.id };
}

export async function exportUserDocuments(
  userId: string,
  opts: { db?: Db } = {},
): Promise<
  Array<{
    id: string;
    title: string;
    publisher: string | null;
    sourceType: DocumentSourceType;
    sourceUrl: string | null;
    models: string[];
    language: string | null;
    pages: number;
    status: string;
    createdAt: string;
    updatedAt: string;
  }>
> {
  const db = opts.db ?? (await getDb());
  const rows = await db
    .select()
    .from(documents)
    .where(eq(documents.ownerId, userId))
    .orderBy(asc(documents.createdAt));

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    publisher: row.publisher,
    sourceType: row.sourceType,
    sourceUrl: row.sourceUrl,
    models: Array.isArray(row.models) ? row.models : [],
    language: row.language,
    pages: row.pages,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function deleteUserDocumentFiles(
  userId: string,
  opts: DocumentsServiceOptions = {},
): Promise<void> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const rows = await db
    .select({ storageKey: documents.storageKey })
    .from(documents)
    .where(eq(documents.ownerId, userId));

  for (const row of rows) {
    if (row.storageKey) {
      await storage.delete(row.storageKey).catch(() => {});
    }
  }
}

export function getLocalizedDocumentErrorMessage(
  locale: LocaleCode,
  code: ErrorCode,
  details?: unknown,
): string | null {
  void code;
  if (
    typeof details !== 'object' ||
    details === null ||
    !('detail' in details)
  ) {
    return null;
  }

  const record = details as {
    detail?: unknown;
    maxPages?: unknown;
    maxDocuments?: unknown;
  };
  const detail = typeof record.detail === 'string' ? record.detail : null;
  if (!detail) {
    return null;
  }

  const catalogue = DOCUMENT_ERROR_CATALOGUES[locale];
  switch (detail) {
    case 'invalid_url':
      return catalogue.invalid_url;
    case 'ssrf_blocked':
      return catalogue.ssrf_blocked;
    case 'robots_disallowed':
      return catalogue.robots_disallowed;
    case 'source_access_denied':
      return catalogue.source_access_denied;
    case 'too_many_redirects':
      return catalogue.too_many_redirects;
    case 'fetch_timeout':
      return catalogue.fetch_timeout;
    case 'fetch_failed':
      return catalogue.fetch_failed;
    case 'document_too_large':
      return catalogue.document_too_large;
    case 'unsupported_type':
      return catalogue.unsupported_type;
    case 'too_many_pages':
      return catalogue.too_many_pages.replace(
        '{maxPages}',
        String(
          typeof record.maxPages === 'number'
            ? record.maxPages
            : MAX_DOCUMENT_PAGES,
        ),
      );
    case 'pdf_password_protected':
      return catalogue.pdf_password_protected;
    case 'pdf_corrupt':
      return catalogue.pdf_corrupt;
    case 'empty_document':
      return catalogue.empty_document;
    case 'document_limit_reached':
      return catalogue.document_limit_reached.replace(
        '{maxDocuments}',
        String(
          typeof record.maxDocuments === 'number'
            ? record.maxDocuments
            : getPlanLimits('free').documents_total,
        ),
      );
    default:
      return null;
  }
}

import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  documents,
  lessons,
  reports,
  studioPieces,
  studioVersions,
  type StudioPiece,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { enqueueJob } from '@/server/jobs';
import { audit } from '@/server/audit';
import { logEvent } from '@/server/log';
import { registerStudioJobs } from './jobs';
import {
  STUDIO_BATCH_MAX,
  STUDIO_JOB_TYPE,
  normalizeStudioCreateInput,
  studioBriefSchema,
  studioCreateInputSchema,
  type StudioBrief,
  type StudioCreateInput,
  type StudioKind,
  type StudioStatus,
} from './types';

export type StudioServiceOptions = { db?: Db };

export function normalizeStudioServiceOptions(
  value?: StudioServiceOptions | Db | null,
): StudioServiceOptions {
  if (
    value &&
    typeof value === 'object' &&
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return value ?? {};
}

function slugBase(text: string): string {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
}

async function uniqueStudioSlug(
  db: Db,
  title: { en: string; ar: string },
): Promise<string> {
  const base = slugBase(title.en) || 'content';
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const suffix = crypto.randomBytes(3).toString('hex');
    const slug = `studio-${base}-${suffix}`;
    const [existingPiece] = await db
      .select({ id: studioPieces.id })
      .from(studioPieces)
      .where(eq(studioPieces.slug, slug))
      .limit(1);
    const [existingLesson] = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.slug, slug))
      .limit(1);
    if (!existingPiece && !existingLesson) return slug;
  }
  return `studio-${base}-${crypto.randomBytes(6).toString('hex')}`;
}

export async function startStudioPiece(
  pieceId: string,
  actorId: string,
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<{ jobId: string }> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  registerStudioJobs();
  const jobId = await enqueueJob(
    STUDIO_JOB_TYPE,
    actorId,
    { pieceId },
    { dedupeKey: pieceId, db },
  );
  await db
    .update(studioPieces)
    .set({ jobId, updatedAt: new Date() })
    .where(eq(studioPieces.id, pieceId));
  return { jobId };
}

export async function createStudioPieces(
  rawInputs: readonly StudioCreateInput[] | StudioCreateInput,
  actorId: string,
  optionsInput?: (StudioServiceOptions & { start?: boolean }) | Db | null,
): Promise<StudioPiece[]> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const start = (optionsInput as { start?: boolean } | null)?.start !== false;
  const db = options.db ?? (await getDb());
  const inputs = Array.isArray(rawInputs) ? rawInputs : [rawInputs];
  if (inputs.length < 1 || inputs.length > STUDIO_BATCH_MAX) {
    throw new AppError('bad_request', 400, { detail: 'batch_size' });
  }
  const normalized = inputs.map((input) =>
    normalizeStudioCreateInput(studioCreateInputSchema.parse(input)),
  );

  const categorySlugs = Array.from(new Set(normalized.map((item) => item.categorySlug)));
  const categoryRows = await db
    .select({ slug: categories.slug })
    .from(categories)
    .where(inArray(categories.slug, categorySlugs));
  const validCategories = new Set(categoryRows.map((row) => row.slug));
  if (normalized.some((item) => !validCategories.has(item.categorySlug))) {
    throw new AppError('bad_request', 400, { detail: 'unknown_category' });
  }
  const documentIds = Array.from(new Set(normalized.flatMap((item) => item.documentIds)));
  if (documentIds.length > 0) {
    const ownedDocs = await db
      .select({ id: documents.id, status: documents.status })
      .from(documents)
      .where(and(eq(documents.ownerId, actorId), inArray(documents.id, documentIds)));
    const validDocs = new Set(
      ownedDocs.filter((doc) => doc.status === 'ready').map((doc) => doc.id),
    );
    if (documentIds.some((id) => !validDocs.has(id))) {
      throw new AppError('bad_request', 400, { detail: 'source_document_unavailable' });
    }
  }

  const batchId = crypto.randomUUID();
  const now = new Date();
  const created = await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const rows: StudioPiece[] = [];
    for (const item of normalized) {
      const slug = await uniqueStudioSlug(txDb, item.title);
      const brief: StudioBrief = {
        title: item.title,
        objectives: item.objectives,
        languageFirst: item.languageFirst,
        documentIds: item.documentIds,
        moduleSlug: item.moduleSlug,
        replaceLessonSlug: item.replaceLessonSlug,
      };
      const [row] = await txDb
        .insert(studioPieces)
        .values({
          id: crypto.randomUUID(),
          kind: item.kind,
          categorySlug: item.categorySlug,
          level: item.level,
          slug,
          riskLevel: 'low',
          status: 'draft',
          trust: 'general_ai',
          publishedVersion: null,
          latestVersion: 0,
          outdatedAfter: null,
          returnReason: null,
          brief: brief as unknown as Record<string, unknown>,
          batchId,
          jobId: null,
          createdBy: actorId,
          reviewedBy: null,
          reviewedAt: null,
          publishedAt: null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      if (!row) throw new AppError('internal', 500);
      rows.push(row);
    }
    await audit(
      {
        actorId,
        action: 'studio.pieces_created',
        target: `batch:${batchId}`,
        data: {
          batchId,
          pieceIds: rows.map((row) => row.id),
          kinds: rows.map((row) => row.kind),
        },
      },
      txDb,
    );
    return rows;
  });

  const pieces: StudioPiece[] = [];
  for (const piece of created) {
    if (start) {
      try {
        const { jobId } = await startStudioPiece(piece.id, actorId, { db });
        pieces.push({ ...piece, jobId });
      } catch (error) {
        logEvent('warn', 'studio.enqueue_failed', {
          pieceId: piece.id,
          reason: error instanceof Error ? error.name : 'unknown',
        });
        pieces.push(piece);
      }
    } else {
      pieces.push(piece);
    }
  }
  return pieces;
}

export async function createStudioPiece(
  input: StudioCreateInput,
  actorId: string,
  optionsInput?: (StudioServiceOptions & { start?: boolean }) | Db | null,
): Promise<StudioPiece> {
  const pieces = await createStudioPieces([input], actorId, optionsInput);
  const first = pieces[0];
  if (!first) throw new AppError('internal', 500);
  return first;
}

export type StudioPieceListFilters = {
  kind?: StudioKind;
  categorySlug?: string;
  status?: StudioStatus;
  reportedOnly?: boolean;
  page?: number;
  pageSize?: number;
};

export type StudioPieceListRow = {
  piece: StudioPiece;
  reportCount: number;
};

export async function listStudioPieces(
  filters: StudioPieceListFilters = {},
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<{ items: StudioPieceListRow[]; total: number; page: number; pageSize: number }> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const pageSize = Math.max(1, Math.min(50, filters.pageSize ?? 20));
  const page = Math.max(1, filters.page ?? 1);
  const conditions: SQL[] = [];
  if (filters.kind) conditions.push(eq(studioPieces.kind, filters.kind));
  if (filters.categorySlug) conditions.push(eq(studioPieces.categorySlug, filters.categorySlug));
  if (filters.status) conditions.push(eq(studioPieces.status, filters.status));
  if (filters.reportedOnly) {
    conditions.push(
      sql`exists (select 1 from reports r where r.target_type = 'piece' and r.target_id = ${studioPieces.id} and r.status in ('open', 'reviewing'))`,
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const rows = await db
    .select({
      piece: studioPieces,
      reportCount: sql<number>`(select count(*)::int from reports r where r.target_type = 'piece' and r.target_id = ${studioPieces.id} and r.status in ('open', 'reviewing'))`,
      total: sql<number>`count(*) over()::int`,
    })
    .from(studioPieces)
    .where(where)
    .orderBy(desc(studioPieces.updatedAt), desc(studioPieces.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  let total = Number(rows[0]?.total ?? 0);
  if (rows.length === 0 && page > 1) {
    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(studioPieces)
      .where(where);
    total = Number(countRow?.count ?? 0);
  }
  return {
    items: rows.map((row) => ({
      piece: row.piece,
      reportCount: Number(row.reportCount ?? 0),
    })),
    total,
    page,
    pageSize,
  };
}

export type StudioReportView = {
  id: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
};

export type StudioPieceDetail = {
  piece: StudioPiece;
  brief: StudioBrief;
  version: typeof studioVersions.$inferSelect | null;
  reports: StudioReportView[];
  sources: Array<{ id: string; title: string; publisher: string | null }>;
};

export async function getStudioPieceDetail(
  pieceId: string,
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<StudioPieceDetail | null> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, pieceId))
    .limit(1);
  if (!piece) return null;
  const briefParsed = studioBriefSchema.safeParse(piece.brief);
  const brief: StudioBrief = briefParsed.success
    ? briefParsed.data
    : {
        title: { en: piece.slug, ar: piece.slug },
        objectives: { en: [], ar: [] },
        languageFirst: 'en',
        documentIds: [],
      };
  const [version] = piece.latestVersion > 0
    ? await db
        .select()
        .from(studioVersions)
        .where(
          and(
            eq(studioVersions.pieceId, pieceId),
            eq(studioVersions.version, piece.latestVersion),
          ),
        )
        .limit(1)
    : [];
  const reportRows = await db
    .select({
      id: reports.id,
      reason: reports.reason,
      details: reports.details,
      status: reports.status,
      createdAt: reports.createdAt,
    })
    .from(reports)
    .where(and(eq(reports.targetType, 'piece'), eq(reports.targetId, pieceId)))
    .orderBy(desc(reports.createdAt));
  const sources =
    brief.documentIds.length > 0
      ? await db
          .select({ id: documents.id, title: documents.title, publisher: documents.publisher })
          .from(documents)
          .where(inArray(documents.id, brief.documentIds))
      : [];
  return {
    piece,
    brief,
    version: version ?? null,
    reports: reportRows.map((row) => ({
      id: row.id,
      reason: row.reason,
      details: row.details,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    })),
    sources,
  };
}

export const getStudioPiece = getStudioPieceDetail;

export async function getStudioPieceRow(
  pieceId: string,
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<StudioPiece | null> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, pieceId))
    .limit(1);
  return piece ?? null;
}

export * from './versions';
export * from './reviews';

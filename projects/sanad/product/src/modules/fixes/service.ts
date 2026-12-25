import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  fixLibrary,
  fixLibraryUses,
  guides,
  projects,
  reports,
  userProfiles,
  type LocaleCode,
} from '@/db/schema';
import arFixes from '../../../messages/ar/fixes.json' with { type: 'json' };
import enFixes from '../../../messages/en/fixes.json' with { type: 'json' };
import { AppError } from '@/lib/errors';
import {
  collectGuideTextFields,
  setGuideValueAtPath,
} from '@/modules/guides/checks';
import { parseStoredGuideContent } from '@/modules/guides/compose';
import {
  aiStatus,
  createAi,
  type Ai,
} from '@/server/ai';
import { logEvent } from '@/server/log';
import { enforceReportRateLimit } from '@/server/rate-limit';
import {
  fixMeaningSimilarity,
  isRecord,
  semanticFixSimilarity,
  asNumberArray,
} from './find';
import {
  FIX_SEARCH_PURPOSE,
  type FixReportInput,
  type FixSearchOptions,
  type FixServiceOptions,
  type FixView,
} from './types';

export { findReusableFix } from './find';
export { registerFixLibrary } from './register';
export {
  normalizeModelKey,
  normalizeFixModelKey,
  buildModelKey,
  normalizeFixProductType,
  normalizeFixManufacturer,
} from './types';
export {
  captureFix,
  captureFixFromGuide,
  captureGuideFix,
  enqueueFixCapture,
  onFixGuideReady,
  recordFixReuse,
  registerFixCaptureJobs,
  registerFixJobs,
  runFixCapture,
  runFixCaptureJob,
  setFixJobDepsForTests,
  setFixesJobDepsForTests,
  setFixLibraryJobDepsForTests,
} from './capture';

export type {
  FixCounts,
  FixReportInput,
  FixSearchOptions,
  FixServiceOptions,
  FixView,
} from './types';

function isDbLike(value: unknown): value is Db {
  return (
    isRecord(value) &&
    typeof value.select === 'function' &&
    typeof value.insert === 'function'
  );
}

function normalizeOptions(
  value?: FixServiceOptions | Db | null,
): FixServiceOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (value && typeof value === 'object' && 'db' in value && isDbLike(value.db)) {
    return { ...value, db: value.db };
  }
  return value ?? {};
}

type GlobalWithFixDeps = typeof globalThis & {
  __sanadActiveTestDb__?: Db | null;
  __sanadFixJobDeps__?: { db?: Db; ai?: unknown } | null;
  __sanadGuideJobDeps__?: { db?: Db } | null;
  __sanadRecordsJobDeps__?: { db?: Db } | null;
};

async function resolveDefaultDb(): Promise<Db> {
  const store = globalThis as GlobalWithFixDeps;
  const remembered =
    store.__sanadActiveTestDb__ ??
    store.__sanadFixJobDeps__?.db ??
    store.__sanadGuideJobDeps__?.db ??
    store.__sanadRecordsJobDeps__?.db;
  return remembered ?? (await getDb());
}

export function fixRowToView(row: typeof fixLibrary.$inferSelect): FixView {
  return {
    id: row.id,
    categorySlug: row.categorySlug,
    productType: row.productType,
    manufacturer: row.manufacturer,
    modelKey: row.modelKey,
    faultKey: row.faultKey,
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    topics: Array.isArray(row.topics) ? row.topics : [],
    locale: row.locale,
    content: parseStoredGuideContent(row.content),
    riskLevel: row.riskLevel,
    trust: row.trust,
    uses: row.uses,
    solved: row.solved,
    notSolved: row.notSolved,
    status: row.status,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const FIX_NEED_TOKEN_RE =
  /\{\{\s*(?:need\s*:\s*[^{}]+?|check)\s*\}\}/gi;

export function localizeFixForView(
  fix: FixView,
  locale: LocaleCode,
): FixView {
  const label =
    locale === 'ar'
      ? String(arFixes.page.needValue)
      : String(enFixes.page.needValue);
  const displayText = (value: string): string =>
    typeof value === 'string'
      ? value.replace(FIX_NEED_TOKEN_RE, label)
      : value ?? '';
  const content = parseStoredGuideContent(fix.content);
  for (const field of collectGuideTextFields(content)) {
    const next = displayText(field.value);
    if (next !== field.value) {
      setGuideValueAtPath(content, field.path, next);
    }
  }
  return {
    ...fix,
    productType: displayText(fix.productType),
    faultKey: displayText(fix.faultKey),
    symptoms: fix.symptoms.map((symptom) => displayText(symptom)),
    content,
  };
}

export async function getFix(
  id: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<FixView | null> {
  const fixId = typeof id === 'string' ? id.trim() : '';
  if (!fixId) {
    return null;
  }
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const [row] = await db
    .select()
    .from(fixLibrary)
    .where(eq(fixLibrary.id, fixId))
    .limit(1);
  if (!row || row.status !== 'active') {
    return null;
  }
  return fixRowToView(row);
}

export async function getFixCounts(
  id: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<{ uses: number; solved: number; notSolved: number } | null> {
  const fixId = typeof id === 'string' ? id.trim() : '';
  if (!fixId) return null;
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const [row] = await db
    .select({
      uses: fixLibrary.uses,
      solved: fixLibrary.solved,
      notSolved: fixLibrary.notSolved,
      status: fixLibrary.status,
    })
    .from(fixLibrary)
    .where(eq(fixLibrary.id, fixId))
    .limit(1);
  if (!row || row.status !== 'active') {
    return null;
  }
  return { uses: row.uses, solved: row.solved, notSolved: row.notSolved };
}

export async function listFixesForReview(
  optionsInput?: FixServiceOptions | Db | null,
): Promise<FixView[]> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const rows = await db
    .select()
    .from(fixLibrary)
    .where(eq(fixLibrary.status, 'review'))
    .orderBy(desc(fixLibrary.updatedAt), desc(fixLibrary.id));
  return rows.map(fixRowToView);
}

export async function searchFixes(
  q: string,
  limitOrOptions?: number | FixSearchOptions,
  maybeOptions?: FixSearchOptions,
): Promise<FixView[]> {
  const query = typeof q === 'string' ? q.trim() : '';
  if (!query) {
    return [];
  }
  const providedOptions: FixSearchOptions =
    typeof limitOrOptions === 'object' && limitOrOptions !== null
      ? isDbLike(limitOrOptions)
        ? { db: limitOrOptions }
        : limitOrOptions
      : isDbLike(maybeOptions)
        ? { db: maybeOptions }
        : maybeOptions ?? {};
  const rawLimit =
    typeof limitOrOptions === 'number' && Number.isFinite(limitOrOptions)
      ? limitOrOptions
      : typeof limitOrOptions === 'object' && limitOrOptions !== null && 'limit' in limitOrOptions
        ? Number(limitOrOptions.limit)
        : providedOptions.limit ?? 10;
  const safeLimit = Number.isFinite(rawLimit) ? rawLimit : 10;
  const limit = Math.max(1, Math.min(50, Math.floor(safeLimit)));
  const db = providedOptions.db ?? (await resolveDefaultDb());
  const rows = await db
    .select()
    .from(fixLibrary)
    .where(eq(fixLibrary.status, 'active'))
    .orderBy(desc(fixLibrary.updatedAt), desc(fixLibrary.id))
    .limit(500);
  if (rows.length === 0) {
    return [];
  }
  let ai: Ai | null = providedOptions.ai ?? null;
  if (!ai && aiStatus().available) {
    ai = createAi({ db });
  }
  let queryEmbedding: number[] | null = null;
  if (ai) {
    try {
      const vectors = await ai.embed(
        { userId: null, purpose: FIX_SEARCH_PURPOSE },
        [query],
        'query',
      );
      queryEmbedding = asNumberArray(vectors[0] ?? null);
    } catch (error) {
      logEvent('warn', 'fixes.search_embed_failed', {
        reason: error instanceof Error ? error.name : 'unknown',
      });
    }
  }
  const scored = rows.map((row) => {
    const fixText = [
      row.productType,
      row.manufacturer ?? '',
      row.faultKey,
      ...(Array.isArray(row.symptoms) ? row.symptoms : []),
      ...(Array.isArray(row.topics) ? row.topics : []),
    ]
      .filter((part) => typeof part === 'string' && part.trim().length > 0)
      .join('\n');
    const semantic = semanticFixSimilarity(query, fixText);
    const meaning = fixMeaningSimilarity(query, fixText, queryEmbedding, row.embedding);
    const score = Math.max(semantic, meaning);
    return { row, score };
  });
  return scored
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.row.solved - a.row.solved ||
        a.row.id.localeCompare(b.row.id),
    )
    .slice(0, limit)
    .map((item) => fixRowToView(item.row));
}

export async function removeFixesForUser(
  userId: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<{ removed: number; count: number }> {
  if (typeof userId !== 'string' || userId.trim().length === 0) {
    return { removed: 0, count: 0 };
  }
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const deleted = await db
    .delete(fixLibrary)
    .where(eq(fixLibrary.sourceUserId, userId.trim()))
    .returning({ id: fixLibrary.id });
  return { removed: deleted.length, count: deleted.length };
}

export const removeFixesSavedByUser = removeFixesForUser;
export const removeMyFixes = removeFixesForUser;
export const deleteFixesSavedByUser = removeFixesForUser;

export async function reportFix(
  userId: string,
  fixId: string,
  input: FixReportInput,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<{
  id: string;
  reporterId: string;
  targetType: 'fix';
  targetId: string;
  reason: string;
  details: string | null;
  status: 'open';
  createdAt: string;
}> {
  const id = typeof fixId === 'string' ? fixId.trim() : '';
  if (!id) {
    throw new AppError('not_found', 404);
  }
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  await enforceReportRateLimit(userId, { db });
  const [existingReport] = await db
    .select({ id: reports.id })
    .from(reports)
    .where(
      and(
        eq(reports.reporterId, userId),
        eq(reports.targetType, 'fix'),
        eq(reports.targetId, id),
      ),
    )
    .limit(1);
  if (existingReport) {
    throw new AppError('conflict', 409, { detail: 'already_reported' });
  }
  const [fix] = await db
    .select({ id: fixLibrary.id, status: fixLibrary.status })
    .from(fixLibrary)
    .where(eq(fixLibrary.id, id))
    .limit(1);
  if (!fix || fix.status !== 'active') {
    throw new AppError('not_found', 404);
  }
  const reason =
    (typeof input?.reason === 'string' && input.reason.trim().slice(0, 200)) ||
    'other';
  const detailsRaw =
    typeof input?.details === 'string'
      ? input.details
      : typeof input?.note === 'string'
        ? input.note
        : null;
  const details =
    detailsRaw && detailsRaw.trim().length > 0
      ? detailsRaw.trim().slice(0, 2000)
      : null;
  const now = new Date();
  const reportId = crypto.randomUUID();
  const [inserted] = await db
    .insert(reports)
    .values({
      id: reportId,
      reporterId: userId,
      targetType: 'fix',
      targetId: id,
      reason,
      details,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({
      target: [reports.reporterId, reports.targetType, reports.targetId],
    })
    .returning();
  const row = inserted;
  if (!row) {
    throw new AppError('conflict', 409, { detail: 'already_reported' });
  }
  return {
    id: row.id,
    reporterId: row.reporterId,
    targetType: 'fix',
    targetId: row.targetId,
    reason: row.reason ?? 'other',
    details: row.details,
    status: 'open',
    createdAt: row.createdAt.toISOString(),
  };
}

export async function exportUserFixes(
  userId: string,
  dbOverride?: Db,
): Promise<
  Array<
    FixView & {
      sourceGuideId: string | null;
    }
  >
> {
  const db = dbOverride ?? (await resolveDefaultDb());
  const rows = await db
    .select()
    .from(fixLibrary)
    .where(eq(fixLibrary.sourceUserId, userId))
    .orderBy(desc(fixLibrary.createdAt), desc(fixLibrary.id));
  return rows.map((row) => ({
    ...fixRowToView(row),
    sourceGuideId: row.sourceGuideId,
  }));
}

export async function getShareFixesSetting(
  userId: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<boolean> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const [row] = await db
    .select({ shareFixes: userProfiles.shareFixes })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return row?.shareFixes !== false;
}

export async function setShareFixesSetting(
  userId: string,
  enabled: boolean,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<boolean> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = new Date();
  await db
    .insert(userProfiles)
    .values({
      userId,
      shareFixes: enabled,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: userProfiles.userId,
      set: { shareFixes: enabled, updatedAt: now },
    });
  return enabled;
}

export async function shouldShowFirstGuideShareNotice(
  userId: string,
  projectId: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<boolean> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const share = await getShareFixesSetting(userId, { db });
  if (!share) {
    return false;
  }
  const [earliest] = await db
    .select({ projectId: guides.projectId })
    .from(guides)
    .innerJoin(projects, eq(guides.projectId, projects.id))
    .where(and(eq(projects.userId, userId), eq(guides.status, 'ready')))
    .orderBy(asc(guides.createdAt), asc(guides.id))
    .limit(1);
  return earliest?.projectId === projectId;
}

export async function shouldShowFirstGuideShareNoticeForProject(
  projectId: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<boolean> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const [row] = await db
    .select({ userId: projects.userId })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!row) {
    return false;
  }
  return shouldShowFirstGuideShareNotice(row.userId, projectId, { db });
}

export async function getFixUseRow(
  fixId: string,
  guideId: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<{
  id: string;
  fixId: string;
  projectId: string;
  guideId: string | null;
  outcome: string | null;
} | null> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const [row] = await db
    .select()
    .from(fixLibraryUses)
    .where(
      and(
        eq(fixLibraryUses.fixId, fixId),
        eq(fixLibraryUses.guideId, guideId),
      ),
    )
    .limit(1);
  return row
    ? {
        id: row.id,
        fixId: row.fixId,
        projectId: row.projectId,
        guideId: row.guideId,
        outcome: row.outcome,
      }
    : null;
}

export async function getFixRowRaw(
  id: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<typeof fixLibrary.$inferSelect | null> {
  const fixId = typeof id === 'string' ? id.trim() : '';
  if (!fixId) return null;
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const [row] = await db
    .select()
    .from(fixLibrary)
    .where(eq(fixLibrary.id, fixId))
    .limit(1);
  return row ?? null;
}

export async function touchFixUpdatedAt(
  id: string,
  optionsInput?: FixServiceOptions | Db | null,
): Promise<void> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  await db
    .update(fixLibrary)
    .set({ updatedAt: sql`now()` })
    .where(eq(fixLibrary.id, id));
}

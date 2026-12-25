import 'server-only';
import crypto from 'node:crypto';
import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  sql,
} from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  documentPages,
  documents,
  guides,
  jobs,
  projectDocuments,
  projects,
  projectUploads,
  uploads,
  userProfiles,
  visuals,
  type LocaleCode,
  type RiskLevel,
  type VisualKind,
  type VisualStatus,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { listFacts } from '@/modules/claims/facts';
import type { FactView } from '@/modules/claims/types';
import { parseStoredGuideContent } from '@/modules/guides/compose';
import { guideReadyListeners } from '@/modules/guides/reuse';
import type { GuideContent, GuideStep } from '@/modules/guides/types';
import { consume, refundJobCharges } from '@/modules/plans/service';
import { getRiskLevelNow } from '@/modules/safety/service';
import { maxRiskLevel } from '@/modules/safety/types';
import { enqueueIllustrationRow } from './plan-charges';
import { listMeasurements } from '@/modules/identification/service';
import type { MeasurementView } from '@/modules/identification/types';
import {
  deleteUpload,
  saveGeneratedImage,
  toAiParts,
} from '@/modules/uploads/service';
import {
  getUploadThumbUrl,
  getUploadUrl,
  type Upload,
} from '@/modules/uploads/types';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiPart,
  type AiStatus,
} from '@/server/ai';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
import { getStorage, type Storage } from '@/server/storage';
import {
  buildIllustrationCheckSystemPrompt,
  buildIllustrationCheckUserPrompt,
  buildIllustrationPrompt,
  buildVisualsPlanSystemPrompt,
  buildVisualsPlanUserPrompt,
} from './prompts';
import {
  MAX_ILLUSTRATIONS_PER_GUIDE,
  MAX_VISUALS_PER_STEP,
  VISUAL_CHECK_PURPOSE,
  VISUAL_ILLUSTRATE_JOB_TYPE,
  VISUAL_ILLUSTRATE_PURPOSE,
  VISUAL_ILLUSTRATION_RATE_LIMIT,
  VISUAL_ILLUSTRATION_RATE_WINDOW_SECONDS,
  VISUAL_KINDS,
  VISUAL_PLAN_JOB_TYPE,
  VISUAL_PLAN_PURPOSE,
  buildToolPictureNameKey,
  diagramSpecSchema,
  normalizeDiagramSources,
  normalizeIllustrationCheck,
  sanitizePhotoMarks,
  validateDiagramSpec,
  visualCheckResponseSchema,
  visualsIllustrateJobPayloadSchema,
  visualsPlanJobPayloadSchema,
  visualsPlanResponseSchema,
  type AnnotatedPhotoSpec,
  type DiagramNumberSource,
  type IllustrationCheck,
  type IllustrationSpec,
  type ManualPageSpec,
  type VisualSpec,
  type VisualView,
  type VisualsIllustrateJobPayload,
  type VisualsPlanJobPayload,
  type VisualsPlanResponse,
} from './types';
import type { PhotoMark as PhotoMarkType } from './types';

export type VisualsServiceOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  storage?: Storage;
  now?: Date;
};

export type VisualsReadOptions = {
  db?: Db;
  userId?: string;
};

export type VisualsJobDeps = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  storage?: Storage;
  now?: Date;
};

const VISUALS_JOB_DEPS_KEY = '__sanadVisualsJobDeps__' as const;
const VISUAL_LISTENER_KEY = '__sanadVisualGuideReadyListener__' as const;
let guideListenerRegistered = false;

type GlobalWithVisualsDeps = typeof globalThis & {
  [VISUALS_JOB_DEPS_KEY]?: VisualsJobDeps | null;
  [VISUAL_LISTENER_KEY]?: boolean;
};

export function setVisualsJobDepsForTests(
  deps: VisualsJobDeps | null,
): void {
  const store = globalThis as GlobalWithVisualsDeps;
  store[VISUALS_JOB_DEPS_KEY] = deps;
}

function getVisualsJobDeps(): VisualsJobDeps {
  const store = globalThis as GlobalWithVisualsDeps;
  return store[VISUALS_JOB_DEPS_KEY] ?? {};
}

function mergeVisualsJobDeps(options: VisualsServiceOptions): void {
  const previous = getVisualsJobDeps();
  setVisualsJobDepsForTests({
    ...previous,
    ...(options.db ? { db: options.db } : {}),
    ...(options.ai ? { ai: options.ai } : {}),
    ...(options.aiStatusOverride
      ? { aiStatusOverride: options.aiStatusOverride }
      : {}),
    ...(options.storage ? { storage: options.storage } : {}),
  });
}

function isDbLike(value: unknown): value is Db {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { select?: unknown }).select === 'function' &&
    typeof (value as { insert?: unknown }).insert === 'function'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

function normalizeReadOptions(value: unknown): VisualsReadOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (!isRecord(value)) {
    return {};
  }
  const result: VisualsReadOptions = {};
  if (isDbLike(value.db)) {
    result.db = value.db;
  }
  if (typeof value.userId === 'string') {
    result.userId = value.userId;
  }
  return result;
}

function normalizeServiceOptions(value: unknown): VisualsServiceOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (!isRecord(value)) {
    return {};
  }
  return value as VisualsServiceOptions;
}

function resolveAiClient(opts: VisualsServiceOptions, db: Db): Ai {
  if (opts.ai) {
    return opts.ai;
  }
  if (opts.db) {
    return createAi({ db });
  }
  return getAi();
}

function assertAiAvailable(opts: VisualsServiceOptions): void {
  if (opts.ai) {
    return;
  }
  const status = opts.aiStatusOverride ?? aiStatus();
  if (!status.available) {
    if (status.reason === 'budget_reached') {
      throw new AppError('budget_reached', 429);
    }
    throw new AppError('ai_unavailable', 503);
  }
}

async function requireOwnedProject(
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

async function loadLocale(
  db: Db,
  userId: string,
  guideLocale?: LocaleCode | null,
): Promise<LocaleCode> {
  if (guideLocale === 'ar' || guideLocale === 'en') {
    return guideLocale;
  }
  const [profile] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return profile?.locale === 'ar' ? 'ar' : 'en';
}

function specRecord(row: { spec: Record<string, unknown> }): Record<string, unknown> {
  return asRecord(row.spec);
}

function parseHiddenMarks(raw: unknown): number[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const values = new Set<number>();
  for (const item of raw) {
    if (
      typeof item === 'number' &&
      Number.isInteger(item) &&
      item >= 0 &&
      item <= 1000
    ) {
      values.add(item);
    }
  }
  return Array.from(values).sort((a, b) => a - b);
}

function normalizeSpecForKind(
  kind: VisualKind,
  rawSpec: Record<string, unknown>,
): { spec: VisualSpec; hiddenMarks: number[]; errorCode: string | null } {
  if (kind === 'annotated_photo') {
    const marks = sanitizePhotoMarks(rawSpec.marks);
    const hiddenMarks = parseHiddenMarks(rawSpec.hiddenMarks);
    const spec: AnnotatedPhotoSpec = { marks, hiddenMarks };
    return {
      spec: spec as unknown as VisualSpec,
      hiddenMarks,
      errorCode: null,
    };
  }
  if (kind === 'illustration') {
    const errorCode =
      typeof rawSpec.errorCode === 'string' ? rawSpec.errorCode : null;
    return {
      spec: rawSpec as IllustrationSpec,
      hiddenMarks: [],
      errorCode,
    };
  }
  return {
    spec: rawSpec as VisualSpec,
    hiddenMarks: [],
    errorCode:
      typeof rawSpec.errorCode === 'string' ? rawSpec.errorCode : null,
  };
}

function toVisualView(row: typeof visuals.$inferSelect): VisualView {
  const rawSpec = specRecord(row);
  const { spec, hiddenMarks, errorCode } = normalizeSpecForKind(
    row.kind,
    rawSpec,
  );
  return {
    id: row.id,
    projectId: row.projectId,
    guideId: row.guideId,
    stepKey: row.stepKey,
    kind: row.kind,
    uploadId: row.uploadId,
    spec,
    label: row.label,
    nameKey: row.nameKey,
    status: row.status,
    hiddenMarks,
    imageUrl: row.uploadId ? getUploadUrl(row.uploadId) : null,
    thumbUrl: row.uploadId ? getUploadThumbUrl(row.uploadId) : null,
    errorCode,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const KIND_ORDER: Record<VisualKind, number> = {
  annotated_photo: 0,
  manual_page: 1,
  diagram: 2,
  illustration: 3,
};

function shouldExposeVisual(view: VisualView): boolean {
  if (view.status !== 'failed') {
    return true;
  }
  if (view.kind === 'illustration') {
    return (
      view.errorCode === 'budget_reached' ||
      view.errorCode === 'ai_unavailable' ||
      view.errorCode === 'no_key'
    );
  }
  return false;
}

export async function getStepVisuals(
  projectId: string,
  guideId: string,
  stepKey: string,
  optionsInput?: VisualsReadOptions | Db | null,
): Promise<VisualView[]> {
  const options = normalizeReadOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const pid = asString(projectId);
  const gid = asString(guideId);
  const skey = asString(stepKey);
  if (!pid) {
    throw new AppError('not_found', 404);
  }
  const [projectRow] = await db
    .select({ id: projects.id, userId: projects.userId })
    .from(projects)
    .where(eq(projects.id, pid))
    .limit(1);
  if (
    !projectRow ||
    (options.userId !== undefined && projectRow.userId !== options.userId)
  ) {
    throw new AppError('not_found', 404);
  }
  if (!gid || !skey) {
    return [];
  }
  const rows = await db
    .select()
    .from(visuals)
    .where(
      and(
        eq(visuals.projectId, pid),
        eq(visuals.guideId, gid),
        eq(visuals.stepKey, skey),
      ),
    )
    .orderBy(asc(visuals.createdAt), asc(visuals.id));
  return rows
    .map(toVisualView)
    .filter(shouldExposeVisual)
    .sort(
      (a, b) =>
        KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
        a.createdAt.localeCompare(b.createdAt),
    );
}

export const getStepVisualsForStep = getStepVisuals;

export async function getGuideVisuals(
  projectId: string,
  guideId: string,
  optionsInput?: VisualsReadOptions | Db | null,
): Promise<VisualView[]> {
  const options = normalizeReadOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const pid = asString(projectId);
  const gid = asString(guideId);
  if (!pid) {
    throw new AppError('not_found', 404);
  }
  const [projectRow] = await db
    .select({ id: projects.id, userId: projects.userId })
    .from(projects)
    .where(eq(projects.id, pid))
    .limit(1);
  if (
    !projectRow ||
    (options.userId !== undefined && projectRow.userId !== options.userId)
  ) {
    throw new AppError('not_found', 404);
  }
  if (!gid) {
    return [];
  }
  const rows = await db
    .select()
    .from(visuals)
    .where(and(eq(visuals.projectId, pid), eq(visuals.guideId, gid)))
    .orderBy(asc(visuals.createdAt), asc(visuals.id));
  return rows
    .map(toVisualView)
    .filter(shouldExposeVisual)
    .sort(
      (a, b) =>
        KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
        a.createdAt.localeCompare(b.createdAt),
    );
}

export async function listProjectVisuals(
  userId: string,
  projectId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<VisualView[]> {
  const options = isDbLike(optionsInput)
    ? { db: optionsInput }
    : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  await requireOwnedProject(db, userId, projectId);
  const rows = await db
    .select()
    .from(visuals)
    .where(eq(visuals.projectId, projectId))
    .orderBy(asc(visuals.createdAt), asc(visuals.id));
  return rows.map(toVisualView).filter(shouldExposeVisual);
}

export async function getVisual(
  userId: string,
  projectId: string,
  visualId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<VisualView> {
  const options = isDbLike(optionsInput)
    ? { db: optionsInput }
    : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  await requireOwnedProject(db, userId, projectId);
  const [row] = await db
    .select()
    .from(visuals)
    .where(and(eq(visuals.id, visualId), eq(visuals.projectId, projectId)))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return toVisualView(row);
}

export async function hidePhotoMark(
  userId: string,
  projectId: string,
  visualId: string,
  markIndex: number,
  optionsInput?: { db?: Db } | Db,
): Promise<VisualView> {
  const options = isDbLike(optionsInput)
    ? { db: optionsInput }
    : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  await requireOwnedProject(db, userId, projectId);
  if (!Number.isInteger(markIndex) || markIndex < 0) {
    throw new AppError('bad_request', 400, { detail: 'invalid_mark_index' });
  }
  const [row] = await db
    .select()
    .from(visuals)
    .where(and(eq(visuals.id, visualId), eq(visuals.projectId, projectId)))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  if (row.kind !== 'annotated_photo') {
    throw new AppError('bad_request', 400, { detail: 'not_annotated_photo' });
  }
  const rawSpec = specRecord(row);
  const marks = sanitizePhotoMarks(rawSpec.marks);
  if (markIndex >= marks.length) {
    throw new AppError('bad_request', 400, { detail: 'mark_not_found' });
  }
  const mergedHiddenMarks = sql`(
    SELECT COALESCE(
      jsonb_agg(DISTINCT t.elem::integer ORDER BY t.elem::integer),
      '[]'::jsonb
    )
    FROM jsonb_array_elements_text(
      COALESCE(
        CASE
          WHEN jsonb_typeof(${visuals.spec}->'hiddenMarks') = 'array'
            THEN ${visuals.spec}->'hiddenMarks'
          ELSE '[]'::jsonb
        END,
        '[]'::jsonb
      ) || jsonb_build_array(${markIndex}::integer)
    ) AS t(elem)
    WHERE t.elem ~ '^[0-9]+$' AND t.elem::integer <= 1000
  )`;
  const now = new Date();
  const [updated] = await db
    .update(visuals)
    .set({
      spec: sql`jsonb_set(
        COALESCE(${visuals.spec}, '{}'::jsonb),
        '{hiddenMarks}'::text[],
        ${mergedHiddenMarks},
        true
      )`,
      updatedAt: now,
    })
    .where(and(eq(visuals.id, visualId), eq(visuals.projectId, projectId)))
    .returning();
  if (!updated) {
    throw new AppError('not_found', 404);
  }
  return toVisualView(updated);
}

export const dismissPhotoMark = hidePhotoMark;

function extractStepKeyFromItem(item: Record<string, unknown>): string {
  return (
    asString(item.stepKey) ||
    asString(item.step_key) ||
    asString(item.step)
  );
}

function normalizeKind(raw: unknown): VisualKind | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const normalized = raw
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (normalized === 'photo' || normalized === 'annotatedphoto') {
    return 'annotated_photo';
  }
  if (
    normalized === 'manual' ||
    normalized === 'manualpage' ||
    normalized === 'document_page'
  ) {
    return 'manual_page';
  }
  if ((VISUAL_KINDS as readonly string[]).includes(normalized)) {
    return normalized as VisualKind;
  }
  return null;
}

type PlanCandidate = {
  stepKey: string;
  kind: VisualKind;
  item: Record<string, unknown>;
  order: number;
};

function flattenPlanResponse(raw: VisualsPlanResponse | unknown): Array<{
  stepKey: string;
  item: Record<string, unknown>;
  order: number;
}> {
  const output: Array<{
    stepKey: string;
    item: Record<string, unknown>;
    order: number;
  }> = [];
  let order = 0;
  const push = (stepKey: string, rawItem: unknown) => {
    if (!isRecord(rawItem)) {
      return;
    }
    output.push({ stepKey, item: rawItem, order });
    order += 1;
  };
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (isRecord(item)) {
        push(extractStepKeyFromItem(item), item);
      }
    }
    return output;
  }
  if (!isRecord(raw)) {
    return output;
  }
  if (Array.isArray(raw.steps)) {
    for (const rawStep of raw.steps) {
      if (!isRecord(rawStep)) {
        continue;
      }
      const stepKey =
        asString(rawStep.stepKey) || asString(rawStep.step_key);
      const lists = [rawStep.visuals, rawStep.items, rawStep.pictures];
      for (const list of lists) {
        if (!Array.isArray(list)) {
          continue;
        }
        for (const item of list) {
          if (isRecord(item)) {
            const itemKey = extractStepKeyFromItem(item) || stepKey;
            push(itemKey, item);
          }
        }
      }
    }
  }
  if (Array.isArray(raw.items)) {
    for (const item of raw.items) {
      if (isRecord(item)) {
        push(extractStepKeyFromItem(item), item);
      }
    }
  }
  return output;
}

function parsePageNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 1) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const normalized = value
      .trim()
      .normalize('NFKC')
      .replace(/[٠-٩]/g, (digit) =>
        String(digit.charCodeAt(0) - '٠'.charCodeAt(0)),
      )
      .replace(/[۰-۹]/g, (digit) =>
        String(digit.charCodeAt(0) - '۰'.charCodeAt(0)),
      );
    if (/^\d+$/.test(normalized)) {
      const parsed = Number.parseInt(normalized, 10);
      return parsed >= 1 ? parsed : null;
    }
  }
  return null;
}

function extractDiagramCandidate(
  item: Record<string, unknown>,
): unknown {
  if (isRecord(item.diagram)) {
    return item.diagram;
  }
  if (isRecord(item.spec)) {
    return item.spec;
  }
  if (isRecord(item.diagramSpec)) {
    return item.diagramSpec;
  }
  if (typeof item.type === 'string') {
    const copy: Record<string, unknown> = { ...item };
    for (const key of [
      'kind',
      'stepKey',
      'step_key',
      'step',
      'label',
      'brief',
      'alt',
      'prompt',
      'description',
      'uploadId',
      'upload_id',
      'photoId',
      'photo_id',
      'marks',
      'documentId',
      'document_id',
      'page',
      'pageNumber',
      'diagram',
      'spec',
      'reason',
    ]) {
      if (!(key in copy)) {
        continue;
      }
      if (key === 'reason' && item.type === 'compare') {
        continue;
      }
      delete copy[key];
    }
    return copy;
  }
  return null;
}

type LoadedPhoto = {
  uploadId: string;
  originalName: string;
  stepKey: string | null;
  width: number | null;
  height: number | null;
  mime: string;
  storageKey: string;
};

type LoadedDocument = {
  id: string;
  title: string;
  pages: number;
  mime: string;
};

function hasFigureMention(text: string): boolean {
  const normalized = text
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/\s+/g, ' ');
  return /(?:\bfig(?:ure)?s?\b|الشكل|exploded|مفكك|تفكيك|رسم\s+شعبي)/i.test(
    normalized,
  );
}

async function loadPlanContext(
  db: Db,
  userId: string,
  projectId: string,
): Promise<{
  photos: LoadedPhoto[];
  documents: LoadedDocument[];
  figurePages: Array<{
    documentId: string;
    title: string;
    page: number;
    excerpt: string;
  }>;
  pageTextByKey: Map<string, string>;
  facts: FactView[];
  measurements: MeasurementView[];
}> {
  const photoRows = await db
    .select({
      upload: uploads,
      stepKey: projectUploads.stepKey,
    })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(
      and(
        eq(projectUploads.projectId, projectId),
        eq(uploads.kind, 'image'),
      ),
    )
    .orderBy(asc(projectUploads.createdAt), asc(uploads.id));
  const photos: LoadedPhoto[] = photoRows.map((row) => ({
    uploadId: row.upload.id,
    originalName: row.upload.originalName,
    stepKey: row.stepKey,
    width: row.upload.width,
    height: row.upload.height,
    mime: row.upload.mime,
    storageKey: row.upload.storageKey,
  }));

  const docRows = await db
    .select({
      document: documents,
      uploadMime: uploads.mime,
    })
    .from(projectDocuments)
    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
    .leftJoin(uploads, eq(documents.uploadId, uploads.id))
    .where(
      and(
        eq(projectDocuments.projectId, projectId),
        eq(documents.ownerId, userId),
      ),
    )
    .orderBy(asc(documents.title));
  const pdfDocs = docRows
    .map((row) => {
      const mime =
        row.document.mime ??
        row.uploadMime ??
        (typeof row.document.sourceUrl === 'string' &&
        /\.pdf(?:$|[?#])/i.test(row.document.sourceUrl)
          ? 'application/pdf'
          : '');
      return {
        document: row.document,
        mime,
      };
    })
    .filter(
      (entry) =>
        entry.document.status === 'ready' &&
        entry.mime.toLowerCase().includes('pdf'),
    );
  const documentsList: LoadedDocument[] = pdfDocs.map((entry) => ({
    id: entry.document.id,
    title: entry.document.title,
    pages: entry.document.pages,
    mime: entry.mime,
  }));
  const pageTextByKey = new Map<string, string>();
  const figurePages: Array<{
    documentId: string;
    title: string;
    page: number;
    excerpt: string;
  }> = [];
  if (pdfDocs.length > 0) {
    const docIds = pdfDocs.map((entry) => entry.document.id);
    const titleById = new Map(
      pdfDocs.map((entry) => [entry.document.id, entry.document.title]),
    );
    const pageRows = await db
      .select({
        documentId: documentPages.documentId,
        page: documentPages.page,
        text: documentPages.text,
      })
      .from(documentPages)
      .where(inArray(documentPages.documentId, docIds))
      .orderBy(asc(documentPages.documentId), asc(documentPages.page))
      .limit(600);
    for (const pageRow of pageRows) {
      pageTextByKey.set(`${pageRow.documentId}:${pageRow.page}`, pageRow.text);
      if (hasFigureMention(pageRow.text)) {
        figurePages.push({
          documentId: pageRow.documentId,
          title: titleById.get(pageRow.documentId) ?? '',
          page: pageRow.page,
          excerpt: pageRow.text.slice(0, 1200),
        });
      }
    }
  }

  const [facts, measurementList] = await Promise.all([
    listFacts(projectId, { verified: true, db }),
    listMeasurements(projectId, { db }),
  ]);
  return {
    photos,
    documents: documentsList,
    figurePages,
    pageTextByKey,
    facts,
    measurements: measurementList,
  };
}

function diagramSourcesFromLoaded(
  facts: readonly FactView[],
  measurements: readonly MeasurementView[],
): DiagramNumberSource[] {
  return normalizeDiagramSources({
    facts: facts as unknown as readonly unknown[],
    measurements: measurements as unknown as readonly unknown[],
  });
}

async function loadPhotoParts(
  userId: string,
  photos: readonly LoadedPhoto[],
  opts: VisualsServiceOptions,
  db: Db,
): Promise<Array<{ uploadId: string; part: AiPart }>> {
  const selected = photos.slice(0, 4);
  if (selected.length === 0) {
    return [];
  }
  try {
    const parts = await toAiParts(
      userId,
      selected.map((photo) => photo.uploadId),
      { db, storage: opts.storage },
    );
    return selected
      .map((photo, index) => ({
        uploadId: photo.uploadId,
        part: parts[index]!,
      }))
      .filter((entry) => Boolean(entry.part));
  } catch (error) {
    logEvent('warn', 'visuals.photo_parts_failed', {
      reason: error instanceof Error ? error.name : 'unknown',
    });
    return [];
  }
}

export type VisualsPlanJobResult = {
  projectId: string;
  guideId: string;
  stepKeys: string[];
  planned: VisualView[];
  visualIds: string[];
};

/** The guide's own level, or the level of the job as it is now when that is higher. */
async function pictureRiskLevel(
  db: Db,
  guideRow: Pick<typeof guides.$inferSelect, 'projectId' | 'riskLevel'>,
): Promise<RiskLevel> {
  const now = await getRiskLevelNow(guideRow.projectId, db);
  return maxRiskLevel(guideRow.riskLevel, now ?? 'low');
}

export async function runVisualsPlanJob(
  payload: VisualsPlanJobPayload,
  handle: JobHandle,
  options: VisualsServiceOptions = {},
): Promise<VisualsPlanJobResult> {
  const parsed = visualsPlanJobPayloadSchema.parse(payload);
  const db = options.db ?? (await getDb());
  const ai = resolveAiClient(options, db);
  const projectRow = await requireOwnedProject(db, handle.userId, parsed.projectId);
  const [guideRow] = await db
    .select()
    .from(guides)
    .where(
      and(eq(guides.id, parsed.guideId), eq(guides.projectId, projectRow.id)),
    )
    .limit(1);
  if (!guideRow) {
    throw new AppError('not_found', 404);
  }
  const content = parseStoredGuideContent(guideRow.content);
  const guideLocale = await loadLocale(db, handle.userId, guideRow.locale);
  const scenarioSteps = content.steps;
  const allKeys = scenarioSteps.map((step) => step.key);

  let targetKeys: string[];
  if (parsed.stepKey) {
    targetKeys = allKeys.includes(parsed.stepKey) ? [parsed.stepKey] : [];
  } else if (parsed.stepKeys && parsed.stepKeys.length > 0) {
    const wanted = new Set(parsed.stepKeys);
    targetKeys = allKeys.filter((key) => wanted.has(key));
  } else if (parsed.mode === 'initial') {
    targetKeys = allKeys.slice(0, 3);
  } else {
    targetKeys = allKeys;
  }
  if (targetKeys.length === 0) {
    return {
      projectId: projectRow.id,
      guideId: guideRow.id,
      stepKeys: [],
      planned: [],
      visualIds: [],
    };
  }
  const targetSet = new Set(targetKeys);
  const targetSteps = scenarioSteps.filter((step) => targetSet.has(step.key));

  await handle.setProgress(10, 'plan');

  const existingRows = await db
    .select()
    .from(visuals)
    .where(
      and(
        eq(visuals.projectId, projectRow.id),
        eq(visuals.guideId, guideRow.id),
      ),
    );
  const existingCountByStep = new Map<string, number>();
  for (const row of existingRows) {
    if (row.stepKey) {
      existingCountByStep.set(
        row.stepKey,
        (existingCountByStep.get(row.stepKey) ?? 0) + 1,
      );
    }
  }
  const stepsNeedingPlan = targetSteps.filter(
    (step) => (existingCountByStep.get(step.key) ?? 0) === 0,
  );

  const riskLevel = await pictureRiskLevel(db, guideRow);
  const context = await loadPlanContext(db, handle.userId, projectRow.id);
  const existingIllustrations = existingRows.filter(
    (row) => row.kind === 'illustration',
  ).length;

  const created: VisualView[] = [];
  let pendingIllustrationIds: string[] = [];

  if (stepsNeedingPlan.length > 0) {
    const photoParts = await loadPhotoParts(
      handle.userId,
      context.photos,
      options,
      db,
    );
    const offeredPhotos = context.photos.slice(0, 4);
    const userPrompt = buildVisualsPlanUserPrompt({
      locale: guideLocale,
      riskLevel,
      project: {
        title: projectRow.title,
        goal: projectRow.goal,
        kind: projectRow.kind,
        categorySlug: projectRow.categorySlug,
      },
      guide: { id: guideRow.id, version: guideRow.version },
      steps: stepsNeedingPlan,
      photos: offeredPhotos.map((photo) => ({
        uploadId: photo.uploadId,
        originalName: photo.originalName,
        stepKey: photo.stepKey,
        width: photo.width,
        height: photo.height,
      })),
      figurePages: context.figurePages,
      documents: context.documents,
      facts: context.facts,
      measurements: context.measurements,
      existingIllustrations,
    });
    const parts: AiPart[] = [{ kind: 'text', text: userPrompt }];
    for (let index = 0; index < photoParts.length; index += 1) {
      const entry = photoParts[index]!;
      parts.push({
        kind: 'text',
        text: `Photo ${index + 1} uploadId=${entry.uploadId}`,
      });
      parts.push(entry.part);
    }

    await handle.setProgress(35, 'plan');
    const rawResponse = await ai.generate(
      {
        userId: handle.userId,
        purpose: VISUAL_PLAN_PURPOSE,
        projectId: projectRow.id,
      },
      {
        schema: visualsPlanResponseSchema,
        system: buildVisualsPlanSystemPrompt({
          locale: guideLocale,
          riskLevel,
        }),
        parts,
        tier: 'main',
        maxOutputTokens: 4096,
      },
    );
    await handle.setProgress(70, 'plan');

    const flat = flattenPlanResponse(rawResponse);
    const candidatesByStep = new Map<string, PlanCandidate[]>();
    for (const entry of flat) {
      if (!targetSet.has(entry.stepKey)) {
        continue;
      }
      const kind = normalizeKind(entry.item.kind);
      if (!kind) {
        continue;
      }
      const list = candidatesByStep.get(entry.stepKey) ?? [];
      list.push({
        stepKey: entry.stepKey,
        kind,
        item: entry.item,
        order: entry.order,
      });
      candidatesByStep.set(entry.stepKey, list);
    }

    const sources = diagramSourcesFromLoaded(
      context.facts,
      context.measurements,
    );
    const photoById = new Map(
      offeredPhotos.map((photo) => [photo.uploadId, photo]),
    );
    const documentById = new Map(
      context.documents.map((document) => [document.id, document]),
    );
    let illustrationCount = existingIllustrations;
    const now = options.now ?? new Date();

    for (const step of stepsNeedingPlan) {
      const remainingSlots = Math.max(
        0,
        MAX_VISUALS_PER_STEP - (existingCountByStep.get(step.key) ?? 0),
      );
      if (remainingSlots === 0) {
        continue;
      }
      const candidates = (candidatesByStep.get(step.key) ?? [])
        .slice()
        .sort(
          (a, b) =>
            KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
            a.order - b.order,
        );
      const seenKinds = new Set<VisualKind>();
      let insertedForStep = 0;
      for (const candidate of candidates) {
        if (insertedForStep >= remainingSlots) {
          break;
        }
        if (seenKinds.has(candidate.kind)) {
          continue;
        }
        const item = candidate.item;
        let uploadId: string | null = null;
        let spec: Record<string, unknown> | null = null;
        let status: VisualStatus = 'ready';
        let label: string | null =
          asString(item.label) || null;

        if (candidate.kind === 'annotated_photo') {
          const photoUploadId =
            asString(item.uploadId) ||
            asString(item.upload_id) ||
            asString(item.photoId) ||
            asString(item.photo_id);
          const photo = photoById.get(photoUploadId);
          if (!photo) {
            continue;
          }
          const marks = sanitizePhotoMarks(item.marks);
          if (marks.length === 0) {
            continue;
          }
          uploadId = photo.uploadId;
          spec = {
            marks: marks satisfies PhotoMarkType[],
          };
        } else if (candidate.kind === 'manual_page') {
          const documentId =
            asString(item.documentId) || asString(item.document_id);
          const page =
            parsePageNumber(item.page) ?? parsePageNumber(item.pageNumber);
          const document = documentById.get(documentId);
          if (!document || page === null || !document.mime.toLowerCase().includes('pdf')) {
            continue;
          }
          const pageText = context.pageTextByKey.get(`${document.id}:${page}`);
          if (!pageText || !hasFigureMention(pageText)) {
            continue;
          }
          spec = {
            documentId: document.id,
            page,
            title: document.title,
            mime: document.mime,
          } satisfies ManualPageSpec;
          label = label ?? document.title;
        } else if (candidate.kind === 'diagram') {
          const diagramInput = extractDiagramCandidate(item);
          if (!diagramInput) {
            continue;
          }
          const parsedDiagram = diagramSpecSchema.safeParse(diagramInput);
          if (!parsedDiagram.success) {
            logEvent('warn', 'visuals.invalid_diagram', {
              stepKey: step.key,
            });
            continue;
          }
          const validation = validateDiagramSpec(parsedDiagram.data, sources);
          if (!validation.ok) {
            logEvent('warn', 'visuals.unsourced_diagram', {
              stepKey: step.key,
              issues: validation.issues.length,
            });
            continue;
          }
          spec = parsedDiagram.data as unknown as Record<string, unknown>;
          label = label ?? step.title;
        } else if (candidate.kind === 'illustration') {
          if (riskLevel === 'professional_only') {
            continue;
          }
          if (illustrationCount >= MAX_ILLUSTRATIONS_PER_GUIDE) {
            continue;
          }
          const brief =
            asString(item.brief) ||
            asString(item.prompt) ||
            asString(item.description);
          if (!brief) {
            continue;
          }
          const alt =
            asString(item.alt) ||
            step.visualHint.trim() ||
            asString(item.label) ||
            `${step.title} (${brief})`.slice(0, 300);
          spec = {
            brief: brief.slice(0, 2000),
            alt: alt.slice(0, 500),
            locale: guideLocale,
          } satisfies IllustrationSpec;
          status = 'pending';
          label = label ?? step.title;
          illustrationCount += 1;
        }

        if (!spec) {
          continue;
        }
        const id = crypto.randomUUID();
        const createdAt = now;
        const [inserted] = await db
          .insert(visuals)
          .values({
            id,
            projectId: projectRow.id,
            guideId: guideRow.id,
            stepKey: step.key,
            kind: candidate.kind,
            uploadId,
            spec,
            label,
            nameKey: null,
            status,
            createdAt,
            updatedAt: createdAt,
          })
          .returning();
        if (!inserted) {
          continue;
        }
        seenKinds.add(candidate.kind);
        insertedForStep += 1;
        const view = toVisualView(inserted);
        created.push(view);
        if (candidate.kind === 'illustration' && status === 'pending') {
          pendingIllustrationIds.push(id);
        }
      }
    }
  }

  await handle.setProgress(85, 'save');

  if (parsed.autoIllustrate !== false) {
    const pendingRows = await db
      .select({ id: visuals.id })
      .from(visuals)
      .where(
        and(
          eq(visuals.projectId, projectRow.id),
          eq(visuals.guideId, guideRow.id),
          eq(visuals.kind, 'illustration'),
          eq(visuals.status, 'pending'),
        ),
      );
    const allowedStepKeys =
      parsed.mode === 'all' && !parsed.stepKey && !parsed.stepKeys
        ? null
        : new Set(targetKeys);
    const pendingSet = new Set<string>(pendingIllustrationIds);
    for (const row of pendingRows) {
      if (allowedStepKeys) {
        const [stepRow] = await db
          .select({ stepKey: visuals.stepKey })
          .from(visuals)
          .where(eq(visuals.id, row.id))
          .limit(1);
        if (!stepRow?.stepKey || !allowedStepKeys.has(stepRow.stepKey)) {
          continue;
        }
      }
      pendingSet.add(row.id);
    }
    pendingIllustrationIds = Array.from(pendingSet);
    registerVisualJobs();
    const skippedVisualIds = new Set<string>();
    let picturesSkipped = false;
    for (const visualId of pendingIllustrationIds) {
      try {
        await db.transaction(async (tx) => {
          const txDb = tx as unknown as Db;
          const jobId = await enqueueJob(
            VISUAL_ILLUSTRATE_JOB_TYPE,
            handle.userId,
            {
              projectId: projectRow.id,
              guideId: guideRow.id,
              visualId,
            },
            {
              dedupeKey: `visuals.illustrate:${visualId}`,
              projectId: projectRow.id,
              db: txDb,
            },
          );
          await consume(handle.userId, 'illustrations', 1, {
            db: txDb,
            jobId,
            now: options.now,
          });
        });
      } catch (error) {
        if (isAppError(error) && error.code === 'limit_reached') {
          skippedVisualIds.add(visualId);
          picturesSkipped = true;
          await db
            .delete(visuals)
            .where(eq(visuals.id, visualId))
            .catch((deleteError) => {
              logEvent('warn', 'visuals.illustration_skip_cleanup_failed', {
                visualId,
                reason:
                  deleteError instanceof Error
                    ? deleteError.name
                    : 'unknown',
              });
            });
          logEvent('info', 'visuals.illustration_skipped_limit', {
            visualId,
            guideId: guideRow.id,
          });
          continue;
        }
        logEvent('warn', 'visuals.illustration_enqueue_failed', {
          visualId,
          reason: isAppError(error) ? error.code : 'unknown',
        });
      }
    }
    if (picturesSkipped) {
      const currentChecks =
        guideRow.checks && typeof guideRow.checks === 'object'
          ? (guideRow.checks as Record<string, unknown>)
          : {};
      await db
        .update(guides)
        .set({
          checks: { ...currentChecks, picturesSkipped: true },
          updatedAt: options.now ?? new Date(),
        })
        .where(eq(guides.id, guideRow.id));
    }
    if (skippedVisualIds.size > 0) {
      const kept = created.filter((view) => !skippedVisualIds.has(view.id));
      created.length = 0;
      created.push(...kept);
    }
  }

  await handle.setProgress(100, 'save');
  return {
    projectId: projectRow.id,
    guideId: guideRow.id,
    stepKeys: targetKeys,
    planned: created,
    visualIds: created.map((view) => view.id),
  };
}

export const runVisualPlanJob = runVisualsPlanJob;

type GenerateIllustrationInput = {
  db: Db;
  ai: Ai;
  storage?: Storage;
  userId: string;
  visualRow: typeof visuals.$inferSelect;
  locale: LocaleCode;
  projectId: string | null;
  stepTitle?: string;
  toolKey?: string;
  toolName?: string;
  usingInjectedAi: boolean;
  aiStatusOverride?: AiStatus;
  now?: Date;
};

async function markVisualFailed(
  db: Db,
  visualId: string,
  spec: Record<string, unknown>,
  errorCode: string | null,
  now: Date,
): Promise<VisualView> {
  const [updated] = await db
    .update(visuals)
    .set({
      status: 'failed',
      uploadId: null,
      spec: { ...spec, errorCode },
      updatedAt: now,
    })
    .where(eq(visuals.id, visualId))
    .returning();
  if (!updated) {
    throw new AppError('not_found', 404);
  }
  return toVisualView(updated);
}

async function generateIllustrationForRow(
  input: GenerateIllustrationInput,
): Promise<VisualView> {
  const {
    db,
    ai,
    userId,
    visualRow,
  } = input;
  const storage = input.storage ?? getStorage();
  const now = input.now ?? new Date();
  const baseSpec = specRecord(visualRow);
  const brief =
    asString(baseSpec.brief) ||
    asString((baseSpec as Record<string, unknown>).prompt) ||
    input.stepTitle ||
    input.toolName ||
    'Instructional illustration';
  const alt =
    asString(baseSpec.alt) ||
    input.stepTitle ||
    input.toolName ||
    brief.slice(0, 200);
  const locale =
    input.locale ??
    (baseSpec.locale === 'ar' || baseSpec.locale === 'en'
      ? baseSpec.locale
      : 'en');

  if (!input.usingInjectedAi) {
    const status = input.aiStatusOverride ?? aiStatus();
    if (!status.available) {
      const code =
        status.reason === 'budget_reached' ? 'budget_reached' : 'ai_unavailable';
      await markVisualFailed(db, visualRow.id, baseSpec, code, now);
      if (status.reason === 'budget_reached') {
        throw new AppError('budget_reached', 429);
      }
      throw new AppError('ai_unavailable', 503);
    }
  }

  let lastCheck: IllustrationCheck | null = null;
  let uploadCounter = 0;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    uploadCounter += 1;
    let generated: { data: Buffer; mime: string };
    try {
      generated = await ai.image(
        {
          userId,
          purpose: VISUAL_ILLUSTRATE_PURPOSE,
          ...(input.projectId ? { projectId: input.projectId } : {}),
        },
        {
          prompt: buildIllustrationPrompt({
            brief,
            alt,
            stepTitle: input.stepTitle ?? asString(baseSpec.alt),
            toolName: input.toolName,
            toolKey: input.toolKey,
            locale,
          }),
          aspect: '4:3',
        },
      );
    } catch (error) {
      if (
        isAppError(error) &&
        (error.code === 'budget_reached' || error.code === 'ai_unavailable')
      ) {
        await markVisualFailed(db, visualRow.id, baseSpec, error.code, now);
        throw error;
      }
      lastCheck = {
        ok: false,
        matches: false,
        safe: true,
        hasText: false,
        reason: 'Image generation failed.',
      };
      continue;
    }

    let upload: Upload | null = null;
    try {
      upload = await saveGeneratedImage(
        userId,
        generated.data,
        generated.mime,
        `visual-${visualRow.kind}-${uploadCounter}.png`,
        { db, storage },
      );
    } catch (error) {
      if (isAppError(error) && error.code === 'too_large') {
        lastCheck = {
          ok: false,
          matches: false,
          safe: true,
          hasText: false,
          reason: 'Generated image was too large.',
        };
        continue;
      }
      lastCheck = {
        ok: false,
        matches: false,
        safe: true,
        hasText: false,
        reason: 'Generated image could not be saved.',
      };
      continue;
    }

    let check: IllustrationCheck;
    try {
      const rawCheck = await ai.generate(
        {
          userId,
          purpose: VISUAL_CHECK_PURPOSE,
          ...(input.projectId ? { projectId: input.projectId } : {}),
        },
        {
          schema: visualCheckResponseSchema,
          system: buildIllustrationCheckSystemPrompt(),
          parts: [
            {
              kind: 'image',
              mime: upload.mime || generated.mime,
              data: generated.data,
            },
            {
              kind: 'text',
              text: buildIllustrationCheckUserPrompt({
                brief,
                alt,
                stepTitle: input.stepTitle,
                toolName: input.toolName,
              }),
            },
          ],
          tier: 'main',
          maxOutputTokens: 512,
        },
      );
      check = normalizeIllustrationCheck(rawCheck);
    } catch (error) {
      if (
        isAppError(error) &&
        (error.code === 'budget_reached' || error.code === 'ai_unavailable')
      ) {
        await deleteUpload(userId, upload.id, { db, storage }).catch(() => {});
        await markVisualFailed(db, visualRow.id, baseSpec, error.code, now);
        throw error;
      }
      check = {
        ok: false,
        matches: false,
        safe: true,
        hasText: false,
        reason: 'Illustration check failed.',
      };
    }

    if (check.ok) {
      const nowDone = input.now ?? new Date();
      const [updated] = await db
        .update(visuals)
        .set({
          status: 'ready',
          uploadId: upload.id,
          spec: {
            ...baseSpec,
            brief,
            alt,
            locale,
            attempts: attempt,
            check,
            errorCode: null,
          },
          updatedAt: nowDone,
        })
        .where(eq(visuals.id, visualRow.id))
        .returning();
      if (!updated) {
        await deleteUpload(userId, upload.id, { db, storage }).catch(() => {});
        throw new AppError('not_found', 404);
      }
      return toVisualView(updated);
    }

    lastCheck = check;
    await deleteUpload(userId, upload.id, { db, storage }).catch(() => {});
  }

  return markVisualFailed(
    db,
    visualRow.id,
    {
      ...baseSpec,
      brief,
      alt,
      locale,
      attempts: 2,
      check: lastCheck,
    },
    'check_failed',
    input.now ?? new Date(),
  );
}

export type VisualIllustrateJobResult = {
  visualId: string;
  status: VisualStatus;
  uploadId: string | null;
  visual: VisualView;
};

export async function runVisualsIllustrateJob(
  payload: VisualsIllustrateJobPayload,
  handle: JobHandle,
  options: VisualsServiceOptions = {},
): Promise<VisualIllustrateJobResult> {
  const parsed = visualsIllustrateJobPayloadSchema.parse(payload);
  const db = options.db ?? (await getDb());
  const ai = resolveAiClient(options, db);
  const usingInjectedAi = Boolean(options.ai);

  if (parsed.toolKey && parsed.toolName) {
    const view = await requestToolPicture(
      handle.userId,
      {
        toolKey: parsed.toolKey,
        toolName: parsed.toolName,
        ...(parsed.locale ? { locale: parsed.locale } : {}),
      },
      options,
    );
    return {
      visualId: view.id,
      status: view.status,
      uploadId: view.uploadId,
      visual: view,
    };
  }

  if (parsed.visualId) {
    const [row] = await db
      .select()
      .from(visuals)
      .where(eq(visuals.id, parsed.visualId))
      .limit(1);
    if (!row) {
      throw new AppError('not_found', 404);
    }
    let projectRow: typeof projects.$inferSelect | null = null;
    if (row.projectId) {
      projectRow = await requireOwnedProject(db, handle.userId, row.projectId);
    }
    if (row.kind !== 'illustration') {
      throw new AppError('bad_request', 400, {
        detail: 'not_illustration',
      });
    }
    let guideLocale: LocaleCode | null = null;
    let guideRiskLevel: string | null = null;
    let stepTitle: string | undefined;
    if (row.guideId) {
      const [guideRow] = await db
        .select()
        .from(guides)
        .where(eq(guides.id, row.guideId))
        .limit(1);
      if (guideRow) {
        guideLocale = guideRow.locale;
        guideRiskLevel = await pictureRiskLevel(db, guideRow);
        if (row.stepKey) {
          const content = parseStoredGuideContent(guideRow.content);
          stepTitle = content.steps.find((step) => step.key === row.stepKey)?.title;
        }
      }
    }
    if (
      row.projectId &&
      row.kind === 'illustration' &&
      guideRiskLevel === 'professional_only'
    ) {
      throw new AppError('bad_request', 400, {
        detail: 'illustration_not_allowed',
      });
    }
    const locale = await loadLocale(
      db,
      projectRow?.userId ?? handle.userId,
      guideLocale,
    );
    const spec = specRecord(row);
    const view = await generateIllustrationForRow({
      db,
      ai,
      storage: options.storage,
      userId: handle.userId,
      visualRow: row,
      locale,
      projectId: row.projectId,
      stepTitle,
      toolKey: asString(spec.toolKey) || undefined,
      toolName: asString(spec.toolName) || undefined,
      usingInjectedAi,
      aiStatusOverride: options.aiStatusOverride,
      now: options.now,
    });
    if (view.status === 'failed') {
      await refundJobCharges(handle.jobId, { db });
    }
    return {
      visualId: view.id,
      status: view.status,
      uploadId: view.uploadId,
      visual: view,
    };
  }

  if (parsed.projectId && parsed.guideId && parsed.stepKey) {
    const projectRow = await requireOwnedProject(
      db,
      handle.userId,
      parsed.projectId,
    );
    const [guideRow] = await db
      .select()
      .from(guides)
      .where(
        and(eq(guides.id, parsed.guideId), eq(guides.projectId, projectRow.id)),
      )
      .limit(1);
    if (!guideRow) {
      throw new AppError('not_found', 404);
    }
    const content = parseStoredGuideContent(guideRow.content);
    const step = content.steps.find((item) => item.key === parsed.stepKey);
    if (!step) {
      throw new AppError('not_found', 404);
    }
    if ((await pictureRiskLevel(db, guideRow)) === 'professional_only') {
      throw new AppError('bad_request', 400, {
        detail: 'illustration_not_allowed',
      });
    }
    const [existing] = await db
      .select()
      .from(visuals)
      .where(
        and(
          eq(visuals.projectId, projectRow.id),
          eq(visuals.guideId, guideRow.id),
          eq(visuals.stepKey, step.key),
          eq(visuals.kind, 'illustration'),
        ),
      )
      .limit(1);
    const locale = await loadLocale(db, handle.userId, guideRow.locale);
    let row = existing ?? null;
    if (!row) {
      const existingIllustrations = await db
        .select({ id: visuals.id })
        .from(visuals)
        .where(
          and(
            eq(visuals.projectId, projectRow.id),
            eq(visuals.guideId, guideRow.id),
            eq(visuals.kind, 'illustration'),
          ),
        );
      if (existingIllustrations.length >= MAX_ILLUSTRATIONS_PER_GUIDE) {
        throw new AppError('bad_request', 400, {
          detail: 'illustration_limit_reached',
        });
      }
      const id = crypto.randomUUID();
      const now = options.now ?? new Date();
      const [inserted] = await db
        .insert(visuals)
        .values({
          id,
          projectId: projectRow.id,
          guideId: guideRow.id,
          stepKey: step.key,
          kind: 'illustration',
          uploadId: null,
          spec: {
            brief:
              step.visualHint || step.goal || step.title,
            alt: step.visualHint || step.goal || step.title,
            locale,
          },
          label: step.title,
          nameKey: null,
          status: 'pending',
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      row = inserted ?? null;
    }
    if (!row) {
      throw new AppError('internal', 500);
    }
    const view = await generateIllustrationForRow({
      db,
      ai,
      storage: options.storage,
      userId: handle.userId,
      visualRow: row,
      locale,
      projectId: projectRow.id,
      stepTitle: step.title,
      usingInjectedAi,
      aiStatusOverride: options.aiStatusOverride,
      now: options.now,
    });
    if (view.status === 'failed') {
      await refundJobCharges(handle.jobId, { db });
    }
    return {
      visualId: view.id,
      status: view.status,
      uploadId: view.uploadId,
      visual: view,
    };
  }

  throw new AppError('bad_request', 400, { detail: 'invalid_illustrate_payload' });
}

export const runIllustrationJob = runVisualsIllustrateJob;
export const runIllustrateJob = runVisualsIllustrateJob;
export const illustrateVisual = runVisualsIllustrateJob;

export type RequestIllustrationResult = {
  visualId: string;
  jobId: string | null;
  status: VisualStatus;
  visual: VisualView;
};

const STEP_ILLUSTRATION_INFLIGHT_KEY =
  '__sanadStepIllustrationInflight__' as const;

type GlobalWithStepIllustrationInflight = typeof globalThis & {
  [STEP_ILLUSTRATION_INFLIGHT_KEY]?: Map<
    string,
    Promise<RequestIllustrationResult>
  >;
};

function getStepIllustrationInflightMap(): Map<
  string,
  Promise<RequestIllustrationResult>
> {
  const store = globalThis as GlobalWithStepIllustrationInflight;
  if (!store[STEP_ILLUSTRATION_INFLIGHT_KEY]) {
    store[STEP_ILLUSTRATION_INFLIGHT_KEY] = new Map();
  }
  return store[STEP_ILLUSTRATION_INFLIGHT_KEY];
}

async function findLatestStepIllustration(
  db: Db,
  projectId: string,
  guideId: string,
  stepKey: string,
): Promise<typeof visuals.$inferSelect | null> {
  const [existing] = await db
    .select()
    .from(visuals)
    .where(
      and(
        eq(visuals.projectId, projectId),
        eq(visuals.guideId, guideId),
        eq(visuals.stepKey, stepKey),
        eq(visuals.kind, 'illustration'),
      ),
    )
    .orderBy(desc(visuals.createdAt))
    .limit(1);
  return existing ?? null;
}

async function ensureStepIllustration(
  db: Db,
  projectRow: typeof projects.$inferSelect,
  guideRow: typeof guides.$inferSelect,
  step: GuideStep,
  locale: LocaleCode,
  input: { brief?: string; alt?: string },
  now: Date,
): Promise<typeof visuals.$inferSelect> {
  const existing = await findLatestStepIllustration(
    db,
    projectRow.id,
    guideRow.id,
    step.key,
  );
  const brief =
    input.brief?.trim() ||
    step.visualHint.trim() ||
    step.goal.trim() ||
    step.title.trim();
  const alt =
    input.alt?.trim() ||
    step.visualHint.trim() ||
    step.goal.trim() ||
    step.title.trim();
  if (existing) {
    if (existing.status === 'ready' && existing.uploadId) {
      return existing;
    }
    if (existing.status === 'failed') {
      const resetSpec = {
        ...specRecord(existing),
        brief: input.brief?.trim() || asString(specRecord(existing).brief) || brief,
        alt: input.alt?.trim() || asString(specRecord(existing).alt) || alt,
        locale,
        attempts: 0,
        errorCode: null,
      };
      const [updated] = await db
        .update(visuals)
        .set({
          status: 'pending',
          uploadId: null,
          spec: resetSpec,
          updatedAt: now,
        })
        .where(eq(visuals.id, existing.id))
        .returning();
      return updated ?? existing;
    }
    return existing;
  }
  const countRows = await db
    .select({ id: visuals.id })
    .from(visuals)
    .where(
      and(
        eq(visuals.projectId, projectRow.id),
        eq(visuals.guideId, guideRow.id),
        eq(visuals.kind, 'illustration'),
      ),
    );
  if (countRows.length >= MAX_ILLUSTRATIONS_PER_GUIDE) {
    throw new AppError('bad_request', 400, {
      detail: 'illustration_limit_reached',
    });
  }
  const id = crypto.randomUUID();
  const [inserted] = await db
    .insert(visuals)
    .values({
      id,
      projectId: projectRow.id,
      guideId: guideRow.id,
      stepKey: step.key,
      kind: 'illustration',
      uploadId: null,
      spec: {
        brief: brief.slice(0, 2000),
        alt: alt.slice(0, 500),
        locale,
      },
      label: step.title,
      nameKey: null,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) {
    throw new AppError('internal', 500);
  }
  return inserted;
}

export function getVisualIllustrationRateLimitKey(userId: string): string {
  return getUserRateLimitKey('visuals-illustrations', userId);
}

export async function requestIllustration(
  ...args: unknown[]
): Promise<RequestIllustrationResult> {
  let userId: string | undefined;
  let projectId: string | undefined;
  let guideId: string | undefined;
  let stepKey: string | undefined;
  let input: Record<string, unknown> = {};
  let optionsInput: unknown;

  if (typeof args[0] === 'string' && isRecord(args[1])) {
    userId = args[0];
    input = args[1];
    if (typeof input.projectId === 'string') {
      projectId = input.projectId;
    }
    if (typeof input.guideId === 'string') {
      guideId = input.guideId;
    }
    if (typeof input.stepKey === 'string') {
      stepKey = input.stepKey;
    }
    optionsInput = args[2];
  } else if (typeof args[0] === 'string' && typeof args[1] === 'string') {
    if (
      typeof args[2] === 'string' &&
      typeof args[3] === 'string'
    ) {
      userId = args[0];
      projectId = args[1];
      guideId = args[2];
      stepKey = args[3];
      optionsInput = args[4];
    } else if (typeof args[2] === 'string' && !isRecord(args[2])) {
      projectId = args[0];
      guideId = args[1];
      stepKey = args[2];
      optionsInput = args[3];
    } else if (isRecord(args[2])) {
      userId = args[0];
      projectId = args[1];
      input = args[2];
      optionsInput = args[3];
    } else if (isRecord(args[1])) {
      userId = args[0];
      input = args[1];
      optionsInput = args[2];
    }
  } else if (isRecord(args[0])) {
    input = args[0];
    if (typeof args[1] === 'string') {
      userId = args[1];
    }
    optionsInput = args[2];
  }

  if (isRecord(input)) {
    if (typeof input.userId === 'string' && !userId) {
      userId = input.userId;
    }
    if (typeof input.projectId === 'string' && !projectId) {
      projectId = input.projectId;
    }
    if (typeof input.guideId === 'string' && !guideId) {
      guideId = input.guideId;
    }
    if (typeof input.stepKey === 'string' && !stepKey) {
      stepKey = input.stepKey;
    }
  }

  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());

  if (typeof input.toolKey === 'string' && typeof input.toolName === 'string') {
    const view = await requestToolPicture(
      userId ?? '',
      {
        toolKey: input.toolKey,
        toolName: input.toolName,
        locale:
          input.locale === 'ar' || input.locale === 'en'
            ? input.locale
            : undefined,
      },
      options,
    );
    return {
      visualId: view.id,
      jobId: null,
      status: view.status,
      visual: view,
    };
  }

  if (!guideId || !stepKey) {
    throw new AppError('bad_request', 400, {
      detail: 'guide_and_step_required',
    });
  }

  let projectRow: typeof projects.$inferSelect;
  if (userId) {
    if (!projectId) {
      const [projectByGuide] = await db
        .select({ projectId: guides.projectId })
        .from(guides)
        .where(eq(guides.id, guideId))
        .limit(1);
      projectId = projectByGuide?.projectId;
    }
    if (!projectId) {
      throw new AppError('not_found', 404);
    }
    projectRow = await requireOwnedProject(db, userId, projectId);
  } else {
    if (!projectId) {
      throw new AppError('not_found', 404);
    }
    const [row] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);
    if (!row) {
      throw new AppError('not_found', 404);
    }
    projectRow = row;
    userId = row.userId;
  }
  const ownerId = userId;
  if (!ownerId) {
    throw new AppError('not_found', 404);
  }

  const [guideRow] = await db
    .select()
    .from(guides)
    .where(
      and(eq(guides.id, guideId), eq(guides.projectId, projectRow.id)),
    )
    .limit(1);
  if (!guideRow) {
    throw new AppError('not_found', 404);
  }
  if ((await pictureRiskLevel(db, guideRow)) === 'professional_only') {
    throw new AppError('bad_request', 400, {
      detail: 'illustration_not_allowed',
    });
  }
  const content = parseStoredGuideContent(guideRow.content);
  const step = content.steps.find((item) => item.key === stepKey);
  if (!step) {
    throw new AppError('not_found', 404);
  }
  const locale = await loadLocale(db, ownerId, guideRow.locale);
  const now = options.now ?? new Date();
  const inflightKey = `${ownerId}:${projectRow.id}:${guideRow.id}:${step.key}`;
  const inflight = getStepIllustrationInflightMap();
  const existingPromise = inflight.get(inflightKey);
  if (existingPromise) {
    return existingPromise;
  }
  const promise = (async (): Promise<RequestIllustrationResult> => {
    let aiUnavailableCode: 'budget_reached' | 'ai_unavailable' | null = null;
    if (!options.ai) {
      const status = options.aiStatusOverride ?? aiStatus();
      if (!status.available) {
        aiUnavailableCode =
          status.reason === 'budget_reached'
            ? 'budget_reached'
            : 'ai_unavailable';
      }
    }
    if (aiUnavailableCode) {
      const existing = await findLatestStepIllustration(
        db,
        projectRow.id,
        guideRow.id,
        step.key,
      );
      if (existing && existing.status === 'ready' && existing.uploadId) {
        return {
          visualId: existing.id,
          jobId: null,
          status: 'ready',
          visual: toVisualView(existing),
        };
      }
      if (existing) {
        await db
          .update(visuals)
          .set({
            status: 'failed',
            uploadId: null,
            spec: {
              ...specRecord(existing),
              errorCode: aiUnavailableCode,
            },
            updatedAt: now,
          })
          .where(eq(visuals.id, existing.id));
      }
      if (aiUnavailableCode === 'budget_reached') {
        throw new AppError('budget_reached', 429);
      }
      throw new AppError('ai_unavailable', 503);
    }
    const existingBefore = await findLatestStepIllustration(
      db,
      projectRow.id,
      guideRow.id,
      step.key,
    );
    if (existingBefore && existingBefore.status === 'ready' && existingBefore.uploadId) {
      return {
        visualId: existingBefore.id,
        jobId: null,
        status: 'ready',
        visual: toVisualView(existingBefore),
      };
    }
    await enforceRateLimit(
      getVisualIllustrationRateLimitKey(ownerId),
      VISUAL_ILLUSTRATION_RATE_LIMIT,
      VISUAL_ILLUSTRATION_RATE_WINDOW_SECONDS,
      { db, now },
    );
    const row = await ensureStepIllustration(
      db,
      projectRow,
      guideRow,
      step,
      locale,
      {
        brief: asString(input.brief) || undefined,
        alt: asString(input.alt) || undefined,
      },
      now,
    );
    const isNewRow = !existingBefore;
    if (row.status === 'ready' && row.uploadId) {
      return {
        visualId: row.id,
        jobId: null,
        status: 'ready',
        visual: toVisualView(row),
      };
    }

    assertAiAvailable(options);
    if (options.ai) {
      const jobId = crypto.randomUUID();
      try {
        await consume(ownerId, 'illustrations', 1, {
          db,
          jobId,
          now,
        });
        const view = await generateIllustrationForRow({
          db,
          ai: options.ai,
          storage: options.storage,
          userId: ownerId,
          visualRow: row,
          locale,
          projectId: projectRow.id,
          stepTitle: step.title,
          usingInjectedAi: true,
          aiStatusOverride: options.aiStatusOverride,
          now: options.now,
        });
        if (view.status === 'failed') {
          await refundJobCharges(jobId, { db });
        }
        let savedJobId: string | null = jobId;
        try {
          await db.insert(jobs).values({
            id: jobId,
            type: VISUAL_ILLUSTRATE_JOB_TYPE,
            userId: ownerId,
            projectId: projectRow.id,
            payload: {
              projectId: projectRow.id,
              guideId: guideRow.id,
              stepKey: step.key,
              visualId: view.id,
            },
            status: 'done',
            progress: 100,
            stageKey: null,
            result: {
              visualId: view.id,
              status: view.status,
              uploadId: view.uploadId,
              visual: view,
            },
            errorCode: null,
            dedupeKey: null,
            attempts: 1,
            lockedAt: null,
            createdAt: now,
            updatedAt: now,
          });
        } catch (error) {
          logEvent('warn', 'visuals.injected_job_save_failed', {
            visualId: view.id,
            reason: error instanceof Error ? error.name : 'unknown',
          });
          savedJobId = null;
          await refundJobCharges(jobId, { db });
        }
        return {
          visualId: view.id,
          jobId: savedJobId,
          status: view.status,
          visual: view,
        };
      } catch (error) {
        await refundJobCharges(jobId, { db }).catch((refundError) => {
          logEvent('warn', 'visuals.illustration_refund_failed', {
            visualId: row.id,
            reason: refundError instanceof Error ? refundError.name : 'unknown',
          });
        });
        if (isNewRow) {
          await db.delete(visuals).where(eq(visuals.id, row.id)).catch((deleteError) => {
            logEvent('warn', 'visuals.illustration_cleanup_failed', {
              visualId: row.id,
              reason: deleteError instanceof Error ? deleteError.name : 'unknown',
            });
          });
        }
        throw error;
      }
    }
    mergeVisualsJobDeps(options);
    let jobId: string;
    try {
      jobId = await enqueueIllustrationRow(
        db,
        ownerId,
        row,
        registerVisualJobs,
        options.now,
      );
    } catch (error) {
      if (isNewRow) {
        await db.delete(visuals).where(eq(visuals.id, row.id)).catch((deleteError) => {
          logEvent('warn', 'visuals.illustration_cleanup_failed', {
            visualId: row.id,
            reason: deleteError instanceof Error ? deleteError.name : 'unknown',
          });
        });
      }
      throw error;
    }
    return {
      visualId: row.id,
      jobId,
      status: row.status,
      visual: toVisualView(row),
    };
  })();
  inflight.set(inflightKey, promise);
  try {
    return await promise;
  } finally {
    if (inflight.get(inflightKey) === promise) {
      inflight.delete(inflightKey);
    }
  }
}

export async function requestVisualsPlan(
  userId: string,
  projectId: string,
  input: {
    guideId: string;
    stepKey?: string;
    stepKeys?: string[];
    mode?: 'initial' | 'step' | 'all';
    autoIllustrate?: boolean;
  },
  optionsInput?: VisualsServiceOptions | Db,
): Promise<{ jobId: string }> {
  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const projectRow = await requireOwnedProject(db, userId, projectId);
  const [guideRow] = await db
    .select()
    .from(guides)
    .where(
      and(eq(guides.id, input.guideId), eq(guides.projectId, projectRow.id)),
    )
    .limit(1);
  if (!guideRow) {
    throw new AppError('not_found', 404);
  }
  assertAiAvailable(options);
  await enforceRateLimit(
    getVisualIllustrationRateLimitKey(userId),
    VISUAL_ILLUSTRATION_RATE_LIMIT,
    VISUAL_ILLUSTRATION_RATE_WINDOW_SECONDS,
    { db, now: options.now },
  );
  mergeVisualsJobDeps(options);
  registerVisualJobs();
  const payload: VisualsPlanJobPayload = {
    projectId: projectRow.id,
    guideId: guideRow.id,
    ...(input.stepKey ? { stepKey: input.stepKey } : {}),
    ...(input.stepKeys && input.stepKeys.length > 0
      ? { stepKeys: input.stepKeys }
      : {}),
    ...(input.mode ? { mode: input.mode } : {}),
    ...(input.autoIllustrate === false ? { autoIllustrate: false } : {}),
  };
  const dedupeScope = input.stepKey
    ? `step:${input.stepKey}`
    : input.stepKeys && input.stepKeys.length > 0
      ? `steps:${[...input.stepKeys].sort().join(',')}`
      : input.mode === 'initial'
        ? 'initial'
        : 'all';
  const jobId = await enqueueJob(
    VISUAL_PLAN_JOB_TYPE,
    userId,
    payload,
    {
      dedupeKey: `visuals.plan:${guideRow.id}:${dedupeScope}`,
      projectId: projectRow.id,
      db,
    },
  );
  return { jobId };
}

export const requestVisuals = requestVisualsPlan;

export async function requestAllStepVisuals(
  userId: string,
  projectId: string,
  guideId: string,
  optionsInput?: VisualsServiceOptions | Db,
): Promise<{ jobId: string }> {
  return requestVisualsPlan(
    userId,
    projectId,
    { guideId, mode: 'all' },
    optionsInput,
  );
}

export const requestAllVisuals = requestAllStepVisuals;

export async function enqueueToolPictureJob(
  userId: string,
  projectId: string,
  input: { toolKey: string; toolName: string; locale?: LocaleCode },
  optionsInput?: VisualsServiceOptions | Db,
): Promise<{ jobId: string }> {
  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  await requireOwnedProject(db, userId, projectId);
  assertAiAvailable(options);
  await enforceRateLimit(
    getVisualIllustrationRateLimitKey(userId),
    VISUAL_ILLUSTRATION_RATE_LIMIT,
    VISUAL_ILLUSTRATION_RATE_WINDOW_SECONDS,
    { db, now: options.now },
  );
  const toolKey = input.toolKey.trim();
  const toolName = input.toolName.trim();
  if (!toolKey || !toolName) {
    throw new AppError('bad_request', 400, { detail: 'tool_required' });
  }
  mergeVisualsJobDeps(options);
  registerVisualJobs();
  const nameKey = buildToolPictureNameKey(toolKey, toolName);
  const dedupeKey = `visuals.tool:${userId}:${nameKey}`;
  const [existing] = await db
    .select({ id: jobs.id })
    .from(jobs)
    .where(
      and(
        eq(jobs.userId, userId),
        eq(jobs.type, VISUAL_ILLUSTRATE_JOB_TYPE),
        eq(jobs.dedupeKey, dedupeKey),
        inArray(jobs.status, ['queued', 'running']),
      ),
    )
    .limit(1);
  if (existing) {
    return { jobId: existing.id };
  }
  try {
    const jobId = await enqueueJob(
      VISUAL_ILLUSTRATE_JOB_TYPE,
      userId,
      {
        projectId,
        toolKey,
        toolName,
        ...(input.locale ? { locale: input.locale } : {}),
      },
      { dedupeKey, projectId, db },
    );
    return { jobId };
  } catch (error) {
    if (isAppError(error) && error.code === 'conflict') {
      const [winner] = await db
        .select({ id: jobs.id })
        .from(jobs)
        .where(
          and(
            eq(jobs.userId, userId),
            eq(jobs.type, VISUAL_ILLUSTRATE_JOB_TYPE),
            eq(jobs.dedupeKey, dedupeKey),
            inArray(jobs.status, ['queued', 'running']),
          ),
        )
        .limit(1);
      if (winner) {
        return { jobId: winner.id };
      }
    }
    throw error;
  }
}

const TOOL_PICTURE_INFLIGHT_KEY = '__sanadToolPictureInflight__' as const;

type GlobalWithToolInflight = typeof globalThis & {
  [TOOL_PICTURE_INFLIGHT_KEY]?: Map<string, Promise<VisualView>>;
};

function getToolInflightMap(): Map<string, Promise<VisualView>> {
  const store = globalThis as GlobalWithToolInflight;
  if (!store[TOOL_PICTURE_INFLIGHT_KEY]) {
    store[TOOL_PICTURE_INFLIGHT_KEY] = new Map();
  }
  return store[TOOL_PICTURE_INFLIGHT_KEY];
}

export type RequestToolPictureInput = {
  toolKey?: string;
  toolName?: string;
  key?: string;
  name?: string;
  locale?: LocaleCode;
  brief?: string;
  alt?: string;
};

export async function getToolPicture(
  toolKey: string,
  toolName: string,
  optionsInput?: { db?: Db } | Db,
): Promise<VisualView | null> {
  const options = isDbLike(optionsInput)
    ? { db: optionsInput }
    : (optionsInput ?? {});
  if (!toolKey.trim() || !toolName.trim()) {
    return null;
  }
  const db = options.db ?? (await getDb());
  const nameKey = buildToolPictureNameKey(toolKey, toolName);
  const [row] = await db
    .select()
    .from(visuals)
    .where(and(eq(visuals.nameKey, nameKey), isNull(visuals.projectId)))
    .limit(1);
  if (!row) {
    return null;
  }
  if (row.status === 'ready' && row.uploadId) {
    return toVisualView(row);
  }
  return null;
}

export async function requestToolPicture(
  userId: string,
  input: RequestToolPictureInput,
  optionsInput?: VisualsServiceOptions | Db,
): Promise<VisualView> {
  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const toolKey = (input.toolKey ?? input.key ?? '').trim();
  const toolName = (input.toolName ?? input.name ?? '').trim();
  if (!toolKey || !toolName) {
    throw new AppError('bad_request', 400, { detail: 'tool_required' });
  }
  const nameKey = buildToolPictureNameKey(toolKey, toolName);
  const inflight = getToolInflightMap();
  const existingPromise = inflight.get(nameKey);
  if (existingPromise) {
    return existingPromise;
  }
  const promise = (async (): Promise<VisualView> => {
    const existing = await getToolPicture(toolKey, toolName, { db });
    if (existing) {
      return existing;
    }
    const [existingRow] = await db
      .select()
      .from(visuals)
      .where(and(eq(visuals.nameKey, nameKey), isNull(visuals.projectId)))
      .limit(1);
    assertAiAvailable(options);
    const ai = resolveAiClient(options, db);
    const locale =
      input.locale ?? (await loadLocale(db, userId));
    const now = options.now ?? new Date();
    let row = existingRow ?? null;
    if (!row) {
      const id = crypto.randomUUID();
      const [inserted] = await db
        .insert(visuals)
        .values({
          id,
          projectId: null,
          guideId: null,
          stepKey: null,
          kind: 'illustration',
          uploadId: null,
          spec: {
            brief:
              input.brief?.trim() ||
              `Plain instructional line-and-colour drawing of a ${toolName} by itself, ready to use.`,
            alt: input.alt?.trim() || toolName,
            toolKey,
            toolName,
            locale,
          },
          label: toolName,
          nameKey,
          status: 'pending',
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning();
      if (inserted) {
        row = inserted;
      } else {
        const [winner] = await db
          .select()
          .from(visuals)
          .where(and(eq(visuals.nameKey, nameKey), isNull(visuals.projectId)))
          .limit(1);
        row = winner ?? null;
        if (!row) {
          throw new AppError('conflict', 409);
        }
        if (row.status === 'ready' && row.uploadId) {
          return toVisualView(row);
        }
        if (row.status === 'failed') {
          const resetSpec = {
            ...specRecord(row),
            errorCode: null,
            attempts: 0,
          };
          const [updated] = await db
            .update(visuals)
            .set({
              status: 'pending',
              uploadId: null,
              spec: resetSpec,
              updatedAt: now,
            })
            .where(eq(visuals.id, row.id))
            .returning();
          row = updated ?? row;
        }
      }
    } else if (row.status === 'failed') {
      const resetSpec = {
        ...specRecord(row),
        errorCode: null,
        attempts: 0,
      };
      const [updated] = await db
        .update(visuals)
        .set({
          status: 'pending',
          uploadId: null,
          spec: resetSpec,
          updatedAt: now,
        })
        .where(eq(visuals.id, row.id))
        .returning();
      row = updated ?? row;
    }
    if (!row) {
      throw new AppError('internal', 500);
    }
    return generateIllustrationForRow({
      db,
      ai,
      storage: options.storage,
      userId,
      visualRow: row,
      locale,
      projectId: null,
      toolKey,
      toolName,
      usingInjectedAi: Boolean(options.ai),
      aiStatusOverride: options.aiStatusOverride,
      now: options.now,
    });
  })();
  inflight.set(nameKey, promise);
  try {
    return await promise;
  } finally {
    if (inflight.get(nameKey) === promise) {
      inflight.delete(nameKey);
    }
  }
}

export const getOrCreateToolPicture = requestToolPicture;
export const ensureToolPicture = requestToolPicture;

export async function saveDiagramForProject(
  userId: string,
  projectId: string,
  guideId: string,
  stepKey: string,
  input: unknown,
  optionsInput?: VisualsServiceOptions | Db,
): Promise<VisualView> {
  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const projectRow = await requireOwnedProject(db, userId, projectId);
  const [guideRow] = await db
    .select()
    .from(guides)
    .where(
      and(eq(guides.id, guideId), eq(guides.projectId, projectRow.id)),
    )
    .limit(1);
  if (!guideRow) {
    throw new AppError('not_found', 404);
  }
  const content = parseStoredGuideContent(guideRow.content);
  if (!content.steps.some((step) => step.key === stepKey)) {
    throw new AppError('not_found', 404);
  }
  const parsed = diagramSpecSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError('bad_request', 400, { detail: 'invalid_diagram' });
  }
  const [facts, measurementList] = await Promise.all([
    listFacts(projectRow.id, { verified: true, db }),
    listMeasurements(projectRow.id, { db }),
  ]);
  const sources = diagramSourcesFromLoaded(facts, measurementList);
  const validation = validateDiagramSpec(parsed.data, sources);
  if (!validation.ok) {
    throw new AppError('bad_request', 400, {
      detail: 'unsourced_or_invalid_diagram',
      issues: validation.issues,
    });
  }
  const now = options.now ?? new Date();
  const id = crypto.randomUUID();
  const [inserted] = await db
    .insert(visuals)
    .values({
      id,
      projectId: projectRow.id,
      guideId: guideRow.id,
      stepKey,
      kind: 'diagram',
      uploadId: null,
      spec: parsed.data as unknown as Record<string, unknown>,
      label: null,
      nameKey: null,
      status: 'ready',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) {
    throw new AppError('internal', 500);
  }
  return toVisualView(inserted);
}

export function registerVisualJobs(): void {
  registerJob(
    VISUAL_PLAN_JOB_TYPE,
    visualsPlanJobPayloadSchema,
    async (payload, handle) =>
      runVisualsPlanJob(payload, handle, getVisualsJobDeps()),
  );
  registerJob(
    VISUAL_ILLUSTRATE_JOB_TYPE,
    visualsIllustrateJobPayloadSchema,
    async (payload, handle) =>
      runVisualsIllustrateJob(payload, handle, getVisualsJobDeps()),
  );
  registerVisualGuideReadyListener();
}

async function onGuideReady(guideId: string): Promise<void> {
  const deps = getVisualsJobDeps();
  try {
    const db = deps.db ?? (await getDb());
    const [guideRow] = await db
      .select({
        id: guides.id,
        projectId: guides.projectId,
        status: guides.status,
      })
      .from(guides)
      .where(eq(guides.id, guideId))
      .limit(1);
    if (!guideRow || guideRow.status !== 'ready') {
      return;
    }
    const [projectRow] = await db
      .select({ id: projects.id, userId: projects.userId })
      .from(projects)
      .where(eq(projects.id, guideRow.projectId))
      .limit(1);
    if (!projectRow) {
      return;
    }
    if (!deps.ai) {
      const status = deps.aiStatusOverride ?? aiStatus();
      if (!status.available) {
        return;
      }
    }
    setVisualsJobDepsForTests(deps);
    registerVisualJobs();
    await enqueueJob(
      VISUAL_PLAN_JOB_TYPE,
      projectRow.userId,
      {
        projectId: projectRow.id,
        guideId: guideRow.id,
        mode: 'initial',
      },
      {
        dedupeKey: `visuals.plan:${guideRow.id}:initial`,
        projectId: projectRow.id,
        db,
      },
    );
  } catch (error) {
    logEvent('warn', 'visuals.guide_ready_enqueue_failed', {
      guideId,
      reason: isAppError(error) ? error.code : error instanceof Error ? error.name : 'unknown',
    });
  }
}

export function registerVisualGuideReadyListener(): void {
  const store = globalThis as GlobalWithVisualsDeps;
  if (guideListenerRegistered || store[VISUAL_LISTENER_KEY]) {
    return;
  }
  guideListenerRegistered = true;
  store[VISUAL_LISTENER_KEY] = true;
  guideReadyListeners.push(onGuideReady);
}

// Register the listener as soon as the module is loaded by the job runner or
// by a page/route. The listener itself is inert until a guide becomes ready.
registerVisualGuideReadyListener();

export type VisualStepContext = {
  step: GuideStep;
  guide: GuideContent;
};

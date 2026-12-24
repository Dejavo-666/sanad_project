import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  projectEvents,
  projects,
  projectUploads,
  uploads as uploadsTable,
  type LocaleCode,
  type LocalizedText,
  type ProjectStatus,
} from '@/db/schema';
import { normalizeSearch, toSearchVector } from '@/db/text';
import { AppError, isAppError } from '@/lib/errors';
import {
  deleteUpload,
  toAiParts,
  toUploadDto,
} from '@/modules/uploads/service';
import { aiStatus, getAi, type Ai, type AiPart } from '@/server/ai';
import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
import type { Storage } from '@/server/storage';
import { buildClassifySystemPrompt, buildClassifyUserPrompt } from './prompts';
import {
  canTransitionStatus,
  MAX_PROJECT_GOAL_CHARS,
  MAX_PROJECT_TITLE_CHARS,
  PROJECTS_PAGE_SIZE,
  PROJECT_SUGGEST_RATE_LIMIT,
  PROJECT_SUGGEST_RATE_WINDOW_SECONDS,
  PROJECT_TITLE_FROM_GOAL_CHARS,
  type CreateProjectInput,
  type ListProjectsOptions,
  type ListProjectsResult,
  type ProjectCategoryInfo,
  type ProjectDetailView,
  type ProjectEventView,
  type ProjectEventType,
  type ProjectView,
  type SuggestCategoryResult,
  type UpdateProjectInput,
} from './types';

export type ProjectsServiceOptions = {
  db?: Db;
  /** File storage, used when deleting a project removes its own files. */
  storage?: Storage;
};

export type SuggestServiceOptions = {
  db?: Db;
  /**
   * Explicit AI client, bound to the same database when the caller supplies
   * one. When provided the AI availability check is skipped.
   */
  ai?: Ai;
};

const categorySuggestionSchema = z.object({
  categorySlug: z.string().min(1),
  kind: z.enum(['repair', 'build', 'install', 'maintain', 'grow', 'create']),
  title: z.string().min(1),
  confidence: z.number().min(0).max(1),
});

const CATEGORY_COLUMNS = {
  slug: categories.slug,
  icon: categories.icon,
  name: categories.name,
  description: categories.description,
} as const;

// The SQL translate() character sets mirror normalizeSearch() from
// src/db/text.ts exactly, so stored text and search terms normalise the same
// way inside the database query.
const ARABIC_STRIP_CHARS =
  '\u0610\u0611\u0612\u0613\u0614\u0615\u0616\u0617\u0618\u0619\u061A' +
  '\u0640' +
  '\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0653\u0654\u0655\u0656\u0657\u0658\u0659\u065A\u065B\u065C\u065D\u065E\u065F' +
  '\u0670' +
  '\u06D6\u06D7\u06D8\u06D9\u06DA\u06DB\u06DC' +
  '\u06DF\u06E0\u06E1\u06E2\u06E3\u06E4' +
  '\u06E7\u06E8' +
  '\u06EA\u06EB\u06EC\u06ED';
const ARABIC_FROM_CHARS =
  '\u0622\u0623\u0625\u0671\u0649\u0629' +
  '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669' +
  '\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9' +
  ARABIC_STRIP_CHARS;
const ARABIC_TO_CHARS = '\u0627\u0627\u0627\u0627\u064A\u0647' + '0123456789' + '0123456789';

function normalizedColumnText(column: unknown): ReturnType<typeof sql> {
  return sql`lower(translate(coalesce(${column}, ''), ${ARABIC_FROM_CHARS}, ${ARABIC_TO_CHARS}))`;
}

function escapeLikePattern(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

type ListCursor = { updatedAtIso: string; id: string };

function encodeListCursor(updatedAt: Date, id: string): string {
  const payload = JSON.stringify({ u: updatedAt.toISOString(), i: id });
  return Buffer.from(payload, 'utf8').toString('base64url');
}

function decodeListCursor(cursor: string): ListCursor {
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
  } catch {
    throw new AppError('bad_request', 400, { detail: 'invalid_cursor' });
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    typeof (parsed as { u?: unknown }).u !== 'string' ||
    typeof (parsed as { i?: unknown }).i !== 'string' ||
    Number.isNaN(Date.parse((parsed as { u: string }).u))
  ) {
    throw new AppError('bad_request', 400, { detail: 'invalid_cursor' });
  }

  const record = parsed as { u: string; i: string };
  return { updatedAtIso: record.u, id: record.i };
}

async function loadCategoryNames(
  db: Db,
  slugs: readonly (string | null)[],
): Promise<Map<string, LocalizedText>> {
  const unique = Array.from(
    new Set(slugs.filter((slug): slug is string => typeof slug === 'string')),
  );
  if (unique.length === 0) {
    return new Map();
  }

  const rows = await db
    .select({ slug: categories.slug, name: categories.name })
    .from(categories)
    .where(inArray(categories.slug, unique));

  return new Map(rows.map((row) => [row.slug, row.name]));
}

async function requireTopCategory(
  db: Db,
  slug: string,
): Promise<ProjectCategoryInfo> {
  const [row] = await db
    .select(CATEGORY_COLUMNS)
    .from(categories)
    .where(
      and(
        eq(categories.slug, slug),
        isNull(categories.parentSlug),
        eq(categories.active, true),
      ),
    )
    .limit(1);

  if (!row) {
    throw new AppError('bad_request', 400, {
      detail: 'unknown_category',
      slug,
    });
  }

  return row;
}

async function listActiveTopCategories(db: Db): Promise<ProjectCategoryInfo[]> {
  return db
    .select(CATEGORY_COLUMNS)
    .from(categories)
    .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
    .orderBy(asc(categories.sort), asc(categories.slug));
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

function toProjectView(
  row: typeof projects.$inferSelect,
  categoryName: LocalizedText | null,
): ProjectView {
  return {
    id: row.id,
    title: row.title,
    goal: row.goal,
    kind: row.kind,
    status: row.status,
    categorySlug: row.categorySlug,
    categoryName,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    outcome: row.outcome,
    outcomeNotes: row.outcomeNotes,
    rating: row.rating,
  };
}

async function insertEvent(
  db: Db,
  projectId: string,
  type: ProjectEventType,
  data: Record<string, unknown>,
): Promise<void> {
  await db.insert(projectEvents).values({
    id: crypto.randomUUID(),
    projectId,
    type,
    data,
    createdAt: new Date(),
  });
}

function deriveTitle(title: string | null | undefined, goal: string): string {
  const explicit = typeof title === 'string' ? title.trim() : '';
  if (explicit.length > 0) {
    return explicit.slice(0, MAX_PROJECT_TITLE_CHARS);
  }
  return goal.slice(0, PROJECT_TITLE_FROM_GOAL_CHARS).trim();
}

export async function createProject(
  userId: string,
  input: CreateProjectInput,
  opts: ProjectsServiceOptions = {},
): Promise<ProjectDetailView> {
  const db = opts.db ?? (await getDb());

  const goal = input.goal.trim();
  if (goal.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'missing_goal' });
  }
  if (goal.length > MAX_PROJECT_GOAL_CHARS) {
    throw new AppError('bad_request', 400, { detail: 'goal_too_long' });
  }

  const category =
    input.categorySlug && input.categorySlug.trim().length > 0
      ? await requireTopCategory(db, input.categorySlug.trim())
      : null;

  const title = deriveTitle(input.title, goal);
  const id = crypto.randomUUID();
  const now = new Date();

  await db.insert(projects).values({
    id,
    userId,
    categorySlug: category?.slug ?? null,
    title,
    goal,
    kind: input.kind,
    status: 'draft',
    search: toSearchVector(`${title} ${goal}`),
    createdAt: now,
    updatedAt: now,
  });

  await insertEvent(db, id, 'created', {
    title,
    kind: input.kind,
    categorySlug: category?.slug ?? null,
  });

  return getProject(userId, id, opts);
}

export async function getProject(
  userId: string,
  projectId: string,
  opts: ProjectsServiceOptions = {},
): Promise<ProjectDetailView> {
  const db = opts.db ?? (await getDb());

  const row = await requireOwnedProject(db, userId, projectId);

  let category: ProjectCategoryInfo | null = null;
  if (row.categorySlug) {
    const [categoryRow] = await db
      .select(CATEGORY_COLUMNS)
      .from(categories)
      .where(eq(categories.slug, row.categorySlug))
      .limit(1);
    category = categoryRow ?? null;
  }

  const uploadRows = await db
    .select({
      upload: uploadsTable,
      attachedAt: projectUploads.createdAt,
    })
    .from(projectUploads)
    .innerJoin(uploadsTable, eq(projectUploads.uploadId, uploadsTable.id))
    .where(eq(projectUploads.projectId, projectId))
    .orderBy(asc(projectUploads.createdAt));

  const uploads = uploadRows.map((row_) => toUploadDto(row_.upload));

  return {
    ...toProjectView(row, category?.name ?? null),
    category,
    uploads,
  };
}

export async function listProjects(
  userId: string,
  options: ListProjectsOptions = {},
  opts: ProjectsServiceOptions = {},
): Promise<ListProjectsResult> {
  const db = opts.db ?? (await getDb());

  const conditions = [eq(projects.userId, userId)];

  if (options.status) {
    conditions.push(eq(projects.status, options.status));
  }
  if (options.category && options.category.trim().length > 0) {
    conditions.push(eq(projects.categorySlug, options.category.trim()));
  }
  if (options.q && options.q.trim().length > 0) {
    const needle = `%${escapeLikePattern(normalizeSearch(options.q.trim()))}%`;
    const titleColumn = normalizedColumnText(projects.title);
    const goalColumn = normalizedColumnText(projects.goal);
    conditions.push(
      sql`(${titleColumn} LIKE ${needle} ESCAPE '\\' OR ${goalColumn} LIKE ${needle} ESCAPE '\\')`,
    );
  }
  if (options.cursor && options.cursor.trim().length > 0) {
    const cursor = decodeListCursor(options.cursor.trim());
    conditions.push(
      sql`(${projects.updatedAt}, ${projects.id}) < (${cursor.updatedAtIso}::timestamptz, ${cursor.id})`,
    );
  }

  const rows = await db
    .select()
    .from(projects)
    .where(and(...conditions))
    .orderBy(desc(projects.updatedAt), desc(projects.id))
    .limit(PROJECTS_PAGE_SIZE + 1);

  const hasMore = rows.length > PROJECTS_PAGE_SIZE;
  const pageRows = rows.slice(0, PROJECTS_PAGE_SIZE);

  const names = await loadCategoryNames(
    db,
    pageRows.map((row) => row.categorySlug),
  );
  const items = pageRows.map((row) =>
    toProjectView(row, row.categorySlug ? (names.get(row.categorySlug) ?? null) : null),
  );

  const lastRow = pageRows.at(-1);
  return {
    items,
    nextCursor: hasMore && lastRow ? encodeListCursor(lastRow.updatedAt, lastRow.id) : null,
  };
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: UpdateProjectInput,
  opts: ProjectsServiceOptions = {},
): Promise<ProjectDetailView> {
  const db = opts.db ?? (await getDb());

  const row = await requireOwnedProject(db, userId, projectId);
  const now = new Date();

  const changed: Partial<typeof projects.$inferInsert> = {};
  const changedFields: string[] = [];

  if (input.title !== undefined && input.title !== row.title) {
    changed.title = input.title;
    changedFields.push('title');
  }
  if (input.goal !== undefined && input.goal !== row.goal) {
    changed.goal = input.goal;
    changedFields.push('goal');
  }
  if (input.kind !== undefined && input.kind !== row.kind) {
    changed.kind = input.kind;
    changedFields.push('kind');
  }
  if (input.categorySlug !== undefined) {
    const nextSlug =
      input.categorySlug && input.categorySlug.trim().length > 0
        ? (await requireTopCategory(db, input.categorySlug.trim())).slug
        : null;
    if (nextSlug !== row.categorySlug) {
      changed.categorySlug = nextSlug;
      changedFields.push('category');
    }
  }

  let statusChanged = false;
  let nextStatus: ProjectStatus | null = null;
  if (input.status !== undefined && input.status !== row.status) {
    if (!canTransitionStatus(row.status, input.status)) {
      throw new AppError('conflict', 409, {
        from: row.status,
        to: input.status,
      });
    }
    nextStatus = input.status;
    changed.status = nextStatus;
    changed.completedAt =
      nextStatus === 'completed'
        ? now
        : row.status === 'completed'
          ? null
          : row.completedAt;
    statusChanged = true;
  }

  const textChanged =
    changedFields.includes('title') || changedFields.includes('goal');
  const nextTitle = changed.title ?? row.title;
  const nextGoal = changed.goal ?? row.goal ?? '';

  if (changedFields.length > 0 || statusChanged) {
    await db
      .update(projects)
      .set({
        ...changed,
        ...(textChanged
          ? { search: toSearchVector(`${nextTitle} ${nextGoal}`) }
          : {}),
        updatedAt: now,
      })
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));

    if (changedFields.length > 0) {
      await insertEvent(db, projectId, 'updated', { fields: changedFields });
    }
    if (statusChanged && nextStatus) {
      await insertEvent(db, projectId, 'status_changed', {
        from: row.status,
        to: nextStatus,
      });
    }
  }

  return getProject(userId, projectId, opts);
}

export async function deleteProject(
  userId: string,
  projectId: string,
  opts: ProjectsServiceOptions = {},
): Promise<{ deleted: true; id: string }> {
  const db = opts.db ?? (await getDb());

  await requireOwnedProject(db, userId, projectId);

  const linkedUploads = await db
    .select({ uploadId: projectUploads.uploadId })
    .from(projectUploads)
    .where(eq(projectUploads.projectId, projectId));

  await db
    .delete(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));

  // The project's own photos and documents go with it. An upload that is
  // still used elsewhere (another project, a message, a document, a guide)
  // is kept: deleteUpload refuses it with 409 and the same reference checks.
  for (const { uploadId } of linkedUploads) {
    try {
      await deleteUpload(userId, uploadId, { db, storage: opts.storage });
    } catch (error) {
      if (
        isAppError(error) &&
        (error.code === 'conflict' || error.code === 'not_found')
      ) {
        continue;
      }
      throw error;
    }
  }

  return { deleted: true, id: projectId };
}

export type AddProjectUploadsOptions = ProjectsServiceOptions & {
  stepKey?: string | null;
};

export async function addProjectUploads(
  userId: string,
  projectId: string,
  uploadIds: readonly string[],
  opts: AddProjectUploadsOptions = {},
): Promise<{ uploads: ProjectDetailView['uploads'] }> {
  const db = opts.db ?? (await getDb());

  await requireOwnedProject(db, userId, projectId);

  const uniqueIds = Array.from(new Set(uploadIds));
  if (uniqueIds.length === 0) {
    return { uploads: (await getProject(userId, projectId, opts)).uploads };
  }

  // Uploads must belong to the same user; someone else's upload answers 404.
  const ownedRows = await db
    .select({ id: uploadsTable.id })
    .from(uploadsTable)
    .where(
      and(eq(uploadsTable.userId, userId), inArray(uploadsTable.id, uniqueIds)),
    );
  const ownedIds = new Set(ownedRows.map((row_) => row_.id));
  for (const uploadId of uniqueIds) {
    if (!ownedIds.has(uploadId)) {
      throw new AppError('not_found', 404, { detail: 'upload_not_found' });
    }
  }

  const existingRows = await db
    .select({ uploadId: projectUploads.uploadId })
    .from(projectUploads)
    .where(
      and(
        eq(projectUploads.projectId, projectId),
        inArray(projectUploads.uploadId, uniqueIds),
      ),
    );
  const existingIds = new Set(existingRows.map((row_) => row_.uploadId));
  const newIds = uniqueIds.filter((uploadId) => !existingIds.has(uploadId));
  const stepKey =
    typeof opts.stepKey === 'string' && opts.stepKey.trim().length > 0
      ? opts.stepKey.trim().slice(0, 200)
      : null;
  const now = new Date();

  if (newIds.length > 0) {
    await db
      .insert(projectUploads)
      .values(
        newIds.map((uploadId) => ({
          id: crypto.randomUUID(),
          projectId,
          uploadId,
          stepKey,
          createdAt: now,
        })),
      )
      .onConflictDoNothing();

    await insertEvent(db, projectId, 'photos_added', { count: newIds.length });
  }

  if (stepKey !== null && uniqueIds.length > 0) {
    await db
      .update(projectUploads)
      .set({ stepKey })
      .where(
        and(
          eq(projectUploads.projectId, projectId),
          inArray(projectUploads.uploadId, uniqueIds),
        ),
      );
  }

  return { uploads: (await getProject(userId, projectId, opts)).uploads };
}

export async function logEvent(
  projectId: string,
  type: ProjectEventType,
  data: Record<string, unknown> = {},
  opts: ProjectsServiceOptions = {},
): Promise<void> {
  const db = opts.db ?? (await getDb());
  await insertEvent(db, projectId, type, data);
}

export async function listEvents(
  userId: string,
  projectId: string,
  opts: ProjectsServiceOptions = {},
): Promise<ProjectEventView[]> {
  const db = opts.db ?? (await getDb());

  await requireOwnedProject(db, userId, projectId);

  const rows = await db
    .select()
    .from(projectEvents)
    .where(eq(projectEvents.projectId, projectId))
    .orderBy(desc(projectEvents.createdAt), desc(projectEvents.id))
    .limit(100);

  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    data: row.data,
    createdAt: row.createdAt.toISOString(),
  }));
}

export function getProjectSuggestRateLimitKey(userId: string): string {
  return getUserRateLimitKey('project-suggest', userId);
}

export async function suggestProjectCategory(
  userId: string,
  input: {
    goal: string;
    uploadIds?: readonly string[];
    locale: LocaleCode;
  },
  opts: SuggestServiceOptions = {},
): Promise<SuggestCategoryResult> {
  const db = opts.db ?? (await getDb());
  const ai = opts.ai ?? getAi();

  if (!opts.ai) {
    const status = aiStatus();
    if (!status.available) {
      return {
        suggestion: null,
        reason: status.reason === 'budget_reached' ? 'budget_reached' : 'ai_unavailable',
      };
    }
  }

  const categoryRows = await listActiveTopCategories(db);
  if (categoryRows.length === 0) {
    return { suggestion: null, reason: 'category_outside_list' };
  }

  const { allowed } = await rateLimit(
    getProjectSuggestRateLimitKey(userId),
    PROJECT_SUGGEST_RATE_LIMIT,
    PROJECT_SUGGEST_RATE_WINDOW_SECONDS,
    { db },
  );
  if (!allowed) {
    // The suggestion is optional: the person can still choose the field.
    return { suggestion: null, reason: 'ai_unavailable' };
  }

  const parts: AiPart[] = [];
  if (input.uploadIds && input.uploadIds.length > 0) {
    parts.push(...(await toAiParts(userId, input.uploadIds, { db })));
  }
  parts.push({ kind: 'text', text: buildClassifyUserPrompt(input.goal.trim()) });

  try {
    const raw = await ai.generate(
      { userId, purpose: 'project.classify' },
      {
        schema: categorySuggestionSchema,
        system: buildClassifySystemPrompt({
          locale: input.locale,
          categories: categoryRows,
        }),
        parts,
        tier: 'lite',
        maxOutputTokens: 256,
      },
    );

    const match = categoryRows.find(
      (category) => category.slug === raw.categorySlug,
    );
    if (!match) {
      return { suggestion: null, reason: 'category_outside_list' };
    }

    const fallbackTitle = input.goal
      .trim()
      .slice(0, PROJECT_TITLE_FROM_GOAL_CHARS)
      .trim();
    const title =
      raw.title.replace(/\s+/g, ' ').trim().slice(0, PROJECT_TITLE_FROM_GOAL_CHARS) ||
      fallbackTitle;

    return {
      suggestion: {
        categorySlug: match.slug,
        categoryName: match.name,
        kind: raw.kind,
        title,
        confidence: raw.confidence,
      },
      reason: 'ok',
    };
  } catch (error) {
    if (isAppError(error)) {
      if (error.code === 'budget_reached') {
        return { suggestion: null, reason: 'budget_reached' };
      }
      if (error.code === 'ai_unavailable' || error.code === 'rate_limited') {
        return { suggestion: null, reason: 'ai_unavailable' };
      }
      if (error.code === 'ai_failed') {
        return { suggestion: null, reason: 'ai_failed' };
      }
    }
    throw error;
  }
}

export async function exportUserProjects(
  userId: string,
  opts: ProjectsServiceOptions = {},
): Promise<
  Array<{
    id: string;
    title: string;
    goal: string | null;
    kind: string;
    status: string;
    categorySlug: string | null;
    createdAt: string;
    updatedAt: string;
    completedAt: string | null;
    uploads: Array<{ id: string; kind: string; originalName: string }>;
    events: Array<{ type: string; data: Record<string, unknown>; createdAt: string }>;
  }>
> {
  const db = opts.db ?? (await getDb());

  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(asc(projects.createdAt));

  if (projectRows.length === 0) {
    return [];
  }

  const projectIds = projectRows.map((row) => row.id);
  const [uploadRows, eventRows] = await Promise.all([
    db
      .select({
        projectId: projectUploads.projectId,
        id: uploadsTable.id,
        kind: uploadsTable.kind,
        originalName: uploadsTable.originalName,
      })
      .from(projectUploads)
      .innerJoin(uploadsTable, eq(projectUploads.uploadId, uploadsTable.id))
      .where(inArray(projectUploads.projectId, projectIds)),
    db
      .select({
        projectId: projectEvents.projectId,
        type: projectEvents.type,
        data: projectEvents.data,
        createdAt: projectEvents.createdAt,
      })
      .from(projectEvents)
      .where(inArray(projectEvents.projectId, projectIds))
      .orderBy(asc(projectEvents.createdAt)),
  ]);

  const uploadsByProject = new Map<
    string,
    Array<{ id: string; kind: string; originalName: string }>
  >();
  for (const row of uploadRows) {
    const list = uploadsByProject.get(row.projectId) ?? [];
    list.push({ id: row.id, kind: row.kind, originalName: row.originalName });
    uploadsByProject.set(row.projectId, list);
  }

  const eventsByProject = new Map<
    string,
    Array<{
      type: string;
      data: Record<string, unknown>;
      createdAt: string;
    }>
  >();
  for (const row of eventRows) {
    const list = eventsByProject.get(row.projectId) ?? [];
    list.push({
      type: row.type,
      data: row.data,
      createdAt: row.createdAt.toISOString(),
    });
    eventsByProject.set(row.projectId, list);
  }

  return projectRows.map((row) => ({
    id: row.id,
    title: row.title,
    goal: row.goal,
    kind: row.kind,
    status: row.status,
    categorySlug: row.categorySlug,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    uploads: uploadsByProject.get(row.id) ?? [],
    events: eventsByProject.get(row.id) ?? [],
  }));
}

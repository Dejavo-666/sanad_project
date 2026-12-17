import 'server-only';
import crypto from 'node:crypto';
import {
  and,
  asc,
  eq,
  isNotNull,
  isNull,
  or,
} from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  checklistItems,
  guideProgress,
  guides,
  projectEvents,
  projectUploads,
  projects,
  uploads,
  type ChecklistItemKind,
  type GuideProgressStatus,
  type RiskLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { logEvent as logProjectEvent } from '@/modules/projects/service';
import { getUploadThumbUrl, getUploadUrl, type Upload } from '@/modules/uploads/types';
import { parseStoredGuideContent } from './compose';
import {
  normalizeGuideStepKind,
  type GuideContent,
  type GuideStep,
  type GuideView,
} from './types';

export const GUIDE_STEP_STATUSES = ['todo', 'doing', 'done', 'skipped'] as const;
export const WORKSPACE_CHECKLIST_KINDS = [
  'tool',
  'material',
  'safety',
  'inspection',
] as const;

export type GuideStepStatus = (typeof GUIDE_STEP_STATUSES)[number];
export type WorkspaceChecklistKind = (typeof WORKSPACE_CHECKLIST_KINDS)[number];

export type ProgressServiceOptions = {
  db?: Db;
  userId?: string;
  guideId?: string;
  now?: Date;
};

export type StepPhotoView = Upload & {
  stepKey?: string | null;
};

export type StepProgressView = {
  stepKey: string;
  key: string;
  index: number;
  title: string;
  kind: string | null;
  isMakeSafe: boolean;
  status: GuideProgressStatus;
  note: string | null;
  completedAt: string | null;
  updatedAt: string | null;
  doneWhenChecked: boolean;
  photos: StepPhotoView[];
  isOpen: boolean;
};

export type ChecklistItemView = {
  id: string;
  projectId: string;
  guideId: string | null;
  kind: ChecklistItemKind;
  itemKey: string;
  checked: boolean;
  createdAt: string;
  updatedAt: string;
};

export type GuideProgressView = {
  projectId: string;
  guideId: string | null;
  guideVersion: number | null;
  riskLevel: RiskLevel | null;
  started: boolean;
  steps: StepProgressView[];
  items: StepProgressView[];
  byStepKey: Record<string, StepProgressView>;
  statuses: Record<string, GuideProgressStatus>;
  checklist: ChecklistItemView[];
  photos: StepPhotoView[];
  currentStepKey: string | null;
  currentStepIndex: number;
  continueStepKey: string | null;
  continueStepIndex: number;
  doneCount: number;
  completedCount: number;
  totalCount: number;
  total: number;
  percent: number;
  progress: number;
  updatedAt: string | null;
};

export type SetStepStatusInput = {
  guideId: string;
  stepKey: string;
  status: GuideProgressStatus;
  note?: string | null;
  confirmOpenEarlier?: boolean;
  confirmEarlierOpen?: boolean;
  confirm?: boolean;
  updatedAt?: string | number | Date;
  clientUpdatedAt?: string | number | Date;
};

export type SetStepStatusResult = GuideProgressView & {
  step: StepProgressView | null;
  stepKey: string;
  status: GuideProgressStatus | null;
  note: string | null;
  progressView: GuideProgressView;
  ignored: boolean;
  reason?: string;
  updated: boolean;
};

export type SetChecklistItemInput = {
  guideId?: string | null;
  kind: ChecklistItemKind;
  itemKey: string;
  checked: boolean;
  updatedAt?: string | number | Date;
  clientUpdatedAt?: string | number | Date;
};

export type SetChecklistItemResult = {
  item: ChecklistItemView;
  checklist: ChecklistItemView[];
  ignored: boolean;
  reason?: string;
};

const CONFLICT_TOLERANCE_MS = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return isRecord(value) && typeof value.select === 'function';
}

function normalizeOptions(value: unknown): ProgressServiceOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (isRecord(value)) {
    return value as ProgressServiceOptions;
  }
  return {};
}

const progressMutationQueues = new WeakMap<object, Promise<void>>();

// Serialize progress and checklist writes for one database connection. PGlite
// serves one statement at a time, so two requests can otherwise both read the
// pre-change state before either write lands (double timeline events, or a
// unique-constraint error when both try the first insert of a checklist row).
async function withProgressMutationLock<T>(
  db: Db,
  run: () => Promise<T>,
): Promise<T> {
  const previous = progressMutationQueues.get(db) ?? Promise.resolve();
  let releaseCurrent!: () => void;
  const current = new Promise<void>((resolve) => {
    releaseCurrent = resolve;
  });
  const tail = previous.then(() => current);
  progressMutationQueues.set(db, tail);
  await previous.catch(() => undefined);
  try {
    return await run();
  } finally {
    releaseCurrent();
    if (progressMutationQueues.get(db) === tail) {
      progressMutationQueues.delete(db);
    }
  }
}

const MAX_TIMESTAMP_MS = 8_640_000_000_000_000;

function validTimestampMs(value: number): number | null {
  return Number.isFinite(value) && Math.abs(value) <= MAX_TIMESTAMP_MS
    ? value
    : null;
}

function parseTimestamp(value: unknown): number | null {
  if (value instanceof Date) {
    return validTimestampMs(value.getTime());
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    const ms =
      value < 1_000_000_000_000 ? Math.round(value * 1000) : Math.round(value);
    return validTimestampMs(ms);
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return validTimestampMs(Date.parse(value));
  }
  return null;
}

function toUploadDto(row: typeof uploads.$inferSelect): Upload {
  const hasThumb = row.thumbKey !== null && row.thumbKey.length > 0;
  return {
    id: row.id,
    userId: row.userId,
    kind: row.kind,
    mime: row.mime,
    size: row.size,
    originalName: row.originalName,
    width: row.width,
    height: row.height,
    durationS: row.durationS,
    pages: row.pages,
    sha256: row.sha256,
    hasThumb,
    url: getUploadUrl(row.id),
    thumbUrl: hasThumb ? getUploadThumbUrl(row.id) : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toChecklistView(
  row: typeof checklistItems.$inferSelect,
): ChecklistItemView {
  return {
    id: row.id,
    projectId: row.projectId,
    guideId: row.guideId,
    kind: row.kind,
    itemKey: row.itemKey,
    checked: row.checked,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function requireOwnedProjectRow(
  db: Db,
  projectId: string,
  userId?: string,
): Promise<typeof projects.$inferSelect> {
  const id = projectId.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  const [row] = await db
    .select()
    .from(projects)
    .where(
      userId
        ? and(eq(projects.id, id), eq(projects.userId, userId))
        : eq(projects.id, id),
    )
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row;
}

async function requireGuideRow(
  db: Db,
  projectId: string,
  guideId: string,
): Promise<typeof guides.$inferSelect> {
  const id = guideId.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  const [row] = await db
    .select()
    .from(guides)
    .where(and(eq(guides.id, id), eq(guides.projectId, projectId)))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row;
}

function emptyProgressView(projectId: string): GuideProgressView {
  return {
    projectId,
    guideId: null,
    guideVersion: null,
    riskLevel: null,
    started: false,
    steps: [],
    items: [],
    byStepKey: {},
    statuses: {},
    checklist: [],
    photos: [],
    currentStepKey: null,
    currentStepIndex: -1,
    continueStepKey: null,
    continueStepIndex: -1,
    doneCount: 0,
    completedCount: 0,
    totalCount: 0,
    total: 0,
    percent: 0,
    progress: 0,
    updatedAt: null,
  };
}

function isMakeSafeStep(step: GuideStep): boolean {
  return normalizeGuideStepKind(step.kind) === 'make_safe';
}

async function buildProgressView(
  db: Db,
  projectRow: typeof projects.$inferSelect,
  guideRow: typeof guides.$inferSelect,
): Promise<GuideProgressView> {
  const content: GuideContent = parseStoredGuideContent(guideRow.content);
  const [progressRows, checklistRows, photoRows] = await Promise.all([
    db
      .select()
      .from(guideProgress)
      .where(
        and(
          eq(guideProgress.projectId, projectRow.id),
          eq(guideProgress.guideId, guideRow.id),
        ),
      )
      .orderBy(asc(guideProgress.createdAt), asc(guideProgress.stepKey)),
    db
      .select()
      .from(checklistItems)
      .where(
        and(
          eq(checklistItems.projectId, projectRow.id),
          or(
            eq(checklistItems.guideId, guideRow.id),
            and(
              isNull(checklistItems.guideId),
              eq(checklistItems.kind, 'safety'),
            ),
          ),
        ),
      )
      .orderBy(asc(checklistItems.createdAt), asc(checklistItems.itemKey)),
    db
      .select({ link: projectUploads, upload: uploads })
      .from(projectUploads)
      .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
      .where(
        and(
          eq(projectUploads.projectId, projectRow.id),
          isNotNull(projectUploads.stepKey),
        ),
      )
      .orderBy(asc(projectUploads.createdAt), asc(projectUploads.id)),
  ]);

  const progressByStep = new Map(
    progressRows.map((row) => [row.stepKey, row]),
  );
  const inspectionByKey = new Map(
    checklistRows
      .filter((row) => row.kind === 'inspection')
      .map((row) => [row.itemKey, row.checked]),
  );
  const photosByStep = new Map<string, StepPhotoView[]>();
  const allPhotos: StepPhotoView[] = [];
  for (const row of photoRows) {
    const stepKey = row.link.stepKey;
    if (!stepKey) {
      continue;
    }
    const photo: StepPhotoView = {
      ...toUploadDto(row.upload),
      stepKey,
    };
    allPhotos.push(photo);
    const list = photosByStep.get(stepKey) ?? [];
    list.push(photo);
    photosByStep.set(stepKey, list);
  }

  const steps: StepProgressView[] = content.steps.map((step, index) => {
    const row = progressByStep.get(step.key);
    const status: GuideProgressStatus = row?.status ?? 'todo';
    const photos = photosByStep.get(step.key) ?? [];
    return {
      stepKey: step.key,
      key: step.key,
      index,
      title: step.title,
      kind: step.kind ?? null,
      isMakeSafe: isMakeSafeStep(step),
      status,
      note: row?.note ?? null,
      completedAt: row?.completedAt ? row.completedAt.toISOString() : null,
      updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
      doneWhenChecked: inspectionByKey.get(step.key) === true,
      photos,
      isOpen: status === 'todo' || status === 'doing',
    };
  });

  const statuses: Record<string, GuideProgressStatus> = {};
  const byStepKey: Record<string, StepProgressView> = {};
  for (const step of steps) {
    statuses[step.stepKey] = step.status;
    byStepKey[step.stepKey] = step;
  }

  const started = steps.some((step) => step.status !== 'todo');
  const doingStep = steps.find((step) => step.status === 'doing') ?? null;
  const openStep =
    steps.find((step) => step.status === 'todo' || step.status === 'doing') ??
    null;
  const continueStep =
    doingStep ?? openStep ?? steps[steps.length - 1] ?? null;
  const doneCount = steps.filter((step) => step.status === 'done').length;
  const closedCount = steps.filter(
    (step) => step.status === 'done' || step.status === 'skipped',
  ).length;
  const totalCount = steps.length;
  const percent = totalCount > 0 ? Math.round((closedCount / totalCount) * 100) : 0;
  const latestUpdated = progressRows.reduce<Date | null>((latest, row) => {
    if (!latest || row.updatedAt.getTime() > latest.getTime()) {
      return row.updatedAt;
    }
    return latest;
  }, null);

  return {
    projectId: projectRow.id,
    guideId: guideRow.id,
    guideVersion: guideRow.version,
    riskLevel: guideRow.riskLevel,
    started,
    steps,
    items: steps,
    byStepKey,
    statuses,
    checklist: checklistRows.map(toChecklistView),
    photos: allPhotos,
    currentStepKey: continueStep?.stepKey ?? null,
    currentStepIndex: continueStep?.index ?? -1,
    continueStepKey: continueStep?.stepKey ?? null,
    continueStepIndex: continueStep?.index ?? -1,
    doneCount,
    completedCount: doneCount,
    totalCount,
    total: totalCount,
    percent,
    progress: percent,
    updatedAt: latestUpdated ? latestUpdated.toISOString() : null,
  };
}

export async function getProgress(
  projectId: string,
  options?: ProgressServiceOptions | Db,
): Promise<GuideProgressView>;
export async function getProgress(
  userId: string,
  projectId: string,
  options?: ProgressServiceOptions,
): Promise<GuideProgressView>;
export async function getProgress(
  db: Db,
  projectId: string,
): Promise<GuideProgressView>;
export async function getProgress(
  first: string | Db,
  second?: string | ProgressServiceOptions | Db,
  third?: ProgressServiceOptions,
): Promise<GuideProgressView> {
  let userId: string | undefined;
  let projectId: string;
  let opts: ProgressServiceOptions;

  if (isDbLike(first)) {
    if (typeof second !== 'string') {
      throw new AppError('bad_request', 400);
    }
    projectId = second;
    opts = { ...normalizeOptions(third), db: first };
    userId = opts.userId;
  } else if (typeof second === 'string') {
    const thirdOpts = normalizeOptions(third);
    const db = thirdOpts.db ?? (await getDb());
    const [ownedProject] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(
        and(eq(projects.id, second), eq(projects.userId, first)),
      )
      .limit(1);
    if (ownedProject) {
      userId = first;
      projectId = second;
      opts = thirdOpts;
    } else {
      const [firstProject] = await db
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, first))
        .limit(1);
      const [secondGuide] = firstProject
        ? await db
            .select({ id: guides.id })
            .from(guides)
            .where(and(eq(guides.id, second), eq(guides.projectId, first)))
            .limit(1)
        : [];
      if (firstProject && secondGuide) {
        projectId = first;
        userId = thirdOpts.userId;
        opts = { ...thirdOpts, guideId: second };
      } else {
        userId = first;
        projectId = second;
        opts = thirdOpts;
      }
    }
  } else {
    projectId = first;
    opts = normalizeOptions(second);
    userId = opts.userId;
  }
  if (!userId && opts.userId) {
    userId = opts.userId;
  }
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, projectId, userId);

  const explicitGuideId =
    typeof opts.guideId === 'string' && opts.guideId.trim().length > 0
      ? opts.guideId.trim()
      : null;
  const guideId = explicitGuideId ?? projectRow.activeGuideId;
  if (!guideId) {
    return emptyProgressView(projectRow.id);
  }
  const [guideRow] = await db
    .select()
    .from(guides)
    .where(and(eq(guides.id, guideId), eq(guides.projectId, projectRow.id)))
    .limit(1);
  if (!guideRow) {
    if (explicitGuideId) {
      throw new AppError('not_found', 404);
    }
    return emptyProgressView(projectRow.id);
  }
  return buildProgressView(db, projectRow, guideRow);
}

type ParsedSetStepArgs = {
  userId?: string;
  projectId: string;
  input: SetStepStatusInput;
  opts: ProgressServiceOptions;
};

function parseSetStepStatusArgs(args: unknown[]): ParsedSetStepArgs {
  const first = args[0];
  const second = args[1];
  if (isDbLike(first)) {
    if (typeof second !== 'string' || !isRecord(args[2])) {
      throw new AppError('bad_request', 400);
    }
    return {
      projectId: second,
      input: args[2] as unknown as SetStepStatusInput,
      opts: { ...normalizeOptions(args[3]), db: first },
    };
  }
  if (typeof first !== 'string') {
    throw new AppError('bad_request', 400);
  }

  if (typeof second === 'string') {
    const third = args[2];
    const fourth = args[3];
    if (typeof third === 'string' && typeof fourth === 'string') {
      // setStepStatus(projectId, guideId, stepKey, status, [note], opts)
      const maybeNote = args[4];
      const extra =
        typeof maybeNote === 'string'
          ? normalizeOptions(args[5])
          : normalizeOptions(maybeNote);
      const noteFromExtra =
        extra && 'note' in extra
          ? (extra as { note?: string | null }).note
          : undefined;
      return {
        userId: extra.userId,
        projectId: first,
        input: {
          guideId: second,
          stepKey: third,
          status: fourth as GuideProgressStatus,
          note: typeof maybeNote === 'string' ? maybeNote : noteFromExtra,
          confirmOpenEarlier: Boolean(
            (extra as { confirmOpenEarlier?: boolean }).confirmOpenEarlier,
          ),
          confirmEarlierOpen: Boolean(
            (extra as { confirmEarlierOpen?: boolean }).confirmEarlierOpen,
          ),
          updatedAt: (extra as { updatedAt?: string | number | Date }).updatedAt,
          clientUpdatedAt: (
            extra as { clientUpdatedAt?: string | number | Date }
          ).clientUpdatedAt,
        },
        opts: extra,
      };
    }
    if (isRecord(third)) {
      // setStepStatus(userId, projectId, input, opts)
      return {
        userId: first,
        projectId: second,
        input: third as unknown as SetStepStatusInput,
        opts: normalizeOptions(fourth),
      };
    }
    throw new AppError('bad_request', 400);
  }

  if (isRecord(second)) {
    // setStepStatus(projectId, input, opts)
    const opts = normalizeOptions(args[2]);
    const input = second as unknown as SetStepStatusInput & {
      userId?: string;
    };
    return {
      userId: opts.userId ?? input.userId,
      projectId: first,
      input,
      opts,
    };
  }

  throw new AppError('bad_request', 400);
}

export async function setStepStatus(
  projectId: string,
  input: SetStepStatusInput,
  options?: ProgressServiceOptions,
): Promise<SetStepStatusResult>;
export async function setStepStatus(
  userId: string,
  projectId: string,
  input: SetStepStatusInput,
  options?: ProgressServiceOptions,
): Promise<SetStepStatusResult>;
export async function setStepStatus(
  projectId: string,
  guideId: string,
  stepKey: string,
  status: GuideProgressStatus,
  options?: ProgressServiceOptions,
): Promise<SetStepStatusResult>;
export async function setStepStatus(
  db: Db,
  projectId: string,
  input: SetStepStatusInput,
  options?: ProgressServiceOptions,
): Promise<SetStepStatusResult>;
export async function setStepStatus(
  ...args: unknown[]
): Promise<SetStepStatusResult> {
  return setStepStatusInternal(...args);
}

async function setStepStatusInternal(
  ...args: unknown[]
): Promise<SetStepStatusResult> {
  const parsed = parseSetStepStatusArgs(args);
  const db = parsed.opts.db ?? (await getDb());
  return withProgressMutationLock(db, () => setStepStatusLocked(db, parsed));
}

async function setStepStatusLocked(
  db: Db,
  parsed: ParsedSetStepArgs,
): Promise<SetStepStatusResult> {
  const now = parsed.opts.now ?? new Date();
  const projectRow = await requireOwnedProjectRow(
    db,
    parsed.projectId,
    parsed.userId,
  );
  const input = parsed.input;
  const guideId = typeof input.guideId === 'string' ? input.guideId.trim() : '';
  const stepKey = typeof input.stepKey === 'string' ? input.stepKey.trim() : '';
  if (!guideId || !stepKey) {
    throw new AppError('bad_request', 400);
  }
  if (!GUIDE_STEP_STATUSES.includes(input.status)) {
    throw new AppError('bad_request', 400, { detail: 'invalid_status' });
  }
  const guideRow = await requireGuideRow(db, projectRow.id, guideId);
  if (projectRow.activeGuideId !== guideRow.id) {
    throw new AppError('conflict', 409, {
      code: 'guide_not_active',
      detail: 'guide_not_active',
      guideId: guideRow.id,
    });
  }
  const content = parseStoredGuideContent(guideRow.content);
  const stepIndex = content.steps.findIndex((step) => step.key === stepKey);
  if (stepIndex < 0) {
    throw new AppError('not_found', 404, { detail: 'step_not_found' });
  }
  const step = content.steps[stepIndex]!;
  const makeSafe = isMakeSafeStep(step);

  if (input.status === 'skipped' && makeSafe) {
    throw new AppError('conflict', 409, {
      code: 'make_safe_cannot_be_skipped',
      detail: 'make_safe_cannot_be_skipped',
      stepKey,
    });
  }

  const rows = await db
    .select()
    .from(guideProgress)
    .where(
      and(
        eq(guideProgress.projectId, projectRow.id),
        eq(guideProgress.guideId, guideRow.id),
      ),
    )
    .orderBy(asc(guideProgress.createdAt), asc(guideProgress.stepKey));
  const existing = rows.find((row) => row.stepKey === stepKey) ?? null;
  const incomingTimestamp = parseTimestamp(
    input.clientUpdatedAt ?? input.updatedAt,
  );
  if (
    existing &&
    incomingTimestamp !== null &&
    existing.updatedAt.getTime() >
      incomingTimestamp + CONFLICT_TOLERANCE_MS
  ) {
    const view = await buildProgressView(db, projectRow, guideRow);
    const currentStep = view.byStepKey[stepKey] ?? null;
    return {
      ...view,
      step: currentStep,
      progressView: view,
      stepKey,
      status: currentStep?.status ?? existing.status,
      note: currentStep?.note ?? existing.note,
      ignored: true,
      reason: 'newer_change_exists',
      updated: false,
    };
  }

  const statusByKey = new Map<string, GuideProgressStatus>();
  for (const row of rows) {
    statusByKey.set(row.stepKey, row.status);
  }
  const earlierOpenSteps = content.steps
    .slice(0, stepIndex)
    .filter((earlier) => {
      const status = statusByKey.get(earlier.key) ?? 'todo';
      return status !== 'done' && status !== 'skipped';
    });
  const earlierOpenMakeSafe = earlierOpenSteps.filter((earlier) =>
    isMakeSafeStep(earlier),
  );
  const confirmed =
    input.confirmOpenEarlier === true ||
    input.confirmEarlierOpen === true ||
    input.confirm === true;

  if (input.status === 'done') {
    if (earlierOpenMakeSafe.length > 0) {
      throw new AppError('conflict', 409, {
        code: 'make_safe_step_open',
        detail: 'make_safe_step_open',
        stepKey,
        openSteps: earlierOpenMakeSafe.map((item) => item.key),
        makeSafeSteps: earlierOpenMakeSafe.map((item) => item.key),
      });
    }
    if (earlierOpenSteps.length > 0 && !confirmed) {
      throw new AppError('conflict', 409, {
        code: 'earlier_steps_open',
        detail: 'earlier_steps_open',
        stepKey,
        openSteps: earlierOpenSteps.map((item) => item.key),
        earlierSteps: earlierOpenSteps.map((item) => item.key),
      });
    }
  }

  const effectiveUpdatedAt =
    incomingTimestamp !== null ? new Date(incomingTimestamp) : now;
  const previousStatus = existing?.status ?? null;
  const normalizedNote =
    input.note === undefined
      ? (existing?.note ?? null)
      : input.note === null
        ? null
        : input.note.trim().length > 0
          ? input.note.trim().slice(0, 5000)
          : null;
  const completedAt =
    input.status === 'done'
      ? previousStatus === 'done' && existing?.completedAt
        ? existing.completedAt
        : now
      : null;

  await db
    .insert(guideProgress)
    .values({
      id: existing?.id ?? crypto.randomUUID(),
      projectId: projectRow.id,
      guideId: guideRow.id,
      stepKey,
      status: input.status,
      note: normalizedNote,
      completedAt,
      createdAt: existing?.createdAt ?? now,
      updatedAt: effectiveUpdatedAt,
    })
    .onConflictDoUpdate({
      target: [guideProgress.guideId, guideProgress.stepKey],
      set: {
        status: input.status,
        note: normalizedNote,
        completedAt,
        updatedAt: effectiveUpdatedAt,
      },
    });

  if (
    input.status === 'doing' &&
    projectRow.status !== 'active' &&
    projectRow.status !== 'completed' &&
    projectRow.status !== 'abandoned'
  ) {
    await db
      .update(projects)
      .set({ status: 'active', updatedAt: now })
      .where(
        and(
          eq(projects.id, projectRow.id),
          eq(projects.userId, projectRow.userId),
        ),
      );
    try {
      await logProjectEvent(
        projectRow.id,
        'status_changed',
        { from: projectRow.status, to: 'active' },
        { db },
      );
    } catch {
      // Timeline logging must not fail progress saving.
    }
  }

  if (input.status === 'done' && previousStatus !== 'done') {
    try {
      await logProjectEvent(
        projectRow.id,
        'step_done',
        {
          guideId: guideRow.id,
          stepKey,
          stepIndex,
          stepTitle: step.title,
        },
        { db },
      );
    } catch {
      // Timeline logging must not fail progress saving.
    }
  }

  const view = await buildProgressView(db, projectRow, guideRow);
  const updatedStep = view.byStepKey[stepKey] ?? null;
  return {
    ...view,
    step: updatedStep,
    progressView: view,
    stepKey,
    status: updatedStep?.status ?? input.status,
    note: updatedStep?.note ?? normalizedNote,
    ignored: false,
    updated: true,
  };
}

export async function getChecklist(
  projectId: string,
  options?: ProgressServiceOptions | Db,
): Promise<ChecklistItemView[]>;
export async function getChecklist(
  userId: string,
  projectId: string,
  options?: ProgressServiceOptions,
): Promise<ChecklistItemView[]>;
export async function getChecklist(
  db: Db,
  projectId: string,
): Promise<ChecklistItemView[]>;
export async function getChecklist(
  first: string | Db,
  second?: string | ProgressServiceOptions | Db,
  third?: ProgressServiceOptions,
): Promise<ChecklistItemView[]> {
  let userId: string | undefined;
  let projectId: string;
  let opts: ProgressServiceOptions;
  if (isDbLike(first)) {
    if (typeof second !== 'string') {
      throw new AppError('bad_request', 400);
    }
    projectId = second;
    opts = { ...normalizeOptions(third), db: first };
  } else if (typeof second === 'string') {
    userId = first;
    projectId = second;
    opts = normalizeOptions(third);
  } else {
    projectId = first;
    opts = normalizeOptions(second);
    userId = opts.userId;
  }
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, projectId, userId);
  const rows = await db
    .select()
    .from(checklistItems)
    .where(eq(checklistItems.projectId, projectRow.id))
    .orderBy(asc(checklistItems.createdAt), asc(checklistItems.itemKey));
  return rows.map(toChecklistView);
}

type ParsedChecklistArgs = {
  userId?: string;
  projectId: string;
  input: SetChecklistItemInput;
  opts: ProgressServiceOptions;
};

function parseChecklistArgs(args: unknown[]): ParsedChecklistArgs {
  const first = args[0];
  const second = args[1];
  if (isDbLike(first)) {
    if (typeof second !== 'string' || !isRecord(args[2])) {
      throw new AppError('bad_request', 400);
    }
    return {
      projectId: second,
      input: args[2] as unknown as SetChecklistItemInput,
      opts: { ...normalizeOptions(args[3]), db: first },
    };
  }
  if (typeof first !== 'string') {
    throw new AppError('bad_request', 400);
  }
  if (typeof second === 'string') {
    const third = args[2];
    if (!isRecord(third)) {
      throw new AppError('bad_request', 400);
    }
    return {
      userId: first,
      projectId: second,
      input: third as unknown as SetChecklistItemInput,
      opts: normalizeOptions(args[3]),
    };
  }
  if (isRecord(second)) {
    const opts = normalizeOptions(args[2]);
    const input = second as unknown as SetChecklistItemInput & {
      userId?: string;
    };
    return {
      userId: opts.userId ?? input.userId,
      projectId: first,
      input,
      opts,
    };
  }
  throw new AppError('bad_request', 400);
}

export async function setChecklistItem(
  projectId: string,
  input: SetChecklistItemInput,
  options?: ProgressServiceOptions,
): Promise<SetChecklistItemResult>;
export async function setChecklistItem(
  userId: string,
  projectId: string,
  input: SetChecklistItemInput,
  options?: ProgressServiceOptions,
): Promise<SetChecklistItemResult>;
export async function setChecklistItem(
  db: Db,
  projectId: string,
  input: SetChecklistItemInput,
  options?: ProgressServiceOptions,
): Promise<SetChecklistItemResult>;
export async function setChecklistItem(
  ...args: unknown[]
): Promise<SetChecklistItemResult> {
  const parsed = parseChecklistArgs(args);
  const db = parsed.opts.db ?? (await getDb());
  return withProgressMutationLock(db, () => setChecklistItemLocked(db, parsed));
}

async function setChecklistItemLocked(
  db: Db,
  parsed: ParsedChecklistArgs,
): Promise<SetChecklistItemResult> {
  const now = parsed.opts.now ?? new Date();
  const projectRow = await requireOwnedProjectRow(
    db,
    parsed.projectId,
    parsed.userId,
  );
  const input = parsed.input;
  const kind = input.kind;
  if (
    !WORKSPACE_CHECKLIST_KINDS.includes(kind as WorkspaceChecklistKind) ||
    typeof input.itemKey !== 'string' ||
    input.itemKey.trim().length === 0 ||
    typeof input.checked !== 'boolean'
  ) {
    throw new AppError('bad_request', 400);
  }
  const itemKey = input.itemKey.trim().slice(0, 200);

  let guideId: string | null;
  const requestedGuideId =
    typeof input.guideId === 'string' && input.guideId.trim().length > 0
      ? input.guideId.trim()
      : null;
  if (kind === 'safety') {
    // Safety confirmations are project-level (migration 0013) and never belong
    // to one guide version. Still refuse writes addressed to an old version.
    if (requestedGuideId) {
      const guideRow = await requireGuideRow(db, projectRow.id, requestedGuideId);
      if (projectRow.activeGuideId !== guideRow.id) {
        throw new AppError('conflict', 409, {
          code: 'guide_not_active',
          detail: 'guide_not_active',
          guideId: guideRow.id,
        });
      }
    }
    guideId = null;
  } else {
    const targetGuideId = requestedGuideId ?? projectRow.activeGuideId;
    if (!targetGuideId) {
      throw new AppError('bad_request', 400, { detail: 'guide_required' });
    }
    const guideRow = await requireGuideRow(db, projectRow.id, targetGuideId);
    if (projectRow.activeGuideId !== guideRow.id) {
      throw new AppError('conflict', 409, {
        code: 'guide_not_active',
        detail: 'guide_not_active',
        guideId: guideRow.id,
      });
    }
    guideId = guideRow.id;
  }

  const guideCondition = guideId
    ? eq(checklistItems.guideId, guideId)
    : isNull(checklistItems.guideId);
  const [existing] = await db
    .select()
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.projectId, projectRow.id),
        guideCondition,
        eq(checklistItems.kind, kind),
        eq(checklistItems.itemKey, itemKey),
      ),
    )
    .limit(1);

  const incomingTimestamp = parseTimestamp(
    input.clientUpdatedAt ?? input.updatedAt,
  );
  if (
    existing &&
    incomingTimestamp !== null &&
    existing.updatedAt.getTime() >
      incomingTimestamp + CONFLICT_TOLERANCE_MS
  ) {
    const checklist = await getChecklist(projectRow.id, { db });
    return {
      item: toChecklistView(existing),
      checklist,
      ignored: true,
      reason: 'newer_change_exists',
    };
  }

  const effectiveUpdatedAt =
    incomingTimestamp !== null ? new Date(incomingTimestamp) : now;
  let saved: typeof checklistItems.$inferSelect;
  if (existing) {
    const [updated] = await db
      .update(checklistItems)
      .set({ checked: input.checked, updatedAt: effectiveUpdatedAt })
      .where(eq(checklistItems.id, existing.id))
      .returning();
    if (!updated) {
      throw new AppError('internal', 500);
    }
    saved = updated;
  } else {
    const [inserted] = await db
      .insert(checklistItems)
      .values({
        id: crypto.randomUUID(),
        projectId: projectRow.id,
        guideId,
        kind,
        itemKey,
        checked: input.checked,
        createdAt: now,
        updatedAt: effectiveUpdatedAt,
      })
      .returning();
    if (!inserted) {
      throw new AppError('internal', 500);
    }
    saved = inserted;
  }

  const checklist = await getChecklist(projectRow.id, { db });
  return {
    item: toChecklistView(saved),
    checklist,
    ignored: false,
  };
}

export async function getStepPhotos(
  projectId: string,
  stepKey: string,
  options?: { db?: Db } | Db,
): Promise<StepPhotoView[]> {
  const opts = normalizeOptions(options);
  const db = opts.db ?? (await getDb());
  const key = stepKey.trim();
  if (!key) {
    return [];
  }
  const rows = await db
    .select({ link: projectUploads, upload: uploads })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(
      and(
        eq(projectUploads.projectId, projectId),
        eq(projectUploads.stepKey, key),
      ),
    )
    .orderBy(asc(projectUploads.createdAt), asc(projectUploads.id));
  return rows.map((row) => ({
    ...toUploadDto(row.upload),
    stepKey: row.link.stepKey,
  }));
}

export async function recordStopped(
  userId: string,
  projectId: string,
  input: { guideId?: string | null; stepKey?: string | null; reason?: string | null } = {},
  options?: { db?: Db },
): Promise<{ ok: true; type: 'stopped' }> {
  const db = options?.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, projectId, userId);
  await db.insert(projectEvents).values({
    id: crypto.randomUUID(),
    projectId: projectRow.id,
    type: 'stopped',
    data: {
      guideId: input.guideId ?? null,
      stepKey: input.stepKey ?? null,
      reason: input.reason ?? null,
    },
    createdAt: new Date(),
  });
  return { ok: true, type: 'stopped' };
}

export type { GuideView };

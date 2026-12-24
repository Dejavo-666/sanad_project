import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, ne } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  identifications,
  measurements,
  projects,
  userProfiles,
  type LocaleCode,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import {
  addProjectUploads,
  getProject,
  logEvent as logProjectEvent,
} from '@/modules/projects/service';
import type { ProjectDetailView } from '@/modules/projects/types';
import { toAiParts } from '@/modules/uploads/service';
import type { Upload } from '@/modules/uploads/types';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiPart,
  type AiStatus,
} from '@/server/ai';
import { enqueueJob, type JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
import { getStorage, type Storage } from '@/server/storage';
import {
  buildConfirmedProduct,
  formatMeasurementNumber,
  getMeasurementHowTo,
  maskResultPersonalData,
  measurementsToAttributes,
  normalizeMeasurementUnit,
  normalizeIdentificationResult,
  parseMeasurementNumber,
  sanitizeRead,
  buildSearchTermsFromResult,
  type NormalizeIdentificationInput,
} from './normalize';
import {
  buildIdentifyMatchSystemPrompt,
  buildIdentifyMatchUserParts,
  buildIdentifyReadSystemPrompt,
  buildIdentifyReadUserParts,
} from './prompts';
import {
  IDENTIFICATION_JOB_TYPE,
  IDENTIFICATION_RATE_LIMIT,
  IDENTIFICATION_RATE_WINDOW_SECONDS,
  IDENTIFY_MATCH_PURPOSE,
  IDENTIFY_READ_PURPOSE,
  confirmIdentificationBodySchema,
  identificationJobPayloadSchema,
  identificationReadSchema,
  identificationResultSchema,
  type ConfirmIdentificationBody,
  type ConfirmedProduct,
  type IdentificationAttribute,
  type IdentificationInput,
  type IdentificationJobPayload,
  type IdentificationJobResult,
  type IdentificationRead,
  type IdentificationRecordView,
  type IdentificationResult,
  type MeasurementAttributeInput,
  type MeasurementCreateBody,
  type MeasurementInput,
  type MeasurementSourceValue,
  type MeasurementView,
} from './types';

export type IdentificationServiceOptions = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
};

export type MeasurementServiceOptions = {
  db?: Db;
  locale?: LocaleCode;
};

export type GetConfirmedProductOptions = {
  db?: Db;
};

export type ConfirmIdentificationInput = NonNullable<ConfirmIdentificationBody>;

export type IdentificationRunResult = IdentificationRecordView & {
  identificationId: string;
  identification: IdentificationRecordView;
} & IdentificationResult;

export type ConfirmIdentificationResult = IdentificationRecordView & {
  identification: IdentificationRecordView;
  project: ProjectDetailView;
  confirmedProduct: ConfirmedProduct;
};

function resolveAiClient(opts: IdentificationServiceOptions, db: Db): Ai {
  if (opts.ai) {
    return opts.ai;
  }
  if (opts.db) {
    return createAi({ db });
  }
  return getAi();
}

function assertAiAvailable(opts: IdentificationServiceOptions): void {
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

function parseStoredResult(raw: unknown): IdentificationResult {
  const parsed = identificationResultSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }
  return normalizeIdentificationResult(raw, {});
}

function toIdentificationView(
  row: typeof identifications.$inferSelect,
): IdentificationRecordView {
  return {
    id: row.id,
    projectId: row.projectId,
    version: row.version,
    status: row.status,
    result: parseStoredResult(row.result),
    confirmedByUserAt: row.confirmedByUserAt
      ? row.confirmedByUserAt.toISOString()
      : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function loadMeasurementRows(
  db: Db,
  projectId: string,
): Promise<Array<typeof measurements.$inferSelect>> {
  return db
    .select()
    .from(measurements)
    .where(eq(measurements.projectId, projectId))
    .orderBy(asc(measurements.createdAt), asc(measurements.id));
}

function toMeasurementView(
  row: typeof measurements.$inferSelect,
  locale: LocaleCode,
): MeasurementView {
  const howTo = getMeasurementHowTo(row.name, locale, row.unit);
  return {
    id: row.id,
    projectId: row.projectId,
    name: row.name,
    value: row.value,
    unit: row.unit,
    source: row.source,
    howTo,
    howToMeasure: howTo,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const TRAILING_UNIT_RE = new RegExp(
  `(?<=[\\d\\s])(?:${[
    // Arabic prefixed forms come before their short bases so the longest wins.
    'كيلوفولت',
    'كيلو فولت',
    'ملي فولت',
    'مللي فولت',
    'ميلي فولت',
    'كيلوواط',
    'كيلووات',
    'كيلو واط',
    'كيلو وات',
    'كيلوباسكال',
    'كيلو باسكال',
    'ملي أمبير',
    'مللي أمبير',
    'ملي امبير',
    'مللي امبير',
    'kilovolts?',
    'millivolts?',
    'volts?',
    'kilowatts?',
    'milliwatts?',
    'watts?',
    'milliamps?',
    'milliamperes?',
    'amperes?',
    'amps?',
    'kilopascals?',
    'megapascals?',
    'pascals?',
    'ohms?',
    'degrees?\\s*(?:celsius|fahrenheit)?',
    'celsius',
    'fahrenheit',
    '°\\s*[CF]',
    'º\\s*[CF]',
    '℃',
    '℉',
    'kV',
    'mV',
    'V',
    'kW',
    'mW',
    'W',
    'mA',
    'A',
    'kPa',
    'MPa',
    'Pa',
    'kΩ',
    'MΩ',
    'Ω',
    'millimet(?:er|re)s?',
    'centimet(?:er|re)s?',
    'met(?:er|re)s?',
    'inches?',
    'inch',
    'feet',
    'mm²',
    'mm2',
    'm³/h',
    'm3/h',
    'Nm',
    'mm',
    'cm',
    'm',
    'in',
    'ft',
    'bar',
    'psi',
    'L/min',
    'lpm',
    'gpm',
    'mL',
    'ml',
    'L',
    'kg',
    'g',
    'mg',
    'Hz',
    'rpm',
    'µF',
    'μF',
    'uF',
    'nF',
    'pF',
    'ملم',
    'مم',
    'سم',
    'متر',
    'بوصة',
    'إنش',
    'انش',
    'فولت',
    'أمبير',
    'امبير',
    'واط',
    'وات',
    'بار',
    'باسكال',
    'لتر',
    'مل',
    'كجم',
    'كغ',
    'غرام',
    'درجة',
    'هيرتز',
  ].join('|')})\\s*$`,
  'iu',
);

function extractTrailingUnit(value: string): string {
  // NFKC turns full-width digits and letters (３２ ｍｍ) into ASCII first.
  const normalized = value
    .normalize('NFKC')
    .replace(/[٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - '٠'.charCodeAt(0)),
    )
    .replace(/[۰-۹]/g, (digit) =>
      String(digit.charCodeAt(0) - '۰'.charCodeAt(0)),
    )
    .replace(/\u066b/g, '.')
    // One plain space between words, so "كيلو\u00a0فولت" or "كيلو  فولت"
    // still matches the prefixed unit instead of the bare base unit.
    .replace(/\s+/g, ' ')
    .trim();
  const match = TRAILING_UNIT_RE.exec(normalized);
  return match ? normalizeMeasurementUnit(match[0].trim()) : '';
}

export async function listMeasurements(
  projectId: string,
  opts?: MeasurementServiceOptions,
): Promise<MeasurementView[]>;
export async function listMeasurements(
  userId: string,
  projectId: string,
  opts?: MeasurementServiceOptions,
): Promise<MeasurementView[]>;
export async function listMeasurements(
  first: string,
  second?: string | MeasurementServiceOptions,
  third?: MeasurementServiceOptions,
): Promise<MeasurementView[]> {
  let projectId: string;
  let userId: string | null = null;
  let opts: MeasurementServiceOptions = {};

  if (typeof second === 'string') {
    userId = first;
    projectId = second;
    opts = third ?? {};
  } else {
    projectId = first;
    opts = second ?? {};
  }

  const db = opts.db ?? (await getDb());
  if (userId !== null) {
    await requireOwnedProjectRow(db, userId, projectId);
  }
  const rows = await loadMeasurementRows(db, projectId);
  return rows.map((row) => toMeasurementView(row, opts.locale ?? 'en'));
}

export async function addMeasurement(
  userId: string,
  projectId: string,
  input: MeasurementInput,
  opts: MeasurementServiceOptions = {},
): Promise<MeasurementView> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);

  const name = String(input.name ?? '').trim().slice(0, 120);
  if (!name) {
    throw new AppError('bad_request', 400, { detail: 'measurement_name_required' });
  }
  const numeric = parseMeasurementNumber(input.value);
  if (numeric === null) {
    throw new AppError('bad_request', 400, { detail: 'invalid_measurement_value' });
  }

  const rawUnit = String(input.unit ?? '').trim();
  const inferredUnit =
    rawUnit.length === 0 && typeof input.value === 'string'
      ? extractTrailingUnit(input.value)
      : '';
  const unit = normalizeMeasurementUnit(rawUnit || inferredUnit);
  if (!unit) {
    throw new AppError('bad_request', 400, { detail: 'measurement_unit_required' });
  }

  const source: MeasurementSourceValue = input.source === 'photo' ? 'photo' : 'user';
  const id = crypto.randomUUID();
  const now = new Date();
  const [inserted] = await db
    .insert(measurements)
    .values({
      id,
      projectId,
      name,
      value: numeric,
      unit,
      source,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) {
    throw new AppError('internal', 500);
  }

  await db
    .update(projects)
    .set({ updatedAt: now })
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));

  logEvent('info', 'identification.measurement_added', {
    projectId,
    measurementId: id,
    source,
  });

  return toMeasurementView(inserted, opts.locale ?? 'en');
}

export const createMeasurement = addMeasurement;

export async function deleteMeasurement(
  userId: string,
  projectId: string,
  measurementId: string,
  opts: { db?: Db } = {},
): Promise<{ deleted: true; id: string }> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);

  const [row] = await db
    .select({ id: measurements.id })
    .from(measurements)
    .where(
      and(
        eq(measurements.id, measurementId),
        eq(measurements.projectId, projectId),
      ),
    )
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }

  await db
    .delete(measurements)
    .where(
      and(
        eq(measurements.id, measurementId),
        eq(measurements.projectId, projectId),
      ),
    );
  logEvent('info', 'identification.measurement_deleted', {
    projectId,
    measurementId,
  });
  return { deleted: true, id: measurementId };
}

export const removeMeasurement = deleteMeasurement;

type ResolvedIdentifyInputs = {
  project: ProjectDetailView;
  row: typeof projects.$inferSelect;
  fileUploads: Upload[];
  fileUploadIds: string[];
  userText: string;
  measurements: MeasurementAttributeInput[];
  locale: LocaleCode;
  photoCount: number;
};

async function resolveIdentifyInputs(
  userId: string,
  projectId: string,
  input: IdentificationInput,
  opts: IdentificationServiceOptions,
): Promise<ResolvedIdentifyInputs> {
  const db = opts.db ?? (await getDb());
  const row = await requireOwnedProjectRow(db, userId, projectId);

  const uploadIds = Array.from(
    new Set(
      (input.uploadIds ?? [])
        .map((id) => id.trim())
        .filter((id) => id.length > 0),
    ),
  );
  if (uploadIds.length > 0) {
    await addProjectUploads(userId, projectId, uploadIds, { db });
  }

  const project = await getProject(userId, projectId, {
    db,
    storage: opts.storage,
  });

  const images = project.uploads.filter((upload) => upload.kind === 'image');
  const imagesAndAudio = project.uploads.filter(
    (upload) => upload.kind === 'image' || upload.kind === 'audio',
  );
  const fileUploads =
    imagesAndAudio.length > 0 ? imagesAndAudio : project.uploads;
  const fileUploadIds = fileUploads.map((upload) => upload.id);

  const goal = (project.goal ?? '').trim();
  const extra = (input.text ?? '').trim();
  const combinedText =
    extra.length > 0 && extra !== goal
      ? goal.length > 0
        ? `${goal}\n${extra}`
        : extra
      : goal;
  const userText = combinedText.slice(0, 5000);

  const measurementRows = await loadMeasurementRows(db, projectId);
  const measurementInputs: MeasurementAttributeInput[] = measurementRows.map(
    (measurement) => ({
      id: measurement.id,
      name: measurement.name,
      value: measurement.value,
      unit: measurement.unit,
      source: measurement.source,
      createdAt: measurement.createdAt,
      updatedAt: measurement.updatedAt,
    }),
  );

  return {
    project,
    row,
    fileUploads,
    fileUploadIds,
    userText,
    measurements: measurementInputs,
    locale: input.locale === 'ar' ? 'ar' : 'en',
    photoCount: images.length,
  };
}

type ExecuteIdentificationArgs = {
  userId: string;
  payload: IdentificationJobPayload;
  opts: IdentificationServiceOptions;
  setProgress: (pct: number, stageKey: string) => Promise<void>;
};

async function executeIdentification(
  args: ExecuteIdentificationArgs,
): Promise<IdentificationRecordView> {
  const db = args.opts.db ?? (await getDb());
  const storage = args.opts.storage ?? getStorage();
  const ai = resolveAiClient(args.opts, db);

  const inputs = await resolveIdentifyInputs(
    args.userId,
    args.payload.projectId,
    {
      text: args.payload.text,
      uploadIds: args.payload.uploadIds,
      locale: args.payload.locale,
    },
    { ...args.opts, db, storage },
  );

  await args.setProgress(10, 'readingLabel');

  let fileParts: AiPart[] = [];
  if (inputs.fileUploadIds.length > 0) {
    fileParts = await toAiParts(args.userId, inputs.fileUploadIds, {
      db,
      storage,
    });
  }
  const imageParts = fileParts.filter((part) => part.kind === 'image');

  const readRaw = await ai.generate(
    {
      userId: args.userId,
      purpose: IDENTIFY_READ_PURPOSE,
      projectId: inputs.project.id,
    },
    {
      schema: identificationReadSchema,
      system: buildIdentifyReadSystemPrompt(inputs.locale),
      parts: buildIdentifyReadUserParts(imageParts),
      tier: 'main',
      maxOutputTokens: 2048,
    },
  );
  const read: IdentificationRead = sanitizeRead(readRaw, inputs.photoCount);

  await args.setProgress(50, 'matchingItem');
  const [profileRow] = await db
    .select({ country: userProfiles.country })
    .from(userProfiles)
    .where(eq(userProfiles.userId, args.userId))
    .limit(1);
  const country =
    profileRow?.country && profileRow.country.trim().length > 0
      ? profileRow.country.trim().toUpperCase()
      : null;

  const matchParts = buildIdentifyMatchUserParts(
    {
      read,
      userText: inputs.userText,
      measurements: inputs.measurements,
      locale: inputs.locale,
      photoCount: inputs.photoCount,
      country,
    },
    fileParts,
  );

  const matchRaw = await ai.generate(
    {
      userId: args.userId,
      purpose: IDENTIFY_MATCH_PURPOSE,
      projectId: inputs.project.id,
    },
    {
      schema: identificationResultSchema,
      system: buildIdentifyMatchSystemPrompt({ locale: inputs.locale }),
      parts: matchParts,
      tier: 'main',
      maxOutputTokens: 4096,
    },
  );

  await args.setProgress(80, 'checkingResult');

  const normalizeInput: NormalizeIdentificationInput = {
    read,
    locale: inputs.locale,
    categorySlug: inputs.row.categorySlug,
    itemType: matchRaw.itemType,
    measurements: inputs.measurements,
    photoCount: inputs.photoCount,
  };
  const normalized = normalizeIdentificationResult(matchRaw, normalizeInput);

  await args.setProgress(90, 'savingResult');

  const [latest] = await db
    .select({ version: identifications.version })
    .from(identifications)
    .where(eq(identifications.projectId, inputs.project.id))
    .orderBy(desc(identifications.version))
    .limit(1);
  const version = (latest?.version ?? 0) + 1;
  const id = crypto.randomUUID();
  const now = new Date();

  await db.insert(identifications).values({
    id,
    projectId: inputs.project.id,
    version,
    result: normalized as unknown as Record<string, unknown>,
    status: 'proposed',
    confirmedByUserAt: null,
    createdAt: now,
    updatedAt: now,
  });

  if (inputs.row.status === 'draft') {
    await db
      .update(projects)
      .set({ status: 'identifying', updatedAt: now })
      .where(
        and(
          eq(projects.id, inputs.project.id),
          eq(projects.userId, args.userId),
        ),
      );
  }

  try {
    await logProjectEvent(
      inputs.project.id,
      'identification_proposed',
      { identificationId: id, version },
      { db },
    );
  } catch (error) {
    logEvent('warn', 'identification.event_failed', {
      projectId: inputs.project.id,
      reason: isAppError(error) ? error.code : 'unknown',
    });
  }

  await args.setProgress(100, 'done');

  return {
    id,
    projectId: inputs.project.id,
    version,
    status: 'proposed',
    result: normalized,
    confirmedByUserAt: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
}

function isServiceOptions(value: unknown): value is IdentificationServiceOptions & {
  text?: unknown;
  uploadIds?: unknown;
  locale?: unknown;
} {
  return (
    typeof value === 'object' &&
    value !== null &&
    ('db' in value ||
      'storage' in value ||
      'ai' in value ||
      'aiStatusOverride' in value)
  );
}

function splitInputAndOptions(
  inputOrOptions: IdentificationInput | IdentificationServiceOptions | undefined,
  maybeOptions: IdentificationServiceOptions | undefined,
): { input: IdentificationInput; opts: IdentificationServiceOptions } {
  if (maybeOptions !== undefined) {
    return {
      input: (inputOrOptions as IdentificationInput | undefined) ?? {},
      opts: maybeOptions,
    };
  }
  if (isServiceOptions(inputOrOptions)) {
    const record = inputOrOptions;
    return {
      input: {
        text:
          typeof record.text === 'string' ? record.text : undefined,
        uploadIds: Array.isArray(record.uploadIds)
          ? record.uploadIds.filter(
              (item): item is string => typeof item === 'string',
            )
          : undefined,
        locale:
          record.locale === 'ar'
            ? 'ar'
            : record.locale === 'en'
              ? 'en'
              : undefined,
      },
      opts: record,
    };
  }
  return {
    input: (inputOrOptions as IdentificationInput | undefined) ?? {},
    opts: {},
  };
}

export function getIdentificationRateLimitKey(userId: string): string {
  return getUserRateLimitKey('identification', userId);
}

export async function startIdentification(
  userId: string,
  projectId: string,
  input: IdentificationInput = {},
  opts: IdentificationServiceOptions = {},
): Promise<{ jobId: string }> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);
  await enforceRateLimit(
    getIdentificationRateLimitKey(userId),
    IDENTIFICATION_RATE_LIMIT,
    IDENTIFICATION_RATE_WINDOW_SECONDS,
    { db },
  );
  assertAiAvailable(opts);

  const uploadIds = Array.from(
    new Set(
      (input.uploadIds ?? [])
        .map((id) => id.trim())
        .filter((id) => id.length > 0),
    ),
  );
  if (uploadIds.length > 0) {
    await addProjectUploads(userId, projectId, uploadIds, { db });
  }

  const payload: IdentificationJobPayload = {
    projectId,
    locale: input.locale === 'ar' ? 'ar' : 'en',
    text: input.text?.trim().slice(0, 5000) || undefined,
    uploadIds: uploadIds.length > 0 ? uploadIds : undefined,
  };

  const jobId = await enqueueJob(
    IDENTIFICATION_JOB_TYPE,
    userId,
    payload,
    {
      dedupeKey: `identification:${projectId}`,
      projectId,
      db,
    },
  );
  return { jobId };
}

export async function runIdentificationJob(
  payload: IdentificationJobPayload,
  handle: JobHandle,
  opts: IdentificationServiceOptions = {},
): Promise<IdentificationJobResult> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();
  const parsedPayload = identificationJobPayloadSchema.parse(payload);

  const view = await executeIdentification({
    userId: handle.userId,
    payload: parsedPayload,
    opts: { ...opts, db, storage },
    setProgress: (pct, stageKey) => handle.setProgress(pct, stageKey),
  });

  return {
    identificationId: view.id,
    projectId: view.projectId,
    version: view.version,
    status: view.status,
    result: maskResultPersonalData(view.result),
  };
}

export async function runIdentification(
  userId: string,
  projectId: string,
  input?: IdentificationInput,
  opts?: IdentificationServiceOptions,
): Promise<IdentificationRunResult>;
export async function runIdentification(
  payload: IdentificationJobPayload,
  handle: JobHandle,
  opts?: IdentificationServiceOptions,
): Promise<IdentificationJobResult>;
export async function runIdentification(
  userIdOrPayload: string | IdentificationJobPayload,
  projectIdOrHandle?: string | JobHandle,
  inputOrOpts?:
    | IdentificationInput
    | IdentificationServiceOptions,
  maybeOpts?: IdentificationServiceOptions,
): Promise<IdentificationRunResult | IdentificationJobResult> {
  if (typeof userIdOrPayload !== 'string') {
    const handle = projectIdOrHandle as JobHandle;
    const opts = (inputOrOpts as IdentificationServiceOptions | undefined) ?? {};
    return runIdentificationJob(userIdOrPayload, handle, opts);
  }

  const userId = userIdOrPayload;
  const projectId = String(projectIdOrHandle ?? '');
  const { input, opts } = splitInputAndOptions(inputOrOpts, maybeOpts);
  const db = opts.db ?? (await getDb());
  assertAiAvailable(opts);

  const view = await executeIdentification({
    userId,
    payload: {
      projectId,
      locale: input.locale === 'ar' ? 'ar' : 'en',
      text: input.text?.trim().slice(0, 5000) || undefined,
      uploadIds:
        input.uploadIds && input.uploadIds.length > 0
          ? Array.from(new Set(input.uploadIds))
          : undefined,
    },
    opts: { ...opts, db },
    setProgress: async () => {},
  });

  return {
    ...view,
    ...view.result,
    identificationId: view.id,
    identification: view,
    result: view.result,
  };
}

export async function getLatestIdentification(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<IdentificationRecordView | null> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);

  const [row] = await db
    .select()
    .from(identifications)
    .where(eq(identifications.projectId, projectId))
    .orderBy(desc(identifications.version))
    .limit(1);
  return row ? toIdentificationView(row) : null;
}

export const getCurrentIdentification = getLatestIdentification;

export async function getIdentification(
  userId: string,
  projectId: string,
  identificationId: string,
  opts: { db?: Db } = {},
): Promise<IdentificationRecordView> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);

  const [row] = await db
    .select()
    .from(identifications)
    .where(
      and(
        eq(identifications.id, identificationId),
        eq(identifications.projectId, projectId),
      ),
    )
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return toIdentificationView(row);
}

export async function listIdentifications(
  userId: string,
  projectId: string,
  opts: { db?: Db; maskPersonal?: boolean } = {},
): Promise<IdentificationRecordView[]> {
  const db = opts.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);

  const rows = await db
    .select()
    .from(identifications)
    .where(eq(identifications.projectId, projectId))
    .orderBy(desc(identifications.version));

  return rows.map((row) => {
    const view = toIdentificationView(row);
    return opts.maskPersonal === false
      ? view
      : {
          ...view,
          result: maskResultPersonalData(view.result),
        };
  });
}

export const listIdentificationVersions = listIdentifications;

export function applyAttributeCorrections(
  result: IdentificationResult,
  corrections: readonly {
    key?: IdentificationAttribute['key'];
    label?: string;
    value: string;
  }[],
): IdentificationResult {
  if (corrections.length === 0) {
    return result;
  }
  const attributes = result.attributes.map((attribute) => ({ ...attribute }));

  for (const correction of corrections) {
    const value = String(correction.value ?? '').trim().slice(0, 2000);
    if (!value) {
      continue;
    }
    const key = correction.key;
    const label = correction.label?.trim();
    const lower = label?.toLowerCase();
    let index = -1;
    if (key && lower) {
      index = attributes.findIndex(
        (attribute) =>
          attribute.key === key &&
          attribute.label.trim().toLowerCase() === lower,
      );
    }
    if (index < 0 && key) {
      index = attributes.findIndex((attribute) => attribute.key === key);
    }
    if (index < 0 && lower) {
      index = attributes.findIndex(
        (attribute) =>
          attribute.label.trim().toLowerCase() === lower ||
          attribute.key === lower,
      );
    }
    if (index >= 0) {
      const existing = attributes[index];
      if (!existing) {
        continue;
      }
      const corrected: IdentificationAttribute = {
        ...existing,
        ...(label ? { label: label.slice(0, 500) } : {}),
        value,
        confidence: 90,
        basis: 'user_said',
        evidence: 'Corrected by you',
      };
      delete corrected.uploadIndex;
      delete corrected.estimate;
      attributes[index] = corrected;
    } else if (key) {
      attributes.push({
        key,
        label: (label ?? key).slice(0, 500),
        value,
        confidence: 90,
        basis: 'user_said',
        evidence: 'Corrected by you',
      });
    }
  }

  return {
    ...result,
    attributes,
  };
}

export async function confirmIdentification(
  userId: string,
  projectId: string,
  identificationId: string,
  input: ConfirmIdentificationInput = {},
  opts: { db?: Db } = {},
): Promise<ConfirmIdentificationResult> {
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);

  const [row] = await db
    .select()
    .from(identifications)
    .where(
      and(
        eq(identifications.id, identificationId),
        eq(identifications.projectId, projectId),
      ),
    )
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }

  const parsedInput = confirmIdentificationBodySchema.parse(input ?? {}) ?? {};
  const correctionList = [
    ...(parsedInput.attributes ?? []),
    ...(parsedInput.editedAttributes ?? []),
    ...(parsedInput.corrections ?? []),
  ];
  let result = parseStoredResult(row.result);
  result = applyAttributeCorrections(result, correctionList);

  const selectedName =
    parsedInput.candidateName?.trim() ||
    parsedInput.selectedCandidate?.trim() ||
    (typeof parsedInput.candidateIndex === 'number'
      ? result.candidates[parsedInput.candidateIndex]?.name
      : undefined);
  if (selectedName && selectedName.length > 0) {
    result.selectedCandidate = selectedName.slice(0, 500);
  }

  const confirmedFlag =
    parsedInput.confirmedWithDoubt === true ||
    parsedInput.confirmAnyway === true ||
    parsedInput.doubt === true;
  const uncertain = result.enoughToProceed === false;
  if (uncertain && !confirmedFlag) {
    throw new AppError('conflict', 409, {
      detail: 'doubt_confirmation_required',
      requiresDoubtConfirmation: true,
    });
  }
  result.confirmedWithDoubt = confirmedFlag || uncertain;

  const now = new Date();
  const [updatedRow] = await db
    .update(identifications)
    .set({
      result: result as unknown as Record<string, unknown>,
      status: 'confirmed',
      confirmedByUserAt: now,
      updatedAt: now,
    })
    .where(
      and(
        eq(identifications.id, identificationId),
        eq(identifications.projectId, projectId),
      ),
    )
    .returning();
  if (!updatedRow) {
    throw new AppError('not_found', 404);
  }

  await db
    .update(identifications)
    .set({ status: 'rejected', updatedAt: now })
    .where(
      and(
        eq(identifications.projectId, projectId),
        eq(identifications.status, 'confirmed'),
        ne(identifications.id, identificationId),
      ),
    );

  await db
    .update(projects)
    .set({
      confirmedIdentificationId: identificationId,
      status: 'ready',
      updatedAt: now,
    })
    .where(
      and(eq(projects.id, projectId), eq(projects.userId, userId)),
    );

  await logProjectEvent(
    projectId,
    'identification_confirmed',
    {
      identificationId,
      version: row.version,
      confirmedWithDoubt: result.confirmedWithDoubt,
    },
    { db },
  );

  const [refreshedRow] = await db
    .select()
    .from(identifications)
    .where(eq(identifications.id, identificationId))
    .limit(1);
  const view = refreshedRow
    ? toIdentificationView(refreshedRow)
    : {
        id: identificationId,
        projectId,
        version: row.version,
        status: 'confirmed' as const,
        result,
        confirmedByUserAt: now.toISOString(),
        createdAt: row.createdAt.toISOString(),
        updatedAt: now.toISOString(),
      };

  const project = await getProject(userId, projectRow.id, { db });

  return {
    ...view,
    identification: view,
    project,
    confirmedProduct: buildConfirmedProduct(result),
  };
}

export async function getConfirmedProduct(
  projectId: string,
  opts?: GetConfirmedProductOptions,
): Promise<ConfirmedProduct | null>;
export async function getConfirmedProduct(
  db: Db,
  projectId: string,
): Promise<ConfirmedProduct | null>;
export async function getConfirmedProduct(
  userId: string,
  projectId: string,
  opts?: GetConfirmedProductOptions,
): Promise<ConfirmedProduct | null>;
export async function getConfirmedProduct(
  first: string | Db,
  second?: string | GetConfirmedProductOptions,
  third?: GetConfirmedProductOptions,
): Promise<ConfirmedProduct | null> {
  let userId: string | null = null;
  let projectId: string;
  let opts: GetConfirmedProductOptions;

  if (typeof first !== 'string') {
    projectId = typeof second === 'string' ? second : '';
    opts = { db: first };
  } else if (typeof second === 'string') {
    userId = first;
    projectId = second;
    opts = third ?? {};
  } else {
    projectId = first;
    opts = second ?? {};
  }

  const db = opts.db ?? (await getDb());
  const [projectRow] = await db
    .select({
      id: projects.id,
      confirmedIdentificationId: projects.confirmedIdentificationId,
    })
    .from(projects)
    .where(
      userId !== null
        ? and(eq(projects.id, projectId), eq(projects.userId, userId))
        : eq(projects.id, projectId),
    )
    .limit(1);

  if (!projectRow || !projectRow.confirmedIdentificationId) {
    return null;
  }

  const [row] = await db
    .select()
    .from(identifications)
    .where(
      and(
        eq(identifications.id, projectRow.confirmedIdentificationId),
        eq(identifications.projectId, projectId),
        eq(identifications.status, 'confirmed'),
      ),
    )
    .limit(1);
  if (!row) {
    return null;
  }

  const result = parseStoredResult(row.result);
  return buildConfirmedProduct(result);
}

export async function getIdentificationProjectState(
  userId: string,
  projectId: string,
  opts: { db?: Db; locale?: LocaleCode } = {},
): Promise<{
  latest: IdentificationRecordView | null;
  versions: IdentificationRecordView[];
  measurements: MeasurementView[];
  confirmedId: string | null;
}> {
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const [latest, versions, measurementList] = await Promise.all([
    getLatestIdentification(userId, projectId, { db }),
    listIdentifications(userId, projectId, { db }),
    listMeasurements(userId, projectId, {
      db,
      locale: opts.locale ?? 'en',
    }),
  ]);
  return {
    latest,
    versions,
    measurements: measurementList,
    confirmedId: projectRow.confirmedIdentificationId,
  };
}

export function buildMeasurementAttributes(
  measurements: readonly (MeasurementInput & { source?: MeasurementSourceValue })[],
  locale: LocaleCode = 'en',
): IdentificationAttribute[] {
  return measurementsToAttributes(measurements, locale);
}

export function formatMeasurement(
  value: number,
  unit: string,
): string {
  const normalizedUnit = normalizeMeasurementUnit(unit);
  const formatted = formatMeasurementNumber(value);
  return normalizedUnit ? `${formatted} ${normalizedUnit}` : formatted;
}

export function getSearchTermsForProject(
  userId: string,
  projectId: string,
  opts?: GetConfirmedProductOptions,
): Promise<string[] | null> {
  return getConfirmedProduct(userId, projectId, opts).then((product) =>
    product ? product.searchTerms : null,
  );
}

export { buildSearchTermsFromResult };

export async function addMeasurementFromBody(
  userId: string,
  projectId: string,
  body: MeasurementCreateBody,
  opts: MeasurementServiceOptions = {},
): Promise<MeasurementView> {
  return addMeasurement(
    userId,
    projectId,
    {
      name: body.name,
      value: body.value,
      unit: body.unit ?? '',
      source: body.source,
    },
    opts,
  );
}

export async function deleteMeasurementFromBody(
  userId: string,
  projectId: string,
  rawId: string,
  opts: { db?: Db } = {},
): Promise<{ deleted: true; id: string }> {
  return deleteMeasurement(userId, projectId, rawId.trim(), opts);
}

export type { IdentificationRecordView };

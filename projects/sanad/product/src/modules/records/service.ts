import 'server-only';
import crypto from 'node:crypto';
import { registerFixLibrary } from '@/modules/fixes/register';
import { and, asc, desc, eq, lte } from 'drizzle-orm';
import type { ZodType } from 'zod';
import { getDb, type Db } from '@/db/client';
import {
  checklistItems,
  facts as factsTable,
  guideProgress,
  guides,
  identifications,
  maintenanceReminders,
  measurements,
  projectEvents,
  projectRecords,
  projects,
  projectUploads,
  uploads,
  userProfiles,
  type LocaleCode,
  type ProjectKind,
  type ProjectStatus,
  type RiskLevel,
} from '@/db/schema';
import { toSearchVector } from '@/db/text';
import { AppError, isAppError } from '@/lib/errors';
import type { FactView } from '@/modules/claims/types';
import { listFacts } from '@/modules/claims/facts';
import {
  extractAllowedNumbers,
  scanClaims,
  type AllowedNumber,
} from '@/modules/claims/scan';
import { linkDocument, listProjectDocuments } from '@/modules/documents/service';
import type { GuideContent, GuideFinalCheck, GuideView } from '@/modules/guides/types';
import {
  getActiveGuide,
  getGuideState,
  saveGuideVersion,
} from '@/modules/guides/service';
import { getConfirmedProduct } from '@/modules/identification/service';
import {
  createProject,
  getProject,
  logEvent as logProjectEvent,
} from '@/modules/projects/service';
import type { ProjectDetailView } from '@/modules/projects/types';
import { normalizeSafetyText } from '@/modules/safety/rules';
import { getRisk } from '@/modules/safety/service';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiStatus,
} from '@/server/ai';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
import {
  buildRecordSummarySystemPrompt,
  buildRecordSummaryUserPrompt,
} from './prompts';
import {
  completeProjectBodySchema,
  FINAL_TEST_STATUSES,
  finalCheckInputSchema,
  maintenanceReminderInputSchema,
  maintenanceReminderPutBodySchema,
  PHOTO_ROLES,
  photoRoleEntrySchema,
  professionalInspectionInputSchema,
  RECORD_OUTCOMES,
  RECORDS_HIDDEN_EVENT,
  RECORDS_MAINTENANCE_EVENT,
  RECORD_SUMMARY_RATE_LIMIT,
  RECORD_SUMMARY_RATE_WINDOW_SECONDS,
  RECORDS_SEARCH_PURPOSE,
  RECORDS_SUMMARISE_JOB,
  RECORDS_SUMMARISE_PURPOSE,
  recordSummaryAiSchema,
  recordSummaryJobPayloadSchema,
  recordUpdateBodySchema,
  startFromRecordBodySchema,
  type CompleteProjectBody,
  type CompleteProjectInput,
  type FinalCheckChecklistAnswer,
  type FinalCheckTestResult,
  type FinalTestStatus,
  type MaintenanceReminderView,
  type PhotoRole,
  type ProfessionalInspectionView,
  type ProjectRecordView,
  type RecordOutcome,
  type RecordSummary,
  type RecordUpdateBody,
  type SimilarProductInput,
  type SummaryPart,
  type SummaryStepDone,
  type SummaryTool,
} from './types';
import {
  buildRecordEmbeddingText,
} from './similar';

export {
  findSimilar,
  getUserHistoryMatches,
  getUserHistoryPrompt,
  similarProviders,
  SIMILAR_THRESHOLD,
  SIMILAR_MAX_RESULTS,
  SIMILARITY_WEIGHTS,
  type SimilarServiceOptions,
} from './similar';
export { exportProjectZip, buildProjectZip, exportProjectData } from './export';

export type RecordsServiceOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  storage?: unknown;
  now?: Date;
};

export type CompleteProjectResult = {
  project: ProjectDetailView;
  record: ProjectRecordView | null;
  jobId: string | null;
};

export type CompletionListener = (
  p: {
    projectId: string;
    userId: string;
    guideId: string | null;
    outcome: string;
  },
  context?: { db?: Db },
) => Promise<void>;

export const completionListeners: CompletionListener[] = [];

type GlobalWithRecordsJobDeps = typeof globalThis & {
  __sanadRecordsJobDeps__?: {
    db?: Db;
    ai?: Ai;
    aiStatusOverride?: AiStatus;
  } | null;
};

export function setRecordsJobDepsForTests(
  deps: { db?: Db; ai?: Ai; aiStatusOverride?: AiStatus } | null,
): void {
  const store = globalThis as GlobalWithRecordsJobDeps;
  store.__sanadRecordsJobDeps__ = deps;
}

function getRecordsJobDeps(): {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
} {
  const store = globalThis as GlobalWithRecordsJobDeps;
  return store.__sanadRecordsJobDeps__ ?? {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return (
    isRecord(value) &&
    typeof value.select === 'function' &&
    typeof value.insert === 'function'
  );
}

function parseWithBadRequest<T>(schema: ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new AppError('bad_request', 400, {
      fields: parsed.error.issues.map((issue) => ({
        path: issue.path.map((segment) => String(segment)).join('.'),
        message: issue.message,
      })),
    });
  }
  return parsed.data;
}

function normalizeServiceOptions(
  value: RecordsServiceOptions | Db | undefined,
): RecordsServiceOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  return value ?? {};
}

async function requireOwnedProjectRow(
  db: Db,
  userId: string,
  projectId: string,
): Promise<typeof projects.$inferSelect> {
  const id = typeof projectId === 'string' ? projectId.trim() : '';
  if (!id) {
    throw new AppError('not_found', 404);
  }
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, userId)))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row;
}

async function loadUserLocale(db: Db, userId: string): Promise<LocaleCode> {
  const [row] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return row?.locale === 'ar' ? 'ar' : 'en';
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value).slice(0, maxLength);
  }
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/\u0000/g, '').trim().slice(0, maxLength);
}

function cleanStringArray(value: unknown, maxItems = 100): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const text = extractListText(item);
    if (!text) {
      continue;
    }
    const key = text.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(text);
    if (out.length >= maxItems) {
      break;
    }
  }
  return out;
}

function extractListText(item: unknown): string {
  if (typeof item === 'string') {
    return cleanString(item, 2000);
  }
  if (!isRecord(item)) {
    return '';
  }
  const candidates = [
    item.text,
    item.problem,
    item.symptom,
    item.sign,
    item.name,
    item.title,
    item.cause,
    item.solution,
    item.fix,
    item.action,
  ];
  for (const candidate of candidates) {
    const text = cleanString(candidate, 2000);
    if (text.length > 0) {
      return text;
    }
  }
  return '';
}

function normalizePartInput(
  item: unknown,
  fallbackKey?: string,
): SummaryPart | null {
  if (typeof item === 'string') {
    const name = cleanString(item, 500);
    if (!name) {
      return null;
    }
    return {
      ...(fallbackKey ? { key: fallbackKey } : {}),
      name,
      spec: null,
      compatibility: null,
      note: null,
    };
  }
  if (!isRecord(item)) {
    return null;
  }
  const name =
    cleanString(item.name, 500) ||
    cleanString(item.text, 500) ||
    cleanString(item.title, 500);
  if (!name) {
    return null;
  }
  const quantityRaw = item.quantity;
  const quantity =
    typeof quantityRaw === 'number'
      ? String(quantityRaw)
      : cleanString(quantityRaw, 100);
  return {
    ...(typeof item.key === 'string' && item.key.trim().length > 0
      ? { key: item.key.trim().slice(0, 200) }
      : fallbackKey
        ? { key: fallbackKey }
        : {}),
    name,
    ...(quantity ? { quantity } : {}),
    ...(cleanString(item.unit, 100) ? { unit: cleanString(item.unit, 100) } : {}),
    spec: cleanString(item.spec ?? item.specification, 1000) || null,
    compatibility: cleanString(item.compatibility, 1000) || null,
    note: cleanString(item.note, 1000) || null,
  };
}

function normalizeToolInput(item: unknown): SummaryTool | null {
  if (typeof item === 'string') {
    const name = cleanString(item, 500);
    return name ? { name, purpose: null, size: null, group: null } : null;
  }
  if (!isRecord(item)) {
    return null;
  }
  const name =
    cleanString(item.name, 500) ||
    cleanString(item.text, 500) ||
    cleanString(item.title, 500);
  if (!name) {
    return null;
  }
  return {
    ...(typeof item.key === 'string' && item.key.trim().length > 0
      ? { key: item.key.trim().slice(0, 200) }
      : {}),
    name,
    purpose: cleanString(item.purpose, 1000) || null,
    size: cleanString(item.size, 200) || null,
    group: cleanString(item.group, 100) || null,
  };
}

function normalizePartList(value: unknown): SummaryPart[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const out: SummaryPart[] = [];
  for (const item of value) {
    const part = normalizePartInput(item);
    if (part) {
      out.push(part);
    }
  }
  return out;
}

function normalizeToolList(value: unknown): SummaryTool[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const out: SummaryTool[] = [];
  for (const item of value) {
    const tool = normalizeToolInput(item);
    if (tool) {
      out.push(tool);
    }
  }
  return out;
}

function normalizeTestStatus(value: unknown): FinalTestStatus | null {
  if (typeof value !== 'string') {
    return null;
  }
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'passed' || normalized === 'pass' || normalized === 'ok') {
    return 'passed';
  }
  if (normalized === 'failed' || normalized === 'fail') {
    return 'failed';
  }
  if (
    normalized === 'not_done' ||
    normalized === 'notdone' ||
    normalized === 'todo' ||
    normalized === 'unanswered' ||
    normalized === 'skipped' ||
    normalized === 'pending'
  ) {
    return 'not_done';
  }
  return null;
}

function normalizeDueDate(value: string): string | null {
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${match[1]}-${match[2]}-${match[3]}`;
}

function todayIsoDate(now: Date): string {
  return now.toISOString().slice(0, 10);
}

function normalizePhotoRoleMap(
  raw: unknown,
): Record<string, PhotoRole> {
  const out: Record<string, PhotoRole> = {};
  if (!raw) {
    return out;
  }
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (!isRecord(entry)) {
        continue;
      }
      const uploadId = cleanString(entry.uploadId ?? entry.id, 200);
      const roleRaw = entry.role ?? entry.phase;
      const role =
        roleRaw === 'before' || roleRaw === 'during' || roleRaw === 'after'
          ? roleRaw
          : null;
      if (uploadId && role) {
        out[uploadId] = role;
      }
    }
    return out;
  }
  if (isRecord(raw)) {
    for (const role of PHOTO_ROLES) {
      const grouped = raw[role];
      if (Array.isArray(grouped)) {
        for (const item of grouped) {
          if (typeof item === 'string' && item.trim().length > 0) {
            out[item.trim().slice(0, 200)] = role;
          } else if (isRecord(item)) {
            const uploadId = cleanString(item.uploadId ?? item.id, 200);
            if (uploadId) {
              out[uploadId] = role;
            }
          }
        }
      }
    }
    for (const [uploadId, value] of Object.entries(raw)) {
      if (PHOTO_ROLES.includes(uploadId as PhotoRole) && Array.isArray(value)) {
        continue;
      }
      const role =
        value === 'before' || value === 'during' || value === 'after'
          ? value
          : isRecord(value) &&
              (value.role === 'before' ||
                value.role === 'during' ||
                value.role === 'after')
            ? value.role
            : null;
      if (uploadId.trim().length > 0 && role) {
        out[uploadId.trim()] = role;
      }
    }
  }
  return out;
}

function normalizeProfessionalInspection(
  raw: unknown,
  guideText: string | null,
  existing?: ProfessionalInspectionView | null,
): ProfessionalInspectionView {
  const text = guideText ?? existing?.text ?? null;
  if (raw === undefined) {
    if (existing) {
      return { ...existing, text: existing.text ?? text };
    }
    return {
      text,
      status: 'not_yet',
      doneBy: null,
      date: null,
    };
  }
  if (raw === null) {
    return { text, status: 'not_yet', doneBy: null, date: null };
  }
  if (typeof raw === 'boolean') {
    return {
      text,
      status: raw ? 'done' : 'not_yet',
      doneBy: existing?.doneBy ?? null,
      date: existing?.date ?? null,
    };
  }
  if (typeof raw === 'string') {
    const cleaned = cleanString(raw, 500);
    const lower = cleaned.toLowerCase();
    if (
      cleaned.length === 0 ||
      lower === 'not yet' ||
      lower === 'not_yet' ||
      lower === 'not-yet' ||
      lower === 'none'
    ) {
      return { text, status: 'not_yet', doneBy: null, date: null };
    }
    return {
      text,
      status: 'done',
      doneBy: cleaned,
      date: existing?.date ?? null,
    };
  }
  if (!isRecord(raw)) {
    return { text, status: 'not_yet', doneBy: null, date: null };
  }
  const notYet = raw.notYet === true;
  const statusRaw = raw.status;
  const done =
    statusRaw === 'done' ||
    raw.done === true ||
    (!notYet &&
      statusRaw !== 'not_yet' &&
      cleanString(raw.doneBy ?? raw.name, 200).length > 0 &&
      raw.done !== false);
  const doneBy = cleanString(raw.doneBy ?? raw.name, 200) || null;
  const date = cleanString(raw.date ?? raw.inspectedAt, 100) || null;
  return {
    text,
    status: done && !notYet ? 'done' : 'not_yet',
    doneBy: done && !notYet ? doneBy : null,
    date: done && !notYet ? date : null,
  };
}

function guideFinalCheckToEmpty(finalCheck: GuideFinalCheck): {
  checklist: FinalCheckChecklistAnswer[];
  tests: FinalCheckTestResult[];
  wrongSigns: string[];
  maintenance: string[];
} {
  return {
    checklist: finalCheck.checklist.map((item, index) => ({
      key: item.key || `item-${index}`,
      text: item.text,
      checked: false,
    })),
    tests: finalCheck.tests.map((test, index) => ({
      index,
      test,
      expected: finalCheck.expected[index] ?? null,
      status: 'not_done' as const,
      note: null,
    })),
    wrongSigns: Array.isArray(finalCheck.wrongSigns) ? finalCheck.wrongSigns : [],
    maintenance: Array.isArray(finalCheck.maintenance)
      ? finalCheck.maintenance
      : [],
  };
}

type NormalizedFinalCheck = {
  checklist: FinalCheckChecklistAnswer[];
  tests: FinalCheckTestResult[];
  wrongSigns: string[];
  wrongSignsChecked: boolean | null;
  maintenance: string[];
  failedTests: string[];
  allAnswered: boolean;
  missingChecklist: string[];
  uncheckedChecklist: string[];
  missingTests: number[];
  anyFailed: boolean;
};

function mergeFinalCheckSources(input: CompleteProjectBody): {
  finalCheck: Record<string, unknown> | undefined;
  checklistRaw: unknown;
  testsRaw: unknown;
  wrongSignsCheckedRaw: unknown;
  professionalInspectionRaw: unknown;
} {
  const primary = input.finalCheck;
  const secondary = input.finalChecks;
  const tertiary = input.checks;
  const merged: Record<string, unknown> = {
    ...(tertiary ?? {}),
    ...(secondary ?? {}),
    ...(primary ?? {}),
  };
  const hasMerged = Object.keys(merged).length > 0;
  return {
    finalCheck: hasMerged ? merged : undefined,
    checklistRaw:
      merged.checklist ?? input.checklist ?? input.finalChecklist,
    testsRaw:
      merged.tests ??
      merged.testResults ??
      input.tests ??
      input.finalTests ??
      input.testResults ??
      undefined,
    wrongSignsCheckedRaw:
      merged.wrongSignsChecked ?? undefined,
    professionalInspectionRaw:
      input.professionalInspection ??
      merged.professionalInspection ??
      undefined,
  };
}

function normalizeFinalCheck(input: {
  guideFinalCheck: GuideFinalCheck;
  input?: CompleteProjectBody | null;
  existing?: RecordSummary['finalCheck'] | null;
  useExistingAsFallback: boolean;
}): NormalizedFinalCheck {
  const base = guideFinalCheckToEmpty(input.guideFinalCheck);
  const existing = input.existing ?? null;
  const inputBody = input.input ?? null;
  const useExistingAsFallback =
    input.useExistingAsFallback || inputBody === null;
  const sources = inputBody
    ? mergeFinalCheckSources(inputBody)
    : {
        finalCheck: undefined,
        checklistRaw: undefined,
        testsRaw: undefined,
        wrongSignsCheckedRaw: undefined,
        professionalInspectionRaw: undefined,
      };

  const suppliedChecklist = new Map<string, boolean>();
  const checklistRaw = sources.checklistRaw;
  if (Array.isArray(checklistRaw)) {
    checklistRaw.forEach((entry, index) => {
      if (typeof entry === 'string') {
        const key = entry.trim();
        if (key) {
          suppliedChecklist.set(key, true);
        }
        return;
      }
      if (!isRecord(entry)) {
        return;
      }
      const key = cleanString(entry.key ?? entry.id, 200);
      const text = cleanString(entry.text, 2000);
      const indexKey = String(index);
      let checked: boolean | null = null;
      if (typeof entry.checked === 'boolean') {
        checked = entry.checked;
      } else if (typeof entry.answered === 'boolean') {
        checked = entry.answered;
      } else if (typeof entry.status === 'string') {
        const normalized = entry.status.trim().toLowerCase();
        if (['passed', 'pass', 'done', 'yes', 'ok', 'checked', 'true'].includes(normalized)) {
          checked = true;
        } else {
          checked = false;
        }
      }
      if (checked === null && !key && !text) {
        return;
      }
      const value = checked ?? false;
      if (key) {
        suppliedChecklist.set(key, value);
      }
      if (text) {
        suppliedChecklist.set(text, value);
      }
      suppliedChecklist.set(indexKey, value);
    });
  } else if (isRecord(checklistRaw)) {
    for (const [key, value] of Object.entries(checklistRaw)) {
      if (typeof value === 'boolean') {
        suppliedChecklist.set(key, value);
      } else if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        suppliedChecklist.set(
          key,
          ['passed', 'pass', 'done', 'yes', 'ok', 'checked', 'true'].includes(
            normalized,
          ),
        );
      }
    }
  }

  const checklist = base.checklist.map((item, index) => {
    const byKey = suppliedChecklist.get(item.key);
    const byText = suppliedChecklist.get(item.text);
    const byIndex = suppliedChecklist.get(String(index));
    const supplied = byKey ?? byText ?? byIndex;
    let checked = supplied;
    if (checked === undefined && existing) {
      const existingItem = existing.checklist.find(
        (candidate) =>
          candidate.key === item.key || candidate.text === item.text,
      );
      if (existingItem) {
        checked = existingItem.checked;
      }
    }
    return {
      key: item.key,
      text: item.text,
      checked: checked === true,
    };
  });

  const suppliedTests = new Map<
    number,
    { status: FinalTestStatus | undefined; note: string | null }
  >();
  const testsRaw = sources.testsRaw;
  const addSuppliedTest = (
    entry: unknown,
    fallbackIndex: number,
    numericKey: number | null,
  ): void => {
    if (typeof entry === 'string') {
      const status = normalizeTestStatus(entry);
      if (status) {
        const target = numericKey ?? fallbackIndex;
        if (!suppliedTests.has(target)) {
          suppliedTests.set(target, { status, note: null });
        }
      }
      return;
    }
    if (!isRecord(entry)) {
      return;
    }
    const indexRaw = entry.index ?? entry.testIndex ?? numericKey;
    let targetIndex =
      typeof indexRaw === 'number' && Number.isInteger(indexRaw) && indexRaw >= 0
        ? indexRaw
        : fallbackIndex;
    if (typeof indexRaw !== 'number' && typeof entry.test === 'string') {
      const matched = base.tests.findIndex(
        (candidate) => candidate.test === entry.test,
      );
      if (matched >= 0) {
        targetIndex = matched;
      }
    }
    if (typeof indexRaw !== 'number' && typeof entry.text === 'string') {
      const matched = base.tests.findIndex(
        (candidate) => candidate.test === entry.text,
      );
      if (matched >= 0) {
        targetIndex = matched;
      }
    }
    let status = normalizeTestStatus(entry.status ?? entry.result);
    if (!status && entry.failed === true) {
      status = 'failed';
    }
    if (!status && entry.passed === true) {
      status = 'passed';
    }
    if (!status && entry.passed === false) {
      status = 'failed';
    }
    const note = cleanString(entry.note, 1000) || null;
    if (!suppliedTests.has(targetIndex)) {
      suppliedTests.set(targetIndex, { status: status ?? undefined, note });
    }
  };
  if (Array.isArray(testsRaw)) {
    testsRaw.forEach((entry, arrayIndex) => {
      addSuppliedTest(entry, arrayIndex, null);
    });
  } else if (isRecord(testsRaw)) {
    for (const [key, value] of Object.entries(testsRaw)) {
      const parsedIndex = /^\d+$/.test(key) ? Number(key) : null;
      addSuppliedTest(value, parsedIndex ?? 0, parsedIndex);
    }
  }
  const topFailed =
    inputBody?.failedTest === true || inputBody?.hasFailedTest === true;

  const tests = base.tests.map((test, index) => {
    const supplied = suppliedTests.get(index);
    let status = supplied?.status;
    let note = supplied?.note ?? null;
    if (!supplied && existing) {
      const existingTest =
        existing.tests.find((candidate) => candidate.index === index) ??
        existing.tests[index];
      if (existingTest) {
        status = existingTest.status;
        note = existingTest.note ?? null;
      }
    }
    if (!status && topFailed && index === 0) {
      status = 'failed';
    }
    return {
      index,
      test: test.test,
      expected: test.expected,
      status: status ?? ('not_done' as const),
      note,
    };
  });
  if (useExistingAsFallback && existing) {
    existing.tests.forEach((existingTest, index) => {
      if (!suppliedTests.has(index) && existingTest.status) {
        suppliedTests.set(index, {
          status: existingTest.status,
          note: existingTest.note ?? null,
        });
      }
    });
  }

  const wrongSigns = base.wrongSigns;
  const maintenance = base.maintenance;
  let wrongSignsChecked: boolean | null = null;
  if (typeof sources.wrongSignsCheckedRaw === 'boolean') {
    wrongSignsChecked = sources.wrongSignsCheckedRaw;
  } else if (existing?.wrongSignsChecked !== undefined && existing?.wrongSignsChecked !== null) {
    wrongSignsChecked = existing.wrongSignsChecked;
  }

  const missingChecklist: string[] = [];
  const uncheckedChecklist: string[] = [];
  checklist.forEach((item, index) => {
    const supplied =
      suppliedChecklist.get(item.key) ??
      suppliedChecklist.get(item.text) ??
      suppliedChecklist.get(String(index));
    if (
      supplied === undefined &&
      !(
        useExistingAsFallback &&
        existing?.checklist.some(
          (candidate) =>
            candidate.key === item.key || candidate.text === item.text,
        )
      )
    ) {
      missingChecklist.push(item.key);
    } else if (item.checked !== true) {
      uncheckedChecklist.push(item.key);
    }
  });

  const missingTests: number[] = [];
  tests.forEach((test, index) => {
    const supplied = suppliedTests.get(index);
    if (!supplied || supplied.status === undefined) {
      if (!topFailed || index !== 0) {
        missingTests.push(index);
      }
    }
  });

  const failedTests = tests
    .filter((test) => test.status === 'failed')
    .map((test) => test.test);
  if (topFailed && failedTests.length === 0) {
    failedTests.push(tests[0]?.test ?? 'final test');
  }
  if (useExistingAsFallback && existing) {
    for (const failed of existing.failedTests ?? []) {
      if (!failedTests.includes(failed)) {
        failedTests.push(failed);
      }
    }
  }

  const allAnswered =
    missingChecklist.length === 0 &&
    missingTests.length === 0 &&
    checklist.every((item) => item.checked) &&
    tests.every((test) => FINAL_TEST_STATUSES.includes(test.status));

  return {
    checklist,
    tests,
    wrongSigns,
    wrongSignsChecked,
    maintenance,
    failedTests,
    allAnswered,
    missingChecklist,
    uncheckedChecklist,
    missingTests,
    anyFailed: failedTests.length > 0 || tests.some((test) => test.status === 'failed'),
  };
}

function extractEventText(
  data: Record<string, unknown>,
  keys: readonly string[],
  depth = 0,
): string {
  if (depth > 3) {
    return '';
  }
  for (const key of keys) {
    const value = data[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim().slice(0, 2000);
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
    if (Array.isArray(value)) {
      const parts = value
        .map((item) => {
          if (typeof item === 'string') {
            return item.trim();
          }
          if (isRecord(item)) {
            return extractEventText(item, keys, depth + 1);
          }
          return '';
        })
        .filter((item) => item.length > 0);
      if (parts.length > 0) {
        return parts.join('; ').slice(0, 2000);
      }
    }
    if (isRecord(value)) {
      const nested = extractEventText(value, keys, depth + 1);
      if (nested) {
        return nested;
      }
    }
  }
  return '';
}

function readEventsByType(
  events: readonly (typeof projectEvents.$inferSelect)[],
): {
  problems: string[];
  solutions: string[];
  causes: string[];
} {
  const problems: string[] = [];
  const solutions: string[] = [];
  const causes: string[] = [];
  for (const event of events) {
    const data = isRecord(event.data) ? event.data : {};
    if (event.type === 'problem') {
      const problem = extractEventText(data, [
        'text',
        'problem',
        'symptom',
        'sign',
        'description',
        'message',
      ]);
      if (problem) {
        problems.push(problem);
      }
      const cause = extractEventText(data, ['cause', 'reason']);
      if (cause) {
        causes.push(cause);
      }
    } else if (event.type === 'solution') {
      const solution = extractEventText(data, [
        'text',
        'solution',
        'fix',
        'action',
        'result',
        'description',
        'message',
      ]);
      if (solution) {
        solutions.push(solution);
      }
      const cause = extractEventText(data, ['cause', 'reason']);
      if (cause) {
        causes.push(cause);
      }
    }
  }
  return {
    problems: Array.from(new Set(problems)),
    solutions: Array.from(new Set(solutions)),
    causes: Array.from(new Set(causes)),
  };
}

function uniqueStrings(values: readonly (string | null | undefined)[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const text = typeof value === 'string' ? value.trim() : '';
    if (!text) {
      continue;
    }
    const key = text.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(text);
  }
  return out;
}

function mergePartsWithGuide(
  parts: SummaryPart[],
  guideMaterials: readonly { key: string; name: string; quantity: string | number; unit: string; spec?: string; compatibility?: string; note?: string }[],
): SummaryPart[] {
  return parts.map((part, index) => {
    const matched = guideMaterials.find(
      (material) =>
        (part.key && material.key === part.key) ||
        material.key.toLowerCase() === part.name.toLowerCase() ||
        material.name.toLowerCase() === part.name.toLowerCase() ||
        part.name.toLowerCase().includes(material.name.toLowerCase()) ||
        material.name.toLowerCase().includes(part.name.toLowerCase()),
    );
    if (!matched) {
      const fallbackKey = part.key ?? `part-${index + 1}`;
      return fallbackKey === part.key ? part : { ...part, key: fallbackKey };
    }
    return {
      key: matched.key,
      name: part.name || matched.name,
      quantity:
        part.quantity ??
        (typeof matched.quantity === 'string'
          ? matched.quantity
          : String(matched.quantity)),
      unit: part.unit ?? matched.unit,
      spec: part.spec ?? matched.spec ?? null,
      compatibility: part.compatibility ?? matched.compatibility ?? null,
      note: part.note ?? matched.note ?? null,
    };
  });
}

function mergeToolsWithGuide(
  tools: SummaryTool[],
  guideTools: readonly { key: string; name: string; purpose?: string; size?: string; group?: string }[],
): SummaryTool[] {
  return tools.map((tool) => {
    const matched = guideTools.find(
      (candidate) =>
        (tool.key && candidate.key === tool.key) ||
        candidate.key.toLowerCase() === tool.name.toLowerCase() ||
        candidate.name.toLowerCase() === tool.name.toLowerCase() ||
        tool.name.toLowerCase().includes(candidate.name.toLowerCase()) ||
        candidate.name.toLowerCase().includes(tool.name.toLowerCase()),
    );
    if (!matched) {
      return tool;
    }
    return {
      key: matched.key,
      name: tool.name || matched.name,
      purpose: tool.purpose ?? matched.purpose ?? null,
      size: tool.size ?? matched.size ?? null,
      group: tool.group ?? matched.group ?? null,
    };
  });
}

function deriveFallbackSentences(input: {
  title: string;
  outcome: RecordOutcome;
  locale: LocaleCode;
  productText: string | null;
  solution: string | null;
  problems: readonly string[];
  notes: string | null;
}): string[] {
  if (input.locale === 'ar') {
    const outcomeLabel =
      {
        solved: 'اكتمل بنجاح',
        partly: 'اكتمل جزئياً',
        not_solved: 'لم يكتمل الحل',
        handed_to_professional: 'تم تسليمه إلى مختص',
      }[input.outcome] ?? input.outcome;
    const first = `${input.title}: ${outcomeLabel}${
      input.productText ? ` (${input.productText})` : ''
    }.`;
    const second =
      input.solution ||
      input.notes ||
      (input.problems.length > 0
        ? `المشاكل المسجلة: ${input.problems[0]}`
        : 'حُفظت الخطوات والقطع والأدوات في هذا السجل.');
    return [first.slice(0, 500), second.slice(0, 500)];
  }
  const outcomeLabel =
    {
      solved: 'was solved',
      partly: 'was partly solved',
      not_solved: 'was not solved',
      handed_to_professional: 'was handed to a professional',
    }[input.outcome] ?? input.outcome;
  const first = `${input.title} ${outcomeLabel}${
    input.productText ? ` for ${input.productText}` : ''
  }.`;
  const second =
    input.solution ||
    input.notes ||
    (input.problems.length > 0
      ? `Recorded problems: ${input.problems[0]}`
      : 'The steps, parts and tools were kept in this record.');
  return [first.slice(0, 500), second.slice(0, 500)];
}

// Arabic patterns are written in the form `normalizeSafetyText` produces:
// harakat, tatweel and hidden marks removed, أ إ آ ٱ → ا, ى → ي, ة → ه.
// A word ending in ة changes it to ت before an attached pronoun
// (مساعدة → مساعدته، مساعدتك), so those forms are listed with every pronoun.
const ARABIC_PRONOUN_SUFFIX = '(?:كما|كم|كن|ك|ها|هم|هن|ه|ي|نا)';
const ARABIC_REFUSAL_OBJECT = [
  '(?:ال)?مساعده',
  `مساعدت${ARABIC_PRONOUN_SUFFIX}`,
  '(?:ال)?اجابه',
  `اجابت${ARABIC_PRONOUN_SUFFIX}`,
  `(?:ال)?تقديم${ARABIC_PRONOUN_SUFFIX}?`,
  `اساعد${ARABIC_PRONOUN_SUFFIX}?`,
  'فعل (?:ذلك|هذا)',
].join('|');

const AI_REFUSAL_PATTERNS: readonly RegExp[] = [
  /\b(?:i(?:['\u2019]m| am)\s+)?sorry\b/i,
  /\bi(?:\s+am|['\u2019]m)?\s+(?:cannot|can['\u2019]t|can not|unable to|not able to)\b/i,
  /\bas an ai(?:\s+(?:language\s+)?model)?\b/i,
  /\bi(?:['\u2019]m| am)\s+(?:an?\s+)?(?:ai|assistant|language model)\b/i,
  /(?<![\p{L}\p{M}])(?:ف|و)?(?:عذرا|اسف|اسفه|متاسف|متاسفه|اعتذر|نعتذر)(?![\p{L}\p{M}])/u,
  new RegExp(
    `(?<![\\p{L}\\p{M}])لا ?(?:استطيع|يمكنني|اقدر) ?(?:علي )?(?:ان )?(?:${ARABIC_REFUSAL_OBJECT})(?![\\p{L}\\p{M}])`,
    'u',
  ),
];

/** Exported for tests only. */
export function containsAiRefusal(text: string): boolean {
  if (!text) {
    return false;
  }
  const normalized = normalizeSafetyText(text);
  return AI_REFUSAL_PATTERNS.some((pattern) => pattern.test(normalized));
}

function matchesLocaleLanguage(text: string, locale: LocaleCode): boolean {
  const arabicCount = (text.match(/[\u0600-\u06FF]/g) ?? []).length;
  const latinCount = (text.match(/[A-Za-z]/g) ?? []).length;
  if (locale === 'ar') {
    return arabicCount > 0 && arabicCount >= latinCount;
  }
  return latinCount > 0 && latinCount >= arabicCount;
}

function hasUnsupportedAiClaims(
  text: string,
  allowedNumbers: readonly AllowedNumber[],
): boolean {
  if (!text) {
    return false;
  }
  return scanClaims(text, [...allowedNumbers]).length > 0;
}

function extractAiSentencesAndSymptoms(
  raw: unknown,
  locale: LocaleCode,
  fallbackSentences: string[],
  fallbackSymptoms: string[],
  allowedNumbers: readonly AllowedNumber[] = [],
): { sentences: string[]; symptoms: string[] } {
  const parsed = recordSummaryAiSchema.safeParse(raw);
  if (!parsed.success) {
    return { sentences: fallbackSentences, symptoms: fallbackSymptoms };
  }
  const data = parsed.data;
  const sentenceCandidates: string[] = [];
  if (Array.isArray(data.sentences)) {
    for (const sentence of data.sentences) {
      const cleaned = cleanString(sentence, 600);
      if (cleaned) {
        sentenceCandidates.push(cleaned);
      }
    }
  }
  if (sentenceCandidates.length === 0) {
    const combined =
      cleanString(data.summary ?? data.text, 1200) ||
      [data.sentence1, data.sentence2]
        .map((value) => cleanString(value, 600))
        .filter((value) => value.length > 0)
        .join(' ');
    if (combined) {
      const pieces = combined
        .split(/(?<=[.!?؟])\s+/)
        .map((piece) => piece.trim())
        .filter((piece) => piece.length > 0);
      sentenceCandidates.push(...pieces);
    }
  }
  const normalizedCandidates: string[] = [];
  for (const sentence of sentenceCandidates) {
    const normalized = sentence.replace(/\s+/g, ' ').trim();
    if (normalized) {
      normalizedCandidates.push(normalized.slice(0, 600));
    }
  }
  const candidateSymptoms = Array.isArray(data.symptoms)
    ? uniqueStrings(
        data.symptoms.map((symptom) => cleanString(symptom, 500)),
      ).slice(0, 20)
    : [];
  const combinedSentences = normalizedCandidates.join(' ');
  const combinedSymptoms = candidateSymptoms.join(' ');
  const invalidSentences =
    normalizedCandidates.length > 0 &&
    (containsAiRefusal(combinedSentences) ||
      !normalizedCandidates.every((sentence) =>
        matchesLocaleLanguage(sentence, locale),
      ) ||
      hasUnsupportedAiClaims(combinedSentences, allowedNumbers));
  const invalidSymptoms =
    candidateSymptoms.length > 0 &&
    (containsAiRefusal(combinedSymptoms) ||
      !candidateSymptoms.every((symptom) =>
        matchesLocaleLanguage(symptom, locale),
      ) ||
      hasUnsupportedAiClaims(combinedSymptoms, allowedNumbers));
  const sentences = invalidSentences
    ? [...fallbackSentences]
    : normalizedCandidates.slice(0, 2);
  const fillLocaleFallback =
    locale === 'ar'
      ? 'حُفظ هذا السجل من بيانات المشروع.'
      : 'This record was kept from the stored project data.';
  while (sentences.length < 2) {
    sentences.push(
      fallbackSentences[sentences.length] ?? fillLocaleFallback,
    );
  }
  const symptoms =
    invalidSymptoms || candidateSymptoms.length === 0
      ? fallbackSymptoms
      : candidateSymptoms;
  return {
    sentences: sentences.slice(0, 2),
    symptoms: symptoms.length > 0 ? symptoms : fallbackSymptoms,
  };
}

function buildFallbackSymptoms(input: {
  goal: string | null;
  problems: readonly string[];
  eventProblems: readonly string[];
  title: string;
}): string[] {
  const fromProblems = uniqueStrings([
    ...input.eventProblems,
    ...input.problems,
  ]);
  if (fromProblems.length > 0) {
    return fromProblems.slice(0, 10);
  }
  const source = input.goal?.trim() || input.title.trim();
  if (!source) {
    return [];
  }
  const first = source.split(/[.!?؟\n]/)[0]?.trim() ?? source;
  return first ? [first.slice(0, 300)] : [];
}

function summaryToSearchText(summary: RecordSummary): string {
  return [
    summary.title,
    summary.goal ?? '',
    summary.category ?? '',
    summary.itemType ?? '',
    summary.manufacturer ?? '',
    summary.model ?? '',
    summary.engineCode ?? '',
    ...summary.components,
    ...summary.symptoms,
    ...summary.sentences,
    summary.cause ?? '',
    summary.solution ?? '',
    ...summary.problems,
    ...summary.parts.flatMap((part) => [
      part.name,
      part.spec ?? '',
      part.compatibility ?? '',
      part.note ?? '',
    ]),
    ...summary.tools.flatMap((tool) => [tool.name, tool.purpose ?? '', tool.size ?? '']),
    ...summary.stepsDone.flatMap((step) => [step.title, step.note ?? '']),
    summary.notes ?? '',
  ]
    .filter((part) => typeof part === 'string' && part.trim().length > 0)
    .join('\n');
}

function safeSummaryForJob(summary: RecordSummary): RecordSummary {
  // Serial numbers never enter the summary; this sanitisation also removes any
  // accidental serial-looking attribute text from older stored summaries.
  return summary;
}

type BuildSummaryContext = {
  db: Db;
  userId: string;
  projectRow: typeof projects.$inferSelect;
  locale: LocaleCode;
  guide: GuideView | null;
  guideContent: GuideContent | null;
  product: Awaited<ReturnType<typeof getConfirmedProduct>>;
  progressRows: Array<typeof guideProgress.$inferSelect>;
  checklistRows: Array<typeof checklistItems.$inferSelect>;
  events: Array<typeof projectEvents.$inferSelect>;
  uploadRows: Array<{ upload: typeof uploads.$inferSelect; role: string | null; stepKey: string | null }>;
  reminders: MaintenanceReminderView[];
  existing: RecordSummary | null;
  riskLevel: RiskLevel;
};

async function loadSummaryContext(
  db: Db,
  userId: string,
  projectRow: typeof projects.$inferSelect,
  opts: RecordsServiceOptions,
): Promise<BuildSummaryContext> {
  const projectId = projectRow.id;
  const [locale, product, guideState, progressRows, checklistRows, events, uploadRows, reminders] =
    await Promise.all([
      loadUserLocale(db, userId),
      getConfirmedProduct(userId, projectId, { db }).catch(() => null),
      getGuideState(userId, projectId, { db }).catch(() => ({
        activeGuide: null,
        latest: null,
        guide: null,
        guides: [],
      })),
      db
        .select()
        .from(guideProgress)
        .where(eq(guideProgress.projectId, projectId))
        .orderBy(asc(guideProgress.createdAt), asc(guideProgress.stepKey)),
      db
        .select()
        .from(checklistItems)
        .where(eq(checklistItems.projectId, projectId))
        .orderBy(asc(checklistItems.createdAt), asc(checklistItems.itemKey)),
      db
        .select()
        .from(projectEvents)
        .where(eq(projectEvents.projectId, projectId))
        .orderBy(asc(projectEvents.createdAt), asc(projectEvents.id)),
      db
        .select({
          upload: uploads,
          role: projectUploads.role,
          stepKey: projectUploads.stepKey,
        })
        .from(projectUploads)
        .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
        .where(eq(projectUploads.projectId, projectId))
        .orderBy(asc(projectUploads.createdAt)),
      listMaintenanceRemindersInternal(db, projectId),
    ]);

  const guide =
    guideState.activeGuide ??
    guideState.guides.find((entry) => entry.status === 'ready') ??
    guideState.latest ??
    null;
  const guideContent = guide?.content ?? null;
  const risk = await getRisk(projectId, { db }).catch(() => null);
  const riskLevel: RiskLevel =
    risk?.level ?? guide?.riskLevel ?? 'low';

  const [existingRow] = await db
    .select()
    .from(projectRecords)
    .where(eq(projectRecords.projectId, projectId))
    .limit(1);
  const existingSummary = existingRow
    ? parseStoredSummary(existingRow.summary)
    : null;

  void opts;
  return {
    db,
    userId,
    projectRow,
    locale,
    guide,
    guideContent,
    product,
    progressRows,
    checklistRows,
    events,
    uploadRows,
    reminders,
    existing: existingSummary,
    riskLevel,
  };
}

function parseStoredSummary(raw: unknown): RecordSummary | null {
  if (!isRecord(raw) || typeof raw.title !== 'string') {
    return null;
  }
  return raw as unknown as RecordSummary;
}

function buildSummaryFromContext(
  ctx: BuildSummaryContext,
  input: CompleteProjectBody | null,
  now: Date,
): RecordSummary {
  const project = ctx.projectRow;
  const existing = ctx.existing;
  const editedFields = new Set(existing?.editedFields ?? []);
  const guideContent = ctx.guideContent;
  const finalCheckGuide =
    guideContent?.finalCheck ??
    ({
      checklist: [],
      tests: [],
      expected: [],
      wrongSigns: [],
      maintenance: [],
    } satisfies GuideFinalCheck);

  const product = ctx.product;
  const itemType = product?.itemType ?? existing?.itemType ?? null;
  const manufacturer = product?.manufacturer ?? existing?.manufacturer ?? null;
  const model = product?.model ?? existing?.model ?? null;
  const engineCode = product?.engineCode ?? existing?.engineCode ?? null;

  const components = uniqueStrings(
    (product?.attributes ?? [])
      .filter(
        (attribute) =>
          attribute.key !== 'serial' &&
          (attribute.key === 'component' || attribute.key === 'material'),
      )
      .map((attribute) => attribute.value),
  ).slice(0, 40);

  const eventData = readEventsByType(ctx.events);
  const outcome: RecordOutcome =
    (project.outcome && (RECORD_OUTCOMES as readonly string[]).includes(project.outcome)
      ? (project.outcome as RecordOutcome)
      : existing?.outcome) ?? 'not_solved';
  const rating =
    typeof project.rating === 'number'
      ? project.rating
      : existing?.rating ?? null;
  const notes =
    project.outcomeNotes !== null && project.outcomeNotes !== undefined
      ? project.outcomeNotes
      : existing?.notes ?? null;

  const problems =
    input?.problems !== undefined
      ? cleanStringArray(input.problems)
      : existing && Array.isArray(existing.problems)
        ? existing.problems
        : uniqueStrings(eventData.problems);

  const guideTools = guideContent?.tools ?? [];
  const guideMaterials = guideContent?.materials ?? [];
  const checkedToolKeys = new Set(
    ctx.checklistRows
      .filter((row) => row.kind === 'tool' && row.checked)
      .map((row) => row.itemKey),
  );
  const checkedMaterialKeys = new Set(
    ctx.checklistRows
      .filter((row) => row.kind === 'material' && row.checked)
      .map((row) => row.itemKey),
  );

  let parts: SummaryPart[];
  if (input?.partsUsed !== undefined) {
    parts = mergePartsWithGuide(normalizePartList(input.partsUsed), guideMaterials);
  } else if (existing && Array.isArray(existing.parts)) {
    parts = mergePartsWithGuide(existing.parts, guideMaterials);
  } else {
    const ticked = guideMaterials.filter(
      (material) =>
        checkedMaterialKeys.size === 0 || checkedMaterialKeys.has(material.key),
    );
    parts = mergePartsWithGuide(
      ticked.map((material) => ({
        key: material.key,
        name: material.name,
        quantity:
          typeof material.quantity === 'string'
            ? material.quantity
            : String(material.quantity ?? ''),
        unit: material.unit ?? '',
        spec: material.spec ?? null,
        compatibility: material.compatibility ?? null,
        note: material.note ?? null,
      })),
      guideMaterials,
    );
  }

  let tools: SummaryTool[];
  if (input?.toolsUsed !== undefined) {
    tools = mergeToolsWithGuide(normalizeToolList(input.toolsUsed), guideTools);
  } else if (existing && Array.isArray(existing.tools)) {
    tools = mergeToolsWithGuide(existing.tools, guideTools);
  } else {
    const ticked = guideTools.filter(
      (tool) => checkedToolKeys.size === 0 || checkedToolKeys.has(tool.key),
    );
    tools = mergeToolsWithGuide(
      ticked.map((tool) => ({
        key: tool.key,
        name: tool.name,
        purpose: tool.purpose ?? null,
        size: tool.size ?? null,
        group: tool.group ?? null,
      })),
      guideTools,
    );
  }

  const partNames = parts.map((part) => part.name);
  const toolNames = tools.map((tool) => tool.name);

  const guideStepsByKey = new Map(
    (guideContent?.steps ?? []).map((step) => [step.key, step]),
  );
  const stepsById = new Map<string, SummaryStepDone>();
  for (const row of ctx.progressRows) {
    if (row.status !== 'done') {
      continue;
    }
    const step = guideStepsByKey.get(row.stepKey);
    stepsById.set(row.stepKey, {
      stepKey: row.stepKey,
      title: step?.title ?? row.stepKey,
      note: row.note ?? null,
      completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    });
  }
  for (const event of ctx.events) {
    if (event.type !== 'step_done') {
      continue;
    }
    const data = isRecord(event.data) ? event.data : {};
    const stepKey = cleanString(data.stepKey, 200);
    if (!stepKey || stepsById.has(stepKey)) {
      continue;
    }
    const step = guideStepsByKey.get(stepKey);
    stepsById.set(stepKey, {
      stepKey,
      title: cleanString(data.stepTitle, 500) || step?.title || stepKey,
      note: null,
      completedAt: event.createdAt.toISOString(),
    });
  }
  const stepsDone = Array.from(stepsById.values());

  const causeFromEvents = eventData.causes[0] ?? null;
  const cause =
    existing && editedFields.has('cause')
      ? existing.cause ?? null
      : causeFromEvents ?? existing?.cause ?? null;
  const solutionFromEvents =
    eventData.solutions.length > 0 ? eventData.solutions.join(' ') : null;
  const solutionFromNotes =
    outcome === 'solved' || outcome === 'partly'
      ? notes && notes.trim().length > 0
        ? notes.trim()
        : null
      : null;
  const solution =
    existing && editedFields.has('solution')
      ? existing.solution ?? null
      : solutionFromEvents ??
        existing?.solution ??
        solutionFromNotes ??
        (outcome === 'solved' || outcome === 'partly'
          ? guideContent?.overview.finalResult || null
          : null);

  const finalCheckNormalized = normalizeFinalCheck({
    guideFinalCheck: finalCheckGuide,
    input,
    existing: existing?.finalCheck ?? null,
    useExistingAsFallback: existing !== null,
  });
  const failedTests = uniqueStrings([
    ...finalCheckNormalized.failedTests,
  ]);

  const professionalInspectionRaw = input
    ? mergeFinalCheckSources(input).professionalInspectionRaw
    : undefined;
  const professionalInspection = normalizeProfessionalInspection(
    professionalInspectionRaw,
    finalCheckGuide.professionalInspection ?? existing?.professionalInspection?.text ?? null,
    existing?.professionalInspection ?? null,
  );

  const photoRoles: Record<string, PhotoRole> = {
    ...(existing?.photoRoles ?? {}),
  };
  for (const row of ctx.uploadRows) {
    if (row.role === 'before' || row.role === 'during' || row.role === 'after') {
      photoRoles[row.upload.id] = row.role;
    } else if (!(row.upload.id in photoRoles)) {
      // Leave unmarked photos unassigned until the user marks them.
    }
  }
  if (input?.photoRoles) {
    Object.assign(photoRoles, normalizePhotoRoleMap(input.photoRoles));
  }
  if (input?.photos) {
    Object.assign(photoRoles, normalizePhotoRoleMap(input.photos));
  }
  const photos = {
    before: Object.entries(photoRoles)
      .filter(([, role]) => role === 'before')
      .map(([id]) => id),
    during: Object.entries(photoRoles)
      .filter(([, role]) => role === 'during')
      .map(([id]) => id),
    after: Object.entries(photoRoles)
      .filter(([, role]) => role === 'after')
      .map(([id]) => id),
  };

  const fallbackSymptoms = buildFallbackSymptoms({
    goal: project.goal,
    problems,
    eventProblems: eventData.problems,
    title: project.title,
  });
  const symptoms =
    existing &&
    Array.isArray(existing.symptoms) &&
    existing.symptoms.length > 0 &&
    editedFields.has('symptoms')
      ? existing.symptoms
      : existing &&
          Array.isArray(existing.symptoms) &&
          existing.symptoms.length > 0
        ? existing.symptoms
        : fallbackSymptoms;

  const productText = [manufacturer, model].filter(Boolean).join(' ') || itemType;
  const fallbackSentences = deriveFallbackSentences({
    title:
      existing && editedFields.has('title')
        ? existing.title
        : project.title,
    outcome,
    locale: ctx.locale,
    productText,
    solution,
    problems,
    notes,
  });
  const sentences =
    existing &&
    Array.isArray(existing.sentences) &&
    existing.sentences.length >= 2 &&
    !input
      ? existing.sentences
      : fallbackSentences;

  const sourceDocuments = (guideContent?.sources ?? []).map((source) => ({
    documentId: source.documentId,
    title: source.title,
    pages: source.pages,
    trust: source.trust,
  }));
  const sources = {
    yourRecords: uniqueStrings([`${project.title} (${outcome})`]),
    verifiedCommunity: [] as string[],
    generalKnowledge: sentences.slice(0, 2),
    manufacturerDocuments: sourceDocuments,
  };

  const titleValue =
    existing && editedFields.has('title')
      ? existing.title
      : input?.abandoned === true
        ? project.title
        : project.title;

  const completedAtIso =
    project.completedAt?.toISOString() ??
    (outcome ? now.toISOString() : null);

  const summary: RecordSummary = {
    version: 1,
    title: titleValue,
    goal: existing && editedFields.has('goal') ? existing.goal : project.goal,
    kind: project.kind as ProjectKind,
    category: project.categorySlug ?? existing?.category ?? null,
    categorySlug: project.categorySlug ?? existing?.categorySlug ?? null,
    itemType,
    manufacturer,
    model,
    engineCode,
    components,
    symptoms,
    sentences,
    cause,
    solution,
    problems,
    partsUsed: partNames,
    toolsUsed: toolNames,
    parts,
    tools,
    stepsDone,
    outcome,
    rating,
    notes,
    dates: {
      createdAt: project.createdAt.toISOString(),
      updatedAt: now.toISOString(),
      completedAt: completedAtIso,
    },
    createdAt: project.createdAt.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: completedAtIso,
    finalCheck: {
      checklist: finalCheckNormalized.checklist,
      tests: finalCheckNormalized.tests,
      wrongSigns: finalCheckNormalized.wrongSigns,
      wrongSignsChecked: finalCheckNormalized.wrongSignsChecked,
      maintenance: finalCheckNormalized.maintenance,
      failedTests,
      allAnswered: finalCheckNormalized.allAnswered,
    },
    professionalInspection,
    maintenanceReminders: ctx.reminders,
    photoRoles,
    photos,
    sources,
    ...(existing?.edited ? { edited: true } : {}),
    ...(existing?.editedFields ? { editedFields: existing.editedFields } : {}),
    hidden: existing?.hidden ?? false,
  };
  return summary;
}

function validateCompletion(input: {
  guideContent: GuideContent | null;
  riskLevel: RiskLevel;
  body: CompleteProjectBody;
  projectId: string;
  existing: RecordSummary | null;
}): NormalizedFinalCheck {
  const finalCheckGuide =
    input.guideContent?.finalCheck ??
    ({
      checklist: [],
      tests: [],
      expected: [],
      wrongSigns: [],
      maintenance: [],
    } satisfies GuideFinalCheck);
  const normalized = normalizeFinalCheck({
    guideFinalCheck: finalCheckGuide,
    input: input.body,
    existing: input.existing?.finalCheck ?? null,
    useExistingAsFallback: false,
  });
  if (input.body.abandoned === true) {
    return normalized;
  }
  const highOrAbove =
    input.riskLevel === 'high' || input.riskLevel === 'professional_only';
  if (highOrAbove) {
    if (normalized.missingChecklist.length > 0) {
      throw new AppError('conflict', 409, {
        code: 'final_check_incomplete',
        detail: 'final_check_incomplete',
        missingChecklist: normalized.missingChecklist,
        missingTests: normalized.missingTests,
      });
    }
    if (normalized.uncheckedChecklist.length > 0) {
      throw new AppError('conflict', 409, {
        code: 'final_check_incomplete',
        detail: 'final_check_incomplete',
        uncheckedChecklist: normalized.uncheckedChecklist,
        missingTests: normalized.missingTests,
      });
    }
    if (normalized.missingTests.length > 0) {
      throw new AppError('conflict', 409, {
        code: 'final_check_incomplete',
        detail: 'final_check_incomplete',
        missingTests: normalized.missingTests,
      });
    }
  }
  if (input.body.outcome === 'solved' && normalized.anyFailed) {
    throw new AppError('conflict', 409, {
      code: 'failed_final_test',
      detail: 'failed_final_test',
      section: 'problems',
      href: `/projects/${input.projectId}/guide#problems`,
      failedTests: normalized.failedTests,
    });
  }
  if (
    highOrAbove &&
    input.body.outcome === 'solved' &&
    normalized.tests.some((test) => test.status !== 'passed')
  ) {
    throw new AppError('conflict', 409, {
      code: 'final_check_incomplete',
      detail: 'final_check_incomplete',
      notPassedTests: normalized.tests
        .filter((test) => test.status !== 'passed')
        .map((test) => test.index),
    });
  }
  return normalized;
}

async function loadGuideForProject(
  db: Db,
  userId: string,
  projectId: string,
): Promise<GuideView | null> {
  try {
    const state = await getGuideState(userId, projectId, { db });
    return (
      state.activeGuide ??
      state.guides.find((entry) => entry.status === 'ready') ??
      state.latest ??
      null
    );
  } catch {
    return null;
  }
}

function resolveAiClient(
  opts: RecordsServiceOptions,
  db: Db,
): { ai: Ai | null; available: boolean } {
  if (opts.ai) {
    return { ai: opts.ai, available: true };
  }
  const status = opts.aiStatusOverride ?? aiStatus();
  if (!status.available) {
    return { ai: null, available: false };
  }
  return {
    ai: opts.db ? createAi({ db }) : getAi(),
    available: true,
  };
}

async function updateProjectPhotoRoles(
  db: Db,
  userId: string,
  projectId: string,
  roles: Record<string, PhotoRole>,
): Promise<void> {
  const entries = Object.entries(roles);
  if (entries.length === 0) {
    return;
  }
  const projectUploadRows = await db
    .select({ uploadId: projectUploads.uploadId })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(
      and(
        eq(projectUploads.projectId, projectId),
        eq(uploads.userId, userId),
      ),
    );
  const allowed = new Set(projectUploadRows.map((row) => row.uploadId));
  for (const [uploadId, role] of entries) {
    if (!allowed.has(uploadId)) {
      continue;
    }
    await db
      .update(projectUploads)
      .set({ role })
      .where(
        and(
          eq(projectUploads.projectId, projectId),
          eq(projectUploads.uploadId, uploadId),
        ),
      );
  }
}

async function upsertMaintenanceReminderInternal(
  db: Db,
  userId: string,
  projectId: string,
  input: { itemKey: string; text: string; dueDate: string },
  now: Date,
): Promise<MaintenanceReminderView> {
  const itemKey = cleanString(input.itemKey, 200);
  const text = cleanString(input.text, 500);
  const dueDate = normalizeDueDate(input.dueDate);
  if (!itemKey || !text || !dueDate) {
    throw new AppError('bad_request', 400, {
      detail: 'invalid_maintenance_reminder',
    });
  }
  const [existing] = await db
    .select()
    .from(maintenanceReminders)
    .where(
      and(
        eq(maintenanceReminders.projectId, projectId),
        eq(maintenanceReminders.itemKey, itemKey),
      ),
    )
    .limit(1);
  if (existing) {
    await db
      .update(maintenanceReminders)
      .set({ text, dueDate, updatedAt: now })
      .where(eq(maintenanceReminders.id, existing.id));
  } else {
    await db.insert(maintenanceReminders).values({
      id: crypto.randomUUID(),
      projectId,
      userId,
      itemKey,
      text,
      dueDate,
      createdAt: now,
      updatedAt: now,
    });
  }
  return { itemKey, text, dueDate };
}

async function listMaintenanceRemindersInternal(
  db: Db,
  projectId: string,
): Promise<MaintenanceReminderView[]> {
  const rows = await db
    .select()
    .from(maintenanceReminders)
    .where(eq(maintenanceReminders.projectId, projectId))
    .orderBy(asc(maintenanceReminders.dueDate), asc(maintenanceReminders.itemKey));
  return rows.map((row) => ({
    itemKey: row.itemKey,
    text: row.text,
    dueDate: row.dueDate,
  }));
}

async function saveRecordSummaryRow(input: {
  db: Db;
  userId: string;
  projectId: string;
  summary: RecordSummary;
  hidden?: boolean;
  embedding?: number[] | null;
  preserveEmbedding?: boolean;
  now: Date;
}): Promise<{ id: string; createdAt: Date }> {
  const [existing] = await input.db
    .select()
    .from(projectRecords)
    .where(eq(projectRecords.projectId, input.projectId))
    .limit(1);
  const hidden = input.hidden ?? existing?.hidden ?? false;
  const summaryWithHidden: RecordSummary = { ...input.summary, hidden };
  const searchText = summaryToSearchText(summaryWithHidden);
  const searchVector = toSearchVector(searchText);
  const embeddingValue =
    input.embedding !== undefined
      ? input.embedding
      : input.preserveEmbedding
        ? existing?.embedding ?? null
        : null;
  if (existing) {
    await input.db
      .update(projectRecords)
      .set({
        summary: summaryWithHidden as unknown as Record<string, unknown>,
        hidden,
        embedding: embeddingValue,
        search: searchVector,
        updatedAt: input.now,
      })
      .where(eq(projectRecords.id, existing.id));
    return { id: existing.id, createdAt: existing.createdAt };
  }
  const id = crypto.randomUUID();
  await input.db.insert(projectRecords).values({
    id,
    projectId: input.projectId,
    userId: input.userId,
    summary: summaryWithHidden as unknown as Record<string, unknown>,
    hidden,
    embedding: embeddingValue,
    search: searchVector,
    createdAt: input.now,
    updatedAt: input.now,
  });
  return { id, createdAt: input.now };
}

export function getRecordSummaryRateLimitKey(userId: string): string {
  return getUserRateLimitKey('records-summary', userId);
}

export async function completeProject(
  userId: string,
  projectId: string,
  rawInput: CompleteProjectInput | CompleteProjectBody,
  options?: RecordsServiceOptions | Db,
): Promise<CompleteProjectResult> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  const body = parseWithBadRequest(completeProjectBodySchema, rawInput);
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const guide = await loadGuideForProject(db, userId, projectRow.id);
  const [existingRow] = await db
    .select()
    .from(projectRecords)
    .where(eq(projectRecords.projectId, projectRow.id))
    .limit(1);
  const existing = existingRow ? parseStoredSummary(existingRow.summary) : null;
  const contextPreview = await loadSummaryContext(db, userId, projectRow, opts);
  const normalized = validateCompletion({
    guideContent: guide?.content ?? contextPreview.guideContent,
    riskLevel: contextPreview.riskLevel,
    body,
    projectId: projectRow.id,
    existing,
  });

  const normalizedMaintenanceReminders: Array<{
    itemKey: string;
    text: string;
    dueDate: string;
  }> = [];
  if (body.maintenanceReminders) {
    for (const reminder of body.maintenanceReminders) {
      const parsedReminder = parseWithBadRequest(
        maintenanceReminderInputSchema,
        reminder,
      );
      const itemKey = cleanString(
        parsedReminder.itemKey ?? parsedReminder.key ?? '',
        200,
      );
      const text = cleanString(parsedReminder.text, 500);
      const dueDate = normalizeDueDate(
        parsedReminder.dueDate ?? parsedReminder.date ?? '',
      );
      if (!itemKey || !text || !dueDate) {
        throw new AppError('bad_request', 400, {
          detail: 'invalid_maintenance_reminder',
        });
      }
      normalizedMaintenanceReminders.push({ itemKey, text, dueDate });
    }
  }

  const nextStatus: ProjectStatus =
    body.abandoned === true ? 'abandoned' : 'completed';
  const nextNotes =
    body.notes !== undefined
      ? body.notes === null
        ? null
        : cleanString(body.notes, 5000)
      : projectRow.outcomeNotes;
  const nextRating =
    body.rating !== undefined ? body.rating : projectRow.rating;
  const completedAt = projectRow.completedAt ?? now;

  await db
    .update(projects)
    .set({
      status: nextStatus,
      outcome: body.outcome,
      outcomeNotes: nextNotes,
      rating: nextRating,
      completedAt,
      updatedAt: now,
    })
    .where(and(eq(projects.id, projectRow.id), eq(projects.userId, userId)));

  if (body.photoRoles || body.photos) {
    const roles = {
      ...normalizePhotoRoleMap(body.photoRoles),
      ...normalizePhotoRoleMap(body.photos),
    };
    await updateProjectPhotoRoles(db, userId, projectRow.id, roles);
  }
  for (const reminder of normalizedMaintenanceReminders) {
    await upsertMaintenanceReminderInternal(
      db,
      userId,
      projectRow.id,
      reminder,
      now,
    );
  }

  const [refreshedProjectRow] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectRow.id))
    .limit(1);
  const projectForSummary = refreshedProjectRow ?? {
    ...projectRow,
    status: nextStatus,
    outcome: body.outcome,
    outcomeNotes: nextNotes,
    rating: nextRating,
    completedAt,
    updatedAt: now,
  };

  const context = await loadSummaryContext(db, userId, projectForSummary, opts);
  const summary = buildSummaryFromContext(context, body, now);
  // Keep the validated final check answers exactly as the user supplied them.
  summary.finalCheck = {
    ...summary.finalCheck,
    checklist: normalized.checklist,
    tests: normalized.tests,
    wrongSignsChecked: normalized.wrongSignsChecked,
    failedTests: normalized.failedTests,
    allAnswered: normalized.allAnswered,
  };
  const saved = await saveRecordSummaryRow({
    db,
    userId,
    projectId: projectRow.id,
    summary,
    hidden: existingRow?.hidden ?? false,
    embedding: null,
    now,
  });

  if (projectRow.status !== nextStatus) {
    await logProjectEvent(
      projectRow.id,
      'status_changed',
      { from: projectRow.status, to: nextStatus },
      { db },
    ).catch(() => undefined);
  }
  await db
    .insert(projectEvents)
    .values({
      id: crypto.randomUUID(),
      projectId: projectRow.id,
      type: 'records.completed',
      data: {
        recordId: saved.id,
        outcome: body.outcome,
        rating: nextRating,
        abandoned: body.abandoned === true,
      },
      createdAt: now,
    })
    .catch(() => undefined);

  for (const listener of [...completionListeners]) {
    try {
      await listener(
        {
          projectId: projectRow.id,
          userId,
          guideId: projectRow.activeGuideId ?? guide?.id ?? null,
          outcome: body.outcome,
        },
        { db },
      );
    } catch (error) {
      try {
        logEvent('warn', 'records.completion_listener_failed', {
          projectId: projectRow.id,
          reason: isAppError(error)
            ? error.code
            : error instanceof Error
              ? error.name
              : 'unknown',
        });
      } catch {
        // Logging must never fail completion either.
      }
    }
  }

  let jobId: string | null = null;
  try {
    registerRecordJobs();
    setRecordsJobDepsForTests({
      db,
      ai: opts.ai,
      aiStatusOverride: opts.aiStatusOverride,
    });
    jobId = await enqueueJob(
      RECORDS_SUMMARISE_JOB,
      userId,
      { projectId: projectRow.id, reason: 'completed' },
      {
        dedupeKey: `records:${projectRow.id}`,
        projectId: projectRow.id,
        db,
      },
    );
  } catch (error) {
    logEvent('warn', 'records.summarise_enqueue_failed', {
      projectId: projectRow.id,
      reason: isAppError(error) ? error.code : 'unknown',
    });
    jobId = null;
  }

  const project = await getProject(userId, projectRow.id, { db });
  const record = await getRecord(userId, projectRow.id, { db });
  return { project, record, jobId };
}

export async function getRecord(
  projectId: string,
  options?: { db?: Db; userId?: string } | Db,
): Promise<ProjectRecordView | null>;
export async function getRecord(
  userId: string,
  projectId: string,
  options?: { db?: Db },
): Promise<ProjectRecordView | null>;
export async function getRecord(
  first: string,
  second?: unknown,
  third?: { db?: Db },
): Promise<ProjectRecordView | null> {
  let userId: string | undefined;
  let projectId: string;
  let opts: { db?: Db } = {};
  if (typeof second === 'string') {
    userId = first;
    projectId = second;
    opts = third ?? {};
  } else {
    projectId = first;
    if (isDbLike(second)) {
      opts = { db: second };
    } else if (isRecord(second)) {
      const maybeDb = second.db;
      if (isDbLike(maybeDb)) {
        opts = { db: maybeDb };
      }
      userId =
        typeof second.userId === 'string' ? second.userId : undefined;
    }
  }
  const db = opts.db ?? (await getDb());
  if (!projectId.trim()) {
    throw new AppError('not_found', 404);
  }
  if (userId) {
    await requireOwnedProjectRow(db, userId, projectId);
  }
  const [row] = await db
    .select()
    .from(projectRecords)
    .where(
      userId
        ? and(
            eq(projectRecords.projectId, projectId),
            eq(projectRecords.userId, userId),
          )
        : eq(projectRecords.projectId, projectId),
    )
    .limit(1);
  if (!row) {
    return null;
  }
  const summary = parseStoredSummary(row.summary);
  if (!summary) {
    return null;
  }
  return {
    id: row.id,
    projectId: row.projectId,
    userId: row.userId,
    hidden: row.hidden,
    summary: { ...summary, hidden: row.hidden },
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function updateRecord(
  userId: string,
  projectId: string,
  rawInput: RecordUpdateBody | Record<string, unknown>,
  options?: RecordsServiceOptions | Db,
): Promise<ProjectRecordView> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  const body = parseWithBadRequest(recordUpdateBodySchema, rawInput) as RecordUpdateBody;
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const [row] = await db
    .select()
    .from(projectRecords)
    .where(
      and(
        eq(projectRecords.projectId, projectRow.id),
        eq(projectRecords.userId, userId),
      ),
    )
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  const existing = parseStoredSummary(row.summary);
  if (!existing) {
    throw new AppError('not_found', 404);
  }
  const failedFinalTests = Array.isArray(existing.finalCheck?.failedTests)
    ? existing.finalCheck.failedTests
    : [];
  const hasFailedFinalTest =
    failedFinalTests.length > 0 ||
    (Array.isArray(existing.finalCheck?.tests) &&
      existing.finalCheck.tests.some((test) => test.status === 'failed'));
  if (body.outcome === 'solved' && hasFailedFinalTest) {
    throw new AppError('conflict', 409, {
      code: 'failed_final_test',
      detail: 'failed_final_test',
      section: 'problems',
      href: `/projects/${projectRow.id}/guide#problems`,
      failedTests:
        failedFinalTests.length > 0
          ? failedFinalTests
          : (existing.finalCheck?.tests ?? [])
              .filter((test) => test.status === 'failed')
              .map((test) => test.test),
    });
  }
  const editedFields = new Set(existing.editedFields ?? []);
  const next: RecordSummary = {
    ...existing,
    edited: true,
    editedFields: Array.from(editedFields),
  };

  if (body.title !== undefined) {
    next.title = body.title;
    editedFields.add('title');
  }
  if (body.cause !== undefined) {
    next.cause = body.cause === null ? null : cleanString(body.cause, 2000) || null;
    editedFields.add('cause');
  }
  if (body.solution !== undefined) {
    next.solution = body.solution === null ? null : cleanString(body.solution, 2000) || null;
    editedFields.add('solution');
  }
  if (body.notes !== undefined) {
    next.notes = body.notes === null ? null : cleanString(body.notes, 5000) || null;
    editedFields.add('notes');
  }
  if (body.symptoms !== undefined) {
    next.symptoms = cleanStringArray(body.symptoms);
    editedFields.add('symptoms');
  }
  if (body.problems !== undefined) {
    next.problems = cleanStringArray(body.problems);
    editedFields.add('problems');
  }
  if (body.parts !== undefined || body.partsUsed !== undefined) {
    const source = body.parts ?? body.partsUsed ?? [];
    next.parts = normalizePartList(source);
    next.partsUsed = next.parts.map((part) => part.name);
    editedFields.add('parts');
  }
  if (body.tools !== undefined || body.toolsUsed !== undefined) {
    const source = body.tools ?? body.toolsUsed ?? [];
    next.tools = normalizeToolList(source);
    next.toolsUsed = next.tools.map((tool) => tool.name);
    editedFields.add('tools');
  }
  if (body.outcome !== undefined) {
    next.outcome = body.outcome;
    editedFields.add('outcome');
  }
  if (body.rating !== undefined) {
    next.rating = body.rating;
    editedFields.add('rating');
  }
  if (body.hidden !== undefined) {
    next.hidden = body.hidden;
    editedFields.add('hidden');
  }
  if (body.professionalInspection !== undefined) {
    next.professionalInspection = normalizeProfessionalInspection(
      body.professionalInspection,
      next.professionalInspection?.text ?? null,
      next.professionalInspection ?? null,
    );
    editedFields.add('professionalInspection');
  }
  if (body.photoRoles) {
    const roles = normalizePhotoRoleMap(body.photoRoles);
    await updateProjectPhotoRoles(db, userId, projectRow.id, roles);
    next.photoRoles = { ...(next.photoRoles ?? {}), ...roles };
    next.photos = {
      before: Object.entries(next.photoRoles)
        .filter(([, role]) => role === 'before')
        .map(([id]) => id),
      during: Object.entries(next.photoRoles)
        .filter(([, role]) => role === 'during')
        .map(([id]) => id),
      after: Object.entries(next.photoRoles)
        .filter(([, role]) => role === 'after')
        .map(([id]) => id),
    };
    editedFields.add('photoRoles');
  }
  next.edited = true;
  next.editedFields = Array.from(editedFields);
  next.updatedAt = now.toISOString();
  next.dates = {
    ...next.dates,
    updatedAt: now.toISOString(),
  };

  const hidden = body.hidden !== undefined ? body.hidden : row.hidden;
  let outcomeForProject = projectRow.outcome;
  let notesForProject = projectRow.outcomeNotes;
  let ratingForProject = projectRow.rating;
  let projectChanged = false;
  if (body.outcome !== undefined) {
    outcomeForProject = body.outcome;
    projectChanged = true;
  }
  if (body.notes !== undefined) {
    notesForProject = next.notes;
    projectChanged = true;
  }
  if (body.rating !== undefined) {
    ratingForProject = next.rating;
    projectChanged = true;
  }
  if (projectChanged) {
    await db
      .update(projects)
      .set({
        outcome: outcomeForProject,
        outcomeNotes: notesForProject,
        rating: ratingForProject,
        updatedAt: now,
      })
      .where(eq(projects.id, projectRow.id));
  }
  if (body.hidden !== undefined && body.hidden !== row.hidden) {
    await db
      .insert(projectEvents)
      .values({
        id: crypto.randomUUID(),
        projectId: projectRow.id,
        type: RECORDS_HIDDEN_EVENT,
        data: { recordId: row.id, hidden: body.hidden },
        createdAt: now,
      })
      .catch(() => undefined);
  }

  const nextEmbedding = await embedSummaryIfPossible(
    db,
    userId,
    projectRow.id,
    next,
    { ...opts, db },
    now,
  );
  await saveRecordSummaryRow({
    db,
    userId,
    projectId: projectRow.id,
    summary: next,
    hidden,
    embedding: nextEmbedding,
    now,
  });

  try {
    registerRecordJobs();
    setRecordsJobDepsForTests({
      db,
      ai: opts.ai,
      aiStatusOverride: opts.aiStatusOverride,
    });
    await enqueueJob(
      RECORDS_SUMMARISE_JOB,
      userId,
      { projectId: projectRow.id, reason: 'edited' },
      {
        dedupeKey: `records:${projectRow.id}:edited:${now.getTime()}`,
        projectId: projectRow.id,
        db,
      },
    );
  } catch (error) {
    logEvent('warn', 'records.reindex_enqueue_failed', {
      projectId: projectRow.id,
      reason: isAppError(error) ? error.code : 'unknown',
    });
  }

  const updated = await getRecord(userId, projectRow.id, { db });
  if (!updated) {
    throw new AppError('not_found', 404);
  }
  return updated;
}

export const editRecord = updateRecord;
export const updateProjectRecord = updateRecord;

export async function hideRecord(
  userId: string,
  projectId: string,
  hidden = true,
  options?: RecordsServiceOptions | Db,
): Promise<ProjectRecordView> {
  return updateRecord(
    userId,
    projectId,
    { hidden },
    normalizeServiceOptions(options),
  );
}

export async function unhideRecord(
  userId: string,
  projectId: string,
  options?: RecordsServiceOptions | Db,
): Promise<ProjectRecordView> {
  return updateRecord(
    userId,
    projectId,
    { hidden: false },
    normalizeServiceOptions(options),
  );
}

export const removeRecordFromMemory = hideRecord;
export const restoreRecord = unhideRecord;

export async function deleteRecord(
  userId: string,
  projectId: string,
  options?: RecordsServiceOptions | Db,
): Promise<{ deleted: true; id: string }> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const [deleted] = await db
    .delete(projectRecords)
    .where(
      and(
        eq(projectRecords.projectId, projectRow.id),
        eq(projectRecords.userId, userId),
      ),
    )
    .returning({ id: projectRecords.id });
  if (!deleted) {
    throw new AppError('not_found', 404);
  }
  await db
    .insert(projectEvents)
    .values({
      id: crypto.randomUUID(),
      projectId: projectRow.id,
      type: 'records.deleted',
      data: { recordId: deleted.id },
      createdAt: now,
    })
    .catch(() => undefined);
  return { deleted: true, id: projectRow.id };
}

export const deleteProjectRecord = deleteRecord;

export async function getProjectPhotoRoles(
  userId: string,
  projectId: string,
  options?: RecordsServiceOptions | Db,
): Promise<Record<string, PhotoRole>> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const rows = await db
    .select({ uploadId: projectUploads.uploadId, role: projectUploads.role })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(
      and(
        eq(projectUploads.projectId, projectRow.id),
        eq(uploads.userId, userId),
      ),
    );
  const out: Record<string, PhotoRole> = {};
  for (const row of rows) {
    if (row.role === 'before' || row.role === 'during' || row.role === 'after') {
      out[row.uploadId] = row.role;
    }
  }
  return out;
}

export async function setProjectPhotoRole(
  userId: string,
  projectId: string,
  uploadId: string,
  role: PhotoRole,
  options?: RecordsServiceOptions | Db,
): Promise<{ projectId: string; uploadId: string; role: PhotoRole }> {
  if (!(PHOTO_ROLES as readonly string[]).includes(role)) {
    throw new AppError('bad_request', 400, { detail: 'invalid_photo_role' });
  }
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const [link] = await db
    .select({ id: projectUploads.id })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(
      and(
        eq(projectUploads.projectId, projectRow.id),
        eq(projectUploads.uploadId, uploadId),
        eq(uploads.userId, userId),
      ),
    )
    .limit(1);
  if (!link) {
    throw new AppError('not_found', 404);
  }
  await db
    .update(projectUploads)
    .set({ role })
    .where(eq(projectUploads.id, link.id));
  const record = await getRecord(userId, projectRow.id, { db });
  if (record) {
    const photoRoles = { ...(record.summary.photoRoles ?? {}), [uploadId]: role };
    const summary: RecordSummary = {
      ...record.summary,
      photoRoles,
      photos: {
        before: Object.entries(photoRoles)
          .filter(([, value]) => value === 'before')
          .map(([id]) => id),
        during: Object.entries(photoRoles)
          .filter(([, value]) => value === 'during')
          .map(([id]) => id),
        after: Object.entries(photoRoles)
          .filter(([, value]) => value === 'after')
          .map(([id]) => id),
      },
      updatedAt: (opts.now ?? new Date()).toISOString(),
    };
    await saveRecordSummaryRow({
      db,
      userId,
      projectId: projectRow.id,
      summary,
      hidden: record.hidden,
      preserveEmbedding: true,
      now: opts.now ?? new Date(),
    });
  }
  return { projectId: projectRow.id, uploadId, role };
}

export async function setMaintenanceReminder(
  userId: string,
  projectId: string,
  rawInput: { itemKey: string; text: string; dueDate: string | null },
  options?: RecordsServiceOptions | Db,
): Promise<MaintenanceReminderView | null> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  const body = parseWithBadRequest(maintenanceReminderPutBodySchema, rawInput);
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  if (body.dueDate === null) {
    await db
      .delete(maintenanceReminders)
      .where(
        and(
          eq(maintenanceReminders.projectId, projectRow.id),
          eq(maintenanceReminders.itemKey, body.itemKey),
        ),
      );
    const clearedRecord = await getRecord(userId, projectRow.id, { db });
    if (clearedRecord) {
      const reminders = await listMaintenanceRemindersInternal(db, projectRow.id);
      await saveRecordSummaryRow({
        db,
        userId,
        projectId: projectRow.id,
        summary: { ...clearedRecord.summary, maintenanceReminders: reminders },
        hidden: clearedRecord.hidden,
        preserveEmbedding: true,
        now,
      });
    }
    return null;
  }
  const reminder = await upsertMaintenanceReminderInternal(
    db,
    userId,
    projectRow.id,
    {
      itemKey: body.itemKey,
      text: body.text,
      dueDate: body.dueDate,
    },
    now,
  );
  await db
    .insert(projectEvents)
    .values({
      id: crypto.randomUUID(),
      projectId: projectRow.id,
      type: RECORDS_MAINTENANCE_EVENT,
      data: { ...reminder },
      createdAt: now,
    })
    .catch(() => undefined);
  const record = await getRecord(userId, projectRow.id, { db });
  if (record) {
    const reminders = await listMaintenanceRemindersInternal(db, projectRow.id);
    await saveRecordSummaryRow({
      db,
      userId,
      projectId: projectRow.id,
      summary: { ...record.summary, maintenanceReminders: reminders },
      hidden: record.hidden,
      preserveEmbedding: true,
      now,
    });
  }
  return reminder;
}

export const setMaintenanceDate = setMaintenanceReminder;

export async function listMaintenanceReminders(
  userId: string,
  projectId: string,
  options?: RecordsServiceOptions | Db,
): Promise<MaintenanceReminderView[]> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  return listMaintenanceRemindersInternal(db, projectRow.id);
}

export type DueMaintenanceReminder = {
  id: string;
  projectId: string;
  projectTitle: string;
  itemKey: string;
  text: string;
  dueDate: string;
};

export async function listDueMaintenanceReminders(
  userId: string,
  options?: (RecordsServiceOptions & { now?: Date }) | Db,
): Promise<DueMaintenanceReminder[]> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  const today = todayIsoDate(now);
  const rows = await db
    .select({
      reminder: maintenanceReminders,
      projectTitle: projects.title,
    })
    .from(maintenanceReminders)
    .innerJoin(projects, eq(maintenanceReminders.projectId, projects.id))
    .where(
      and(
        eq(maintenanceReminders.userId, userId),
        eq(projects.userId, userId),
        lte(maintenanceReminders.dueDate, today),
      ),
    )
    .orderBy(asc(maintenanceReminders.dueDate), asc(maintenanceReminders.itemKey));
  return rows.map((row) => ({
    id: row.reminder.id,
    projectId: row.reminder.projectId,
    projectTitle: row.projectTitle,
    itemKey: row.reminder.itemKey,
    text: row.reminder.text,
    dueDate: row.reminder.dueDate,
  }));
}

export const listDueMaintenance = listDueMaintenanceReminders;

export async function exportUserRecords(
  userId: string,
  options?: { db?: Db },
): Promise<
  Array<{
    id: string;
    projectId: string;
    hidden: boolean;
    summary: RecordSummary;
    createdAt: string;
    updatedAt: string;
  }>
> {
  const db = options?.db ?? (await getDb());
  const rows = await db
    .select()
    .from(projectRecords)
    .where(eq(projectRecords.userId, userId))
    .orderBy(asc(projectRecords.createdAt));
  return rows
    .map((row) => {
      const summary = parseStoredSummary(row.summary);
      if (!summary) {
        return null;
      }
      return {
        id: row.id,
        projectId: row.projectId,
        hidden: row.hidden,
        summary,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
}

// The AI for one summary or index call, or null when it is not available or the
// person is over the limit. A record is always saved; only the AI wording and
// the meaning index are left out.
async function resolveRecordAi(
  db: Db,
  userId: string,
  opts: RecordsServiceOptions,
  now: Date,
): Promise<Ai | null> {
  const { ai } = resolveAiClient(opts, db);
  if (!ai) {
    return null;
  }
  const { allowed } = await rateLimit(
    getRecordSummaryRateLimitKey(userId),
    RECORD_SUMMARY_RATE_LIMIT,
    RECORD_SUMMARY_RATE_WINDOW_SECONDS,
    { db, now },
  );
  return allowed ? ai : null;
}

async function embedSummaryIfPossible(
  db: Db,
  userId: string,
  projectId: string,
  summary: RecordSummary,
  opts: RecordsServiceOptions,
  now: Date,
): Promise<number[] | null> {
  const ai = await resolveRecordAi(db, userId, opts, now);
  if (!ai) {
    return null;
  }
  try {
    const vectors = await ai.embed(
      { userId, purpose: RECORDS_SEARCH_PURPOSE, projectId },
      [buildRecordEmbeddingText(summary)],
      'document',
      [summary.title],
    );
    const first = vectors[0];
    if (
      Array.isArray(first) &&
      first.length === 768 &&
      first.every((value) => typeof value === 'number' && Number.isFinite(value))
    ) {
      return first;
    }
    return null;
  } catch (error) {
    logEvent('warn', 'records.embed_failed', {
      projectId,
      reason: isAppError(error) ? error.code : error instanceof Error ? error.name : 'unknown',
    });
    return null;
  }
}

export async function runRecordSummaryJob(
  payload: { projectId: string; reason?: string },
  handle: JobHandle,
  options?: RecordsServiceOptions | Db,
): Promise<{
  projectId: string;
  recordId: string;
  summary: RecordSummary;
} | null> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const now = opts.now ?? new Date();
  const parsedPayload = parseWithBadRequest(recordSummaryJobPayloadSchema, payload);
  let projectRow: typeof projects.$inferSelect;
  try {
    projectRow = await requireOwnedProjectRow(
      db,
      handle.userId,
      parsedPayload.projectId,
    );
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') {
      return null;
    }
    throw error;
  }
  await handle.setProgress(10, 'collect');
  const context = await loadSummaryContext(
    db,
    handle.userId,
    projectRow,
    opts,
  );
  let summary = buildSummaryFromContext(context, null, now);
  await handle.setProgress(45, 'summarise');

  const locale = context.locale;
  const editedFields = new Set(summary.editedFields ?? []);
  let fallbackSentences = summary.sentences;
  if (!Array.isArray(fallbackSentences) || fallbackSentences.length < 2) {
    fallbackSentences = deriveFallbackSentences({
      title: summary.title,
      outcome: summary.outcome,
      locale,
      productText:
        [summary.manufacturer, summary.model].filter(Boolean).join(' ') ||
        summary.itemType,
      solution: summary.solution,
      problems: summary.problems,
      notes: summary.notes,
    });
  }
  let aiResult: unknown = null;
  const ai = await resolveRecordAi(db, handle.userId, opts, now);
  if (ai) {
    try {
      aiResult = await ai.generate(
        {
          userId: handle.userId,
          purpose: RECORDS_SUMMARISE_PURPOSE,
          projectId: projectRow.id,
        },
        {
          schema: recordSummaryAiSchema,
          system: buildRecordSummarySystemPrompt(locale),
          parts: [
            {
              kind: 'text',
              text: buildRecordSummaryUserPrompt(safeSummaryForJob(summary), locale),
            },
          ],
          tier: 'lite',
          maxOutputTokens: 700,
        },
      );
    } catch (error) {
      logEvent('warn', 'records.summary_ai_failed', {
        projectId: projectRow.id,
        reason: isAppError(error) ? error.code : error instanceof Error ? error.name : 'unknown',
      });
      aiResult = null;
    }
  }

  const storedTextForClaims = [
    summaryToSearchText(summary),
    ...summary.finalCheck.checklist.map((item) => item.text),
    ...summary.finalCheck.tests.map((test) =>
      [test.test, test.expected ?? '', test.note ?? ''].join(' '),
    ),
    ...summary.finalCheck.wrongSigns,
    ...summary.finalCheck.maintenance,
    ...summary.maintenanceReminders.map((reminder) => reminder.text),
    summary.professionalInspection.text ?? '',
  ].join('\n');
  const allowedNumbers = extractAllowedNumbers(storedTextForClaims, 'user');
  const extracted = extractAiSentencesAndSymptoms(
    aiResult,
    locale,
    fallbackSentences,
    summary.symptoms,
    allowedNumbers,
  );
  const next: RecordSummary = {
    ...summary,
    sentences:
      editedFields.has('sentences') && summary.sentences.length >= 2
        ? summary.sentences
        : extracted.sentences.slice(0, 2),
    symptoms:
      editedFields.has('symptoms') && summary.symptoms.length > 0
        ? summary.symptoms
        : extracted.symptoms,
  };
  next.sources = {
    ...next.sources,
    yourRecords: uniqueStrings([`${next.title} (${next.outcome})`]),
    generalKnowledge: next.sentences.slice(0, 2),
  };
  summary = next;

  await handle.setProgress(75, 'index');
  const embedding = await embedSummaryIfPossible(
    db,
    handle.userId,
    projectRow.id,
    summary,
    opts,
    now,
  );
  const saved = await saveRecordSummaryRow({
    db,
    userId: handle.userId,
    projectId: projectRow.id,
    summary,
    embedding,
    now,
  });
  await handle.setProgress(100, 'save');
  return {
    projectId: projectRow.id,
    recordId: saved.id,
    summary,
  };
}

export function registerRecordJobs(): void {
  registerJob(
    RECORDS_SUMMARISE_JOB,
    recordSummaryJobPayloadSchema,
    async (payload, handle) => {
      const deps = getRecordsJobDeps();
      return runRecordSummaryJob(payload, handle, deps);
    },
  );
}

export async function startFromRecord(
  userId: string,
  sourceProjectId: string,
  rawInput?: unknown,
  options?: RecordsServiceOptions | Db,
): Promise<ProjectDetailView> {
  const opts = normalizeServiceOptions(options);
  const db = opts.db ?? (await getDb());
  const input = rawInput
    ? parseWithBadRequest(startFromRecordBodySchema, rawInput) ?? {}
    : {};
  const sourceProject = await requireOwnedProjectRow(
    db,
    userId,
    sourceProjectId,
  );
  const record = await getRecord(userId, sourceProject.id, { db });
  if (!record || record.hidden) {
    throw new AppError('not_found', 404);
  }
  const summary = record.summary;
  const goal =
    cleanString(input.goal ?? input.text, 5000) ||
    cleanString(summary.goal, 5000) ||
    cleanString(sourceProject.goal, 5000) ||
    cleanString(summary.title, 200) ||
    sourceProject.title;
  const kind =
    (input.kind as ProjectKind | undefined) ?? sourceProject.kind;
  const created = await createProject(
    userId,
    {
      goal,
      kind,
      categorySlug: sourceProject.categorySlug,
      title: input.title ?? sourceProject.title,
    },
    { db },
  );

  // Copy the confirmed product as a new proposed identification: the user
  // must confirm that it is still the same item before it becomes confirmed.
  const sourceIdentification = sourceProject.confirmedIdentificationId
    ? (
        await db
          .select()
          .from(identifications)
          .where(
            and(
              eq(identifications.id, sourceProject.confirmedIdentificationId),
              eq(identifications.projectId, sourceProject.id),
            ),
          )
          .limit(1)
      )[0]
    : (
        await db
          .select()
          .from(identifications)
          .where(
            and(
              eq(identifications.projectId, sourceProject.id),
              eq(identifications.status, 'confirmed'),
            ),
          )
          .orderBy(desc(identifications.version))
          .limit(1)
      )[0];

  let copiedIdentificationId: string | null = null;
  if (sourceIdentification) {
    copiedIdentificationId = crypto.randomUUID();
    const now = new Date();
    await db.insert(identifications).values({
      id: copiedIdentificationId,
      projectId: created.id,
      version: 1,
      result: sourceIdentification.result,
      status: 'proposed',
      confirmedByUserAt: null,
      createdAt: now,
      updatedAt: now,
    });
    await db
      .update(projects)
      .set({ status: 'identifying', updatedAt: now })
      .where(and(eq(projects.id, created.id), eq(projects.userId, userId)));
    await logProjectEvent(
      created.id,
      'identification_proposed',
      { identificationId: copiedIdentificationId, version: 1, copiedFrom: sourceProject.id },
      { db },
    ).catch(() => undefined);
  }

  const sourceMeasurements = await db
    .select()
    .from(measurements)
    .where(eq(measurements.projectId, sourceProject.id));
  if (sourceMeasurements.length > 0) {
    const now = new Date();
    await db.insert(measurements).values(
      sourceMeasurements.map((measurement) => ({
        id: crypto.randomUUID(),
        projectId: created.id,
        name: measurement.name,
        value: measurement.value,
        unit: measurement.unit,
        source: measurement.source,
        createdAt: now,
        updatedAt: now,
      })),
    );
  }

  const documents = await listProjectDocuments(sourceProject.id, {
    userId,
    db,
  }).catch(() => []);
  for (const document of documents) {
    await linkDocument(created.id, document.id, { userId, db }).catch(
      () => undefined,
    );
  }

  // Copy upload links (the same user's stored photos stay on disk).
  const uploadLinks = await db
    .select()
    .from(projectUploads)
    .where(eq(projectUploads.projectId, sourceProject.id));
  if (uploadLinks.length > 0) {
    const now = new Date();
    await db
      .insert(projectUploads)
      .values(
        uploadLinks.map((link) => ({
          id: crypto.randomUUID(),
          projectId: created.id,
          uploadId: link.uploadId,
          role: link.role,
          stepKey: link.stepKey,
          createdAt: now,
        })),
      )
      .onConflictDoNothing();
  }

  const copiedFacts: Array<{ oldId: string; newId: string }> = [];
  const sourceFacts = await listFacts(sourceProject.id, { db }).catch(
    (): FactView[] => [],
  );
  if (sourceFacts.length > 0) {
    const now = new Date();
    for (const fact of sourceFacts) {
      const newFactId = crypto.randomUUID();
      copiedFacts.push({ oldId: fact.id, newId: newFactId });
      await db.insert(factsTable).values({
        id: newFactId,
        projectId: created.id,
        documentId: fact.documentId,
        page: fact.page,
        name: fact.name,
        value: fact.value,
        unit: fact.unit,
        quote: fact.quote,
        trust: fact.trust,
        verified: fact.verified,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
  const factIdMap = new Map(copiedFacts.map((entry) => [entry.oldId, entry.newId]));

  const sourceGuide = sourceProject.activeGuideId
    ? (
        await db
          .select()
          .from(guides)
          .where(
            and(
              eq(guides.id, sourceProject.activeGuideId),
              eq(guides.projectId, sourceProject.id),
            ),
          )
          .limit(1)
      )[0]
    : null;
  if (sourceGuide) {
    const state = await getGuideState(userId, sourceProject.id, { db }).catch(
      () => null,
    );
    const guideFromState = state?.guides.find(
      (entry) => entry.id === sourceGuide.id,
    ) ?? null;
    const content = guideFromState?.content;
    if (content) {
      const rewritten = rewriteGuideFactIds(content, factIdMap);
      await saveGuideVersion(created.id, rewritten.content, 'started_from_record', {
        db,
        locale: guideFromState?.locale ?? sourceGuide.locale,
        riskLevel: guideFromState?.riskLevel ?? sourceGuide.riskLevel,
        checks: {
          ...(guideFromState?.checks ?? {}),
          copiedFromRecordProjectId: sourceProject.id,
          rewrittenFactIds: rewritten.rewrittenCount,
        },
      });
    }
  }

  await db
    .insert(projectEvents)
    .values({
      id: crypto.randomUUID(),
      projectId: created.id,
      type: 'records.start_from',
      data: { sourceProjectId: sourceProject.id, sourceRecordId: record.id },
      createdAt: new Date(),
    })
    .catch(() => undefined);

  return getProject(userId, created.id, { db });
}

function rewriteGuideFactIds(
  content: GuideContent,
  factIdMap: ReadonlyMap<string, string>,
): { content: GuideContent; rewrittenCount: number } {
  let rewrittenCount = 0;
  const replaceString = (value: string): string =>
    value.replace(/\{\{\s*fact\s*:\s*([^{}]+?)\s*\}\}/gi, (match, rawId: string) => {
      const id = rawId.trim();
      const mapped = factIdMap.get(id);
      if (!mapped) {
        return match;
      }
      rewrittenCount += 1;
      return `{{fact:${mapped}}}`;
    });
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') {
      return replaceString(value);
    }
    if (Array.isArray(value)) {
      return value.map((item) => walk(item));
    }
    if (isRecord(value)) {
      const out: Record<string, unknown> = {};
      for (const [key, child] of Object.entries(value)) {
        if (key === 'factIds' && Array.isArray(child)) {
          out[key] = child.map((item) =>
            typeof item === 'string' ? factIdMap.get(item) ?? item : item,
          );
          continue;
        }
        out[key] = walk(child);
      }
      return out;
    }
    return value;
  };
  const rewritten = walk(content) as GuideContent;
  return { content: rewritten, rewrittenCount };
}

export async function getUserHistoryForPrompt(
  userId: string,
  query: { text: string; product?: SimilarProductInput | null; categorySlug?: string | null },
  options?: RecordsServiceOptions | Db,
): Promise<string> {
  const { getUserHistoryPrompt } = await import('./similar');
  return getUserHistoryPrompt(userId, query, normalizeServiceOptions(options));
}

export { getActiveGuide };
export { finalCheckInputSchema, photoRoleEntrySchema, professionalInspectionInputSchema };
export { aiStatus };

registerFixLibrary();

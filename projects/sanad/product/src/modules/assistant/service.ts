import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import arAssistantMessages from '../../../messages/ar/assistant.json' with { type: 'json' };
import enAssistantMessages from '../../../messages/en/assistant.json' with { type: 'json' };
import { getDb, type Db } from '@/db/client';
import {
  conversations,
  guides,
  jobs,
  messages,
  projects,
  projectEvents,
  type LocaleCode,
  type ExperienceLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { listFacts } from '@/modules/claims/facts';
import {
  maskClaims,
  scanClaims,
  type AllowedNumber,
  type ClaimHit,
} from '@/modules/claims/scan';
import type { FactView } from '@/modules/claims/types';
import { getActiveGuide, saveGuideVersion } from '@/modules/guides/service';
import {
  parseStoredGuideContent,
  toGuideView,
} from '@/modules/guides/compose';
import {
  guideStepSchema,
  type GuideContent,
  type GuideView,
} from '@/modules/guides/types';
import { addProjectUploads } from '@/modules/projects/service';
import { EMERGENCY_DATA } from '@/modules/safety/rules';
import { createHiddenSpaceReader } from './hidden-spaces';
import {
  evaluateRules,
  getRiskLevelNow,
  maxRiskLevel,
  normalizeSafetyText,
} from '@/modules/safety/service';
import { consume } from '@/modules/plans/service';
import {
  riskLevelRank,
  type EmergencyActionKey,
  type RuleMatch,
  type SafetyRuleEvaluation,
} from '@/modules/safety/types';
import type { Upload } from '@/modules/uploads/types';
import {
  sanitizePhotoMarks,
  type PhotoMark,
} from '@/modules/visuals/types';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiStatus,
} from '@/server/ai';
import { ensureUserProfile } from '@/server/auth';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
import { logEvent } from '@/server/log';
import { getStorage, type Storage } from '@/server/storage';
import {
  loadAssistantContext,
  loadAssistantImageParts,
  loadUploadsMapForAssistant,
  toAssistantMessageView,
  type AssistantContext,
} from './context';
import {
  buildAssistantRewriteSystemPrompt,
  buildAssistantRewriteUserParts,
  buildAssistantSummarizeSystemPrompt,
  buildAssistantSummarizeUserParts,
  buildAssistantSystemPrompt,
  buildAssistantUserParts,
} from './prompts';
import {
  ASSISTANT_ANSWER_JOB_TYPE,
  ASSISTANT_ANSWER_PURPOSE,
  ASSISTANT_CHECK_JOB_TYPE,
  ASSISTANT_CHECK_PURPOSE,
  ASSISTANT_DECISION_RANK,
  ASSISTANT_RECENT_MESSAGES,
  ASSISTANT_REWRITE_PURPOSE,
  ASSISTANT_SUMMARIZE_PURPOSE,
  ASSISTANT_SUMMARY_KIND,
  ASSISTANT_SUMMARIZE_THRESHOLD,
  ASSISTANT_UNSOLVED_LIMIT,
  MAX_ASSISTANT_MESSAGE_CHARS,
  MAX_ASSISTANT_MESSAGE_FILES,
  assistantAnswerJobPayloadSchema,
  assistantAnswerSchema,
  assistantCheckJobPayloadSchema,
  assistantCheckSchema,
  assistantSummarySchema,
  parseStoredAssistantSummaryContent,
  parseStoredAssistantContent,
  type AssistantAnswer,
  type AssistantAnswerJobPayload,
  type AssistantCheckJobPayload,
  type AssistantCheckResult,
  type AssistantConversationView,
  type AssistantDecision,
  type AssistantEventData,
  type AssistantFeedback,
  type AssistantGuideChangeInput,
  type AssistantJobView,
  type AssistantMessageView,
  type AssistantMode,
  type AssistantStoredAnswerContent,
  type AssistantStoredCheckContent,
  type AssistantStoredChecks,
  type AssistantStoredContent,
  type AssistantStoredSummaryContent,
  type AssistantUserMessageView,
} from './types';

export type AssistantServiceOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  storage?: Storage;
  now?: Date;
};

export type AssistantSendInput = {
  text?: string;
  uploadIds?: readonly string[];
  stepKey?: string | null;
  guideId?: string | null;
  mode?: AssistantMode;
  locale?: LocaleCode;
};

export type AssistantFeedbackResult = {
  ok: true;
  message: AssistantMessageView;
  feedback: AssistantFeedback;
  attempts: number;
  escalate: boolean;
};

export type AssistantGuideChangeResult = {
  ok: true;
  guide: GuideView;
  guideId: string;
  version: number;
  change: {
    kind: 'correction' | 'extra_step';
    stepKey: string | null;
    title: string;
    instructions: string[];
  } | null;
  alreadyAdded: boolean;
  message?: AssistantMessageView;
};

export type AssistantJobResult = {
  conversationId: string;
  messageId: string;
  decision: AssistantDecision;
  checks: {
    hitCount: number;
    rewritten: boolean;
    masked: boolean;
  };
};

export type AssistantSendResult = {
  message: AssistantUserMessageView;
  jobId: string | null;
  assistantMessage?: AssistantMessageView;
  emergency?: true;
  emergencyActionKeys?: EmergencyActionKey[];
};

const SERVICE_TEXT: Record<LocaleCode, Record<string, string>> = {
  en: enAssistantMessages.server,
  ar: arAssistantMessages.server,
};

function serverText(
  locale: LocaleCode,
  key: string,
  vars?: Record<string, string>,
): string {
  let text =
    SERVICE_TEXT[locale][key] ??
    SERVICE_TEXT.en[key] ??
    key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(value);
    }
  }
  return text;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function localized(
  value: { en: string; ar: string } | null | undefined,
  locale: LocaleCode,
): string {
  if (!value) {
    return '';
  }
  return ((locale === 'ar' ? value.ar : value.en) ||
    (locale === 'ar' ? value.en : value.ar) ||
    '').trim();
}

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`;
}

function combineTexts(...parts: string[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out.join('\n\n');
}

const GLOBAL_ASSISTANT_DEPS_KEY = '__sanadAssistantJobDeps__' as const;
const GLOBAL_ASSISTANT_PROJECT_LOCKS_KEY =
  '__sanadAssistantProjectLocks__' as const;
const GLOBAL_ASSISTANT_CONVERSATION_LOCKS_KEY =
  '__sanadAssistantConversationLocks__' as const;

type GlobalWithAssistant = typeof globalThis & {
  [GLOBAL_ASSISTANT_DEPS_KEY]?: AssistantServiceOptions | null;
  [GLOBAL_ASSISTANT_PROJECT_LOCKS_KEY]?: Map<string, Promise<void>>;
  [GLOBAL_ASSISTANT_CONVERSATION_LOCKS_KEY]?: Map<
    string,
    Promise<void>
  >;
};

export function setAssistantJobDepsForTests(
  deps: AssistantServiceOptions | null,
): void {
  const store = globalThis as GlobalWithAssistant;
  store[GLOBAL_ASSISTANT_DEPS_KEY] = deps;
}

function getAssistantJobDeps(): AssistantServiceOptions {
  const store = globalThis as GlobalWithAssistant;
  return store[GLOBAL_ASSISTANT_DEPS_KEY] ?? {};
}

function mergeAssistantJobDeps(opts: AssistantServiceOptions): void {
  const store = globalThis as GlobalWithAssistant;
  const previous = getAssistantJobDeps();
  const next: AssistantServiceOptions = { ...previous };
  if (opts.db) next.db = opts.db;
  if (opts.ai) next.ai = opts.ai;
  if (opts.aiStatusOverride) next.aiStatusOverride = opts.aiStatusOverride;
  if (opts.storage) next.storage = opts.storage;
  if (opts.now) next.now = opts.now;
  store[GLOBAL_ASSISTANT_DEPS_KEY] = next;
}

function resolveJobOptions(
  opts?: AssistantServiceOptions,
): AssistantServiceOptions {
  if (opts && Object.keys(opts).length > 0) {
    return opts;
  }
  return getAssistantJobDeps();
}

function getLockMap(
  key:
    | typeof GLOBAL_ASSISTANT_PROJECT_LOCKS_KEY
    | typeof GLOBAL_ASSISTANT_CONVERSATION_LOCKS_KEY,
): Map<string, Promise<void>> {
  const store = globalThis as GlobalWithAssistant;
  let map = store[key];
  if (!map) {
    map = new Map<string, Promise<void>>();
    store[key] = map;
  }
  return map;
}

async function withLock<T>(
  map: Map<string, Promise<void>>,
  key: string,
  fn: () => Promise<T>,
): Promise<T> {
  const previous = map.get(key) ?? Promise.resolve();
  let release: () => void = () => {};
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => current);
  map.set(key, tail);
  await previous.catch(() => undefined);
  try {
    return await fn();
  } finally {
    release();
    if (map.get(key) === tail) {
      map.delete(key);
    }
  }
}

function resolveAiClient(opts: AssistantServiceOptions, db: Db): Ai {
  if (opts.ai) {
    return opts.ai;
  }
  if (opts.db) {
    return createAi({ db });
  }
  return getAi();
}

function assertAiAvailable(opts: AssistantServiceOptions): void {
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

async function getOrCreateConversationRow(
  db: Db,
  userId: string,
  project: typeof projects.$inferSelect,
  now: Date,
): Promise<typeof conversations.$inferSelect> {
  return withLock(
    getLockMap(GLOBAL_ASSISTANT_PROJECT_LOCKS_KEY),
    `${userId}:${project.id}`,
    async () => {
      const [existing] = await db
        .select()
        .from(conversations)
        .where(
          and(
            eq(conversations.userId, userId),
            eq(conversations.projectId, project.id),
          ),
        )
        .orderBy(asc(conversations.createdAt), asc(conversations.id))
        .limit(1);
      if (existing) {
        return existing;
      }
      const row: typeof conversations.$inferSelect = {
        id: crypto.randomUUID(),
        userId,
        projectId: project.id,
        title: project.title.slice(0, 200),
        createdAt: now,
        updatedAt: now,
      };
      await db.insert(conversations).values(row);
      return row;
    },
  );
}

function toJobView(row: typeof jobs.$inferSelect): AssistantJobView {
  const payload = isRecord(row.payload) ? row.payload : {};
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    progress: row.progress,
    stageKey: row.stageKey,
    errorCode: row.errorCode,
    messageId:
      typeof payload.messageId === 'string' ? payload.messageId : null,
  };
}

async function findActiveAssistantJob(
  db: Db,
  userId: string,
  conversationId: string,
): Promise<typeof jobs.$inferSelect | null> {
  const [row] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.userId, userId),
        inArray(jobs.type, [
          ASSISTANT_ANSWER_JOB_TYPE,
          ASSISTANT_CHECK_JOB_TYPE,
        ]),
        inArray(jobs.status, ['queued', 'running']),
        sql`${jobs.payload}->>'conversationId' = ${conversationId}`,
      ),
    )
    .orderBy(desc(jobs.createdAt))
    .limit(1);
  return row ?? null;
}

async function findFailedAssistantJobForMessage(
  db: Db,
  userId: string,
  conversationId: string,
  messageId: string,
): Promise<typeof jobs.$inferSelect | null> {
  const [row] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.userId, userId),
        inArray(jobs.type, [
          ASSISTANT_ANSWER_JOB_TYPE,
          ASSISTANT_CHECK_JOB_TYPE,
        ]),
        eq(jobs.status, 'failed'),
        sql`${jobs.payload}->>'conversationId' = ${conversationId}`,
        sql`${jobs.payload}->>'messageId' = ${messageId}`,
      ),
    )
    .orderBy(desc(jobs.createdAt))
    .limit(1);
  return row ?? null;
}

export async function getProjectConversation(
  userId: string,
  projectId: string,
  opts: AssistantServiceOptions = {},
): Promise<AssistantConversationView> {
  const db = opts.db ?? (await getDb());
  const project = await requireOwnedProjectRow(db, userId, projectId);
  const conversation = await getOrCreateConversationRow(
    db,
    userId,
    project,
    opts.now ?? new Date(),
  );
  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversation.id))
    .orderBy(asc(messages.createdAt), asc(messages.id));
  const uploadIds: string[] = [];
  let summary: string | null = null;
  for (const row of rows) {
    if (row.role === 'user' && Array.isArray(row.uploadIds)) {
      uploadIds.push(...row.uploadIds);
    }
    if (row.role === 'system') {
      const parsed = parseStoredAssistantSummaryContent(
        isRecord(row.content) ? row.content : {},
      );
      if (parsed) {
        summary = parsed.summary;
      }
    }
  }
  const uploadsById = await loadUploadsMapForAssistant(db, userId, uploadIds);
  const views: AssistantMessageView[] = [];
  for (const row of rows) {
    const view = toAssistantMessageView(row, uploadsById);
    if (view) {
      views.push(view);
    }
  }
  const activeRow = await findActiveAssistantJob(
    db,
    userId,
    conversation.id,
  );
  let failedRow: typeof jobs.$inferSelect | null = null;
  if (!activeRow) {
    const lastVisible = views.at(-1);
    if (lastVisible && lastVisible.role === 'user') {
      failedRow = await findFailedAssistantJobForMessage(
        db,
        userId,
        conversation.id,
        lastVisible.id,
      );
    }
  }
  return {
    id: conversation.id,
    projectId: conversation.projectId ?? project.id,
    title: conversation.title,
    messages: views,
    summary,
    activeJob: activeRow ? toJobView(activeRow) : null,
    failedJob: failedRow ? toJobView(failedRow) : null,
    createdAt: conversation.createdAt.toISOString(),
    updatedAt: conversation.updatedAt.toISOString(),
  };
}

// Emergency detection is deliberately independent of the AI. It runs first so
// the app can show the emergency box before any model call is made.
const EMERGENCY_TRIGGERS: Record<
  EmergencyActionKey,
  { en: string[]; ar: string[] }
> = {
  gasSmell: {
    en: [
      'gas smell',
      'smell of gas',
      'smells like gas',
      'smell gas',
      'gas leak',
      'gas leaks',
      'leaking gas',
      'gas leaking',
      'leak of gas',
      'gas is leaking',
      'gas leaking from',
      'gas leak from',
      'gas pipe is leaking',
      'gas pipe leaking',
      'gas pipes leaking',
      'gas pipe leak',
      'gas pipe burst',
      'gas cylinder leaking',
      'gas bottle leaking',
      'pipe is leaking gas',
      'leaking gas pipe',
      'gas escaping',
      'gas is escaping',
      'lpg leak',
      'lpg is leaking',
      'propane leak',
      'propane is leaking',
      'butane leak',
      'butane is leaking',
      'rotten egg',
      'rotten eggs',
      'lpg smell',
      'propane smell',
      'butane smell',
    ],
    ar: [
      'رائحة غاز',
      'رائحه غاز',
      'ريحة غاز',
      'ريحه غاز',
      'رائحة الغاز',
      'رائحه الغاز',
      'ريحة الغاز',
      'ريحه الغاز',
      'شم غاز',
      'أشم غاز',
      'اشم غاز',
      'تسريب غاز',
      'تسريب الغاز',
      'تسريب للغاز',
      'تسريب في الغاز',
      'تسريب من الغاز',
      'تسريب انبوب الغاز',
      'تسريب أنبوب الغاز',
      'تسرب غاز',
      'تسرب الغاز',
      'تسرب للغاز',
      'تسرب من الغاز',
      'غاز يتسرب',
      'الغاز يتسرب',
      'غاز يسرب',
      'الغاز يسرب',
      'انبوب الغاز يسرب',
      'أنبوب الغاز يسرب',
      'انبوب الغاز يتسرب',
      'أنبوب الغاز يتسرب',
      'اسطوانة الغاز تسرب',
      'أسطوانة الغاز تسرب',
      'بيض فاسد',
      'رائحة البيض الفاسد',
      'ريحة البيض الفاسد',
    ],
  },
  electricShock: {
    en: [
      'electric shock',
      'electrical shock',
      'electrocuted',
      'electrocution',
      'someone shocked',
      'got shocked',
      'get shocked',
      'shocked by electricity',
      'spark',
      'sparks',
      'sparking',
      'sparked',
      'sparks from',
      'electrical sparks',
      'sparking outlet',
    ],
    ar: [
      'صعقة كهربائية',
      'صعقه كهربائيه',
      'صعق كهربائي',
      'صعقه كهربائي',
      'صعقة كهرباء',
      'صعقه كهرباء',
      'كهرباء صعقت',
      'صعقته الكهرباء',
      'صعقتني الكهرباء',
      'شرار كهربائي',
      'شرر كهربائي',
      'شرر من المقبس',
      'شرار',
      'شرارة',
      'شراره',
      'شرر',
      'شرارات',
    ],
  },
  fire: {
    en: [
      'fire',
      'on fire',
      'house fire',
      'kitchen fire',
      'electrical fire',
      'grease fire',
      'burning smell',
      'smell of burning',
      'burning',
      'smoke from',
      'smoke coming',
      'flames',
      'hot battery',
      'battery is hot',
      'battery hot',
      'battery overheating',
      'overheating battery',
      'swollen battery',
      'battery swollen',
      'hot or swollen battery',
      'hot battery or swollen battery',
      'battery is swollen',
      'battery is smoking',
      'battery is getting hot',
      'battery getting hot',
      'battery gets hot',
      'battery is heating up',
      'battery heating up',
      'battery is overheating',
      'battery is too hot',
      'battery too hot',
      'battery is very hot',
      'battery very hot',
    ],
    ar: [
      'حريق',
      'حريق كهربائي',
      'حريق المطبخ',
      'حريق في البيت',
      'رائحة احتراق',
      'رائحه احتراق',
      'رائحة حرق',
      'رائحه حرق',
      'احتراق',
      'احتراق كهربائي',
      'حرق',
      'دخان من',
      'دخان من المقبس',
      'دخان من الجهاز',
      'لهب',
      'يشتعل',
      'بطارية ساخنة',
      'بطاريه ساخنه',
      'بطارية حارة',
      'بطاريه حاره',
      'بطارية تحترق',
      'بطاريه تحترق',
      'بطارية منتفخة',
      'بطاريه منتفخه',
      'بطارية منتفخة أو ساخنة',
      'بطاريه منتفخه أو ساخنه',
      'بطارية ساخنة أو منتفخة',
      'بطاريه ساخنه أو منتفخه',
      'سخونة بطارية',
      'سخونه بطاريه',
      'بطارية تسخن',
      'بطاريه تسخن',
      'البطارية تسخن',
      'البطاريه تسخن',
      'بطارية تسخن أثناء الشحن',
      'البطارية تسخن أثناء الشحن',
      'ارتفاع حرارة البطارية',
      'ارتفاع حراره البطاريه',
      'حرارة البطارية مرتفعة',
      'حراره البطاريه مرتفعه',
    ],
  },
  flooding: {
    en: [
      'flood',
      'floods',
      'flooding',
      'flooded',
      'water everywhere',
      'gushing water',
      'burst pipe flooding',
    ],
    ar: [
      'فيضان',
      'فيضان الماء',
      'فيضان مياه',
      'غرق',
      'غرق المكان',
      'ماء يغمر',
      'الماء يغمر',
      'انفجار أنبوب ماء',
      'انفجار انبوب ماء',
      'تسرب ماء كبير',
    ],
  },
  chemicalContact: {
    en: [
      'chemical contact',
      'chemical on skin',
      'chemical in eyes',
      'chemical in eye',
      'acid on skin',
      'acid in eyes',
      'acid in eye',
      'bleach on skin',
      'bleach on my skin',
      'bleach on hand',
      'bleach on my hand',
      'bleach in eye',
      'bleach in eyes',
      'bleach in my eye',
      'bleach in my eyes',
      'bleach in the eye',
      'bleach in the eyes',
      'bleach got in my eye',
      'bleach got in my eyes',
      'bleach got in eye',
      'bleach splashed in my eye',
      'bleach splashed in my eyes',
      'bleach splashed in eye',
      'bleach swallowed',
      'swallowed bleach',
      'bleach burn',
      'acid in my eye',
      'acid in my eyes',
      'acid in the eye',
      'acid on my skin',
      'acid on my hand',
      'chemical in my eye',
      'chemical in my eyes',
      'chemical on my skin',
      'chemical on my hand',
      'chlorine in eye',
      'chlorine in my eye',
      'chlorine in eyes',
      'ammonia in eye',
      'ammonia in eyes',
      'ammonia on skin',
      'drain cleaner in eye',
      'drain cleaner on skin',
      'chemical burn',
      'chemical splash',
      'swallowed chemical',
    ],
    ar: [
      'مادة كيميائية على الجلد',
      'ماده كيميائيه على الجلد',
      'مادة كيميائية في العين',
      'ماده كيميائيه في العين',
      'حمض على الجلد',
      'حمض في العين',
      'ماء جافيل على',
      'ماء جافيل على الجلد',
      'ماء جافيل على جلدي',
      'ماء جافيل في العين',
      'ماء جافيل في عيني',
      'الكلور في العين',
      'كلور في العين',
      'الكلور في عيني',
      'كلور في عيني',
      'دخل الكلور في عيني',
      'دخل الكلور في العين',
      'دخل الكلور في عينه',
      'دخل الكلور في عينها',
      'دخل الكلور في عيوني',
      'الكلور في وجهي',
      'الكلور على جلدي',
      'الكلور على الجلد',
      'كلور على الجلد',
      'كلور على جلدي',
      'حمض في العين',
      'حمض في عيني',
      'حمض على الجلد',
      'حمض على جلدي',
      'مادة كيميائية في عيني',
      'مادة كيميائية في العين',
      'مادة كيميائية على جلدي',
      'مادة كيميائية على الجلد',
      'ابتلع كلور',
      'ابتلعت كلور',
      'حرق كيميائي',
      'حرق كيميائى',
      'ابتلع مادة كيميائية',
      'ابتلع ماده كيميائيه',
    ],
  },
  carbonMonoxide: {
    en: [
      'carbon monoxide',
      'co poisoning',
      'co detector',
      'co alarm',
      'co leak',
    ],
    ar: [
      'أول أكسيد الكربون',
      'اول اكسيد الكربون',
      'تسمم أول أكسيد الكربون',
      'تسمم اول اكسيد الكربون',
      'تسمم بالغاز',
      'إنذار أول أكسيد الكربون',
      'انذار اول اكسيد الكربون',
      'حساس أول أكسيد الكربون',
    ],
  },
};

const EMERGENCY_EXCEPTIONS: { en: string[]; ar: string[] } = {
  en: [
    'fire extinguisher',
    'fire extinguishers',
    'fire alarm test',
    'fire alarm tests',
    'fire alarm testing',
    'fire alarm inspection',
    'test the fire alarm',
    'test the fire alarms',
    'test a fire alarm',
    'test my fire alarm',
    'test fire alarm',
    'testing the fire alarm',
    'testing the fire alarms',
    'testing a fire alarm',
    'testing my fire alarm',
    'testing fire alarm',
    'tested the fire alarm',
    'tested the fire alarms',
    'tested a fire alarm',
    'tested my fire alarm',
    'tested fire alarm',
    'tested fire alarms',
    'test our fire alarm',
    'test our fire alarms',
    'testing our fire alarm',
    'testing our fire alarms',
    'tested our fire alarm',
    'tested our fire alarms',
    'test your fire alarm',
    'test your fire alarms',
    'testing your fire alarm',
    'testing your fire alarms',
    'tested your fire alarm',
    'tested your fire alarms',
    'test his fire alarm',
    'test his fire alarms',
    'testing his fire alarm',
    'testing his fire alarms',
    'tested his fire alarm',
    'tested his fire alarms',
    'test her fire alarm',
    'test her fire alarms',
    'testing her fire alarm',
    'testing her fire alarms',
    'tested her fire alarm',
    'tested her fire alarms',
    'test its fire alarm',
    'test its fire alarms',
    'testing its fire alarm',
    'testing its fire alarms',
    'tested its fire alarm',
    'tested its fire alarms',
    'test their fire alarm',
    'test their fire alarms',
    'testing their fire alarm',
    'testing their fire alarms',
    'tested their fire alarm',
    'tested their fire alarms',
    'check our fire alarm',
    'check our fire alarms',
    'checking our fire alarm',
    'checking our fire alarms',
    'checked our fire alarm',
    'checked our fire alarms',
    'check your fire alarm',
    'check your fire alarms',
    'checking your fire alarm',
    'checking your fire alarms',
    'checked your fire alarm',
    'checked your fire alarms',
    'check his fire alarm',
    'check his fire alarms',
    'checking his fire alarm',
    'checking his fire alarms',
    'checked his fire alarm',
    'checked his fire alarms',
    'check her fire alarm',
    'check her fire alarms',
    'checking her fire alarm',
    'checking her fire alarms',
    'checked her fire alarm',
    'checked her fire alarms',
    'check its fire alarm',
    'check its fire alarms',
    'checking its fire alarm',
    'checking its fire alarms',
    'checked its fire alarm',
    'checked its fire alarms',
    'check their fire alarm',
    'check their fire alarms',
    'checking their fire alarm',
    'checking their fire alarms',
    'checked their fire alarm',
    'checked their fire alarms',
    'inspect our fire alarm',
    'inspect our fire alarms',
    'inspecting our fire alarm',
    'inspecting our fire alarms',
    'inspected our fire alarm',
    'inspected our fire alarms',
    'inspect your fire alarm',
    'inspect your fire alarms',
    'inspecting your fire alarm',
    'inspecting your fire alarms',
    'inspected your fire alarm',
    'inspected your fire alarms',
    'inspect his fire alarm',
    'inspect his fire alarms',
    'inspecting his fire alarm',
    'inspecting his fire alarms',
    'inspected his fire alarm',
    'inspected his fire alarms',
    'inspect her fire alarm',
    'inspect her fire alarms',
    'inspecting her fire alarm',
    'inspecting her fire alarms',
    'inspected her fire alarm',
    'inspected her fire alarms',
    'inspect its fire alarm',
    'inspect its fire alarms',
    'inspecting its fire alarm',
    'inspecting its fire alarms',
    'inspected its fire alarm',
    'inspected its fire alarms',
    'inspect their fire alarm',
    'inspect their fire alarms',
    'inspecting their fire alarm',
    'inspecting their fire alarms',
    'inspected their fire alarm',
    'inspected their fire alarms',
    'inspect the fire alarm',
    'inspecting the fire alarm',
    'inspected the fire alarm',
    'inspected the fire alarms',
    'inspected a fire alarm',
    'inspected my fire alarm',
    'inspected fire alarm',
    'check the fire alarm',
    'checking the fire alarm',
    'checked the fire alarm',
    'checked the fire alarms',
    'checked a fire alarm',
    'checked my fire alarm',
    'checked fire alarm',
    'fire alarm tested',
    'fire alarm checked',
    'fire alarm inspected',
    'fire alarm was tested',
    'fire alarm was checked',
    'fire alarm was inspected',
    'fire alarm is tested',
    'fire alarm is being tested',
    'fire alarm was being tested',
    'fire alarm gets tested',
    'fire alarm got tested',
    'fire alarm has been tested',
    'fire alarm had been tested',
    'fire alarm being tested',
    'fire alarms are tested',
    'fire alarms were tested',
    'fire drill',
    'fire drills',
    'fire safety drill',
    'fire evacuation drill',
    'fire alarm drill',
    'camp fire',
    'campfire',
    'firewood',
    'fireplace',
    'spark plug',
    'spark plugs',
    'spark plug gap',
    'spark plug socket',
    'electric shock toy',
    'static shock',
    'smoke detector',
    'smoke detectors',
    'smoking food',
    'smoking wood',
    'battery label',
    'battery cover',
    'battery door',
  ],
  ar: [
    'طفاية حريق',
    'طفايات حريق',
    'اختبار إنذار الحريق',
    'اختبار انذار الحريق',
    'اختبار انذار حريق',
    'تجربة إنذار الحريق',
    'تجربة انذار الحريق',
    'تجربه انذار الحريق',
    'تجربة انذار حريق',
    'فحص إنذار الحريق',
    'فحص انذار الحريق',
    'فحص جرس الحريق',
    'صيانة إنذار الحريق',
    'صيانة انذار الحريق',
    'صيانة جرس الحريق',
    'تجربة جرس الحريق',
    'تجربه جرس الحريق',
    'اختبار جرس الحريق',
    'اختبرت إنذار الحريق',
    'اختبرت انذار الحريق',
    'اختبرت انذار حريق',
    'اختبرنا إنذار الحريق',
    'اختبرنا انذار الحريق',
    'اختبر إنذار الحريق',
    'اختبر انذار الحريق',
    'جربت إنذار الحريق',
    'جربت انذار الحريق',
    'جربت انذار حريق',
    'جربنا إنذار الحريق',
    'جربنا انذار الحريق',
    'جرب إنذار الحريق',
    'جرب انذار الحريق',
    'فحصت إنذار الحريق',
    'فحصت انذار الحريق',
    'فحصت انذار حريق',
    'فحصنا إنذار الحريق',
    'فحصنا انذار الحريق',
    'فحصوا إنذار الحريق',
    'فحصوا انذار الحريق',
    'فحصتم إنذار الحريق',
    'فحصتم انذار الحريق',
    'اختبروا إنذار الحريق',
    'اختبروا انذار الحريق',
    'اختبرتم إنذار الحريق',
    'اختبرتم انذار الحريق',
    'جربوا إنذار الحريق',
    'جربوا انذار الحريق',
    'جربتم إنذار الحريق',
    'جربتم انذار الحريق',
    'فحص إنذار الحريق',
    'فحص انذار الحريق',
    'اختبرت جرس الحريق',
    'اختبرنا جرس الحريق',
    'اختبروا جرس الحريق',
    'اختبرتم جرس الحريق',
    'جربت جرس الحريق',
    'جربنا جرس الحريق',
    'جربوا جرس الحريق',
    'جربتم جرس الحريق',
    'فحصت جرس الحريق',
    'فحصنا جرس الحريق',
    'فحصوا جرس الحريق',
    'فحصتم جرس الحريق',
    'تدريب إخلاء',
    'تدريب اخلاء',
    'تجربة إخلاء',
    'تجربة اخلاء',
    'تجربه اخلاء',
    'حفلة شواء',
    'شمعة احتراق',
    'بواجي',
    'بواجي السيارة',
    'صعقة ساكنة',
    'صعقه ساكنه',
    'صعقة استاتيكية',
    'حساس دخان',
    'كاشف دخان',
    'ملصق البطارية',
    'غطاء البطارية',
  ],
};

const ARABIC_PREFIXES = [
  'وال',
  'فال',
  'بال',
  'كال',
  'ولل',
  'لل',
  'ال',
  'وب',
  'ول',
  'فل',
  'و',
  'ف',
  'ب',
  'ك',
  'ل',
];

function normalizePhraseTokens(phrase: string): string[] {
  return normalizeSafetyText(phrase).match(/[\p{L}\p{N}]+/gu) ?? [];
}

function tokenMatchesWord(
  token: string,
  word: string,
  options: { englishInflections?: boolean } = {},
): boolean {
  if (!token || !word) {
    return false;
  }
  if (token === word) {
    return true;
  }
  if (/^[a-z0-9]+$/.test(word) && /^[a-z0-9]+$/.test(token)) {
    if (token === `${word}s` || token === `${word}es`) {
      return true;
    }
    if (options.englishInflections) {
      if (
        token === `${word}ed` ||
        token === `${word}d` ||
        token === `${word}ing`
      ) {
        return true;
      }
      if (word.endsWith('e')) {
        if (token === `${word.slice(0, -1)}ing`) {
          return true;
        }
      }
      const last = word.slice(-1);
      if (
        /[bcdfghjklmnpqrstvwxyz]/.test(last) &&
        (token === `${word}${last}ed` || token === `${word}${last}ing`)
      ) {
        return true;
      }
    }
  }
  if (/[\u0600-\u06ff]/u.test(word) && /[\u0600-\u06ff]/u.test(token)) {
    for (const prefix of ARABIC_PREFIXES) {
      if (token.startsWith(prefix) && token.slice(prefix.length) === word) {
        return true;
      }
    }
  }
  return false;
}

function phraseMatchesTokens(
  tokens: readonly string[],
  phraseTokens: readonly string[],
): boolean {
  if (phraseTokens.length === 0 || phraseTokens.length > tokens.length) {
    return false;
  }
  for (let start = 0; start + phraseTokens.length <= tokens.length; start += 1) {
    let ok = true;
    for (let offset = 0; offset < phraseTokens.length; offset += 1) {
      if (
        !tokenMatchesWord(
          tokens[start + offset] ?? '',
          phraseTokens[offset] ?? '',
        )
      ) {
        ok = false;
        break;
      }
    }
    if (ok) {
      return true;
    }
  }
  return false;
}

function stripExceptions(
  tokens: readonly string[],
  phrases: readonly string[],
): string[] {
  const marked = new Array<boolean>(tokens.length).fill(false);
  for (const phrase of phrases) {
    const phraseTokens = normalizePhraseTokens(phrase);
    if (phraseTokens.length === 0 || phraseTokens.length > tokens.length) {
      continue;
    }
    for (
      let start = 0;
      start + phraseTokens.length <= tokens.length;
      start += 1
    ) {
      let ok = true;
      for (let offset = 0; offset < phraseTokens.length; offset += 1) {
        if (
          !tokenMatchesWord(
            tokens[start + offset] ?? '',
            phraseTokens[offset] ?? '',
            { englishInflections: true },
          )
        ) {
          ok = false;
          break;
        }
      }
      if (ok) {
        for (let offset = 0; offset < phraseTokens.length; offset += 1) {
          marked[start + offset] = true;
        }
      }
    }
  }
  return tokens.map((token, index) => (marked[index] ? '' : token));
}

type EmergencyProximityRule = {
  anchors: string[];
  nearby: string[];
  maxDistance: number;
  // When set, one of these words must sit strictly between the pair, or
  // within connectorWindow tokens before the start or after the end of the
  // pair ("bleach in my eye", "my eyes were exposed to bleach",
  // "تعرضت عيني للكلور").
  connectors?: string[];
  connectorWindow?: number;
  // Words that always break a real link when they sit between the pair
  // (negations and conjunctions, "gas and water are leaking").
  blockers?: string[];
  // Words that break the link only when the nearby word comes before the
  // anchor: then the anchor usually names the location, not the source
  // ("a water leak near the gas stove"), while "the gas pipe under the sink
  // is leaking" stays a gas leak.
  softBlockers?: string[];
  // Different leak sources that must not be attached to a leak-like nearby
  // word ("water leak").
  competitors?: string[];
  // Nearby words that name a leak, so the competitor check does not reject a
  // real "smelled gas near the sink".
  leakNearby?: string[];
  // Pipe and container words. A leak word that follows "water pipe" or
  // "أنبوب الماء" belongs to that pipe, not to the gas appliance named in the
  // same sentence ("the gas boiler water pipe is leaking"), unless the gas
  // word itself names a pipe ("the gas pipe near the water tank is leaking").
  conduits?: string[];
  // General hazard words. Between the pair they make the sentence a warning,
  // not an incident ("bleach is harmful to your eyes", "الكلور ضار على العين").
  // Matched as whole tokens, so "الكلور الخطير" (the dangerous chlorine) still
  // counts as contact.
  hazardWords?: string[];
  // Rejects a negated or avoidance command before the pair ("do not get
  // bleach in your eyes").
  rejectNegatedCommand?: boolean;
};

const GAS_PROXIMITY_COMPETITORS = [
  'water',
  'rain',
  'roof',
  'sink',
  'tap',
  'faucet',
  'toilet',
  'drain',
  'drains',
  'sewage',
  'sewer',
  'oil',
  'fuel',
  'coolant',
  'air',
  'ماء',
  'مياه',
  'مطر',
  'سقف',
  'سطح',
  'حنفيه',
  'خلاط',
  'مغسله',
  'مرحاض',
  'بالوعه',
  'مجاري',
  'صرف',
  'زيت',
];

const GAS_PROXIMITY_BLOCKERS = [
  'with',
  'without',
  'and',
  'but',
  'or',
  'while',
  'whereas',
  'however',
  'although',
  'though',
  'not',
  'no',
  'never',
  'مع',
  'بدون',
  'لكن',
  'او',
  'لا',
  'لم',
  'لن',
];

// Location words and competing substances. They break the gas-leak link only
// when the leak word comes before the gas word ("a water leak near the gas
// stove"), not when the gas word is the subject of the leak ("the gas pipe
// under the sink is leaking", "the gas water heater is leaking").
const GAS_PROXIMITY_SOFT_BLOCKERS = [
  'near',
  'nearby',
  'next',
  'beside',
  'besides',
  'by',
  'around',
  'away',
  'opposite',
  'across',
  'between',
  'قرب',
  'قريب',
  'جانب',
  'جوار',
  'حول',
  'امام',
  'خلف',
  'تحت',
  'فوق',
  'بين',
  ...GAS_PROXIMITY_COMPETITORS,
];

const GAS_LEAK_NEARBY = [
  'leak',
  'leaks',
  'leaking',
  'leaked',
  'escape',
  'escapes',
  'escaping',
  'escaped',
  'تسرب',
  'تسريب',
  'يتسرب',
  'تسربت',
  'يسرب',
];

const CHEMICAL_CONTACT_CONNECTORS = [
  'in',
  'into',
  'on',
  'onto',
  'inside',
  'against',
  'get',
  'gets',
  'got',
  'getting',
  'enter',
  'enters',
  'entered',
  'splash',
  'splashes',
  'splashed',
  'splashing',
  'spray',
  'sprays',
  'sprayed',
  'spraying',
  'pour',
  'pours',
  'poured',
  'pouring',
  'rub',
  'rubs',
  'rubbed',
  'rubbing',
  'touch',
  'touches',
  'touched',
  'touching',
  'spill',
  'spills',
  'spilled',
  'spilt',
  'spilling',
  'drip',
  'drips',
  'dripped',
  'dripping',
  'fall',
  'falls',
  'fell',
  'fallen',
  'falling',
  'hit',
  'hits',
  'hitting',
  'expose',
  'exposes',
  'exposed',
  'exposing',
  'exposure',
  'contact',
  'contacts',
  'contacted',
  'contacting',
  'affect',
  'affects',
  'affected',
  'في',
  'علي',
  'الي',
  'داخل',
  'دخل',
  'دخلت',
  'رش',
  'رشت',
  'سكب',
  'سكبت',
  'انسكب',
  'لامس',
  'لمس',
  'اصاب',
  'اصابت',
  'سقط',
  'سقطت',
  'تعرض',
  'تعرضت',
  'تعرضوا',
  'تعرضنا',
  'تعرضتم',
];

const CHEMICAL_PROXIMITY_BLOCKERS = [
  'near',
  'nearby',
  'next',
  'beside',
  'by',
  'around',
  'away',
  'off',
  'protect',
  'protecting',
  'protection',
  'prevent',
  'preventing',
  'avoid',
  'avoiding',
  'goggles',
  'goggle',
  'glasses',
  'gloves',
  'mask',
  'shield',
  'not',
  'never',
  'can',
  'could',
  'may',
  'might',
  'will',
  'would',
  'should',
  'بعيد',
  'ابعد',
  'ابعاد',
  'قرب',
  'قريب',
  'جانب',
  'حول',
  'تجنب',
  'حمايه',
  'احم',
  'يحمي',
  'نظاره',
  'قفازات',
  'كمامه',
  'عن',
  'لا',
  'لم',
  'لن',
  'دون',
];

const PROXIMITY_NEGATIONS = [
  'not',
  'never',
  'without',
  'dont',
  'avoid',
  'avoiding',
  'prevent',
  'preventing',
];

// Protective or avoidance verbs. Before the pair, with only possessive or
// contact words in between, they make the sentence advice, not an incident
// ("avoid contact between bleach and your eyes", "protect your eyes from bleach
// splashes").
const PROXIMITY_PROTECTIVE_VERBS = [
  'avoid',
  'avoiding',
  'prevent',
  'preventing',
  'protect',
  'protects',
  'protecting',
  'shield',
  'shielding',
];

const PROXIMITY_PROTECTIVE_GAP_WORDS = [
  'my',
  'your',
  'his',
  'her',
  'its',
  'our',
  'their',
  'the',
  'a',
  'an',
  'any',
  'contact',
  'exposure',
  'between',
  'with',
  'of',
  'to',
];

// A contrast word between the pair starts a new statement, so advice before
// the pair does not cover it ("I tried to protect my eyes but bleach splashed
// in them").
const PROXIMITY_CONTRAST_WORDS = ['but', 'yet', 'however', 'لكن'];

const GAS_PROXIMITY_CONDUITS = [
  'pipe',
  'pipes',
  'line',
  'lines',
  'hose',
  'hoses',
  'tube',
  'tubes',
  'tank',
  'tanks',
  'valve',
  'valves',
  'supply',
  'fitting',
  'fittings',
  'connection',
  'connections',
  'انبوب',
  'انابيب',
  'ماسوره',
  'مواسير',
  'خرطوم',
  'خراطيم',
  'بربيش',
  'وصله',
  'صمام',
  'خزان',
];

const CHEMICAL_HAZARD_WORDS = [
  'harmful',
  'dangerous',
  'hazardous',
  'toxic',
  'unsafe',
  'irritating',
  'corrosive',
  'ضار',
  'مضر',
  'خطير',
  'سام',
  'مؤذي',
  'مهيج',
];

// Words that report contact actually happening. With one of them (or "and")
// between the pair, a hazard word does not make the sentence a mere warning
// ("الكلور خطير ودخل في عيني", "the acid is toxic and splashed my eye").
const CHEMICAL_INCIDENT_WORDS = [
  'and',
  'got',
  'went',
  'entered',
  'splashed',
  'sprayed',
  'spilled',
  'spilt',
  'dripped',
  'fell',
  'hit',
  'touched',
  'دخل',
  'دخلت',
  'طرطش',
  'طرطشت',
  'انسكب',
  'انسكبت',
  'سكب',
  'سكبت',
  'رش',
  'رشت',
  'سقط',
  'سقطت',
  'اصاب',
  'اصابت',
  'لامس',
  'لامست',
];

// Words before a protective verb that say the protection did not happen
// ("I did not protect my eyes", "I forgot to protect my eyes").
const PROXIMITY_PROTECTION_FAILED = [
  'not',
  'never',
  'forgot',
  'forget',
  'failed',
  'without',
  'لم',
  'ما',
  'لا',
  'بدون',
  'نسيت',
];

const PROXIMITY_CLAUSE_BREAKERS = [
  'why',
  'because',
  'if',
  'whether',
  'how',
  'what',
  'where',
  'when',
  'that',
  'which',
  'who',
];

const PROXIMITY_COMMAND_VERBS = [
  'get',
  'gets',
  'got',
  'getting',
  'put',
  'puts',
  'putting',
  'use',
  'uses',
  'using',
  'apply',
  'applies',
  'applying',
  'let',
  'lets',
  'letting',
  'allow',
  'allows',
  'spray',
  'sprays',
  'sprayed',
  'spraying',
  'pour',
  'pours',
  'poured',
  'pouring',
  'splash',
  'splashes',
  'splashed',
  'splashing',
  'mix',
  'mixes',
  'mixing',
  'drink',
  'drinks',
  'drinking',
  'eat',
  'eats',
  'eating',
  'touch',
  'touches',
  'handle',
  'handles',
  'see',
  'sees',
  'saw',
  'seeing',
  'store',
  'stores',
  'storing',
  'keep',
  'keeps',
  'keeping',
  'wipe',
  'wipes',
  'wiping',
  'ضع',
  'تضع',
  'استخدم',
  'تستخدم',
  'استعمال',
  'اترك',
  'تترك',
  'رش',
  'ترش',
  'اسكب',
  'تسكب',
  'اخلط',
  'تخلط',
  'ابعد',
  'تبعد',
  'احفظ',
  'تحفظ',
  'لمس',
  'تلمس',
  'شرب',
  'تشرب',
  'بلع',
  'تبلع',
];

// Flexible wording where the dangerous substance and the leak/contact word are
// separated by other words ("the gas pipe is leaking", "دخل الكلور في عيني").
const EMERGENCY_PROXIMITY: Partial<
  Record<EmergencyActionKey, EmergencyProximityRule[]>
> = {
  gasSmell: [
    {
      anchors: ['gas', 'lpg', 'propane', 'butane', 'غاز'],
      nearby: [
        'leak',
        'leaks',
        'leaking',
        'leaked',
        'escape',
        'escapes',
        'escaping',
        'escaped',
        'smell',
        'smells',
        'smelling',
        'smelled',
        'odour',
        'odor',
        'stink',
        'stinks',
        'rotten',
        'egg',
        'eggs',
        'تسرب',
        'تسريب',
        'يتسرب',
        'تسربت',
        'يسرب',
        'رائحه',
        'ريحه',
        'شم',
        'اشم',
        'ينشم',
        'نشم',
        'فاسد',
      ],
      maxDistance: 6,
      blockers: GAS_PROXIMITY_BLOCKERS,
      softBlockers: GAS_PROXIMITY_SOFT_BLOCKERS,
      competitors: GAS_PROXIMITY_COMPETITORS,
      leakNearby: GAS_LEAK_NEARBY,
      conduits: GAS_PROXIMITY_CONDUITS,
    },
  ],
  chemicalContact: [
    {
      anchors: [
        'bleach',
        'chlorine',
        'ammonia',
        'acid',
        'chemical',
        'chemicals',
        'disinfectant',
        'solvent',
        'كلور',
        'جافيل',
        'حمض',
        'كيميائيه',
        'كيميائية',
      ],
      nearby: [
        'eye',
        'eyes',
        'eyeball',
        'eyeballs',
        'skin',
        'face',
        'mouth',
        'throat',
        'عين',
        'عيني',
        'عينى',
        'عينه',
        'عينها',
        'عينيك',
        'عينيها',
        'عيون',
        'عيوني',
        'جلد',
        'جلدي',
        'جلده',
        'جلدها',
        'وجه',
        'وجهي',
        'وجهه',
        'فم',
        'فمي',
        'فمه',
      ],
      maxDistance: 5,
      connectors: CHEMICAL_CONTACT_CONNECTORS,
      connectorWindow: 3,
      blockers: CHEMICAL_PROXIMITY_BLOCKERS,
      rejectNegatedCommand: true,
      hazardWords: CHEMICAL_HAZARD_WORDS,
    },
    {
      anchors: [
        'bleach',
        'chlorine',
        'ammonia',
        'acid',
        'chemical',
        'chemicals',
        'disinfectant',
        'solvent',
        'كلور',
        'جافيل',
        'حمض',
        'كيميائيه',
        'كيميائية',
      ],
      nearby: [
        'swallow',
        'swallowed',
        'swallowing',
        'inhale',
        'inhaled',
        'inhaling',
        'burn',
        'burns',
        'burning',
        'ابتلع',
        'ابتلعت',
        'ابتلاع',
        'استنشق',
        'استنشقت',
      ],
      maxDistance: 5,
      blockers: CHEMICAL_PROXIMITY_BLOCKERS,
      rejectNegatedCommand: true,
      hazardWords: CHEMICAL_HAZARD_WORDS,
    },
  ],
};

function normalizedRuleWords(words: readonly string[] | undefined): string[] {
  return (words ?? [])
    .map((word) => normalizeSafetyText(word))
    .filter((word) => word.length > 0);
}

function tokensIncludeWord(
  tokens: readonly (string | undefined)[],
  words: readonly string[],
): boolean {
  if (words.length === 0) {
    return false;
  }
  for (const token of tokens) {
    if (!token) {
      continue;
    }
    if (words.some((word) => tokenMatchesWord(token, word))) {
      return true;
    }
  }
  return false;
}

function nearbyHasCompetitor(
  tokens: readonly string[],
  nearbyIndex: number,
  competitors: readonly string[],
  checkFarPrevious: boolean,
): boolean {
  if (competitors.length === 0) {
    return false;
  }
  const previous = [
    tokens[nearbyIndex - 1],
    checkFarPrevious ? tokens[nearbyIndex - 2] : undefined,
  ];
  if (tokensIncludeWord(previous, competitors)) {
    return true;
  }
  const next1 = tokens[nearbyIndex + 1];
  if (tokensIncludeWord([next1], competitors)) {
    return true;
  }
  if (
    next1 &&
    ['of', 'from', 'من'].some((word) => tokenMatchesWord(next1, word))
  ) {
    const next2 = tokens[nearbyIndex + 2];
    if (tokensIncludeWord([next2], competitors)) {
      return true;
    }
  }
  return false;
}

function isNegatedCommandBefore(
  tokens: readonly string[],
  startIndex: number,
): boolean {
  const from = Math.max(0, startIndex - 4);
  for (let index = startIndex - 1; index >= from; index -= 1) {
    const token = tokens[index];
    if (!token) {
      continue;
    }
    const protective = PROXIMITY_PROTECTIVE_VERBS.some((word) =>
      tokenMatchesWord(token, word),
    );
    if (
      !protective &&
      !PROXIMITY_NEGATIONS.some((word) => tokenMatchesWord(token, word))
    ) {
      continue;
    }
    const gap = tokens
      .slice(index + 1, startIndex)
      .filter((item): item is string => Boolean(item));
    const protectionFailed =
      protective &&
      [tokens[index - 1], tokens[index - 2]].some(
        (item) =>
          Boolean(item) &&
          PROXIMITY_PROTECTION_FAILED.some((word) =>
            tokenMatchesWord(item as string, word),
          ),
      );
    if (protectionFailed) {
      continue;
    }
    if (
      protective &&
      gap.length <= 3 &&
      gap.every((item) =>
        PROXIMITY_PROTECTIVE_GAP_WORDS.some((word) =>
          tokenMatchesWord(item, word),
        ),
      )
    ) {
      return true;
    }
    if (
      gap.some((item) =>
        PROXIMITY_CLAUSE_BREAKERS.some((word) =>
          tokenMatchesWord(item, word),
        ),
      )
    ) {
      return false;
    }
    if (gap.length === 0) {
      return true;
    }
    if (
      gap.length <= 2 &&
      gap.some((item) =>
        PROXIMITY_COMMAND_VERBS.some((word) => tokenMatchesWord(item, word)),
      )
    ) {
      return true;
    }
  }
  return false;
}

// True when the leak word follows a pipe of another substance ("water pipe",
// "أنبوب الماء") within maxDistance, with no blocker between that pipe and the
// leak word, and the gas word itself does not name a pipe ("gas pipe",
// "أنبوب الغاز").
function leakBelongsToOtherConduit(
  tokens: readonly string[],
  anchorIndex: number,
  nearbyIndex: number,
  maxDistance: number,
  competitors: readonly string[],
  conduits: readonly string[],
  blockers: readonly string[],
): boolean {
  if (
    tokensIncludeWord(
      [tokens[anchorIndex - 1], tokens[anchorIndex + 1]],
      conduits,
    )
  ) {
    return false;
  }
  const from = Math.max(1, nearbyIndex - maxDistance);
  for (let index = nearbyIndex - 1; index >= from; index -= 1) {
    const first = tokens[index - 1];
    const second = tokens[index];
    if (!first || !second) {
      continue;
    }
    const isPhrase =
      (tokensIncludeWord([first], competitors) &&
        tokensIncludeWord([second], conduits)) ||
      (tokensIncludeWord([first], conduits) &&
        tokensIncludeWord([second], competitors));
    if (!isPhrase) {
      continue;
    }
    const rest = tokens.slice(index + 1, nearbyIndex + 1);
    if (tokensIncludeWord(rest, blockers)) {
      continue;
    }
    // An attached Arabic conjunction starts a new statement ("أنبوب الماء
    // انكسر والغاز يتسرب"), so the leak is not the water pipe's.
    if (rest.some((token) => Boolean(token) && /^[وف][\u0600-\u06ff]{2,}/u.test(token))) {
      continue;
    }
    return true;
  }
  return false;
}

function matchesEmergencyProximity(
  tokens: readonly string[],
  rules: readonly EmergencyProximityRule[] | undefined,
): boolean {
  if (!rules || rules.length === 0) {
    return false;
  }
  const contrastWords = normalizedRuleWords(PROXIMITY_CONTRAST_WORDS);
  const incidentWords = normalizedRuleWords(CHEMICAL_INCIDENT_WORDS);
  for (const rule of rules) {
    const anchors = normalizedRuleWords(rule.anchors);
    const nearby = normalizedRuleWords(rule.nearby);
    const connectors = normalizedRuleWords(rule.connectors);
    const blockers = normalizedRuleWords(rule.blockers);
    const softBlockers = normalizedRuleWords(rule.softBlockers);
    const competitors = normalizedRuleWords(rule.competitors);
    const leakNearby = normalizedRuleWords(rule.leakNearby);
    const conduits = normalizedRuleWords(rule.conduits);
    const hazardWords = normalizedRuleWords(rule.hazardWords);
    const connectorWindow = rule.connectorWindow ?? 0;
    const anchorIndexes: number[] = [];
    const nearbyIndexes: number[] = [];
    for (let index = 0; index < tokens.length; index += 1) {
      const token = tokens[index];
      if (!token) {
        continue;
      }
      if (anchors.some((word) => tokenMatchesWord(token, word))) {
        anchorIndexes.push(index);
      }
      if (nearby.some((word) => tokenMatchesWord(token, word))) {
        nearbyIndexes.push(index);
      }
    }
    for (const anchorIndex of anchorIndexes) {
      // "the gas pipe ... is leaking" names the gas's own pipe, so the leak
      // word may sit a little further away ("the gas pipe near the water tank
      // is leaking").
      const anchorNamesConduit =
        conduits.length > 0 &&
        tokensIncludeWord(
          [tokens[anchorIndex - 1], tokens[anchorIndex + 1]],
          conduits,
        );
      for (const nearbyIndex of nearbyIndexes) {
        const reach =
          anchorNamesConduit && anchorIndex < nearbyIndex
            ? rule.maxDistance + 2
            : rule.maxDistance;
        if (Math.abs(anchorIndex - nearbyIndex) > reach) {
          continue;
        }
        const start = Math.min(anchorIndex, nearbyIndex);
        const end = Math.max(anchorIndex, nearbyIndex);
        // When the anchor comes first it is the subject of the leak or
        // contact ("the gas pipe under the sink is leaking"). When the nearby
        // word comes first, the anchor is more likely the location ("a water
        // leak near the gas stove"), so location and competitor words between
        // the pair only break the link in that direction.
        const anchorFirst = anchorIndex < nearbyIndex;
        const between = tokens.slice(start + 1, end);
        if (blockers.length > 0 && tokensIncludeWord(between, blockers)) {
          continue;
        }
        if (
          !anchorFirst &&
          softBlockers.length > 0 &&
          tokensIncludeWord(between, softBlockers)
        ) {
          continue;
        }
        if (connectors.length > 0) {
          const windowBefore =
            connectorWindow > 0
              ? tokens.slice(Math.max(0, start - connectorWindow), start)
              : [];
          const windowAfter =
            connectorWindow > 0
              ? tokens.slice(end + 1, end + 1 + connectorWindow)
              : [];
          const hasConnector =
            tokensIncludeWord(between, connectors) ||
            tokensIncludeWord(windowBefore, connectors) ||
            tokensIncludeWord(windowAfter, connectors);
          if (!hasConnector) {
            continue;
          }
        }
        if (
          competitors.length > 0 &&
          leakNearby.length > 0 &&
          tokensIncludeWord([tokens[nearbyIndex]], leakNearby) &&
          nearbyHasCompetitor(tokens, nearbyIndex, competitors, !anchorFirst)
        ) {
          continue;
        }
        if (
          hazardWords.length > 0 &&
          between.some((token) => hazardWords.includes(token)) &&
          !tokensIncludeWord(between, incidentWords)
        ) {
          continue;
        }
        if (
          conduits.length > 0 &&
          competitors.length > 0 &&
          leakNearby.length > 0 &&
          tokensIncludeWord([tokens[nearbyIndex]], leakNearby) &&
          leakBelongsToOtherConduit(
            tokens,
            anchorIndex,
            nearbyIndex,
            rule.maxDistance,
            competitors,
            conduits,
            blockers,
          )
        ) {
          continue;
        }
        if (
          rule.rejectNegatedCommand &&
          !tokensIncludeWord(between, contrastWords) &&
          isNegatedCommandBefore(tokens, start)
        ) {
          continue;
        }
        return true;
      }
    }
  }
  return false;
}

function phraseMatchStarts(
  tokens: readonly string[],
  phraseTokens: readonly string[],
): number[] {
  const starts: number[] = [];
  for (let start = 0; start + phraseTokens.length <= tokens.length; start += 1) {
    let ok = true;
    for (let offset = 0; offset < phraseTokens.length; offset += 1) {
      if (
        !tokenMatchesWord(tokens[start + offset] ?? '', phraseTokens[offset] ?? '')
      ) {
        ok = false;
        break;
      }
    }
    if (ok) {
      starts.push(start);
    }
  }
  return starts;
}

// A fixed gas phrase such as "الغاز يتسرب" that follows "أنبوب الماء" in
// "أنبوب الماء في سخان الغاز يتسرب" describes the water pipe's leak, as the
// proximity rule decides for the same English sentence. A phrase that names
// the gas pipe itself ("أنبوب الغاز يتسرب") is never set aside.
function gasTriggerBelongsToOtherConduit(
  tokens: readonly string[],
  phraseTokens: readonly string[],
  start: number,
): boolean {
  const rule = EMERGENCY_PROXIMITY.gasSmell?.[0];
  if (!rule) {
    return false;
  }
  const anchors = normalizedRuleWords(rule.anchors);
  const leakWords = normalizedRuleWords(rule.leakNearby);
  const conduits = normalizedRuleWords(rule.conduits);
  if (tokensIncludeWord(phraseTokens, conduits)) {
    return false;
  }
  const anchorOffset = phraseTokens.findIndex((token) =>
    anchors.some((word) => tokenMatchesWord(token, word)),
  );
  const leakOffset = phraseTokens.findIndex((token) =>
    leakWords.some((word) => tokenMatchesWord(token, word)),
  );
  if (anchorOffset < 0 || leakOffset < 0) {
    return false;
  }
  return leakBelongsToOtherConduit(
    tokens,
    start + anchorOffset,
    start + leakOffset,
    rule.maxDistance,
    normalizedRuleWords(rule.competitors),
    conduits,
    normalizedRuleWords(rule.blockers),
  );
}

const proximityRules = Object.values(EMERGENCY_PROXIMITY).flat();
const readHiddenSpaces = createHiddenSpaceReader(
  [
    ...Object.values(EMERGENCY_TRIGGERS).flatMap(({ en, ar }) => [...en, ...ar]),
    ...proximityRules.flatMap((rule) => [...rule.anchors, ...rule.nearby]),
  ],
  [
    ...Object.values(EMERGENCY_EXCEPTIONS).flat(),
    ...proximityRules.flatMap((rule) => Object.values(rule).filter(Array.isArray).flat()),
    ...PROXIMITY_NEGATIONS, ...PROXIMITY_PROTECTIVE_VERBS, ...PROXIMITY_PROTECTIVE_GAP_WORDS,
    ...PROXIMITY_CONTRAST_WORDS, ...CHEMICAL_INCIDENT_WORDS, ...PROXIMITY_PROTECTION_FAILED,
    ...PROXIMITY_CLAUSE_BREAKERS, ...PROXIMITY_COMMAND_VERBS,
  ],
);

export function detectEmergencyActions(text: string): EmergencyActionKey[] {
  if (!text || !text.trim()) {
    return [];
  }
  const normalized = normalizeSafetyText(readHiddenSpaces(text));
  const expanded = normalized
    .replace(/\bcan['’]t\b/g, 'can not')
    .replace(/\bwon['’]t\b/g, 'will not')
    .replace(/\b(\w+)n['’]t\b/g, '$1 not');
  const rawTokens = expanded.match(/[\p{L}\p{N}]+/gu) ?? [];
  if (rawTokens.length === 0) {
    return [];
  }
  const tokens = stripExceptions(rawTokens, [
    ...EMERGENCY_EXCEPTIONS.en,
    ...EMERGENCY_EXCEPTIONS.ar,
  ]);
  const matched: EmergencyActionKey[] = [];
  const order: EmergencyActionKey[] = [
    'gasSmell',
    'electricShock',
    'fire',
    'flooding',
    'chemicalContact',
    'carbonMonoxide',
  ];
  for (const key of order) {
    const triggers = [
      ...EMERGENCY_TRIGGERS[key].en,
      ...EMERGENCY_TRIGGERS[key].ar,
    ];
    const hit = triggers.some((trigger) => {
      const phraseTokens = normalizePhraseTokens(trigger);
      if (phraseTokens.length === 0) {
        return false;
      }
      if (key !== 'gasSmell') {
        return phraseMatchesTokens(tokens, phraseTokens);
      }
      return phraseMatchStarts(tokens, phraseTokens).some(
        (start) => !gasTriggerBelongsToOtherConduit(tokens, phraseTokens, start),
      );
    });
    if (
      hit ||
      matchesEmergencyProximity(tokens, EMERGENCY_PROXIMITY[key])
    ) {
      matched.push(key);
    }
  }
  return matched;
}

export const detectEmergency = detectEmergencyActions;

function buildEmergencyAnswer(
  locale: LocaleCode,
  actionKeys: readonly EmergencyActionKey[],
): AssistantAnswer {
  const firstKey = actionKeys[0] ?? 'fire';
  const action = EMERGENCY_DATA.firstActions[firstKey];
  const title = action ? localized(action.title, locale) : '';
  const answer = serverText(locale, 'emergencyAnswer');
  const nextAction = serverText(locale, 'emergencyNextAction');
  const reason = serverText(locale, 'emergencyReason');
  return {
    answer,
    nextAction,
    decision: 'stop',
    decisionReason: title ? `${reason} ${title}` : reason,
    askFor: [],
    problem: null,
    factIds: [],
    returnToStep: null,
    safety: {
      level: 'high',
      message: answer,
      stopNow: true,
    },
  };
}

function emergencyStoredContent(
  locale: LocaleCode,
  actionKeys: readonly EmergencyActionKey[],
  inReplyToMessageId: string | null,
): AssistantStoredAnswerContent {
  return {
    kind: 'answer',
    answer: buildEmergencyAnswer(locale, actionKeys),
    trust: 'general_ai',
    checks: {
      hits: [],
      rewritten: false,
      masked: false,
    },
    inReplyToMessageId,
    locale,
    emergency: true,
    emergencyActionKeys: [...actionKeys],
    feedback: null,
    feedbackAt: null,
    addedToGuide: false,
    guideId: null,
  };
}

export function getAssistantMessageRateLimitKey(userId: string): string {
  return getUserRateLimitKey('assistant-messages', userId);
}

export async function sendAssistantMessage(
  userId: string,
  projectId: string,
  input: AssistantSendInput,
  options: AssistantServiceOptions = {},
): Promise<AssistantSendResult> {
  const opts = options;
  const db = opts.db ?? (await getDb());
  const project = await requireOwnedProjectRow(db, userId, projectId);
  const profile = await ensureUserProfile(userId, db);
  const locale = input.locale ?? profile.locale;
  const mode: AssistantMode = input.mode === 'check' ? 'check' : 'answer';
  const text = (input.text ?? '').trim();
  const uploadIds = Array.from(
    new Set(
      (input.uploadIds ?? [])
        .map((id) => id.trim())
        .filter((id) => id.length > 0),
    ),
  );
  if (text.length > MAX_ASSISTANT_MESSAGE_CHARS) {
    throw new AppError('bad_request', 400, { detail: 'message_too_long' });
  }
  if (uploadIds.length > MAX_ASSISTANT_MESSAGE_FILES) {
    throw new AppError('bad_request', 400, { detail: 'too_many_files' });
  }
  if (mode === 'answer' && text.length === 0 && uploadIds.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'empty_message' });
  }
  const uploadsById = await loadUploadsMapForAssistant(db, userId, uploadIds);
  const attachedUploads: Upload[] = [];
  for (const uploadId of uploadIds) {
    const found = uploadsById.get(uploadId);
    if (!found) {
      throw new AppError('not_found', 404, { detail: 'upload_not_found' });
    }
    attachedUploads.push(found);
  }
  const imageUploadIds = uploadIds.filter(
    (id) => uploadsById.get(id)?.kind === 'image',
  );
  if (mode === 'check' && imageUploadIds.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'photo_required' });
  }

  const emergencyActionKeys = detectEmergencyActions(text);
  if (emergencyActionKeys.length === 0) {
    assertAiAvailable(opts);
  }

  const now = opts.now ?? new Date();
  if (emergencyActionKeys.length === 0) {
    await enforceRateLimit(
      getAssistantMessageRateLimitKey(userId),
      30,
      60 * 60,
      { db, now },
    );
  }
  const stepKey =
    typeof input.stepKey === 'string' && input.stepKey.trim().length > 0
      ? input.stepKey.trim().slice(0, 200)
      : null;
  const guideId =
    typeof input.guideId === 'string' && input.guideId.trim().length > 0
      ? input.guideId.trim().slice(0, 200)
      : null;
  const conversation = await getOrCreateConversationRow(
    db,
    userId,
    project,
    now,
  );
  // Without the AI: a message, above all one about an emergency, never waits.
  const riskLevel = await getRiskLevelNow(projectId, db);
  const exemptFromLimit =
    project.status === 'active' &&
    (riskLevel === 'high' || riskLevel === 'professional_only');

  return withLock(
    getLockMap(GLOBAL_ASSISTANT_CONVERSATION_LOCKS_KEY),
    conversation.id,
    async () =>
      db.transaction(async (tx) => {
        const txDb = tx as unknown as Db;
        const activeJob = await findActiveAssistantJob(
          txDb,
          userId,
          conversation.id,
        );
        if (activeJob) {
          throw new AppError('conflict', 409, { detail: 'answer_in_progress' });
        }

        if (uploadIds.length > 0) {
          await addProjectUploads(userId, projectId, uploadIds, {
            db: txDb,
            ...(stepKey ? { stepKey } : {}),
          });
        }

        const messageId = crypto.randomUUID();
        const content: Record<string, unknown> = { text };
        await txDb.insert(messages).values({
          id: messageId,
          conversationId: conversation.id,
          role: 'user',
          content,
          uploadIds,
          stepKey,
          createdAt: now,
        });

        const nextTitle =
          conversation.title && conversation.title.trim().length > 0
            ? conversation.title
            : text.length > 0
              ? text.replace(/\s+/g, ' ').slice(0, 60)
              : (attachedUploads[0]?.originalName.slice(0, 60) ?? null);
        await txDb
          .update(conversations)
          .set({ title: nextTitle, updatedAt: now })
          .where(
            and(
              eq(conversations.id, conversation.id),
              eq(conversations.userId, userId),
            ),
          );

        const userView: AssistantUserMessageView = {
          id: messageId,
          conversationId: conversation.id,
          role: 'user',
          text,
          uploads: attachedUploads,
          stepKey,
          createdAt: now.toISOString(),
        };

        if (emergencyActionKeys.length > 0) {
          const assistantNow = new Date(now.getTime() + 1);
          const assistantId = crypto.randomUUID();
          const stored = emergencyStoredContent(
            locale,
            emergencyActionKeys,
            messageId,
          );
          const [assistantRow] = await txDb
            .insert(messages)
            .values({
              id: assistantId,
              conversationId: conversation.id,
              role: 'assistant',
              content: stored as unknown as Record<string, unknown>,
              uploadIds: [],
              stepKey,
              createdAt: assistantNow,
            })
            .returning();
          await txDb
            .update(conversations)
            .set({ updatedAt: assistantNow })
            .where(eq(conversations.id, conversation.id));
          const assistantView = assistantRow
            ? toAssistantMessageView(assistantRow, new Map())
            : null;
          return {
            message: userView,
            jobId: null,
            ...(assistantView ? { assistantMessage: assistantView } : {}),
            emergency: true as const,
            emergencyActionKeys,
          };
        }

        registerAssistantJobs();
        mergeAssistantJobDeps(opts);
        const payload: AssistantAnswerJobPayload | AssistantCheckJobPayload = {
          projectId,
          conversationId: conversation.id,
          messageId,
          guideId,
          locale,
        };
        const jobId = await enqueueJob(
          mode === 'check'
            ? ASSISTANT_CHECK_JOB_TYPE
            : ASSISTANT_ANSWER_JOB_TYPE,
          userId,
          payload,
          {
            dedupeKey: `assistant:${messageId}`,
            projectId,
            db: txDb,
          },
        );
        if (!exemptFromLimit) {
          await consume(userId, 'expert_messages', 1, {
            db: txDb,
            jobId,
            now,
          });
        }
        return { message: userView, jobId };
      }),
  );
}

export const askAssistant = async (
  userId: string,
  projectId: string,
  input: Omit<AssistantSendInput, 'mode'>,
  options: AssistantServiceOptions = {},
): Promise<AssistantSendResult> =>
  sendAssistantMessage(userId, projectId, { ...input, mode: 'answer' }, options);

export const sendAssistantQuestion = askAssistant;

export const checkAssistantWork = async (
  userId: string,
  projectId: string,
  input: Omit<AssistantSendInput, 'mode'>,
  options: AssistantServiceOptions = {},
): Promise<AssistantSendResult> =>
  sendAssistantMessage(userId, projectId, { ...input, mode: 'check' }, options);

export const sendAssistantCheck = checkAssistantWork;

async function countFailedAttempts(
  db: Db,
  conversationId: string,
  stepKey: string | null,
): Promise<number> {
  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt), asc(messages.id));
  let attempts = 0;
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const row = rows[index];
    if (!row || row.role !== 'assistant') {
      continue;
    }
    if ((row.stepKey ?? null) !== stepKey) {
      continue;
    }
    const content = isRecord(row.content) ? row.content : {};
    const parsed = parseStoredAssistantContent(content);
    const feedback =
      parsed && parsed.kind !== 'summary' ? parsed.feedback : null;
    if (feedback === 'yes') {
      break;
    }
    if (feedback === 'no') {
      attempts += 1;
    }
  }
  return attempts;
}

function buildFeedbackEventData(
  parsed: AssistantStoredAnswerContent | AssistantStoredCheckContent,
  stepKey: string | null,
  stepTitle: string,
): AssistantEventData {
  if (parsed.kind === 'check') {
    const wrong = parsed.check.incorrect[0];
    const missing = parsed.check.missing[0];
    const closer = parsed.check.inspectCloser[0];
    const title =
      wrong?.what?.trim() ||
      missing?.trim() ||
      parsed.check.decisionReason.trim() ||
      stepTitle ||
      'Problem';
    const cause =
      wrong?.why?.trim() ||
      parsed.check.decisionReason.trim() ||
      stepTitle ||
      '';
    const action =
      wrong?.fix?.trim() ||
      closer?.how?.trim() ||
      parsed.check.decisionReason.trim() ||
      title;
    return {
      stepKey: stepKey ?? '',
      title: clip(title, 500),
      cause: clip(cause, 1200),
      action: clip(action, 2000),
    };
  }
  const answer = parsed.answer;
  const title =
    answer.problem?.title?.trim() ||
    answer.nextAction.trim() ||
    stepTitle ||
    'Problem';
  const cause =
    answer.problem?.cause?.trim() ||
    answer.decisionReason.trim() ||
    stepTitle ||
    '';
  const action =
    answer.problem?.action?.trim() ||
    answer.nextAction.trim() ||
    clip(answer.answer, 400);
  return {
    stepKey: stepKey ?? '',
    title: clip(title, 500),
    cause: clip(cause, 1200),
    action: clip(action, 2000),
  };
}

async function recordAssistantFeedbackUnlocked(
  userId: string,
  projectId: string,
  input: { messageId: string; helpful: boolean },
  options: AssistantServiceOptions = {},
): Promise<AssistantFeedbackResult> {
  const db = options.db ?? (await getDb());
  const project = await requireOwnedProjectRow(db, userId, projectId);
  const [conversation] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.userId, userId),
        eq(conversations.projectId, projectId),
      ),
    )
    .orderBy(asc(conversations.createdAt), asc(conversations.id))
    .limit(1);
  if (!conversation) {
    throw new AppError('not_found', 404);
  }
  const [messageRow] = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.id, input.messageId),
        eq(messages.conversationId, conversation.id),
        eq(messages.role, 'assistant'),
      ),
    )
    .limit(1);
  if (!messageRow || !isRecord(messageRow.content)) {
    throw new AppError('not_found', 404);
  }
  const parsed = parseStoredAssistantContent(messageRow.content);
  if (!parsed || parsed.kind === 'summary') {
    throw new AppError('not_found', 404);
  }
  const now = options.now ?? new Date();
  const feedback: AssistantFeedback = input.helpful ? 'yes' : 'no';
  const alreadyLoggedHelpful = input.helpful && parsed.feedback === 'yes';
  const updatedRaw: Record<string, unknown> = {
    ...messageRow.content,
    feedback,
    feedbackAt: now.toISOString(),
  };
  await db
    .update(messages)
    .set({ content: updatedRaw })
    .where(eq(messages.id, messageRow.id));
  await db
    .update(conversations)
    .set({ updatedAt: now })
    .where(eq(conversations.id, conversation.id));

  let attempts = 0;
  if (input.helpful) {
    if (!alreadyLoggedHelpful) {
      let stepTitle = '';
      if (messageRow.stepKey && project.activeGuideId) {
        const [guideRow] = await db
          .select({ content: guides.content })
          .from(guides)
          .where(
            and(
              eq(guides.id, project.activeGuideId),
              eq(guides.projectId, projectId),
            ),
          )
          .limit(1);
        if (guideRow) {
          const content = parseStoredGuideContent(guideRow.content);
          stepTitle =
            content.steps.find((step) => step.key === messageRow.stepKey)
              ?.title ?? '';
        }
      }
      const data = buildFeedbackEventData(
        parsed,
        messageRow.stepKey,
        stepTitle || project.title,
      );
      const problemAt = now;
      const solutionAt = new Date(now.getTime() + 1);
      await db.insert(projectEvents).values([
        {
          id: crypto.randomUUID(),
          projectId,
          type: 'problem',
          data: data as unknown as Record<string, unknown>,
          createdAt: problemAt,
        },
        {
          id: crypto.randomUUID(),
          projectId,
          type: 'solution',
          data: data as unknown as Record<string, unknown>,
          createdAt: solutionAt,
        },
      ]);
    }
  } else {
    attempts = await countFailedAttempts(
      db,
      conversation.id,
      messageRow.stepKey,
    );
  }

  const updatedView = toAssistantMessageView(
    { ...messageRow, content: updatedRaw },
    new Map(),
  );
  if (!updatedView) {
    throw new AppError('internal', 500);
  }
  return {
    ok: true,
    message: updatedView,
    feedback,
    attempts,
    escalate: !input.helpful && attempts >= ASSISTANT_UNSOLVED_LIMIT,
  };
}

export async function recordAssistantFeedback(
  userId: string,
  projectId: string,
  input: { messageId: string; helpful: boolean },
  options: AssistantServiceOptions = {},
): Promise<AssistantFeedbackResult> {
  return withLock(
    getLockMap(GLOBAL_ASSISTANT_CONVERSATION_LOCKS_KEY),
    `feedback:${userId}:${projectId}:${input.messageId}`,
    () => recordAssistantFeedbackUnlocked(userId, projectId, input, options),
  );
}

export const assistantFeedback = recordAssistantFeedback;
export const submitAssistantFeedback = recordAssistantFeedback;

function uniqueStrings(values: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

async function addAssistantChangeToGuideUnlocked(
  userId: string,
  projectId: string,
  input: AssistantGuideChangeInput,
  options: AssistantServiceOptions = {},
): Promise<AssistantGuideChangeResult> {
  const db = options.db ?? (await getDb());
  await requireOwnedProjectRow(db, userId, projectId);
  const activeGuide = await getActiveGuide(userId, projectId, { db });
  if (!activeGuide) {
    throw new AppError('not_found', 404, { detail: 'guide_not_found' });
  }
  // An answer from before the job became work for a professional is not turned
  // into one more thing to do yourself. The guide keeps the level it was
  // written at, so its pages go on saying that the job is more dangerous now.
  if (
    activeGuide.riskLevel !== 'professional_only' &&
    (await getRiskLevelNow(projectId, db)) === 'professional_only'
  ) {
    throw new AppError('conflict', 409, { detail: 'safety_level_changed' });
  }

  let messageRow: typeof messages.$inferSelect | null = null;
  let parsedMessage:
    | AssistantStoredAnswerContent
    | AssistantStoredCheckContent
    | null = null;
  if (input.messageId) {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.userId, userId),
          eq(conversations.projectId, projectId),
        ),
      )
      .orderBy(asc(conversations.createdAt), asc(conversations.id))
      .limit(1);
    if (!conversation) {
      throw new AppError('not_found', 404);
    }
    const [row] = await db
      .select()
      .from(messages)
      .where(
        and(
          eq(messages.id, input.messageId),
          eq(messages.conversationId, conversation.id),
          eq(messages.role, 'assistant'),
        ),
      )
      .limit(1);
    if (!row || !isRecord(row.content)) {
      throw new AppError('not_found', 404);
    }
    messageRow = row;
    const parsed = parseStoredAssistantContent(row.content);
    if (!parsed || parsed.kind === 'summary') {
      throw new AppError('not_found', 404);
    }
    parsedMessage = parsed;
    if (parsed.addedToGuide && parsed.guideId) {
      const [existingGuide] = await db
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.id, parsed.guideId),
            eq(guides.projectId, projectId),
          ),
        )
        .limit(1);
      if (existingGuide) {
        const existingView = toAssistantMessageView(messageRow, new Map());
        return {
          ok: true,
          guide: toGuideView(existingGuide),
          guideId: existingGuide.id,
          version: existingGuide.version,
          change: null,
          alreadyAdded: true,
          ...(existingView ? { message: existingView } : {}),
        };
      }
    }
  }

  const kind =
    input.kind ??
    (parsedMessage?.kind === 'check' ? 'correction' : 'extra_step');
  const content = structuredClone(activeGuide.content);
  const targetStepKey =
    input.stepKey ??
    (messageRow?.stepKey ?? null) ??
    content.steps[0]?.key ??
    null;
  const answer = parsedMessage?.kind === 'answer' ? parsedMessage.answer : null;
  const check = parsedMessage?.kind === 'check' ? parsedMessage.check : null;

  let changeTitle = '';
  let changeInstructions: string[] = [];

  if (kind === 'correction') {
    const stepIndex = content.steps.findIndex(
      (step) => step.key === targetStepKey,
    );
    if (stepIndex < 0) {
      throw new AppError('not_found', 404, { detail: 'step_not_found' });
    }
    const step = content.steps[stepIndex]!;
    const instructions =
      input.instructions && input.instructions.length > 0
        ? input.instructions
        : uniqueStrings([
            ...(check
              ? check.incorrect.map((item) => item.fix).filter(Boolean)
              : []),
            ...(check ? check.missing : []),
            ...(check
              ? check.inspectCloser.map((item) => item.how).filter(Boolean)
              : []),
            ...(answer
              ? [
                  input.action ??
                    answer.problem?.action ??
                    answer.nextAction ??
                    '',
                ]
              : []),
            ...(input.action ? [input.action] : []),
          ]);
    if (instructions.length === 0) {
      throw new AppError('bad_request', 400, { detail: 'nothing_to_add' });
    }
    for (const instruction of instructions) {
      const trimmed = instruction.trim();
      if (!trimmed) {
        continue;
      }
      if (!step.instructions.includes(trimmed)) {
        step.instructions.push(trimmed);
      }
    }
    if (check) {
      for (const wrong of check.incorrect) {
        const mistake = [wrong.what, wrong.why].filter(Boolean).join(': ');
        if (mistake && !step.mistakes.includes(mistake)) {
          step.mistakes.push(mistake);
        }
      }
    }
    changeTitle = step.title;
    changeInstructions = instructions.map((item) => clip(item, 2_000));
  } else {
    const title =
      input.title?.trim() ||
      answer?.problem?.title?.trim() ||
      answer?.nextAction?.trim() ||
      serverText(
        activeGuide.locale === 'ar' ? 'ar' : 'en',
        'extraStepFallbackTitle',
      );
    const instructions =
      input.instructions && input.instructions.length > 0
        ? input.instructions
        : uniqueStrings([
            ...(answer?.problem?.action ? [answer.problem.action] : []),
            ...(answer?.nextAction ? [answer.nextAction] : []),
            ...(check
              ? check.incorrect.map((item) => item.fix).filter(Boolean)
              : []),
            ...(input.action ? [input.action] : []),
          ]);
    const finalInstructions =
      instructions.length > 0
        ? instructions.map((item) => clip(item.trim(), 2_000))
        : [
            serverText(
              activeGuide.locale === 'ar' ? 'ar' : 'en',
              'extraStepFallbackAction',
            ),
          ];
    const existingKeys = new Set(content.steps.map((step) => step.key));
    let counter = content.steps.length + 1;
    let key = `assistant_step_${counter}`;
    while (existingKeys.has(key)) {
      counter += 1;
      key = `assistant_step_${counter}`;
    }
    let factIds = answer?.factIds ?? [];
    if (factIds.length > 0) {
      const facts = await listFacts(projectId, { verified: true, db }).catch(
        () => [] as FactView[],
      );
      const verified = new Set(facts.map((fact) => fact.id));
      factIds = factIds.filter((id) => verified.has(id));
    }
    const step = guideStepSchema.parse({
      key,
      title: title.slice(0, 300),
      goal: input.cause?.trim() || answer?.problem?.cause?.trim() || answer?.decisionReason?.trim() || '',
      kind: 'work',
      instructions: finalInstructions,
      warnings:
        answer?.safety &&
        (answer.safety.message.trim().length > 0 || answer.safety.stopNow)
          ? [answer.safety.message.trim()].filter(Boolean)
          : [],
      factIds,
    });
    const insertAfterIndex = targetStepKey
      ? content.steps.findIndex((item) => item.key === targetStepKey)
      : -1;
    const insertAt =
      insertAfterIndex >= 0
        ? insertAfterIndex + 1
        : content.steps.length;
    content.steps.splice(insertAt, 0, step);
    changeTitle = step.title;
    changeInstructions = finalInstructions;
  }

  const saved = await saveGuideVersion(
    projectId,
    content as GuideContent,
    kind === 'correction' ? 'assistant_correction' : 'assistant_extra_step',
    {
      db,
      locale: activeGuide.locale,
      riskLevel: activeGuide.riskLevel,
      checks: {
        ...activeGuide.checks,
        assistantChange: {
          kind,
          stepKey: targetStepKey,
          messageId: input.messageId ?? null,
        },
      },
      keepProgress: true,
    },
  );

  let updatedMessage: AssistantMessageView | undefined;
  if (messageRow && isRecord(messageRow.content)) {
    const updatedRaw: Record<string, unknown> = {
      ...messageRow.content,
      addedToGuide: true,
      guideId: saved.id,
    };
    await db
      .update(messages)
      .set({ content: updatedRaw })
      .where(eq(messages.id, messageRow.id));
    updatedMessage =
      toAssistantMessageView(
        { ...messageRow, content: updatedRaw },
        new Map(),
      ) ?? undefined;
  }

  return {
    ok: true,
    guide: saved,
    guideId: saved.id,
    version: saved.version,
    change: {
      kind,
      stepKey: targetStepKey,
      title: changeTitle,
      instructions: changeInstructions,
    },
    alreadyAdded: false,
    ...(updatedMessage ? { message: updatedMessage } : {}),
  };
}

export async function addAssistantChangeToGuide(
  userId: string,
  projectId: string,
  input: AssistantGuideChangeInput,
  options: AssistantServiceOptions = {},
): Promise<AssistantGuideChangeResult> {
  return withLock(
    getLockMap(GLOBAL_ASSISTANT_PROJECT_LOCKS_KEY),
    `guide-change:${userId}:${projectId}`,
    () => addAssistantChangeToGuideUnlocked(userId, projectId, input, options),
  );
}

export const addAssistantMessageToGuide = addAssistantChangeToGuide;
export const addToGuide = addAssistantChangeToGuide;

type RuleContext = {
  context: AssistantContext;
  locale: LocaleCode;
  experience: ExperienceLevel;
  evaluation: SafetyRuleEvaluation;
  topMatch: RuleMatch | null;
  verifiedFactIds: Set<string>;
  stepKeys: Set<string>;
};

function topRuleMatch(evaluation: SafetyRuleEvaluation): RuleMatch | null {
  let best: RuleMatch | null = null;
  for (const match of evaluation.matches) {
    if (!best || riskLevelRank(match.level) > riskLevelRank(best.level)) {
      best = match;
    }
  }
  return best;
}

function raiseDecision(
  current: AssistantDecision,
  floor: AssistantDecision,
): AssistantDecision {
  return ASSISTANT_DECISION_RANK[floor] > ASSISTANT_DECISION_RANK[current]
    ? floor
    : current;
}

function buildRuleContext(
  context: AssistantContext,
  locale: LocaleCode,
  experience: ExperienceLevel,
  evaluation: SafetyRuleEvaluation,
): RuleContext {
  const verifiedFactIds = new Set(context.facts.map((fact) => fact.id));
  const stepKeys = new Set(
    (context.guide?.content.steps ?? []).map((step) => step.key),
  );
  return {
    context,
    locale,
    experience,
    evaluation,
    topMatch: topRuleMatch(evaluation),
    verifiedFactIds,
    stepKeys,
  };
}

function buildBetterPhotoText(rc: RuleContext): string {
  const hint =
    rc.context.step?.photoCheck?.trim() ||
    rc.context.step?.visualHint?.trim() ||
    '';
  if (hint) {
    return serverText(rc.locale, 'photoBetterHint', { hint });
  }
  const what =
    rc.context.step?.title ||
    rc.context.product?.itemType ||
    rc.context.projectTitle;
  return serverText(rc.locale, 'photoBetterGeneric', { what });
}

const PHOTO_PROBLEM_RE =
  /(?:too dark|\bdark\b|\bdim\b|low light|poor light|not enough light|\bblurr\w*|out of focus|unclear|not clear|cannot see|can't see|can not see|wrong (?:product|device|item|part|object)|different (?:product|device|item|part|object)|another (?:product|device|item|part|object)|other (?:product|device|item|part|object)|not the (?:right|same|confirmed)|not (?:my|the) (?:confirmed )?(?:product|device|item|part)|something else|unrelated|too far|too close|photo of something|غير واضح|ضباب|مشوش|مهزوز|مظلم|معتم|داكن|ظلام|قاتم|اضاءه (?:ضعيفه|سيئه|خافت|خافته|منخفضه|قليله)|(?:ضعيفه|سيئه|خافت|خافته|منخفضه|قليله) الاضاءه|قليله الاضاءه|بدون اضاءه|لا يوجد اضاءه|خارج التركيز|التركيز (?:ضعيف|سيء|سيئه|منخفض|منخفضه|غير جيد|غير جيده)|تركيز (?:ضعيف|سيء|منخفض)|فقد (?:ال)?تركيز|بدون تركيز|منتج (?:اخر|اخرى|مختلف|مختلفه)|جهاز (?:اخر|اخرى|مختلف|مختلفه)|قطعه (?:اخر|اخرى|مختلفه)|شيء (?:اخر|اخرى|مختلف)|ليس المنتج|ليست القطعه|لا يظهر)/u;

function detectPhotoProblem(text: string): boolean {
  if (!text.trim()) {
    return false;
  }
  let normalized = normalizeSafetyText(text);
  normalized = normalized
    .replace(
      /\b(?:not|isn['’]?t|aren['’]?t|wasn['’]?t|weren['’]?t|never)\s+(?:too\s+)?(?:dark|dim|blurry|blurred|out of focus|unclear)\b/g,
      ' ',
    )
    .replace(
      /\b(?:not|isn['’]?t|aren['’]?t|wasn['’]?t|weren['’]?t)\s+(?:too\s+)?(?:far|close)\b/g,
      ' ',
    )
    .replace(
      /\b(?:cannot|can['’]?t|can not|could not|couldn['’]?t|do not|don['’]?t|does not|doesn['’]?t|did not|didn['’]?t)\s+see\s+(?:(?:a|an|any|some|the|obvious|visible|clear|real|actual|other)\s+){0,2}(?:problems?|issues?|faults?|errors?|mistakes?|damage)\b/g,
      ' ',
    )
    .replace(
      /\b(?:cannot|can['’]?t|can not|could not|couldn['’]?t|do not|don['’]?t|does not|doesn['’]?t|did not|didn['’]?t)\s+see\s+(?:anything|something)\s+wrong\b/g,
      ' ',
    )
    .replace(
      /\b(?:see|sees|saw)\s+no\s+(?:(?:obvious|visible|real|actual|clear)\s+)?(?:problems?|issues?|faults?|errors?|mistakes?|damage)\b/g,
      ' ',
    )
    .replace(
      /\b(?:no|without)\s+(?:(?:obvious|visible|real|actual|clear)\s+)?(?:problems?|issues?|faults?|errors?|mistakes?|damage)\b/g,
      ' ',
    )
    .replace(
      /(?:ليست|ليس)\s+(?:مظلمه|مظلم|معتمه|معتم|داكنه|داكن|ضبابيه|مشوشه|مهزوزه)/g,
      ' ',
    )
    .replace(
      /(?:لا|ما)\s+(?:اري|ارى|اشوف|نشوف|نري|نرى|اجد|القى|نلقى)\s+(?:اي\s+)?(?:مشاكل|مشكله|عيوب|عيب|اخطاء|خطا|شي غلط)(?=\s|$|[،,.;:؛])/g,
      ' ',
    )
    .replace(
      /(?:لا يوجد|لا توجد|ما في|ما فيه|مفيش)\s+(?:اي\s+)?(?:مشاكل|مشكله|عيوب|عيب|اخطاء|خطا)(?=\s|$|[،,.;:؛])/g,
      ' ',
    );
  return PHOTO_PROBLEM_RE.test(normalized);
}

function buildEscalationText(
  rc: RuleContext,
  subject: { title: string; cause: string; action: string },
): string {
  const professional =
    localized(
      rc.context.risk?.professional ?? rc.topMatch?.professional ?? null,
      rc.locale,
    ) || '';
  const manufacturer = rc.context.product?.manufacturer?.trim() || '';
  const productParts = [
    rc.context.product?.itemType,
    rc.context.product?.manufacturer,
    rc.context.product?.model,
  ].filter(
    (value): value is string =>
      typeof value === 'string' && value.trim().length > 0,
  );
  const product =
    productParts.join(' / ') || rc.context.projectTitle || '';

  const vars = {
    product: clip(product, 300),
    step: clip(
      rc.context.step?.title ||
        rc.context.stepKey ||
        rc.context.projectTitle,
      300,
    ),
    problem: clip(
      [subject.title, subject.cause].filter(Boolean).join(' — ') ||
        rc.context.question,
      600,
    ),
    tried: clip(
      subject.action || rc.context.question || subject.title,
      600,
    ),
  };
  let body: string;
  if (professional) {
    body = serverText(rc.locale, 'escalationWithProfessional', {
      ...vars,
      professional,
    });
  } else if (manufacturer) {
    body = serverText(rc.locale, 'escalationWithManufacturer', {
      ...vars,
      manufacturer,
    });
  } else {
    body = serverText(rc.locale, 'escalationWithoutProfessional', vars);
  }
  return `${serverText(rc.locale, 'escalationHeading')}\n${body}`;
}

function enforceAssistantAnswerRules(
  input: AssistantAnswer,
  rc: RuleContext,
): AssistantAnswer {
  const result: AssistantAnswer = {
    ...input,
    askFor: input.askFor.slice(0, 2),
    factIds: input.factIds.filter((id) => rc.verifiedFactIds.has(id)),
    problem: input.problem ? { ...input.problem } : null,
    safety: { ...input.safety },
    returnToStep:
      input.returnToStep && rc.stepKeys.has(input.returnToStep)
        ? input.returnToStep
        : null,
  };

  const professionalOnly =
    result.safety.level === 'professional_only' ||
    rc.context.riskLevel === 'professional_only' ||
    rc.evaluation.level === 'professional_only';
  if (professionalOnly) {
    const why =
      localized(
        rc.topMatch?.why ??
          rc.context.risk?.reasons[0]?.text ??
          null,
        rc.locale,
      ) || serverText(rc.locale, 'professionalOnlyDefaultWhy');
    const professional = localized(
      rc.topMatch?.professional ?? rc.context.risk?.professional ?? null,
      rc.locale,
    );
    const answer = professional
      ? serverText(rc.locale, 'professionalOnlyWith', {
          why,
          professional,
        })
      : serverText(rc.locale, 'professionalOnlyWithout', { why });
    const nextAction = professional
      ? serverText(rc.locale, 'contactProfessional', { professional })
      : serverText(rc.locale, 'contactQualified');
    return {
      answer,
      nextAction,
      decision: 'stop',
      decisionReason: serverText(rc.locale, 'professionalOnlyReason'),
      askFor: [],
      problem: null,
      factIds: [],
      returnToStep: null,
      safety: {
        level: 'professional_only',
        message: answer,
        stopNow: true,
      },
    };
  }

  const effectiveSafetyLevel = maxRiskLevel(
    result.safety.level,
    maxRiskLevel(rc.context.riskLevel, rc.evaluation.level),
  );
  let safetyMessage = result.safety.message.trim();
  if (!safetyMessage && rc.topMatch) {
    safetyMessage = localized(rc.topMatch.why, rc.locale);
  }
  let decision = result.decision;
  let decisionReason = result.decisionReason.trim();
  let answer = result.answer.trim();

  if (rc.evaluation.level === 'high') {
    decision = raiseDecision(decision, 'check_first');
  }
  if (rc.context.riskLevel === 'high') {
    if (!rc.context.allSafetyTicked) {
      decision = raiseDecision(decision, 'check_first');
      const cap = serverText(rc.locale, 'highRiskCapReason');
      if (!decisionReason.includes(cap)) {
        decisionReason = combineTexts(decisionReason, cap);
      }
    }
  }

  if (rc.context.failedAttempts >= ASSISTANT_UNSOLVED_LIMIT) {
    decision = 'stop';
    const escalation = buildEscalationText(rc, {
      title:
        result.problem?.title ||
        result.nextAction ||
        clip(rc.context.question, 200),
      cause: result.problem?.cause || decisionReason,
      action:
        result.problem?.action ||
        result.nextAction ||
        clip(result.answer, 400),
    });
    if (!answer.includes(serverText(rc.locale, 'escalationHeading'))) {
      answer = combineTexts(answer, escalation);
    }
    const reasonText = serverText(rc.locale, 'escalationReason');
    if (!decisionReason.includes(reasonText)) {
      decisionReason = combineTexts(decisionReason, reasonText);
    }
  }

  if (rc.context.riskLevel === 'high' && rc.context.physicalChecks.length > 0) {
    const checksBlock = `${serverText(rc.locale, 'highRiskHeading')}\n${rc.context.physicalChecks
      .map((check) => `- ${check}`)
      .join('\n')}`;
    if (!answer.endsWith(checksBlock)) {
      answer = combineTexts(answer, checksBlock);
    }
  }

  return {
    ...result,
    answer,
    decision,
    decisionReason,
    safety: {
      level: effectiveSafetyLevel,
      message: safetyMessage,
      stopNow:
        result.safety.stopNow ||
        effectiveSafetyLevel === 'professional_only' ||
        rc.evaluation.level === 'professional_only',
    },
  };
}

function enforceAssistantCheckRules(
  input: AssistantCheckResult,
  rc: RuleContext,
): AssistantCheckResult {
  const result: AssistantCheckResult = {
    ...input,
    whyNot: (input.whyNot ?? '').trim(),
    decisionReason: (input.decisionReason ?? '').trim(),
    correct: input.correct.map((item) => item.trim()).filter(Boolean),
    missing: input.missing.map((item) => item.trim()).filter(Boolean),
    incorrect: input.incorrect
      .map((item) => ({
        what: item.what.trim(),
        why: item.why.trim(),
        fix: item.fix.trim(),
      }))
      .filter((item) => item.what || item.why || item.fix),
    inspectCloser: input.inspectCloser
      .map((item) => ({ what: item.what.trim(), how: item.how.trim() }))
      .filter((item) => item.what || item.how),
    marks: sanitizePhotoMarks(input.marks) as PhotoMark[],
  };

  const professionalOnly =
    rc.context.riskLevel === 'professional_only' ||
    rc.evaluation.level === 'professional_only';
  if (professionalOnly) {
    const why =
      localized(
        rc.topMatch?.why ??
          rc.context.risk?.reasons[0]?.text ??
          null,
        rc.locale,
      ) || serverText(rc.locale, 'professionalOnlyDefaultWhy');
    const professional = localized(
      rc.topMatch?.professional ?? rc.context.risk?.professional ?? null,
      rc.locale,
    );
    const text = professional
      ? serverText(rc.locale, 'professionalOnlyWith', {
          why,
          professional,
        })
      : serverText(rc.locale, 'professionalOnlyWithout', { why });
    return {
      canJudge: false,
      whyNot: text,
      correct: [],
      incorrect: [],
      missing: [],
      inspectCloser: [],
      decision: 'stop',
      decisionReason: serverText(rc.locale, 'professionalOnlyReason'),
      marks: [],
      safetyChecks: [],
    };
  }

  let decision = result.decision;
  let decisionReason = result.decisionReason;
  let whyNot = result.whyNot;
  const photoProblem =
    !result.canJudge ||
    detectPhotoProblem(whyNot) ||
    detectPhotoProblem(result.photoQuality ?? '') ||
    detectPhotoProblem(decisionReason) ||
    (input.incorrect.length > 0 && !result.canJudge);
  if (photoProblem) {
    result.canJudge = false;
    const better = buildBetterPhotoText(rc);
    whyNot = whyNot ? combineTexts(whyNot, better) : better;
    decision = raiseDecision(decision, 'check_first');
    const photoReason = serverText(rc.locale, 'photoProblemReason');
    decisionReason = decisionReason
      ? combineTexts(decisionReason, photoReason)
      : photoReason;
    if (!decisionReason.includes(better)) {
      decisionReason = combineTexts(decisionReason, better);
    }
    if (!whyNot.includes(better)) {
      whyNot = combineTexts(whyNot, better);
    }
  }
  if (result.incorrect.length > 0 || result.missing.length > 0) {
    decision = raiseDecision(decision, 'check_first');
    if (!decisionReason) {
      decisionReason = serverText(rc.locale, 'missingOrWrongReason');
    }
  }
  if (rc.evaluation.level === 'high') {
    decision = raiseDecision(decision, 'check_first');
  }

  if (rc.context.failedAttempts >= ASSISTANT_UNSOLVED_LIMIT) {
    decision = 'stop';
    const wrong = result.incorrect[0];
    const missing = result.missing[0];
    const closer = result.inspectCloser[0];
    const escalation = buildEscalationText(rc, {
      title:
        wrong?.what ||
        missing ||
        decisionReason ||
        rc.context.step?.title ||
        rc.context.projectTitle,
      cause: wrong?.why || decisionReason,
      action: wrong?.fix || closer?.how || decisionReason,
    });
    const reasonText = serverText(rc.locale, 'escalationReason');
    if (!decisionReason.includes(reasonText)) {
      decisionReason = combineTexts(decisionReason, reasonText);
    }
    if (!decisionReason.includes(serverText(rc.locale, 'escalationHeading'))) {
      decisionReason = combineTexts(decisionReason, escalation);
    }
  }

  let safetyChecks: string[] = [];
  if (rc.context.riskLevel === 'high') {
    safetyChecks = [...rc.context.physicalChecks];
    if (!rc.context.allSafetyTicked) {
      decision = raiseDecision(decision, 'check_first');
      const cap = serverText(rc.locale, 'highRiskCapReason');
      if (!decisionReason.includes(cap)) {
        decisionReason = combineTexts(decisionReason, cap);
      }
    }
    if (safetyChecks.length > 0) {
      const block = `${serverText(rc.locale, 'highRiskHeading')}\n${safetyChecks
        .map((check) => `- ${check}`)
        .join('\n')}`;
      if (!decisionReason.endsWith(block)) {
        decisionReason = combineTexts(decisionReason, block);
      }
    }
  }

  return {
    ...result,
    canJudge: result.canJudge,
    whyNot,
    decision,
    decisionReason,
    safetyChecks,
  };
}

type TextEntry = {
  key: string;
  get: () => string;
  set: (value: string) => void;
};

function answerTextEntries(answer: AssistantAnswer): TextEntry[] {
  const entries: TextEntry[] = [];
  const add = (key: string, get: () => string, set: (value: string) => void) => {
    if (get().trim().length > 0) {
      entries.push({ key, get, set });
    }
  };
  add('answer', () => answer.answer, (value) => { answer.answer = value; });
  add('nextAction', () => answer.nextAction, (value) => { answer.nextAction = value; });
  add('decisionReason', () => answer.decisionReason, (value) => { answer.decisionReason = value; });
  add('safety.message', () => answer.safety.message, (value) => { answer.safety.message = value; });
  if (answer.problem) {
    const problem = answer.problem;
    add('problem.title', () => problem.title, (value) => { problem.title = value; });
    add('problem.cause', () => problem.cause, (value) => { problem.cause = value; });
    add('problem.action', () => problem.action, (value) => { problem.action = value; });
  }
  answer.askFor.forEach((item, index) => {
    if (typeof item === 'string') {
      add(`askFor.${index}`, () => answer.askFor[index] as string, (value) => {
        answer.askFor[index] = value;
      });
    } else {
      add(`askFor.${index}.what`, () => item.what, (value) => { item.what = value; });
      if (item.why) {
        add(`askFor.${index}.why`, () => item.why ?? '', (value) => { item.why = value; });
      }
    }
  });
  return entries;
}

function checkTextEntries(check: AssistantCheckResult): TextEntry[] {
  const entries: TextEntry[] = [];
  const add = (key: string, get: () => string, set: (value: string) => void) => {
    if (get().trim().length > 0) {
      entries.push({ key, get, set });
    }
  };
  add('whyNot', () => check.whyNot ?? '', (value) => { check.whyNot = value; });
  add('decisionReason', () => check.decisionReason ?? '', (value) => { check.decisionReason = value; });
  check.correct.forEach((item, index) => {
    add(`correct.${index}`, () => check.correct[index] ?? '', (value) => {
      check.correct[index] = value;
    });
  });
  check.incorrect.forEach((item, index) => {
    add(`incorrect.${index}.what`, () => item.what, (value) => { item.what = value; });
    add(`incorrect.${index}.why`, () => item.why, (value) => { item.why = value; });
    add(`incorrect.${index}.fix`, () => item.fix, (value) => { item.fix = value; });
  });
  check.missing.forEach((item, index) => {
    add(`missing.${index}`, () => check.missing[index] ?? '', (value) => {
      check.missing[index] = value;
    });
  });
  check.inspectCloser.forEach((item, index) => {
    add(`inspectCloser.${index}.what`, () => item.what, (value) => { item.what = value; });
    add(`inspectCloser.${index}.how`, () => item.how, (value) => { item.how = value; });
  });
  check.marks.forEach((mark, index) => {
    add(`marks.${index}.label`, () => mark.label, (value) => { mark.label = value; });
  });
  return entries;
}

function scanEntries(
  entries: readonly TextEntry[],
  allowed: readonly AllowedNumber[],
): Array<{ entry: TextEntry; hits: ClaimHit[] }> {
  const groups: Array<{ entry: TextEntry; hits: ClaimHit[] }> = [];
  for (const entry of entries) {
    const hits = scanClaims(entry.get(), [...allowed]);
    if (hits.length > 0) {
      groups.push({ entry, hits });
    }
  }
  return groups;
}

function totalHits(
  groups: readonly { entry: TextEntry; hits: ClaimHit[] }[],
): ClaimHit[] {
  return groups.flatMap((group) => group.hits);
}

function maskAllEntries(
  groups: readonly { entry: TextEntry; hits: ClaimHit[] }[],
): void {
  for (const group of groups) {
    group.entry.set(maskClaims(group.entry.get(), group.hits));
  }
}

function cloneAnswer(answer: AssistantAnswer): AssistantAnswer {
  return {
    ...answer,
    askFor: answer.askFor.map((item) =>
      typeof item === 'string' ? item : { ...item },
    ),
    factIds: [...answer.factIds],
    problem: answer.problem ? { ...answer.problem } : null,
    safety: { ...answer.safety },
  };
}

function cloneCheck(check: AssistantCheckResult): AssistantCheckResult {
  return {
    ...check,
    correct: [...check.correct],
    incorrect: check.incorrect.map((item) => ({ ...item })),
    missing: [...check.missing],
    inspectCloser: check.inspectCloser.map((item) => ({ ...item })),
    marks: check.marks.map((mark) => ({ ...mark, box: [...mark.box] as [number, number, number, number] })),
    safetyChecks: check.safetyChecks ? [...check.safetyChecks] : undefined,
  };
}

function mergeAnswerRewrite(
  original: AssistantAnswer,
  rewritten: AssistantAnswer,
): AssistantAnswer {
  const merged = cloneAnswer(rewritten);
  const originalSafetyMessage = original.safety.message.trim();
  const rewrittenSafetyMessage = rewritten.safety.message.trim();
  const safetyLevel = maxRiskLevel(
    original.safety.level,
    rewritten.safety.level,
  );
  merged.decision = raiseDecision(rewritten.decision, original.decision);
  merged.safety = {
    level: safetyLevel,
    message: originalSafetyMessage
      ? combineTexts(originalSafetyMessage, rewrittenSafetyMessage)
      : rewrittenSafetyMessage,
    stopNow:
      original.safety.stopNow ||
      rewritten.safety.stopNow ||
      safetyLevel === 'professional_only',
  };
  if (
    originalSafetyMessage &&
    !merged.answer.includes(originalSafetyMessage)
  ) {
    merged.answer = combineTexts(merged.answer, originalSafetyMessage);
  }
  if (
    ASSISTANT_DECISION_RANK[original.decision] >
      ASSISTANT_DECISION_RANK[rewritten.decision] &&
    original.decisionReason.trim()
  ) {
    merged.decisionReason = original.decisionReason.trim();
  }
  return merged;
}

function mergeCheckRewrite(
  original: AssistantCheckResult,
  rewritten: AssistantCheckResult,
): AssistantCheckResult {
  const merged = cloneCheck(rewritten);
  merged.decision = raiseDecision(rewritten.decision, original.decision);
  if (!original.canJudge) {
    merged.canJudge = false;
    if (!merged.whyNot.trim() && original.whyNot.trim()) {
      merged.whyNot = original.whyNot;
    }
  }
  if (original.incorrect.length > 0) {
    const existing = new Set(
      rewritten.incorrect.map((item) => item.what.trim().toLowerCase()),
    );
    for (const item of original.incorrect) {
      if (!existing.has(item.what.trim().toLowerCase())) {
        merged.incorrect.push({ ...item });
      }
    }
  }
  if (original.missing.length > 0) {
    const existing = new Set(
      rewritten.missing.map((item) => item.trim().toLowerCase()),
    );
    for (const item of original.missing) {
      if (!existing.has(item.trim().toLowerCase())) {
        merged.missing.push(item);
      }
    }
  }
  if (original.inspectCloser.length > 0) {
    const existing = new Set(
      rewritten.inspectCloser.map((item) => item.what.trim().toLowerCase()),
    );
    for (const item of original.inspectCloser) {
      if (!existing.has(item.what.trim().toLowerCase())) {
        merged.inspectCloser.push({ ...item });
      }
    }
  }
  if (original.marks.length > 0 && rewritten.marks.length === 0) {
    merged.marks = original.marks.map((mark) => ({
      ...mark,
      box: [...mark.box] as [number, number, number, number],
    }));
  }
  if (
    ASSISTANT_DECISION_RANK[original.decision] >
      ASSISTANT_DECISION_RANK[rewritten.decision] &&
    original.decisionReason.trim()
  ) {
    merged.decisionReason = original.decisionReason.trim();
  }
  return merged;
}

async function finalizeAnswer(
  raw: AssistantAnswer,
  rc: RuleContext,
  ai: Ai,
  userId: string,
): Promise<{ answer: AssistantAnswer; checks: AssistantStoredChecks }> {
  const enforced = enforceAssistantAnswerRules(
    cloneAnswer(raw),
    rc,
  );
  const groups = scanEntries(
    answerTextEntries(enforced),
    rc.context.allowedNumbers,
  );
  if (groups.length === 0) {
    return {
      answer: enforced,
      checks: { hits: [], rewritten: false, masked: false },
    };
  }
  const initialHits = totalHits(groups);
  try {
    const rewrittenRaw = await ai.generate(
      {
        userId,
        purpose: ASSISTANT_REWRITE_PURPOSE,
        projectId: rc.context.projectId,
      },
      {
        schema: assistantAnswerSchema,
        system: buildAssistantRewriteSystemPrompt({
          locale: rc.locale,
          experience: rc.experience,
          mode: 'answer',
        }),
        parts: buildAssistantRewriteUserParts(
          enforced,
          initialHits,
          rc.context.allowedNumbers,
        ),
        tier: 'main',
        maxOutputTokens: 3_000,
      },
    );
    const rewritten = mergeAnswerRewrite(
      enforced,
      enforceAssistantAnswerRules(cloneAnswer(rewrittenRaw), rc),
    );
    const rescan = scanEntries(
      answerTextEntries(rewritten),
      rc.context.allowedNumbers,
    );
    if (rescan.length === 0) {
      return {
        answer: rewritten,
        checks: { hits: initialHits, rewritten: true, masked: false },
      };
    }
    maskAllEntries(rescan);
    return {
      answer: rewritten,
      checks: { hits: initialHits, rewritten: true, masked: true },
    };
  } catch (error) {
    logEvent('warn', 'assistant.claim_rewrite_failed', {
      projectId: rc.context.projectId,
      mode: 'answer',
      reason: error instanceof Error ? error.name : 'unknown',
    });
    maskAllEntries(groups);
    return {
      answer: enforced,
      checks: { hits: initialHits, rewritten: false, masked: true },
    };
  }
}

async function finalizeCheck(
  raw: AssistantCheckResult,
  rc: RuleContext,
  ai: Ai,
  userId: string,
): Promise<{ check: AssistantCheckResult; checks: AssistantStoredChecks }> {
  const enforced = enforceAssistantCheckRules(cloneCheck(raw), rc);
  const groups = scanEntries(
    checkTextEntries(enforced),
    rc.context.allowedNumbers,
  );
  if (groups.length === 0) {
    return {
      check: enforced,
      checks: { hits: [], rewritten: false, masked: false },
    };
  }
  const initialHits = totalHits(groups);
  try {
    const rewrittenRaw = await ai.generate(
      {
        userId,
        purpose: ASSISTANT_REWRITE_PURPOSE,
        projectId: rc.context.projectId,
      },
      {
        schema: assistantCheckSchema,
        system: buildAssistantRewriteSystemPrompt({
          locale: rc.locale,
          experience: rc.experience,
          mode: 'check',
        }),
        parts: buildAssistantRewriteUserParts(
          enforced,
          initialHits,
          rc.context.allowedNumbers,
        ),
        tier: 'main',
        maxOutputTokens: 3_000,
      },
    );
    const rewrittenParsed: AssistantCheckResult = {
      ...rewrittenRaw,
      marks: sanitizePhotoMarks(rewrittenRaw.marks) as PhotoMark[],
    };
    const rewritten = mergeCheckRewrite(
      enforced,
      enforceAssistantCheckRules(cloneCheck(rewrittenParsed), rc),
    );
    const rescan = scanEntries(
      checkTextEntries(rewritten),
      rc.context.allowedNumbers,
    );
    if (rescan.length === 0) {
      return {
        check: rewritten,
        checks: { hits: initialHits, rewritten: true, masked: false },
      };
    }
    maskAllEntries(rescan);
    return {
      check: rewritten,
      checks: { hits: initialHits, rewritten: true, masked: true },
    };
  } catch (error) {
    logEvent('warn', 'assistant.claim_rewrite_failed', {
      projectId: rc.context.projectId,
      mode: 'check',
      reason: error instanceof Error ? error.name : 'unknown',
    });
    maskAllEntries(groups);
    return {
      check: enforced,
      checks: { hits: initialHits, rewritten: false, masked: true },
    };
  }
}

function summaryLineForMessage(message: AssistantMessageView): string {
  if (message.role === 'user') {
    return `User${message.stepKey ? ` [step ${message.stepKey}]` : ''}: ${
      message.text.trim() || '(photo only)'
    }${message.uploads.length > 0 ? ` [${message.uploads.length} files]` : ''}`;
  }
  if (message.kind === 'answer') {
    return `Assistant answer [step ${message.stepKey ?? '-'}]: decision=${message.answer.decision}; next=${message.answer.nextAction}; answer=${clip(message.answer.answer, 800)}${message.feedback === 'no' ? '; user said it did not help' : message.feedback === 'yes' ? '; user said it helped' : ''}`;
  }
  return `Assistant check [step ${message.stepKey ?? '-'}]: decision=${message.check.decision}; reason=${clip(message.check.decisionReason, 500)}; wrong=${message.check.incorrect.length}; missing=${message.check.missing.length}${message.feedback === 'no' ? '; user said it did not help' : message.feedback === 'yes' ? '; user said it helped' : ''}`;
}

async function maybeSummarizeAssistantConversation(input: {
  db: Db;
  ai: Ai;
  userId: string;
  conversationId: string;
  projectId: string;
  locale: LocaleCode;
}): Promise<void> {
  const rows = await input.db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, input.conversationId))
    .orderBy(asc(messages.createdAt), asc(messages.id));
  const nonSystem = rows.filter((row) => row.role !== 'system');
  if (nonSystem.length <= ASSISTANT_SUMMARIZE_THRESHOLD) {
    return;
  }
  const olderRows = nonSystem.slice(
    0,
    nonSystem.length - ASSISTANT_RECENT_MESSAGES,
  );
  const lastOlder = olderRows.at(-1);
  if (!lastOlder) {
    return;
  }
  let existingSummary: AssistantStoredSummaryContent | null = null;
  const existingSummaryIds: string[] = [];
  for (const row of rows) {
    if (row.role !== 'system') {
      continue;
    }
    const parsed = parseStoredAssistantSummaryContent(
      isRecord(row.content) ? row.content : {},
    );
    if (parsed) {
      existingSummary = parsed;
      existingSummaryIds.push(row.id);
    }
  }
  if (existingSummary?.summarizedUpToMessageId === lastOlder.id) {
    return;
  }
  let deltaRows = olderRows;
  if (existingSummary) {
    const index = olderRows.findIndex(
      (row) => row.id === existingSummary?.summarizedUpToMessageId,
    );
    if (index >= 0 && index < olderRows.length - 1) {
      deltaRows = olderRows.slice(index + 1);
    }
  }
  const uploadIds = deltaRows.flatMap((row) =>
    row.role === 'user' && Array.isArray(row.uploadIds) ? row.uploadIds : [],
  );
  const uploadsById = await loadUploadsMapForAssistant(
    input.db,
    input.userId,
    uploadIds,
  );
  const lines = deltaRows
    .map((row) => toAssistantMessageView(row, uploadsById))
    .filter((view): view is AssistantMessageView => Boolean(view))
    .map(summaryLineForMessage);
  if (lines.length === 0) {
    return;
  }
  try {
    const result = await input.ai.generate(
      {
        userId: input.userId,
        purpose: ASSISTANT_SUMMARIZE_PURPOSE,
        projectId: input.projectId,
      },
      {
        schema: assistantSummarySchema,
        system: buildAssistantSummarizeSystemPrompt(input.locale),
        parts: buildAssistantSummarizeUserParts(
          existingSummary?.summary ?? null,
          lines,
        ),
        tier: 'lite',
        maxOutputTokens: 800,
      },
    );
    const summary = result.summary.trim();
    if (!summary) {
      return;
    }
    if (existingSummaryIds.length > 0) {
      await input.db
        .delete(messages)
        .where(inArray(messages.id, existingSummaryIds));
    }
    const stored: AssistantStoredSummaryContent = {
      kind: ASSISTANT_SUMMARY_KIND,
      summary,
      summarizedUpToMessageId: lastOlder.id,
      summarizedCount: olderRows.length,
    };
    await input.db.insert(messages).values({
      id: crypto.randomUUID(),
      conversationId: input.conversationId,
      role: 'system',
      content: stored as unknown as Record<string, unknown>,
      uploadIds: [],
      stepKey: null,
      createdAt: new Date(),
    });
  } catch (error) {
    logEvent('warn', 'assistant.summarize_failed', {
      conversationId: input.conversationId,
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }
}

async function persistEmergencyMessage(input: {
  db: Db;
  conversationId: string;
  messageRow: typeof messages.$inferSelect;
  locale: LocaleCode;
  actionKeys: readonly EmergencyActionKey[];
  now: Date;
}): Promise<AssistantMessageView> {
  const stored = emergencyStoredContent(
    input.locale,
    input.actionKeys,
    input.messageRow.id,
  );
  const assistantNow = new Date(input.now.getTime() + 1);
  const [row] = await input.db
    .insert(messages)
    .values({
      id: crypto.randomUUID(),
      conversationId: input.conversationId,
      role: 'assistant',
      content: stored as unknown as Record<string, unknown>,
      uploadIds: [],
      stepKey: input.messageRow.stepKey,
      createdAt: assistantNow,
    })
    .returning();
  if (!row) {
    throw new AppError('internal', 500);
  }
  await input.db
    .update(conversations)
    .set({ updatedAt: assistantNow })
    .where(eq(conversations.id, input.conversationId));
  const view = toAssistantMessageView(row, new Map());
  if (!view) {
    throw new AppError('internal', 500);
  }
  return view;
}

async function runAssistantJobInternal(
  payload: AssistantAnswerJobPayload,
  handle: JobHandle,
  options: AssistantServiceOptions,
  mode: AssistantMode,
): Promise<AssistantJobResult> {
  const opts = resolveJobOptions(options);
  const db = opts.db ?? (await getDb());
  const ai = resolveAiClient(opts, db);
  const storage = opts.storage ?? getStorage();
  const profile = await ensureUserProfile(handle.userId, db);
  const locale = payload.locale ?? profile.locale;
  const now = opts.now ?? new Date();
  await requireOwnedProjectRow(db, handle.userId, payload.projectId);
  const [conversation] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, payload.conversationId),
        eq(conversations.userId, handle.userId),
        eq(conversations.projectId, payload.projectId),
      ),
    )
    .limit(1);
  if (!conversation) {
    throw new AppError('not_found', 404);
  }
  const [messageRow] = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.id, payload.messageId),
        eq(messages.conversationId, conversation.id),
        eq(messages.role, 'user'),
      ),
    )
    .limit(1);
  if (!messageRow) {
    throw new AppError('not_found', 404);
  }
  const messageContent = isRecord(messageRow.content) ? messageRow.content : {};
  const userText = typeof messageContent.text === 'string' ? messageContent.text : '';
  const uploadIds = Array.isArray(messageRow.uploadIds)
    ? messageRow.uploadIds.filter(
        (id): id is string => typeof id === 'string',
      )
    : [];

  const emergencyActionKeys = detectEmergencyActions(userText);
  if (emergencyActionKeys.length > 0) {
    const assistantView = await persistEmergencyMessage({
      db,
      conversationId: conversation.id,
      messageRow,
      locale,
      actionKeys: emergencyActionKeys,
      now,
    });
    await handle.setProgress(100, 'done');
    return {
      conversationId: conversation.id,
      messageId: assistantView.id,
      decision:
        assistantView.role === 'assistant' && assistantView.kind === 'answer'
          ? assistantView.answer.decision
          : 'stop',
      checks: { hitCount: 0, rewritten: false, masked: false },
    };
  }

  if (mode === 'check') {
    const uploadsById = await loadUploadsMapForAssistant(
      db,
      handle.userId,
      uploadIds,
    );
    const hasImage = uploadIds.some(
      (id) => uploadsById.get(id)?.kind === 'image',
    );
    if (!hasImage) {
      throw new AppError('bad_request', 400, { detail: 'photo_required' });
    }
  }

  await handle.setProgress(10, 'reading');
  await maybeSummarizeAssistantConversation({
    db,
    ai,
    userId: handle.userId,
    conversationId: conversation.id,
    projectId: payload.projectId,
    locale,
  });

  const context: AssistantContext = await loadAssistantContext(
    handle.userId,
    payload.projectId,
    {
      question: userText,
      stepKey: messageRow.stepKey,
      guideId: payload.guideId ?? null,
      conversationId: conversation.id,
      messageId: messageRow.id,
      newUploadIds: uploadIds,
      locale,
    },
    {
      db,
      ai,
      storage,
      ...(opts.aiStatusOverride
        ? { aiStatusOverride: opts.aiStatusOverride }
        : {}),
      now,
    },
  );
  await handle.setProgress(25, 'reading');
  const evaluation = evaluateRules(userText);
  const rc = buildRuleContext(context, locale, profile.experience, evaluation);
  const imageParts = await loadAssistantImageParts(handle.userId, context, {
    db,
    storage,
  });
  const systemPrompt = buildAssistantSystemPrompt({
    locale,
    experience: profile.experience,
    units: profile.units,
    country: profile.country,
    mode,
    riskLevel: context.riskLevel,
    safetyPrecheck: {
      level: evaluation.level,
      ruleIds: evaluation.matchedRuleIds,
      matchedTitle: rc.topMatch ? localized(rc.topMatch.title, locale) : null,
      why: rc.topMatch ? localized(rc.topMatch.why, locale) : null,
      professional: rc.topMatch
        ? localized(rc.topMatch.professional, locale)
        : null,
    },
    failedAttempts: context.failedAttempts,
    product: context.product,
    stepTitle: context.step?.title ?? null,
  });
  const userParts = buildAssistantUserParts(context, imageParts, mode);
  await handle.setProgress(45, 'thinking');

  const providerCtx = {
    userId: handle.userId,
    purpose:
      mode === 'check' ? ASSISTANT_CHECK_PURPOSE : ASSISTANT_ANSWER_PURPOSE,
    projectId: payload.projectId,
  };

  let storedContent: AssistantStoredContent;
  let decision: AssistantDecision;
  let checksResult: AssistantStoredChecks;

  if (mode === 'answer') {
    const rawAnswer = await ai.generate(providerCtx, {
      schema: assistantAnswerSchema,
      system: systemPrompt,
      parts: userParts,
      tier: 'main',
      maxOutputTokens: 3_000,
    });
    await handle.setProgress(80, 'checking');
    const final = await finalizeAnswer(rawAnswer, rc, ai, handle.userId);
    checksResult = final.checks;
    decision = final.answer.decision;
    const stored: AssistantStoredAnswerContent = {
      kind: 'answer',
      answer: final.answer,
      trust: 'general_ai',
      checks: final.checks,
      inReplyToMessageId: messageRow.id,
      locale,
      emergency: false,
      emergencyActionKeys: [],
      feedback: null,
      feedbackAt: null,
      addedToGuide: false,
      guideId: null,
    };
    storedContent = stored;
  } else {
    const rawCheck = await ai.generate(providerCtx, {
      schema: assistantCheckSchema,
      system: systemPrompt,
      parts: userParts,
      tier: 'main',
      maxOutputTokens: 3_000,
    });
    await handle.setProgress(80, 'checking');
    const normalizedRaw: AssistantCheckResult = {
      ...rawCheck,
      marks: sanitizePhotoMarks(rawCheck.marks) as PhotoMark[],
    };
    const final = await finalizeCheck(normalizedRaw, rc, ai, handle.userId);
    checksResult = final.checks;
    decision = final.check.decision;
    const uploadsById = await loadUploadsMapForAssistant(
      db,
      handle.userId,
      uploadIds,
    );
    const photoUploadId =
      uploadIds.find((id) => uploadsById.get(id)?.kind === 'image') ?? null;
    const stored: AssistantStoredCheckContent = {
      kind: 'check',
      check: final.check,
      trust: 'general_ai',
      checks: final.checks,
      inReplyToMessageId: messageRow.id,
      locale,
      photoUploadId,
      expectedPhotoUploadId: context.photos.expectedPhotoUploadId,
      feedback: null,
      feedbackAt: null,
      addedToGuide: false,
      guideId: null,
      safetyChecks: final.check.safetyChecks ?? [],
    };
    storedContent = stored;
  }

  const assistantNow = new Date(now.getTime() + 1);
  const [assistantRow] = await db
    .insert(messages)
    .values({
      id: crypto.randomUUID(),
      conversationId: conversation.id,
      role: 'assistant',
      content: storedContent as unknown as Record<string, unknown>,
      uploadIds: [],
      stepKey: messageRow.stepKey,
      createdAt: assistantNow,
    })
    .returning();
  if (!assistantRow) {
    throw new AppError('internal', 500);
  }
  await db
    .update(conversations)
    .set({ updatedAt: assistantNow })
    .where(eq(conversations.id, conversation.id));
  await handle.setProgress(100, 'done');
  return {
    conversationId: conversation.id,
    messageId: assistantRow.id,
    decision,
    checks: {
      hitCount: checksResult.hits.length,
      rewritten: checksResult.rewritten,
      masked: checksResult.masked,
    },
  };
}

export async function runAssistantAnswerJob(
  payload: AssistantAnswerJobPayload,
  handle: JobHandle,
  options?: AssistantServiceOptions,
): Promise<AssistantJobResult> {
  const parsed = assistantAnswerJobPayloadSchema.parse(payload);
  return runAssistantJobInternal(parsed, handle, options ?? {}, 'answer');
}

export async function runAssistantCheckJob(
  payload: AssistantCheckJobPayload,
  handle: JobHandle,
  options?: AssistantServiceOptions,
): Promise<AssistantJobResult> {
  const parsed = assistantCheckJobPayloadSchema.parse(payload);
  return runAssistantJobInternal(parsed, handle, options ?? {}, 'check');
}

export const runAssistantJob = runAssistantAnswerJob;

export function registerAssistantJobs(): void {
  registerJob(
    ASSISTANT_ANSWER_JOB_TYPE,
    assistantAnswerJobPayloadSchema,
    (payload, handle) => runAssistantAnswerJob(payload, handle),
  );
  registerJob(
    ASSISTANT_CHECK_JOB_TYPE,
    assistantCheckJobPayloadSchema,
    (payload, handle) => runAssistantCheckJob(payload, handle),
  );
}

export {
  ASSISTANT_CONTEXT_TOKEN_BUDGET,
  ASSISTANT_MAX_PASSAGES,
} from './types';
export {
  buildAssistantContext,
  buildAssistantAllowedNumbers,
} from './context';
export {
  loadAssistantContext,
  loadAssistantImageParts,
  toAssistantMessageView,
};
export {
  ASSISTANT_ANSWER_JOB_TYPE,
  ASSISTANT_CHECK_JOB_TYPE,
  ASSISTANT_ANSWER_PURPOSE,
  ASSISTANT_CHECK_PURPOSE,
  ASSISTANT_REWRITE_PURPOSE,
  ASSISTANT_SUMMARIZE_PURPOSE,
  ASSISTANT_RECENT_MESSAGES,
  ASSISTANT_SUMMARIZE_THRESHOLD,
  ASSISTANT_UNSOLVED_LIMIT,
};

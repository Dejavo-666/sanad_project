import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  conversations,
  farmDesigns,
  jobs,
  messages,
  projects,
  uploads as uploadsTable,
  type LocaleCode,
  type ProjectKind,
} from '@/db/schema';
import { designAllowedNumbers } from '@/modules/farm/design';
import { getAuthSecret } from '@/lib/env';
import { AppError, isAppError } from '@/lib/errors';
import {
  extractAllowedNumbers,
  maskClaims,
  scanClaims,
  type AllowedNumber,
  type ClaimHit,
} from '@/modules/claims/scan';
import {
  addProjectUploads,
  createProject,
  getProject,
} from '@/modules/projects/service';
import {
  evaluateRules,
  maxRiskLevel,
  riskLevelRank,
  type RuleMatch,
  type SafetyRuleEvaluation,
} from '@/modules/safety/service';
import {
  MAX_PROJECT_UPLOADS_PER_REQUEST,
  type ProjectDetailView,
} from '@/modules/projects/types';
import {
  deleteUpload,
  getUpload,
  toAiParts,
  toUploadDto,
} from '@/modules/uploads/service';
import { MAX_AI_PART_FILES, type Upload } from '@/modules/uploads/types';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiPart,
  type AiStatus,
} from '@/server/ai';
import { ensureUserProfile } from '@/server/auth';
import { enqueueJob, type JobHandle } from '@/server/jobs';
import { consume } from '@/modules/plans/service';
import { detectEmergencyActions } from '@/modules/assistant/service';
import { logEvent } from '@/server/log';
import { deleteRateLimitKeys, enforceRateLimit } from '@/server/rate-limit';
import { getStorage, type Storage } from '@/server/storage';
import {
  buildClaimRewriteSystemPrompt,
  buildClaimRewriteUserParts,
  buildExpertSystemPrompt,
  buildExpertUserParts,
  buildSummarizeSystemPrompt,
  buildSummarizeUserParts,
  type ExpertCategoryOption,
} from './prompts';
import {
  CONTEXT_RECENT_FILE_USER_MESSAGES,
  CONTEXT_RECENT_MESSAGES,
  CONTEXT_SUMMARIZE_THRESHOLD,
  conversationSummarySchema,
  EXPERT_ANSWER_JOB_TYPE,
  EXPERT_MESSAGE_RATE_LIMIT,
  EXPERT_MESSAGE_RATE_WINDOW_SECONDS,
  expertAnswerSchema,
  MAX_EXPERT_MESSAGE_CHARS,
  MAX_EXPERT_MESSAGE_FILES,
  MAX_SPEAK_TEXT_CHARS,
  VOICE_RATE_LIMIT,
  VOICE_RATE_WINDOW_SECONDS,
  type AssistantConversationMessageView,
  type ConversationContext,
  type ConversationDetailView,
  type ConversationJobView,
  type ConversationListItemView,
  type ConversationMessageView,
  type ConversationProjectSummary,
  type ExpertAnswer,
  type ExpertAnswerJobPayload,
  type ExpertAnswerJobResult,
  type StoredAssistantMessageContent,
  type StoredClaimCheck,
  type StoredSummaryMessageContent,
  type StoredUserMessageContent,
  type UserConversationMessageView,
} from './types';

export type ExpertServiceOptions = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  now?: Date;
};

// One unfinished answer per conversation. The check for an active answer and
// the insert of the new job must not interleave between two requests sent at
// the same moment, so they run one after another per conversation. The map
// lives on globalThis so every route bundle of this server process shares it.
const GLOBAL_CONVERSATION_LOCKS_KEY = '__sanadExpertConversationLocks__' as const;

type GlobalWithConversationLocks = typeof globalThis & {
  [GLOBAL_CONVERSATION_LOCKS_KEY]?: Map<string, Promise<void>>;
};

function getConversationLocks(): Map<string, Promise<void>> {
  const store = globalThis as GlobalWithConversationLocks;
  let locks = store[GLOBAL_CONVERSATION_LOCKS_KEY];
  if (!locks) {
    locks = new Map<string, Promise<void>>();
    store[GLOBAL_CONVERSATION_LOCKS_KEY] = locks;
  }
  return locks;
}

async function withConversationLock<T>(
  conversationId: string,
  fn: () => Promise<T>,
): Promise<T> {
  const locks = getConversationLocks();
  const previous = locks.get(conversationId) ?? Promise.resolve();
  let release: () => void = () => {};
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => current);
  locks.set(conversationId, tail);
  await previous;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(conversationId) === tail) {
      locks.delete(conversationId);
    }
  }
}

const CHECK_MANUAL_SPOKEN: Record<LocaleCode, string> = {
  en: 'check the manual',
  ar: 'راجع الدليل',
};

function hashSubject(namespace: string, userId: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(`${namespace}:${userId}`, 'utf8')
    .digest('hex');
}

export function getExpertMessageRateLimitKey(userId: string): string {
  return `expert:messages:${hashSubject('expert:messages', userId)}`;
}

export function getVoiceTranscribeRateLimitKey(userId: string): string {
  return `voice:transcribe:${hashSubject('voice:transcribe', userId)}`;
}

export function getVoiceSpeakRateLimitKey(userId: string): string {
  return `voice:speak:${hashSubject('voice:speak', userId)}`;
}

function sanitizeStorageUserId(userId: string): string {
  const cleaned = userId
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 120);
  return cleaned.length > 0 ? cleaned : 'user';
}

export function buildSpeechManifestKey(userId: string): string {
  return `tts/${sanitizeStorageUserId(userId)}/manifest.json`;
}

export function buildSpeechCacheKey(
  userId: string,
  locale: LocaleCode,
  textHash: string,
): string {
  return `tts/${sanitizeStorageUserId(userId)}/${locale}-${textHash}.audio`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseSummaryContent(
  content: Record<string, unknown>,
): StoredSummaryMessageContent | null {
  if (
    content.kind === 'summary' &&
    typeof content.summary === 'string' &&
    typeof content.summarizedUpToMessageId === 'string'
  ) {
    return {
      kind: 'summary',
      summary: content.summary,
      summarizedUpToMessageId: content.summarizedUpToMessageId,
      summarizedCount:
        typeof content.summarizedCount === 'number'
          ? content.summarizedCount
          : 0,
    };
  }
  return null;
}

function parseUserMessageContent(
  content: Record<string, unknown>,
): StoredUserMessageContent {
  return {
    text: typeof content.text === 'string' ? content.text : '',
  };
}

function parseAssistantMessageContent(
  content: Record<string, unknown>,
): StoredAssistantMessageContent | null {
  const parsedAnswer = expertAnswerSchema.safeParse(content.answer);
  if (!parsedAnswer.success) {
    return null;
  }

  const rawChecks = isRecord(content.checks) ? content.checks : {};
  const checks: StoredClaimCheck = {
    hits: Array.isArray(rawChecks.hits) ? (rawChecks.hits as ClaimHit[]) : [],
    rewritten: Boolean(rawChecks.rewritten),
    masked: Boolean(rawChecks.masked),
  };

  return {
    answer: parsedAnswer.data,
    trust: 'general_ai',
    checks,
    inReplyToMessageId:
      typeof content.inReplyToMessageId === 'string'
        ? content.inReplyToMessageId
        : null,
  };
}

function deriveConversationTitle(
  text: string,
  uploads: readonly Upload[],
): string | null {
  const trimmed = text.replace(/\s+/g, ' ').trim();
  if (trimmed.length > 0) {
    return trimmed.slice(0, 60);
  }
  const firstFile = uploads[0];
  if (firstFile) {
    return firstFile.originalName.slice(0, 60);
  }
  return null;
}

async function requireOwnedConversation(
  db: Db,
  userId: string,
  conversationId: string,
): Promise<typeof conversations.$inferSelect> {
  const [row] = await db
    .select()
    .from(conversations)
    .where(
      and(eq(conversations.id, conversationId), eq(conversations.userId, userId)),
    )
    .limit(1);

  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row;
}

async function loadUploadsMap(
  db: Db,
  userId: string,
  uploadIds: readonly string[],
): Promise<Map<string, Upload>> {
  const uniqueIds = Array.from(new Set(uploadIds));
  if (uniqueIds.length === 0) {
    return new Map();
  }

  const rows = await db
    .select()
    .from(uploadsTable)
    .where(
      and(
        eq(uploadsTable.userId, userId),
        inArray(uploadsTable.id, uniqueIds),
      ),
    );

  return new Map(rows.map((row) => [row.id, toUploadDto(row)]));
}

function toConversationMessageView(
  row: typeof messages.$inferSelect,
  uploadsById: Map<string, Upload>,
): ConversationMessageView | null {
  if (row.role === 'system') {
    return null;
  }

  if (row.role === 'user') {
    const parsed = parseUserMessageContent(row.content);
    const ids = Array.isArray(row.uploadIds) ? row.uploadIds : [];
    const attached = ids
      .map((id) => uploadsById.get(id))
      .filter((u): u is Upload => Boolean(u));

    const view: UserConversationMessageView = {
      id: row.id,
      conversationId: row.conversationId,
      role: 'user',
      text: parsed.text,
      uploads: attached,
      stepKey: row.stepKey,
      createdAt: row.createdAt.toISOString(),
    };
    return view;
  }

  const parsed = parseAssistantMessageContent(row.content);
  if (!parsed) {
    return null;
  }

  const view: AssistantConversationMessageView = {
    id: row.id,
    conversationId: row.conversationId,
    role: 'assistant',
    answer: parsed.answer,
    trust: parsed.trust,
    checks: parsed.checks,
    inReplyToMessageId: parsed.inReplyToMessageId ?? null,
    stepKey: row.stepKey,
    createdAt: row.createdAt.toISOString(),
  };
  return view;
}

function toJobView(row: typeof jobs.$inferSelect): ConversationJobView {
  const payload = isRecord(row.payload) ? row.payload : {};
  const messageId =
    typeof payload.messageId === 'string' ? payload.messageId : null;
  return {
    id: row.id,
    status: row.status,
    progress: row.progress,
    stageKey: row.stageKey,
    errorCode: row.errorCode,
    messageId,
  };
}

async function findActiveAnswerJob(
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
        eq(jobs.type, EXPERT_ANSWER_JOB_TYPE),
        inArray(jobs.status, ['queued', 'running']),
        sql`${jobs.payload}->>'conversationId' = ${conversationId}`,
      ),
    )
    .orderBy(desc(jobs.createdAt))
    .limit(1);

  return row ?? null;
}

async function findFailedAnswerJobForMessage(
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
        eq(jobs.type, EXPERT_ANSWER_JOB_TYPE),
        eq(jobs.status, 'failed'),
        sql`${jobs.payload}->>'conversationId' = ${conversationId}`,
        sql`${jobs.payload}->>'messageId' = ${messageId}`,
      ),
    )
    .orderBy(desc(jobs.createdAt))
    .limit(1);

  return row ?? null;
}

async function listActiveTopCategories(
  db: Db,
): Promise<ExpertCategoryOption[]> {
  return db
    .select({
      slug: categories.slug,
      name: categories.name,
    })
    .from(categories)
    .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
    .orderBy(asc(categories.sort), asc(categories.slug));
}

function resolveAiClient(opts: ExpertServiceOptions, db: Db): Ai {
  if (opts.ai) {
    return opts.ai;
  }
  if (opts.db) {
    return createAi({ db });
  }
  return getAi();
}

function assertAiAvailable(opts: ExpertServiceOptions): void {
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

export async function createConversation(
  userId: string,
  input: { title?: string | null; projectId?: string | null } = {},
  opts: ExpertServiceOptions = {},
): Promise<ConversationDetailView> {
  const db = opts.db ?? (await getDb());

  let projectId: string | null = null;
  if (input.projectId && input.projectId.trim().length > 0) {
    await getProject(userId, input.projectId.trim(), { db });
    projectId = input.projectId.trim();
  }

  const title =
    typeof input.title === 'string' && input.title.trim().length > 0
      ? input.title.trim().slice(0, 200)
      : null;

  const id = crypto.randomUUID();
  const now = new Date();

  await db.insert(conversations).values({
    id,
    userId,
    projectId,
    title,
    createdAt: now,
    updatedAt: now,
  });

  return getConversation(userId, id, { db });
}

export async function listConversations(
  userId: string,
  opts: ExpertServiceOptions = {},
): Promise<ConversationListItemView[]> {
  const db = opts.db ?? (await getDb());

  const convRows = await db
    .select({
      id: conversations.id,
      title: conversations.title,
      projectId: conversations.projectId,
      createdAt: conversations.createdAt,
      updatedAt: conversations.updatedAt,
      projectTitle: projects.title,
    })
    .from(conversations)
    .leftJoin(projects, eq(conversations.projectId, projects.id))
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt), desc(conversations.id))
    .limit(50);

  if (convRows.length === 0) {
    return [];
  }

  const convIds = convRows.map((row) => row.id);
  const msgRows = await db
    .select({
      conversationId: messages.conversationId,
      role: messages.role,
      content: messages.content,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(inArray(messages.conversationId, convIds))
    .orderBy(asc(messages.createdAt), asc(messages.id));

  const countByConv = new Map<string, number>();
  const previewByConv = new Map<string, string>();

  for (const msg of msgRows) {
    if (msg.role === 'system') {
      continue;
    }
    countByConv.set(
      msg.conversationId,
      (countByConv.get(msg.conversationId) ?? 0) + 1,
    );
    if (msg.role === 'user') {
      const text = parseUserMessageContent(msg.content).text.trim();
      if (text.length > 0) {
        previewByConv.set(msg.conversationId, text.slice(0, 140));
      }
    } else if (msg.role === 'assistant') {
      const parsed = parseAssistantMessageContent(msg.content);
      if (parsed) {
        const snippet = parsed.answer.nextStep || parsed.answer.answer;
        previewByConv.set(msg.conversationId, snippet.slice(0, 140));
      }
    }
  }

  return convRows.map((row) => ({
    id: row.id,
    title: row.title,
    projectId: row.projectId,
    projectTitle: row.projectTitle ?? null,
    messageCount: countByConv.get(row.id) ?? 0,
    lastMessagePreview: previewByConv.get(row.id) ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getConversation(
  userId: string,
  conversationId: string,
  opts: ExpertServiceOptions = {},
): Promise<ConversationDetailView> {
  const db = opts.db ?? (await getDb());
  const conv = await requireOwnedConversation(db, userId, conversationId);

  let project: ConversationProjectSummary | null = null;
  if (conv.projectId) {
    const [projRow] = await db
      .select({
        id: projects.id,
        title: projects.title,
        goal: projects.goal,
        status: projects.status,
      })
      .from(projects)
      .where(and(eq(projects.id, conv.projectId), eq(projects.userId, userId)))
      .limit(1);
    if (projRow) {
      project = projRow;
    }
  }

  const msgRows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt), asc(messages.id));

  const allUploadIds: string[] = [];
  for (const row of msgRows) {
    if (row.role === 'user' && Array.isArray(row.uploadIds)) {
      allUploadIds.push(...row.uploadIds);
    }
  }
  const uploadsById = await loadUploadsMap(db, userId, allUploadIds);

  const visibleMessages: ConversationMessageView[] = [];
  for (const row of msgRows) {
    const view = toConversationMessageView(row, uploadsById);
    if (view) {
      visibleMessages.push(view);
    }
  }

  const activeRow = await findActiveAnswerJob(db, userId, conversationId);
  let failedRow: typeof jobs.$inferSelect | null = null;

  if (!activeRow) {
    const lastVisible = visibleMessages.at(-1);
    if (lastVisible && lastVisible.role === 'user') {
      failedRow = await findFailedAnswerJobForMessage(
        db,
        userId,
        conversationId,
        lastVisible.id,
      );
    }
  }

  return {
    id: conv.id,
    title: conv.title,
    projectId: conv.projectId,
    project,
    messages: visibleMessages,
    activeJob: activeRow ? toJobView(activeRow) : null,
    failedJob: failedRow ? toJobView(failedRow) : null,
    createdAt: conv.createdAt.toISOString(),
    updatedAt: conv.updatedAt.toISOString(),
  };
}

export async function updateConversation(
  userId: string,
  conversationId: string,
  input: { title?: string | null; projectId?: string | null },
  opts: ExpertServiceOptions = {},
): Promise<ConversationDetailView> {
  const db = opts.db ?? (await getDb());
  await requireOwnedConversation(db, userId, conversationId);

  const updates: Partial<typeof conversations.$inferInsert> = {};

  if (input.title !== undefined) {
    updates.title =
      input.title && input.title.trim().length > 0
        ? input.title.trim().slice(0, 200)
        : null;
  }

  if (input.projectId !== undefined) {
    if (input.projectId && input.projectId.trim().length > 0) {
      await getProject(userId, input.projectId.trim(), { db });
      updates.projectId = input.projectId.trim();
    } else {
      updates.projectId = null;
    }
  }

  if (Object.keys(updates).length > 0) {
    await db
      .update(conversations)
      .set({ ...updates, updatedAt: new Date() })
      .where(
        and(eq(conversations.id, conversationId), eq(conversations.userId, userId)),
      );
  }

  return getConversation(userId, conversationId, { db });
}

export async function deleteConversation(
  userId: string,
  conversationId: string,
  opts: ExpertServiceOptions = {},
): Promise<{ deleted: true; id: string }> {
  const db = opts.db ?? (await getDb());
  await requireOwnedConversation(db, userId, conversationId);

  const msgRows = await db
    .select({ uploadIds: messages.uploadIds })
    .from(messages)
    .where(eq(messages.conversationId, conversationId));

  const uploadIds = Array.from(
    new Set(
      msgRows.flatMap((row) =>
        Array.isArray(row.uploadIds) ? row.uploadIds : [],
      ),
    ),
  );

  await db
    .delete(conversations)
    .where(
      and(eq(conversations.id, conversationId), eq(conversations.userId, userId)),
    );

  // Clean up files that were only used in this conversation.
  for (const uploadId of uploadIds) {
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

  return { deleted: true, id: conversationId };
}

type SendMessageInput = {
  text: string;
  uploadIds?: readonly string[];
  stepKey?: string | null;
  locale: LocaleCode;
};

export async function sendMessage(
  userId: string,
  conversationId: string,
  input: SendMessageInput,
  opts: ExpertServiceOptions = {},
): Promise<{ message: UserConversationMessageView; jobId: string }> {
  return withConversationLock(conversationId, () =>
    sendMessageLocked(userId, conversationId, input, opts),
  );
}

async function sendMessageLocked(
  userId: string,
  conversationId: string,
  input: SendMessageInput,
  opts: ExpertServiceOptions,
): Promise<{ message: UserConversationMessageView; jobId: string }> {
  const db = opts.db ?? (await getDb());
  const conv = await requireOwnedConversation(db, userId, conversationId);

  assertAiAvailable(opts);

  const activeJob = await findActiveAnswerJob(db, userId, conversationId);
  if (activeJob) {
    throw new AppError('conflict', 409, { detail: 'answer_in_progress' });
  }

  const text = input.text.trim();
  const uploadIds = Array.from(new Set(input.uploadIds ?? []));

  if (text.length > MAX_EXPERT_MESSAGE_CHARS) {
    throw new AppError('bad_request', 400, { detail: 'message_too_long' });
  }
  if (uploadIds.length > MAX_EXPERT_MESSAGE_FILES) {
    throw new AppError('bad_request', 400, { detail: 'too_many_files' });
  }
  if (text.length === 0 && uploadIds.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'empty_message' });
  }

  await enforceRateLimit(
    getExpertMessageRateLimitKey(userId),
    EXPERT_MESSAGE_RATE_LIMIT,
    EXPERT_MESSAGE_RATE_WINDOW_SECONDS,
    { db },
  );

  // Verify every attached upload belongs to the signed-in user.
  const uploadsById = await loadUploadsMap(db, userId, uploadIds);
  const attachedUploads: Upload[] = [];
  for (const uploadId of uploadIds) {
    const found = uploadsById.get(uploadId);
    if (!found) {
      throw new AppError('not_found', 404, { detail: 'upload_not_found' });
    }
    attachedUploads.push(found);
  }

  const messageId = crypto.randomUUID();
  const now = opts.now ?? new Date();
  const content: StoredUserMessageContent = { text };
  const isEmergency = detectEmergencyActions(text).length > 0;

  const payload: ExpertAnswerJobPayload = {
    conversationId,
    messageId,
    locale: input.locale,
  };

  const jobId = await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb.insert(messages).values({
      id: messageId,
      conversationId,
      role: 'user',
      content,
      uploadIds,
      stepKey: input.stepKey ?? null,
      createdAt: now,
    });

    const nextTitle =
      conv.title && conv.title.trim().length > 0
        ? conv.title
        : deriveConversationTitle(text, attachedUploads);

    await txDb
      .update(conversations)
      .set({
        title: nextTitle,
        updatedAt: now,
      })
      .where(
        and(eq(conversations.id, conversationId), eq(conversations.userId, userId)),
      );

    const id = await enqueueJob(EXPERT_ANSWER_JOB_TYPE, userId, payload, {
      dedupeKey: messageId,
      projectId: conv.projectId ?? undefined,
      db: txDb,
    });
    if (!isEmergency) {
      await consume(userId, 'expert_messages', 1, { db: txDb, jobId: id, now });
    }
    return id;
  });

  return {
    message: {
      id: messageId,
      conversationId,
      role: 'user',
      text,
      uploads: attachedUploads,
      stepKey: input.stepKey ?? null,
      createdAt: now.toISOString(),
    },
    jobId,
  };
}

export async function retryMessage(
  userId: string,
  conversationId: string,
  messageId: string,
  locale: LocaleCode,
  opts: ExpertServiceOptions = {},
): Promise<{ jobId: string }> {
  return withConversationLock(conversationId, () =>
    retryMessageLocked(userId, conversationId, messageId, locale, opts),
  );
}

async function retryMessageLocked(
  userId: string,
  conversationId: string,
  messageId: string,
  locale: LocaleCode,
  opts: ExpertServiceOptions,
): Promise<{ jobId: string }> {
  const db = opts.db ?? (await getDb());
  const conv = await requireOwnedConversation(db, userId, conversationId);

  assertAiAvailable(opts);

  const activeJob = await findActiveAnswerJob(db, userId, conversationId);
  if (activeJob) {
    throw new AppError('conflict', 409, { detail: 'answer_in_progress' });
  }

  const [msgRow] = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.id, messageId),
        eq(messages.conversationId, conversationId),
        eq(messages.role, 'user'),
      ),
    )
    .limit(1);

  if (!msgRow) {
    throw new AppError('not_found', 404);
  }

  const [existingReply] = await db
    .select({ id: messages.id })
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversationId),
        eq(messages.role, 'assistant'),
        sql`${messages.content}->>'inReplyToMessageId' = ${messageId}`,
      ),
    )
    .limit(1);

  if (existingReply) {
    throw new AppError('conflict', 409, { detail: 'already_answered' });
  }

  const [latestJobForMsg] = await db
    .select({ status: jobs.status })
    .from(jobs)
    .where(
      and(
        eq(jobs.userId, userId),
        eq(jobs.type, EXPERT_ANSWER_JOB_TYPE),
        sql`${jobs.payload}->>'conversationId' = ${conversationId}`,
        sql`${jobs.payload}->>'messageId' = ${messageId}`,
      ),
    )
    .orderBy(desc(jobs.createdAt), desc(jobs.updatedAt))
    .limit(1);

  if (!latestJobForMsg || latestJobForMsg.status !== 'failed') {
    throw new AppError('conflict', 409, { detail: 'message_not_failed' });
  }

  await enforceRateLimit(
    getExpertMessageRateLimitKey(userId),
    EXPERT_MESSAGE_RATE_LIMIT,
    EXPERT_MESSAGE_RATE_WINDOW_SECONDS,
    { db },
  );

  const payload: ExpertAnswerJobPayload = {
    conversationId,
    messageId,
    locale,
  };

  const textContent =
    typeof msgRow.content === 'object' &&
    msgRow.content !== null &&
    'text' in msgRow.content &&
    typeof (msgRow.content as { text?: unknown }).text === 'string'
      ? (msgRow.content as { text: string }).text
      : '';
  const isEmergency = detectEmergencyActions(textContent).length > 0;
  const jobId = await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const id = await enqueueJob(EXPERT_ANSWER_JOB_TYPE, userId, payload, {
      dedupeKey: messageId,
      projectId: conv.projectId ?? undefined,
      db: txDb,
    });
    if (!isEmergency) {
      await consume(userId, 'expert_messages', 1, {
        db: txDb,
        jobId: id,
        now: opts.now,
      });
    }
    return id;
  });

  return { jobId };
}

export async function getConversationContext(
  userId: string,
  conversationId: string,
  opts: ExpertServiceOptions = {},
): Promise<ConversationContext> {
  const db = opts.db ?? (await getDb());
  const conv = await requireOwnedConversation(db, userId, conversationId);

  let projectSummary: ConversationProjectSummary | null = null;
  if (conv.projectId) {
    const [projRow] = await db
      .select({
        id: projects.id,
        title: projects.title,
        goal: projects.goal,
        status: projects.status,
      })
      .from(projects)
      .where(and(eq(projects.id, conv.projectId), eq(projects.userId, userId)))
      .limit(1);
    if (projRow) {
      projectSummary = projRow;
    }
  }

  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt), asc(messages.id));

  let earlierSummary: string | null = null;
  const allUploadIds: string[] = [];

  for (const row of rows) {
    if (row.role === 'system') {
      const parsed = parseSummaryContent(row.content);
      if (parsed) {
        earlierSummary = parsed.summary;
      }
    } else if (row.role === 'user' && Array.isArray(row.uploadIds)) {
      allUploadIds.push(...row.uploadIds);
    }
  }

  const uploadsById = await loadUploadsMap(db, userId, allUploadIds);

  const allVisible: ConversationMessageView[] = [];
  for (const row of rows) {
    const view = toConversationMessageView(row, uploadsById);
    if (view) {
      allVisible.push(view);
    }
  }

  const recentMessages = allVisible.slice(-CONTEXT_RECENT_MESSAGES);

  // Files of the last 3 user messages are attached; earlier files are only named.
  const userMessages = allVisible.filter(
    (msg): msg is UserConversationMessageView => msg.role === 'user',
  );
  const recentUserMessages = userMessages.slice(-CONTEXT_RECENT_FILE_USER_MESSAGES);
  const olderUserMessages = userMessages.slice(
    0,
    Math.max(0, userMessages.length - CONTEXT_RECENT_FILE_USER_MESSAGES),
  );

  // Collect up to MAX_AI_PART_FILES from the last 3 user messages (preferring the newest).
  const candidateRecentUploads: Upload[] = [];
  for (const msg of recentUserMessages) {
    for (const upload of msg.uploads) {
      candidateRecentUploads.push(upload);
    }
  }

  const overflowCount = Math.max(
    0,
    candidateRecentUploads.length - MAX_AI_PART_FILES,
  );
  const overflowUploads = candidateRecentUploads.slice(0, overflowCount);
  const selectedRecentUploads = candidateRecentUploads.slice(overflowCount);

  const recentFileUploadIds = selectedRecentUploads.map((u) => u.id);
  const earlierFileNames: string[] = [];
  for (const msg of olderUserMessages) {
    for (const upload of msg.uploads) {
      earlierFileNames.push(upload.originalName);
    }
  }
  for (const upload of overflowUploads) {
    earlierFileNames.push(upload.originalName);
  }

  // Allowed numbers = every critical number / measurement the user typed in this conversation.
  const allowedNumbers: AllowedNumber[] = [];
  const seenAllowed = new Set<string>();
  for (const msg of userMessages) {
    const extracted = extractAllowedNumbers(msg.text, 'user');
    for (const item of extracted) {
      const key = `${item.unit}:${item.value}`;
      if (!seenAllowed.has(key)) {
        seenAllowed.add(key);
        allowedNumbers.push(item);
      }
    }
  }

  // A linked farm design contributes its calculated values (source 'calculated')
  // to the answer claim check, so the assistant can quote them without masking.
  if (conv.projectId) {
    try {
      const [farmRow] = await db
        .select({ result: farmDesigns.result })
        .from(farmDesigns)
        .where(eq(farmDesigns.projectId, conv.projectId))
        .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
        .limit(1);
      if (farmRow) {
        for (const item of designAllowedNumbers(farmRow.result)) {
          const key = `${item.unit}:${item.value}`;
          if (!seenAllowed.has(key)) {
            seenAllowed.add(key);
            allowedNumbers.push(item);
          }
        }
      }
    } catch {
      // Missing or unreadable farm design never blocks the assistant.
    }
  }

  return {
    conversationId: conv.id,
    title: conv.title,
    projectSummary,
    earlierSummary,
    recentMessages,
    recentFileUploadIds,
    earlierFileNames,
    allowedNumbers,
  };
}

async function maybeSummarizeOlderMessages(
  userId: string,
  conversationId: string,
  projectId: string | null,
  locale: LocaleCode,
  db: Db,
  ai: Ai,
): Promise<void> {
  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt), asc(messages.id));

  let existingSummary: StoredSummaryMessageContent | null = null;
  const existingSummaryRowIds: string[] = [];
  const nonSystemRows: (typeof messages.$inferSelect)[] = [];

  for (const row of rows) {
    if (row.role === 'system') {
      const parsed = parseSummaryContent(row.content);
      if (parsed) {
        existingSummary = parsed;
        existingSummaryRowIds.push(row.id);
      }
    } else {
      nonSystemRows.push(row);
    }
  }

  if (nonSystemRows.length <= CONTEXT_SUMMARIZE_THRESHOLD) {
    return;
  }

  const olderRows = nonSystemRows.slice(
    0,
    nonSystemRows.length - CONTEXT_RECENT_MESSAGES,
  );
  const lastOlderRow = olderRows.at(-1);
  if (!lastOlderRow) {
    return;
  }

  if (existingSummary?.summarizedUpToMessageId === lastOlderRow.id) {
    return;
  }

  let deltaRows = olderRows;
  if (existingSummary) {
    const lastIdx = olderRows.findIndex(
      (r) => r.id === existingSummary?.summarizedUpToMessageId,
    );
    if (lastIdx >= 0 && lastIdx < olderRows.length - 1) {
      deltaRows = olderRows.slice(lastIdx + 1);
    }
  }

  const deltaUploadIds = deltaRows.flatMap((row) =>
    row.role === 'user' && Array.isArray(row.uploadIds) ? row.uploadIds : [],
  );
  const uploadsById = await loadUploadsMap(db, userId, deltaUploadIds);
  const deltaViews = deltaRows
    .map((row) => toConversationMessageView(row, uploadsById))
    .filter((v): v is ConversationMessageView => v !== null);

  if (deltaViews.length === 0) {
    return;
  }

  try {
    const result = await ai.generate(
      {
        userId,
        purpose: 'expert.summarize',
        projectId: projectId ?? undefined,
      },
      {
        schema: conversationSummarySchema,
        system: buildSummarizeSystemPrompt(locale),
        parts: buildSummarizeUserParts(
          existingSummary?.summary ?? null,
          deltaViews,
        ),
        tier: 'lite',
        maxOutputTokens: 600,
      },
    );

    const summaryContent: StoredSummaryMessageContent = {
      kind: 'summary',
      summary: result.summary.trim(),
      summarizedUpToMessageId: lastOlderRow.id,
      summarizedCount: olderRows.length,
    };

    if (existingSummaryRowIds.length > 0) {
      await db
        .delete(messages)
        .where(inArray(messages.id, existingSummaryRowIds));
    }

    await db.insert(messages).values({
      id: crypto.randomUUID(),
      conversationId,
      role: 'system',
      content: summaryContent,
      uploadIds: [],
      stepKey: null,
      createdAt: new Date(),
    });
  } catch (error) {
    logEvent('warn', 'expert.summarize_failed', {
      conversationId,
      reason: isAppError(error) ? error.code : 'unknown',
    });
  }
}

type AnswerScanResult = {
  answerHits: ClaimHit[];
  nextStepHits: ClaimHit[];
  followUpHits: ClaimHit[][];
  allHits: ClaimHit[];
};

function pickHighestRuleMatch(
  evaluation: SafetyRuleEvaluation,
): RuleMatch | null {
  let best: RuleMatch | null = null;
  for (const match of evaluation.matches) {
    if (!best || riskLevelRank(match.level) > riskLevelRank(best.level)) {
      best = match;
    }
  }
  return best;
}

function applySafetyFloor(
  answer: ExpertAnswer,
  evaluation: SafetyRuleEvaluation,
  locale: LocaleCode,
): ExpertAnswer {
  const precheckLevel = evaluation.level;
  const mergedLevel = maxRiskLevel(precheckLevel, answer.safety.level);
  const forceStop = precheckLevel === 'professional_only';
  let message = answer.safety.message;
  if (forceStop && message.trim().length === 0) {
    const top = pickHighestRuleMatch(evaluation);
    if (top) {
      if (locale === 'ar') {
        const why = top.why.ar || top.why.en;
        const professional = top.professional.ar || top.professional.en;
        const sentence = professional
          ? ` لا تقم بذلك بنفسك. اتصل بـ ${professional}.`
          : ' لا تقم بذلك بنفسك؛ استعن بمختص مؤهل.';
        message = `${why}${sentence}`.slice(0, 600);
      } else {
        const why = top.why.en || top.why.ar;
        const professional = top.professional.en || top.professional.ar;
        const sentence = professional
          ? ` Do not do this yourself. Call ${professional}.`
          : ' Do not do this yourself; ask a qualified professional.';
        message = `${why}${sentence}`.slice(0, 600);
      }
    }
  }
  return {
    ...answer,
    safety: {
      ...answer.safety,
      level: mergedLevel,
      stopNow: forceStop ? true : answer.safety.stopNow,
      message,
    },
  };
}

function scanExpertAnswer(
  answer: ExpertAnswer,
  allowed: AllowedNumber[],
): AnswerScanResult {
  const answerHits = scanClaims(answer.answer, allowed);
  const nextStepHits = scanClaims(answer.nextStep, allowed);
  const followUpHits = answer.followUps.map((item) => scanClaims(item, allowed));
  const allHits = [...answerHits, ...nextStepHits, ...followUpHits.flat()];
  return { answerHits, nextStepHits, followUpHits, allHits };
}

function maskExpertAnswer(
  answer: ExpertAnswer,
  scan: AnswerScanResult,
): ExpertAnswer {
  return {
    ...answer,
    answer: maskClaims(answer.answer, scan.answerHits),
    nextStep: maskClaims(answer.nextStep, scan.nextStepHits),
    followUps: answer.followUps.map((item, idx) =>
      maskClaims(item, scan.followUpHits[idx] ?? []),
    ),
  };
}

export async function runExpertAnswerJob(
  payload: ExpertAnswerJobPayload,
  handle: JobHandle,
  opts: ExpertServiceOptions = {},
): Promise<ExpertAnswerJobResult> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();
  const ai = resolveAiClient(opts, db);

  const conv = await requireOwnedConversation(
    db,
    handle.userId,
    payload.conversationId,
  );
  const profile = await ensureUserProfile(handle.userId, db);
  const topCategories = await listActiveTopCategories(db);

  // Step 1: Summarize older messages if needed, then gather context and files.
  await maybeSummarizeOlderMessages(
    handle.userId,
    conv.id,
    conv.projectId,
    payload.locale,
    db,
    ai,
  );

  const context = await getConversationContext(handle.userId, conv.id, { db });

  await handle.setProgress(
    15,
    context.recentFileUploadIds.length > 0 ? 'lookingAtFiles' : 'readingHistory',
  );

  let recentFileParts: AiPart[] = [];
  if (context.recentFileUploadIds.length > 0) {
    try {
      recentFileParts = await toAiParts(
        handle.userId,
        context.recentFileUploadIds,
        { db, storage },
      );
    } catch (error) {
      if (isAppError(error) && error.code === 'too_large') {
        // Fall back to only the latest user message's files if combined size exceeds 80 MB.
        const latestUser = [...context.recentMessages]
          .reverse()
          .find((m): m is UserConversationMessageView => m.role === 'user');
        if (latestUser && latestUser.uploads.length > 0) {
          recentFileParts = await toAiParts(
            handle.userId,
            latestUser.uploads.map((u) => u.id),
            { db, storage },
          );
        }
      } else {
        throw error;
      }
    }
  }

  // Step 2: Generate structured answer with the main model.
  await handle.setProgress(45, 'thinking');

  const [targetMessageRow] = await db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.id, payload.messageId),
        eq(messages.conversationId, conv.id),
      ),
    )
    .limit(1);
  const targetMessageText =
    targetMessageRow?.role === 'user'
      ? parseUserMessageContent(targetMessageRow.content).text
      : '';
  const fallbackUserText =
    [...context.recentMessages]
      .reverse()
      .find((message): message is UserConversationMessageView => message.role === 'user')
      ?.text ?? '';
  const safetyText = targetMessageText.trim() || fallbackUserText;
  const safetyEvaluation = evaluateRules(safetyText);
  const topSafetyMatch = pickHighestRuleMatch(safetyEvaluation);

  const systemPrompt = buildExpertSystemPrompt({
    locale: payload.locale,
    experience: profile.experience,
    units: profile.units,
    country: profile.country,
    city: profile.city,
    categories: topCategories,
    hasLinkedProject: conv.projectId !== null,
    safetyPrecheck: {
      level: safetyEvaluation.level,
      ruleIds: safetyEvaluation.matchedRuleIds,
      matchedTitle: topSafetyMatch?.title.en ?? null,
      why: topSafetyMatch?.why.en ?? null,
      professional: topSafetyMatch?.professional.en ?? null,
    },
  });

  const userParts = buildExpertUserParts(context, recentFileParts);

  let initialAnswer = await ai.generate(
    {
      userId: handle.userId,
      purpose: 'expert.answer',
      projectId: conv.projectId ?? undefined,
    },
    {
      schema: expertAnswerSchema,
      system: systemPrompt,
      parts: userParts,
      tier: 'main',
      maxOutputTokens: 2048,
    },
  );
  initialAnswer = applySafetyFloor(initialAnswer, safetyEvaluation, payload.locale);

  // Step 3: Check for unverified specifications; rewrite once if found, then mask remaining hits.
  await handle.setProgress(80, 'checkingAnswer');

  const initialScan = scanExpertAnswer(initialAnswer, context.allowedNumbers);
  let finalAnswer: ExpertAnswer = initialAnswer;
  let rewritten = false;
  let masked = false;

  if (initialScan.allHits.length > 0) {
    try {
      const rewrittenCandidate = await ai.generate(
        {
          userId: handle.userId,
          purpose: 'expert.rewrite',
          projectId: conv.projectId ?? undefined,
        },
        {
          schema: expertAnswerSchema,
          system: buildClaimRewriteSystemPrompt({
            locale: payload.locale,
            experience: profile.experience,
          }),
          parts: buildClaimRewriteUserParts(
            initialAnswer,
            initialScan.allHits,
            context.allowedNumbers,
          ),
          tier: 'main',
          maxOutputTokens: 2048,
        },
      );

      rewritten = true;
      finalAnswer = applySafetyFloor(rewrittenCandidate, safetyEvaluation, payload.locale);

      const afterScan = scanExpertAnswer(finalAnswer, context.allowedNumbers);
      if (afterScan.allHits.length > 0) {
        finalAnswer = maskExpertAnswer(finalAnswer, afterScan);
        masked = true;
      }
    } catch (error) {
      logEvent('warn', 'expert.claim_rewrite_failed', {
        conversationId: conv.id,
        reason: isAppError(error) ? error.code : 'unknown',
      });
      finalAnswer = maskExpertAnswer(finalAnswer, initialScan);
      masked = true;
    }
  }

  // Validate suggested project category against active top categories.
  const validSlugs = new Set(topCategories.map((c) => c.slug));
  if (
    conv.projectId !== null ||
    (finalAnswer.suggestProject !== null &&
      !validSlugs.has(finalAnswer.suggestProject.categorySlug))
  ) {
    finalAnswer = { ...finalAnswer, suggestProject: null };
  }

  const assistantMessageId = crypto.randomUUID();
  const now = new Date();
  const storedContent: StoredAssistantMessageContent = {
    answer: finalAnswer,
    trust: 'general_ai',
    checks: {
      hits: initialScan.allHits,
      rewritten,
      masked,
    },
    inReplyToMessageId: payload.messageId,
  };

  await db.insert(messages).values({
    id: assistantMessageId,
    conversationId: conv.id,
    role: 'assistant',
    content: storedContent,
    uploadIds: [],
    stepKey: null,
    createdAt: now,
  });

  await db
    .update(conversations)
    .set({ updatedAt: now })
    .where(eq(conversations.id, conv.id));

  await handle.setProgress(100, 'done');

  return {
    conversationId: conv.id,
    messageId: assistantMessageId,
    checks: {
      hitCount: initialScan.allHits.length,
      rewritten,
      masked,
    },
  };
}

export async function promoteConversationToProject(
  userId: string,
  conversationId: string,
  input: {
    title?: string;
    goal?: string;
    kind?: ProjectKind;
    categorySlug?: string | null;
  } = {},
  opts: ExpertServiceOptions = {},
): Promise<{ project: ProjectDetailView; conversationId: string }> {
  const db = opts.db ?? (await getDb());
  const detail = await getConversation(userId, conversationId, { db });

  if (detail.projectId) {
    throw new AppError('conflict', 409, {
      detail: 'already_linked',
      projectId: detail.projectId,
    });
  }

  const latestSuggestion = [...detail.messages]
    .reverse()
    .find(
      (msg): msg is AssistantConversationMessageView =>
        msg.role === 'assistant' && msg.answer.suggestProject !== null,
    )?.answer.suggestProject;

  const firstUserMsg = detail.messages.find(
    (msg): msg is UserConversationMessageView =>
      msg.role === 'user' && msg.text.trim().length > 0,
  );

  const title =
    input.title?.trim() ||
    latestSuggestion?.title ||
    detail.title ||
    firstUserMsg?.text.trim().slice(0, 60) ||
    'Project';

  const goal =
    input.goal?.trim() ||
    firstUserMsg?.text.trim() ||
    latestSuggestion?.title ||
    title;

  const kind: ProjectKind =
    input.kind ?? latestSuggestion?.kind ?? 'repair';

  let categorySlug: string | null =
    input.categorySlug !== undefined
      ? input.categorySlug
      : (latestSuggestion?.categorySlug ?? null);

  if (categorySlug) {
    const topCategories = await listActiveTopCategories(db);
    if (!topCategories.some((c) => c.slug === categorySlug)) {
      categorySlug = null;
    }
  }

  let project = await createProject(
    userId,
    { title, goal, kind, categorySlug },
    { db, storage: opts.storage },
  );

  const uploadIds = Array.from(
    new Set(
      detail.messages.flatMap((msg) =>
        msg.role === 'user' ? msg.uploads.map((u) => u.id) : [],
      ),
    ),
  );

  if (uploadIds.length > 0) {
    for (
      let offset = 0;
      offset < uploadIds.length;
      offset += MAX_PROJECT_UPLOADS_PER_REQUEST
    ) {
      const batch = uploadIds.slice(
        offset,
        offset + MAX_PROJECT_UPLOADS_PER_REQUEST,
      );
      await addProjectUploads(userId, project.id, batch, { db });
    }
    project = await getProject(userId, project.id, { db });
  }

  await db
    .update(conversations)
    .set({
      projectId: project.id,
      updatedAt: new Date(),
    })
    .where(
      and(eq(conversations.id, conversationId), eq(conversations.userId, userId)),
    );

  return { project, conversationId };
}

export async function transcribeVoiceUpload(
  userId: string,
  uploadId: string,
  opts: ExpertServiceOptions = {},
): Promise<{ text: string; language: string }> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  await enforceRateLimit(
    getVoiceTranscribeRateLimitKey(userId),
    VOICE_RATE_LIMIT,
    VOICE_RATE_WINDOW_SECONDS,
    { db },
  );

  const upload = await getUpload(userId, uploadId, { db, storage });
  if (upload.kind !== 'audio') {
    throw new AppError('bad_request', 400, { detail: 'expected_audio' });
  }

  try {
    assertAiAvailable(opts);

    const parts = await toAiParts(userId, [uploadId], { db, storage });
    const audioPart = parts[0];
    if (!audioPart || audioPart.kind !== 'audio') {
      throw new AppError('bad_request', 400, { detail: 'expected_audio' });
    }

    const ai = resolveAiClient(opts, db);
    const result = await ai.transcribe(
      { userId, purpose: 'voice.transcribe' },
      audioPart,
    );

    return {
      text: result.text.trim(),
      language: result.language,
    };
  } finally {
    await deleteUpload(userId, uploadId, { db, storage }).catch((error) => {
      logEvent('warn', 'voice.recording_delete_failed', {
        uploadId,
        reason: isAppError(error) ? error.code : 'unknown',
      });
    });
  }
}

type SpeechManifest = {
  entries: Record<string, { mime: string }>;
};

async function readSpeechManifest(
  storage: Storage,
  userId: string,
): Promise<SpeechManifest> {
  const key = buildSpeechManifestKey(userId);
  if (!(await storage.exists(key))) {
    return { entries: {} };
  }
  try {
    const raw = (await storage.get(key)).toString('utf8');
    const parsed: unknown = JSON.parse(raw);
    if (
      isRecord(parsed) &&
      isRecord(parsed.entries)
    ) {
      const entries: Record<string, { mime: string }> = {};
      for (const [k, v] of Object.entries(parsed.entries)) {
        if (isRecord(v) && typeof v.mime === 'string') {
          entries[k] = { mime: v.mime };
        }
      }
      return { entries };
    }
  } catch {
    // Ignore corrupt manifest and rebuild cleanly.
  }
  return { entries: {} };
}

async function writeSpeechManifest(
  storage: Storage,
  userId: string,
  manifest: SpeechManifest,
): Promise<void> {
  const key = buildSpeechManifestKey(userId);
  await storage.put(
    key,
    Buffer.from(JSON.stringify(manifest), 'utf8'),
    'application/json',
  );
}

function sniffAudioMime(data: Buffer): string {
  if (
    data.length >= 12 &&
    data.subarray(0, 4).toString('ascii') === 'RIFF' &&
    data.subarray(8, 12).toString('ascii') === 'WAVE'
  ) {
    return 'audio/wav';
  }
  if (
    data.length >= 4 &&
    data.subarray(0, 4).toString('ascii') === 'OggS'
  ) {
    return 'audio/ogg';
  }
  if (
    data.length >= 3 &&
    (data.subarray(0, 3).toString('ascii') === 'ID3' ||
      (data[0] === 0xff && ((data[1] ?? 0) & 0xe0) === 0xe0))
  ) {
    return 'audio/mpeg';
  }
  return 'audio/wav';
}

export async function synthesizeSpeech(
  userId: string,
  input: { text: string; locale: LocaleCode },
  opts: ExpertServiceOptions = {},
): Promise<{ data: Buffer; mime: string; cached: boolean }> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const spokenText = input.text
    .replace(/\{\{check\}\}/g, CHECK_MANUAL_SPOKEN[input.locale])
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (spokenText.length === 0 || spokenText.length > MAX_SPEAK_TEXT_CHARS) {
    throw new AppError('bad_request', 400, { detail: 'invalid_speak_text' });
  }

  await enforceRateLimit(
    getVoiceSpeakRateLimitKey(userId),
    VOICE_RATE_LIMIT,
    VOICE_RATE_WINDOW_SECONDS,
    { db },
  );

  const hash = crypto
    .createHash('sha256')
    .update(`${input.locale}:${spokenText}`, 'utf8')
    .digest('hex');
  const cacheKey = buildSpeechCacheKey(userId, input.locale, hash);

  if (await storage.exists(cacheKey)) {
    const data = await storage.get(cacheKey);
    const manifest = await readSpeechManifest(storage, userId);
    const mime = manifest.entries[cacheKey]?.mime ?? sniffAudioMime(data);
    return { data, mime, cached: true };
  }

  assertAiAvailable(opts);

  const ai = resolveAiClient(opts, db);
  const generated = await ai.speak(
    { userId, purpose: 'voice.speak' },
    { text: spokenText, locale: input.locale },
  );

  await storage.put(cacheKey, generated.data, generated.mime);
  const manifest = await readSpeechManifest(storage, userId);
  manifest.entries[cacheKey] = { mime: generated.mime };
  await writeSpeechManifest(storage, userId, manifest);

  return { data: generated.data, mime: generated.mime, cached: false };
}

export async function exportUserConversations(
  userId: string,
  opts: { db?: Db } = {},
): Promise<
  Array<{
    id: string;
    title: string | null;
    projectId: string | null;
    createdAt: string;
    updatedAt: string;
    messages: Array<{
      id: string;
      role: string;
      content: Record<string, unknown>;
      uploadIds: string[];
      createdAt: string;
    }>;
  }>
> {
  const db = opts.db ?? (await getDb());

  const convRows = await db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(asc(conversations.createdAt));

  if (convRows.length === 0) {
    return [];
  }

  const convIds = convRows.map((row) => row.id);
  const msgRows = await db
    .select()
    .from(messages)
    .where(inArray(messages.conversationId, convIds))
    .orderBy(asc(messages.createdAt), asc(messages.id));

  const messagesByConv = new Map<
    string,
    Array<{
      id: string;
      role: string;
      content: Record<string, unknown>;
      uploadIds: string[];
      createdAt: string;
    }>
  >();

  for (const row of msgRows) {
    if (row.role === 'system') {
      continue;
    }
    const list = messagesByConv.get(row.conversationId) ?? [];
    list.push({
      id: row.id,
      role: row.role,
      content: row.content,
      uploadIds: Array.isArray(row.uploadIds) ? row.uploadIds : [],
      createdAt: row.createdAt.toISOString(),
    });
    messagesByConv.set(row.conversationId, list);
  }

  return convRows.map((row) => ({
    id: row.id,
    title: row.title,
    projectId: row.projectId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    messages: messagesByConv.get(row.id) ?? [],
  }));
}

export async function deleteUserExpertData(
  userId: string,
  opts: ExpertServiceOptions = {},
): Promise<void> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const manifest = await readSpeechManifest(storage, userId);
  for (const key of Object.keys(manifest.entries)) {
    await storage.delete(key).catch(() => {});
  }
  const manifestKey = buildSpeechManifestKey(userId);
  if (await storage.exists(manifestKey)) {
    await storage.delete(manifestKey).catch(() => {});
  }

  await deleteRateLimitKeys(
    [
      getExpertMessageRateLimitKey(userId),
      getVoiceTranscribeRateLimitKey(userId),
      getVoiceSpeakRateLimitKey(userId),
    ],
    db,
  );
}

// Shared assistant types and schemas usable in both browser and server;
// intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type { LocaleCode, RiskLevel, TrustLevel } from '@/db/schema';
import { RISK_LEVELS } from '@/lib/trust';
import type { ClaimHit } from '@/modules/claims/scan';
import type { EmergencyActionKey } from '@/modules/safety/types';
import type { Upload } from '@/modules/uploads/types';
import {
  PHOTO_MARK_KINDS,
  type PhotoBox,
  type PhotoMark,
  type PhotoMarkKind,
} from '@/modules/visuals/types';

export type { LocaleCode, RiskLevel, TrustLevel };

export const ASSISTANT_ANSWER_JOB_TYPE = 'assistant.answer';
export const ASSISTANT_CHECK_JOB_TYPE = 'assistant.check';
export const ASSISTANT_ANSWER_PURPOSE = 'assistant.answer';
export const ASSISTANT_CHECK_PURPOSE = 'assistant.check';
export const ASSISTANT_REWRITE_PURPOSE = 'assistant.rewrite';
export const ASSISTANT_SUMMARIZE_PURPOSE = 'assistant.summarize';
export const ASSISTANT_SUMMARY_KIND = 'summary';

export const ASSISTANT_MESSAGE_RATE_LIMIT = 30;
export const ASSISTANT_MESSAGE_RATE_WINDOW_SECONDS = 60 * 60;
export const MAX_ASSISTANT_MESSAGE_CHARS = 4_000;
export const MAX_ASSISTANT_MESSAGE_FILES = 6;
export const ASSISTANT_RECENT_MESSAGES = 10;
export const ASSISTANT_SUMMARIZE_THRESHOLD = 20;
export const ASSISTANT_CONTEXT_TOKEN_BUDGET = 25_000;
export const ASSISTANT_MAX_PASSAGES = 4;
export const ASSISTANT_UNSOLVED_LIMIT = 2;

export const ASSISTANT_DECISIONS = [
  'continue',
  'check_first',
  'stop',
] as const;
export type AssistantDecision = (typeof ASSISTANT_DECISIONS)[number];

export const ASSISTANT_DECISION_RANK: Record<AssistantDecision, number> = {
  continue: 0,
  check_first: 1,
  stop: 2,
};

export const ASSISTANT_FEEDBACK_VALUES = ['yes', 'no'] as const;
export type AssistantFeedback = (typeof ASSISTANT_FEEDBACK_VALUES)[number];

export const ASSISTANT_QUICK_QUESTIONS = [
  'cannotLoosen',
  'looksDifferent',
  'foundAnotherPart',
  'whatIsThisPart',
  'isThisRight',
  'whatNext',
] as const;
export type AssistantQuickQuestionKey =
  (typeof ASSISTANT_QUICK_QUESTIONS)[number];

export const ASSISTANT_MODES = ['answer', 'check'] as const;
export type AssistantMode = (typeof ASSISTANT_MODES)[number];

export const ASSISTANT_STAGE_KEYS = [
  'reading',
  'thinking',
  'checking',
  'done',
] as const;
export type AssistantStageKey = (typeof ASSISTANT_STAGE_KEYS)[number];

export const assistantDecisionSchema = z.enum(ASSISTANT_DECISIONS);

export const assistantAskForItemSchema = z.union([
  z.string().trim().min(1).max(400),
  z
    .object({
      what: z.string().trim().min(1).max(400),
      why: z.string().max(600).optional(),
      how: z.enum(['photo', 'measurement', 'text']).optional(),
    })
    .passthrough(),
]);

export const assistantAskForSchema = z
  .array(assistantAskForItemSchema)
  .max(2)
  .default([]);

export const assistantProblemSchema = z.object({
  title: z.string().max(500).default(''),
  cause: z.string().max(1200).default(''),
  action: z.string().max(2000).default(''),
});

export const assistantSafetySchema = z.object({
  level: z.enum(RISK_LEVELS).default('low'),
  message: z.string().max(1200).default(''),
  stopNow: z.boolean().default(false),
});

export const assistantAnswerSchema = z.object({
  answer: z.string().min(1).max(12_000),
  nextAction: z.string().min(1).max(1_000),
  decision: assistantDecisionSchema,
  decisionReason: z.string().max(1_500).default(''),
  askFor: assistantAskForSchema,
  problem: assistantProblemSchema.nullable().default(null),
  factIds: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  returnToStep: z.string().trim().min(1).max(200).nullable().default(null),
  safety: assistantSafetySchema,
});

export type AssistantAskForItem = z.infer<typeof assistantAskForItemSchema>;
export type AssistantProblem = z.infer<typeof assistantProblemSchema>;
export type AssistantSafety = z.infer<typeof assistantSafetySchema>;
export type AssistantAnswer = z.infer<typeof assistantAnswerSchema>;

export type AnnotationMark = PhotoMark;

export const annotationMarkSchema = z.object({
  label: z.string().trim().min(1).max(200),
  box: z.tuple([
    z.number().finite(),
    z.number().finite(),
    z.number().finite(),
    z.number().finite(),
  ]),
  kind: z.enum(PHOTO_MARK_KINDS),
});

export const assistantIncorrectSchema = z.object({
  what: z.string().max(800).default(''),
  why: z.string().max(1_200).default(''),
  fix: z.string().max(1_500).default(''),
});

export const assistantInspectCloserSchema = z.object({
  what: z.string().max(800).default(''),
  how: z.string().max(1_200).default(''),
});

export const assistantCheckSchema = z.object({
  canJudge: z.boolean(),
  whyNot: z.string().max(1_500).default(''),
  correct: z.array(z.string().max(1_200)).max(20).default([]),
  incorrect: z.array(assistantIncorrectSchema).max(20).default([]),
  missing: z.array(z.string().max(1_200)).max(20).default([]),
  inspectCloser: z.array(assistantInspectCloserSchema).max(20).default([]),
  decision: assistantDecisionSchema,
  decisionReason: z.string().max(2_000).default(''),
  marks: z.array(annotationMarkSchema).max(6).default([]),
  photoQuality: z.string().max(80).optional(),
  safetyChecks: z.array(z.string().max(1_200)).max(20).optional(),
});

export type AssistantIncorrect = z.infer<typeof assistantIncorrectSchema>;
export type AssistantInspectCloser = z.infer<
  typeof assistantInspectCloserSchema
>;
export type AssistantCheckResult = Omit<
  z.infer<typeof assistantCheckSchema>,
  'marks'
> & {
  marks: AnnotationMark[];
};

export const assistantSummarySchema = z.object({
  summary: z.string().min(1).max(3_000),
});

export const assistantAnswerJobPayloadSchema = z.object({
  projectId: z.string().trim().min(1).max(200),
  conversationId: z.string().trim().min(1).max(200),
  messageId: z.string().trim().min(1).max(200),
  guideId: z.string().trim().min(1).max(200).nullable().optional(),
  locale: z.enum(['en', 'ar']).optional(),
});

export const assistantCheckJobPayloadSchema = z.object({
  projectId: z.string().trim().min(1).max(200),
  conversationId: z.string().trim().min(1).max(200),
  messageId: z.string().trim().min(1).max(200),
  guideId: z.string().trim().min(1).max(200).nullable().optional(),
  locale: z.enum(['en', 'ar']).optional(),
});

export type AssistantAnswerJobPayload = z.infer<
  typeof assistantAnswerJobPayloadSchema
>;
export type AssistantCheckJobPayload = z.infer<
  typeof assistantCheckJobPayloadSchema
>;
export type AssistantJobPayload = AssistantAnswerJobPayload;

export const assistantFeedbackBodySchema = z.object({
  messageId: z.string().trim().min(1).max(200),
  helpful: z.boolean(),
});

export type AssistantFeedbackInput = z.infer<
  typeof assistantFeedbackBodySchema
>;

export const assistantGuideChangeKindSchema = z.enum([
  'correction',
  'extra_step',
]);
export type AssistantGuideChangeKind = z.infer<
  typeof assistantGuideChangeKindSchema
>;

export const assistantGuideChangeInputSchema = z.object({
  messageId: z.string().trim().min(1).max(200).optional(),
  kind: assistantGuideChangeKindSchema.optional(),
  stepKey: z.string().trim().min(1).max(200).nullable().optional(),
  title: z.string().trim().min(1).max(500).optional(),
  cause: z.string().max(1200).optional(),
  action: z.string().max(2000).optional(),
  instructions: z.array(z.string().trim().min(1).max(2000)).max(10).optional(),
});

export type AssistantGuideChangeInput = z.infer<
  typeof assistantGuideChangeInputSchema
>;

export const assistantSendBodySchema = z
  .object({
    action: z
      .enum(['ask', 'question', 'message', 'check', 'feedback', 'add_to_guide'])
      .optional(),
    mode: z.enum(['ask', 'question', 'answer', 'check']).optional(),
    text: z.string().max(MAX_ASSISTANT_MESSAGE_CHARS).optional(),
    uploadIds: z
      .array(z.string().trim().min(1))
      .max(MAX_ASSISTANT_MESSAGE_FILES)
      .optional(),
    stepKey: z.string().trim().min(1).max(200).nullable().optional(),
    guideId: z.string().trim().min(1).max(200).nullable().optional(),
    check: z.boolean().optional(),
    messageId: z.string().trim().min(1).max(200).optional(),
    helpful: z.boolean().optional(),
    kind: z.enum(['correction', 'extra_step']).optional(),
    title: z.string().trim().min(1).max(500).optional(),
    cause: z.string().max(1200).optional(),
    problemAction: z.string().max(2000).optional(),
    fixAction: z.string().max(2000).optional(),
    actionText: z.string().max(2000).optional(),
    instructions: z.array(z.string().trim().min(1).max(2000)).max(10).optional(),
  })
  .passthrough();

export type AssistantSendBody = z.infer<typeof assistantSendBodySchema>;

export type AssistantStoredChecks = {
  hits: ClaimHit[];
  rewritten: boolean;
  masked: boolean;
};

export type AssistantStoredAnswerContent = {
  kind: 'answer';
  answer: AssistantAnswer;
  trust: TrustLevel;
  checks: AssistantStoredChecks;
  inReplyToMessageId: string | null;
  locale: LocaleCode | null;
  emergency: boolean;
  emergencyActionKeys: EmergencyActionKey[];
  feedback: AssistantFeedback | null;
  feedbackAt: string | null;
  addedToGuide: boolean;
  guideId: string | null;
};

export type AssistantStoredCheckContent = {
  kind: 'check';
  check: AssistantCheckResult;
  trust: TrustLevel;
  checks: AssistantStoredChecks;
  inReplyToMessageId: string | null;
  locale: LocaleCode | null;
  photoUploadId: string | null;
  expectedPhotoUploadId: string | null;
  feedback: AssistantFeedback | null;
  feedbackAt: string | null;
  addedToGuide: boolean;
  guideId: string | null;
  safetyChecks: string[];
};

export type AssistantStoredSummaryContent = {
  kind: 'summary';
  summary: string;
  summarizedUpToMessageId: string;
  summarizedCount: number;
};

export type AssistantStoredContent =
  | AssistantStoredAnswerContent
  | AssistantStoredCheckContent
  | AssistantStoredSummaryContent;

export type AssistantJobView = {
  id: string;
  type: string;
  status: 'queued' | 'running' | 'done' | 'failed';
  progress: number;
  stageKey: string | null;
  errorCode: string | null;
  messageId: string | null;
};

export type AssistantUserMessageView = {
  id: string;
  conversationId: string;
  role: 'user';
  text: string;
  uploads: Upload[];
  stepKey: string | null;
  createdAt: string;
};

export type AssistantAnswerMessageView = {
  id: string;
  conversationId: string;
  role: 'assistant';
  kind: 'answer';
  answer: AssistantAnswer;
  trust: TrustLevel;
  checks: AssistantStoredChecks;
  inReplyToMessageId: string | null;
  stepKey: string | null;
  createdAt: string;
  locale: LocaleCode | null;
  emergency: boolean;
  emergencyActionKeys: EmergencyActionKey[];
  feedback: AssistantFeedback | null;
  feedbackAt: string | null;
  addedToGuide: boolean;
  guideId: string | null;
};

export type AssistantCheckMessageView = {
  id: string;
  conversationId: string;
  role: 'assistant';
  kind: 'check';
  check: AssistantCheckResult;
  trust: TrustLevel;
  checks: AssistantStoredChecks;
  inReplyToMessageId: string | null;
  stepKey: string | null;
  createdAt: string;
  locale: LocaleCode | null;
  photoUploadId: string | null;
  expectedPhotoUploadId: string | null;
  feedback: AssistantFeedback | null;
  feedbackAt: string | null;
  addedToGuide: boolean;
  guideId: string | null;
  safetyChecks: string[];
};

export type AssistantMessageView =
  | AssistantUserMessageView
  | AssistantAnswerMessageView
  | AssistantCheckMessageView;

export type AssistantConversationView = {
  id: string;
  projectId: string;
  title: string | null;
  messages: AssistantMessageView[];
  summary: string | null;
  activeJob: AssistantJobView | null;
  failedJob: AssistantJobView | null;
  createdAt: string;
  updatedAt: string;
};

export type AssistantEventData = {
  stepKey: string;
  title: string;
  cause: string;
  action: string;
};

export type AssistantPhotoIssue =
  | 'dark'
  | 'blurred'
  | 'wrong_subject'
  | 'other';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseChecks(raw: unknown): AssistantStoredChecks {
  const record = isRecord(raw) ? raw : {};
  return {
    hits: Array.isArray(record.hits) ? (record.hits as ClaimHit[]) : [],
    rewritten: record.rewritten === true,
    masked: record.masked === true,
  };
}

function parseFeedback(raw: unknown): AssistantFeedback | null {
  return raw === 'yes' || raw === 'no' ? raw : null;
}

function parseEmergencyActions(raw: unknown): EmergencyActionKey[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const allowed: readonly EmergencyActionKey[] = [
    'gasSmell',
    'electricShock',
    'fire',
    'flooding',
    'chemicalContact',
    'carbonMonoxide',
  ];
  const keys: EmergencyActionKey[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      (allowed as readonly string[]).includes(item) &&
      !keys.includes(item as EmergencyActionKey)
    ) {
      keys.push(item as EmergencyActionKey);
    }
  }
  return keys;
}

export function parseStoredAssistantAnswerContent(
  raw: Record<string, unknown>,
): AssistantStoredAnswerContent | null {
  if (raw.kind !== undefined && raw.kind !== 'answer') {
    return null;
  }
  const parsed = assistantAnswerSchema.safeParse(raw.answer);
  if (!parsed.success) {
    return null;
  }
  const locale =
    raw.locale === 'ar' || raw.locale === 'en' ? raw.locale : null;
  return {
    kind: 'answer',
    answer: parsed.data,
    trust:
      raw.trust === 'manufacturer' ||
      raw.trust === 'standard' ||
      raw.trust === 'expert' ||
      raw.trust === 'user_document' ||
      raw.trust === 'calculated' ||
      raw.trust === 'community'
        ? raw.trust
        : 'general_ai',
    checks: parseChecks(raw.checks),
    inReplyToMessageId:
      typeof raw.inReplyToMessageId === 'string'
        ? raw.inReplyToMessageId
        : null,
    locale,
    emergency: raw.emergency === true,
    emergencyActionKeys: parseEmergencyActions(raw.emergencyActionKeys),
    feedback: parseFeedback(raw.feedback),
    feedbackAt: typeof raw.feedbackAt === 'string' ? raw.feedbackAt : null,
    addedToGuide: raw.addedToGuide === true,
    guideId: typeof raw.guideId === 'string' ? raw.guideId : null,
  };
}

function sanitizeStoredMarks(raw: unknown): AnnotationMark[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const marks: AnnotationMark[] = [];
  for (const entry of raw) {
    if (marks.length >= 6 || !isRecord(entry)) {
      continue;
    }
    const label = typeof entry.label === 'string' ? entry.label.trim() : '';
    const box = entry.box;
    const kind = entry.kind;
    if (
      !label ||
      !Array.isArray(box) ||
      box.length !== 4 ||
      !box.every((value) => typeof value === 'number' && Number.isFinite(value)) ||
      typeof kind !== 'string' ||
      !(PHOTO_MARK_KINDS as readonly string[]).includes(kind)
    ) {
      continue;
    }
    marks.push({
      label: label.slice(0, 200),
      box: [box[0], box[1], box[2], box[3]] as PhotoBox,
      kind: kind as PhotoMarkKind,
    });
  }
  return marks;
}

export function parseStoredAssistantCheckContent(
  raw: Record<string, unknown>,
): AssistantStoredCheckContent | null {
  if (raw.kind !== undefined && raw.kind !== 'check') {
    return null;
  }
  const parsed = assistantCheckSchema.safeParse(raw.check);
  if (!parsed.success) {
    return null;
  }
  const check: AssistantCheckResult = {
    ...parsed.data,
    marks: sanitizeStoredMarks(parsed.data.marks),
    safetyChecks: Array.isArray(parsed.data.safetyChecks)
      ? parsed.data.safetyChecks
      : Array.isArray(raw.safetyChecks)
        ? raw.safetyChecks.filter(
            (item): item is string => typeof item === 'string',
          )
        : [],
  };
  return {
    kind: 'check',
    check,
    trust: 'general_ai',
    checks: parseChecks(raw.checks),
    inReplyToMessageId:
      typeof raw.inReplyToMessageId === 'string'
        ? raw.inReplyToMessageId
        : null,
    locale: raw.locale === 'ar' || raw.locale === 'en' ? raw.locale : null,
    photoUploadId:
      typeof raw.photoUploadId === 'string' ? raw.photoUploadId : null,
    expectedPhotoUploadId:
      typeof raw.expectedPhotoUploadId === 'string'
        ? raw.expectedPhotoUploadId
        : null,
    feedback: parseFeedback(raw.feedback),
    feedbackAt: typeof raw.feedbackAt === 'string' ? raw.feedbackAt : null,
    addedToGuide: raw.addedToGuide === true,
    guideId: typeof raw.guideId === 'string' ? raw.guideId : null,
    safetyChecks: check.safetyChecks ?? [],
  };
}

export function parseStoredAssistantSummaryContent(
  raw: Record<string, unknown>,
): AssistantStoredSummaryContent | null {
  if (
    raw.kind !== ASSISTANT_SUMMARY_KIND ||
    typeof raw.summary !== 'string' ||
    raw.summary.trim().length === 0 ||
    typeof raw.summarizedUpToMessageId !== 'string'
  ) {
    return null;
  }
  return {
    kind: 'summary',
    summary: raw.summary.trim().slice(0, 3_000),
    summarizedUpToMessageId: raw.summarizedUpToMessageId,
    summarizedCount:
      typeof raw.summarizedCount === 'number' &&
      Number.isFinite(raw.summarizedCount)
        ? Math.max(0, Math.round(raw.summarizedCount))
        : 0,
  };
}

export function parseStoredAssistantContent(
  raw: Record<string, unknown>,
): AssistantStoredContent | null {
  if (raw.kind === ASSISTANT_SUMMARY_KIND) {
    return parseStoredAssistantSummaryContent(raw);
  }
  if (raw.kind === 'check') {
    return parseStoredAssistantCheckContent(raw);
  }
  if (raw.kind === 'answer' || 'answer' in raw) {
    return parseStoredAssistantAnswerContent(raw);
  }
  return null;
}

export function assistantAskForText(item: AssistantAskForItem): string {
  return typeof item === 'string' ? item : item.what;
}

export function assistantAskForWhy(item: AssistantAskForItem): string {
  return typeof item === 'string' ? '' : (item.why ?? '');
}

export function assistantAskForHow(
  item: AssistantAskForItem,
): 'photo' | 'measurement' | 'text' | null {
  return typeof item === 'string' ? null : (item.how ?? null);
}

export function normalizeAssistantDecision(
  value: string | null | undefined,
): AssistantDecision {
  return value === 'continue' || value === 'check_first' || value === 'stop'
    ? value
    : 'check_first';
}

export function isAssistantAnswerMessage(
  message: AssistantMessageView,
): message is AssistantAnswerMessageView {
  return message.role === 'assistant' && message.kind === 'answer';
}

export function isAssistantCheckMessage(
  message: AssistantMessageView,
): message is AssistantCheckMessageView {
  return message.role === 'assistant' && message.kind === 'check';
}

export function getAssistantFeedbackAttempts(
  messages: readonly AssistantMessageView[],
  stepKey?: string | null,
): number {
  let attempts = 0;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (!message || message.role !== 'assistant') {
      continue;
    }
    if (
      stepKey !== undefined &&
      stepKey !== null &&
      (message.stepKey ?? null) !== stepKey
    ) {
      continue;
    }
    if (message.feedback === 'yes') {
      break;
    }
    if (message.feedback === 'no') {
      attempts += 1;
    }
  }
  return attempts;
}

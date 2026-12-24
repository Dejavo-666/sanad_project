// Pure types and schemas usable in both browser and server; intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type {
  JobStatus,
  LocaleCode,
  ProjectKind,
  ProjectStatus,
  RiskLevel,
  TrustLevel,
} from '@/db/schema';
import { RISK_LEVELS } from '@/lib/trust';
import type { AllowedNumber, ClaimHit } from '@/modules/claims/scan';
import { PROJECT_KINDS } from '@/modules/projects/types';
import type { Upload } from '@/modules/uploads/types';

export const EXPERT_ANSWER_JOB_TYPE = 'expert.answer';

export const MAX_EXPERT_MESSAGE_CHARS = 4_000;
export const MAX_EXPERT_MESSAGE_FILES = 6;
export const EXPERT_MESSAGE_RATE_LIMIT = 30;
export const EXPERT_MESSAGE_RATE_WINDOW_SECONDS = 60 * 60;

export const VOICE_RATE_LIMIT = 60;
export const VOICE_RATE_WINDOW_SECONDS = 60 * 60;
export const MAX_SPEAK_TEXT_CHARS = 1_500;
export const MAX_VOICE_RECORDING_SECONDS = 120;

export const CONTEXT_RECENT_MESSAGES = 12;
export const CONTEXT_SUMMARIZE_THRESHOLD = 20;
export const CONTEXT_RECENT_FILE_USER_MESSAGES = 3;

export const ASK_FOR_METHODS = ['photo', 'measurement', 'text'] as const;
export type AskForMethod = (typeof ASK_FOR_METHODS)[number];

export const expertIdentifiedSchema = z.object({
  name: z.string().min(1).max(200),
  confidence: z.number().min(0).max(100),
  basis: z.string().min(1).max(400),
});

export const expertAskForSchema = z.object({
  what: z.string().min(1).max(240),
  why: z.string().min(1).max(400),
  how: z.enum(ASK_FOR_METHODS),
});

export const expertSafetySchema = z.object({
  level: z.enum(RISK_LEVELS),
  message: z.string().max(600),
  stopNow: z.boolean(),
});

export const expertSuggestProjectSchema = z.object({
  title: z.string().min(1).max(120),
  kind: z.enum(PROJECT_KINDS),
  categorySlug: z.string().min(1).max(100),
});

export const expertAnswerSchema = z.object({
  answer: z.string().min(1).max(12_000),
  nextStep: z.string().min(1).max(600),
  identified: z.array(expertIdentifiedSchema).max(3),
  askFor: z.array(expertAskForSchema).max(2),
  safety: expertSafetySchema,
  suggestProject: expertSuggestProjectSchema.nullable(),
  followUps: z.array(z.string().min(1).max(200)).max(3),
});

export type ExpertIdentified = z.infer<typeof expertIdentifiedSchema>;
export type ExpertAskFor = z.infer<typeof expertAskForSchema>;
export type ExpertSafety = z.infer<typeof expertSafetySchema>;
export type ExpertSuggestProject = z.infer<typeof expertSuggestProjectSchema>;
export type ExpertAnswer = z.infer<typeof expertAnswerSchema>;

export const conversationSummarySchema = z.object({
  summary: z.string().min(1).max(3_000),
});

export const createConversationSchema = z
  .object({
    title: z.string().trim().min(1).max(200).nullable().optional(),
    projectId: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .strict()
  .optional();

export const updateConversationSchema = z
  .object({
    title: z.string().trim().min(1).max(200).nullable().optional(),
    projectId: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .strict();

export const sendMessageSchema = z
  .object({
    text: z.string().max(MAX_EXPERT_MESSAGE_CHARS).optional(),
    uploadIds: z
      .array(z.string().trim().min(1))
      .max(MAX_EXPERT_MESSAGE_FILES)
      .optional(),
    stepKey: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .strict()
  .refine(
    (data) =>
      (data.text?.trim().length ?? 0) > 0 || (data.uploadIds?.length ?? 0) > 0,
    {
      message: 'Message must include text or at least one file.',
      path: ['text'],
    },
  );

export const retryMessageSchema = z
  .object({
    messageId: z.string().trim().min(1),
  })
  .strict();

export const promoteConversationProjectSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    goal: z.string().trim().min(1).max(5_000).optional(),
    kind: z.enum(PROJECT_KINDS).optional(),
    categorySlug: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .strict()
  .optional();

export const voiceTranscribeSchema = z
  .object({
    uploadId: z.string().trim().min(1),
  })
  .strict();

export const voiceSpeakSchema = z
  .object({
    text: z.string().trim().min(1).max(MAX_SPEAK_TEXT_CHARS),
    locale: z.enum(['en', 'ar']).optional(),
  })
  .strict();

export const expertAnswerJobPayloadSchema = z.object({
  conversationId: z.string().min(1),
  messageId: z.string().min(1),
  locale: z.enum(['en', 'ar']),
});

export type ExpertAnswerJobPayload = z.infer<typeof expertAnswerJobPayloadSchema>;

export type StoredClaimCheck = {
  hits: ClaimHit[];
  rewritten: boolean;
  masked: boolean;
};

export type StoredUserMessageContent = {
  text: string;
};

export type StoredAssistantMessageContent = {
  answer: ExpertAnswer;
  trust: TrustLevel;
  checks: StoredClaimCheck;
  inReplyToMessageId?: string | null;
};

export type StoredSummaryMessageContent = {
  kind: 'summary';
  summary: string;
  summarizedUpToMessageId: string;
  summarizedCount: number;
};

export type ConversationJobView = {
  id: string;
  status: JobStatus;
  progress: number;
  stageKey: string | null;
  errorCode: string | null;
  messageId: string | null;
};

export type UserConversationMessageView = {
  id: string;
  conversationId: string;
  role: 'user';
  text: string;
  uploads: Upload[];
  stepKey: string | null;
  createdAt: string;
};

export type AssistantConversationMessageView = {
  id: string;
  conversationId: string;
  role: 'assistant';
  answer: ExpertAnswer;
  trust: TrustLevel;
  checks: StoredClaimCheck;
  inReplyToMessageId: string | null;
  stepKey: string | null;
  createdAt: string;
};

export type ConversationMessageView =
  | UserConversationMessageView
  | AssistantConversationMessageView;

export type ConversationListItemView = {
  id: string;
  title: string | null;
  projectId: string | null;
  projectTitle: string | null;
  messageCount: number;
  lastMessagePreview: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ConversationProjectSummary = {
  id: string;
  title: string;
  goal: string | null;
  status: ProjectStatus;
};

export type ConversationDetailView = {
  id: string;
  title: string | null;
  projectId: string | null;
  project: ConversationProjectSummary | null;
  messages: ConversationMessageView[];
  activeJob: ConversationJobView | null;
  failedJob: ConversationJobView | null;
  createdAt: string;
  updatedAt: string;
};

export type ConversationContext = {
  conversationId: string;
  title: string | null;
  projectSummary: ConversationProjectSummary | null;
  earlierSummary: string | null;
  recentMessages: ConversationMessageView[];
  recentFileUploadIds: string[];
  earlierFileNames: string[];
  allowedNumbers: AllowedNumber[];
};

export type ExpertAnswerJobResult = {
  conversationId: string;
  messageId: string;
  checks: {
    hitCount: number;
    rewritten: boolean;
    masked: boolean;
  };
};

export type ExpertStageKey =
  | 'lookingAtFiles'
  | 'readingHistory'
  | 'thinking'
  | 'checkingAnswer'
  | 'done';

export function normalizeConfidenceScore(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  if (value > 0 && value <= 1) {
    return Math.round(value * 100);
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function formatSpokenAnswerText(
  answer: ExpertAnswer,
  checkManualPhrase: string,
): string {
  const segments: string[] = [];
  if (answer.safety.stopNow && answer.safety.message.trim().length > 0) {
    segments.push(answer.safety.message.trim());
  }
  if (answer.nextStep.trim().length > 0) {
    segments.push(answer.nextStep.trim());
  }
  if (answer.answer.trim().length > 0) {
    segments.push(answer.answer.trim());
  }
  return segments
    .join('\n\n')
    .replace(/\{\{check\}\}/g, checkManualPhrase)
    .replace(/\*\*/g, '')
    .replace(/^\s*-\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export type ExpertRuntimeLocale = LocaleCode;
export type ExpertRiskLevel = RiskLevel;
export type ExpertProjectKind = ProjectKind;

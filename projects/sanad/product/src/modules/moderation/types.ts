// Pure moderation types and schemas usable in both browser and server.
import { z } from '@/lib/zod';
import type {
  ModerationCaseOutcome,
  ModerationCaseStatus,
  ModerationCaseTargetType,
  ModerationCaseTrigger,
  ModerationReasonData,
  RiskLevel,
} from '@/db/schema';
import type { ClaimHit } from '@/modules/claims/scan';

export const MODERATION_JOB_TYPE = 'community.moderate';
export const MODERATION_CHECK_PURPOSE = 'moderation.check';
export const MODERATION_EDIT_RATE_LIMIT_KEY_PREFIX = 'community-edit:';
export const MODERATION_EDIT_DAILY_LIMIT = 20;
export const MODERATION_EDIT_WINDOW_SECONDS = 24 * 60 * 60;
export const MODERATION_REASON_MIN = 5;
export const MODERATION_REASON_MAX = 500;
export const MODERATION_QUEUE_PAGE_SIZE = 20;

export type ModerationReason = ModerationReasonData;

export const MODERATION_TARGET_TYPES = [
  'post',
  'comment',
  'lesson',
  'fix',
] as const;

export type ModerationTargetType = ModerationCaseTargetType;
export type ModerationCaseStatusValue = ModerationCaseStatus;
export type ModerationCaseTriggerValue = ModerationCaseTrigger;
export type ModerationOutcome = ModerationCaseOutcome;

export const MODERATION_AI_CATEGORY_KINDS = [
  'dangerous_advice',
  'wrong_technical',
  'abuse',
  'sexual',
  'violence',
  'spam',
  'private_data',
  'off_topic',
  'illegal',
  'none',
] as const;

export type ModerationAiCategoryKind =
  (typeof MODERATION_AI_CATEGORY_KINDS)[number];

export const moderationAiCategorySchema = z.object({
  kind: z.enum(MODERATION_AI_CATEGORY_KINDS),
  severity: z.number().int().min(0).max(3),
  quote: z.string().max(500),
  why: z.string().max(1000),
});

export const moderationAiTechnicalIssueSchema = z.object({
  claim: z.string().max(500),
  problem: z.string().max(1000),
  confidence: z.union([z.number().min(0).max(100), z.string().max(40)]),
});

export const moderationAiResultSchema = z.object({
  categories: z.array(moderationAiCategorySchema).max(10),
  technicalIssues: z.array(moderationAiTechnicalIssueSchema).max(10),
  suggestion: z.string().max(1000),
});

export type ModerationAiResult = z.infer<typeof moderationAiResultSchema>;
export type ModerationAiCategory = z.infer<typeof moderationAiCategorySchema>;
export type ModerationAiTechnicalIssue = z.infer<
  typeof moderationAiTechnicalIssueSchema
>;

export type QuickRuleResult = {
  safetyLevel: RiskLevel;
  safetyRuleIds: string[];
  claims: ClaimHit[];
  contacts: string[];
  links: string[];
  repeated: boolean;
  bannedWords: string[];
};

export type ModerationDecisionOutcome =
  | 'published'
  | 'limited'
  | 'rejected'
  | 'removed'
  | 'waiting';

export const ALLOWED_HUMAN_ACTIONS = [
  'publish',
  'limit',
  'reject',
  'remove',
  'warn',
  'suspend',
  'dismiss',
  'release',
] as const;

export type AllowedHumanAction = (typeof ALLOWED_HUMAN_ACTIONS)[number];

export type ModerationDecision = {
  outcome: ModerationDecisionOutcome;
  reasonCode: string | null;
  reason: ModerationReason | null;
  allowedHumanActions: AllowedHumanAction[];
};

export const MODERATION_DECISION_ACTIONS = [
  'publish',
  'limit',
  'reject',
  'remove',
  'warn',
  'suspend',
  'dismiss',
  'release',
] as const;

export type ModerationDecisionAction =
  (typeof MODERATION_DECISION_ACTIONS)[number];

export const moderationDecisionBodySchema = z
  .object({
    action: z.enum(MODERATION_DECISION_ACTIONS),
    reason: z.string().trim().max(1000),
    days: z.number().int().optional(),
  })
  .strict();

export type ModerationDecisionBody = z.infer<
  typeof moderationDecisionBodySchema
>;

export const moderationRequestSchema = z
  .object({
    targetType: z.enum(['post', 'comment']),
    targetId: z.string().trim().min(1).max(200),
  })
  .strict();

const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema.optional(),
  );

export const moderationCaseQuerySchema = z
  .object({
    status: emptyToUndefined(z.enum(['waiting', 'checking', 'done', 'all'])),
    type: emptyToUndefined(
      z.enum(['post', 'comment', 'lesson', 'fix', 'posts', 'comments', 'lessons', 'fixes']),
    ),
    reason: emptyToUndefined(
      z.enum([
        'reports',
        'ai',
        'rules',
        'request',
        'ai_flagged',
        'rules_flagged',
        'requested',
        'review_requested',
      ]),
    ),
    cursor: emptyToUndefined(z.string().trim().max(1024)),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  })
  .passthrough();

export type ModerationCaseQuery = z.infer<typeof moderationCaseQuerySchema>;

export const verificationChecksSchema = z
  .object({
    causeFitsSymptoms: z.boolean(),
    stepsSafeComplete: z.boolean(),
    partsFit: z.boolean(),
    valuesSourced: z.boolean(),
  })
  .strict();

export const verifyPostBodySchema = z
  .object({
    checks: verificationChecksSchema,
  })
  .strict();

export type VerificationChecks = z.infer<typeof verificationChecksSchema>;

export const MODERATION_STATUS_KEYS = [
  'checking',
  'waiting',
  'published',
  'limited',
  'rejected',
  'removed',
  'held',
] as const;

export type ModerationStatusKey = (typeof MODERATION_STATUS_KEYS)[number];

export type EditPostShareInput = {
  description?: string | null;
  notes?: string | null;
  steps?: Array<{ index: number; note?: string | null }>;
  problems?: Array<{
    index: number;
    cause?: string | null;
    solution?: string | null;
  }>;
};

export type EditPostInput = {
  title?: string;
  body?: string;
  videoDescription?: string | null;
  share?: EditPostShareInput;
};

export type EditCommentInput = { body: string };

export type AuthorModerationInfo = {
  status: ModerationStatusKey;
  reason: ModerationReason | null;
  canEdit: boolean;
  canRequestReview: boolean;
  reviewRequested: boolean;
};

export type ModerationNoticeView = {
  id: string;
  kind: 'warning' | 'suspension' | 'decision';
  reason: string;
  until: string | null;
  target: string | null;
  createdAt: string;
};

export type ModerationCaseReportView = {
  reason: string;
  details: string | null;
  createdAt: string;
};

export type ModerationCaseQueueItem = {
  id: string;
  targetType: ModerationTargetType;
  targetId: string;
  version: number;
  status: ModerationCaseStatusValue;
  trigger: ModerationCaseTriggerValue;
  outcome: ModerationOutcome | null;
  reason: ModerationReason | null;
  quick: QuickRuleResult | null;
  ai: ModerationAiResult | null;
  aiError: string | null;
  createdAt: string;
  updatedAt: string;
  authorHandle: string | null;
  authorDisplayName: string | null;
  isOwn: boolean;
  reviewRequested: boolean;
  allowedHumanActions: AllowedHumanAction[];
  reports: {
    count: number;
    items: ModerationCaseReportView[];
  };
  target: {
    title: string;
    link: string | null;
    post?: {
      id: string;
      kind: 'project' | 'video' | 'tip' | 'progress';
      title: string;
      body: string;
      share: Record<string, unknown>;
      sections: Array<{ key: string }>;
      media: Array<{
        id: string;
        role: 'before' | 'after' | 'video' | 'poster';
        position: number;
        url: string;
        thumbUrl: string | null;
        mime: string;
        width: number | null;
        height: number | null;
      }>;
      videoDescription: string | null;
    };
    comment?: {
      id: string;
      body: string;
      postId: string;
      postTitle: string;
    };
    lesson?: {
      id: string;
      slug: string;
      title: string;
    };
    fix?: {
      id: string;
      productType: string;
      faultKey: string;
    };
  };
};

export type ModerationCaseList = {
  items: ModerationCaseQueueItem[];
  nextCursor: string | null;
};

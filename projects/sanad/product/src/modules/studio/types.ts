import { z } from 'zod';
import type { LocalizedText, RiskLevel } from '@/db/schema';
import { AppError } from '@/lib/errors';
import type { LessonContent } from '@/modules/academy/types';
import type { CriticFinding } from '@/modules/academy/critic-types';

export const STUDIO_KINDS = [
  'lesson',
  'tool_guide',
  'component',
  'troubleshooting',
  'project_guide',
] as const;
export type StudioKind = (typeof STUDIO_KINDS)[number];

export const STUDIO_STATUSES = [
  'draft',
  'checking',
  'review',
  'published',
  'returned',
  'hidden',
] as const;
export type StudioStatus = (typeof STUDIO_STATUSES)[number];

export const STUDIO_TRUST_LEVELS = ['general_ai', 'expert'] as const;
export type StudioTrustLevel = (typeof STUDIO_TRUST_LEVELS)[number];

export const STUDIO_JOB_TYPE = 'studio.generate';
export const STUDIO_CRITIC_PURPOSE = 'studio.critic';
export const STUDIO_WRITE_PURPOSE = 'studio.generate';
export const STUDIO_TRANSLATE_PURPOSE = 'studio.translate';
export const STUDIO_REPAIR_PURPOSE = 'studio.repair';

export const STUDIO_BATCH_MAX = 10;
export const STUDIO_OBJECTIVES_MIN = 2;
export const STUDIO_OBJECTIVES_MAX = 6;
export const STUDIO_SOURCES_MAX = 5;
export const STUDIO_RETURN_REASON_MIN = 10;
export const STUDIO_RETURN_REASON_MAX = 1000;

export const studioBriefSchema = z
  .object({
    title: z.object({ en: z.string(), ar: z.string() }),
    objectives: z.object({
      en: z.array(z.string()),
      ar: z.array(z.string()),
    }),
    languageFirst: z.enum(['en', 'ar']).default('en'),
    documentIds: z.array(z.string()).default([]),
    moduleSlug: z.string().nullable().optional(),
    replaceLessonSlug: z.string().nullable().optional(),
    lastError: z.string().nullable().optional(),
  })
  .strict();

export type StudioBrief = z.infer<typeof studioBriefSchema>;

export type StudioContentPair = {
  en: LessonContent;
  ar: LessonContent;
};

export type StudioIssue = {
  severity: 'error' | 'warning';
  path: string;
  message: string;
  locale?: 'en' | 'ar';
  code?: string;
};

export type StudioChecks = {
  ok: boolean;
  errors: StudioIssue[];
  warnings: StudioIssue[];
  issues: StudioIssue[];
  safetyLevel?: RiskLevel;
  safetyRuleIds?: string[];
};

export type StudioCritic = CriticFinding[];

export type StudioContentStatus = {
  pieceId: string;
  status: StudioStatus;
  riskLevel: RiskLevel;
};

export const studioChecklistSchema = z
  .object({
    correct: z.literal(true),
    complete: z.literal(true),
    safe: z.literal(true),
    sources: z.literal(true),
    language: z.literal(true),
  })
  .strict();

export type StudioChecklist = z.infer<typeof studioChecklistSchema>;

const localizedTextInputSchema = z.object({
  en: z.string().trim().min(1).max(200),
  ar: z.string().trim().min(1).max(200),
});

const objectiveListSchema = z.array(z.string().trim().min(1).max(400)).min(STUDIO_OBJECTIVES_MIN).max(STUDIO_OBJECTIVES_MAX);

export const studioCreateInputSchema = z
  .object({
    kind: z.enum(STUDIO_KINDS),
    categorySlug: z.string().trim().min(1).max(120),
    level: z.coerce.number().int().min(1).max(4),
    title: localizedTextInputSchema.optional(),
    titleEn: z.string().trim().min(1).max(200).optional(),
    titleAr: z.string().trim().min(1).max(200).optional(),
    objectives: z
      .union([
        objectiveListSchema,
        z.object({ en: objectiveListSchema, ar: objectiveListSchema }).strict(),
      ])
      .optional(),
    objectivesEn: objectiveListSchema.optional(),
    objectivesAr: objectiveListSchema.optional(),
    language: z.enum(['en', 'ar']).optional(),
    languageFirst: z.enum(['en', 'ar']).optional(),
    documentIds: z.array(z.string().trim().min(1).max(200)).max(STUDIO_SOURCES_MAX).optional(),
    documents: z.array(z.string().trim().min(1).max(200)).max(STUDIO_SOURCES_MAX).optional(),
    moduleSlug: z.string().trim().min(1).max(200).nullable().optional(),
    replaceLessonSlug: z.string().trim().min(1).max(200).nullable().optional(),
  })
  .strict();

export type StudioCreateInput = z.infer<typeof studioCreateInputSchema>;

export const studioBatchInputSchema = z.union([
  studioCreateInputSchema,
  z.object({ pieces: z.array(studioCreateInputSchema).min(1).max(STUDIO_BATCH_MAX) }).strict(),
]);

export const studioReviewActionSchema = z
  .object({
    action: z.enum([
      'publish',
      'approve',
      'send_back',
      'hide',
      'show',
      'raise_risk',
      'restore',
      'edit',
      'retry',
      'still_correct',
      'approve_lesson',
      'hide_fix',
      'approve_fix',
      'queue_fix',
      'edit_fix',
      'resolve_report',
    ]),
    version: z.coerce.number().int().min(1).optional(),
    riskLevel: z.enum(['low', 'caution', 'high', 'professional_only']).optional(),
    reason: z.string().trim().max(2000).optional(),
    note: z.string().trim().max(2000).optional(),
    checklist: studioChecklistSchema.optional(),
    trust: z.enum(STUDIO_TRUST_LEVELS).optional(),
    language: z.enum(['en', 'ar']).optional(),
    outdatedAfter: z.string().trim().min(1).optional(),
    content: z.unknown().optional(),
    title: z.unknown().optional(),
    objectives: z.unknown().optional(),
    fixContent: z.unknown().optional(),
  })
  .strict();

export type StudioReviewAction = z.infer<typeof studioReviewActionSchema>;

export type StudioPieceListFilters = {
  tab?: 'review' | 'pieces' | 'lessons' | 'fixes';
  kind?: StudioKind;
  category?: string;
  status?: StudioStatus;
  reportedOnly?: boolean;
  page?: number;
};

export function normalizeStudioCreateInput(input: StudioCreateInput): {
  kind: StudioKind;
  categorySlug: string;
  level: number;
  title: LocalizedText;
  objectives: { en: string[]; ar: string[] };
  languageFirst: 'en' | 'ar';
  documentIds: string[];
  moduleSlug: string | null;
  replaceLessonSlug: string | null;
} {
  const title: LocalizedText = input.title
    ? { en: input.title.en, ar: input.title.ar }
    : {
        en: input.titleEn?.trim() ?? '',
        ar: input.titleAr?.trim() ?? '',
      };
  if (!title.en || !title.ar) {
    throw new AppError('bad_request', 400, { detail: 'titles_required' });
  }
  let en: string[];
  let ar: string[];
  if (input.objectives && Array.isArray(input.objectives)) {
    en = input.objectives.map((item) => item.trim()).filter(Boolean);
    ar = [...en];
  } else if (input.objectives && !Array.isArray(input.objectives)) {
    en = input.objectives.en;
    ar = input.objectives.ar;
  } else {
    en = input.objectivesEn ?? [];
    ar = input.objectivesAr ?? input.objectivesEn ?? [];
  }
  if (en.length < STUDIO_OBJECTIVES_MIN || en.length > STUDIO_OBJECTIVES_MAX) {
    throw new AppError('bad_request', 400, { detail: 'objectives_range' });
  }
  if (ar.length !== en.length) {
    throw new AppError('bad_request', 400, { detail: 'objectives_mismatch' });
  }
  const documentIds = Array.from(
    new Set((input.documentIds ?? input.documents ?? []).map((id) => id.trim()).filter(Boolean)),
  ).slice(0, STUDIO_SOURCES_MAX);
  return {
    kind: input.kind,
    categorySlug: input.categorySlug,
    level: input.level,
    title,
    objectives: { en, ar },
    languageFirst: input.languageFirst ?? input.language ?? 'en',
    documentIds,
    moduleSlug: input.moduleSlug?.trim() || null,
    replaceLessonSlug: input.replaceLessonSlug?.trim() || null,
  };
}

export function trustIsStudioTrust(value: unknown): value is StudioTrustLevel {
  return value === 'general_ai' || value === 'expert';
}

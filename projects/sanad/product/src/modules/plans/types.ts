// Shared pure plan types; safe for client and server code.
import { z } from '@/lib/zod';

export const PLAN_IDS = [
  'free',
  'premium',
  'business',
  'farm',
  'school',
] as const;

export type PlanId = (typeof PLAN_IDS)[number];

export const PLAN_LIMIT_KEYS = [
  'guides_per_month',
  'expert_messages_per_day',
  'manual_searches_per_day',
  'illustrations_per_month',
  'documents_total',
  'storage_mb',
  'members',
] as const;

export type PlanLimitKey = (typeof PLAN_LIMIT_KEYS)[number];

export const USAGE_METRICS = [
  'guides',
  'expert_messages',
  'manual_searches',
  'illustrations',
  'documents',
  'storage',
  'members',
] as const;

export type UsageMetric = (typeof USAGE_METRICS)[number];

export const METRIC_TO_PLAN_KEY: Record<UsageMetric, PlanLimitKey> = {
  guides: 'guides_per_month',
  expert_messages: 'expert_messages_per_day',
  manual_searches: 'manual_searches_per_day',
  illustrations: 'illustrations_per_month',
  documents: 'documents_total',
  storage: 'storage_mb',
  members: 'members',
};

export type RestartRule = 'month' | 'day' | null;

export const METRIC_RESTART_RULE: Record<UsageMetric, RestartRule> = {
  guides: 'month',
  expert_messages: 'day',
  manual_searches: 'day',
  illustrations: 'month',
  documents: null,
  storage: null,
  members: null,
};

export const TOTAL_METRICS = ['documents', 'storage', 'members'] as const;
export type TotalMetric = (typeof TOTAL_METRICS)[number];

export const planLimitsSchema = z
  .object({
    guides_per_month: z.number().int().min(0),
    expert_messages_per_day: z.number().int().min(0),
    manual_searches_per_day: z.number().int().min(0),
    illustrations_per_month: z.number().int().min(0),
    documents_total: z.number().int().min(0),
    storage_mb: z.number().int().min(0),
    members: z.number().int().min(0),
  })
  .strict();

export type PlanLimits = z.infer<typeof planLimitsSchema>;

export const planEntrySchema = z
  .object({
    id: z.enum(PLAN_IDS),
    sort: z.number().int().min(0),
    price: z.null(),
    limits: planLimitsSchema,
  })
  .strict();

export type PlanEntry = z.infer<typeof planEntrySchema>;

export const plansFileSchema = z
  .object({
    version: z.literal(1),
    plans: z.array(planEntrySchema).length(PLAN_IDS.length),
  })
  .strict()
  .superRefine((value, ctx) => {
    const seen = new Set<string>();
    for (const plan of value.plans) {
      if (seen.has(plan.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['plans'],
          message: `Duplicate plan "${plan.id}".`,
        });
      }
      seen.add(plan.id);
    }
    for (const id of PLAN_IDS) {
      if (!seen.has(id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['plans'],
          message: `Plan "${id}" is missing.`,
        });
      }
    }
  });

export type PlansFile = z.infer<typeof plansFileSchema>;

export type PlanTextView = {
  name: string;
  description: string;
  forWhom: string;
};

export type PlanTextsFile = {
  version: 1;
  plans: Record<PlanId, PlanTextView>;
};

export type EntitlementSource = 'own' | 'group';

export type Entitlements = {
  planId: PlanId;
  source: EntitlementSource;
  organizationId?: string;
  limits: PlanLimits;
  unlimited: boolean;
};

export type UsageItem = {
  metric: UsageMetric;
  used: number;
  limit: number;
  resetsAt: string | null;
  /** The person's time zone, in which the period starts again. */
  timeZone?: string;
  unlimited: boolean;
};

export type LimitReachedDetails = {
  metric: UsageMetric;
  limit: number;
  used: number;
  resetsAt: string | null;
  timeZone?: string;
};

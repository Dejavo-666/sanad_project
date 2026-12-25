// Pure guide types and schemas usable in both browser and server; intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type {
  ExperienceLevel,
  LocaleCode,
  RiskLevel,
  TrustLevel,
  UnitsSystem,
} from '@/db/schema';

export type {
  ExperienceLevel,
  LocaleCode,
  RiskLevel,
  TrustLevel,
  UnitsSystem,
};

export const GUIDE_JOB_TYPE = 'guides.generate';
export const GUIDE_RATE_LIMIT = 30;
export const GUIDE_RATE_WINDOW_SECONDS = 60 * 60;
export const GUIDE_PLAN_PURPOSE = 'guide.plan';
export const GUIDE_WRITE_PURPOSE = 'guide.write';
export const GUIDE_REPAIR_PURPOSE = 'guide.repair';

export const GUIDE_STAGE_KEYS = [
  'plan',
  'facts',
  'write',
  'check',
  'save',
] as const;
export type GuideStageKey = (typeof GUIDE_STAGE_KEYS)[number];

export const GUIDE_MIN_STEPS = 4;
export const GUIDE_MAX_STEPS = 25;
export const GUIDE_STEPS_PER_WRITE_CALL = 8;
export const GUIDE_MAX_PLAN_PASSAGES = 12;

export const GUIDE_TOOL_GROUPS = [
  'essential',
  'optional',
  'measuring',
  'specialized',
  'safety',
  'consumable',
] as const;
export type GuideToolGroup = (typeof GUIDE_TOOL_GROUPS)[number];

export const GUIDE_MATERIAL_GROUPS = [
  'material',
  'replacement',
  'additional',
] as const;
export type GuideMaterialGroup = (typeof GUIDE_MATERIAL_GROUPS)[number];

export const GUIDE_STEP_KINDS = [
  'understand',
  'make_safe',
  'prepare',
  'ask',
  'inspect',
  'work',
  'hands_on',
  'disassemble',
  'connect',
  'adjust',
  'test',
  'finish',
] as const;
export type GuideStepKind =
  | (typeof GUIDE_STEP_KINDS)[number]
  | (string & {});

export const PROFESSIONAL_ONLY_STEP_KINDS = [
  'understand',
  'make_safe',
  'prepare',
  'ask',
] as const;
export type ProfessionalOnlyStepKind =
  (typeof PROFESSIONAL_ONLY_STEP_KINDS)[number];

export const TRUST_LEVELS: readonly TrustLevel[] = [
  'manufacturer',
  'standard',
  'expert',
  'user_document',
  'calculated',
  'general_ai',
  'community',
];

export const trustLevelSchema = z.enum([
  'manufacturer',
  'standard',
  'expert',
  'user_document',
  'calculated',
  'general_ai',
  'community',
]);

export const guideOverviewSchema = z.object({
  goal: z.string().default(''),
  finalResult: z.string().default(''),
  howItWorks: z.string().default(''),
  difficulty: z.number().int().min(1).max(5).default(2),
  timeMinutes: z.tuple([z.number(), z.number()]).default([15, 30]),
  experience: z.string().default(''),
  limitations: z.array(z.string()).default([]),
});

export const guideToolSchema = z.object({
  key: z.string().default(''),
  name: z.string().default(''),
  originalName: z.string().optional(),
  group: z.enum(GUIDE_TOOL_GROUPS).default('essential'),
  purpose: z.string().default(''),
  why: z.string().default(''),
  size: z.string().optional(),
  alternatives: z.array(z.string()).default([]),
  buyingTips: z.string().default(''),
});

export const guideMaterialSchema = z.object({
  key: z.string().default(''),
  name: z.string().default(''),
  group: z.enum(GUIDE_MATERIAL_GROUPS).default('material'),
  quantity: z.union([z.string(), z.number()]).default(''),
  unit: z.string().default(''),
  spec: z.string().optional(),
  compatibility: z.string().optional(),
  note: z.string().optional(),
});

export const guidePreparationSchema = z.object({
  workspace: z.array(z.string()).default([]),
  inspect: z.array(z.string()).default([]),
  isolate: z.array(z.string()).default([]),
  precautions: z.array(z.string()).default([]),
  checkBefore: z.array(z.string()).default([]),
  unsuitableIf: z.array(z.string()).default([]),
});

export const guideStepProblemSchema = z.object({
  sign: z.string().default(''),
  cause: z.string().default(''),
  action: z.string().default(''),
  stop: z.boolean().default(false),
});

export const guideStepSchema = z.object({
  key: z.string().default(''),
  title: z.string().default(''),
  goal: z.string().default(''),
  kind: z.string().max(80).optional(),
  toolKeys: z.array(z.string()).default([]),
  materialKeys: z.array(z.string()).default([]),
  instructions: z.array(z.string()).default([]),
  observe: z.string().default(''),
  doneWhen: z.string().default(''),
  mistakes: z.array(z.string()).default([]),
  problems: z.array(guideStepProblemSchema).default([]),
  warnings: z.array(z.string()).default([]),
  photoCheck: z.string().default(''),
  visualHint: z.string().default(''),
  factIds: z.array(z.string()).default([]),
});

export const guideTroubleshootingSchema = z.object({
  problem: z.string().default(''),
  common: z.boolean().default(true),
  signs: z.string().default(''),
  causes: z.array(z.string()).default([]),
  diagnose: z.array(z.string()).default([]),
  fix: z.array(z.string()).default([]),
  replaceWhen: z.string().optional(),
  professionalWhen: z.string().optional(),
});

export const guideChecklistItemSchema = z.object({
  key: z.string().default(''),
  text: z.string().default(''),
});

export const guideFinalCheckSchema = z.object({
  checklist: z.array(guideChecklistItemSchema).default([]),
  tests: z.array(z.string()).default([]),
  expected: z.array(z.string()).default([]),
  wrongSigns: z.array(z.string()).default([]),
  maintenance: z.array(z.string()).default([]),
  professionalInspection: z.string().optional(),
});

export const guideEmergencySchema = z.object({
  stopSigns: z.array(z.string()).default([]),
  actions: z.array(z.string()).default([]),
});

export const guideSourceSchema = z.object({
  documentId: z.string(),
  title: z.string().default(''),
  pages: z.string().default(''),
  trust: trustLevelSchema.default('general_ai'),
});

export const guideContentSchema = z.object({
  overview: guideOverviewSchema,
  tools: z.array(guideToolSchema).default([]),
  materials: z.array(guideMaterialSchema).default([]),
  preparation: guidePreparationSchema,
  steps: z.array(guideStepSchema).default([]),
  troubleshooting: z.array(guideTroubleshootingSchema).default([]),
  finalCheck: guideFinalCheckSchema,
  emergency: guideEmergencySchema,
  sources: z.array(guideSourceSchema).default([]),
});

export type GuideOverview = z.infer<typeof guideOverviewSchema>;
export type GuideTool = z.infer<typeof guideToolSchema>;
export type GuideMaterial = z.infer<typeof guideMaterialSchema>;
export type GuidePreparation = z.infer<typeof guidePreparationSchema>;
export type GuideStepProblem = z.infer<typeof guideStepProblemSchema>;
export type GuideStep = z.infer<typeof guideStepSchema>;
export type GuideTroubleshooting = z.infer<typeof guideTroubleshootingSchema>;
export type GuideChecklistItem = z.infer<typeof guideChecklistItemSchema>;
export type GuideFinalCheck = z.infer<typeof guideFinalCheckSchema>;
export type GuideEmergency = z.infer<typeof guideEmergencySchema>;
export type GuideSource = z.infer<typeof guideSourceSchema>;
export type GuideContent = z.infer<typeof guideContentSchema>;

export const guideWriteResponseSchema = guideContentSchema.partial();

export const guidePlanStepSchema = z.object({
  title: z.string().default(''),
  goal: z.string().default(''),
  components: z.array(z.string()).optional(),
  componentsTouched: z.array(z.string()).optional(),
  components_touched: z.array(z.string()).optional(),
});

export const guidePlanToolSchema = z.object({
  name: z.string().default(''),
  purpose: z.string().default(''),
});

export const guidePlanSchema = z.object({
  steps: z.array(guidePlanStepSchema).default([]),
  topics: z.array(z.string()).default([]),
  tools: z
    .union([
      z.array(z.union([z.string(), guidePlanToolSchema])),
      z.record(
        z.string(),
        z.union([z.string(), z.array(z.string())]),
      ),
    ])
    .optional(),
});

export type GuidePlanStep = {
  title: string;
  goal: string;
  componentsTouched: string[];
};
export type GuidePlanTool = {
  name: string;
  purpose: string;
};
export type GuidePlan = {
  steps: GuidePlanStep[];
  topics: string[];
  tools: GuidePlanTool[];
};

const repairFieldSchema = z.object({
  path: z.string().optional(),
  field: z.string().optional(),
  key: z.string().optional(),
  location: z.string().optional(),
  target: z.string().optional(),
  text: z.string().optional(),
  value: z.union([z.string(), z.array(z.string())]).optional(),
  content: z.string().optional(),
  replacement: z.union([z.string(), z.array(z.string())]).optional(),
  newText: z.string().optional(),
  fixed: z.string().optional(),
});

const repairFieldsListSchema = z.union([
  z.array(repairFieldSchema),
  z.record(
    z.string(),
    z.union([z.string(), z.array(z.string())]),
  ),
]);

export const guideRepairResponseSchema = z.union([
  z.object({
    fields: repairFieldsListSchema.optional(),
    repairs: repairFieldsListSchema.optional(),
    patches: repairFieldsListSchema.optional(),
    replacements: repairFieldsListSchema.optional(),
    edits: repairFieldsListSchema.optional(),
    items: repairFieldsListSchema.optional(),
  }),
  z.array(repairFieldSchema),
  z.record(
    z.string(),
    z.union([z.string(), z.array(z.string())]),
  ),
]);

export type GuideRepairField = z.infer<typeof repairFieldSchema>;
export type GuideRepairResponse = z.infer<typeof guideRepairResponseSchema>;

export const guideJobPayloadSchema = z.object({
  projectId: z.string().trim().min(1).max(200),
  fresh: z.boolean().optional(),
  resumeGuideId: z.string().trim().min(1).max(200).optional(),
});

export type GuideJobPayload = z.infer<typeof guideJobPayloadSchema>;

export const guideRequestOptionsSchema = z
  .object({
    fresh: z.boolean().optional(),
  })
  .strict()
  .optional();

export type GuideFactTokenView = {
  id: string;
  name: string;
  value: string | number;
  unit?: string | null;
  trust?: TrustLevel;
  verified?: boolean;
  quote?: string;
  documentId?: string | null;
  page?: number | null;
  documentTitle?: string | null;
  documentUrl?: string | null;
  conflict?: boolean;
  conflictWith?: string[];
  conflictValues?: string[];
};

export type GuideCheckIssue = {
  code: string;
  path: string;
  message: string;
  ref?: string;
};

export type GuideReferenceCheckResult = {
  ok: boolean;
  issues: GuideCheckIssue[];
  failedStepCount: boolean;
  duplicateStepKeys: string[];
  unusedToolKeys: string[];
  unknownToolKeys: string[];
  unknownMaterialKeys: string[];
  unknownFactIds: string[];
  invalidFactTokens: Array<{ path: string; factId: string }>;
};

export type GuideCheckCounts = {
  steps: number;
  tools: number;
  materials: number;
  troubleshooting: number;
  commonTroubleshooting: number;
  uncommonTroubleshooting: number;
  checklist: number;
  finalTests: number;
  sources: number;
  documents: number;
  maskedFields: number;
  missingValues: number;
  repairs: number;
  vagueFields: number;
};

export type GuideChecksResult = {
  ok: boolean;
  valid: boolean;
  passed: boolean;
  counts: GuideCheckCounts;
  stepCount: number;
  toolCount: number;
  materialCount: number;
  troubleshootingCount: number;
  maskedFields: string[];
  masked: Array<{ path: string; hits: Array<{ text: string; value: string; unit: string; kind: string }> }>;
  missingValues: string[];
  documentsUsed: string[];
  documents: Array<{ id: string; title: string; pages: string; trust: TrustLevel }>;
  repairAttempts: number;
  repairedFields: string[];
  vagueFields: string[];
  vagueFieldsBefore: string[];
  referenceErrors: GuideCheckIssue[];
  unresolvedReferenceErrors: GuideCheckIssue[];
  safety: {
    insertedIsolationStep: boolean;
    removedHandsOnSteps: string[];
    professionalOnlyFallback: boolean;
  };
  reusedFrom?: { fixId: string; label: 'same_model' | 'same_type' };
  reuseFailed?: boolean;
  reuseFailedReason?: string;
  failedStage?: string;
  failedPart?: string;
  errorCode?: string;
  resume?: GuideResumeState;
};

export type GuideResumeState = {
  /** Fingerprint of the job these parts were written for (RiskAssessment.basis). */
  riskBasis?: string;
  plan?: GuidePlan;
  planPassages?: GuidePlanPassage[];
  reuseAttempted?: boolean;
  reuseFailed?: boolean;
  reuseFailedReason?: string;
  factsDone?: boolean;
  partA?: {
    overview: GuideOverview;
    preparation: GuidePreparation;
    emergency: GuideEmergency;
  };
  partB?: {
    tools: GuideTool[];
    materials: GuideMaterial[];
  };
  stepBatches?: Record<string, GuideStep[]>;
  partD?: {
    troubleshooting: GuideTroubleshooting[];
    finalCheck: GuideFinalCheck;
  };
};

export type GuidePlanPassage = {
  documentId: string;
  title: string;
  sourceType: 'manufacturer' | 'standard' | 'professional' | 'user';
  pageFrom: number;
  pageTo: number;
  section: string | null;
  text: string;
  score: number;
};

export type GuideView = {
  id: string;
  projectId: string;
  version: number;
  locale: LocaleCode;
  content: GuideContent;
  riskLevel: RiskLevel;
  status: 'draft' | 'ready' | 'failed';
  trust: TrustLevel;
  checks: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type GuideState = {
  guide: GuideView | null;
  activeGuide: GuideView | null;
  latest: GuideView | null;
  guides: GuideView[];
};

export type GuideProjectContext = {
  id: string;
  userId: string;
  title: string;
  goal: string | null;
  kind: 'repair' | 'build' | 'install' | 'maintain' | 'grow' | 'create';
  categorySlug: string | null;
  status: string;
  activeGuideId: string | null;
};

export function normalizeGuideStepKind(value: string | undefined | null): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (!normalized) {
    return null;
  }
  if (normalized === 'makesafe' || normalized === 'make_safe' || normalized === 'safety') {
    return 'make_safe';
  }
  if (normalized === 'hands_on' || normalized === 'handson' || normalized === 'do' || normalized === 'perform') {
    return 'hands_on';
  }
  return normalized;
}

export function isProfessionalOnlyStepKind(kind: string | null | undefined): boolean {
  const normalized = normalizeGuideStepKind(kind);
  return Boolean(
    normalized &&
      (PROFESSIONAL_ONLY_STEP_KINDS as readonly string[]).includes(normalized),
  );
}

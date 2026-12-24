// Pure record types and schemas usable in both browser and server; intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type {
  LocaleCode,
  ProjectKind,
  TrustLevel,
} from '@/db/schema';

export const RECORD_OUTCOMES = [
  'solved',
  'partly',
  'not_solved',
  'handed_to_professional',
] as const;
export type RecordOutcome = (typeof RECORD_OUTCOMES)[number];

export const FINAL_TEST_STATUSES = ['passed', 'failed', 'not_done'] as const;
export type FinalTestStatus = (typeof FINAL_TEST_STATUSES)[number];

export const PHOTO_ROLES = ['before', 'during', 'after'] as const;
export type PhotoRole = (typeof PHOTO_ROLES)[number];

export const RECORDS_SUMMARISE_JOB = 'records.summarise';
export const RECORDS_SUMMARISE_PURPOSE = 'records.summarise';
// One saved or edited record makes up to three small AI calls.
export const RECORD_SUMMARY_RATE_LIMIT = 90;
export const RECORD_SUMMARY_RATE_WINDOW_SECONDS = 60 * 60;
export const RECORDS_SEARCH_PURPOSE = 'records.search';
export const RECORDS_MAINTENANCE_EVENT = 'maintenance_reminder';
export const RECORDS_HIDDEN_EVENT = 'records.hidden';

export const RECORD_SOURCE_NAMES = {
  yourRecords: 'Your records',
  verifiedCommunity: 'Verified community',
  generalKnowledge: 'General knowledge',
  manufacturerDocuments: 'Manufacturer documents',
} as const;

export const RECORD_SOURCES = RECORD_SOURCE_NAMES;

export const USER_HISTORY_UNVERIFIED_LABEL = 'user history, unverified';

export const PROFESSIONAL_INSPECTION_STATUSES = ['done', 'not_yet'] as const;
export type ProfessionalInspectionStatus =
  (typeof PROFESSIONAL_INSPECTION_STATUSES)[number];

export type SummaryPart = {
  key?: string;
  name: string;
  quantity?: string;
  unit?: string;
  spec?: string | null;
  compatibility?: string | null;
  note?: string | null;
};

export type SummaryTool = {
  key?: string;
  name: string;
  purpose?: string | null;
  size?: string | null;
  group?: string | null;
};

export type SummaryStepDone = {
  stepKey: string;
  title: string;
  note: string | null;
  completedAt: string | null;
};

export type FinalCheckChecklistAnswer = {
  key: string;
  text: string;
  checked: boolean;
};

export type FinalCheckTestResult = {
  index: number;
  test: string;
  expected: string | null;
  status: FinalTestStatus;
  note: string | null;
};

export type ProfessionalInspectionView = {
  text: string | null;
  status: ProfessionalInspectionStatus;
  doneBy: string | null;
  date: string | null;
};

export type MaintenanceReminderView = {
  itemKey: string;
  text: string;
  dueDate: string;
};

export type RecordPhotoRoleMap = Record<string, PhotoRole>;

export type RecordSourceDocument = {
  documentId: string;
  title: string;
  pages: string;
  trust: TrustLevel;
};

export type RecordSourceGroups = {
  yourRecords: string[];
  verifiedCommunity: string[];
  generalKnowledge: string[];
  manufacturerDocuments: RecordSourceDocument[];
};

export type RecordSummary = {
  version: 1;
  title: string;
  goal: string | null;
  kind: ProjectKind;
  category: string | null;
  categorySlug: string | null;
  itemType: string | null;
  manufacturer: string | null;
  model: string | null;
  engineCode: string | null;
  components: string[];
  symptoms: string[];
  sentences: string[];
  cause: string | null;
  solution: string | null;
  problems: string[];
  partsUsed: string[];
  toolsUsed: string[];
  parts: SummaryPart[];
  tools: SummaryTool[];
  stepsDone: SummaryStepDone[];
  outcome: RecordOutcome;
  rating: number | null;
  notes: string | null;
  dates: {
    createdAt: string | null;
    updatedAt: string | null;
    completedAt: string | null;
  };
  createdAt: string | null;
  updatedAt: string | null;
  completedAt: string | null;
  finalCheck: {
    checklist: FinalCheckChecklistAnswer[];
    tests: FinalCheckTestResult[];
    wrongSigns: string[];
    wrongSignsChecked: boolean | null;
    maintenance: string[];
    failedTests: string[];
    allAnswered: boolean;
  };
  professionalInspection: ProfessionalInspectionView;
  maintenanceReminders: MaintenanceReminderView[];
  photoRoles: RecordPhotoRoleMap;
  photos: {
    before: string[];
    during: string[];
    after: string[];
  };
  sources: RecordSourceGroups;
  edited?: boolean;
  editedFields?: string[];
  hidden?: boolean;
};

export type ProjectRecordView = {
  id: string;
  projectId: string;
  userId: string;
  hidden: boolean;
  summary: RecordSummary;
  createdAt: string;
  updatedAt: string;
};

export type SimilarProductInput = {
  itemType?: string | null;
  type?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  engineCode?: string | null;
  [key: string]: unknown;
};

export type SimilarQuery = {
  text: string;
  product?: SimilarProductInput | null;
  categorySlug?: string | null;
};

export type SimilarPhoto = {
  id: string;
  name: string;
  url: string;
  thumbUrl: string | null;
  role: PhotoRole | null;
};

export type SimilarMatch = {
  source: 'own' | 'community';
  id: string;
  recordId: string | null;
  projectId: string | null;
  providerKey?: string;
  fixId?: string;
  title: string;
  fault: string;
  cause: string | null;
  solution: string | null;
  symptoms: string[];
  parts: SummaryPart[];
  tools: SummaryTool[];
  problems: string[];
  outcome: string;
  rating: number | null;
  date: string;
  completedAt: string | null;
  score: number;
  meaningScore: number;
  wordsScore: number;
  productScore: number;
  model: string | null;
  manufacturer: string | null;
  itemType: string | null;
  categorySlug: string | null;
  youRepairedBefore: boolean;
  didNotWork: boolean;
  label?: 'you_repaired_before' | 'did_not_help_last_time' | null;
  photos: SimilarPhoto[];
  sentences: string[];
  summary: RecordSummary | null;
};

export type SimilarSearchResult = SimilarMatch[] & {
  own: SimilarMatch[];
  community: SimilarMatch[];
  results: SimilarMatch[];
};

export type CompleteProjectOptions = {
  db?: unknown;
  storage?: unknown;
  ai?: unknown;
  now?: Date;
};

export type CompleteProjectInput = {
  outcome: RecordOutcome;
  rating?: number | null;
  notes?: string | null;
  problems?: unknown[];
  partsUsed?: unknown[];
  toolsUsed?: unknown[];
  finalCheck?: unknown;
  finalChecks?: unknown;
  checks?: unknown;
  finalTests?: unknown[];
  tests?: unknown[];
  testResults?: unknown[];
  checklist?: unknown;
  finalChecklist?: unknown;
  photoRoles?: unknown;
  photos?: unknown;
  maintenanceReminders?: unknown[];
  professionalInspection?: unknown;
  abandoned?: boolean;
  failedTest?: boolean;
  hasFailedTest?: boolean;
};

const textOrDetailObjectSchema = z.union([
  z.string().trim().min(1).max(2000),
  z
    .object({
      key: z.string().trim().max(200).optional(),
      id: z.string().trim().max(200).optional(),
      name: z.string().trim().max(500).optional(),
      text: z.string().trim().max(2000).optional(),
      problem: z.string().trim().max(2000).optional(),
      symptom: z.string().trim().max(2000).optional(),
      sign: z.string().trim().max(2000).optional(),
      cause: z.string().trim().max(2000).optional(),
      solution: z.string().trim().max(2000).optional(),
      fix: z.string().trim().max(2000).optional(),
      action: z.string().trim().max(2000).optional(),
      spec: z.string().trim().max(1000).optional(),
      specification: z.string().trim().max(1000).optional(),
      quantity: z.union([z.string(), z.number()]).optional(),
      unit: z.string().trim().max(100).optional(),
      compatibility: z.string().trim().max(1000).optional(),
      note: z.string().trim().max(1000).optional(),
      purpose: z.string().trim().max(1000).optional(),
      size: z.string().trim().max(200).optional(),
      group: z.string().trim().max(100).optional(),
    })
    .passthrough(),
]);

const testStatusValueSchema = z.enum([
  'passed',
  'failed',
  'not_done',
  'notDone',
  'not-done',
  'todo',
  'unanswered',
  'skipped',
]);

const finalCheckTestSchema = z.union([
  z
    .object({
      index: z.number().int().min(0).max(500).optional(),
      testIndex: z.number().int().min(0).max(500).optional(),
      key: z.string().trim().max(200).optional(),
      test: z.string().trim().max(2000).optional(),
      text: z.string().trim().max(2000).optional(),
      status: testStatusValueSchema.optional(),
      result: testStatusValueSchema.optional(),
      passed: z.boolean().optional(),
      failed: z.boolean().optional(),
      note: z.string().trim().max(1000).optional(),
    })
    .passthrough(),
  testStatusValueSchema,
  z.string().trim().max(200),
]);

const checklistAnswerSchema = z.union([
  z
    .object({
      key: z.string().trim().max(200).optional(),
      id: z.string().trim().max(200).optional(),
      text: z.string().trim().max(2000).optional(),
      checked: z.boolean().optional(),
      answered: z.boolean().optional(),
      status: z.string().trim().max(50).optional(),
    })
    .passthrough(),
  z.string().trim().max(200),
]);

const finalCheckTestsInputSchema = z.union([
  z.array(finalCheckTestSchema).max(100),
  z.record(z.string(), z.unknown()),
]);

export const finalCheckInputSchema = z
  .object({
    checklist: z
      .union([
        z.array(checklistAnswerSchema).max(100),
        z.record(z.string(), z.union([z.boolean(), z.string().max(50)])),
      ])
      .optional(),
    tests: finalCheckTestsInputSchema.optional(),
    testResults: finalCheckTestsInputSchema.optional(),
    wrongSigns: z.array(z.string().max(1000)).max(50).optional(),
    wrongSignsChecked: z.boolean().optional(),
    maintenance: z.array(z.string().max(1000)).max(50).optional(),
    professionalInspection: z.unknown().optional(),
  })
  .passthrough();

export const professionalInspectionInputSchema = z.union([
  z
    .object({
      status: z.enum(['done', 'not_yet']).optional(),
      done: z.boolean().optional(),
      doneBy: z.string().trim().max(200).nullable().optional(),
      name: z.string().trim().max(200).nullable().optional(),
      date: z.string().trim().max(100).nullable().optional(),
      inspectedAt: z.string().trim().max(100).nullable().optional(),
      notYet: z.boolean().optional(),
    })
    .passthrough(),
  z.string().trim().max(500),
  z.boolean(),
]);

export const photoRoleEntrySchema = z.union([
  z
    .object({
      uploadId: z.string().trim().min(1).max(200),
      id: z.string().trim().min(1).max(200).optional(),
      role: z.enum(PHOTO_ROLES),
    })
    .passthrough(),
  z.object({
    uploadId: z.string().trim().min(1).max(200),
    id: z.string().trim().min(1).max(200).optional(),
    phase: z.enum(PHOTO_ROLES),
  }).passthrough(),
]);

export const maintenanceReminderInputSchema = z
  .object({
    itemKey: z.string().trim().min(1).max(200),
    key: z.string().trim().min(1).max(200).optional(),
    text: z.string().trim().min(1).max(500),
    dueDate: z.string().trim().min(1).max(40),
    date: z.string().trim().min(1).max(40).optional(),
  })
  .passthrough();

export const completeProjectBodySchema = z
  .object({
    outcome: z.enum(RECORD_OUTCOMES),
    rating: z.number().int().min(1).max(5).nullable().optional(),
    notes: z.string().max(5000).nullable().optional(),
    problems: z.array(textOrDetailObjectSchema).max(100).optional(),
    partsUsed: z.array(textOrDetailObjectSchema).max(100).optional(),
    toolsUsed: z.array(textOrDetailObjectSchema).max(100).optional(),
    finalCheck: finalCheckInputSchema.optional(),
    finalChecks: finalCheckInputSchema.optional(),
    checks: finalCheckInputSchema.optional(),
    finalTests: finalCheckTestsInputSchema.optional(),
    tests: finalCheckTestsInputSchema.optional(),
    testResults: finalCheckTestsInputSchema.optional(),
    checklist: z
      .union([
        z.array(checklistAnswerSchema).max(100),
        z.record(z.string(), z.union([z.boolean(), z.string().max(50)])),
      ])
      .optional(),
    finalChecklist: z
      .union([
        z.array(checklistAnswerSchema).max(100),
        z.record(z.string(), z.union([z.boolean(), z.string().max(50)])),
      ])
      .optional(),
    photoRoles: z
      .union([
        z.array(photoRoleEntrySchema).max(100),
        z.record(z.string(), z.unknown()),
      ])
      .optional(),
    photos: z
      .union([
        z.array(photoRoleEntrySchema).max(100),
        z.record(z.string(), z.unknown()),
      ])
      .optional(),
    maintenanceReminders: z
      .array(maintenanceReminderInputSchema)
      .max(100)
      .optional(),
    professionalInspection: professionalInspectionInputSchema
      .nullable()
      .optional(),
    abandoned: z.boolean().optional(),
    failedTest: z.boolean().optional(),
    hasFailedTest: z.boolean().optional(),
  })
  .strict();

export type CompleteProjectBody = z.infer<typeof completeProjectBodySchema>;

export const recordUpdateBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    cause: z.string().trim().max(2000).nullable().optional(),
    solution: z.string().trim().max(2000).nullable().optional(),
    notes: z.string().trim().max(5000).nullable().optional(),
    symptoms: z.array(z.string().trim().min(1).max(500)).max(50).optional(),
    problems: z.array(textOrDetailObjectSchema).max(100).optional(),
    parts: z.array(textOrDetailObjectSchema).max(100).optional(),
    partsUsed: z.array(textOrDetailObjectSchema).max(100).optional(),
    tools: z.array(textOrDetailObjectSchema).max(100).optional(),
    toolsUsed: z.array(textOrDetailObjectSchema).max(100).optional(),
    outcome: z.enum(RECORD_OUTCOMES).optional(),
    rating: z.number().int().min(1).max(5).nullable().optional(),
    hidden: z.boolean().optional(),
    professionalInspection: professionalInspectionInputSchema
      .nullable()
      .optional(),
    photoRoles: z
      .union([
        z.array(photoRoleEntrySchema).max(100),
        z.record(z.string(), z.unknown()),
      ])
      .optional(),
  })
  .strict();

export type RecordUpdateBody = z.infer<typeof recordUpdateBodySchema>;

export const maintenanceReminderPutBodySchema = z
  .object({
    itemKey: z.string().trim().min(1).max(200),
    text: z.string().trim().min(1).max(500),
    dueDate: z.string().trim().max(40).nullable(),
  })
  .strict();

export const similarBodySchema = z
  .object({
    text: z.string().trim().min(1).max(5000),
    product: z
      .object({
        itemType: z.string().trim().max(500).nullable().optional(),
        type: z.string().trim().max(500).nullable().optional(),
        manufacturer: z.string().trim().max(500).nullable().optional(),
        model: z.string().trim().max(500).nullable().optional(),
        engineCode: z.string().trim().max(500).nullable().optional(),
      })
      .passthrough()
      .nullable()
      .optional(),
    categorySlug: z.string().trim().max(100).nullable().optional(),
    excludeProjectId: z.string().trim().min(1).max(200).nullable().optional(),
  })
  .strict();

export const recordSummaryAiSchema = z.object({
  sentences: z.array(z.string().max(800)).max(4).optional(),
  summary: z.string().max(1600).optional(),
  sentence1: z.string().max(800).optional(),
  sentence2: z.string().max(800).optional(),
  text: z.string().max(1600).optional(),
  symptoms: z.array(z.string().max(500)).max(30).optional(),
});

export type RecordSummaryAiResult = z.infer<typeof recordSummaryAiSchema>;

export const recordSummaryJobPayloadSchema = z
  .object({
    projectId: z.string().trim().min(1).max(200),
    reason: z.string().trim().max(80).optional(),
  })
  .strict();

export type RecordSummaryJobPayload = z.infer<
  typeof recordSummaryJobPayloadSchema
>;

export const startFromRecordBodySchema = z
  .object({
    goal: z.string().trim().min(1).max(5000).optional(),
    text: z.string().trim().min(1).max(5000).optional(),
    title: z.string().trim().min(1).max(200).optional(),
    kind: z
      .enum(['repair', 'build', 'install', 'maintain', 'grow', 'create'])
      .optional(),
  })
  .strict()
  .optional();

export type SimilarProviderResult = {
  id?: string;
  providerKey?: string;
  fixId?: string;
  projectId?: string | null;
  title?: string | null;
  fault?: string | null;
  cause?: string | null;
  solution?: string | null;
  symptoms?: string[];
  parts?: SummaryPart[];
  tools?: SummaryTool[];
  problems?: string[];
  outcome?: string;
  rating?: number | null;
  date?: string;
  completedAt?: string | null;
  score?: number;
  photos?: SimilarPhoto[];
  sentences?: string[];
  description?: string | null;
  categorySlug?: string | null;
  model?: string | null;
  manufacturer?: string | null;
  itemType?: string | null;
};

export type SimilarProvider = (
  userId: string,
  query: SimilarQuery,
  opts: {
    db: import('@/db/client').Db;
    limit: number;
    excludeProjectId?: string | null;
  },
) => Promise<SimilarProviderResult[]>;

export type LocaleCodeRef = LocaleCode;

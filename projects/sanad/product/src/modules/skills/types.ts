// Pure skill profile, practical assessment and achievement types and schemas.
// Safe to import from server and client code; this file omits 'server-only'.
import { z } from '@/lib/zod';
import type {
  AchievementKind,
  LocaleCode,
  LocalizedText,
  PracticalReviewDecision,
  PracticalSubmissionStatus,
  UserRole,
} from '@/db/schema';

export type { PracticalReviewDecision, PracticalSubmissionStatus, UserRole };

export const SKILL_LEVELS = [
  'not_started',
  'beginner',
  'developing',
  'intermediate',
  'advanced',
] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const SKILL_LEVEL_RANK: Record<SkillLevel, number> = {
  not_started: 0,
  beginner: 1,
  developing: 2,
  intermediate: 3,
  advanced: 4,
};

export const MARKING_RESULTS = ['met', 'not_met', 'cannot_see'] as const;
export type MarkingResult = (typeof MARKING_RESULTS)[number];

export type PracticalMarking = {
  index: number;
  result: MarkingResult;
};

export const PUBLIC_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const PUBLIC_CODE_LENGTH = 12;
export const PUBLIC_CODE_ALPHABET_SET = new Set(
  PUBLIC_CODE_ALPHABET.split(''),
);

export const SKILLS_PRECHECK_JOB = 'skills.precheck';
export const SKILLS_PRECHECK_PURPOSE = 'skills.precheck';
export const SKILLS_PRECHECK_RATE_LIMIT = 30;
export const SKILLS_PRECHECK_RATE_WINDOW_SECONDS = 60 * 60;

export const SKILLS_SUBMIT_RATE_LIMIT = 10;
export const SKILLS_SUBMIT_WINDOW_SECONDS = 24 * 60 * 60;
export const SKILLS_VERIFY_RATE_LIMIT = 30;
export const SKILLS_VERIFY_WINDOW_SECONDS = 60;

export const MIN_EVIDENCE_PHOTOS = 2;
export const MAX_EVIDENCE_PHOTOS = 10;
export const MIN_FEEDBACK_LENGTH = 10;

export const practicalSubmissionStatuses = [
  'submitted',
  'approved',
  'returned',
  'withdrawn',
] as const satisfies readonly PracticalSubmissionStatus[];

const trimmedText = z.string().trim().min(1);

export const practicalSubmitSchema = z.object({
  uploadIds: z.array(trimmedText).min(1).max(MAX_EVIDENCE_PHOTOS),
  notes: z.string().max(5000).optional(),
  description: z.string().max(5000).optional(),
  projectId: z.string().trim().min(1).nullable().optional(),
  ownWorkConfirmed: z.boolean().optional(),
  ownWork: z.boolean().optional(),
  locale: z.enum(['en', 'ar']).optional(),
});
export type PracticalSubmitInput = z.infer<typeof practicalSubmitSchema>;

export const markingEntrySchema = z.object({
  index: z.number().int().min(0),
  result: z.enum(MARKING_RESULTS),
});
export type MarkingEntryInput = z.infer<typeof markingEntrySchema>;

export const reviewDecisionSchema = z.object({
  decision: z.enum(['approved', 'returned']),
  marking: z.array(markingEntrySchema).max(50).optional(),
  feedback: z.string().max(4000).nullable().optional(),
});
export type ReviewDecisionInput = z.infer<typeof reviewDecisionSchema>;

export const reviewWithdrawSchema = z.object({
  reason: z.string().max(4000).optional(),
  feedback: z.string().max(4000).optional(),
});
export type ReviewWithdrawInput = z.infer<typeof reviewWithdrawSchema>;

export const achievementVisibilitySchema = z.object({
  id: z.string().trim().min(1).optional(),
  code: z.string().trim().min(1).optional(),
  public: z.boolean().optional(),
  isPublic: z.boolean().optional(),
});
export type AchievementVisibilityInput = z.infer<
  typeof achievementVisibilitySchema
>;

export const skillsPrecheckJobPayloadSchema = z.object({
  submissionId: z.string().trim().min(1),
});
export type SkillsPrecheckJobPayload = z.infer<
  typeof skillsPrecheckJobPayloadSchema
>;

export const skillsPrecheckSchema = z.object({
  summary: z.string().min(1),
  visibleEvidence: z.array(z.string().min(1)),
  markingPoints: z.array(
    z.object({
      index: z.number().int().min(0),
      visible: z.boolean(),
      note: z.string(),
    }),
  ),
  doubts: z.array(z.string()),
  hazards: z.array(z.string()),
});
export type SkillsPrecheck = z.infer<typeof skillsPrecheckSchema>;

export type ModuleSummary = {
  courseId: string;
  slug: string;
  level: number;
  title: LocalizedText;
  completedAt?: string | null;
};

export type MissingRequirement = {
  key:
    | 'level'
    | 'module'
    | 'module_not_written'
    | 'finish_lessons'
    | 'start_project'
    | 'complete_project'
    | 'solved_project'
    | 'approved_practical'
    | 'practical_level2'
    | 'reviewers';
  categorySlug: string;
  categoryName: LocalizedText;
  count?: number;
  level?: number;
  moduleSlug?: string;
  moduleTitle?: LocalizedText;
  href: string;
};

export type ApprovedTaskSummary = {
  submissionId: string;
  taskId: string;
  title: LocalizedText;
  level: number;
  field: string;
  approvedAt: string | null;
  reviewerIds: string[];
  publicCode: string | null;
  achievementId: string | null;
};

export type SkillCompetency = {
  demonstrated: boolean;
  tasks: ApprovedTaskSummary[];
  requiredApprovedTasks: number;
  requiredLevel2Task: boolean;
  requiredReviewers: number;
  distinctReviewers: number;
  hasLevel2OrAbove: boolean;
  missing: MissingRequirement[];
};

export type SkillNextStep = {
  targetKind: 'level' | 'competency' | 'none';
  targetLevel: SkillLevel | null;
  missing: MissingRequirement[];
  href: string | null;
};

export type SkillCategoryProfile = {
  slug: string;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
  level: SkillLevel;
  levelsDone: Record<'1' | '2' | '3' | '4', boolean>;
  modules: Array<{
    courseId: string;
    slug: string;
    level: number;
    title: LocalizedText;
    finished: boolean;
    testedOut: boolean;
    writtenLessons: number;
    finishedLessons: number;
    totalLessons: number;
  }>;
  finishedModules: ModuleSummary[];
  testedOutModules: ModuleSummary[];
  projects: {
    started: number;
    completed: number;
    solved: number;
  };
  approvedTasks: ApprovedTaskSummary[];
  competency: SkillCompetency;
  nextStep: SkillNextStep;
  isPublic: boolean;
};

export type AchievementView = {
  id: string;
  kind: AchievementKind;
  refId: string;
  publicCode: string | null;
  publicCodeFormatted: string | null;
  public: boolean;
  revokedAt: string | null;
  data: Record<string, unknown>;
  createdAt: string;
  title: LocalizedText;
  courseStatus: 'finished' | 'tested_out' | null;
  level: number | null;
  field: string | null;
  taskId: string | null;
  reviewerCount: number;
};

export type SkillProfile = {
  userId: string;
  categories: SkillCategoryProfile[];
  experience: {
    startedProjects: number;
    completedProjects: number;
    solvedProjects: number;
    daysWorked: number;
  };
  achievements: AchievementView[];
};

/** A task on a public profile: reviewer count only, never reviewer ids. */
export type PublicApprovedTask = Omit<ApprovedTaskSummary, 'reviewerIds'> & {
  reviewerCount: number;
};

/** Competency counted on public, unrevoked tasks only; no owner guidance. */
export type PublicSkillCompetency = Omit<SkillCompetency, 'tasks' | 'missing'> & {
  tasks: PublicApprovedTask[];
};

export type PublicSkillCategory = Omit<
  SkillCategoryProfile,
  'approvedTasks' | 'competency' | 'nextStep'
> & {
  approvedTasks: PublicApprovedTask[];
  competency: PublicSkillCompetency;
};

export type PublicSkillsResult = {
  categories: PublicSkillCategory[];
  experience: SkillProfile['experience'];
};

export type PracticalSubmissionView = {
  id: string;
  taskId: string;
  status: PracticalSubmissionStatus;
  uploadIds: string[];
  notes: string | null;
  projectId: string | null;
  feedback: string | null;
  locale: LocaleCode;
  ownWorkConfirmedAt: string;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LocalizedList = {
  en: string[];
  ar: string[];
};

export type PracticalTaskView = {
  id: string;
  field: string;
  level: number;
  moduleSlug: string;
  courseSlug: string;
  title: LocalizedText;
  description: LocalizedText | null;
  instructions: LocalizedList;
  requiredPhotos: LocalizedList | null;
  markingList: LocalizedList;
};

export type ReviewUploadView = {
  id: string;
  kind: string;
  mime: string;
  originalName: string;
  url: string;
  thumbUrl: string | null;
  width: number | null;
  height: number | null;
  durationS: number | null;
};

export type ReviewDecisionView = {
  id: string;
  decision: PracticalReviewDecision;
  marking: PracticalMarking[];
  feedback: string | null;
  createdAt: string;
};

export type ReviewSubmissionView = {
  id: string;
  taskId: string;
  taskTitle: LocalizedText;
  taskDescription: LocalizedText | null;
  markingList: LocalizedList;
  status: PracticalSubmissionStatus;
  locale: LocaleCode;
  learnerName: string;
  notes: string | null;
  uploadIds: string[];
  uploads: ReviewUploadView[];
  projectId: string | null;
  projectTitle: string | null;
  feedback: string | null;
  precheck: SkillsPrecheck | null;
  ownWorkConfirmedAt: string;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
  decisions: ReviewDecisionView[];
};

export type ReviewQueueItem = ReviewSubmissionView;

export type ReviewQueue = {
  items: ReviewQueueItem[];
};

export type PublicCertificateView = {
  id: string;
  code: string;
  codeFormatted: string;
  kind: AchievementKind;
  kindKey:
    | 'course_finished'
    | 'course_tested_out'
    | 'skill'
    | 'practical'
    | 'lesson'
    | 'certificate';
  title: string;
  titleLocalized: LocalizedText;
  holderName: string;
  date: string;
  reviewerCount: number;
  statement: string;
  public: boolean;
  revokedAt: string | null;
};

export type LearningRecordView = {
  holderName: string;
  achievements: AchievementView[];
  modulesFinished: AchievementView[];
  modulesTestedOut: AchievementView[];
  levelsDone: AchievementView[];
  practicalsApproved: AchievementView[];
  practicalsWithdrawn: AchievementView[];
  statement: string;
};

export type SkillProjectChoice = {
  id: string;
  title: string;
};

import { z } from '@/lib/zod';
import type { LocalizedText, ProjectKind, ProjectStatus } from '@/db/schema';
import type { Upload } from '@/modules/uploads/types';

export const PROJECT_KINDS = [
  'repair',
  'build',
  'install',
  'maintain',
  'grow',
  'create',
] as const satisfies readonly ProjectKind[];

export const PROJECT_STATUSES = [
  'draft',
  'identifying',
  'ready',
  'active',
  'paused',
  'completed',
  'abandoned',
] as const satisfies readonly ProjectStatus[];

/**
 * Fixed status transition table. Anything outside this table is refused with
 * `conflict` by the service.
 */
export const PROJECT_STATUS_TRANSITIONS: Record<
  ProjectStatus,
  readonly ProjectStatus[]
> = {
  draft: ['identifying', 'ready'],
  identifying: ['ready', 'draft'],
  ready: ['active'],
  active: ['paused', 'completed', 'abandoned'],
  paused: ['active', 'abandoned'],
  completed: ['active'],
  abandoned: ['active'],
};

export function getAllowedStatusTransitions(
  from: ProjectStatus,
): readonly ProjectStatus[] {
  return PROJECT_STATUS_TRANSITIONS[from];
}

export function canTransitionStatus(
  from: ProjectStatus,
  to: ProjectStatus,
): boolean {
  return PROJECT_STATUS_TRANSITIONS[from].includes(to);
}

export const PROJECT_EVENT_TYPES = [
  'created',
  'updated',
  'status_changed',
  'photos_added',
  'identification_proposed',
  'identification_confirmed',
  'guide_saved',
  'guide_created',
  'guide_failed',
  'step_done',
  'stopped',
] as const;

export type ProjectEventType = (typeof PROJECT_EVENT_TYPES)[number];

export const MAX_PROJECT_TITLE_CHARS = 200;
export const MAX_PROJECT_GOAL_CHARS = 5000;
export const PROJECT_TITLE_FROM_GOAL_CHARS = 60;
export const PROJECTS_PAGE_SIZE = 20;
export const MAX_PROJECT_UPLOADS_PER_REQUEST = 20;
export const PROJECT_SUGGEST_RATE_LIMIT = 30;
export const PROJECT_SUGGEST_RATE_WINDOW_SECONDS = 60 * 60;

export type ProjectView = {
  id: string;
  title: string;
  goal: string | null;
  kind: ProjectKind;
  status: ProjectStatus;
  categorySlug: string | null;
  categoryName: LocalizedText | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  outcome?: string | null;
  outcomeNotes?: string | null;
  rating?: number | null;
};

export type ProjectCategoryInfo = {
  slug: string;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
};

export type ProjectDetailView = ProjectView & {
  category: ProjectCategoryInfo | null;
  uploads: Upload[];
};

export type ProjectEventView = {
  id: string;
  type: string;
  data: Record<string, unknown>;
  createdAt: string;
};

export type ListProjectsOptions = {
  status?: ProjectStatus;
  category?: string;
  q?: string;
  cursor?: string;
};

export type ListProjectsResult = {
  items: ProjectView[];
  nextCursor: string | null;
};

export type CreateProjectInput = {
  goal: string;
  kind: ProjectKind;
  categorySlug?: string | null;
  title?: string | null;
};

export type UpdateProjectInput = {
  title?: string;
  goal?: string;
  categorySlug?: string | null;
  kind?: ProjectKind;
  status?: ProjectStatus;
};

export type ProjectCategorySuggestion = {
  categorySlug: string;
  categoryName: LocalizedText;
  kind: ProjectKind;
  title: string;
  confidence: number;
};

export type SuggestCategoryReason =
  | 'ok'
  | 'ai_unavailable'
  | 'budget_reached'
  | 'ai_failed'
  | 'category_outside_list';

export type SuggestCategoryResult = {
  suggestion: ProjectCategorySuggestion | null;
  reason: SuggestCategoryReason;
};

export const projectCreateSchema = z
  .object({
    goal: z.string().trim().min(1).max(MAX_PROJECT_GOAL_CHARS),
    kind: z.enum(PROJECT_KINDS),
    categorySlug: z.string().trim().min(1).max(100).nullable().optional(),
    title: z
      .string()
      .trim()
      .min(1)
      .max(MAX_PROJECT_TITLE_CHARS)
      .nullable()
      .optional(),
  })
  .strict();

export const projectUpdateSchema = z
  .object({
    title: z.string().trim().min(1).max(MAX_PROJECT_TITLE_CHARS).optional(),
    goal: z.string().trim().min(1).max(MAX_PROJECT_GOAL_CHARS).optional(),
    categorySlug: z.string().trim().min(1).max(100).nullable().optional(),
    kind: z.enum(PROJECT_KINDS).optional(),
    status: z.enum(PROJECT_STATUSES).optional(),
  })
  .strict();

export const projectListQuerySchema = z
  .object({
    status: z.enum(PROJECT_STATUSES).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    q: z.string().trim().min(1).max(200).optional(),
    cursor: z.string().trim().min(1).max(1024).optional(),
  })
  .strict();

export const projectSuggestSchema = z
  .object({
    goal: z.string().trim().min(1).max(MAX_PROJECT_GOAL_CHARS),
    uploadIds: z.array(z.string().trim().min(1)).max(10).optional(),
  })
  .strict();

export const projectUploadsSchema = z
  .object({
    uploadIds: z
      .array(z.string().trim().min(1))
      .min(1)
      .max(MAX_PROJECT_UPLOADS_PER_REQUEST),
    stepKey: z.string().trim().min(1).max(200).nullable().optional(),
  })
  .strict();

import 'server-only';
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  courses,
  practicalReviews,
  practicalSubmissions,
  practicalTasks,
} from '@/db/schema';
import type { CourseProgressModule } from '@/modules/academy/types';
import { getPracticalDefinition } from './practical-definitions';
import {
  buildCompetencyMissing,
  buildMissingForNextLevel,
  type MissingContext,
} from './profile-missing';
import { nextLevelFor } from './rules';
import { parseLocalizedText } from './service-helpers';
import type {
  ApprovedTaskSummary,
  ModuleSummary,
  SkillCategoryProfile,
  SkillNextStep,
} from './types';

export type CategoryRow = {
  slug: string;
  parentSlug: string | null;
  icon: string;
  name: unknown;
  description: unknown;
  sort: number;
  active: boolean;
};

export function makeRootResolver(rows: CategoryRow[]) {
  const parentBySlug = new Map(rows.map((row) => [row.slug, row.parentSlug]));
  return (slug: string | null | undefined): string | null => {
    if (!slug) return null;
    let current = slug;
    const visited = new Set<string>();
    while (!visited.has(current)) {
      visited.add(current);
      const parent = parentBySlug.get(current);
      if (!parent) return current;
      current = parent;
    }
    return current;
  };
}

export async function loadApprovedTasks(
  db: Db,
  userId: string,
  rootOf: (slug: string | null | undefined) => string | null,
): Promise<ApprovedTaskSummary[]> {
  const rows = await db
    .select({
      id: practicalSubmissions.id,
      taskId: practicalSubmissions.taskId,
      decidedAt: practicalSubmissions.decidedAt,
      createdAt: practicalSubmissions.createdAt,
      taskTitle: practicalTasks.title,
      categorySlug: courses.categorySlug,
      courseLevel: courses.level,
    })
    .from(practicalSubmissions)
    .innerJoin(
      practicalTasks,
      eq(practicalSubmissions.taskId, practicalTasks.id),
    )
    .leftJoin(courses, eq(practicalTasks.courseId, courses.id))
    .where(
      and(
        eq(practicalSubmissions.userId, userId),
        eq(practicalSubmissions.status, 'approved'),
      ),
    )
    .orderBy(asc(practicalSubmissions.createdAt), asc(practicalSubmissions.id));
  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const reviewRows = await db
    .select({
      submissionId: practicalReviews.submissionId,
      reviewerId: practicalReviews.reviewerId,
    })
    .from(practicalReviews)
    .where(
      and(
        inArray(practicalReviews.submissionId, ids),
        eq(practicalReviews.decision, 'approved'),
      ),
    );
  const reviewersBySubmission = new Map<string, Set<string>>();
  for (const review of reviewRows) {
    if (!review.reviewerId) continue;
    const set =
      reviewersBySubmission.get(review.submissionId) ?? new Set<string>();
    set.add(review.reviewerId);
    reviewersBySubmission.set(review.submissionId, set);
  }

  return rows.map((row) => {
    const definition = getPracticalDefinition(row.taskId);
    const field =
      rootOf(definition?.field ?? row.categorySlug) ??
      definition?.field ??
      row.categorySlug ??
      '';
    return {
      submissionId: row.id,
      taskId: row.taskId,
      title: definition
        ? definition.title
        : parseLocalizedText(row.taskTitle),
      level: definition?.level ?? row.courseLevel ?? 1,
      field,
      approvedAt: (row.decidedAt ?? row.createdAt).toISOString(),
      reviewerIds: Array.from(
        reviewersBySubmission.get(row.id) ?? new Set<string>(),
      ).sort(),
      publicCode: null,
      achievementId: null,
    };
  });
}

export function moduleSummary(
  courseModule: CourseProgressModule,
  completedAt: string | null,
): ModuleSummary {
  return {
    courseId: courseModule.courseId,
    slug: courseModule.slug,
    level: courseModule.level,
    title: courseModule.title,
    completedAt,
  };
}

export function buildNextStep(
  level: SkillCategoryProfile['level'],
  competency: SkillCategoryProfile['competency'],
  ctx: MissingContext,
): SkillNextStep {
  if (level !== 'advanced') {
    const missing = buildMissingForNextLevel(level, ctx);
    return {
      targetKind: 'level',
      targetLevel: nextLevelFor(level),
      missing,
      href: missing[0]?.href ?? ctx.fieldHref,
    };
  }
  if (competency.demonstrated) {
    return {
      targetKind: 'none',
      targetLevel: null,
      missing: [],
      href: null,
    };
  }
  const missing = buildCompetencyMissing(
    {
      demonstrated: false,
      approvedTaskCount: competency.tasks.length,
      hasLevel2OrAbove: competency.hasLevel2OrAbove,
      distinctReviewers: competency.distinctReviewers,
      requiredReviewers: competency.requiredReviewers,
      requiredApprovedTasks: competency.requiredApprovedTasks,
    },
    ctx,
  );
  return {
    targetKind: 'competency',
    targetLevel: null,
    missing,
    href: missing[0]?.href ?? ctx.fieldHref,
  };
}

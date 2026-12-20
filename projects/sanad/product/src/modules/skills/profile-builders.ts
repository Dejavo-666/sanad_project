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
import { nextLevelFor, REQUIRED_COMPETENCY_LEVEL } from './rules';
import { parseLocalizedText } from './service-helpers';
import type {
  AchievementView,
  ApprovedTaskSummary,
  ModuleSummary,
  PublicApprovedTask,
  PublicSkillCategory,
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

/**
 * The public shape of one category (task 25's public profile): only approved
 * tasks whose practical certificate is public and not revoked, a reviewer
 * count instead of reviewer user ids, competency counted on those tasks, and
 * no owner guidance (next step, missing list).
 */
export function toPublicCategory(
  category: SkillCategoryProfile,
  achievements: readonly AchievementView[],
): PublicSkillCategory {
  const shownById = new Map(
    achievements
      .filter(
        (entry) =>
          entry.kind === 'practical' && entry.public && entry.revokedAt === null,
      )
      .map((entry) => [entry.id, entry]),
  );
  const shownTasks = category.approvedTasks.filter(
    (task) => task.achievementId !== null && shownById.has(task.achievementId),
  );
  const toPublicTask = (task: ApprovedTaskSummary): PublicApprovedTask => ({
    submissionId: task.submissionId,
    taskId: task.taskId,
    title: task.title,
    level: task.level,
    field: task.field,
    approvedAt: task.approvedAt,
    reviewerCount: task.reviewerIds.length,
    publicCode: shownById.get(task.achievementId ?? '')?.publicCode ?? null,
    achievementId: task.achievementId,
  });
  const distinctReviewers = new Set(
    shownTasks.flatMap((task) => task.reviewerIds),
  ).size;
  const hasLevel2OrAbove = shownTasks.some(
    (task) => task.level >= REQUIRED_COMPETENCY_LEVEL,
  );
  const owner = category.competency;
  return {
    slug: category.slug,
    icon: category.icon,
    name: category.name,
    description: category.description,
    level: category.level,
    levelsDone: category.levelsDone,
    modules: category.modules,
    finishedModules: category.finishedModules,
    testedOutModules: category.testedOutModules,
    projects: category.projects,
    isPublic: category.isPublic,
    approvedTasks: shownTasks.map(toPublicTask),
    competency: {
      demonstrated:
        owner.demonstrated &&
        shownTasks.length >= owner.requiredApprovedTasks &&
        hasLevel2OrAbove &&
        distinctReviewers >= owner.requiredReviewers,
      tasks: shownTasks.map(toPublicTask),
      requiredApprovedTasks: owner.requiredApprovedTasks,
      requiredLevel2Task: owner.requiredLevel2Task,
      requiredReviewers: owner.requiredReviewers,
      distinctReviewers,
      hasLevel2OrAbove,
    },
  };
}

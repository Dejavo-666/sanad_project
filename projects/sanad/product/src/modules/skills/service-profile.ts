import 'server-only';
import { and, asc, eq, inArray, ne } from 'drizzle-orm';
import {
  categories,
  projectEvents,
  projects,
  userProfiles,
} from '@/db/schema';
import { getCourseProgress } from '@/modules/academy/service';
import { getAchievementsForUser } from './achievement-views';
import { levelsDoneForCategory } from './level-facts';
import {
  buildNextStep,
  loadApprovedTasks,
  makeRootResolver,
  moduleSummary,
  toPublicCategory,
} from './profile-builders';
import { buildCompetencyMissing, type MissingContext } from './profile-missing';
import {
  computeSkillLevel,
  evaluateCompetency,
} from './rules';
import { syncAchievements } from './service-achievements';
import {
  parseLocalizedText,
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import { ensurePracticalTasks } from './service-tasks';
import type {
  AchievementView,
  PublicSkillsResult,
  SkillCategoryProfile,
  SkillProfile,
} from './types';

function achievementEarnedAt(
  entry: AchievementView | undefined,
): string | null {
  if (!entry) return null;
  return typeof entry.data.earnedAt === 'string' &&
    entry.data.earnedAt.length > 0
    ? entry.data.earnedAt
    : entry.createdAt;
}

export async function getSkillProfile(
  userId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<SkillProfile> {
  const db = await resolveSkillsDb(dbOrOptions);
  await ensurePracticalTasks({ db });
  await syncAchievements(userId, { db });

  const [
    categoryRows,
    progress,
    projectRows,
    eventRows,
    otherReviewerRows,
    achievementRows,
  ] = await Promise.all([
    db
      .select({
        slug: categories.slug,
        parentSlug: categories.parentSlug,
        icon: categories.icon,
        name: categories.name,
        description: categories.description,
        sort: categories.sort,
        active: categories.active,
      })
      .from(categories)
      .orderBy(asc(categories.sort), asc(categories.slug)),
    getCourseProgress(userId, db),
    db
      .select({
        id: projects.id,
        categorySlug: projects.categorySlug,
        status: projects.status,
        outcome: projects.outcome,
      })
      .from(projects)
      .where(eq(projects.userId, userId)),
    db
      .select({ createdAt: projectEvents.createdAt })
      .from(projectEvents)
      .innerJoin(projects, eq(projectEvents.projectId, projects.id))
      .where(eq(projects.userId, userId)),
    db
      .select({ userId: userProfiles.userId })
      .from(userProfiles)
      .where(
        and(
          ne(userProfiles.userId, userId),
          inArray(userProfiles.role, ['reviewer', 'admin']),
        ),
      ),
    getAchievementsForUser(userId, { db }),
  ]);

  const rootOf = makeRootResolver(categoryRows);
  const approvedTasks = await loadApprovedTasks(db, userId, rootOf);
  const achievementByRef = new Map(
    achievementRows
      .filter((entry) => entry.kind === 'practical' && entry.revokedAt === null)
      .map((entry) => [entry.refId, entry]),
  );
  for (const task of approvedTasks) {
    const achievement = achievementByRef.get(task.submissionId);
    task.publicCode = achievement?.publicCode ?? null;
    task.achievementId = achievement?.id ?? null;
  }

  const courseAchievementByCourseId = new Map(
    achievementRows
      .filter((entry) => entry.kind === 'course')
      .map((entry) => [entry.refId, entry]),
  );
  const moduleByCourseId = new Map(
    progress.modules.map((courseModule) => [courseModule.courseId, courseModule]),
  );
  const publicCategorySlugs = new Set<string>();
  for (const achievement of achievementRows) {
    if (!achievement.public || achievement.revokedAt !== null) continue;
    let field: string | null = null;
    if (achievement.kind === 'course') {
      field = rootOf(moduleByCourseId.get(achievement.refId)?.categorySlug);
    } else if (achievement.kind === 'skill' || achievement.kind === 'practical') {
      field = rootOf(achievement.field);
    }
    if (field) publicCategorySlugs.add(field);
  }

  const daysWorked = new Set(
    eventRows.map((event) => event.createdAt.toISOString().slice(0, 10)),
  ).size;
  const startedProjectsAll = projectRows.filter(
    (project) => project.status !== 'draft',
  );
  const completedProjectsAll = projectRows.filter(
    (project) => project.status === 'completed',
  );
  const solvedProjectsAll = completedProjectsAll.filter(
    (project) => project.outcome === 'solved',
  );

  const normalizedModules = progress.modules.map((courseModule) => ({
    ...courseModule,
    categorySlug: rootOf(courseModule.categorySlug) ?? courseModule.categorySlug,
  }));

  const topCategories = categoryRows
    .filter((row) => row.active && row.parentSlug === null)
    .sort((left, right) =>
      left.sort !== right.sort
        ? left.sort - right.sort
        : left.slug.localeCompare(right.slug),
    );

  const categoryProfiles: SkillCategoryProfile[] = topCategories.map(
    (category) => {
      const slug = category.slug;
      const name = parseLocalizedText(category.name);
      const description = parseLocalizedText(category.description);
      const modulesForCategory = normalizedModules.filter(
        (courseModule) => courseModule.categorySlug === slug,
      );
      const levelsDone = levelsDoneForCategory(normalizedModules, slug);

      const finishedModules = modulesForCategory
        .filter((courseModule) => courseModule.finished)
        .map((courseModule) =>
          moduleSummary(
            courseModule,
            achievementEarnedAt(
              courseAchievementByCourseId.get(courseModule.courseId),
            ),
          ),
        );
      const testedOutModules = modulesForCategory
        .filter((courseModule) => courseModule.testedOut)
        .map((courseModule) =>
          moduleSummary(
            courseModule,
            achievementEarnedAt(
              courseAchievementByCourseId.get(courseModule.courseId),
            ),
          ),
        );

      const categoryProjects = projectRows.filter(
        (project) => rootOf(project.categorySlug) === slug,
      );
      const categoryStarted = categoryProjects.filter(
        (project) => project.status !== 'draft',
      ).length;
      const categoryCompleted = categoryProjects.filter(
        (project) => project.status === 'completed',
      );
      const categorySolved = categoryCompleted.filter(
        (project) => project.outcome === 'solved',
      ).length;
      const categoryApproved = approvedTasks.filter(
        (task) => task.field === slug,
      );
      const finishedLessons = modulesForCategory.reduce(
        (sum, courseModule) => sum + courseModule.finishedLessons,
        0,
      );

      const level = computeSkillLevel({
        finishedLessons,
        startedProjects: categoryStarted,
        completedProjects: categoryCompleted.length,
        solvedProjects: categorySolved,
        levelsDone,
        approvedPracticals: categoryApproved.length,
      });

      const competencyResult = evaluateCompetency({
        approvedTasks: categoryApproved,
        otherReviewerCount: otherReviewerRows.length,
      });
      const ctx: MissingContext = {
        categorySlug: slug,
        categoryName: name,
        fieldHref: `/academy/${slug}`,
        projectsNewHref: `/projects/new?category=${encodeURIComponent(slug)}`,
        modules: modulesForCategory,
        levelsDone,
        finishedLessons,
        startedProjects: categoryStarted,
        completedProjects: categoryCompleted.length,
        solvedProjects: categorySolved,
        approvedPracticals: categoryApproved.length,
        approvedTaskIds: new Set(categoryApproved.map((task) => task.taskId)),
      };
      const competency = {
        demonstrated: competencyResult.demonstrated,
        tasks: categoryApproved,
        requiredApprovedTasks: competencyResult.requiredApprovedTasks,
        requiredLevel2Task: true,
        requiredReviewers: competencyResult.requiredReviewers,
        distinctReviewers: competencyResult.distinctReviewers,
        hasLevel2OrAbove: competencyResult.hasLevel2OrAbove,
        missing: buildCompetencyMissing(competencyResult, ctx),
      };

      return {
        slug,
        icon: category.icon,
        name,
        description,
        level,
        levelsDone,
        modules: modulesForCategory.map((courseModule) => ({
          courseId: courseModule.courseId,
          slug: courseModule.slug,
          level: courseModule.level,
          title: courseModule.title,
          finished: courseModule.finished,
          testedOut: courseModule.testedOut,
          writtenLessons: courseModule.writtenLessons,
          finishedLessons: courseModule.finishedLessons,
          totalLessons: courseModule.totalLessons,
        })),
        finishedModules,
        testedOutModules,
        projects: {
          started: categoryStarted,
          completed: categoryCompleted.length,
          solved: categorySolved,
        },
        approvedTasks: categoryApproved,
        competency,
        nextStep: buildNextStep(level, competency, ctx),
        isPublic: publicCategorySlugs.has(slug),
      };
    },
  );

  const achievements: AchievementView[] = achievementRows;
  return {
    userId,
    categories: categoryProfiles,
    experience: {
      startedProjects: startedProjectsAll.length,
      completedProjects: completedProjectsAll.length,
      solvedProjects: solvedProjectsAll.length,
      daysWorked,
    },
    achievements,
  };
}

export async function getPublicSkills(
  userId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<PublicSkillsResult> {
  const profile = await getSkillProfile(userId, dbOrOptions);
  return {
    categories: profile.categories
      .filter((category) => category.isPublic)
      .map((category) => toPublicCategory(category, profile.achievements)),
    experience: profile.experience,
  };
}

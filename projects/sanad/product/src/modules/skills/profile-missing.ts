import 'server-only';
import type { LocalizedText } from '@/db/schema';
import type { CourseProgressModule } from '@/modules/academy/types';
import { listPracticalDefinitions } from './practical-definitions';
import { isModuleDone, remainingCount } from './rules';
import type { CompetencyResult } from './rules';
import type {
  MissingRequirement,
  SkillLevel,
} from './types';

export type MissingContext = {
  categorySlug: string;
  categoryName: LocalizedText;
  fieldHref: string;
  projectsNewHref: string;
  modules: readonly CourseProgressModule[];
  levelsDone: Record<'1' | '2' | '3' | '4', boolean>;
  finishedLessons: number;
  startedProjects: number;
  completedProjects: number;
  solvedProjects: number;
  approvedPracticals: number;
  approvedTaskIds: ReadonlySet<string>;
};

function base(
  ctx: MissingContext,
  key: MissingRequirement['key'],
  href: string,
  extra: Partial<MissingRequirement> = {},
): MissingRequirement {
  return {
    key,
    categorySlug: ctx.categorySlug,
    categoryName: ctx.categoryName,
    href,
    ...extra,
  };
}

export function practicalHrefForCategory(
  ctx: Pick<MissingContext, 'categorySlug' | 'fieldHref' | 'approvedTaskIds'>,
  options: { minLevel?: number; taskId?: string } = {},
): string {
  const definitions = listPracticalDefinitions().filter(
    (entry) => entry.field === ctx.categorySlug,
  );
  if (options.taskId) {
    const exact = definitions.find((entry) => entry.id === options.taskId);
    if (exact) return `/skills/record?task=${encodeURIComponent(exact.id)}`;
  }
  const available = definitions.filter(
    (entry) =>
      !ctx.approvedTaskIds.has(entry.id) &&
      (options.minLevel === undefined || entry.level >= options.minLevel),
  );
  const chosen =
    available[0] ??
    definitions.find(
      (entry) =>
        options.minLevel === undefined || entry.level >= options.minLevel,
    ) ??
    definitions[0];
  if (!chosen) return ctx.fieldHref;
  return `/skills/record?task=${encodeURIComponent(chosen.id)}`;
}

function missingLevelDetails(
  level: 1 | 2 | 3,
  ctx: MissingContext,
): MissingRequirement[] {
  if (ctx.levelsDone[String(level) as '1' | '2' | '3']) return [];
  const items: MissingRequirement[] = [
    base(ctx, 'level', `${ctx.fieldHref}#level-${level}`, { level }),
  ];
  const modules = ctx.modules.filter(
    (courseModule) =>
      courseModule.categorySlug === ctx.categorySlug &&
      courseModule.level === level,
  );
  for (const courseModule of modules) {
    const done = isModuleDone({
      finished: courseModule.finished,
      testedOut: courseModule.testedOut,
      writtenLessons: courseModule.writtenLessons,
    });
    if (done) continue;
    if (courseModule.writtenLessons === 0) {
      items.push(
        base(ctx, 'module_not_written', ctx.fieldHref, {
          level,
          moduleSlug: courseModule.slug,
          moduleTitle: courseModule.title,
        }),
      );
    } else {
      items.push(
        base(ctx, 'module', `/academy/course/${courseModule.slug}`, {
          level,
          moduleSlug: courseModule.slug,
          moduleTitle: courseModule.title,
        }),
      );
    }
  }
  return items;
}

export function buildMissingForNextLevel(
  level: SkillLevel,
  ctx: MissingContext,
): MissingRequirement[] {
  if (level === 'not_started') {
    return [
      base(ctx, 'finish_lessons', ctx.fieldHref, { count: 1 }),
      base(ctx, 'start_project', ctx.projectsNewHref, { count: 1 }),
    ];
  }
  if (level === 'beginner') {
    const items = missingLevelDetails(1, ctx);
    const lessonsLeft = remainingCount(3, ctx.finishedLessons);
    if (lessonsLeft > 0) {
      items.push(
        base(ctx, 'finish_lessons', ctx.fieldHref, { count: lessonsLeft }),
      );
    }
    const projectsLeft = remainingCount(1, ctx.completedProjects);
    if (projectsLeft > 0) {
      items.push(
        base(ctx, 'complete_project', ctx.projectsNewHref, {
          count: projectsLeft,
        }),
      );
    }
    return items;
  }
  if (level === 'developing') {
    const items = [
      ...missingLevelDetails(1, ctx),
      ...missingLevelDetails(2, ctx),
    ];
    const solvedLeft = remainingCount(2, ctx.solvedProjects);
    if (solvedLeft > 0) {
      items.push(
        base(ctx, 'solved_project', ctx.projectsNewHref, {
          count: solvedLeft,
        }),
      );
    }
    return items;
  }
  if (level === 'intermediate') {
    const items = [
      ...missingLevelDetails(1, ctx),
      ...missingLevelDetails(2, ctx),
      ...missingLevelDetails(3, ctx),
    ];
    const solvedLeft = remainingCount(4, ctx.solvedProjects);
    if (solvedLeft > 0) {
      items.push(
        base(ctx, 'solved_project', ctx.projectsNewHref, {
          count: solvedLeft,
        }),
      );
    }
    if (ctx.approvedPracticals < 1) {
      items.push(
        base(
          ctx,
          'approved_practical',
          practicalHrefForCategory(ctx),
          { count: 1 },
        ),
      );
    }
    return items;
  }
  return [];
}

export function buildCompetencyMissing(
  competency: CompetencyResult,
  ctx: MissingContext,
): MissingRequirement[] {
  if (competency.demonstrated) return [];
  const items: MissingRequirement[] = [];
  const tasksLeft = remainingCount(
    competency.requiredApprovedTasks,
    competency.approvedTaskCount,
  );
  if (tasksLeft > 0) {
    items.push(
      base(ctx, 'approved_practical', practicalHrefForCategory(ctx), {
        count: tasksLeft,
      }),
    );
  }
  if (!competency.hasLevel2OrAbove) {
    items.push(
      base(
        ctx,
        'practical_level2',
        practicalHrefForCategory(ctx, { minLevel: 2 }),
      ),
    );
  }
  const reviewersLeft = remainingCount(
    competency.requiredReviewers,
    competency.distinctReviewers,
  );
  if (reviewersLeft > 0) {
    items.push(
      base(ctx, 'reviewers', practicalHrefForCategory(ctx), {
        count: reviewersLeft,
      }),
    );
  }
  return items;
}

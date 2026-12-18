import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  courses,
  type LocalizedText,
} from '@/db/schema';
import { listCourses } from './service-catalog';
import { listPracticals } from './service-practicals';
import {
  summarizePreviousLevelModules,
  toAcademyLevel,
} from './service-helpers';
import type {
  AcademyLevelNumber,
  CourseDetailData,
  CourseModuleCardData,
  FieldMapData,
  FieldMapLevel,
} from './types';

export async function getFieldMap(
  categorySlug: string,
  userId: string,
  dbOverride?: Db,
): Promise<FieldMapData | null> {
  const db = dbOverride ?? (await getDb());

  const [categoryRow] = await db
    .select({
      slug: categories.slug,
      icon: categories.icon,
      name: categories.name,
      description: categories.description,
    })
    .from(categories)
    .where(and(eq(categories.slug, categorySlug), eq(categories.active, true)))
    .limit(1);

  if (!categoryRow) {
    return null;
  }

  const modules = await listCourses(categorySlug, userId, db);
  if (modules.length === 0) {
    return null;
  }

  const modulesByLevel = new Map<AcademyLevelNumber, CourseModuleCardData[]>();
  for (const mod of modules) {
    const bucket = modulesByLevel.get(mod.level) ?? [];
    bucket.push(mod);
    modulesByLevel.set(mod.level, bucket);
  }

  const levelNumbers: AcademyLevelNumber[] = [1, 2, 3, 4];
  const levels: FieldMapLevel[] = [];

  for (const levelNum of levelNumbers) {
    const levelModules = modulesByLevel.get(levelNum) ?? [];
    if (levelModules.length === 0) {
      continue;
    }

    const previousModules =
      levelNum > 1
        ? (modulesByLevel.get(toAcademyLevel(levelNum - 1)) ?? [])
        : [];

    levels.push({
      level: levelNum,
      assumedSummary:
        levelNum > 1 ? summarizePreviousLevelModules(previousModules) : null,
      totalLessons: levelModules.reduce((sum, m) => sum + m.totalLessons, 0),
      writtenLessons: levelModules.reduce(
        (sum, m) => sum + m.writtenLessons,
        0,
      ),
      finishedLessons: levelModules.reduce(
        (sum, m) => sum + m.finishedLessons,
        0,
      ),
      modules: levelModules,
    });
  }

  const levelOneModules = modulesByLevel.get(1) ?? [];
  const levelOneWritten = levelOneModules.flatMap((m) =>
    m.lessons.filter((lesson) => lesson.hasContent),
  );
  const firstUnfinishedLevelOne = levelOneWritten.find(
    (lesson) => !lesson.finished,
  );
  const startHereSlug =
    firstUnfinishedLevelOne?.slug ?? levelOneWritten[0]?.slug ?? null;

  return {
    category: categoryRow,
    startHereSlug,
    totalLessons: levels.reduce((sum, lvl) => sum + lvl.totalLessons, 0),
    writtenLessons: levels.reduce((sum, lvl) => sum + lvl.writtenLessons, 0),
    finishedLessons: levels.reduce((sum, lvl) => sum + lvl.finishedLessons, 0),
    levels,
  };
}

export async function getCourseBySlug(
  slug: string,
  userId: string,
  dbOverride?: Db,
): Promise<CourseDetailData | null> {
  const db = dbOverride ?? (await getDb());

  const [courseRow] = await db
    .select()
    .from(courses)
    .where(eq(courses.slug, slug))
    .limit(1);

  if (!courseRow) {
    return null;
  }

  const [categoryRow] = await db
    .select({
      slug: categories.slug,
      icon: categories.icon,
      name: categories.name,
      description: categories.description,
    })
    .from(categories)
    .where(eq(categories.slug, courseRow.categorySlug))
    .limit(1);

  if (!categoryRow) {
    return null;
  }

  const categoryCourses = await listCourses(courseRow.categorySlug, userId, db);
  const found = categoryCourses.find((course) => course.slug === slug);
  if (!found) {
    return null;
  }
  const previousModules = categoryCourses.filter(
    (course) => course.level === found.level - 1,
  );
  const assumedSummary =
    found.level > 1 ? summarizePreviousLevelModules(previousModules) : null;
  const objectiveMap = new Map<string, LocalizedText>();
  for (const lesson of found.lessons) {
    for (const objective of lesson.objectives) {
      const key = `${objective.en}::${objective.ar}`;
      if (!objectiveMap.has(key)) objectiveMap.set(key, objective);
    }
  }

  return {
    course: found,
    category: categoryRow,
    assumedSummary,
    objectives: Array.from(objectiveMap.values()),
    practicals: await listPracticals(courseRow.slug, db),
  };
}

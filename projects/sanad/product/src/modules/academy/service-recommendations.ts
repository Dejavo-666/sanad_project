import 'server-only';
import { and, asc, desc, eq, isNull } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { categories, courses, lessons, projects } from '@/db/schema';
import { getPublishedLessonIdSet, loadUserStatsForLessons } from './service-data';
import { toAcademyLevel } from './service-helpers';
import type { RecommendedLessonItem } from './types';

export type RecommendedUserInput = {
  id: string;
  profile: {
    interests: string[];
  };
};

export async function listRecommendedLessons(
  user: RecommendedUserInput,
  limit = 6,
  dbOverride?: Db,
): Promise<RecommendedLessonItem[]> {
  const db = dbOverride ?? (await getDb());

  const [categoryRows, courseRows, lessonRows, projectRows] = await Promise.all([
    db
      .select({
        slug: categories.slug,
        name: categories.name,
        sort: categories.sort,
      })
      .from(categories)
      .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
      .orderBy(asc(categories.sort), asc(categories.slug)),
    db
      .select({
        id: courses.id,
        slug: courses.slug,
        categorySlug: courses.categorySlug,
        level: courses.level,
        sort: courses.sort,
        title: courses.title,
      })
      .from(courses)
      .orderBy(asc(courses.level), asc(courses.sort), asc(courses.slug)),
    db
      .select({
        id: lessons.id,
        courseId: lessons.courseId,
        slug: lessons.slug,
        sort: lessons.sort,
        title: lessons.title,
        minutes: lessons.minutes,
        requires: lessons.requires,
      })
      .from(lessons)
      .orderBy(asc(lessons.sort), asc(lessons.slug)),
    db
      .select({
        id: projects.id,
        title: projects.title,
        goal: projects.goal,
        categorySlug: projects.categorySlug,
        status: projects.status,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.userId, user.id))
      .orderBy(desc(projects.updatedAt)),
  ]);

  const lessonIds = lessonRows.map((row) => row.id);
  const [publishedIds, userStats] = await Promise.all([
    getPublishedLessonIdSet(db, lessonIds),
    loadUserStatsForLessons(db, user.id, lessonIds),
  ]);

  const categoryBySlug = new Map(categoryRows.map((c) => [c.slug, c]));
  const lessonsByCourseId = new Map<string, typeof lessonRows>();
  const finishedLessonSlugs = new Set<string>();
  for (const lesson of lessonRows) {
    const progress = userStats.progressByLessonId.get(lesson.id);
    if (progress?.status === 'completed') {
      finishedLessonSlugs.add(lesson.slug);
    }
    if (!publishedIds.has(lesson.id)) {
      continue;
    }
    const list = lessonsByCourseId.get(lesson.courseId) ?? [];
    list.push(lesson);
    lessonsByCourseId.set(lesson.courseId, list);
  }

  const coursesByCategory = new Map<string, typeof courseRows>();
  for (const course of courseRows) {
    const list = coursesByCategory.get(course.categorySlug) ?? [];
    list.push(course);
    coursesByCategory.set(course.categorySlug, list);
  }

  type ProjectInfo = { id: string; title: string; categorySlug: string };
  const projectByCategory = new Map<string, ProjectInfo>();
  for (const project of projectRows) {
    if (!project.categorySlug) continue;
    if (project.status === 'completed' || project.status === 'abandoned') {
      continue;
    }
    if (projectByCategory.has(project.categorySlug)) continue;
    const title = project.title.trim() || (project.goal ?? '').trim();
    projectByCategory.set(project.categorySlug, {
      id: project.id,
      title: title || project.categorySlug,
      categorySlug: project.categorySlug,
    });
  }

  const userInterests = Array.isArray(user.profile.interests)
    ? user.profile.interests
    : [];
  const interestSet = new Set(userInterests);

  const orderedCategorySlugs: string[] = [];
  for (const project of projectByCategory.values()) {
    if (
      coursesByCategory.has(project.categorySlug) &&
      !orderedCategorySlugs.includes(project.categorySlug)
    ) {
      orderedCategorySlugs.push(project.categorySlug);
    }
  }
  for (const slug of userInterests) {
    if (coursesByCategory.has(slug) && !orderedCategorySlugs.includes(slug)) {
      orderedCategorySlugs.push(slug);
    }
  }
  for (const cat of categoryRows) {
    if (
      coursesByCategory.has(cat.slug) &&
      !orderedCategorySlugs.includes(cat.slug)
    ) {
      orderedCategorySlugs.push(cat.slug);
    }
  }

  const lessonIsEligible = (lesson: (typeof lessonRows)[number]): boolean => {
    const progress = userStats.progressByLessonId.get(lesson.id);
    if (progress?.status === 'completed') return false;
    const requires = Array.isArray(lesson.requires) ? lesson.requires : [];
    return requires.every((slug) => finishedLessonSlugs.has(slug));
  };

  const buildItem = (
    categorySlug: string,
    course: (typeof courseRows)[number],
    lesson: (typeof lessonRows)[number],
  ): RecommendedLessonItem => {
    const catInfo = categoryBySlug.get(categorySlug);
    const project = projectByCategory.get(categorySlug) ?? null;
    const reason: RecommendedLessonItem['recommendationReason'] = project
      ? 'project'
      : interestSet.has(categorySlug)
        ? 'interest'
        : 'next';
    return {
      slug: lesson.slug,
      title: lesson.title,
      minutes: lesson.minutes ?? null,
      level: toAcademyLevel(course.level),
      courseSlug: course.slug,
      courseTitle: course.title,
      categorySlug,
      categoryName: catInfo?.name ?? { en: categorySlug, ar: categorySlug },
      inUserInterests: interestSet.has(categorySlug),
      recommendationReason: reason,
      projectId: reason === 'project' ? project?.id ?? null : null,
      projectTitle: reason === 'project' ? project?.title ?? null : null,
      projectCategorySlug: reason === 'project' ? categorySlug : null,
    };
  };

  const recommendations: RecommendedLessonItem[] = [];
  const seenLessonSlugs = new Set<string>();

  // Pass 1: pick the next eligible unfinished lesson from each category.
  for (const categorySlug of orderedCategorySlugs) {
    if (recommendations.length >= limit) break;
    const catCourses = coursesByCategory.get(categorySlug) ?? [];
    let picked: RecommendedLessonItem | null = null;
    for (const course of catCourses) {
      const writtenLessons = lessonsByCourseId.get(course.id) ?? [];
      for (const lesson of writtenLessons) {
        if (seenLessonSlugs.has(lesson.slug) || !lessonIsEligible(lesson)) {
          continue;
        }
        picked = buildItem(categorySlug, course, lesson);
        break;
      }
      if (picked) break;
    }
    if (picked) {
      seenLessonSlugs.add(picked.slug);
      recommendations.push(picked);
    }
  }

  // Pass 2: fill remaining slots with further eligible lessons in priority order.
  if (recommendations.length < limit) {
    for (const categorySlug of orderedCategorySlugs) {
      if (recommendations.length >= limit) break;
      const catCourses = coursesByCategory.get(categorySlug) ?? [];
      for (const course of catCourses) {
        const writtenLessons = lessonsByCourseId.get(course.id) ?? [];
        for (const lesson of writtenLessons) {
          if (recommendations.length >= limit) break;
          if (seenLessonSlugs.has(lesson.slug) || !lessonIsEligible(lesson)) {
            continue;
          }
          seenLessonSlugs.add(lesson.slug);
          recommendations.push(buildItem(categorySlug, course, lesson));
        }
      }
    }
  }

  return recommendations;
}

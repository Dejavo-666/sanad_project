// Shared by server runtime (src/db/seed.ts) and CLI scripts, so this file intentionally omits 'server-only'.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from '../../db/client';
import { resolveProductPath } from '../../db/migrate';
import {
  courses,
  lessonContents,
  lessonPictureFiles,
  lessons,
  type LocaleCode,
} from '../../db/schema';
import { logEvent } from '../../server/log';
import { applyLessonPictures, loadPictureEntriesByLesson } from './picture-merge';
import { picturesRoot } from './pictures';
import {
  coursesFileSchema,
  lessonContentSchema,
  type AcademyLevelNumber,
  type CoursesFile,
  type LessonContent,
} from './types';

export type LoadAcademyOptions = {
  coursesFile?: string;
  syllabusFiles?: string[];
  lessonFiles?: string[];
};

export type LoadAcademyResult = {
  version: number;
  coursesLoaded: number;
  lessonsLoaded: number;
  contentsLoaded: number;
  keptEdited: number;
};

type LessonMeta = {
  slug: string;
  level: AcademyLevelNumber;
  categorySlug: string;
  requires: string[];
};

function readJsonFile(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as unknown;
}

const ROWS_PER_STATEMENT = 100;

function inBatches<T>(rows: readonly T[]): T[][] {
  const batches: T[][] = [];
  for (let start = 0; start < rows.length; start += ROWS_PER_STATEMENT) {
    batches.push(rows.slice(start, start + ROWS_PER_STATEMENT));
  }
  return batches;
}

function jsonValuesEqual(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (typeof left !== typeof right) return false;
  if (left === null || right === null) return false;
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right)) return false;
    if (left.length !== right.length) return false;
    return left.every((item, index) => jsonValuesEqual(item, right[index]));
  }
  if (typeof left === 'object' && typeof right === 'object') {
    const leftRecord = left as Record<string, unknown>;
    const rightRecord = right as Record<string, unknown>;
    const leftKeys = Object.keys(leftRecord);
    const rightKeys = Object.keys(rightRecord);
    if (leftKeys.length !== rightKeys.length) return false;
    return leftKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(rightRecord, key) &&
        jsonValuesEqual(leftRecord[key], rightRecord[key]),
    );
  }
  return false;
}

/**
 * Validates courses.json structure and prerequisite rules:
 * - all slugs are unique
 * - every `requires` slug exists
 * - every `requires` slug is at the same or a lower level
 * - prerequisite graph contains no cycles
 */
export function validateCoursesOutline(raw: unknown): CoursesFile {
  const parsed = coursesFileSchema.parse(raw);

  const seenCategories = new Set<string>();
  const seenCourses = new Set<string>();
  const lessonMetaBySlug = new Map<string, LessonMeta>();

  for (const category of parsed.categories) {
    if (seenCategories.has(category.slug)) {
      throw new Error(`Duplicate category slug "${category.slug}" in courses file.`);
    }
    seenCategories.add(category.slug);

    const seenLevels = new Set<number>();
    for (const levelEntry of category.levels) {
      if (seenLevels.has(levelEntry.level)) {
        throw new Error(
          `Duplicate level ${levelEntry.level} in category "${category.slug}".`,
        );
      }
      seenLevels.add(levelEntry.level);

      for (const courseModule of levelEntry.modules) {
        if (seenCourses.has(courseModule.slug)) {
          throw new Error(
            `Duplicate module slug "${courseModule.slug}" in courses file.`,
          );
        }
        seenCourses.add(courseModule.slug);

        for (const lesson of courseModule.lessons) {
          if (lessonMetaBySlug.has(lesson.slug)) {
            throw new Error(
              `Duplicate lesson slug "${lesson.slug}" in courses file.`,
            );
          }
          lessonMetaBySlug.set(lesson.slug, {
            slug: lesson.slug,
            level: levelEntry.level,
            categorySlug: category.slug,
            requires: lesson.requires,
          });
        }
      }
    }
  }

  // Validate existence and level ordering of every prerequisite.
  for (const meta of lessonMetaBySlug.values()) {
    for (const requiredSlug of meta.requires) {
      if (requiredSlug === meta.slug) {
        throw new Error(
          `Lesson "${meta.slug}" cannot require itself (prerequisite cycle).`,
        );
      }

      const target = lessonMetaBySlug.get(requiredSlug);
      if (!target) {
        throw new Error(
          `Lesson "${meta.slug}" requires unknown lesson slug "${requiredSlug}".`,
        );
      }

      if (target.level > meta.level) {
        throw new Error(
          `Lesson "${meta.slug}" (level ${meta.level}) cannot require "${requiredSlug}" from higher level ${target.level}.`,
        );
      }
    }
  }

  // Detect any cycle in the prerequisite graph using 3-color DFS.
  // 0 = unvisited, 1 = visiting, 2 = visited.
  const state = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];

  const visit = (slug: string): void => {
    state.set(slug, 1);
    stack.push(slug);

    const meta = lessonMetaBySlug.get(slug);
    if (meta) {
      for (const requiredSlug of meta.requires) {
        const nextState = state.get(requiredSlug) ?? 0;
        if (nextState === 1) {
          const cycleStart = stack.indexOf(requiredSlug);
          const cyclePath = [...stack.slice(cycleStart), requiredSlug].join(' -> ');
          throw new Error(`Prerequisite cycle detected: ${cyclePath}`);
        }
        if (nextState === 0) {
          visit(requiredSlug);
        }
      }
    }

    stack.pop();
    state.set(slug, 2);
  };

  for (const slug of lessonMetaBySlug.keys()) {
    if ((state.get(slug) ?? 0) === 0) {
      visit(slug);
    }
  }

  return parsed;
}

export function parseLessonFileName(filePath: string): {
  slug: string;
  locale: LocaleCode;
} {
  const baseName = path.basename(filePath);
  const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(en|ar)\.json$/.exec(baseName);
  if (!match || !match[1] || !match[2]) {
    throw new Error(
      `Invalid academy lesson file name "${baseName}". Expected "<slug>.<en|ar>.json".`,
    );
  }

  return {
    slug: match[1],
    locale: match[2] as LocaleCode,
  };
}

function collectJsonFilesRecursively(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const results: string[] = [];
  const entries = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsonFilesRecursively(fullPath));
    } else if (entry.isFile() && /\.(en|ar)\.json$/.test(entry.name)) {
      results.push(fullPath);
    }
  }

  return results;
}

export function discoverDefaultAcademyFiles(): {
  coursesFile: string;
  syllabusFiles: string[];
  lessonFiles: string[];
} {
  const coursesFile = resolveProductPath('content', 'academy', 'courses.json');
  const academyRoot = path.dirname(coursesFile);
  const lessonsDir = path.join(academyRoot, 'lessons');
  const syllabusDir = path.join(academyRoot, 'syllabus');
  const lessonFiles = collectJsonFilesRecursively(lessonsDir);
  const syllabusFiles = fs.existsSync(syllabusDir)
    ? fs
        .readdirSync(syllabusDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
        .map((entry) => path.join(syllabusDir, entry.name))
        .sort()
    : [];

  return { coursesFile, syllabusFiles, lessonFiles };
}

type ParsedLessonFile = {
  slug: string;
  locale: LocaleCode;
  version: number;
  content: LessonContent;
};

function knownCategorySlugs(coursesFile: string, base: CoursesFile): Set<string> {
  const productCategories = path.resolve(path.dirname(coursesFile), '..', 'categories.json');
  const localCategories = path.join(path.dirname(coursesFile), 'categories.json');
  const categoriesFile = fs.existsSync(productCategories) ? productCategories : localCategories;
  if (!fs.existsSync(categoriesFile)) {
    return new Set(base.categories.map((category) => category.slug));
  }
  const parsed = z.array(z.object({ slug: z.string() }).passthrough()).parse(
    readJsonFile(categoriesFile),
  );
  return new Set(parsed.map((category) => category.slug));
}

function applySyllabusFiles(
  base: CoursesFile,
  syllabusFiles: string[],
  coursesFile: string,
): { outline: CoursesFile; versionByCategory: Map<string, number> } {
  const knownCategories = knownCategorySlugs(coursesFile, base);
  const categories = new Map(base.categories.map((category) => [category.slug, category]));
  const versionByCategory = new Map(base.categories.map((category) => [category.slug, base.version]));
  for (const syllabusFile of syllabusFiles) {
    const expectedField = path.basename(syllabusFile, '.json');
    const parsed = validateCoursesOutline(readJsonFile(syllabusFile));
    if (parsed.categories.length !== 1 || parsed.categories[0]?.slug !== expectedField) {
      throw new Error(
        `Syllabus file "${syllabusFile}" must contain exactly its own "${expectedField}" category.`,
      );
    }
    const replacement = parsed.categories[0]!;
    const original = categories.get(expectedField);
    if (!original && !knownCategories.has(expectedField)) {
      throw new Error(
        `Syllabus file "${syllabusFile}" has field "${expectedField}" which is missing from "${path.resolve(path.dirname(coursesFile), '..', 'categories.json')}".`,
      );
    }
    const replacementLessons = new Map<
      string,
      { level: number; moduleSlug: string }
    >();
    for (const level of replacement.levels) {
      for (const courseModule of level.modules) {
        for (const lesson of courseModule.lessons) {
          replacementLessons.set(lesson.slug, {
            level: level.level,
            moduleSlug: courseModule.slug,
          });
        }
      }
    }
    const missing: string[] = [];
    if (original) {
      for (const oldLevel of original.levels) {
        for (const oldModule of oldLevel.modules) {
          for (const oldLesson of oldModule.lessons) {
            const current = replacementLessons.get(oldLesson.slug);
            if (!current) missing.push(oldLesson.slug);
            else if (
              current.level !== oldLevel.level ||
              current.moduleSlug !== oldModule.slug
            ) {
              throw new Error(
                `Syllabus file "${syllabusFile}" moves existing lesson "${oldLesson.slug}" from level ${oldLevel.level}, module "${oldModule.slug}".`,
              );
            }
          }
        }
      }
    }
    if (missing.length > 0) {
      throw new Error(
        `Syllabus file "${syllabusFile}" drops existing lesson slug(s): ${missing.join(', ')}.`,
      );
    }
    categories.set(expectedField, replacement);
    versionByCategory.set(expectedField, parsed.version);
  }
  return {
    outline: validateCoursesOutline({
      ...base,
      categories: [...categories.values()],
    }),
    versionByCategory,
  };
}

export async function loadAcademyContent(
  db: Db,
  options: LoadAcademyOptions = {},
): Promise<LoadAcademyResult> {
  let coursesFile = options.coursesFile;
  let lessonFiles = options.lessonFiles;
  let syllabusFiles = options.syllabusFiles;
  if (
    coursesFile === undefined ||
    lessonFiles === undefined ||
    syllabusFiles === undefined
  ) {
    const defaults = discoverDefaultAcademyFiles();
    coursesFile = coursesFile ?? defaults.coursesFile;
    lessonFiles = lessonFiles ?? defaults.lessonFiles;
    // A custom starting outline must never accidentally load product syllabi.
    syllabusFiles = syllabusFiles ??
      (options.coursesFile === undefined ? defaults.syllabusFiles : []);
  }

  const startingOutline = validateCoursesOutline(readJsonFile(coursesFile));
  const { outline, versionByCategory } = applySyllabusFiles(
    startingOutline,
    syllabusFiles,
    coursesFile,
  );

  const lessonCategoryBySlug = new Map<string, string>();
  for (const category of outline.categories) {
    for (const levelEntry of category.levels) {
      for (const courseModule of levelEntry.modules) {
        for (const lesson of courseModule.lessons) {
          lessonCategoryBySlug.set(lesson.slug, category.slug);
        }
      }
    }
  }

  const parsedLessonFiles: ParsedLessonFile[] = [];
  const seenLessonLocaleKeys = new Set<string>();

  for (const filePath of lessonFiles) {
    const { slug, locale } = parseLessonFileName(filePath);
    const expectedCategory = lessonCategoryBySlug.get(slug);
    if (!expectedCategory) {
      throw new Error(
        `Lesson file "${filePath}" references slug "${slug}" which is not defined in "${coursesFile}".`,
      );
    }

    const parentDirName = path.basename(path.dirname(filePath));
    if (parentDirName !== expectedCategory) {
      throw new Error(
        `Lesson file "${filePath}" belongs to category "${expectedCategory}" and must sit inside a "${expectedCategory}" folder (found "${parentDirName}").`,
      );
    }

    const dedupeKey = `${slug}:${locale}`;
    if (seenLessonLocaleKeys.has(dedupeKey)) {
      throw new Error(
        `Duplicate lesson content file for slug "${slug}" and locale "${locale}".`,
      );
    }
    seenLessonLocaleKeys.add(dedupeKey);

    const parsedContent = lessonContentSchema.parse(readJsonFile(filePath));
    parsedLessonFiles.push({
      slug,
      locale,
      version: versionByCategory.get(expectedCategory) ?? outline.version,
      content: parsedContent,
    });
  }

  const enContentBySlug = new Map(parsedLessonFiles.filter((entry) => entry.locale === 'en').map((entry) => [entry.slug, entry.content]));
  const pictureEntriesByLesson = loadPictureEntriesByLesson(picturesRoot());
  const importedPictures = new Map((await db.select({ fileSha256: lessonPictureFiles.fileSha256, uploadId: lessonPictureFiles.uploadId }).from(lessonPictureFiles)).map((row) => [row.fileSha256, row.uploadId]));

  const now = new Date();
  let coursesLoaded = 0;
  let lessonsLoaded = 0;
  let contentsLoaded = 0;
  let keptEdited = 0;

  await db.transaction(async (tx) => {
    const lessonIdBySlug = new Map<string, string>();

    // Lessons whose current published content was edited through the admin
    // editor keep their administrator-written title and objectives when lesson
    // files are loaded again.
    const existingLessonRows = await tx
      .select({
        id: lessons.id,
        slug: lessons.slug,
        title: lessons.title,
        objectives: lessons.objectives,
      })
      .from(lessons);
    const existingLessonBySlug = new Map(
      existingLessonRows.map((row) => [row.slug, row]),
    );
    const publishedContentRows = await tx
      .select({
        lessonId: lessonContents.lessonId,
        locale: lessonContents.locale,
        version: lessonContents.version,
        source: lessonContents.source,
      })
      .from(lessonContents)
      .where(eq(lessonContents.status, 'published'))
      .orderBy(desc(lessonContents.version));
    const latestSourceByLessonLocale = new Map<string, string>();
    for (const row of publishedContentRows) {
      const key = `${row.lessonId}:${row.locale}`;
      if (!latestSourceByLessonLocale.has(key)) {
        latestSourceByLessonLocale.set(key, row.source);
      }
    }
    const editedLessonIds = new Set<string>();
    for (const [key, source] of latestSourceByLessonLocale) {
      if (source !== 'file') {
        editedLessonIds.add(key.slice(0, key.lastIndexOf(':')));
      }
    }

    // Written in batches: this runs at every start, and one statement for each
    // of the many lessons would make the person wait.
    const courseIdBySlug = new Map<string, string>();
    const courseRows = outline.categories.flatMap((category) =>
      category.levels.flatMap((levelEntry) =>
        levelEntry.modules.map((courseModule, moduleIndex) => ({
          id: crypto.randomUUID(),
          categorySlug: category.slug,
          level: levelEntry.level,
          slug: courseModule.slug,
          title: courseModule.title,
          summary: courseModule.summary,
          sort: moduleIndex + 1,
          updatedAt: now,
        })),
      ),
    );
    for (const rows of inBatches(courseRows)) {
      const saved = await tx
        .insert(courses)
        .values(rows)
        .onConflictDoUpdate({
          target: courses.slug,
          set: {
            categorySlug: sql`excluded.category_slug`,
            level: sql`excluded.level`,
            title: sql`excluded.title`,
            summary: sql`excluded.summary`,
            sort: sql`excluded.sort`,
            updatedAt: now,
          },
        })
        .returning({ id: courses.id, slug: courses.slug });
      for (const row of saved) courseIdBySlug.set(row.slug, row.id);
    }
    coursesLoaded = courseRows.length;

    const lessonRows = outline.categories.flatMap((category) =>
      category.levels.flatMap((levelEntry) =>
        levelEntry.modules.flatMap((courseModule) =>
          courseModule.lessons.map((lessonOutline, lessonIndex) => {
            const courseId = courseIdBySlug.get(courseModule.slug);
            if (!courseId) {
              throw new Error(`Failed to upsert course "${courseModule.slug}".`);
            }
            const existingLesson = existingLessonBySlug.get(lessonOutline.slug);
            const keepEditedMetadata =
              existingLesson !== undefined && editedLessonIds.has(existingLesson.id);
            return {
              id: crypto.randomUUID(),
              courseId,
              slug: lessonOutline.slug,
              sort: lessonIndex + 1,
              title: keepEditedMetadata ? existingLesson.title : lessonOutline.title,
              objectives: keepEditedMetadata
                ? existingLesson.objectives
                : lessonOutline.objectives,
              requires: lessonOutline.requires,
              minutes: lessonOutline.minutes,
              updatedAt: now,
            };
          }),
        ),
      ),
    );
    for (const rows of inBatches(lessonRows)) {
      const saved = await tx
        .insert(lessons)
        .values(rows)
        .onConflictDoUpdate({
          target: lessons.slug,
          set: {
            courseId: sql`excluded.course_id`,
            sort: sql`excluded.sort`,
            title: sql`excluded.title`,
            objectives: sql`excluded.objectives`,
            requires: sql`excluded.requires`,
            minutes: sql`excluded.minutes`,
            updatedAt: now,
          },
        })
        .returning({ id: lessons.id, slug: lessons.slug });
      for (const row of saved) lessonIdBySlug.set(row.slug, row.id);
    }
    lessonsLoaded = lessonRows.length;

    const contentKey = (lessonId: string, locale: string, version: number): string =>
      `${lessonId}:${locale}:${version}`;
    const existingContents = new Map(
      (
        await tx
          .select({
            lessonId: lessonContents.lessonId,
            locale: lessonContents.locale,
            version: lessonContents.version,
            content: lessonContents.content,
            status: lessonContents.status,
            source: lessonContents.source,
          })
          .from(lessonContents)
          .where(
            inArray(lessonContents.version, [
              ...new Set(parsedLessonFiles.map((entry) => entry.version)),
            ]),
          )
      ).map((row) => [contentKey(row.lessonId, row.locale, row.version), row]),
    );

    for (const fileEntry of parsedLessonFiles) {
      const lessonId = lessonIdBySlug.get(fileEntry.slug);
      if (!lessonId) {
        continue;
      }

      const latestSource = latestSourceByLessonLocale.get(
        `${lessonId}:${fileEntry.locale}`,
      );
      if (latestSource !== undefined && latestSource !== 'file') {
        keptEdited += 1;
        continue;
      }

      const merged = applyLessonPictures(enContentBySlug.get(fileEntry.slug) ?? fileEntry.content, fileEntry.content, pictureEntriesByLesson.get(fileEntry.slug) ?? [], importedPictures);
      const contentRecord: Record<string, unknown> = { ...merged.content };
      const existingRow = existingContents.get(
        contentKey(lessonId, fileEntry.locale, fileEntry.version),
      );
      const sameContent =
        existingRow !== undefined &&
        jsonValuesEqual(existingRow.content, contentRecord);

      if (
        existingRow &&
        sameContent &&
        existingRow.status === 'published' &&
        existingRow.source === 'file'
      ) {
        // Nothing changed since the last start.
      } else if (existingRow && sameContent) {
        await tx
          .update(lessonContents)
          .set({
            content: contentRecord,
            status: 'published',
            source: 'file',
            updatedAt: now,
          })
          .where(
            and(
              eq(lessonContents.lessonId, lessonId),
              eq(lessonContents.locale, fileEntry.locale),
              eq(lessonContents.version, fileEntry.version),
            ),
          );
      } else {
        await tx
          .insert(lessonContents)
          .values({
            id: crypto.randomUUID(),
            lessonId,
            locale: fileEntry.locale,
            version: fileEntry.version,
            content: contentRecord,
            trust: 'general_ai',
            status: 'published',
            source: 'file',
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [
              lessonContents.lessonId,
              lessonContents.locale,
              lessonContents.version,
            ],
            set: {
              content: contentRecord,
              trust: 'general_ai',
              reviewedBy: null,
              status: 'published',
              source: 'file',
              updatedAt: now,
            },
          });
      }

      contentsLoaded += 1;
    }
  });

  try {
    const jobs = await import('../../server/jobs');
    if (jobs.isJobRegistered('search.index-lessons')) {
      await jobs.enqueueJob('search.index-lessons', null, {}, {
        dedupeKey: 'search.index-lessons',
        db,
      });
    }
  } catch (error) {
    // The job system loads only inside the app. A script such as
    // reset-password.ts opens the database without it, which is no fault: the
    // app plans this job itself at its next start.
    if (process.env.NEXT_RUNTIME) {
      logEvent('warn', 'academy.search_index_enqueue_failed', {
        reason: error instanceof Error ? error.name : 'unknown',
      });
    }
  }

  return {
    version: outline.version,
    coursesLoaded,
    lessonsLoaded,
    contentsLoaded,
    keptEdited,
  };
}

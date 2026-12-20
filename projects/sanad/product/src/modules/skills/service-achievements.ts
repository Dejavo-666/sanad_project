import 'server-only';
import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  achievements,
  courseTests,
  courses,
  lessonProgress,
  lessons,
  practicalSubmissions,
  practicalTasks,
  type AchievementKind,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { getCourseProgress } from '@/modules/academy/service';
import type { CourseProgressModule } from '@/modules/academy/types';
import { getPracticalDefinition } from './practical-definitions';
import { levelsDoneForCategory } from './level-facts';
import { isModuleDone } from './rules';
import {
  isUniqueViolation,
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import { PUBLIC_CODE_ALPHABET, PUBLIC_CODE_LENGTH } from './types';

export {
  getAchievementsForUser,
  buildAchievementViews,
} from './achievement-views';
export {
  lookupPublicCertificate,
  getPublicCertificate,
  getOwnedCertificateByCode,
  setAchievementVisibility,
  getLearningRecord,
} from './service-certificates';

export function generatePublicCode(): string {
  let code = '';
  for (let index = 0; index < PUBLIC_CODE_LENGTH; index += 1) {
    const position = crypto.randomInt(0, PUBLIC_CODE_ALPHABET.length);
    code += PUBLIC_CODE_ALPHABET[position] ?? 'A';
  }
  return code;
}

type InsertAchievementInput = {
  userId: string;
  kind: AchievementKind;
  refId: string;
  data: Record<string, unknown>;
};

export async function insertAchievementIfMissing(
  db: Db,
  input: InsertAchievementInput,
): Promise<{ id: string; inserted: boolean }> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = crypto.randomUUID();
    const publicCode = generatePublicCode();
    try {
      const inserted = await db
        .insert(achievements)
        .values({
          id,
          userId: input.userId,
          kind: input.kind,
          refId: input.refId,
          publicCode,
          data: input.data,
          public: true,
          revokedAt: null,
        })
        .onConflictDoNothing({
          target: [
            achievements.userId,
            achievements.kind,
            achievements.refId,
          ],
        })
        .returning({ id: achievements.id });
      if (inserted[0]) {
        return { id: inserted[0].id, inserted: true };
      }
      const [existing] = await db
        .select({ id: achievements.id })
        .from(achievements)
        .where(
          and(
            eq(achievements.userId, input.userId),
            eq(achievements.kind, input.kind),
            eq(achievements.refId, input.refId),
          ),
        )
        .limit(1);
      if (existing) {
        return { id: existing.id, inserted: false };
      }
    } catch (error) {
      if (isUniqueViolation(error)) {
        continue;
      }
      throw error;
    }
  }
  throw new AppError('internal', 500, {
    reason: 'public_code_generation_failed',
  });
}

type ModuleCompletionFacts = {
  latestLessonCompletedAt: Date | null;
  firstPassedTestAt: Date | null;
};

function earlierDate(current: Date | null, candidate: Date): Date {
  if (!current || candidate.getTime() < current.getTime()) return candidate;
  return current;
}

function laterDate(current: Date | null, candidate: Date | null): Date | null {
  if (!candidate) return current;
  if (!current || candidate.getTime() > current.getTime()) return candidate;
  return current;
}

async function loadModuleCompletionFacts(
  db: Db,
  userId: string,
): Promise<Map<string, ModuleCompletionFacts>> {
  const [lessonRows, testRows] = await Promise.all([
    db
      .select({
        courseId: lessons.courseId,
        completedAt: lessonProgress.completedAt,
        updatedAt: lessonProgress.updatedAt,
        createdAt: lessonProgress.createdAt,
      })
      .from(lessonProgress)
      .innerJoin(lessons, eq(lessonProgress.lessonId, lessons.id))
      .where(
        and(
          eq(lessonProgress.userId, userId),
          eq(lessonProgress.status, 'completed'),
        ),
      ),
    db
      .select({
        courseId: courseTests.courseId,
        submittedAt: courseTests.submittedAt,
      })
      .from(courseTests)
      .where(
        and(eq(courseTests.userId, userId), eq(courseTests.passed, true)),
      ),
  ]);

  const facts = new Map<string, ModuleCompletionFacts>();
  const factsFor = (courseId: string): ModuleCompletionFacts => {
    const existing = facts.get(courseId);
    if (existing) return existing;
    const created: ModuleCompletionFacts = {
      latestLessonCompletedAt: null,
      firstPassedTestAt: null,
    };
    facts.set(courseId, created);
    return created;
  };

  for (const row of lessonRows) {
    const completedAt = row.completedAt ?? row.updatedAt ?? row.createdAt;
    const entry = factsFor(row.courseId);
    entry.latestLessonCompletedAt = laterDate(
      entry.latestLessonCompletedAt,
      completedAt,
    );
  }
  for (const row of testRows) {
    if (!row.submittedAt) continue;
    const entry = factsFor(row.courseId);
    entry.firstPassedTestAt = earlierDate(
      entry.firstPassedTestAt,
      row.submittedAt,
    );
  }
  return facts;
}

function moduleEarnedAt(
  courseModule: CourseProgressModule,
  facts: ModuleCompletionFacts | undefined,
  fallback: Date,
): Date {
  const passedAt = facts?.firstPassedTestAt ?? null;
  if (courseModule.finished) {
    return (
      laterDate(facts?.latestLessonCompletedAt ?? null, passedAt) ??
      passedAt ??
      fallback
    );
  }
  if (courseModule.testedOut) {
    return passedAt ?? fallback;
  }
  return fallback;
}

function sameDataValue(current: unknown, next: unknown): boolean {
  if (current === next) return true;
  return JSON.stringify(current) === JSON.stringify(next);
}

async function upsertAchievementFacts(
  db: Db,
  input: InsertAchievementInput,
): Promise<{ id: string; inserted: boolean; updated: boolean }> {
  const inserted = await insertAchievementIfMissing(db, input);
  if (inserted.inserted) {
    return { id: inserted.id, inserted: true, updated: false };
  }
  const [existing] = await db
    .select({ id: achievements.id, data: achievements.data })
    .from(achievements)
    .where(eq(achievements.id, inserted.id))
    .limit(1);
  if (!existing) {
    return { id: inserted.id, inserted: false, updated: false };
  }
  const changedKeys = Object.entries(input.data)
    .filter(([key, value]) => !sameDataValue(existing.data[key], value))
    .map(([key]) => key);
  if (changedKeys.length === 0) {
    return { id: existing.id, inserted: false, updated: false };
  }
  const nextData = { ...existing.data, ...input.data };
  const conditions = changedKeys.map(
    (key) =>
      sql`${achievements.data}->>${key} IS DISTINCT FROM ${String(input.data[key])}`,
  );
  const updated = await db
    .update(achievements)
    .set({ data: nextData })
    .where(and(eq(achievements.id, existing.id), ...conditions))
    .returning({ id: achievements.id });
  return {
    id: existing.id,
    inserted: false,
    updated: updated.length > 0,
  };
}

export async function syncAchievements(
  userId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<number> {
  const db = await resolveSkillsDb(dbOrOptions);
  const now = new Date();
  let insertedCount = 0;

  const progress = await getCourseProgress(userId, db);
  const completionFacts = await loadModuleCompletionFacts(db, userId);
  const moduleDoneAt = new Map<string, Date>();
  for (const courseModule of progress.modules) {
    const doneAt = moduleEarnedAt(
      courseModule,
      completionFacts.get(courseModule.courseId),
      now,
    );
    moduleDoneAt.set(courseModule.courseId, doneAt);
    if (!courseModule.finished && !courseModule.testedOut) continue;
    const status = courseModule.finished ? 'finished' : 'tested_out';
    const result = await upsertAchievementFacts(db, {
      userId,
      kind: 'course',
      refId: courseModule.courseId,
      data: { status, earnedAt: doneAt.toISOString() },
    });
    if (result.inserted) insertedCount += 1;
  }

  const categorySlugs = Array.from(
    new Set(progress.modules.map((courseModule) => courseModule.categorySlug)),
  );
  for (const categorySlug of categorySlugs) {
    const levelsDone = levelsDoneForCategory(progress.modules, categorySlug);
    for (const level of [1, 2, 3, 4] as const) {
      if (!levelsDone[String(level) as '1' | '2' | '3' | '4']) continue;
      const levelModules = progress.modules.filter(
        (courseModule) =>
          courseModule.categorySlug === categorySlug &&
          courseModule.level === level &&
          isModuleDone({
            finished: courseModule.finished,
            testedOut: courseModule.testedOut,
            writtenLessons: courseModule.writtenLessons,
          }),
      );
      const levelDoneAt = levelModules.reduce<Date | null>((latest, module) => {
        const doneAt = moduleDoneAt.get(module.courseId) ?? null;
        return laterDate(latest, doneAt);
      }, null);
      const earnedAt = levelDoneAt ?? now;
      const result = await upsertAchievementFacts(db, {
        userId,
        kind: 'skill',
        refId: `${categorySlug}:${level}`,
        data: { field: categorySlug, level, earnedAt: earnedAt.toISOString() },
      });
      if (result.inserted) insertedCount += 1;
    }
  }

  const approved = await db
    .select({
      id: practicalSubmissions.id,
      taskId: practicalSubmissions.taskId,
      decidedAt: practicalSubmissions.decidedAt,
      createdAt: practicalSubmissions.createdAt,
      categorySlug: courses.categorySlug,
      courseLevel: courses.level,
    })
    .from(practicalSubmissions)
    .leftJoin(
      practicalTasks,
      eq(practicalSubmissions.taskId, practicalTasks.id),
    )
    .leftJoin(courses, eq(practicalTasks.courseId, courses.id))
    .where(
      and(
        eq(practicalSubmissions.userId, userId),
        eq(practicalSubmissions.status, 'approved'),
      ),
    );
  const approvedIds = new Set(approved.map((entry) => entry.id));

  for (const entry of approved) {
    const definition = getPracticalDefinition(entry.taskId);
    const result = await insertAchievementIfMissing(db, {
      userId,
      kind: 'practical',
      refId: entry.id,
      data: {
        taskId: entry.taskId,
        field: definition?.field ?? entry.categorySlug ?? null,
        level: definition?.level ?? entry.courseLevel ?? null,
        earnedAt: (entry.decidedAt ?? entry.createdAt).toISOString(),
      },
    });
    if (result.inserted) insertedCount += 1;
  }

  const practicalAchievements = await db
    .select({
      id: achievements.id,
      refId: achievements.refId,
      revokedAt: achievements.revokedAt,
    })
    .from(achievements)
    .where(
      and(
        eq(achievements.userId, userId),
        eq(achievements.kind, 'practical'),
      ),
    );
  for (const row of practicalAchievements) {
    if (approvedIds.has(row.refId) || row.revokedAt !== null) continue;
    await db
      .update(achievements)
      .set({ revokedAt: now })
      .where(eq(achievements.id, row.id));
  }

  return insertedCount;
}

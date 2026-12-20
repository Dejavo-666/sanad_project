import 'server-only';
import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  achievements,
  courses,
  practicalSubmissions,
  practicalTasks,
  type AchievementKind,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { getCourseProgress } from '@/modules/academy/service';
import { getPracticalDefinition } from './practical-definitions';
import { levelsDoneForCategory } from './level-facts';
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

export async function syncAchievements(
  userId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<number> {
  const db = await resolveSkillsDb(dbOrOptions);
  const now = new Date();
  const nowIso = now.toISOString();
  let insertedCount = 0;

  const progress = await getCourseProgress(userId, db);
  for (const courseModule of progress.modules) {
    if (!courseModule.finished && !courseModule.testedOut) continue;
    const status = courseModule.finished ? 'finished' : 'tested_out';
    const result = await insertAchievementIfMissing(db, {
      userId,
      kind: 'course',
      refId: courseModule.courseId,
      data: { status, earnedAt: nowIso },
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
      const result = await insertAchievementIfMissing(db, {
        userId,
        kind: 'skill',
        refId: `${categorySlug}:${level}`,
        data: { field: categorySlug, level, earnedAt: nowIso },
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

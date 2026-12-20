import crypto from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { getSkillProfile } from '@/modules/skills/service';
import { seedSkillsUser } from './helpers';

async function ensurePublishedLesson(
  db: Db,
  lessonId: string,
  at: Date,
): Promise<void> {
  const [published] = await db
    .select({ id: schema.lessonContents.id })
    .from(schema.lessonContents)
    .where(
      and(
        eq(schema.lessonContents.lessonId, lessonId),
        eq(schema.lessonContents.status, 'published'),
      ),
    )
    .limit(1);
  if (published) return;
  const [latest] = await db
    .select({ version: schema.lessonContents.version })
    .from(schema.lessonContents)
    .where(eq(schema.lessonContents.lessonId, lessonId))
    .limit(1);
  await db.insert(schema.lessonContents).values({
    id: crypto.randomUUID(),
    lessonId,
    locale: 'en',
    version: (latest?.version ?? 0) + 1,
    content: {
      minutes: 5,
      recap: '',
      objectiveBlocks: [],
      intro: '',
      blocks: [],
      keyPoints: [],
      exercise: { title: '', steps: [], doneWhen: '', safety: [] },
      quiz: [],
    },
    trust: 'general_ai',
    status: 'published',
    createdAt: at,
    updatedAt: at,
  });
}

async function markModuleFinished(
  db: Db,
  userId: string,
  courseId: string,
  at: Date,
): Promise<void> {
  const moduleLessons = await db
    .select({ id: schema.lessons.id })
    .from(schema.lessons)
    .where(eq(schema.lessons.courseId, courseId));
  if (moduleLessons.length === 0) {
    throw new Error(`Module ${courseId} has no lessons to finish.`);
  }
  await ensurePublishedLesson(db, moduleLessons[0]!.id, at);
  for (const lesson of moduleLessons) {
    await db
      .insert(schema.lessonProgress)
      .values({
        id: crypto.randomUUID(),
        userId,
        lessonId: lesson.id,
        status: 'completed',
        reachedBlocks: [0],
        completedAt: at,
        createdAt: at,
        updatedAt: at,
      })
      .onConflictDoUpdate({
        target: [
          schema.lessonProgress.userId,
          schema.lessonProgress.lessonId,
        ],
        set: { status: 'completed', completedAt: at, updatedAt: at },
      });
  }
  await db.insert(schema.courseTests).values({
    id: crypto.randomUUID(),
    userId,
    courseId,
    locale: 'en',
    questionRefs: { seed: 'fresh-level-facts', questions: [] },
    score: 100,
    passed: true,
    createdAt: at,
    submittedAt: at,
  });
}

async function automotiveLevelOneModules(
  db: Db,
): Promise<Array<{ id: string; slug: string }>> {
  return db
    .select({ id: schema.courses.id, slug: schema.courses.slug })
    .from(schema.courses)
    .where(
      and(
        eq(schema.courses.categorySlug, 'automotive'),
        eq(schema.courses.level, 1),
      ),
    );
}

describe('senior fresh level facts from real course progress', () => {
  let db: Db;

  beforeEach(async () => {
    db = await createTestDb();
  });

  it('keeps a level unfinished until every module of that level is finished and then creates the level achievement', async () => {
    const learner = await seedSkillsUser(db);
    const modules = await automotiveLevelOneModules(db);
    expect(modules.length).toBeGreaterThanOrEqual(2);
    await markModuleFinished(
      db,
      learner.id,
      modules[0]!.id,
      new Date('2026-02-01T10:00:00.000Z'),
    );

    let profile = await getSkillProfile(learner.id, { db });
    let automotive = profile.categories.find((entry) => entry.slug === 'automotive')!;
    expect(
      automotive.modules.find((entry) => entry.courseId === modules[0]!.id)
        ?.finished,
    ).toBe(true);
    expect(automotive.levelsDone['1']).toBe(false);
    expect(automotive.level).toBe('beginner');
    expect(
      profile.achievements.some(
        (entry) => entry.kind === 'skill' && entry.refId === 'automotive:1',
      ),
    ).toBe(false);

    for (const courseModule of modules.slice(1)) {
      await markModuleFinished(
        db,
        learner.id,
        courseModule.id,
        new Date('2026-02-02T10:00:00.000Z'),
      );
    }
    profile = await getSkillProfile(learner.id, { db });
    automotive = profile.categories.find((entry) => entry.slug === 'automotive')!;
    expect(automotive.levelsDone['1']).toBe(true);
    expect(automotive.level).toBe('developing');
    expect(
      profile.achievements.some(
        (entry) => entry.kind === 'skill' && entry.refId === 'automotive:1',
      ),
    ).toBe(true);
  });

  it('keeps a level unfinished when one module has no written lessons and names it in the next step', async () => {
    const learner = await seedSkillsUser(db);
    const modules = await automotiveLevelOneModules(db);
    for (const courseModule of modules) {
      await markModuleFinished(
        db,
        learner.id,
        courseModule.id,
        new Date('2026-02-02T10:00:00.000Z'),
      );
    }
    await db.insert(schema.courses).values({
      id: crypto.randomUUID(),
      categorySlug: 'automotive',
      level: 1,
      slug: 'auto-l1-unwritten-extra',
      title: {
        en: 'Brake fluid and bleed points',
        ar: 'سائل الفرامل ونقاط النزف',
      },
      summary: {
        en: 'A module whose lessons have not been written yet.',
        ar: 'وحدة لم تُكتب دروسها بعد.',
      },
      sort: 99,
    });

    const profile = await getSkillProfile(learner.id, { db });
    const automotive = profile.categories.find(
      (entry) => entry.slug === 'automotive',
    )!;
    expect(automotive.levelsDone['1']).toBe(false);
    expect(automotive.level).toBe('beginner');
    expect(automotive.nextStep.missing).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'module_not_written',
          moduleSlug: 'auto-l1-unwritten-extra',
          level: 1,
        }),
      ]),
    );
    expect(
      profile.achievements.some(
        (entry) => entry.kind === 'skill' && entry.refId === 'automotive:1',
      ),
    ).toBe(false);
  });
});

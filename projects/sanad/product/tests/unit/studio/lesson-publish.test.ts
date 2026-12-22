import crypto from 'node:crypto';
import { and, asc, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import { loadAcademyContent } from '@/modules/academy/loader';
import { createLessonForStudio } from '@/modules/lesson-editor/studio';
import {
  createStudioPieces,
  publishPiece,
  saveStudioVersion,
} from '@/modules/studio/service';
import { cleanFilterLesson } from '@/server/ai/scripted-studio-content';

describe('studio lesson publication', () => {
  it('creates a normal academy lesson at the end of its module and the loader keeps it', async () => {
    const db = await createTestDb();
    const actorId = crypto.randomUUID();
    const now = new Date();
    await db.insert(schema.user).values({
      id: actorId,
      name: 'Lesson Admin',
      email: 'lesson-admin@example.com',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.userProfiles).values({
      userId: actorId,
      role: 'admin',
      adultConfirmedAt: now,
      onboardedAt: now,
    });

    const slug = `studio-split-filter-${crypto.randomBytes(3).toString('hex')}`;
    const content = {
      en: cleanFilterLesson('en', 2),
      ar: cleanFilterLesson('ar', 2),
    };
    const created = await createLessonForStudio(
      {
        slug,
        moduleSlug: 'auto-l1-basics',
        categorySlug: 'automotive',
        level: 1,
        title: {
          en: 'Clean the filter of a split air conditioner',
          ar: 'تنظيف فلتر مكيف سبليت',
        },
        objectives: [
          { en: 'Remove the filter safely', ar: 'انزع الفلتر بأمان' },
          { en: 'Refit it when dry', ar: 'أعده بعد أن يجف' },
        ],
        content,
        actorId,
        note: 'Published from the content studio',
        trust: 'general_ai',
      },
      { db },
    );
    expect(created.slug).toBe(slug);
    expect(created.lessonId).toBeTruthy();

    const [course] = await db
      .select({ id: schema.courses.id })
      .from(schema.courses)
      .where(eq(schema.courses.slug, 'auto-l1-basics'));
    const moduleLessons = await db
      .select({ id: schema.lessons.id, slug: schema.lessons.slug, sort: schema.lessons.sort })
      .from(schema.lessons)
      .where(eq(schema.lessons.courseId, course!.id))
      .orderBy(asc(schema.lessons.sort));
    expect(moduleLessons[moduleLessons.length - 1]?.slug).toBe(slug);

    await loadAcademyContent(db);
    const contents = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, created.lessonId),
          eq(schema.lessonContents.status, 'published'),
        ),
      );
    expect(contents).toHaveLength(2);
    expect(contents.every((row) => row.source === 'admin')).toBe(true);
    expect(contents.every((row) => row.trust === 'general_ai')).toBe(true);
    const lessonsAfter = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.id, created.lessonId));
    expect(lessonsAfter).toHaveLength(1);
    expect(lessonsAfter[0]?.requires).toEqual([]);
  });

  it('publishes a studio lesson into the academy and the content loader keeps it', async () => {
    const db = await createTestDb();
    const actorId = crypto.randomUUID();
    const now = new Date();
    await db.insert(schema.user).values({
      id: actorId,
      name: 'Publishing Admin',
      email: 'publishing-admin@example.com',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.userProfiles).values({
      userId: actorId,
      role: 'admin',
      adultConfirmedAt: now,
      onboardedAt: now,
    });
    const [piece] = await createStudioPieces(
      [
        {
          kind: 'lesson',
          categorySlug: 'automotive',
          level: 1,
          title: {
            en: 'Clean the filter of a split air conditioner',
            ar: 'تنظيف فلتر مكيف سبليت',
          },
          objectives: {
            en: ['Remove the filter safely', 'Refit it when dry'],
            ar: ['انزع الفلتر بأمان', 'أعده بعد أن يجف'],
          },
          moduleSlug: 'auto-l1-basics',
        },
      ],
      actorId,
      { db, start: false },
    );
    expect(piece?.slug.startsWith('studio-')).toBe(true);
    await saveStudioVersion(
      piece!.id,
      {
        content: {
          en: cleanFilterLesson('en', 2),
          ar: cleanFilterLesson('ar', 2),
        },
        actorId,
        note: 'Ready for publishing',
      },
      { db },
    );
    await publishPiece({
      pieceId: piece!.id,
      actorId,
      version: 1,
      options: { db },
    });

    const createdLessons = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, piece!.slug));
    expect(createdLessons).toHaveLength(1);
    expect(createdLessons[0]?.courseId).toBeTruthy();
    expect(createdLessons[0]?.requires).toEqual([]);

    await loadAcademyContent(db);
    const lessonsAfter = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, piece!.slug));
    const contentsAfter = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, createdLessons[0]!.id),
          eq(schema.lessonContents.status, 'published'),
        ),
      );
    expect(lessonsAfter).toHaveLength(1);
    expect(contentsAfter).toHaveLength(2);
    expect(contentsAfter.every((row) => row.source === 'admin')).toBe(true);
  });
});

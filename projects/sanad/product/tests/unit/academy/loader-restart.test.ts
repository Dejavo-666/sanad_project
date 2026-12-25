import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { lessonContents, lessons } from '@/db/schema';
import { loadAcademyContent } from '@/modules/academy/loader';

describe('loading the lessons again at the next start', () => {
  it('writes nothing for an unchanged lesson and puts a changed one right', async () => {
    const db = await createTestDb();
    const before = await db
      .select({
        id: lessonContents.id,
        lessonId: lessonContents.lessonId,
        content: lessonContents.content,
        updatedAt: lessonContents.updatedAt,
      })
      .from(lessonContents)
      .orderBy(lessonContents.id);
    expect(before.length).toBeGreaterThan(100);
    const [damaged, hidden] = before;
    await db
      .update(lessonContents)
      .set({ content: { ...damaged!.content, blocks: [] } })
      .where(eq(lessonContents.id, damaged!.id));
    await db
      .update(lessonContents)
      .set({ status: 'draft' })
      .where(eq(lessonContents.id, hidden!.id));
    await db
      .update(lessons)
      .set({ title: { en: 'Old title', ar: 'عنوان قديم' } })
      .where(eq(lessons.id, damaged!.lessonId));

    const result = await loadAcademyContent(db);
    expect(result.contentsLoaded).toBe(before.length);
    expect(result.keptEdited).toBe(0);

    const after = await db
      .select()
      .from(lessonContents)
      .orderBy(lessonContents.id);
    expect(after.map((row) => row.content)).toEqual(before.map((row) => row.content));
    expect(after.every((row) => row.status === 'published')).toBe(true);
    const rewritten = after.filter(
      (row, index) => row.updatedAt.getTime() !== before[index]!.updatedAt.getTime(),
    );
    expect(rewritten.map((row) => row.id).sort()).toEqual(
      [damaged!.id, hidden!.id].sort(),
    );
    const [lesson] = await db
      .select({ title: lessons.title })
      .from(lessons)
      .where(eq(lessons.id, damaged!.lessonId));
    expect(lesson?.title.en).not.toBe('Old title');
  });
});

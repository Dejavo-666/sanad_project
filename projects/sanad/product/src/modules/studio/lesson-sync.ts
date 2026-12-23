import 'server-only';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { lessonContents, lessons, type StudioPiece } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { lessonContentSchema } from '@/modules/academy/types';
import { saveLessonDraft } from '@/modules/lesson-editor/service';
import { createLessonForStudio } from '@/modules/lesson-editor/studio';
import { resolveBrief } from './generation-core';
import { replacedLessonSlug } from './status';

/**
 * Brings a lesson piece that is being published into the academy, inside the
 * same transaction: either the piece is published and the lesson exists, or
 * neither happened.
 */
export async function syncLessonOnPublish(
  tx: Db,
  input: {
    piece: StudioPiece;
    content: unknown;
    actorId: string | null;
    trust: 'general_ai' | 'expert';
  },
): Promise<void> {
  const { piece, trust } = input;
  if (piece.kind !== 'lesson') return;
  const stored = (input.content ?? {}) as { en?: unknown; ar?: unknown };
  const en = lessonContentSchema.safeParse(stored.en);
  const ar = lessonContentSchema.safeParse(stored.ar);
  if (!en.success || !ar.success) {
    throw new AppError('bad_request', 400, { detail: 'version_content_missing' });
  }
  const brief = resolveBrief(piece);
  const objectives = brief.objectives.en.map((text, index) => ({
    en: text,
    ar: brief.objectives.ar[index] ?? text,
  }));
  const content = { en: en.data, ar: ar.data };
  const replaces = replacedLessonSlug(piece);
  if (replaces) {
    const [openDraft] = await tx
      .select({ id: lessonContents.id })
      .from(lessonContents)
      .innerJoin(lessons, eq(lessonContents.lessonId, lessons.id))
      .where(and(eq(lessons.slug, replaces), eq(lessonContents.status, 'draft')))
      .limit(1);
    if (openDraft) {
      // Somebody is working on this lesson; their text is not thrown away.
      throw new AppError('conflict', 409, { detail: 'lesson_draft_exists' });
    }
    await saveLessonDraft(
      replaces,
      { title: brief.title, objectives, content, note: 'Draft from the content studio' },
      { db: tx, actorId: input.actorId ?? undefined, source: 'admin' },
    );
    return;
  }
  await createLessonForStudio(
    {
      slug: piece.slug,
      moduleSlug: brief.moduleSlug ?? undefined,
      categorySlug: piece.categorySlug,
      level: piece.level,
      title: brief.title,
      objectives,
      content,
      actorId: input.actorId,
      note: 'Published from the content studio',
      trust,
    },
    { db: tx },
  );
}

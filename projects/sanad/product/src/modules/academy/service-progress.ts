import 'server-only';
import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  lessonProgress,
  lessons,
  quizAttempts,
  type LessonProgressStatus,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  findPublishedLessonContent,
  maybeRecordCourseFinished,
} from './service-data';
import { parseReachedBlocks } from './service-helpers';
import type {
  LessonProgressView,
  UpdateProgressInput,
} from './types';

export async function updateLessonProgress(
  userId: string,
  lessonId: string,
  input: UpdateProgressInput,
  dbOverride?: Db,
): Promise<LessonProgressView> {
  const db = dbOverride ?? (await getDb());

  const [lessonRow] = await db
    .select({ id: lessons.id, courseId: lessons.courseId })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lessonRow) {
    throw new AppError('not_found', 404);
  }

  const contentMatch = await findPublishedLessonContent(db, lessonId, 'en');
  if (!contentMatch) {
    throw new AppError('not_found', 404);
  }

  const maxBlockIndex = Math.max(0, contentMatch.content.blocks.length - 1);

  if (input.markFinished && contentMatch.content.quiz.length > 0) {
    const passedAttempts = await db
      .select({ id: quizAttempts.id })
      .from(quizAttempts)
      .where(
        and(
          eq(quizAttempts.userId, userId),
          eq(quizAttempts.lessonId, lessonId),
          eq(quizAttempts.passed, true),
        ),
      )
      .limit(1);

    if (passedAttempts.length === 0) {
      throw new AppError('bad_request', 400, {
        reason: 'quiz_required',
      });
    }
  }

  const incomingSet = new Set<number>();

  if (input.blockIndex !== undefined && input.blockIndex <= maxBlockIndex) {
    incomingSet.add(input.blockIndex);
  }
  if (input.reachedBlocks) {
    for (const idx of input.reachedBlocks) {
      if (idx >= 0 && idx <= maxBlockIndex) {
        incomingSet.add(idx);
      }
    }
  }

  const incomingBlocks = Array.from(incomingSet).sort((a, b) => a - b);
  const now = new Date();
  const incomingStatus: LessonProgressStatus = input.markFinished
    ? 'completed'
    : 'in_progress';
  const incomingCompletedAt = input.markFinished ? now : null;

  const saved = await db.transaction(async (tx) => {
    const [savedRow] = await tx
      .insert(lessonProgress)
      .values({
        id: crypto.randomUUID(),
        userId,
        lessonId,
        status: incomingStatus,
        reachedBlocks: incomingBlocks,
        completedAt: incomingCompletedAt,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: {
          status: sql`CASE WHEN ${lessonProgress.status} = 'completed' OR excluded.status = 'completed' THEN 'completed' ELSE 'in_progress' END`,
          reachedBlocks: sql`(
            SELECT COALESCE(
              jsonb_agg(DISTINCT t.elem::integer ORDER BY t.elem::integer),
              '[]'::jsonb
            )
            FROM jsonb_array_elements_text(
              COALESCE(${lessonProgress.reachedBlocks}, '[]'::jsonb) ||
              COALESCE(excluded.reached_blocks, '[]'::jsonb)
            ) AS t(elem)
          )`,
          completedAt: sql`COALESCE(${lessonProgress.completedAt}, excluded.completed_at)`,
          updatedAt: now,
        },
      })
      .returning({
        status: lessonProgress.status,
        reachedBlocks: lessonProgress.reachedBlocks,
        completedAt: lessonProgress.completedAt,
      });
    if (savedRow?.status === 'completed') {
      await maybeRecordCourseFinished(tx, userId, lessonRow.courseId, now);
    }
    return savedRow;
  });

  if (!saved) {
    throw new AppError('internal', 500);
  }

  return {
    lessonId,
    status: saved.status,
    finished: saved.status === 'completed',
    reachedBlocks: parseReachedBlocks(saved.reachedBlocks),
    completedAt: saved.completedAt ? saved.completedAt.toISOString() : null,
  };
}

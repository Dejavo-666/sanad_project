import 'server-only';
import crypto from 'node:crypto';
import { eq, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  lessonContents,
  lessons,
  reports,
  userProfiles,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { enforceReportRateLimit } from '@/server/rate-limit';
import type { LessonReportInput } from './types';

export async function approveLesson(
  reviewerId: string,
  contentId: string,
  dbOverride?: Db,
): Promise<typeof lessonContents.$inferSelect> {
  const db = dbOverride ?? (await getDb());
  const [profile] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, reviewerId))
    .limit(1);
  if (!profile || !['reviewer', 'admin'].includes(profile.role)) {
    throw new AppError('forbidden', 403, { reason: 'reviewer_required' });
  }
  const [contentRow] = await db
    .select({ id: lessonContents.id })
    .from(lessonContents)
    .where(eq(lessonContents.id, contentId))
    .limit(1);
  if (!contentRow) {
    throw new AppError('not_found', 404);
  }
  const [updated] = await db
    .update(lessonContents)
    .set({
      trust: 'expert',
      reviewedBy: reviewerId,
      updatedAt: new Date(),
    })
    .where(eq(lessonContents.id, contentId))
    .returning();
  if (!updated) {
    throw new AppError('internal', 500);
  }
  return updated;
}

export async function reportLesson(
  userId: string,
  lessonIdOrSlug: string,
  input: LessonReportInput,
  dbOverride?: Db,
): Promise<{
  id: string;
  reporterId: string;
  targetType: 'lesson';
  targetId: string;
  reason: string;
  details: string | null;
  status: 'open';
  createdAt: string;
}> {
  const db = dbOverride ?? (await getDb());
  await enforceReportRateLimit(userId, { db });
  const key = typeof lessonIdOrSlug === 'string' ? lessonIdOrSlug.trim() : '';
  if (!key) throw new AppError('not_found', 404);
  const [lessonRow] = await db
    .select({ id: lessons.id, slug: lessons.slug })
    .from(lessons)
    .where(or(eq(lessons.id, key), eq(lessons.slug, key)))
    .limit(1);
  if (!lessonRow) {
    throw new AppError('not_found', 404);
  }
  const reasonRaw =
    typeof input.reason === 'string' && input.reason.trim().length > 0
      ? input.reason.trim().slice(0, 200)
      : 'other';
  const detailsRaw =
    typeof input.details === 'string'
      ? input.details
      : typeof input.note === 'string'
        ? input.note
        : null;
  const details =
    detailsRaw && detailsRaw.trim().length > 0
      ? detailsRaw.trim().slice(0, 2000)
      : null;
  const now = new Date();
  const id = crypto.randomUUID();
  const [inserted] = await db
    .insert(reports)
    .values({
      id,
      reporterId: userId,
      targetType: 'lesson',
      targetId: lessonRow.id,
      reason: reasonRaw,
      details,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({
      target: [reports.reporterId, reports.targetType, reports.targetId],
    })
    .returning();
  if (!inserted) {
    throw new AppError('conflict', 409, { detail: 'already_reported' });
  }
  return {
    id: inserted.id,
    reporterId: inserted.reporterId,
    targetType: 'lesson',
    targetId: inserted.targetId,
    reason: inserted.reason,
    details: inserted.details,
    status: 'open',
    createdAt: inserted.createdAt.toISOString(),
  };
}

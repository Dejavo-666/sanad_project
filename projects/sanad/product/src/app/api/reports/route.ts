import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { reports } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { reportLesson } from '@/modules/academy/service';
import { reportContent } from '@/modules/community/service';
import { afterReport } from '@/modules/moderation/service';
import { apiRoute } from '@/server/http';

const reportSchema = z
  .object({
    targetType: z.enum(['post', 'comment', 'profile', 'fix', 'lesson']),
    targetId: z.string().trim().min(1).max(200),
    reason: z.string().trim().min(1).max(200).optional(),
    details: z.string().trim().max(2000).optional(),
    note: z.string().trim().max(2000).optional(),
  })
  .strict();

export const POST = apiRoute(
  { auth: 'user', body: reportSchema },
  async ({ user, body }) => {
    if (body.targetType === 'lesson') {
      const report = await reportLesson(user.id, body.targetId, {
        reason: body.reason,
        details: body.details ?? body.note,
      });
      await afterReport('lesson', report.targetId, user.id);
      return NextResponse.json({ report }, { status: 201 });
    }
    if (
      body.targetType === 'post' ||
      body.targetType === 'comment' ||
      body.targetType === 'profile'
    ) {
      const report = await reportContent(user.id, {
        targetType: body.targetType,
        targetId: body.targetId,
        reason: body.reason,
        details: body.details ?? body.note,
      });
      if (body.targetType !== 'profile') {
        await afterReport(body.targetType, report.targetId, user.id);
      }
      return NextResponse.json({ report }, { status: 201 });
    }
    const db = await getDb();
    const now = new Date();
    const id = crypto.randomUUID();
    const [inserted] = await db
      .insert(reports)
      .values({
        id,
        reporterId: user.id,
        targetType: body.targetType,
        targetId: body.targetId,
        reason: body.reason?.trim() || 'other',
        details: (body.details ?? body.note)?.trim() || null,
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
    await afterReport('fix', body.targetId, user.id);
    return NextResponse.json(
      {
        report: {
          ...inserted,
          createdAt: inserted.createdAt.toISOString(),
          updatedAt: inserted.updatedAt.toISOString(),
        },
      },
      { status: 201 },
    );
  },
);

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { reportLesson } from '@/modules/academy/service';
import { reportContent } from '@/modules/community/service';
import { reportFix } from '@/modules/fixes/service';
import { afterReport } from '@/modules/moderation/service';
import { reportStudioPiece } from '@/modules/studio/reports';
import { apiRoute } from '@/server/http';

const reportSchema = z
  .object({
    targetType: z.enum(['post', 'comment', 'profile', 'fix', 'lesson', 'piece']),
    targetId: z.string().trim().min(1).max(200),
    reason: z.string().trim().min(1).max(200).optional(),
    details: z.string().trim().max(2000).optional(),
    note: z.string().trim().max(2000).optional(),
  })
  .strict();

export const POST = apiRoute(
  { auth: 'user', body: reportSchema },
  async ({ user, body }) => {
    if (body.targetType === 'piece') {
      const report = await reportStudioPiece(user.id, body.targetId, {
        reason: body.reason,
        details: body.details ?? body.note,
      });
      return NextResponse.json({ report }, { status: 201 });
    }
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
    const report = await reportFix(user.id, body.targetId, {
      reason: body.reason,
      details: body.details ?? body.note,
    });
    await afterReport('fix', report.targetId, user.id);
    return NextResponse.json({ report }, { status: 201 });
  },
);

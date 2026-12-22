import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { reportLesson } from '@/modules/academy/service';
import { afterReport } from '@/modules/moderation/service';
import { apiRoute } from '@/server/http';

const lessonReportSchema = z
  .object({
    reason: z.string().trim().min(1).max(200).optional(),
    details: z.string().trim().max(2000).optional(),
    note: z.string().trim().max(2000).optional(),
  })
  .strict();

export const POST = apiRoute(
  { auth: 'user', body: lessonReportSchema },
  async ({ user, body, params }) => {
    const lessonId = params.id?.trim();
    if (!lessonId) {
      throw new AppError('bad_request', 400);
    }
    const report = await reportLesson(user.id, lessonId, body ?? {});
    await afterReport('lesson', report.targetId, user.id);
    return NextResponse.json({ report }, { status: 201 });
  },
);

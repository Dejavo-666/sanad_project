import { NextResponse } from 'next/server';
import { z } from 'zod';
import { apiRoute } from '@/server/http';
import {
  approveLessonContent,
  hideLessonByAdmin,
  markLessonStillCorrect,
  showLessonByAdmin,
} from '@/modules/studio/lessons';

export const dynamic = 'force-dynamic';

const bodySchema = z.union([
  z.object({ action: z.literal('approve'), contentId: z.string().trim().min(1) }).strict(),
  z
    .object({
      action: z.literal('still_correct'),
      outdatedAfter: z.string().trim().min(1).optional(),
    })
    .strict(),
  z.object({ action: z.literal('hide') }).strict(),
  z.object({ action: z.literal('show') }).strict(),
]);

export const POST = apiRoute(
  { auth: 'reviewer', body: bodySchema },
  async ({ user, params, body }) => {
    const lessonId = params.id ?? '';
    if (body.action === 'approve') {
      const result = await approveLessonContent(user.id, body.contentId);
      return NextResponse.json(result);
    }
    if (body.action === 'still_correct') {
      return NextResponse.json(
        await markLessonStillCorrect(user.id, lessonId, body.outdatedAfter),
      );
    }
    if (body.action === 'hide') {
      return NextResponse.json(await hideLessonByAdmin(user.id, lessonId));
    }
    return NextResponse.json(await showLessonByAdmin(user.id, lessonId));
  },
);

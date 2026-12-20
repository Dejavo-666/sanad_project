import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { getModuleTest, submitModuleTest } from '@/modules/academy/service';
import { moduleTestSubmitSchema } from '@/modules/academy/types';
import { apiRoute, resolveRequestLocale } from '@/server/http';

const testQuerySchema = z
  .object({
    locale: z.enum(['en', 'ar']).optional(),
  })
  .strict();

export const GET = apiRoute(
  { auth: 'user', query: testQuerySchema },
  async ({ user, query, params, req }) => {
    const courseId = params.id?.trim();
    if (!courseId) {
      throw new AppError('bad_request', 400);
    }
    const locale = query.locale ?? resolveRequestLocale(req, user);
    return getModuleTest(user.id, courseId, locale);
  },
);

export const POST = apiRoute(
  { auth: 'user', body: moduleTestSubmitSchema },
  async ({ user, body, params }) => {
    const courseId = params.id?.trim();
    if (!courseId) {
      throw new AppError('bad_request', 400);
    }
    const result = await submitModuleTest(user.id, courseId, body);
    return NextResponse.json({ ...result, result });
  },
);

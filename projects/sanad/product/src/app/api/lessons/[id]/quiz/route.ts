import { z } from 'zod';
import { AppError } from '@/lib/errors';
import {
  getLessonQuizPrompt,
  submitLessonQuiz,
} from '@/modules/academy/service';
import { submitQuizSchema } from '@/modules/academy/types';
import { apiRoute, resolveRequestLocale } from '@/server/http';

const quizQuerySchema = z.object({
  locale: z.enum(['en', 'ar']).optional(),
});

export const GET = apiRoute(
  { auth: 'user', query: quizQuerySchema },
  async ({ user, query, params, req }) => {
    const lessonId = params.id?.trim();
    if (!lessonId) {
      throw new AppError('bad_request', 400);
    }

    const locale = query.locale ?? resolveRequestLocale(req, user);
    return getLessonQuizPrompt(user.id, lessonId, locale);
  },
);

export const POST = apiRoute(
  { auth: 'user', body: submitQuizSchema },
  async ({ user, body, params, req }) => {
    const lessonId = params.id?.trim();
    if (!lessonId) {
      throw new AppError('bad_request', 400);
    }

    const fallbackLocale = resolveRequestLocale(req, user);
    const result = await submitLessonQuiz(
      user.id,
      lessonId,
      body,
      fallbackLocale,
    );
    return { result };
  },
);

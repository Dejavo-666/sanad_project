import { AppError } from '@/lib/errors';
import { updateLessonProgress } from '@/modules/academy/service';
import { updateProgressSchema } from '@/modules/academy/types';
import { apiRoute } from '@/server/http';

export const PUT = apiRoute(
  { auth: 'user', body: updateProgressSchema },
  async ({ user, body, params }) => {
    const lessonId = params.id?.trim();
    if (!lessonId) {
      throw new AppError('bad_request', 400);
    }

    const progress = await updateLessonProgress(user.id, lessonId, body);
    return { progress };
  },
);

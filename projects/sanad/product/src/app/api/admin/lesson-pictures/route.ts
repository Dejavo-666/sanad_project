import { AppError } from '@/lib/errors';
import {
  attachLessonPicture,
  listMissingPictures,
} from '@/modules/lesson-editor/service';
import {
  attachLessonPictureRequestSchema,
  lessonPicturesQuerySchema,
} from '@/modules/lesson-editor/types';
import { apiRoute } from '@/server/http';

export const GET = apiRoute(
  { auth: 'admin', query: lessonPicturesQuerySchema },
  async ({ user, query }) => {
    const result = await listMissingPictures({
      locale: query.locale ?? user.locale,
      field: query.field,
      page: query.page,
    });
    return {
      items: result.items,
      totalPictures: result.totalPictures,
      addedPictures: result.addedPictures,
      missingPictures: result.missingPictures,
      filteredPictures: result.filteredPictures,
      filteredMissingPictures: result.filteredMissingPictures,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
      field: result.field,
      locale: result.locale,
      groups: result.groups,
      fields: result.fields,
    };
  },
);

export const POST = apiRoute(
  { auth: 'admin', body: attachLessonPictureRequestSchema },
  async ({ user, body }) => {
    const slug = body.slug ?? body.lessonSlug;
    if (!slug) {
      throw new AppError('bad_request', 400, {
        fields: [{ path: 'slug', message: 'Lesson slug is required.' }],
      });
    }
    const result = await attachLessonPicture(slug, body.slot, body.uploadId, body.credit, {
      actorId: user.id,
      source: 'admin',
      note: body.note ?? null,
    });
    return { ok: true, ...result, result };
  },
);

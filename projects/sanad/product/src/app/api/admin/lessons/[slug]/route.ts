import { AppError } from '@/lib/errors';
import {
  getEditableLesson,
  publishLesson,
  saveLessonDraft,
} from '@/modules/lesson-editor/service';
import {
  lessonEditorSaveRequestSchema,
  type LessonEditorSaveRequest,
} from '@/modules/lesson-editor/types';
import { apiRoute } from '@/server/http';

function requireSlug(params: Record<string, string>): string {
  const slug = params.slug?.trim();
  if (!slug) throw new AppError('not_found', 404);
  return slug;
}

function isPublishRequest(body: LessonEditorSaveRequest): boolean {
  const action = typeof body.action === 'string' ? body.action.trim().toLowerCase() : '';
  return (
    action === 'publish' ||
    action === 'published' ||
    body.publish === true ||
    body.status === 'published' ||
    body.status === 'publish'
  );
}

export const GET = apiRoute({ auth: 'admin' }, async ({ params }) => {
  const slug = requireSlug(params);
  const lesson = await getEditableLesson(slug);
  return { ...lesson, data: lesson };
});

const save = apiRoute(
  { auth: 'admin', body: lessonEditorSaveRequestSchema },
  async ({ user, params, body }) => {
    const slug = requireSlug(params);
    if (isPublishRequest(body)) {
      const result = await publishLesson(slug, body, { actorId: user.id });
      return { ...result, result };
    }
    const result = await saveLessonDraft(slug, body, { actorId: user.id });
    return { ...result, result };
  },
);

export const POST = save;
export const PATCH = save;
export const PUT = save;

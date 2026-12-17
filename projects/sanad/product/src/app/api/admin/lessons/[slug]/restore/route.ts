import { AppError } from '@/lib/errors';
import { restoreLessonVersion } from '@/modules/lesson-editor/service';
import { restoreLessonRequestSchema } from '@/modules/lesson-editor/types';
import { apiRoute } from '@/server/http';

function requireSlug(params: Record<string, string>): string {
  const slug = params.slug?.trim();
  if (!slug) throw new AppError('not_found', 404);
  return slug;
}

export const POST = apiRoute(
  { auth: 'admin', body: restoreLessonRequestSchema },
  async ({ user, params, body }) => {
    const slug = requireSlug(params);
    const version = body.version ?? body.versionNumber;
    if (version === undefined) {
      throw new AppError('bad_request', 400, {
        fields: [{ path: 'version', message: 'Version is required.' }],
      });
    }
    const result = await restoreLessonVersion(slug, version, { actorId: user.id });
    return { ...result, result };
  },
);

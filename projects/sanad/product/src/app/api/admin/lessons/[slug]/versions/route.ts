import { AppError } from '@/lib/errors';
import { listLessonVersions } from '@/modules/lesson-editor/service';
import { apiRoute } from '@/server/http';

function requireSlug(params: Record<string, string>): string {
  const slug = params.slug?.trim();
  if (!slug) throw new AppError('not_found', 404);
  return slug;
}

export const GET = apiRoute({ auth: 'admin' }, async ({ params }) => {
  const slug = requireSlug(params);
  const versions = await listLessonVersions(slug);
  return { slug, versions };
});

import { z } from 'zod';
import {
  getShareFixesSetting,
  removeFixesForUser,
  setShareFixesSetting,
} from '@/modules/fixes/service';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const settingsBodySchema = z
  .object({
    shareFixes: z.boolean().optional(),
    share_fixes: z.boolean().optional(),
  })
  .strict();

export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
  const shareFixes = await getShareFixesSetting(user.id);
  return { shareFixes };
});

export const PATCH = apiRoute(
  { auth: 'user', body: settingsBodySchema },
  async ({ user, body }) => {
    const next = body.shareFixes ?? body.share_fixes ?? true;
    const shareFixes = await setShareFixesSetting(user.id, next);
    return { shareFixes };
  },
);

export const DELETE = apiRoute({ auth: 'user' }, async ({ user }) => {
  const result = await removeFixesForUser(user.id);
  return { removed: result.removed, count: result.count };
});

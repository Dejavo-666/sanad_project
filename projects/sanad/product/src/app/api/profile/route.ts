import { getProfileView, updateProfile } from '@/modules/accounts/service';
import { profileUpdateSchema } from '@/modules/accounts/types';
import { apiRoute } from '@/server/http';

export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
  const profile = await getProfileView(user.id);
  return { profile };
});

export const PATCH = apiRoute(
  { auth: 'user', body: profileUpdateSchema },
  async ({ user, body }) => {
    const profile = await updateProfile(user.id, body);
    return { profile };
  },
);

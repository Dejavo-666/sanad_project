import { exportUserData } from '@/modules/accounts/export-registry';
import { apiRoute } from '@/server/http';

export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
  const bundle = await exportUserData(user.id);
  const body = JSON.stringify(bundle, null, 2);

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="sanad-account-export.json"',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
});

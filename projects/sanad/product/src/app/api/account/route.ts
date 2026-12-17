import { NextResponse } from 'next/server';
import { deleteAccount } from '@/modules/accounts/service';
import { deleteAccountSchema } from '@/modules/accounts/types';
import { apiRoute } from '@/server/http';
import {
  ACCOUNT_DELETE_USER_LIMIT,
  ACCOUNT_DELETE_WINDOW_SECONDS,
  enforceRateLimit,
  getAccountDeleteRateLimitKey,
} from '@/server/rate-limit';

const SESSION_COOKIE_NAMES = [
  'better-auth.session_token',
  '__Secure-better-auth.session_token',
  'better-auth.session_data',
  '__Secure-better-auth.session_data',
] as const;

export const DELETE = apiRoute(
  { auth: 'user', body: deleteAccountSchema },
  async ({ user, body }) => {
    await enforceRateLimit(
      getAccountDeleteRateLimitKey(user.id),
      ACCOUNT_DELETE_USER_LIMIT,
      ACCOUNT_DELETE_WINDOW_SECONDS,
    );

    await deleteAccount(user.id, body);

    const response = NextResponse.json({ ok: true });
    for (const cookieName of SESSION_COOKIE_NAMES) {
      response.cookies.delete(cookieName);
    }
    return response;
  },
);

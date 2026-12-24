import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { getDb, type Db } from '@/db/client';
import {
  account,
  session,
  user,
  userProfiles,
  verification,
} from '@/db/schema';
import { getAuthSecret, getEnv } from '@/lib/env';
import {
  deleteResetLinks,
  passwordResetOptions,
} from '@/modules/accounts/password-reset';

export const ADULT_CONFIRMED_INTERNAL_HEADER = 'x-sanad-adult-confirmed';

const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 30;
const SESSION_UPDATE_AGE_SECONDS = 60 * 60 * 24;

export function createAuthInstance(db: Db) {
  const env = getEnv();
  const isHttps = env.APP_URL.startsWith('https://');

  return betterAuth({
    baseURL: env.APP_URL,
    secret: getAuthSecret(),
    trustedOrigins: [env.APP_URL],
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: { user, session, account, verification },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      ...passwordResetOptions,
    },
    session: {
      expiresIn: SESSION_DURATION_SECONDS,
      updateAge: SESSION_UPDATE_AGE_SECONDS,
    },
    // Addresses are not confirmed by email in this release.
    disabledPaths: ['/send-verification-email'],
    rateLimit: {
      enabled: false,
    },
    // better-auth would log the whole error, and a database error holds
    // addresses and tokens. The auth route logs its code instead.
    onAPIError: { throw: true },
    advanced: {
      useSecureCookies: isHttps,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
        secure: isHttps,
        path: '/',
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-up/email') {
          const bodyRecord =
            typeof ctx.body === 'object' && ctx.body !== null
              ? (ctx.body as Record<string, unknown>)
              : undefined;
          const confirmedByHeader =
            ctx.headers?.get(ADULT_CONFIRMED_INTERNAL_HEADER) === '1';
          const confirmedByBody = bodyRecord?.adultConfirmed === true;

          if (!confirmedByHeader && !confirmedByBody) {
            throw new APIError('BAD_REQUEST', {
              message:
                'You must confirm that you are 18 or older to create an account.',
            });
          }
        }
      }),
    },
    databaseHooks: {
      account: {
        update: {
          // A password changed while signed in also ends open reset links.
          after: async (updated) => {
            if (updated?.password && updated.userId) {
              await deleteResetLinks(updated.userId, db);
            }
          },
        },
      },
      user: {
        create: {
          after: async (createdUser) => {
            const now = new Date();
            await db
              .insert(userProfiles)
              .values({
                userId: createdUser.id,
                adultConfirmedAt: now,
                updatedAt: now,
              })
              .onConflictDoUpdate({
                target: userProfiles.userId,
                set: {
                  adultConfirmedAt: now,
                  updatedAt: now,
                },
              });
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export type AuthInstance = ReturnType<typeof createAuthInstance>;

const GLOBAL_AUTH_KEY = '__sanadAuthPromise__' as const;

type GlobalWithAuth = typeof globalThis & {
  [GLOBAL_AUTH_KEY]?: Promise<AuthInstance>;
};

export async function getAuth(): Promise<AuthInstance> {
  const globalStore = globalThis as GlobalWithAuth;
  if (!globalStore[GLOBAL_AUTH_KEY]) {
    const promise = getDb()
      .then((db) => createAuthInstance(db))
      .catch((error) => {
        if (globalStore[GLOBAL_AUTH_KEY] === promise) {
          delete globalStore[GLOBAL_AUTH_KEY];
        }
        throw error;
      });
    globalStore[GLOBAL_AUTH_KEY] = promise;
  }

  return globalStore[GLOBAL_AUTH_KEY];
}

export function resetAuthForTests(): void {
  const globalStore = globalThis as GlobalWithAuth;
  delete globalStore[GLOBAL_AUTH_KEY];
}

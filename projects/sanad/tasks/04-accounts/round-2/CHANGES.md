# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `f7e1fd8`

## Files changed by this task so far

```
 projects/sanad/product/.env.example                                         |   5 +-
 projects/sanad/product/content/regions/countries.json                       | 251 +++++++++++++
 projects/sanad/product/content/regions/currencies.json                      | 157 ++++++++
 projects/sanad/product/db/migrations/0004_accounts.sql                      |   4 +
 projects/sanad/product/messages/ar/accounts.json                            | 143 ++++++++
 projects/sanad/product/messages/en/accounts.json                            | 143 ++++++++
 projects/sanad/product/playwright.config.ts                                 |   1 +
 projects/sanad/product/scripts/reset-password.ts                            | 185 ++++++++++
 projects/sanad/product/src/app/[locale]/(app)/home/page.tsx                 | 143 ++++++++
 projects/sanad/product/src/app/[locale]/(app)/layout.tsx                    |  21 +-
 projects/sanad/product/src/app/[locale]/(app)/onboarding/page.tsx           |  40 +++
 projects/sanad/product/src/app/[locale]/(app)/profile/page.tsx              |  33 ++
 projects/sanad/product/src/app/[locale]/(public)/sign-in/page.tsx           |  31 ++
 projects/sanad/product/src/app/[locale]/(public)/sign-up/page.tsx           |  31 ++
 projects/sanad/product/src/app/[locale]/page.tsx                            |  40 +--
 projects/sanad/product/src/app/api/account/export/route.ts                  |  16 +
 projects/sanad/product/src/app/api/account/route.ts                         |  36 ++
 projects/sanad/product/src/app/api/auth/[...all]/route.ts                   | 227 ++++++++++++
 projects/sanad/product/src/app/api/profile/route.ts                         |  16 +
 projects/sanad/product/src/config/nav.ts                                    |   2 +-
 projects/sanad/product/src/db/schema/accounts.ts                            |   2 +
 projects/sanad/product/src/lib/auth-client.ts                               |   5 +
 projects/sanad/product/src/lib/env.ts                                       |  15 +
 projects/sanad/product/src/modules/academy/user-data.ts                     |   4 +
 projects/sanad/product/src/modules/accounts/components/CountryPicker.tsx    | 141 ++++++++
 projects/sanad/product/src/modules/accounts/components/OnboardingWizard.tsx | 412 +++++++++++++++++++++
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      | 690 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/accounts/components/SignInForm.tsx       | 188 ++++++++++
 projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx       | 223 ++++++++++++
 projects/sanad/product/src/modules/accounts/export-registry.ts              | 100 ++++++
 projects/sanad/product/src/modules/accounts/service.ts                      | 357 +++++++++++++++++++
 projects/sanad/product/src/modules/accounts/types.ts                        | 173 +++++++++
 projects/sanad/product/src/modules/accounts/user-data.ts                    |   8 +
 projects/sanad/product/src/modules/community/user-data.ts                   |   4 +
 projects/sanad/product/src/modules/documents/user-data.ts                   |   4 +
 projects/sanad/product/src/modules/expert/user-data.ts                      |   4 +
 projects/sanad/product/src/modules/farm/user-data.ts                        |   4 +
 projects/sanad/product/src/modules/guides/user-data.ts                      |   4 +
 projects/sanad/product/src/modules/projects/user-data.ts                    |   4 +
 projects/sanad/product/src/modules/records/user-data.ts                     |   4 +
 projects/sanad/product/src/modules/regions/user-data.ts                     |   4 +
 projects/sanad/product/src/modules/skills/user-data.ts                      |   4 +
 projects/sanad/product/src/modules/uploads/user-data.ts                     |   4 +
 projects/sanad/product/src/server/audit.ts                                  |  29 ++
 projects/sanad/product/src/server/auth-instance.ts                          | 129 +++++++
 projects/sanad/product/src/server/auth.ts                                   | 173 +++++++++
 projects/sanad/product/src/server/http.ts                                   | 315 ++++++++++++++++
 projects/sanad/product/src/server/rate-limit.ts                             | 218 ++++++++++++
 projects/sanad/product/tests/e2e/accounts.spec.ts                           | 314 ++++++++++++++++
 projects/sanad/product/tests/e2e/helpers.ts                                 |  77 ++++
 projects/sanad/product/tests/e2e/smoke.spec.ts                              |  56 +--
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        | 514 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/accounts/http.test.ts                     | 297 ++++++++++++++++
 projects/sanad/product/tests/unit/accounts/rate-limit.test.ts               | 213 +++++++++++
 projects/sanad/product/tests/unit/accounts/regions.test.ts                  |  61 ++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/env.test.ts                               |  32 ++
 57 files changed, 6264 insertions(+), 48 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/.env.example b/projects/sanad/product/.env.example
index 1df4554..4941e45 100644
--- a/projects/sanad/product/.env.example
+++ b/projects/sanad/product/.env.example
@@ -19,9 +19,12 @@ AI_DAILY_BUDGET_USD=
 # AI provider: gemini or scripted for deterministic tests (default: gemini)
 AI_PROVIDER=
 
-# Set to 1 to permit AI_PROVIDER=scripted in automated tests
+# Set to 1 to permit AI_PROVIDER=scripted and RELAX_AUTH_LIMITS=1 in automated tests
 ALLOW_TEST_AI=
 
+# Browser tests only: set to 1 (with ALLOW_TEST_AI=1) to raise per-address sign-up and sign-in limits to 1000 (the 10-per-email limit never changes)
+RELAX_AUTH_LIMITS=
+
 # Main reasoning and photo analysis model (default: gemini-4-hydrogen)
 AI_MODEL_MAIN=
 
diff --git a/projects/sanad/product/db/migrations/0007_accounts.sql b/projects/sanad/product/db/migrations/0004_accounts.sql
similarity index 100%
rename from projects/sanad/product/db/migrations/0007_accounts.sql
rename to projects/sanad/product/db/migrations/0004_accounts.sql
diff --git a/projects/sanad/product/playwright.config.ts b/projects/sanad/product/playwright.config.ts
index 22603b4..05e75ad 100644
--- a/projects/sanad/product/playwright.config.ts
+++ b/projects/sanad/product/playwright.config.ts
@@ -38,6 +38,7 @@ export default defineConfig({
     env: {
       AI_PROVIDER: 'scripted',
       ALLOW_TEST_AI: '1',
+      RELAX_AUTH_LIMITS: '1',
       DATA_DIR: '.data-e2e',
       APP_URL: 'http://localhost:3100',
       BETTER_AUTH_SECRET: 'sanad-e2e-test-only-placeholder-00000000',
diff --git a/projects/sanad/product/src/app/api/account/route.ts b/projects/sanad/product/src/app/api/account/route.ts
index 19e9664..2245e1d 100644
--- a/projects/sanad/product/src/app/api/account/route.ts
+++ b/projects/sanad/product/src/app/api/account/route.ts
@@ -2,6 +2,12 @@ import { NextResponse } from 'next/server';
 import { deleteAccount } from '@/modules/accounts/service';
 import { deleteAccountSchema } from '@/modules/accounts/types';
 import { apiRoute } from '@/server/http';
+import {
+  ACCOUNT_DELETE_USER_LIMIT,
+  ACCOUNT_DELETE_WINDOW_SECONDS,
+  enforceRateLimit,
+  getAccountDeleteRateLimitKey,
+} from '@/server/rate-limit';
 
 const SESSION_COOKIE_NAMES = [
   'better-auth.session_token',
@@ -13,6 +19,12 @@ const SESSION_COOKIE_NAMES = [
 export const DELETE = apiRoute(
   { auth: 'user', body: deleteAccountSchema },
   async ({ user, body }) => {
+    await enforceRateLimit(
+      getAccountDeleteRateLimitKey(user.id),
+      ACCOUNT_DELETE_USER_LIMIT,
+      ACCOUNT_DELETE_WINDOW_SECONDS,
+    );
+
     await deleteAccount(user.id, body);
 
     const response = NextResponse.json({ ok: true });
diff --git a/projects/sanad/product/src/app/api/auth/[...all]/route.ts b/projects/sanad/product/src/app/api/auth/[...all]/route.ts
index 10ecf8d..2b87dba 100644
--- a/projects/sanad/product/src/app/api/auth/[...all]/route.ts
+++ b/projects/sanad/product/src/app/api/auth/[...all]/route.ts
@@ -5,26 +5,22 @@ import arAccounts from '../../../../../messages/ar/accounts.json';
 import enAccounts from '../../../../../messages/en/accounts.json';
 import { getDb } from '@/db/client';
 import { user, userProfiles, type LocaleCode } from '@/db/schema';
-import { getEnv } from '@/lib/env';
 import { isAppError, type ErrorCode } from '@/lib/errors';
 import {
   ADULT_CONFIRMED_INTERNAL_HEADER,
   getAuth,
 } from '@/server/auth-instance';
 import {
+  assertSameOrigin,
   getLocalizedErrorMessage,
   MAX_JSON_BODY_BYTES,
   readBoundedText,
   resolveRequestLocale,
 } from '@/server/http';
-import { getClientAddressKey, rateLimit } from '@/server/rate-limit';
-
-const SIGN_IN_EMAIL_LIMIT = 10;
-const SIGN_IN_ADDRESS_LIMIT = 50;
-const SIGN_IN_WINDOW_SECONDS = 10 * 60;
-
-const SIGN_UP_ADDRESS_LIMIT = 10;
-const SIGN_UP_WINDOW_SECONDS = 60 * 60;
+import {
+  checkSignInRateLimit,
+  checkSignUpRateLimit,
+} from '@/server/rate-limit';
 
 const AUTH_MESSAGES: Record<
   LocaleCode,
@@ -62,21 +58,6 @@ function authErrorJson(
   );
 }
 
-function checkForeignOrigin(req: Request, locale: LocaleCode): Response | null {
-  const origin = req.headers.get('origin');
-  if (origin !== null && origin.trim().length > 0) {
-    const expectedOrigin = new URL(getEnv().APP_URL).origin;
-    if (origin !== expectedOrigin) {
-      return authErrorJson(
-        403,
-        'forbidden',
-        getLocalizedErrorMessage(locale, 'forbidden'),
-      );
-    }
-  }
-  return null;
-}
-
 function parseJsonObject(rawText: string): Record<string, unknown> | null {
   if (rawText.trim().length === 0) {
     return null;
@@ -100,23 +81,16 @@ export async function GET(req: Request): Promise<Response> {
 
 export async function POST(req: Request): Promise<Response> {
   const locale = resolveRequestLocale(req, null);
-  const originRejection = checkForeignOrigin(req, locale);
-  if (originRejection) {
-    return originRejection;
-  }
-
   const pathname = new URL(req.url).pathname;
 
   try {
+    assertSameOrigin(req);
+
     const auth = await getAuth();
     const handler = toNextJsHandler(auth);
 
     if (pathname.endsWith('/sign-up/email')) {
-      const addressLimit = await rateLimit(
-        `auth:signup:addr:${getClientAddressKey()}`,
-        SIGN_UP_ADDRESS_LIMIT,
-        SIGN_UP_WINDOW_SECONDS,
-      );
+      const addressLimit = await checkSignUpRateLimit();
       if (!addressLimit.allowed) {
         return authErrorJson(
           429,
@@ -194,36 +168,16 @@ export async function POST(req: Request): Promise<Response> {
           ? parsed.email.trim().toLowerCase()
           : '';
 
-      const addressLimit = await rateLimit(
-        `auth:signin:addr:${getClientAddressKey()}`,
-        SIGN_IN_ADDRESS_LIMIT,
-        SIGN_IN_WINDOW_SECONDS,
-      );
-      if (!addressLimit.allowed) {
+      const signInLimit = await checkSignInRateLimit(normalizedEmail);
+      if (!signInLimit.allowed) {
         return authErrorJson(
           429,
           'rate_limited',
           getLocalizedErrorMessage(locale, 'rate_limited'),
-          { 'Retry-After': String(addressLimit.retryAfterSeconds) },
+          { 'Retry-After': String(signInLimit.retryAfterSeconds) },
         );
       }
 
-      if (normalizedEmail.length > 0) {
-        const emailLimit = await rateLimit(
-          `auth:signin:email:${normalizedEmail}`,
-          SIGN_IN_EMAIL_LIMIT,
-          SIGN_IN_WINDOW_SECONDS,
-        );
-        if (!emailLimit.allowed) {
-          return authErrorJson(
-            429,
-            'rate_limited',
-            getLocalizedErrorMessage(locale, 'rate_limited'),
-            { 'Retry-After': String(emailLimit.retryAfterSeconds) },
-          );
-        }
-      }
-
       const forwardedHeaders = new Headers(req.headers);
       forwardedHeaders.delete('content-length');
       forwardedHeaders.delete(ADULT_CONFIRMED_INTERNAL_HEADER);
diff --git a/projects/sanad/product/src/lib/env.ts b/projects/sanad/product/src/lib/env.ts
index dcda57a..fcfd99c 100644
--- a/projects/sanad/product/src/lib/env.ts
+++ b/projects/sanad/product/src/lib/env.ts
@@ -28,6 +28,14 @@ const envSchema = z
       .trim()
       .optional()
       .transform((value): boolean => value === '1'),
+    RELAX_AUTH_LIMITS: z
+      .string()
+      .trim()
+      .refine((value) => value === '1', {
+        message: 'RELAX_AUTH_LIMITS must be "1" or empty.',
+      })
+      .optional()
+      .transform((value): boolean => value === '1'),
     AI_MODEL_MAIN: z.string().trim().min(1).default('gemini-4-hydrogen'),
     AI_MODEL_LITE: z.string().trim().min(1).default('gemini-3.5-flash-lite'),
     AI_MODEL_EMBED: z.string().trim().min(1).default('gemini-embedding-2'),
@@ -48,6 +56,13 @@ const envSchema = z
       path: ['AI_PROVIDER'],
       message: 'AI_PROVIDER=scripted requires ALLOW_TEST_AI=1 to be set.',
     },
+  )
+  .refine(
+    (data) => !data.RELAX_AUTH_LIMITS || data.ALLOW_TEST_AI === true,
+    {
+      path: ['RELAX_AUTH_LIMITS'],
+      message: 'RELAX_AUTH_LIMITS=1 requires ALLOW_TEST_AI=1 to be set.',
+    },
   );
 
 export type Env = z.infer<typeof envSchema>;
diff --git a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
index 36bf263..73828ef 100644
--- a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
@@ -48,6 +48,7 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
   const t = useTranslations('accounts.profile');
   const tOnb = useTranslations('accounts.onboarding');
   const tAuth = useTranslations('accounts.auth');
+  const tErrors = useTranslations('errors');
   const tUi = useTranslations('ui');
   const { toast } = useToast();
 
@@ -194,10 +195,24 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
       });
 
       if (result.error) {
-        if (result.error.code === 'INVALID_PASSWORD') {
+        const errorCode = result.error.code;
+        const status = result.error.status;
+        if (errorCode === 'INVALID_PASSWORD') {
           setPasswordError(t('passwordWrongCurrent'));
+        } else if (errorCode === 'PASSWORD_TOO_SHORT') {
+          setPasswordError(tAuth('passwordTooShort'));
+        } else if (errorCode === 'PASSWORD_TOO_LONG') {
+          setPasswordError(tAuth('passwordTooLong'));
+        } else if (status === 429) {
+          setPasswordError(tErrors('rate_limited'));
+        } else if (
+          status === 401 ||
+          errorCode === 'UNAUTHORIZED' ||
+          errorCode === 'SESSION_EXPIRED'
+        ) {
+          setPasswordError(tErrors('unauthorized'));
         } else {
-          setPasswordError(result.error.message ?? tAuth('unexpectedError'));
+          setPasswordError(tAuth('unexpectedError'));
         }
         setSavingPassword(false);
         return;
diff --git a/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx b/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
index 467c7e2..b85fc75 100644
--- a/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
@@ -71,22 +71,14 @@ export function SignInForm() {
         }
 
         if (response.status === 429) {
-          setErrorMessage(
-            payload?.error?.message ??
-              payload?.message ??
-              tErrors('rate_limited'),
-          );
+          setErrorMessage(payload?.error?.message ?? tErrors('rate_limited'));
         } else if (response.status === 401) {
           setErrorMessage(
-            payload?.error?.message ??
-              payload?.message ??
-              t('auth.invalidCredentials'),
+            payload?.error?.message ?? t('auth.invalidCredentials'),
           );
         } else {
           setErrorMessage(
-            payload?.error?.message ??
-              payload?.message ??
-              t('auth.unexpectedError'),
+            payload?.error?.message ?? t('auth.unexpectedError'),
           );
         }
         setSubmitting(false);
diff --git a/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx b/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx
index 7741b13..5a41e45 100644
--- a/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx
@@ -90,22 +90,20 @@ export function SignUpForm() {
 
         const code = payload?.code ?? payload?.error?.code;
         if (response.status === 429) {
-          setErrorMessage(
-            payload?.error?.message ??
-              payload?.message ??
-              tErrors('rate_limited'),
-          );
+          setErrorMessage(payload?.error?.message ?? tErrors('rate_limited'));
         } else if (
           code === 'USER_ALREADY_EXISTS' ||
           code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' ||
           response.status === 422
         ) {
           setErrorMessage(t('auth.emailAlreadyExists'));
+        } else if (code === 'PASSWORD_TOO_SHORT') {
+          setErrorMessage(t('auth.passwordTooShort'));
+        } else if (code === 'PASSWORD_TOO_LONG') {
+          setErrorMessage(t('auth.passwordTooLong'));
         } else {
           setErrorMessage(
-            payload?.error?.message ??
-              payload?.message ??
-              t('auth.unexpectedError'),
+            payload?.error?.message ?? t('auth.unexpectedError'),
           );
         }
         setSubmitting(false);
diff --git a/projects/sanad/product/src/modules/accounts/service.ts b/projects/sanad/product/src/modules/accounts/service.ts
index 4f7598a..ad1df03 100644
--- a/projects/sanad/product/src/modules/accounts/service.ts
+++ b/projects/sanad/product/src/modules/accounts/service.ts
@@ -1,17 +1,24 @@
 import 'server-only';
 import crypto from 'node:crypto';
-import { and, asc, eq, isNull } from 'drizzle-orm';
+import { and, asc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
 import { getDb, type Db } from '@/db/client';
 import {
   account,
+  auditLog,
   categories,
+  rateLimits,
   user,
   userProfiles,
+  verification,
 } from '@/db/schema';
 import { AppError } from '@/lib/errors';
 import { audit } from '@/server/audit';
 import { createAuthInstance, getAuth } from '@/server/auth-instance';
 import { ensureUserProfile } from '@/server/auth';
+import {
+  getAccountDeleteRateLimitKey,
+  getSignInEmailRateLimitKey,
+} from '@/server/rate-limit';
 import { runDeleteUserFiles } from './export-registry';
 import {
   isValidCountryCode,
@@ -296,10 +303,45 @@ export async function deleteAccount(
     });
   }
 
+  const [userRow] = await db
+    .select({ email: user.email })
+    .from(user)
+    .where(eq(user.id, userId))
+    .limit(1);
+
+  if (!userRow) {
+    throw new AppError('not_found', 404);
+  }
+
   await runDeleteUserFiles(userId);
 
+  const normalizedEmail = userRow.email.trim().toLowerCase();
+  const rateLimitKeysToDelete = [
+    getSignInEmailRateLimitKey(normalizedEmail),
+    getAccountDeleteRateLimitKey(userId),
+  ];
   const anonymousAuditTarget = crypto.randomUUID();
-  await db.delete(user).where(eq(user.id, userId));
+
+  await db.transaction(async (tx) => {
+    await tx
+      .delete(rateLimits)
+      .where(inArray(rateLimits.key, rateLimitKeysToDelete));
+
+    await tx
+      .delete(auditLog)
+      .where(or(eq(auditLog.actorId, userId), eq(auditLog.target, userId)));
+
+    await tx
+      .delete(verification)
+      .where(
+        or(
+          eq(verification.identifier, userId),
+          sql`lower(${verification.identifier}) = ${normalizedEmail}`,
+        ),
+      );
+
+    await tx.delete(user).where(eq(user.id, userId));
+  });
 
   await audit(
     {
diff --git a/projects/sanad/product/src/server/rate-limit.ts b/projects/sanad/product/src/server/rate-limit.ts
index 233d024..19df93f 100644
--- a/projects/sanad/product/src/server/rate-limit.ts
+++ b/projects/sanad/product/src/server/rate-limit.ts
@@ -1,7 +1,9 @@
 import 'server-only';
-import { sql } from 'drizzle-orm';
+import crypto from 'node:crypto';
+import { inArray, lt, sql } from 'drizzle-orm';
 import { getDb, type Db } from '@/db/client';
 import { rateLimits } from '@/db/schema';
+import { getAuthSecret, getEnv } from '@/lib/env';
 import { AppError } from '@/lib/errors';
 
 export type RateLimitResult = {
@@ -18,13 +20,88 @@ export type RateLimitOptions = {
   now?: Date;
 };
 
+export type AuthRateLimitConfig = {
+  signUpAddressLimit: number;
+  signUpWindowSeconds: number;
+  signInAddressLimit: number;
+  signInEmailLimit: number;
+  signInWindowSeconds: number;
+};
+
 export const SHARED_ADDRESS_RATE_LIMIT_KEY = 'shared';
 
+export const AUTH_SIGN_IN_EMAIL_LIMIT = 10;
+export const AUTH_SIGN_IN_ADDRESS_LIMIT = 50;
+export const AUTH_SIGN_IN_WINDOW_SECONDS = 10 * 60;
+
+export const AUTH_SIGN_UP_ADDRESS_LIMIT = 10;
+export const AUTH_SIGN_UP_WINDOW_SECONDS = 60 * 60;
+
+export const RELAXED_AUTH_ADDRESS_LIMIT = 1000;
+
+export const ACCOUNT_DELETE_USER_LIMIT = 10;
+export const ACCOUNT_DELETE_WINDOW_SECONDS = 10 * 60;
+
+const STALE_WINDOW_MS = 24 * 60 * 60 * 1000;
+const PRUNE_INTERVAL_MS = 10 * 60 * 1000;
+
+let lastPruneAtMs = 0;
+
 export function getClientAddressKey(): string {
   // Without a trusted proxy header configured in this release, all requests share one address key.
   return SHARED_ADDRESS_RATE_LIMIT_KEY;
 }
 
+export function getAuthRateLimitConfig(): AuthRateLimitConfig {
+  const relaxed = getEnv().RELAX_AUTH_LIMITS;
+  return {
+    signUpAddressLimit: relaxed
+      ? RELAXED_AUTH_ADDRESS_LIMIT
+      : AUTH_SIGN_UP_ADDRESS_LIMIT,
+    signUpWindowSeconds: AUTH_SIGN_UP_WINDOW_SECONDS,
+    signInAddressLimit: relaxed
+      ? RELAXED_AUTH_ADDRESS_LIMIT
+      : AUTH_SIGN_IN_ADDRESS_LIMIT,
+    signInEmailLimit: AUTH_SIGN_IN_EMAIL_LIMIT,
+    signInWindowSeconds: AUTH_SIGN_IN_WINDOW_SECONDS,
+  };
+}
+
+function hashRateLimitSubject(value: string): string {
+  return crypto
+    .createHmac('sha256', getAuthSecret())
+    .update(value, 'utf8')
+    .digest('hex');
+}
+
+export function getSignInEmailRateLimitKey(email: string): string {
+  const normalized = email.trim().toLowerCase();
+  return `auth:signin:email:${hashRateLimitSubject(normalized)}`;
+}
+
+export function getAccountDeleteRateLimitKey(userId: string): string {
+  return `account:delete:${hashRateLimitSubject(userId)}`;
+}
+
+export async function pruneExpiredRateLimits(
+  cutoff: Date,
+  dbOverride?: Db,
+): Promise<void> {
+  const db = dbOverride ?? (await getDb());
+  await db.delete(rateLimits).where(lt(rateLimits.windowStart, cutoff));
+}
+
+export async function deleteRateLimitKeys(
+  keys: readonly string[],
+  dbOverride?: Db,
+): Promise<void> {
+  if (keys.length === 0) {
+    return;
+  }
+  const db = dbOverride ?? (await getDb());
+  await db.delete(rateLimits).where(inArray(rateLimits.key, [...keys]));
+}
+
 export async function rateLimit(
   key: string,
   limit: number,
@@ -42,6 +119,13 @@ export async function rateLimit(
   const windowStart = new Date(windowStartMs);
   const resetAt = new Date(windowStartMs + windowMs);
 
+  const wallNowMs = Date.now();
+  if (wallNowMs - lastPruneAtMs >= PRUNE_INTERVAL_MS) {
+    lastPruneAtMs = wallNowMs;
+    const cutoff = new Date(windowStartMs - STALE_WINDOW_MS);
+    await db.delete(rateLimits).where(lt(rateLimits.windowStart, cutoff));
+  }
+
   const [row] = await db
     .insert(rateLimits)
     .values({
@@ -92,3 +176,43 @@ export async function enforceRateLimit(
   }
   return result;
 }
+
+export async function checkSignUpRateLimit(
+  options: RateLimitOptions = {},
+): Promise<RateLimitResult> {
+  const limits = getAuthRateLimitConfig();
+  return rateLimit(
+    `auth:signup:addr:${getClientAddressKey()}`,
+    limits.signUpAddressLimit,
+    limits.signUpWindowSeconds,
+    options,
+  );
+}
+
+export async function checkSignInRateLimit(
+  email: string,
+  options: RateLimitOptions = {},
+): Promise<RateLimitResult> {
+  const limits = getAuthRateLimitConfig();
+  const addressLimit = await rateLimit(
+    `auth:signin:addr:${getClientAddressKey()}`,
+    limits.signInAddressLimit,
+    limits.signInWindowSeconds,
+    options,
+  );
+  if (!addressLimit.allowed) {
+    return addressLimit;
+  }
+
+  const normalizedEmail = email.trim().toLowerCase();
+  if (normalizedEmail.length === 0) {
+    return addressLimit;
+  }
+
+  return rateLimit(
+    getSignInEmailRateLimitKey(normalizedEmail),
+    limits.signInEmailLimit,
+    limits.signInWindowSeconds,
+    options,
+  );
+}
diff --git a/projects/sanad/product/tests/e2e/accounts.spec.ts b/projects/sanad/product/tests/e2e/accounts.spec.ts
index cfefb07..691c139 100644
--- a/projects/sanad/product/tests/e2e/accounts.spec.ts
+++ b/projects/sanad/product/tests/e2e/accounts.spec.ts
@@ -19,7 +19,7 @@ async function expectAccessibleAndNoOverflow(page: Page) {
   expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
 }
 
-test('English sign-up, onboarding, language preference memory, export, and deletion', async ({
+test('English sign-up, onboarding, sign-out, sign-in, language preference memory, export, and deletion', async ({
   page,
 }) => {
   const suffix = crypto.randomUUID().slice(0, 8);
@@ -37,7 +37,7 @@ test('English sign-up, onboarding, language preference memory, export, and delet
 
   // Attempting to submit without 18+ confirmation shows inline error
   await page.locator('button[type="submit"]').click();
-  await expect(page.getByRole('alert')).toBeVisible();
+  await expect(page.locator('form').getByRole('alert')).toBeVisible();
   await expect(page).toHaveURL(/\/en\/sign-up$/);
 
   // Confirm 18+ and complete sign-up
@@ -92,6 +92,21 @@ test('English sign-up, onboarding, language preference memory, export, and delet
   await expect(page).toHaveURL(/\/en\/profile$/);
   await expectAccessibleAndNoOverflow(page);
 
+  // Sign out from English interface and sign back in
+  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
+  await expect(page).toHaveURL(/\/en\/sign-in$/);
+
+  await page.locator('input[name="email"]').fill(email);
+  await page.locator('input[name="password"]').fill(password);
+  await page.locator('button[type="submit"]').click();
+  await expect(page).toHaveURL(/\/en\/home$/);
+  await expect(page.getByRole('heading', { level: 1 })).toContainText(name);
+
+  await page
+    .getByRole('link', { name: 'Manage profile and settings' })
+    .click();
+  await expect(page).toHaveURL(/\/en\/profile$/);
+
   // Change language to Arabic and save -> interface switches to RTL Arabic
   await page
     .locator('label', {
@@ -152,7 +167,7 @@ test('English sign-up, onboarding, language preference memory, export, and delet
   await page.locator('input[name="email"]').fill(email);
   await page.locator('input[name="password"]').fill(password);
   await page.locator('button[type="submit"]').click();
-  await expect(page.getByRole('alert')).toBeVisible();
+  await expect(page.locator('form').getByRole('alert')).toBeVisible();
   await expect(page).toHaveURL(/\/ar\/sign-in$/);
 });
 
@@ -285,4 +300,15 @@ test('direct API checks: age gate, identical sign-in errors, rate limiting, and
     data: { city: 'Injected' },
   });
   expect(missingOriginRes.status()).toBe(403);
+
+  const foreignAuthOriginRes = await request.post('/api/auth/sign-in/email', {
+    headers: { Origin: 'https://evil.example' },
+    data: { email: directEmail, password: directPassword },
+  });
+  expect(foreignAuthOriginRes.status()).toBe(403);
+
+  const missingAuthOriginRes = await request.post('/api/auth/sign-in/email', {
+    data: { email: directEmail, password: directPassword },
+  });
+  expect(missingAuthOriginRes.status()).toBe(403);
 });
diff --git a/projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts b/projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts
index 3540ee2..239de0e 100644
--- a/projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts
+++ b/projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts
@@ -1,5 +1,5 @@
 import crypto from 'node:crypto';
-import { eq } from 'drizzle-orm';
+import { eq, sql } from 'drizzle-orm';
 import { afterEach, beforeEach, describe, expect, it } from 'vitest';
 import { createTestDb, type Db } from '@/db/client';
 import * as schema from '@/db/schema';
@@ -17,9 +17,40 @@ import {
   updateProfile,
   verifyUserPassword,
 } from '@/modules/accounts/service';
+import { audit } from '@/server/audit';
 import { createAuthInstance } from '@/server/auth-instance';
+import {
+  ACCOUNT_DELETE_USER_LIMIT,
+  ACCOUNT_DELETE_WINDOW_SECONDS,
+  checkSignInRateLimit,
+  getAccountDeleteRateLimitKey,
+  getSignInEmailRateLimitKey,
+  rateLimit,
+} from '@/server/rate-limit';
 import { resetPasswordByEmail } from '../../../scripts/reset-password';
 
+function extractRows<T>(result: unknown): T[] {
+  if (
+    typeof result === 'object' &&
+    result !== null &&
+    'rows' in result &&
+    Array.isArray((result as { rows: unknown }).rows)
+  ) {
+    return (result as { rows: T[] }).rows;
+  }
+  throw new Error('Unexpected execute() result without rows array');
+}
+
+function serializeDbValue(value: unknown): string {
+  if (typeof value === 'string') {
+    return value.toLowerCase();
+  }
+  if (typeof value === 'bigint') {
+    return value.toString().toLowerCase();
+  }
+  return JSON.stringify(value).toLowerCase();
+}
+
 const TEST_SECRET = 'sanad-unit-test-auth-secret-0123456789abcdef';
 
 async function seedUserWithPassword(
@@ -173,15 +204,16 @@ describe('account lifecycle, export registry, deletion, and password reset', ()
     }
   });
 
-  it('requires the right password to delete an account and leaves no user rows in any table', async () => {
+  it('requires the right password to delete an account and leaves no user rows or identifiers in any table', async () => {
     const db = await createTestDb();
+    const userEmail = 'delete-me@example.com';
     const { userId } = await seedUserWithPassword(db, {
-      email: 'delete-me@example.com',
+      email: userEmail,
       name: 'Delete Me',
       password: 'CorrectPassword123!',
     });
 
-    // Attach related rows across multiple tables.
+    // Attach related rows across multiple tables, including rate_limits, audit_log, and verification.
     await db.insert(schema.session).values({
       id: crypto.randomUUID(),
       token: crypto.randomUUID(),
@@ -211,6 +243,12 @@ describe('account lifecycle, export registry, deletion, and password reset', ()
       period: '2026-12',
       used: 3,
     });
+    await db.insert(schema.verification).values({
+      id: crypto.randomUUID(),
+      identifier: userEmail,
+      value: 'token-value',
+      expiresAt: new Date(Date.now() + 3600_000),
+    });
     const aiCallId = crypto.randomUUID();
     await db.insert(schema.aiCalls).values({
       id: aiCallId,
@@ -220,6 +258,41 @@ describe('account lifecycle, export registry, deletion, and password reset', ()
       costMicros: 500,
     });
 
+    // Seed sign-in and account-delete rate-limit rows for this user.
+    await checkSignInRateLimit(userEmail, { db });
+    await rateLimit(
+      getAccountDeleteRateLimitKey(userId),
+      ACCOUNT_DELETE_USER_LIMIT,
+      ACCOUNT_DELETE_WINDOW_SECONDS,
+      { db },
+    );
+
+    // Seed a reset-password audit row (target = userId) and an actor audit row (actorId = userId).
+    const resetResult = await resetPasswordByEmail(db, userEmail);
+    expect(resetResult.ok).toBe(true);
+    if (!resetResult.ok) {
+      throw new Error('Expected password reset seed to succeed');
+    }
+    const activePassword = resetResult.newPassword;
+
+    // Seed an active session after password reset so deleteAccount itself cascades it.
+    await db.insert(schema.session).values({
+      id: crypto.randomUUID(),
+      token: crypto.randomUUID(),
+      userId,
+      expiresAt: new Date(Date.now() + 3600_000),
+    });
+
+    await audit(
+      {
+        actorId: userId,
+        action: 'profile.updated',
+        target: 'profile:self',
+        data: { field: 'city' },
+      },
+      db,
+    );
+
     // Wrong password must fail and leave user intact.
     await expect(
       deleteAccount(
@@ -239,7 +312,7 @@ describe('account lifecycle, export registry, deletion, and password reset', ()
     await expect(
       deleteAccount(
         userId,
-        { password: 'CorrectPassword123!', confirmation: 'REMOVE' },
+        { password: activePassword, confirmation: 'REMOVE' },
         db,
       ),
     ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
@@ -247,55 +320,16 @@ describe('account lifecycle, export registry, deletion, and password reset', ()
     // Right password + Arabic confirmation word succeeds.
     const { anonymousAuditTarget } = await deleteAccount(
       userId,
-      { password: 'CorrectPassword123!', confirmation: 'حذف' },
+      { password: activePassword, confirmation: 'حذف' },
       db,
     );
 
-    expect(
-      await db.select().from(schema.user).where(eq(schema.user.id, userId)),
-    ).toEqual([]);
-    expect(
-      await db
-        .select()
-        .from(schema.session)
-        .where(eq(schema.session.userId, userId)),
-    ).toEqual([]);
-    expect(
-      await db
-        .select()
-        .from(schema.account)
-        .where(eq(schema.account.userId, userId)),
-    ).toEqual([]);
-    expect(
-      await db
-        .select()
-        .from(schema.userProfiles)
-        .where(eq(schema.userProfiles.userId, userId)),
-    ).toEqual([]);
-    expect(
-      await db
-        .select()
-        .from(schema.projects)
-        .where(eq(schema.projects.userId, userId)),
-    ).toEqual([]);
-    expect(
-      await db
-        .select()
-        .from(schema.uploads)
-        .where(eq(schema.uploads.userId, userId)),
-    ).toEqual([]);
-    expect(
-      await db
-        .select()
-        .from(schema.usageCounters)
-        .where(eq(schema.usageCounters.userId, userId)),
-    ).toEqual([]);
-
     // AI cost row stays with user_id set to null.
     const [aiCall] = await db
       .select()
       .from(schema.aiCalls)
       .where(eq(schema.aiCalls.id, aiCallId));
+    expect(aiCall).toBeDefined();
     expect(aiCall?.userId).toBeNull();
 
     // Audit log records only a random id and no link to the deleted user.
@@ -307,8 +341,110 @@ describe('account lifecycle, export registry, deletion, and password reset', ()
     expect(auditRow?.action).toBe('account.deleted');
     expect(auditRow?.actorId).toBeNull();
     expect(auditRow?.target).not.toBe(userId);
-    expect(JSON.stringify(auditRow)).not.toContain(userId);
-    expect(JSON.stringify(auditRow)).not.toContain('delete-me@example.com');
+
+    // Scan EVERY table and column in public schema from information_schema.columns.
+    const columnRows = extractRows<{ table_name: string; column_name: string }>(
+      await db.execute(sql`
+        SELECT table_name, column_name
+        FROM information_schema.columns
+        WHERE table_schema = 'public'
+        ORDER BY table_name, ordinal_position
+      `),
+    );
+
+    const columnsByTable = new Map<string, string[]>();
+    for (const row of columnRows) {
+      const cols = columnsByTable.get(row.table_name) ?? [];
+      cols.push(row.column_name);
+      columnsByTable.set(row.table_name, cols);
+    }
+    expect(columnsByTable.size).toBeGreaterThanOrEqual(51);
+
+    const loweredUserId = userId.toLowerCase();
+    const loweredEmail = userEmail.toLowerCase();
+    const hashedEmailKey = getSignInEmailRateLimitKey(userEmail).toLowerCase();
+    const hashedDeleteKey = getAccountDeleteRateLimitKey(userId).toLowerCase();
+
+    for (const [tableName, columns] of columnsByTable.entries()) {
+      const quotedTable = `"${tableName.replaceAll('"', '""')}"`;
+      const tableRows = extractRows<Record<string, unknown>>(
+        await db.execute(sql.raw(`SELECT * FROM ${quotedTable}`)),
+      );
+      for (const record of tableRows) {
+        for (const columnName of columns) {
+          const value = record[columnName];
+          if (value === null || value === undefined) {
+            continue;
+          }
+          const serialized = serializeDbValue(value);
+          expect(
+            serialized.includes(loweredUserId),
+            `Deleted userId leaked in ${tableName}.${columnName}`,
+          ).toBe(false);
+          expect(
+            serialized.includes(loweredEmail),
+            `Deleted email leaked in ${tableName}.${columnName}`,
+          ).toBe(false);
+          expect(
+            serialized.includes(hashedEmailKey),
+            `Deleted user sign-in rate-limit key leaked in ${tableName}.${columnName}`,
+          ).toBe(false);
+          expect(
+            serialized.includes(hashedDeleteKey),
+            `Deleted user account-delete rate-limit key leaked in ${tableName}.${columnName}`,
+          ).toBe(false);
+        }
+      }
+    }
+  });
+
+  it('rejects direct Better Auth sign-up without adultConfirmed and accepts it with adultConfirmed: true', async () => {
+    const db = await createTestDb();
+    const auth = createAuthInstance(db);
+
+    await expect(
+      auth.api.signUpEmail({
+        body: {
+          name: 'Direct Without Age',
+          email: 'direct-no-age@example.com',
+          password: 'DirectPassword123!',
+        },
+        headers: new Headers(),
+      }),
+    ).rejects.toThrow(/18 or older/i);
+
+    const rejectedUsers = await db
+      .select()
+      .from(schema.user)
+      .where(eq(schema.user.email, 'direct-no-age@example.com'));
+    expect(rejectedUsers).toEqual([]);
+
+    const confirmedBody = {
+      name: 'Direct With Age',
+      email: 'direct-with-age@example.com',
+      password: 'DirectPassword123!',
+      adultConfirmed: true,
+    };
+
+    await auth.api.signUpEmail({
+      body: confirmedBody,
+      headers: new Headers(),
+    });
+
+    const [createdUser] = await db
+      .select()
+      .from(schema.user)
+      .where(eq(schema.user.email, 'direct-with-age@example.com'));
+    expect(createdUser).toBeDefined();
+    if (!createdUser) {
+      throw new Error('Expected user to be created');
+    }
+
+    const [profile] = await db
+      .select()
+      .from(schema.userProfiles)
+      .where(eq(schema.userProfiles.userId, createdUser.id));
+    expect(profile?.adultConfirmedAt).toBeInstanceOf(Date);
   });
 
   it('resets a user password via scripts/reset-password.ts and revokes all active sessions', async () => {
diff --git a/projects/sanad/product/tests/unit/accounts/rate-limit.test.ts b/projects/sanad/product/tests/unit/accounts/rate-limit.test.ts
index b69d900..721a64b 100644
--- a/projects/sanad/product/tests/unit/accounts/rate-limit.test.ts
+++ b/projects/sanad/product/tests/unit/accounts/rate-limit.test.ts
@@ -1,14 +1,58 @@
-import { describe, expect, it } from 'vitest';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
 import { createTestDb } from '@/db/client';
-import { enforceRateLimit, rateLimit } from '@/server/rate-limit';
+import { rateLimits } from '@/db/schema';
+import { resetEnvForTests } from '@/lib/env';
+import {
+  AUTH_SIGN_IN_ADDRESS_LIMIT,
+  AUTH_SIGN_IN_EMAIL_LIMIT,
+  AUTH_SIGN_UP_ADDRESS_LIMIT,
+  checkSignInRateLimit,
+  checkSignUpRateLimit,
+  enforceRateLimit,
+  getAuthRateLimitConfig,
+  getSignInEmailRateLimitKey,
+  pruneExpiredRateLimits,
+  rateLimit,
+  RELAXED_AUTH_ADDRESS_LIMIT,
+} from '@/server/rate-limit';
+
+const TEST_SECRET = 'sanad-rate-limit-test-secret-0123456789abcdef';
 
 describe('rateLimit', () => {
+  const originalEnv: Record<string, string | undefined> = {};
+  const trackedKeys = [
+    'BETTER_AUTH_SECRET',
+    'ALLOW_TEST_AI',
+    'RELAX_AUTH_LIMITS',
+  ] as const;
+
+  beforeEach(() => {
+    for (const key of trackedKeys) {
+      originalEnv[key] = process.env[key];
+      delete process.env[key];
+    }
+    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
+    resetEnvForTests();
+  });
+
+  afterEach(() => {
+    for (const key of trackedKeys) {
+      const previous = originalEnv[key];
+      if (previous === undefined) {
+        delete process.env[key];
+      } else {
+        process.env[key] = previous;
+      }
+    }
+    resetEnvForTests();
+  });
+
   it('allows up to the limit and blocks the 11th attempt within the same window', async () => {
     const db = await createTestDb();
     const now = new Date('2026-12-14T12:00:00.000Z');
 
     for (let i = 1; i <= 10; i += 1) {
-      const result = await rateLimit('signin:user@example.com', 10, 600, {
+      const result = await rateLimit('signin:test-key', 10, 600, {
         db,
         now,
       });
@@ -17,7 +61,7 @@ describe('rateLimit', () => {
       expect(result.remaining).toBe(10 - i);
     }
 
-    const eleventh = await rateLimit('signin:user@example.com', 10, 600, {
+    const eleventh = await rateLimit('signin:test-key', 10, 600, {
       db,
       now,
     });
@@ -27,7 +71,7 @@ describe('rateLimit', () => {
     expect(eleventh.retryAfterSeconds).toBeGreaterThan(0);
 
     await expect(
-      enforceRateLimit('signin:user@example.com', 10, 600, { db, now }),
+      enforceRateLimit('signin:test-key', 10, 600, { db, now }),
     ).rejects.toMatchObject({
       code: 'rate_limited',
       status: 429,
@@ -50,4 +94,120 @@ describe('rateLimit', () => {
     expect(resetA.allowed).toBe(true);
     expect(resetA.count).toBe(1);
   });
+
+  it('prunes expired rate-limit windows older than the cutoff', async () => {
+    const db = await createTestDb();
+    const oldTime = new Date('2026-12-12T10:00:00.000Z');
+    const recentTime = new Date('2026-12-14T12:00:00.000Z');
+    const cutoff = new Date('2026-12-13T12:00:00.000Z');
+
+    await rateLimit('stale-key', 10, 600, { db, now: oldTime });
+    await rateLimit('fresh-key', 10, 600, { db, now: recentTime });
+
+    await pruneExpiredRateLimits(cutoff, db);
+
+    const remaining = await db.select().from(rateLimits);
+    expect(remaining.map((row) => row.key)).toEqual(['fresh-key']);
+  });
+
+  it('hashes email addresses for sign-in rate-limit keys and never stores raw emails', async () => {
+    const db = await createTestDb();
+    const now = new Date('2026-12-14T12:00:00.000Z');
+    const email = 'Sensitive.User@Example.com';
+
+    const key1 = getSignInEmailRateLimitKey(email);
+    const key2 = getSignInEmailRateLimitKey('  sensitive.user@example.com  ');
+    expect(key1).toBe(key2);
+    expect(key1.toLowerCase()).not.toContain('sensitive.user');
+    expect(key1.toLowerCase()).not.toContain('example.com');
+
+    await checkSignInRateLimit(email, { db, now });
+
+    const rows = await db.select().from(rateLimits);
+    const storedKeys = rows.map((row) => row.key);
+    expect(storedKeys).toContain(key1);
+    for (const storedKey of storedKeys) {
+      expect(storedKey.toLowerCase()).not.toContain('sensitive.user');
+      expect(storedKey.toLowerCase()).not.toContain('example.com');
+    }
+  });
+
+  it('applies normal auth limits (10 sign-ups/addr, 50 sign-ins/addr, 10/email) when RELAX_AUTH_LIMITS is off', async () => {
+    const db = await createTestDb();
+    const now = new Date('2026-12-14T12:00:00.000Z');
+
+    const config = getAuthRateLimitConfig();
+    expect(config.signUpAddressLimit).toBe(AUTH_SIGN_UP_ADDRESS_LIMIT);
+    expect(config.signInAddressLimit).toBe(AUTH_SIGN_IN_ADDRESS_LIMIT);
+    expect(config.signInEmailLimit).toBe(AUTH_SIGN_IN_EMAIL_LIMIT);
+
+    // 10 sign-ups allowed per address; 11th rejected.
+    for (let i = 1; i <= 10; i += 1) {
+      const res = await checkSignUpRateLimit({ db, now });
+      expect(res.allowed).toBe(true);
+      expect(res.limit).toBe(10);
+    }
+    const eleventhSignUp = await checkSignUpRateLimit({ db, now });
+    expect(eleventhSignUp.allowed).toBe(false);
+    expect(eleventhSignUp.limit).toBe(10);
+
+    // 50 sign-ins allowed per address across distinct emails; 51st rejected.
+    for (let i = 1; i <= 50; i += 1) {
+      const res = await checkSignInRateLimit(`user-${i}@example.com`, {
+        db,
+        now,
+      });
+      expect(res.allowed).toBe(true);
+    }
+    const fiftyFirstSignIn = await checkSignInRateLimit('user-51@example.com', {
+      db,
+      now,
+    });
+    expect(fiftyFirstSignIn.allowed).toBe(false);
+    expect(fiftyFirstSignIn.limit).toBe(50);
+  });
+
+  it('raises per-address limits to 1000 when RELAX_AUTH_LIMITS=1 while keeping the 10-per-email limit unchanged', async () => {
+    process.env.ALLOW_TEST_AI = '1';
+    process.env.RELAX_AUTH_LIMITS = '1';
+    resetEnvForTests();
+
+    const db = await createTestDb();
+    const now = new Date('2026-12-14T12:00:00.000Z');
+
+    const config = getAuthRateLimitConfig();
+    expect(config.signUpAddressLimit).toBe(RELAXED_AUTH_ADDRESS_LIMIT);
+    expect(config.signInAddressLimit).toBe(RELAXED_AUTH_ADDRESS_LIMIT);
+    expect(config.signInEmailLimit).toBe(AUTH_SIGN_IN_EMAIL_LIMIT);
+
+    // More than 10 sign-ups from the shared address succeed under the relaxed 1000 limit.
+    for (let i = 1; i <= 15; i += 1) {
+      const res = await checkSignUpRateLimit({ db, now });
+      expect(res.allowed).toBe(true);
+      expect(res.limit).toBe(1000);
+    }
+
+    // More than 50 sign-ins across distinct emails succeed under the relaxed 1000 address limit.
+    for (let i = 1; i <= 55; i += 1) {
+      const res = await checkSignInRateLimit(`relaxed-${i}@example.com`, {
+        db,
+        now,
+      });
+      expect(res.allowed).toBe(true);
+    }
+
+    // Per-email limit of 10 STILL applies even when RELAX_AUTH_LIMITS=1.
+    const sameEmail = 'still-limited@example.com';
+    for (let attempt = 1; attempt <= 10; attempt += 1) {
+      const res = await checkSignInRateLimit(sameEmail, { db, now });
+      expect(res.allowed).toBe(true);
+      expect(res.limit).toBe(10);
+    }
+    const eleventhForSameEmail = await checkSignInRateLimit(sameEmail, {
+      db,
+      now,
+    });
+    expect(eleventhForSameEmail.allowed).toBe(false);
+    expect(eleventhForSameEmail.limit).toBe(10);
+  });
 });
diff --git a/projects/sanad/product/tests/unit/db/migrations.test.ts b/projects/sanad/product/tests/unit/db/migrations.test.ts
index e4e2d3d..8e9c076 100644
--- a/projects/sanad/product/tests/unit/db/migrations.test.ts
+++ b/projects/sanad/product/tests/unit/db/migrations.test.ts
@@ -21,10 +21,10 @@ describe('database migrations and seeding', () => {
         '0001_extensions.sql',
         '0002_core.sql',
         '0003_projects.sql',
+        '0004_accounts.sql',
         '0004_documents.sql',
         '0005_learning.sql',
         '0006_community.sql',
-        '0007_accounts.sql',
       ]);
       expect(first.skipped).toEqual([]);
 
diff --git a/projects/sanad/product/tests/unit/env.test.ts b/projects/sanad/product/tests/unit/env.test.ts
index 9bfc8e9..b34929f 100644
--- a/projects/sanad/product/tests/unit/env.test.ts
+++ b/projects/sanad/product/tests/unit/env.test.ts
@@ -10,6 +10,7 @@ const ENV_KEYS = [
   'AI_DAILY_BUDGET_USD',
   'AI_PROVIDER',
   'ALLOW_TEST_AI',
+  'RELAX_AUTH_LIMITS',
   'AI_MODEL_MAIN',
   'AI_MODEL_LITE',
   'AI_MODEL_EMBED',
@@ -48,6 +49,7 @@ describe('env', () => {
     expect(env.AI_DAILY_BUDGET_USD).toBe(1);
     expect(env.AI_PROVIDER).toBe('gemini');
     expect(env.ALLOW_TEST_AI).toBe(false);
+    expect(env.RELAX_AUTH_LIMITS).toBe(false);
     expect(env.GEMINI_API_KEY).toBeUndefined();
     expect(env.DATABASE_URL).toBeUndefined();
     expect(env.BETTER_AUTH_SECRET).toBeUndefined();
@@ -67,6 +69,7 @@ describe('env', () => {
     process.env.AI_DAILY_BUDGET_USD = '';
     process.env.AI_PROVIDER = '';
     process.env.ALLOW_TEST_AI = '';
+    process.env.RELAX_AUTH_LIMITS = '  ';
     process.env.AI_MODEL_MAIN = '';
     process.env.AI_MODEL_LITE = '  ';
     process.env.AI_MODEL_EMBED = '';
@@ -83,6 +86,7 @@ describe('env', () => {
     expect(env.AI_DAILY_BUDGET_USD).toBe(1);
     expect(env.AI_PROVIDER).toBe('gemini');
     expect(env.ALLOW_TEST_AI).toBe(false);
+    expect(env.RELAX_AUTH_LIMITS).toBe(false);
     expect(env.AI_MODEL_MAIN).toBe('gemini-4-hydrogen');
     expect(env.AI_MODEL_LITE).toBe('gemini-3.5-flash-lite');
     expect(env.AI_MODEL_EMBED).toBe('gemini-embedding-2');
@@ -108,6 +112,34 @@ describe('env', () => {
     expect(env.ALLOW_TEST_AI).toBe(true);
   });
 
+  it('rejects RELAX_AUTH_LIMITS=1 without ALLOW_TEST_AI=1', () => {
+    process.env.RELAX_AUTH_LIMITS = '1';
+    expect(() => getEnv()).toThrow(/ALLOW_TEST_AI=1/);
+
+    resetEnvForTests();
+    process.env.ALLOW_TEST_AI = '0';
+    expect(() => getEnv()).toThrow(/ALLOW_TEST_AI=1/);
+  });
+
+  it('rejects RELAX_AUTH_LIMITS values other than 1 or empty', () => {
+    process.env.ALLOW_TEST_AI = '1';
+    process.env.RELAX_AUTH_LIMITS = 'true';
+    expect(() => getEnv()).toThrow(/RELAX_AUTH_LIMITS/);
+
+    resetEnvForTests();
+    process.env.RELAX_AUTH_LIMITS = '0';
+    expect(() => getEnv()).toThrow(/RELAX_AUTH_LIMITS/);
+  });
+
+  it('allows RELAX_AUTH_LIMITS=1 when ALLOW_TEST_AI=1', () => {
+    process.env.RELAX_AUTH_LIMITS = '1';
+    process.env.ALLOW_TEST_AI = '1';
+
+    const env = getEnv();
+    expect(env.RELAX_AUTH_LIMITS).toBe(true);
+    expect(env.ALLOW_TEST_AI).toBe(true);
+  });
+
   it('requires BETTER_AUTH_SECRET only when getAuthSecret() is called and explains how to create one', () => {
     expect(() => getEnv()).not.toThrow();
     expect(() => getAuthSecret()).toThrow(/randomBytes\(32\)/);
````

# Accounts, onboarding, profile and roles

Depends on: 02-database, 03-design-shell

## Goal
People can sign up, sign in, say where they are and how they measure, change it later, take their data with them or delete everything. Also provides the shared wrapper every API route uses.

## Files
`src/server/{auth,auth-instance,http,rate-limit,audit}.ts`, `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts`, `src/app/api/{profile,account,account/export}/route.ts`, `src/modules/accounts/{service,types}.ts` and `components/`, `src/modules/accounts/export-registry.ts`, pages `(public)/sign-in`, `(public)/sign-up`, `(app)/onboarding`, `(app)/profile`, `(app)/home` (temporary greeting), root `[locale]/page.tsx` (redirects), `(app)/layout.tsx`, `content/regions/{countries,currencies}.json`, `messages/{en,ar}/accounts.json`, `scripts/reset-password.ts`, own line in `nav.ts` (profile), `tests/unit/accounts/*`, `tests/e2e/{accounts.spec,helpers}.ts`.

## Approach
1. Better Auth: `betterAuth({ baseURL: APP_URL, secret: getAuthSecret(), trustedOrigins: [APP_URL], database: drizzleAdapter(db, { provider: 'pg', schema: { user, session, account, verification } }), emailAndPassword: { enabled: true, minPasswordLength: 10, maxPasswordLength: 128 }, plugins: [nextCookies()] })`. Imports: `better-auth`, `better-auth/adapters/drizzle`, `better-auth/next-js` (`toNextJsHandler`, `nextCookies`), `better-auth/react` (`createAuthClient`). Because `getDb()` is asynchronous, create the instance lazily in `getAuth()` and keep its promise. Cookies: httpOnly, sameSite lax, secure when `APP_URL` is https. Sessions last 30 days. No email is sent in this release; the sign-in page says that the administrator can reset a password with the script.
2. `getSessionUser()` reads the session with request headers, joins `user_profiles`, creates a default profile if missing, and is wrapped in React `cache`. Signatures are in the plan. `requireUser()` throws `AppError('unauthorized', 401)`; pages use `requirePageUser()`, which redirects to sign-in, or to onboarding while `onboarded_at` is empty.
3. `apiRoute` as in the plan. It awaits `params`; rejects JSON bodies over 1 MB; turns Zod errors into `bad_request` with field paths; turns unknown errors into `internal` with a logged reference number and no internal detail. Language: the user's profile, else the `x-locale` header, else `en`. Origin check for changing methods: the `Origin` header must equal the origin of `APP_URL`; a missing Origin is rejected unless `Sec-Fetch-Site` is `same-origin`. Role order: user < reviewer < admin.
4. `rateLimit(key, limit, windowSeconds)` in the `rate_limits` table with one atomic upsert. Sign-in: 10 per 10 minutes for each email and 50 for each address. Sign-up: 10 per hour for each address. Without a trusted proxy header, use a single shared address key.
5. Sign-up: name, email, password, and a required box "I am 18 or older" that is checked on the server and stored as `adult_confirmed_at`. Do this in our own `/api/auth`-independent server action or a Better Auth `before` hook, so that calling the library's route directly without the confirmation also fails.
6. Onboarding, three short steps: country (searchable list of all ISO countries in both languages, Jordan first) and city; language and units; experience (shown as new, some, experienced; stored in `user_profiles.experience` as `beginner`, `intermediate`, `advanced`, the only values the database accepts) and interests (optional top categories). Choosing a country proposes currency and units; the user can change both.
7. `countries.json`: code, names in both languages, default currency, default units. `currencies.json`: code, symbol, minor units (JOD, KWD, BHD, OMR and TND have 3).
8. Profile page: edit everything above; change password; sign out, also everywhere; "Download my data"; "Delete my account", which needs the password and typing DELETE (or حذف).
9. `export-registry.ts`: `registerUserData({ key, export(userId), deleteFiles?(userId) })`. The export is a JSON file containing every registered part; register profile here. Deletion runs all `deleteFiles`, deletes the user row (database cascades) and records only a random id in the audit log. Later tasks register their own data. To keep tasks apart, registration happens by importing `src/modules/<area>/user-data.ts` files found through a fixed list in `export-registry.ts` naming: accounts, uploads, projects, expert, documents, guides, records, farm, academy, skills, regions, community. Create each of these files now as a stub that registers nothing, so later tasks only fill in their own.
10. `scripts/reset-password.ts <email>` sets a new random password using Better Auth's own hashing (`(await auth.$context).password.hash`) and ends that user's sessions.
11. E2E helper `signUp(page, {locale})` creates and onboards a fresh user, for use by all later tasks.
12. Browser tests need more sign-ups than one address may make. Add the optional setting `RELAX_AUTH_LIMITS` (`1` or empty) to `src/lib/env.ts`. Like `AI_PROVIDER=scripted`, the app refuses to start when it is set without `ALLOW_TEST_AI=1`. When on, the limits per address become 1000 for sign-up and 1000 for sign-in; the limit of 10 per email never changes. Read it only through `getEnv()`. Set it only in `webServer.env` of `playwright.config.ts`, and describe it in `.env.example`. For this step you may change those files and `tests/unit/env.test.ts`. Unit tests prove: the normal limits apply when it is off, the limit per email still applies when it is on, and it is refused without `ALLOW_TEST_AI=1`.

## Interfaces
Provides `apiRoute`, `getSessionUser`, `requireUser`, `requirePageUser`, `requireRole`, `rateLimit`, `audit`, `registerUserData`, the `UserProfile` type (`role, country, city, locale, units, currency, experience, planId`), and the e2e helper.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: full sign-up, onboarding, sign-out and sign-in in both languages; sign-up without the age confirmation fails even when the API is called directly; wrong password and unknown email give the same message; the 11th attempt is limited; a request with a foreign Origin is rejected; a user calling an admin route gets 403; deletion needs the right password and leaves no rows for that user in any table; the password hash is not in the export.
- Changing the language in the profile changes the interface and is remembered at the next sign-in.

## Out of scope
Email delivery, social sign-in, admin screens, country details beyond the two data files.

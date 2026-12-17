# Task 04 Report: Accounts, onboarding, profile, and roles

## Summary
Implemented full account authentication, 3-step onboarding, profile management, role checks, rate limiting, audit logging, data export/deletion registry, and the shared `apiRoute` HTTP wrapper for Sanad in both English and Arabic. Added ISO country and currency datasets (249 ISO 3166-1 alpha-2 entries with Jordan first, and matching ISO 4217 currencies with 3 minor units for JOD, KWD, BHD, OMR, and TND), the CLI password reset script, and comprehensive unit and Playwright E2E tests including the reusable `signUp` E2E helper.

## Steps

### 1. Migration, schema, navigation, and regional datasets
- **What:** Added `db/migrations/0007_accounts.sql` adding `interests jsonb NOT NULL DEFAULT '[]'::jsonb` to `user_profiles`, updated `src/db/schema/accounts.ts` and `tests/unit/db/migrations.test.ts`, enabled only the `profile` line in `src/config/nav.ts`, and created `content/regions/countries.json` and `content/regions/currencies.json`.
- **Why:** Onboarding step 3 and the profile screen allow users to select and edit optional top-level category interests, so persisting them in `user_profiles` avoids losing user choices. Migration `0007_accounts.sql` was numbered `0007` instead of `0004` because Task 02 already created `0001_extensions.sql` through `0006_community.sql` (including `0004_documents.sql`).
- **Result:** All 249 ISO countries (Jordan first) have English and Arabic names, default currency, and default units; all referenced currencies exist in `currencies.json` with 3 minor units for JOD, KWD, BHD, OMR, and TND.

### 2. Core server infrastructure (`audit`, `rate-limit`, `auth-instance`, `auth`, `http`, `auth-client`)
- **What:** Created `src/server/audit.ts`, `src/server/rate-limit.ts`, `src/server/auth-instance.ts`, `src/server/auth.ts`, `src/server/http.ts`, and `src/lib/auth-client.ts`.
- **Why:** Provides the shared contracts required by this task and all downstream waves:
  - Lazy Better Auth 1.7 instance with Drizzle PostgreSQL adapter, 10–128 char passwords, 30-day sessions, `httpOnly`/`sameSite=lax`/`secure`-when-https cookies, `nextCookies()` plugin, `before` hook enforcing 18+ confirmation, and `databaseHooks.user.create.after` storing `adult_confirmed_at`. Better Auth's built-in in-memory rate limiter is disabled so our PostgreSQL `rate_limits` table is the single source of truth.
  - `getSessionUser()` wrapped in React `cache`, creating a default `user_profiles` row if missing; `requireUser()`, `requireRole()` with `user < reviewer < admin` ordering, and `requirePageUser()` redirecting to `/${locale}/sign-in` or `/${locale}/onboarding`.
  - `apiRoute()` awaiting `params`, enforcing `Origin` / `Sec-Fetch-Site: same-origin` on changing methods, capping JSON bodies at 1 MB (`413 too_large`), formatting Zod issues into `400 bad_request` with field paths, catching unknown errors into `500 internal` with a logged UUID reference and no leaked internals, and resolving error message language from user profile -> `x-locale` -> `en`.
  - Atomic single-upsert `rateLimit(key, limit, windowSeconds)` backed by `rate_limits`.
- **Result:** All server interfaces match the project plan and brief contracts with strict TypeScript and `import 'server-only'`.

### 3. Accounts module, export registry, and API routes
- **What:** Created `src/modules/accounts/types.ts`, `src/modules/accounts/export-registry.ts`, `src/modules/accounts/service.ts`, all 12 `src/modules/<area>/user-data.ts` files (`accounts` registers `profile`; the other 11 are stubs for future waves), and API routes `src/app/api/auth/[...all]/route.ts`, `src/app/api/profile/route.ts`, `src/app/api/account/export/route.ts`, and `src/app/api/account/route.ts`.
- **Why:** Separates business logic from route handlers, keeps future waves isolated through fixed `user-data.ts` modules loaded lazily by `export-registry.ts`, enforces server-side age confirmation and rate limits (10/hr address sign-up, 10/10m email + 50/10m address sign-in) plus identical 401 messages for wrong password and unknown email on `/api/auth/[...all]`, excludes password hashes from data export, and deletes user files + user rows (DB cascade) with an anonymized random-UUID audit record on account deletion.
- **Result:** Full account lifecycle APIs and extensible user-data registry are wired end to end.

### 4. Messages, UI components, and App Router pages
- **What:** Created `messages/en/accounts.json` and `messages/ar/accounts.json`; components `CountryPicker.tsx`, `SignInForm.tsx`, `SignUpForm.tsx`, `OnboardingWizard.tsx`, and `ProfileView.tsx`; updated `src/app/[locale]/page.tsx` and `src/app/[locale]/(app)/layout.tsx`; and created `(public)/sign-in`, `(public)/sign-up`, `(app)/onboarding`, `(app)/profile`, and `(app)/home`.
- **Why:** Gives users full English and Arabic RTL interfaces built strictly from the task 03 design system tokens and components, with logical CSS only, 44px+ controls, `<Tech>` for technical codes/emails/script paths, and zero hardcoded copy.
- **Result:** Complete sign-up, 3-step onboarding (proposing currency/units from country while allowing overrides; displaying experience as New/Some experience/Experienced and storing `beginner`/`intermediate`/`advanced`), temporary home greeting, profile editing (with immediate language switching and persistence across sign-in), password change, sign-out / sign-out everywhere, JSON data download, and password + `DELETE`/`حذف` gated account deletion.

### 5. CLI password reset script and test suites
- **What:** Created `scripts/reset-password.ts`, unit tests under `tests/unit/accounts/` (`regions.test.ts`, `rate-limit.test.ts`, `http.test.ts`, `account-lifecycle.test.ts`), E2E helper `tests/e2e/helpers.ts`, E2E suite `tests/e2e/accounts.spec.ts`, and updated `tests/e2e/smoke.spec.ts`.
- **Why:** Provides administrator password reset using Better Auth's own `(await auth.$context).password.hash` while revoking active sessions, and covers every verification criterion in unit and browser tests. `tests/e2e/smoke.spec.ts` was updated because Task 04 intentionally turns `src/app/[locale]/page.tsx` into a redirect (`/` -> `/en/sign-in`, `/ar` -> `/ar/sign-in`).
- **Result:** All requested unit tests, E2E helper, and E2E specs are in place.

## Checks
No shell commands were executed in this run due to the run environment limits.

### Checks not run
Please run these checks inside `projects/sanad/product`:
1. `npm ci --ignore-scripts`
2. `npm run check` (`next typegen && tsc --noEmit`, `eslint .`, `vitest run`)
3. `npm run build`
4. `npm run e2e` (`playwright test`)

## Notes, deviations, and items to watch
- **Migration numbering (`0007_accounts.sql`):** Task 02 split the initial schema into `0001_extensions.sql` through `0006_community.sql`, so `0004_documents.sql` already existed. The new migration for `user_profiles.interests` is therefore named `0007_accounts.sql`, and `tests/unit/db/migrations.test.ts` was updated to include it.
- **`tests/e2e/smoke.spec.ts`:** Updated the unauthenticated root URL expectations from `/en` and `/ar` to `/en/sign-in` and `/ar/sign-in` to match Task 04's requirement that `src/app/[locale]/page.tsx` redirects.
- **E2E rate-limit budget:** Because `playwright.config.ts` runs 3 viewport projects (`phone`, `tablet`, `desktop`) sequentially against one server with a shared address rate-limit key (10 sign-ups/hour, 50 sign-ins/10 min), `tests/e2e/accounts.spec.ts` runs the two full UI journeys across all 3 viewports (6 sign-ups) and runs the direct API security test once on the `desktop` project (2 sign-up requests: 8 total <= 10/hour; ~25 sign-in requests <= 50/10 min).
- **Static verification only:** Because shell commands are restricted in this run, TypeScript, ESLint, Vitest, Next.js build, and Playwright tests were verified carefully by manual review rather than executed.

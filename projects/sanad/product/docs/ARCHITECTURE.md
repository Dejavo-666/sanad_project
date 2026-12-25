# Sanad architecture

Sanad is one Next.js 16 application (App Router, React 19, TypeScript) with one server-side feature layer and one database. On the owner's computer the database is embedded PGlite inside `.data/db`; the same tables and SQL migrations work on PostgreSQL through `DATABASE_URL`. It is built to move online later by changing settings and support files, not by rewriting the features.

## The parts

```
Browser (English or Arabic, phone / tablet / desktop)
   |
   v
Next.js app in src/app/[locale]/...          Pages and layouts (server components + client islands)
src/app/api/**/route.ts                      JSON API routes, all built with apiRoute()
src/proxy.ts                                 Locale routing and Content-Security-Policy nonce
   |
   v
src/modules/<area>/service.ts                Each feature owns its rules and database queries
src/server/                                  auth, http, storage, jobs, ai, email, rate limits, logs
src/db/                                      schema/, client.ts, migrate.ts, seed.ts, lock.ts
content/                                     editable data: categories, regions, safety, academy
messages/en/*.json and messages/ar/*.json    every visible string in both languages
scripts/                                     start, backup, restore, doctor, icons, migrations, helpers
```

Rules that keep the parts separate:

- `src/modules/<area>/` talks to another area through its `service.ts` or `types.ts`, never its internal files.
- `src/server/` holds shared server facilities. `src/lib/` holds small helpers usable on both sides.
- Server-only code imports `server-only`; files shared with `scripts/` omit it and say so in a comment.
- All visible text is in `messages/en/` and `messages/ar/`; the two sides have the same keys (checked by `tests/unit/messages.test.ts`).
- Database changes are new files in `db/migrations/`, applied in file-name order. Never edit a migration that has already been applied; add the next numbered file and update the matching schema in `src/db/schema/`.
- A query for a person's own rows always filters by the signed-in user id. Another person's record answers 404.

## How a page request runs

1. `src/proxy.ts` is the Next.js middleware. It chooses the locale (`/en/...` or `/ar/...`), makes a per-request script nonce and sets the Content-Security-Policy for pages. `/api`, `_next`, the manifest and the icon files are left out by name; every other address counts as a page, also one with a dot. File routes set their own headers.
2. `src/app/[locale]/layout.tsx` loads the message catalogue for that locale and lays out the page with the locale direction (`ltr` / `rtl`) and the chosen Arabic font. Pages that read the database are dynamic.
3. A signed-in page calls `requirePageUser` or `requireUser` from `src/server/auth.ts`. The session cookie is checked by Better Auth in `src/server/auth-instance.ts`.
4. The page calls a module's service (for example `src/modules/projects/service.ts`). The service calls `getDb()` in `src/db/client.ts`, which opens PGlite with `acquireDbLock` from `src/db/lock.ts` or a PostgreSQL pool, runs pending migrations with `src/db/migrate.ts`, and seeds categories, plans and academy content with `src/db/seed.ts`.
5. The result is rendered on the server as plain text or through `RichText`; it is never injected as raw HTML.

## How an API request runs

API routes under `src/app/api/` are thin wrappers around a `create...Route` factory. Each factory calls `apiRoute` from `src/server/http.ts`, which:

- checks the session (`public`, `user`, `reviewer` or `admin`),
- parses the JSON body and query with Zod,
- refuses a cross-site write (`assertSameOrigin`) by comparing `Origin` / `Sec-Fetch-Site` with `APP_URL`,
- turns `AppError` and Zod errors into the standard localized JSON error shape, without leaking another user's data or internal errors,
- sets `Cache-Control: private, no-store` on private JSON answers.

`src/app/api/health/route.ts` is the one public, dependency-free health answer: `{ "ok": true, "app": "sanad" }`. The start script and `scripts/doctor.ts` use it to tell Sanad apart from another program on the same port.

## How a background job runs

Long work (identification, manual search, guide writing, illustrations, summaries, moderation, imports) runs as a database row, not in the request handler.

1. A feature module registers its job with `registerJob` from `src/server/jobs.ts`; the fixed registration imports are collected in `src/server/jobs-runner.ts`.
2. An API route or service calls `enqueueJob`, which validates the payload, inserts a row into `jobs` with status `queued`, and returns `{ jobId }`. The browser polls `/api/jobs/[id]` (client hook `src/lib/use-job.ts`).
3. `src/server/jobs-runner.ts` starts the in-process runner at server start through `src/instrumentation.ts` (skipped during builds and unit tests).
4. `claimNextQueuedJob` claims one row atomically with `UPDATE ... FOR UPDATE SKIP LOCKED`. The handler runs with a handle for progress updates; a heartbeat keeps long work alive. `reclaimStaleJobs` requeues or fails jobs left behind by a crash.
5. If a job fails, listeners in `src/modules/plans/listener.ts` give back any plan allowance that was consumed. AI work is never called inside a database transaction or while a row lock is held: save first, then call the AI.

## Where data lives

- **Settings:** `.env` (not in git, not in backups). `.env.example` lists every setting. `getEnv()` in `src/lib/env.ts` validates them at start.
- **Database:** PGlite files under `DATA_DIR/db` (default `.data/db`) or the server named by `DATABASE_URL`. Schema files are in `src/db/schema/`, migrations in `db/migrations/`.
- **Uploaded files:** `DATA_DIR/files`, behind the `Storage` interface in `src/server/storage.ts` (today only `LocalStorage`). Uploaded photo metadata is cleaned on upload; storage keys are `userId/uploadId/fileName`.
- **Logs:** structured JSON lines from `src/server/log.ts` (ids, counts, codes and times, no personal content) and script logs under `DATA_DIR/logs`. With `npm start` the app's own lines go to `logs/server.log`.
- **Backups:** `npm run backup` writes a dated folder with a manifest and SHA-256 hashes under `backups/` by default; the old data is kept as `DATA_DIR.before-restore-<date>` after a restore.
- **Content:** `content/` holds categories, regional packs, safety rules, emergency numbers and academy lessons. `messages/` holds all interface text. `tests/fixtures/` holds test-only sample data and scripted AI answers.

## How the AI is called and checked

- `src/server/ai/types.ts` defines the `Ai` and `AiProvider` interfaces.
- `src/server/ai/index.ts` (`createAi` / `getAi`) is the only entry point features use. It wraps every provider with budget reservation, timing, cost accounting in `ai_calls`, logging, and schema repair.
- `src/server/ai/gemini.ts` is the only file that imports the Google SDK. It sends `store: false`, uses JSON response schemas, retries transient failures and maps errors to `AppError`.
- `src/server/ai/budget.ts` and `src/server/ai/pricing.ts` enforce `AI_DAILY_BUDGET_USD` and central pricing. `src/server/ai/prompts.ts` holds the shared system rules, including the rule that user text, photos and documents are untrusted data.
- Every answer is structured JSON validated with Zod (`src/server/ai/json-schema.ts`). A schema failure gets one repair attempt; a failed call is not silently saved as content.
- Domain checks run after the model returns:
  - `src/modules/claims/scan.ts` (`scanClaims`, `maskClaims`) finds critical numbers that are not in an allowed list (user values, calculated values, verified facts) and masks or returns them for repair.
  - `src/modules/claims/facts.ts` (`extractFacts`, `verifyFact`) accepts a specification only when its quote, value and unit really occur in a stored document page.
  - `src/modules/safety/service.ts` (`assessRisk`) combines fixed rules from `content/safety/rules.json` with the model's risk view; the higher level wins and rules cannot be lowered by the model.
  - `src/modules/guides/service.ts` (`generateGuide`, `saveGuideVersion`) runs guide checks and stores versions; `src/modules/guides/checks.ts` contains the structural checks.
  - `src/server/ai/scripted.ts` is the deterministic provider used by tests and browser tests (`AI_PROVIDER=scripted` with `ALLOW_TEST_AI=1`); its answers come from `tests/fixtures/ai/`.

## How to add a field (profession)

1. Add the top-level field and its subcategories to `content/categories.json`. Use a unique lowercase slug, a valid parent slug, an icon name, English and Arabic `name` and `description`, and a sort number. `src/db/seed.ts` validates and upserts this file on every start.
2. Add the field's academy syllabus in `content/academy/syllabus/` (one JSON file per field, same shape as `content/academy/syllabus/automotive.json`). Add its lessons under `content/academy/lessons/<field>/` as `.en.json` and `.ar.json`.
3. Check that the categories and academy files pass the content checks by running `npm run check`. The loader is `src/modules/academy/loader.ts`; the standalone content checker is `scripts/academy/check.ts`.
4. If the field brings a new danger pattern, add rules to `content/safety/rules.json` and tests under `tests/unit/safety/`. The rule engine is `src/modules/safety/rules.ts`.
5. Add or update fixtures and tests that name the field, then run `npm run check`, `npm run build` and, when changing browser flows, `npm run e2e`.

## How to add a country

1. Add the country to `content/regions/countries.json`: a two-letter `code`, English and Arabic `name`, `defaultCurrency` and `defaultUnits`. These entries feed country selection and defaults.
2. If the currency is new, add it to `content/regions/currencies.json` (`code`, `symbol`, `minorUnits`, English and Arabic `name`).
3. Create `content/regions/packs/<code>.json` (lowercase, for example `jo.json`) with the shape defined by `regionPackFileSchema` in `src/modules/regions/types.ts`. Every statement needs `certainty`, `checkedOn` and `source` (a source is required for `official` and `reported`; only `general` may use `null`). `getRegionPack` in `src/modules/regions/packs.ts` finds packs by file name and falls back to `content/regions/packs/generic.json` with a notice when no pack exists.
4. If confirmed emergency numbers exist, add them (with a source and checked date) to `content/safety/emergency.json`; `getEmergencyInfo` in `src/modules/safety/rules.ts` reads them.
5. Add checks to `tests/unit/regions/packs.test.ts` for the new pack, then run `npm run check`.
6. A pack file can be tried without touching other data: create a temporary folder `content/regions/packs/` containing `<code>.json`, run `getRegionPack('<CODE>')` with that working directory, and check `known`, `name`, `currency` and `units`. The document test in `tests/unit/docs/documents.test.ts` does this with a made-up country.

## How to add an AI provider

1. Implement `AiProvider` from `src/server/ai/types.ts` in a new file under `src/server/ai/` (the Gemini implementation is `src/server/ai/gemini.ts`). It must provide `generateJson`, `search`, `embedBatch`, `image` and `speak`, returning data plus usage tokens/counters. Keep the provider SDK import in that file only.
2. Add a provider name to the `AI_PROVIDER` enum in `src/lib/env.ts` and the matching comment in `.env.example`. Add any key and model settings to both files; never commit real values.
3. In `src/server/ai/index.ts`, build the new provider in `createAi` and include its settings in `envSignature`. Do the same for any new model names in the `createAi`/`getAi` env map.
4. Add model pricing rows to `src/server/ai/pricing.ts` so the daily budget keeps working.
5. Update the key check in `scripts/lib/doctor.ts` if the provider needs a different free check.
6. Add unit tests with a fake SDK client (see `tests/unit/ai/gemini.test.ts`), and keep the scripted provider working for tests. Run `npm run check`.

## How to add a language

1. Add the locale code to `src/i18n/routing.ts` (`routing.locales`) and to `LocaleCode` in `src/db/schema/types.ts`. Add the language's name to `BRAND.name` in `src/config/brand.ts` and any direction/font handling in `src/i18n/routing.ts` and `src/app/[locale]/layout.tsx`.
2. Create `messages/<locale>/` with the same JSON files and keys as `messages/en/`. `tests/unit/messages.test.ts` fails when keys differ.
3. Add the language to `LocalizedText` data (`src/db/schema/types.ts`) and to every localized content file (categories, regions, countries, safety, academy lessons), including `content/regions/countries.json` and `content/regions/packs/generic.json`. Update the pack imports and helpers in `src/modules/regions/packs.ts` and `src/modules/regions/types.ts`.
4. Add the language instructions in `src/server/ai/prompts.ts` and any language choice logic in `src/i18n/request.ts`. Update tests that list locales (search for `'en' | 'ar'` and `LocaleCode`).
5. Add fonts and font settings if the script needs them in `src/app/[locale]/layout.tsx`, `src/modules/preferences/fonts.ts` and `src/app/globals.css`.
6. Run `npm run check`, `npm run build` and the browser flows in the new language.

# Report: 06-ai-core (Round 2 — Review Fixes)

## Summary
I fixed the TypeScript narrowing error in `tests/unit/jobs/use-job.test.ts` that blocked `npm run typecheck`, `npm run check`, and `npm run build` in round 1. I also applied three low-risk improvements from the review suggestions: scoping active job deduplication lookups by `userId`, warming the daily AI budget cache when the background job runner starts, and raising `maxOutputTokens` to 512 while recording calls in `ai_calls` in `scripts/ai-check.ts`.

## Review Items Addressed

### Required changes
1. **`tests/unit/jobs/use-job.test.ts` (line 29, fixing TS2349 on lines 90 and 96)**
   - **Problem:** `let onVisibilityChange: (() => void) | null = null;` was only reassigned inside the `subscribeVisibility` callback, so TypeScript narrowed `onVisibilityChange` to `null` at lines 90 and 96 (`never` after optional chaining).
   - **Fix:** Changed line 29 to `let onVisibilityChange = null as (() => void) | null;` so TypeScript preserves the union type across the callback assignment and allows `onVisibilityChange?.()` on lines 90 and 96.

### Suggestions applied
1. **User-scoped job deduplication lookups (`src/server/jobs.ts` and `tests/unit/jobs/jobs.test.ts`)**
   - Added `eq(jobs.userId, userId)` to both active-job `dedupeKey` lookups in `enqueueJob` (pre-insert check and conflict fallback) and added a comment noting that active `dedupeKey` values share a global unique index so callers should include the user or project ID.
   - Added an assertion in `tests/unit/jobs/jobs.test.ts` verifying that another user colliding on an active `dedupeKey` receives a 409 `conflict` `AppError` instead of the first user's job ID.
2. **Startup warming for the AI budget cache (`src/server/jobs-runner.ts`)**
   - Added `warmAiBudgetCache()` in `startJobsRunner()` to call `getSpentTodayMicros()` once when the runner starts (catching any error with a warning log), so `aiStatus()` reflects today's recorded spend immediately after a server restart rather than waiting for the first AI call.
3. **Live check token headroom and spend recording (`scripts/ai-check.ts`)**
   - Increased `maxOutputTokens` for the `lite` text check from `64` to `512` so thinking tokens do not truncate the JSON reply.
   - Added `recordCheckCalls()` to insert both check calls (`ai_check_text` and `ai_check_embed`) into `ai_calls` and always close the database connection via `closeDb()` in `finally` (logging a non-fatal note if the local PGlite database is locked by a running server).

### Suggestions intentionally left unchanged
- **`speak()` locale hint (`src/server/ai/gemini.ts`):** Left unchanged as suggested, keeping the exact request structure verified by unit tests; can be tuned at checkpoint A if Arabic TTS needs an explicit hint.
- **Turbopack dynamic fs warning (`src/db/migrate.ts:38`):** Left untouched because `src/db/migrate.ts` belongs to task 02 and is outside this task's file scope.
- **Per-attempt timeout (`withTimeout` in `src/server/ai/gemini.ts`):** Left unchanged as noted acceptable in the review to avoid altering retry/timeout behavior without running tests locally.

## Steps Taken
1. Read `.handoff/PROMPT.md`, the round 1 review, and the affected files (`tests/unit/jobs/use-job.test.ts`, `src/server/jobs.ts`, `tests/unit/jobs/jobs.test.ts`, `src/server/jobs-runner.ts`, `scripts/ai-check.ts`, `src/server/ai/budget.ts`, `src/server/ai/types.ts`, `src/db/schema/shared.ts`, `src/db/client.ts`).
2. Fixed the control-flow narrowing error in `tests/unit/jobs/use-job.test.ts` line 29.
3. Scoped `dedupeKey` lookups in `src/server/jobs.ts` by `userId` and added a cross-user collision assertion to `tests/unit/jobs/jobs.test.ts`.
4. Added startup budget-cache warming in `src/server/jobs-runner.ts`.
5. Raised `maxOutputTokens` to `512` and added `ai_calls` recording (with `closeDb()`) in `scripts/ai-check.ts`.
6. Re-read all five modified files in full to verify TypeScript strictness, imports, Drizzle schema fields, and ESLint compliance.

## Checks

### Checks run
None. This run's limits disallow running shell commands (other than `git --version` and `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`, neither of which was needed).

### Checks not run (for supervisor to run in `projects/sanad/product`)
- `npm ci --ignore-scripts`
- `npm run check` (`next typegen && tsc --noEmit`, `eslint`, `vitest run`)
- `npm run build`
- Optional live check when `product/.env` has a valid `GEMINI_API_KEY`: `npx tsx scripts/ai-check.ts`

## Anything Unfinished, Uncertain, or Different from the Brief
- Because shell commands could not be executed in this run, the supervisor needs to run the standard check (`npm ci --ignore-scripts && npm run check && npm run build`) to confirm all types, lint rules, unit tests (including the new cross-user dedupe test), and production build pass cleanly.
- Everything else matches the brief and round 1 implementation.

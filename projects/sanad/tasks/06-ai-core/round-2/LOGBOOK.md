# Logbook: 06-ai-core (Round 2)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/tests/unit/jobs/use-job.test.ts` | Changed | Changed line 29 to `let onVisibilityChange = null as (() => void) \| null;` | Fixes TS2349 control-flow narrowing error at lines 90 and 96 so `npm run typecheck`, `npm run check`, and `npm run build` pass (required review change) |
| 2 | `projects/sanad/product/src/server/jobs.ts` | Changed | Added `eq(jobs.userId, userId)` to both active `dedupeKey` lookups in `enqueueJob` and documented that callers should scope keys by user or project ID | Prevents a cross-user `dedupeKey` collision from returning another user's job ID (review suggestion) |
| 3 | `projects/sanad/product/tests/unit/jobs/jobs.test.ts` | Changed | Added assertion in the deduplication test that a second user colliding on an active `dedupeKey` gets `AppError('conflict', 409)` | Verifies the user-scoped deduplication lookup behavior |
| 4 | `projects/sanad/product/src/server/jobs-runner.ts` | Changed | Called `getSpentTodayMicros()` once via `warmAiBudgetCache()` when `startJobsRunner()` starts | Ensures `aiStatus()` knows today's recorded spend immediately after a server restart (review suggestion) |
| 5 | `projects/sanad/product/scripts/ai-check.ts` | Changed | Raised `maxOutputTokens` from `64` to `512` and added `recordCheckCalls()` to insert both live check calls into `ai_calls` with `closeDb()` in `finally` | Prevents empty output when thinking tokens count toward `maxOutputTokens` and ensures live check spend counts toward the daily budget (review suggestion) |

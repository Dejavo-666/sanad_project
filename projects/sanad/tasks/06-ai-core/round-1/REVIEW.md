# Review: 06-ai-core, round 1

## Result in one sentence
The AI layer, budget, pricing, scripted provider, jobs and `useJob` are well built and every test passes. One test file has a type error, though, so `npm run check` and `npm run build` both fail and the standard check does not pass.

## Checks I ran
All commands were run in `.wt/sanad-06-ai-core/projects/sanad/product` with Node 24 (`/tmp/node24/bin` first on PATH).

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Pass (0 vulnerabilities) |
| Standard check: types | `npm run typecheck` (`next typegen && tsc --noEmit`) | **FAIL**: `tests/unit/jobs/use-job.test.ts(90,5)` and `(96,5)`: error TS2349, "This expression is not callable. Type 'never' has no call signatures." These are the only type errors. |
| Standard check: lint | `npm run lint` | Pass (no output) |
| Standard check: unit tests | `npx vitest run` | Pass: 12 files, 50 tests. The 24 tests in `tests/unit/ai` and `tests/unit/jobs` are all green. |
| Standard check: build | `npm run build` | **FAIL**: "Failed to type check" on the same `use-job.test.ts` line 96 |
| Build with only that test line fixed (scratch copy in /tmp, deleted afterwards, worktree untouched) | changed line 29 of `use-job.test.ts`, then ran `tsc --noEmit` and `npm run build` | Both pass. No `.data` folder was created, so the build did not open the database. This shows the test typing is the only blocker. |
| Request shapes match the real SDK 3.9.0 types (the worker casts the SDK, so the normal typecheck cannot catch this) | Temporary `tsc` file outside the worktree. It assigned `GeminiInteractionRequest` to `Parameters<GoogleGenAI['interactions']['create']>[0]` and `GeminiEmbedRequest` to the `embedContent` params, and assigned the SDK's interaction and embed responses to the worker's response types. Negative controls (wrong `store` type, numeric `data`) failed as expected. | Compatible |
| Tests with fake SDK client: exact request objects for text, photo, PDF, search, image, speech, embeddings, with `store: false` | `tests/unit/ai/gemini.test.ts` | Pass. Full-object `toEqual` on each request. The speech test also checks that a separate `v1beta` client is created. |
| Bad answer repaired once, then fails | `tests/unit/ai/ai-wrapper.test.ts` | Pass. The second request carries the list of problems, there is no third call, and the error is `ai_failed`. |
| Costs right for a worked example | `tests/unit/ai/pricing-budget.test.ts` | Pass. Every model is covered; thinking tokens count as output; unknown models get the highest price. |
| Two simultaneous calls cannot both pass a nearly full budget | same file | Pass. I checked that this test means something: without the serialising lock, both reservations would see 0 reserved and both would pass. |
| 429 retried, 401 not; search suggestions and citations read from `steps` | `gemini.test.ts` | Pass |
| Jobs: no double run with two runners; abandoned job retried once, then failed; another user's job not found; deduplication (including two at the same moment) | `tests/unit/jobs/jobs.test.ts` | Pass |
| `@google/genai` imported only in `gemini.ts` | `grep -rn "@google/genai" src scripts tests` | Pass: the only import is `src/server/ai/gemini.ts:2`. The rest are text inside the test that checks this. |
| No API routes added | `git diff --name-only` | Pass: none under `src/app/api` |
| Secrets in changed files | grep for key patterns | Only obviously fake `AIza...` strings in the log-redaction test |
| LOGBOOK vs CHANGES | compared file lists | All 32 files in CHANGES.md are in the logbook |
| Optional live check `npx tsx scripts/ai-check.ts` | not run | Skipped as PLAN.md says. There is no `.env` or key until checkpoint A, so this does not affect the verdict. |

## Required changes
1. **`tests/unit/jobs/use-job.test.ts`, line 29, which causes the errors at lines 90 and 96.** The test declares `let onVisibilityChange: (() => void) | null = null;` and assigns it only inside the `subscribeVisibility` callback. TypeScript's control-flow analysis cannot see that assignment, so it narrows the variable to `null`. At `onVisibilityChange?.()` the type becomes `never`, and that gives error TS2349. **Effect:** `npm run typecheck` fails, so `npm run check` fails, and `npm run build` stops with "Failed to type check". The standard check, the first "Done when" item, does not pass. **Fix:** declare it so TypeScript does not narrow it, for example `let onVisibilityChange = null as (() => void) | null;`. Another way is to keep the callback in an object property (`const vis: { cb: (() => void) | null } = { cb: null }`). I tried the first form in a scratch copy: `tsc --noEmit` and `npm run build` then both pass. After the fix, run `npm ci --ignore-scripts && npm run check && npm run build`, or ask for it to be run, since this round ran no commands.

## Suggestions
- **Deduplication is not tied to a user** (`src/server/jobs.ts` lines 137-151 and 192-207). If two users ever send the same `dedupeKey`, the second user gets the first user's job id, and `readJob` then answers 404 for them. The global unique index comes from task 02, so it is not your bug. Still, consider adding `eq(jobs.userId, userId)` to both lookups, or a comment in `enqueueJob` saying keys must include the user or project id.
- **`aiStatus()` uses an in-memory spend total** (`budget.ts`, `isCachedBudgetReached`). After a server restart it reports `available: true` until the first AI call refreshes the total, even when today's budget is already used up. Consider warming the cache once at startup, for example from `startJobsRunner` or `getAi()`.
- **`scripts/ai-check.ts` uses `maxOutputTokens: 64` with `thinking_level: 'low'`.** If thinking tokens count against that limit, the text call can come back empty and the check reports `ai_failed: empty_output` even with a working key. Raising it to about 512-1024 still costs well under one cent. It would also be worth recording the check's calls in `ai_calls` so they count toward the daily budget.
- **`speak()` ignores `locale`** (`gemini.ts` lines 867-879). That is fine if the TTS model detects the language. If Arabic speech sounds wrong at checkpoint A, pass a short language hint.
- The build now shows a Turbopack warning ("Dynamic filesystem access causes tracing of the whole project") for `src/db/migrate.ts:38`. It appears because `instrumentation.ts` now imports the DB client. It is only a warning and the code belongs to task 02, but a `/*turbopackIgnore: true*/` there would remove it.
- `withTimeout` applies to each attempt, so one call can take up to about 3 × 120 s plus waits. That is acceptable, but a total deadline would bound it.

VERDICT: CHANGES REQUIRED

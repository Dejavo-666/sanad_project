# Review: 06-ai-core, round 2

## Result in one sentence
The type error from round 1 is fixed. The three extra changes (deduplication limited to one user, loading today's spend into the budget cache when the runner starts, and a better `ai-check.ts`) are correct. The full standard check and the build now pass.

## Checks I ran
All commands ran in `.wt/sanad-06-ai-core/projects/sanad/product` with Node v24.24.0 first on PATH. Note: Node 24 is at `/tmp/node24/node-v24.24.0-linux-x64/bin`, not `/tmp/node24/bin`.

| Check | Command | Result |
|---|---|---|
| Round 1 required change: type error in `use-job.test.ts` | `git show 1ed093d`, then typecheck | Fixed. Line 29 is now `let onVisibilityChange = null as (() => void) \| null;`. There are no more TS2349 errors. |
| Install | `npm ci --ignore-scripts` | Pass, 0 vulnerabilities |
| Standard check | `npm run check` (typegen + `tsc --noEmit`, `eslint .`, `vitest run`) | Pass. Typecheck is clean, lint prints nothing, and the tests pass: 13 files, 58 tests. |
| Build | `npm run build` | Pass. The route table is printed and `.next/BUILD_ID` exists. No `.data` folder was created, so the build did not start the runner or open the database. The only output besides that is the known Turbopack warning for `src/db/migrate.ts:38` (task 02 code). |
| Fake-SDK tests: exact request objects for text, photo, PDF, search, image, speech and embeddings with `store: false`; repair once, then fail; worked-example costs; two calls against a nearly full budget; 429 retried and 401 not; search suggestions and citations read from `steps` | `npx vitest run tests/unit/ai tests/unit/jobs --reporter=verbose` | Pass. All 24 tests in these folders pass. Round 1 already checked what they cover, and this round did not touch those tests. |
| Job tests: no double run with two runners; abandoned job retried once; another user's job not found; deduplication | same | Pass. The deduplication test now also checks that a second user with the same active key gets a 409 `conflict` and not user A's job id. This check is meaningful: without the new `eq(jobs.userId, userId)` filter, the first lookup would return user A's id and the assertion would fail. |
| `@google/genai` imported only in `gemini.ts` | `grep -rn "@google/genai" src scripts tests` | Pass. The only import is `src/server/ai/gemini.ts:2`. The test file only mentions the name as text. |
| `ai-check.ts` still loads outside Next (new imports of `db/client` and `db/schema` under tsx) | `GEMINI_API_KEY= npx tsx scripts/ai-check.ts` | Loads without a `server-only` error, prints the "GEMINI_API_KEY is not set" message, and exits with code 1 as intended. It made no network call and created no database. |
| Optional live check | `npx tsx scripts/ai-check.ts` with a real key | Not run, because there is no `product/.env` and no key. PLAN.md skips this until checkpoint A, so it does not affect the verdict. |
| No API routes added | `git diff --name-only 7d1e319 1ed093d -- src/app/api` | None |
| Secrets | read the round diff | None |
| LOG BOOK vs changes | `git show --stat 1ed093d` against LOGBOOK.md | The worker's commit changes exactly 5 files: `ai-check.ts`, `jobs-runner.ts`, `jobs.ts`, `jobs.test.ts` and `use-job.test.ts`. All 5 are in the log book, and each one is described correctly. |
| Worktree left clean | `git status --short --ignored` | Only ignored build output (`.next`, `node_modules`, `next-env.d.ts`, `tsconfig.tsbuildinfo`) |

Notes on the code I read:
- `jobs.ts`: both active-key lookups (before the insert and after a conflict) are now limited to the calling user. A key used by another user now ends in `AppError('conflict', 409)` instead of returning a job id that `readJob` would then answer with 404. The comment tells callers to put the user or project id in the key.
- `jobs-runner.ts`: `warmAiBudgetCache()` runs `getSpentTodayMicros()` without waiting for it, so it never blocks or crashes startup. That call fills `cachedSpentMicros`/`cachedDayKey`, which is what `isCachedBudgetReached()` (used by `aiStatus`) reads. The runner still starts only from `instrumentation.ts` in the Node runtime, never during the build.
- `ai-check.ts`: it now records rows the same way `index.ts` does (thinking tokens added to `outputTokens`, null user and project). Writing to the database is best effort, and `closeDb()` always runs in `finally`.

## Required changes
None.

## Suggestions
- `scripts/ai-check.ts` records the calls only when both succeed. A text call that succeeds and is followed by a failed embedding call is billed but not recorded. The cost is under a cent, so this is minor. Recording each call right after it returns would close the gap.
- A note for the orchestrator, not the worker: the "Exact changes in this round" section of `round-2/CHANGES.md` is wrong for this round. It is the diff across the merge that brought task 03 (design shell) into this branch, and it is cut off after about 3,000 lines, before any of the worker's 5 files. Only the "Files changed by this task so far" summary is correct. I checked the round against `git show 1ed093d` instead. The workflow script should build the round diff from the worker's own commit (or from the merge commit to the work commit), not from the previous round's commit.
- The round 1 suggestions that were left open are still optional: a language hint in `speak()`, a total deadline across retries in `withTimeout`, and the Turbopack ignore comment in `src/db/migrate.ts` (task 02).

VERDICT: APPROVED

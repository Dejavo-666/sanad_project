# Task 06 Report — AI connection, spending limit and background jobs

## Summary
Implemented Sanad's unified AI layer (`src/server/ai/*`), structured JSON logger (`src/server/log.ts`), PostgreSQL/PGlite-backed background job queue and runner (`src/server/jobs.ts`, `src/server/jobs-runner.ts`, `src/instrumentation.ts`, plus all 13 module job stubs), client polling hook (`src/lib/use-job.ts`), CLI smoke-check script (`scripts/ai-check.ts`), and comprehensive unit tests (`tests/unit/ai/*`, `tests/unit/jobs/*`). No API routes were added, keeping route wiring clean for tasks 04 and 05.

## Steps carried out

1. **Structured logging (`src/server/log.ts`)**
   - Built a single-line JSON logger (`logEvent`, `formatLogLine`, `log.{info,warn,error}`) that recursively strips/redacts sensitive keys (`prompt`, `system`, `apiKey`, `secret`, `password`, `file`, `buffer`, `base64`, etc.), binary buffers, and Google API key strings (`AIza...`) so prompts, uploaded files, and keys are never logged.

2. **AI contracts, pricing, JSON Schema, prompts, and daily budget**
   - `src/server/ai/types.ts`: Defined the exact shared `Ai`, `AiPart`, `AiCtx`, `SearchAnswer`, `AiStatus`, and internal `AiProvider` interfaces plus embedding formatting (`task: search result | query: {text}` and `title: {title or none} | text: {text}`).
   - `src/server/ai/pricing.ts`: Implemented the pricing table in whole micro-dollars using integer hundredths arithmetic to prevent float drift: `gemini-4-hydrogen` ($1.50/$7.50 per 1M), `gemini-3.5-flash-lite` ($0.30/$2.50), `gemini-embedding-2` ($0.20/$0), `gemini-3.8-flash-lite-tts` ($1.00/$12.00), `gemini-3.1-flash-lite-image` ($0.034 each), and Google Search ($0.014 each). Thinking tokens are billed as output; unknown models use the highest rates in the table.
   - `src/server/ai/json-schema.ts`: Converted Zod schemas via `z.toJSONSchema(schema, { target: 'draft-2020-12' })`, stripped `$schema`/`$defs`/`definitions`, recursively inlined `$ref` pointers (including object and array pointer segments with cycle protection), and provided `parseJsonWithSchema` + `buildSchemaRepairPrompt`.
   - `src/server/ai/prompts.ts`: Added shared safety/grounding lines (untrusted content rule, admit uncertainty, no unverified specifications), English/Arabic language instructions (Arabic includes original technical terms in brackets on first use), and reader level instructions (`beginner`, `intermediate`, `advanced`).
   - `src/server/ai/budget.ts`: Sums `ai_calls.cost_micros` since local midnight, serializes check-and-reserve through an in-memory promise queue so two simultaneous calls cannot both slip past a nearly full `AI_DAILY_BUDGET_USD` limit, rejects with `AppError('budget_reached', 429)`, always releases reservations in `finally` (including after errors), and caches today's spend so synchronous `aiStatus()` reflects `budget_reached` without opening the DB during `next build`.

3. **Gemini provider (`src/server/ai/gemini.ts`) & scripted test provider (`src/server/ai/scripted.ts`)**
   - `src/server/ai/gemini.ts` is the sole file in the repository importing `@google/genai`. It implements the SDK 3.9.0 Interactions API (`store: false` on every interaction call, `thinking_level: 'medium'` for `main` and `'low'` for `lite`, `tools: [{ type: 'google_search' }]` parsing `google_search_call` queries, `google_search_result` `search_suggestions`, and `model_output` `url_citation` annotations from `steps`), image generation (`image/jpeg`, `1K`, aspect ratio), speech generation using a dedicated `httpOptions: { apiVersion: 'v1beta' }` client with voice `Kore`, and 768-dimension embeddings via `client.models.embedContent` validating exact vector length 768. Retries 429 and 5xx twice with exponential backoff + jitter while respecting `Retry-After` / `retryDelay`; never retries 401 (`ai_unavailable`); rejects empty/blocked output (`ai_failed`); enforces a 120 s default timeout race.
   - `src/server/ai/scripted.ts` resolves deterministic test answers from `registerScript(purpose, fn)` or `tests/fixtures/ai/<purpose>.json`, generates repeatable 768-dim word-hash embeddings where similar texts have high cosine similarity, generates a genuine PNG image reading `TEST` using Node's built-in `node:zlib` (no native binary required), supports failure injection via `setScriptFailure`, and records calls at zero cost.

4. **Shared AI wrapper (`src/server/ai/index.ts`) & live check script (`scripts/ai-check.ts`)**
   - `getAi()` selects the provider from `getEnv()` and wraps every call with budget reservation, cost calculation, `ai_calls` persistence (storing `outputTokens + thoughtTokens` in `output_tokens` and recording errors/timeouts), and structured logging. `generate<T>()` validates JSON + Zod (enforcing length limits), retries once with the list of validation issues on failure, and throws `ai_failed` on a second failure. `embed()` splits inputs into batches of 50. `transcribe()` delegates through `generate()` with `tier: 'lite'` and an audio part.
   - `scripts/ai-check.ts` loads `.env` via `process.loadEnvFile`, runs one small text JSON call (`AI_MODEL_LITE`) and one 768-dim query embedding (`AI_MODEL_EMBED`) via `createGeminiProvider`, and prints models, tokens, and cost (under $0.001).

5. **Background jobs, module stubs, instrumentation, and client hook**
   - `src/server/jobs.ts`: Implemented `registerJob`, `enqueueJob` (with payload validation, `dedupeKey` returning the existing active job even under concurrent inserts, and same-process wakeup), `readJob` (scoped to `userId` and throwing `AppError('not_found', 404)` for another user's job), `claimNextQueuedJob` using `UPDATE ... WHERE id = (SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING ...`, `reclaimStaleJobs` (5-minute timeout with 20 s heartbeats: requeues once when `attempts < 2`, then marks `failed` with `internal`), `createJobRunner` (concurrency 2, 1 s poll + immediate enqueue wakeup, `AppError` code stored / unknown error mapped to `internal`), and `runPendingJobsForTests()`.
   - `src/server/jobs-runner.ts` and 13 stub files (`src/modules/{expert,identification,documents,guides,visuals,assistant,records,farm,academy,regions,search,community,studio}/jobs.ts`, each `export {}`): Registers all module job files via fixed imports and manages a singleton runner.
   - `src/instrumentation.ts`: Starts the jobs runner only when `NEXT_RUNTIME === 'nodejs'` and skips `NEXT_PHASE === 'phase-production-build'` (so `next build` never opens the database) and Vitest runs.
   - `src/lib/use-job.ts`: Implemented `'use client'` `useJob(id)` hook and testable `createJobPoller`: polls every 1 s, switches to every 3 s after 20 s, pauses when `document.visibilityState === 'hidden'`, resumes on visibility, stops on `done`/`failed`, and returns `{ status, progress, stage, result, error }`.

6. **Unit tests (`tests/unit/ai/*`, `tests/unit/jobs/*`)**
   - `tests/unit/ai/gemini.test.ts`: Proves `@google/genai` is imported only in `gemini.ts`; verifies exact request shapes for text, photo, PDF, search (including `steps` queries/suggestions/citations), image, speech (`v1beta` client), and embeddings (batching of 50, formatting, 768-dim validation); verifies 429 + 503 retries with `Retry-After`, 401 non-retry (`ai_unavailable`), blocked output, and timeout recording.
   - `tests/unit/ai/pricing-budget.test.ts`: Proves exact micro-dollar calculations across all models, thinking tokens, and unknown models; proves local-midnight filtering, concurrent budget race rejection (`budget_reached`), reservation release on error, and `aiStatus()`.
   - `tests/unit/ai/ai-wrapper.test.ts`: Proves `$schema` removal and `$ref` inlining, 1x schema repair (including length limits) and `ai_failed` on second failure, scripted provider (`registerScript`, fixture JSON, word-hash embeddings, `TEST` PNG, failures, zero cost), shared prompts, and log redaction.
   - `tests/unit/jobs/jobs.test.ts` & `tests/unit/jobs/use-job.test.ts`: Proves two competing runners never run a job twice, stale jobs are retried once then failed, cross-user `readJob` throws `not_found`, concurrent deduplication works, `AppError` vs unknown error mapping works, and `useJob` polling switches 1 s -> 3 s after 20 s, pauses while hidden, and stops when finished.

## Checks

### Checks run
None — shell command execution was disallowed by the run limits (`# LIMITS FOR THIS RUN`). All files were manually audited for strict TypeScript, ESLint/React 19 hook rules, Drizzle/SQL column alignment, and Vitest compatibility.

### Checks not run (for supervisor to run in `projects/sanad/product`)
1. `npm ci --ignore-scripts`
2. `npm run check` (`npm run typecheck && npm run lint && npm run test`)
3. `npm run build`
4. Import check confirming `@google/genai` is imported only in `src/server/ai/gemini.ts` (also automated inside `tests/unit/ai/gemini.test.ts`)
5. Optional live check (only if `projects/sanad/product/.env` contains `GEMINI_API_KEY`): `npx tsx scripts/ai-check.ts`

## Notes, uncertainties, and deliberate choices
- **Omission of `import 'server-only'` in script-shared AI helpers**: Because `@google/genai` may only be imported in `src/server/ai/gemini.ts` and `npx tsx scripts/ai-check.ts` runs outside Next.js (where `server-only` throws), `src/server/ai/gemini.ts`, `types.ts`, `pricing.ts`, `json-schema.ts`, and `src/server/log.ts` intentionally omit `import 'server-only'` with an explanatory header comment matching `src/db/*.ts` and `src/lib/env.ts`. `src/server/ai/{index,budget,prompts,scripted}.ts` and `src/server/{jobs,jobs-runner}.ts` all retain `import 'server-only'`.
- **`@google/genai` 3.9.0 type adapter**: Because `node_modules` is not installed in this worktree, `src/server/ai/gemini.ts` wraps `GoogleGenAI` into a structural `GeminiSdkClient` interface using `unknown` function casts (no `any`, no `@ts-ignore`) matching the exact SDK 3.9.0 Interactions and `embedContent` shapes specified in the brief. Supervisor verification of `npm run typecheck` against installed `@google/genai@3.9.0` will confirm compatibility.
- **Synchronous `aiStatus()`**: Kept synchronous per the Shared Contracts signature (`aiStatus(): { available; reason?; testMode }`), reading `getEnv()` and `budget.ts`'s cached local-day spend + active reservations so callers can use it with or without `await` and `next build` never opens the database.

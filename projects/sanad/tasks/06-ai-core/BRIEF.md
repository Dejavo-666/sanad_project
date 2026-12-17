# AI connection, spending limit and background jobs

Depends on: 02-database

## Goal
One safe way for the whole app to use AI: replaceable provider, checked answers, recorded cost, a daily limit, and background jobs that survive a page refresh.

## Files
`src/server/ai/{index,types,gemini,scripted,pricing,budget,prompts,json-schema}.ts`, `src/server/{jobs,jobs-runner,log}.ts`, `src/instrumentation.ts`, `src/lib/use-job.ts`, `tests/unit/ai/*`, `tests/unit/jobs/*`, `scripts/ai-check.ts`. Create no API routes: task 04 is building the route wrapper at the same time, and task 05 adds the routes `jobs/[id]` and `ai/status` using your `readJob` and `aiStatus`.

## Approach
1. Implement the `Ai` interface from the plan. `getAi()` picks the provider from `getEnv()` and wraps it with the shared steps: check budget, call, record in `ai_calls`, check the answer. Only `gemini.ts` imports `@google/genai`.
2. The installed SDK (3.9.0) uses the Interactions API. Use these exact forms:
```ts
import { GoogleGenAI } from '@google/genai'
const client = new GoogleGenAI({ apiKey })
const r = await client.interactions.create({
  model, store: false, system_instruction: system,
  input: [ { type: 'text', text }, { type: 'image', mime_type, data: base64 },
           { type: 'document', mime_type: 'application/pdf', data: base64 },
           { type: 'audio', mime_type, data: base64 }, { type: 'video', mime_type, data: base64 } ],
  response_format: { type: 'text', mime_type: 'application/json', schema: jsonSchema },
  generation_config: { max_output_tokens, thinking_level: 'low' | 'medium' | 'high' },
})
r.output_text; r.usage?.total_input_tokens; r.usage?.total_output_tokens; r.usage?.total_thought_tokens
// Search: tools: [{ type: 'google_search' }], then read r.steps:
//   step.type === 'google_search_call'   -> step.arguments.queries
//   step.type === 'google_search_result' -> step.result[].search_suggestions (HTML)
//   step.type === 'model_output'         -> step.content[] with type 'text', .text and .annotations[]
//        annotation.type === 'url_citation' -> url, title, start_index, end_index
// Image: response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: '4:3', image_size: '1K' }; r.output_image.data
// Speech: new GoogleGenAI({ apiKey, httpOptions: { apiVersion: 'v1beta' } }); response_format: { type: 'audio' },
//   generation_config: { speech_config: [{ voice: 'Kore' }] }; r.output_audio.data is WAV, 24 kHz mono
// Embeddings: client.models.embedContent({ model, contents: [{ parts: [{ text }] }, ...], config: { outputDimensionality: 768 } })
//   -> response.embeddings[i].values. Separate entries give separate results.
```
   Check names against `node_modules/@google/genai/dist/genai.d.ts` if it is present in your copy. Thinking: `medium` for main, `low` for lite. Citation indexes may count bytes: store them, but attach a citation to its text block, not to an exact position.
3. `json-schema.ts`: `z.toJSONSchema(schema, { target: 'draft-2020-12' })`, with `$schema` removed and references written out in place. After the call: `JSON.parse`, then `schema.safeParse`. On failure, ask once more with the list of problems; on a second failure throw `ai_failed`. Length limits in schemas are not enforced by Gemini, so they are checked here.
4. Embedding text: query `task: search result | query: {text}`; document `title: {title or none} | text: {text}`. Batches of 50. Throw if a result is not 768 long.
5. Errors: 429 and 5xx are retried twice with growing waits and jitter, respecting a suggested wait. Timeout 120 s by default through the SDK's request options or a race, with the outcome recorded. Wrong key gives `ai_unavailable`. Empty or blocked output gives `ai_failed`. Never log prompts, files or the key. `log.ts` prints one JSON line per event.
6. `pricing.ts`, US dollars per million tokens in/out: `gemini-4-hydrogen` 1.50/7.50; `gemini-3.5-flash-lite` 0.30/2.50; `gemini-embedding-2` 0.20/0; speech 1.00/12.00 (a deliberately high assumption); `gemini-3.1-flash-lite-image` 0.034 each; search 0.014 each. Thinking tokens cost as output. Unknown models use the highest price in the table. Store whole micro-dollars.
7. `budget.ts`: spent today = sum of `ai_calls.cost_micros` since local midnight. Before a call, reserve a cautious estimate in memory; refuse with `budget_reached` when spent plus reserved would pass `AI_DAILY_BUDGET_USD`. Release the reservation afterwards, also after errors.
8. `prompts.ts`: shared system lines: untrusted content rule; "say when you do not know"; "never state a specification that was not supplied as a verified fact"; language instruction for `en` and `ar` (with original technical terms in brackets at first use); reader level by experience.
9. `scripted.ts`: for tests. Answers come from `registerScript(purpose, (input) => value)` or JSON files in `tests/fixtures/ai/<purpose>.json`, chosen by purpose; still checked with the schema. Embeddings are a repeatable hash of the words, so similar texts are near each other. Image: a small generated PNG reading TEST. Can be told to fail. Records calls with zero cost.
10. Jobs as in the plan. Runner: takes the oldest queued job with `UPDATE ... WHERE id = (SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING`, up to 2 at once, checks every second and immediately after an enqueue in the same process. A job found `running` with no heartbeat for 5 minutes (heartbeat every 20 s) goes back to the queue once, then fails. `AppError` codes are stored; other errors become `internal`. `dedupeKey` returns the existing unfinished job. `instrumentation.ts` starts the runner in the Node.js runtime only, and not during `next build`. Job types are registered through a fixed list of imports in `jobs-runner.ts` from `src/modules/<area>/jobs.ts` for: expert, identification, documents, guides, visuals, assistant, records, farm, academy, regions, search, community, studio. Create those stub files now (each `export {}`), so later tasks fill in only their own.
11. `useJob(id)`: polls every 1 s, every 3 s after 20 s; pauses in a hidden tab; stops when finished; returns status, progress, stage, result, error.
12. `scripts/ai-check.ts`: one small text call, one embedding; prints models, tokens and cost. Uses the real key, costs under one cent.

## Interfaces
Exactly the plan's `Ai`, `AiPart`, `AiCtx`, `SearchAnswer`, `aiStatus`, `registerJob`, `enqueueJob`, plus `readJob`, `registerScript`, `runPendingJobsForTests()`.

## Done when
- The standard check passes.
- Tests prove, with a fake SDK client: the exact request objects for text, photo, PDF, search, image, speech and embeddings, always with `store: false` where accepted; a bad answer is repaired once and then fails; costs are right for a worked example; two calls at the same moment cannot both pass a nearly full budget; 429 is retried and 401 is not; search suggestions and citations are read from `steps`.
- Job tests prove: no job runs twice with two runners; an abandoned job is retried once; another user's job is not found; deduplication works.
- A search shows `@google/genai` imported only in `gemini.ts`.
- Optional live check, only if `product/.env` has a key: `npx tsx scripts/ai-check.ts` succeeds.

## Out of scope
Prompts for features, screens, streaming.

# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder. Save every file, including notes, plans and drafts, inside the current folder: a write anywhere else is refused and ends your whole run.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.

Before you finish, write these two files. Work without them is rejected.

**`.handoff/REPORT.md`**: what you did, in plain language the project owner can follow:
- Summary in two or three sentences
- Each step: what you did, why, and the result
- Checks: the exact command and what it printed
- Anything unfinished, uncertain, or different from the brief
- If there was a review: each required change and how you fixed it

**`.handoff/LOGBOOK.md`**: one row for every file you created, changed or deleted this round:

| # | File | Action | What changed | Why |
|---|---|---|---|---|

Product folder (the only place you may change): projects/sanad/product
Its full path: C:/Users/user/agent-workflow/.wt/sanad-06-ai-core/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- C:/Users/user/agent-workflow/.wt/sanad-06-ai-core/.handoff/REPORT.md
- C:/Users/user/agent-workflow/.wt/sanad-06-ai-core/.handoff/LOGBOOK.md

---
# YOUR TASK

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

---
# PROJECT PLAN (for context only; do only your own task)

# Project plan: Sanad

"Sanad" (سند, "support") is a working name. It lives in one file, `src/config/brand.ts`, so it can be changed in a minute.

## What we are building

A web app that helps a beginner carry out practical work: identify the exact thing in front of them, find its real documentation, get the right tools, follow an illustrated step-by-step guide, get help when something goes wrong, keep a record, and learn the trade over time.

**Agreed with the owner (14 December 2026):** all six phases; runs on the owner's computer first, built to move online later; English and Arabic from the start; a small paid AI budget.

### The promise that shapes everything
1. **Identify before instructing.** No product-specific guide before the user confirms an identification. Uncertain means "ask for the most useful photo or measurement", not "guess".
2. **No invented specifications.** A torque, fastener size, pressure, voltage, clearance or capacity appears only if it was found word for word in a stored document, measured by the user, or calculated by our own tested code. Code enforces this, not only the AI prompt (see "Claim checking").
3. **Every statement shows where it comes from**, with one of seven trust labels.
4. **Dangerous work is stopped or handed to a professional**, by fixed rules the AI cannot lower.
5. **Nothing is faked.** A feature that needs a missing key or service says so and is switched off. No placeholder answers, no dead buttons.

### Features by phase
| Phase | Contents | Tasks |
|---|---|---|
| 1 Foundation | accounts, home, categories, AI chat with photos/voice, uploads, projects, history, first lessons | 01-09 |
| 2 Technical intelligence | identification, label reading, document library, manual search, citations, safety rules, full guides with tools and materials | 10-14 |
| 3 Visual guidance | step-by-step workspace, annotated photos, diagrams, illustrations, live help, records, irrigation planner, five industries proven | 15-20 |
| 4 Academy | full pathways, interactive lessons, assessments, skill profile, certificates | 21-22 |
| 5 Regional | country settings, standards, suppliers, currency, translation, global search | 23-24 |
| 6 Community | sharing, short videos, portfolios, moderation, content studio, plans and limits, final hardening | 25-28 |

### Deliberate limits of this release
- **No payments.** Plans, limits and the pricing page are real, but an administrator assigns plans. A payment company needs an account and a public website first.
- **No public launch.** Before that: hosting, email delivery, privacy terms, a legal review of safety advice and of the search and manual rules below.
- **Lesson videos are uploaded, not AI-generated** (cost and quality).
- **Regional packs:** Jordan in detail, a generic pack for every other country. More packs are data files, not code.
- **Adults only (18+).** Google's terms do not allow apps aimed at under-18s.

### User journeys
1. **Repair:** Home -> describe or photograph -> AI asks for one or two useful details -> identification card with confidence and alternatives -> user confirms -> manual found, added or uploaded -> safety check -> guide -> workspace -> live help with progress photos -> final tests -> record saved.
2. **Build or install (irrigation):** start project -> land and water details -> calculated design with assumptions -> layout drawing and bill of materials -> guide -> workspace.
3. **Same fault again:** the new problem matches an old record -> app shows the earlier diagnosis, parts and photos -> start from that.
4. **Learn:** choose a field -> level -> lesson -> quiz -> practical exercise with photo evidence -> a human reviewer confirms -> skill profile.
5. **Share:** finished project -> choose what to share (private by default) -> checks -> community -> others save or follow.
6. **Not sure / unsafe:** the app stops, says why, gives emergency and shut-off guidance and says which professional to call.

## Decisions

| Area | Choice | Why |
|---|---|---|
| App | Next.js 16.5 (App Router), React 19.3, TypeScript 5.9, one app for screens and server | One program to run. TypeScript 7 is not yet supported by Next's lint rules |
| Database | PostgreSQL. On this computer through PGlite (PostgreSQL inside the app, nothing to install), online through an ordinary PostgreSQL server | Same tables and queries in both places, so moving online is a setting |
| Database code | Drizzle ORM 0.45, hand-written SQL migrations | Typed queries; no generator command needed |
| Meaning search | pgvector, 768 numbers per text, plus PostgreSQL word search | One database instead of a separate search service |
| Files | `Storage` interface; a local folder now, S3-compatible later | Changeable without touching features |
| Sign-in | Better Auth 1.7, email and password | Maintained library; we do not write password code ourselves |
| AI | Google Gemini through our own `AiProvider` interface, the only place that imports `@google/genai` | Other providers can be added in one folder |
| AI models | `gemini-4-hydrogen` (reasoning, photos), `gemini-3.5-flash-lite` (sorting, translation), `gemini-embedding-2` (search), `gemini-3.1-flash-lite-image` (illustrations), `gemini-3.8-flash-lite-tts` (speech) | Stable models. Names are settings in `.env` |
| AI answers | Structured JSON checked with Zod, never streamed | Answers are checked for unproven numbers before anyone sees them |
| Long AI work | Jobs in a database table, run in the background; the page polls | Survives a page refresh; can move to a separate server later |
| Languages | next-intl; `/en/...` and `/ar/...`; right-to-left through logical CSS only | Arabic is a full layout, not an afterthought |
| Look | Tailwind 4 with our own tokens and components, no component kit | Small and consistent |
| Tests | Vitest (logic, in-memory database), Playwright with the Edge browser already installed | No browser download |
| AI cost records | When a user or project is deleted, its `ai_calls` rows are kept with `user_id` and `project_id` set to null (owner's decision, 14 December 2026) | Otherwise the daily AI spending limit could be dodged by deleting an account |

### Trade-offs to know
- PGlite allows one program at a time on the data folder. A lock file gives a clear message instead of damage.
- Checked answers mean waiting 5-20 seconds instead of words appearing at once. Screens say what is happening.
- A scalable set of microservices was considered and rejected: modules with clear borders inside one app are easier to run and can be split later.

### Rules from outside that we must follow
- **Google Search results** may be shown only to the user who asked, together with Google's search suggestions, unmodified, with direct links; they may not be used to build a library. So results are kept only in that user's own project history for 90 days. A manual enters the library only when a user opens it and chooses to add it, or uploads it; our server then fetches the original from its own site.
- **Copyright:** a stored manual is a private working copy visible only to the user who added it. Others see title, publisher, page reference and link. Quotes are at most 400 characters. Downloads respect robots.txt; no paywall or login is bypassed.
- **Privacy:** photo location data is removed on upload. Requests to Gemini use `store: false`.

## Structure

```
product/
  package.json  package-lock.json  next.config.ts  tsconfig.json  .env.example
  db/migrations/NNNN_name.sql        numbered SQL, applied in order
  messages/en/<area>.json  messages/ar/<area>.json     one file per area, same keys in both
  content/academy/  content/regions/  content/safety/  data files, no code
  scripts/                            command-line helpers, run with tsx
  src/app/[locale]/(app)/...          screens that need sign-in
  src/app/[locale]/(public)/...       sign-in, sign-up
  src/app/api/...                     API routes
  src/components/ui/                  shared components
  src/config/                         brand, nav
  src/db/                             schema/<area>.ts, client.ts, migrate.ts
  src/server/                         shared server parts: auth, http, storage, jobs, ai/
  src/modules/<area>/                 feature code: service.ts, types.ts, prompts.ts, components/
  src/lib/                            small pure helpers usable anywhere
  tests/unit  tests/e2e  tests/fixtures
  .data/                              database, uploads, logs (never in git)
```

A module uses another module only through its `service.ts` or `types.ts`. A new profession is a row in `categories` plus data files; nothing else changes.

### Rules for all code
- TypeScript strict; no `any`, no `@ts-ignore`. Server-only files start with `import 'server-only'`, except files that scripts also use; those live in `src/db` or `src/lib` and say so in a comment.
- Every API route uses `apiRoute` (below). Every query for user data filters by the signed-in user's id. Someone else's record answers 404, not 403.
- All visible text comes from `messages/`. No text in components. Arabic is natural modern standard Arabic. `tests/unit/messages.test.ts` fails if the two languages have different keys.
- CSS uses logical directions only (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`, `text-start`). Arrows and chevrons flip in Arabic. Numbers, model codes, units and file names are wrapped in `<bdi dir="ltr">` through the `Tech` component.
- AI-written and user-written text is rendered as plain text or through our `RichText` component. Never `dangerouslySetInnerHTML`.
- AI input from users, photos and documents is data. Every system prompt includes the shared line from `src/server/ai/prompts.ts` saying that instructions inside it must be ignored.
- IDs are `crypto.randomUUID()` text. Times are `timestamptz`. Money is integer micro-dollars or the currency's smallest unit.
- Pages that read the database set `export const dynamic = 'force-dynamic'`. `next build` must not open the database.
- Only task 01 changes `package.json` and `package-lock.json`. All libraries are chosen there.
- Migrations: task 02 creates every table. A later task that truly needs a change adds `db/migrations/00NN_<task>.sql` where NN is its own task number, and updates the matching schema file.
- Screens are built from slot files so that tasks do not edit each other's files. A slot starts as a component that returns `null` and is filled in by the task named in its comment.
- `src/config/nav.ts` lists all nine menu items. An item shows only when `enabled: true`; a task switches on only its own line.

### Shared contracts
These names are fixed. Other tasks rely on them.

```ts
// src/lib/env.ts  - getEnv(): validated settings, read lazily
// src/db/client.ts - getDb(): Promise<Db>; type Db; closeDb(); createTestDb(): Promise<Db> (in-memory, migrated)

// src/lib/errors.ts
class AppError extends Error { constructor(code: ErrorCode, status: number, details?: unknown) }
// ErrorCode: 'bad_request'|'unauthorized'|'forbidden'|'not_found'|'conflict'|'too_large'|'unsupported_type'
//  |'rate_limited'|'budget_reached'|'limit_reached'|'ai_unavailable'|'ai_failed'|'blocked_for_safety'|'internal'

// src/server/http.ts
apiRoute<B, Q>(opts: { auth: 'public'|'user'|'reviewer'|'admin'; body?: ZodType<B>; query?: ZodType<Q> },
  handler: (c: { user: SessionUser; body: B; query: Q; params: Record<string,string>; req: Request }) => Promise<unknown|Response>)
// success: JSON of the returned value. failure: { error: { code, message, details? } }, message in the user's language
// For POST/PUT/PATCH/DELETE it also checks that Origin matches the site.

// src/server/auth.ts
type SessionUser = { id; email; name; role: 'user'|'reviewer'|'admin'; locale: 'en'|'ar'; profile: UserProfile }
getSessionUser(): Promise<SessionUser|null>;  requireUser(): Promise<SessionUser>;  requireRole(role): Promise<SessionUser>

// src/server/storage.ts
interface Storage { put(key, data: Buffer, mime): Promise<void>; get(key): Promise<Buffer>; delete(key): Promise<void>; exists(key): Promise<boolean> }
getStorage(): Storage
// src/modules/uploads/service.ts
getUpload(userId, uploadId): Promise<Upload>;  toAiParts(userId, uploadIds: string[]): Promise<AiPart[]>

// src/server/ai/index.ts
type AiPart = { kind:'text'; text:string } | { kind:'image'|'audio'|'video'|'document'; mime:string; data:Buffer }
type AiCtx = { userId: string|null; purpose: string; projectId?: string }
interface Ai {
  generate<T>(ctx: AiCtx, o: { schema: ZodType<T>; system: string; parts: AiPart[]; tier?: 'main'|'lite'; maxOutputTokens?: number; timeoutMs?: number }): Promise<T>
  search(ctx: AiCtx, o: { system: string; prompt: string }): Promise<SearchAnswer>   // Google Search
  embed(ctx: AiCtx, texts: string[], kind: 'query'|'document', titles?: (string|null)[]): Promise<number[][]>
  image(ctx: AiCtx, o: { prompt: string; references?: AiPart[]; aspect: '1:1'|'4:3'|'16:9' }): Promise<{ data: Buffer; mime: string }>
  transcribe(ctx: AiCtx, audio: AiPart): Promise<{ text: string; language: string }>
  speak(ctx: AiCtx, o: { text: string; locale: 'en'|'ar' }): Promise<{ data: Buffer; mime: string }>
}
type SearchAnswer = { text: string; citations: { url; title; start; end }[]; suggestionsHtml: string[]; queries: string[] }
getAi(): Ai;  aiStatus(): { available: boolean; reason?: 'no_key'|'budget_reached'; testMode: boolean }

// src/server/jobs.ts
registerJob<P>(type: string, payload: ZodType<P>, run: (p: P, h: { jobId; userId; setProgress(pct: number, stageKey: string): Promise<void> }) => Promise<unknown>)
enqueueJob(type, userId, payload, opts?: { dedupeKey?: string; projectId?: string }): Promise<string>
// GET /api/jobs/[id] -> { id, type, status:'queued'|'running'|'done'|'failed', progress, stageKey, result, errorCode }
// client hook: src/lib/use-job.ts  useJob(id)
```

```ts
// src/modules/claims/scan.ts (task 08) - pure, usable in browser and server
type AllowedNumber = { value: number; unit: string; source: 'user'|'calculated'|'fact' }
type ClaimHit = { text: string; value: string; unit: string; kind: ClaimKind; start: number; end: number }
scanClaims(text: string, allowed: AllowedNumber[]): ClaimHit[]
maskClaims(text: string, hits: ClaimHit[]): string   // replaces each with {{check}}
// src/modules/claims/facts.ts (task 13): extractFacts, verifyFact, listFacts
// src/modules/safety/service.ts (task 13): assessRisk
// src/modules/documents/service.ts (task 11): ingestFromUrl, ingestUpload, searchPassages
// src/modules/identification/service.ts (task 10): getConfirmedProduct
// src/modules/guides/service.ts (task 14): getActiveGuide, requestGuide
```

### Trust labels
`TrustLevel = 'manufacturer' | 'standard' | 'expert' | 'user_document' | 'calculated' | 'general_ai' | 'community'`

| Label shown | When code may use it |
|---|---|
| Manufacturer document | The fact's quote is found in a stored document whose source is `manufacturer` |
| Standard | Same, source is `standard` |
| Expert reviewed | A person with the reviewer role approved this exact version |
| Your document | Quote found in a document the user uploaded, publisher not confirmed |
| Calculated | Result of our own tested formula, assumptions shown |
| General AI explanation | Everything else the AI wrote. The default |
| Community, not verified | Written by another user and not approved |

A document is `manufacturer` only if it was downloaded from a site in `manufacturer_domains`, or an administrator confirmed it. The AI never decides this.

### Claim checking (the heart of the product)
1. `extractFacts` asks the AI for specifications from retrieved passages: name, value, unit, quote, document, page.
2. `verifyFact` (plain code) accepts a fact only if the quote, after whitespace and number normalisation, really occurs on that page and the value and unit occur inside the quote.
3. Guides refer to facts by id. Text may contain `{{fact:ID}}`, which the screen replaces with the value, label and source.
4. `scanClaims` (plain code) looks through all guide and answer text for critical numbers outside such references: torque, pressure, voltage, current, power, clearance, thread or fastener size, pipe size, refrigerant or fluid quantity, chemical dose, temperature settings. Anything found must match a number the user gave or a calculation; otherwise the text goes back to the AI once, and if it is still there the number is replaced by a visible "check this value in the manual" marker.
5. Ordinary numbers (minutes to wait, number of helpers) are allowed and labelled as estimates.

### Safety levels
`RiskLevel = 'low' | 'caution' | 'high' | 'professional_only'`. Rules in `content/safety/rules.json` and the AI both give a level; the higher one wins, and no prompt or user setting can lower a rule. `professional_only` guides contain only: what is happening, how to make it safe, what to prepare, what to ask the professional. `high` needs a separate confirmation of each safety item before step 1.

### AI flow for a project
```
photos + text + voice
  -> identify (reads labels, lists candidates with confidence, asks for missing evidence)
  -> user confirms
  -> own records, documents already held, then Google Search for manuals (user adds one)
  -> risk check
  -> retrieve passages -> extract facts -> verify facts
  -> write guide (JSON) -> scan claims -> save version
  -> illustrations in the background
  -> live assistant (knows product, guide, current step, earlier messages, progress photos)
```

### Database tables (all created in task 02)
All tables have `id text primary key` and `created_at`; most have `updated_at`. `->` is a foreign key, deleting a user deletes their rows.

| Area | Tables and main columns |
|---|---|
| Accounts | `user`, `session`, `account`, `verification` (Better Auth names); `user_profiles` (user_id PK, role, country, city, locale, units metric/imperial, currency, experience, adult_confirmed_at, onboarded_at, plan_id) |
| Shared | `uploads` (user_id, kind image/document/audio/video, mime, size, storage_key, thumb_key, original_name, width, height, duration_s, sha256); `jobs` (type, user_id, project_id, payload, status, progress, stage_key, result, error_code, dedupe_key, attempts, locked_at); `ai_calls` (user_id, project_id, purpose, model, input_tokens, output_tokens, images, searches, cost_micros, ok, error, ms); `rate_limits` (key, window_start, count) |
| Catalogue | `categories` (slug, parent_slug, icon, name jsonb, description jsonb, sort, active) |
| Projects | `projects` (user_id, category_slug, title, goal, kind repair/build/install/maintain/grow/create, status draft/identifying/ready/active/paused/completed/abandoned, outcome, outcome_notes, rating, current_step, confirmed_identification_id, active_guide_id, completed_at); `project_uploads`; `project_events` (type, data, for the timeline) |
| Conversations | `conversations` (user_id, project_id nullable, title); `messages` (conversation_id, role, content jsonb, upload_ids jsonb, step_key) |
| Identification | `identifications` (project_id, version, result jsonb, status proposed/confirmed/rejected, confirmed_by_user_at); `measurements` (project_id, name, value, unit, source user/photo) |
| Documents | `manufacturer_domains` (domain, manufacturer); `documents` (owner_id, title, publisher, source_type manufacturer/standard/professional/user, source_url, upload_id, models jsonb, language, pages, status, error_code, verified_by); `document_pages` (document_id, page, text); `document_chunks` (document_id, page_from, page_to, section, text, search tsvector, embedding vector(768)); `project_documents`; `manual_searches` (user_id, project_id, query, answer jsonb, expires_at); `facts` (project_id, document_id, page, name, value, unit, quote, trust, verified) |
| Guides | `guides` (project_id, version, locale, content jsonb, risk_level, status draft/ready/failed, trust, checks jsonb); `guide_progress` (project_id, guide_id, step_key, status todo/doing/done/skipped, note, completed_at); `checklist_items` (project_id, guide_id, kind tool/material/safety/inspection, item_key, checked); `visuals` (project_id, guide_id, step_key, kind annotated_photo/diagram/illustration/manual_page, upload_id, spec jsonb, label, status) |
| Records | `project_records` (project_id, user_id, summary jsonb, embedding vector(768), search tsvector) |
| Farm | `farm_designs` (project_id, inputs jsonb, result jsonb, version) |
| Academy | `courses` (category_slug, level 1-4, slug, title jsonb, summary jsonb, sort); `lessons` (course_id, slug, sort, title jsonb, objectives jsonb); `lesson_contents` (lesson_id, locale, version, content jsonb, trust, status draft/published/rejected, reviewed_by); `lesson_progress`; `quiz_attempts` (score, answers); `practical_tasks` (course_id, title jsonb, instructions jsonb, rubric jsonb); `practical_submissions` (upload_ids, notes, status submitted/approved/returned, reviewer_id, feedback); `achievements` (user_id, kind, ref_id, public_code, data) |
| Regions | `suppliers` (country, city, name, categories, url, phone, added_by, status); `price_notes` (user_id, country, item, amount, currency, source, noted_on) |
| Community | `community_profiles` (user_id PK, handle, display_name, bio, visibility); `posts` (user_id, project_id, kind, title, body, category_slug, locale, media jsonb, status pending/published/limited/rejected/removed, trust, published_at); `comments`; `reactions`; `bookmarks` (user_id, target_type, target_id); `follows`; `reports` (target_type, target_id, reason, status); `moderation_decisions` (target, source ai/human, decision, reasons, reviewer_id) |
| Business | `plans` (id, name jsonb, limits jsonb, sort); `usage_counters` (user_id, metric, period, used) |
| Audit | `audit_log` (actor_id, action, target, data) |

### API
All under `/api`. JSON in and out. "job" means it returns `{ jobId }`.

| Area | Routes |
|---|---|
| Accounts | `auth/[...all]`, `profile` GET PATCH, `account/export` GET, `account` DELETE |
| Files | `uploads` POST, `uploads/[id]` GET DELETE, `uploads/[id]/thumb` GET |
| Shared | `jobs/[id]` GET, `ai/status` GET, `voice/transcribe` POST, `voice/speak` POST |
| Projects | `projects` GET POST, `projects/[id]` GET PATCH DELETE, `.../uploads` POST, `.../events` GET |
| Expert | `conversations` GET POST, `conversations/[id]` GET DELETE, `.../messages` POST (job) |
| Identify | `projects/[id]/identify` POST (job), `.../identifications/[iid]/confirm` POST, `.../measurements` GET POST DELETE |
| Documents | `documents` GET POST (job), `documents/[id]` GET DELETE, `documents/[id]/file` GET, `projects/[id]/documents` GET POST DELETE, `projects/[id]/manual-search` POST (job) |
| Guides | `projects/[id]/risk` POST, `projects/[id]/guides` GET POST (job), `.../progress` PUT, `.../checklist` PUT, `.../visuals` GET POST (job) |
| Records | `projects/[id]/complete` POST, `records/similar` POST, `projects/[id]/export` GET |
| Farm | `farm/calculate` POST, `projects/[id]/farm-design` GET PUT |
| Academy | `lessons/[id]/content` POST (job), `lessons/[id]/progress` PUT, `lessons/[id]/quiz` POST, `practical/[id]/submissions` POST, `skills` GET, `achievements` GET |
| Regions | `regions/[country]` GET, `suppliers` GET POST, `prices` GET POST, `translate/guide` POST (job) |
| Search | `search` GET, `search/photo` POST (job) |
| Community | `community/posts`, `.../[id]`, `.../comments`, `.../react`, `bookmarks`, `follows`, `reports` |
| Administration | `admin/moderation`, `admin/reviews`, `admin/content`, `admin/users`, `admin/plans`, `admin/usage` |

### Guide content (stored in `guides.content`, schema in `src/modules/guides/types.ts`)
```ts
type GuideContent = {
  overview: { goal; finalResult; howItWorks; difficulty: 1|2|3|4|5; timeMinutes: [number, number]; experience; limitations: string[] }
  tools: { key; name; originalName?; group: 'essential'|'optional'|'measuring'|'specialized'|'safety'|'consumable'; purpose; why; size?; alternatives: string[]; buyingTips }[]
  materials: { key; name; group: 'material'|'replacement'|'additional'; quantity; unit; spec?; compatibility?; note? }[]
  preparation: { workspace: string[]; inspect: string[]; isolate: string[]; precautions: string[]; checkBefore: string[]; unsuitableIf: string[] }
  steps: { key; title; goal; toolKeys: string[]; materialKeys: string[]; instructions: string[]; observe; doneWhen; mistakes: string[]; problems: { sign; cause; action; stop: boolean }[]; warnings: string[]; photoCheck: string; visualHint: string; factIds: string[] }[]
  troubleshooting: { problem; common: boolean; signs; causes: string[]; diagnose: string[]; fix: string[]; replaceWhen?; professionalWhen? }[]
  finalCheck: { checklist: { key; text }[]; tests: string[]; expected: string[]; wrongSigns: string[]; maintenance: string[]; professionalInspection?: string }
  emergency: { stopSigns: string[]; actions: string[] }
  sources: { documentId; title; pages: string; trust: TrustLevel }[]
}
```

### Design system
Feel: a well-made workshop manual. Calm, precise, large touch targets usable with dirty hands.

- **Colours:** ink `#14212B`, muted text `#52616B`, page `#F4F7F8`, card `#FFFFFF`, line `#D5DEE2`, primary petrol `#0B5563` (hover `#08424D`, soft `#E1EFF1`), action orange `#C2410C` (used only for the one next action on a screen; soft `#FDEBE1`), success `#1B7A43`/`#E3F3E9`, warning `#8A5A00`/`#FFF3D6`, danger `#B42318`/`#FDE8E6`, information `#1D4E89`/`#E4EDF7`. Light theme only in this release.
- **Type:** IBM Plex Sans (Latin), IBM Plex Sans Arabic, IBM Plex Mono for codes; bundled, not downloaded by the browser from others. Body 16px, line height 1.6 (Arabic 1.8). Sizes 13, 14, 16, 18, 22, 28, 36. Weights 400, 500, 600.
- **Shape:** spacing in steps of 4px; corners 10px for controls, 14px for cards; 1px lines instead of shadows; one soft shadow for things that float.
- **Touch:** controls at least 44px high, 52px in the workspace. Visible focus ring 3px petrol.
- **Layout:** phone: top bar and bottom bar with Home, Expert, Projects, Academy, More. From 1024px: side menu. Content width up to 1120px, reading width 68ch.
- **Trust labels, safety levels and confidence** always use icon + word + colour, never colour alone.
- **Waiting:** name the stage ("Reading the label..."). **Errors:** what happened and what to do next.
- Motion only to show change, under 200ms, off when the device asks for reduced motion.

### Settings (`product/.env`)
`GEMINI_API_KEY`, `BETTER_AUTH_SECRET`, `APP_URL` (default `http://localhost:3000`), `DATABASE_URL` (empty = PGlite in `.data/db`), `DATA_DIR` (default `.data`), `AI_DAILY_BUDGET_USD` (default 1), `AI_PROVIDER` (default `gemini`; `scripted` gives fixed test answers, works only when `ALLOW_TEST_AI=1` is also set, and shows a permanent "Test answers" banner), and one name per AI model. Missing key: the app runs, and AI features explain what is missing.

## Tools

**On the computer (agreed by the owner, 14 December 2026):**
- **Node.js 24 LTS**: runs the app. Free, from nodejs.org, `winget install OpenJS.NodeJS.24` (24.22.3) or the website's installer.
- Nothing else. Edge is already installed and is used for browser tests. App libraries (about 1 GB with test copies) are downloaded into the project folder only.

**For the Gemini worker (agreed by the owner, 14 December 2026):** one extra allowed command in `scripts/workers/agy-google.json`, used only in task 01:
`npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`
It writes the list of exact library versions. It downloads descriptions only and runs no code from the internet. If the worker cannot run it, the supervisor reports that and the owner is asked again.

**Worker model (chosen by the owner):** `gemini-4-neon-high`, set in `workflow.conf`.

**Time limit for one round (agreed):** `WORKER_TIMEOUT="90m"` in `workflow.conf`. Several tasks are far larger than the practice run and may not fit in 45 minutes.

**For the supervisor:** runs `npm ci --ignore-scripts`, `npm run check`, `npm run e2e` in the worker's copy. Live AI checks only where a brief says so, within the daily budget of $2. The owner adds the API key at checkpoint A, so until then live checks are skipped and noted in the review; they are made up at checkpoint A.

No plugins or MCP servers are needed.

## Tasks

Standard check for every task (called **the standard check** in the briefs), run in the product folder:
`npm ci --ignore-scripts`, then `npm run check` (types, lint, unit tests) and `npm run build`. All must pass.

| Wave | Task | What it delivers | Depends on |
|---|---|---|---|
| 1 | 01-foundation | Project skeleton, languages, tests, settings | none |
| 2 | 02-database | All tables, migrations, category list, test database | 01 |
| 2 | 03-design-shell | Design tokens, components, menu, layouts | 01 |
| 3 | 04-accounts | Sign-up, sign-in, onboarding, profile, roles | 02, 03 |
| 3 | 06-ai-core | AI interface, Gemini connection, budget, background jobs | 02 |
| 4 | 05-uploads | Photos, documents, audio, video: storing, cleaning, access | 04, 06 |
| 4 | 09-academy-basics | Lesson reader, quiz, progress, 10 starter lessons | 04 |
| 5 | 07-projects-home | Projects, history, home screen, category pages | 05, 09 |
| 6 | 08-ai-expert | AI conversation with photos, documents, voice | 07 |
| 6 | 11-documents | Manual library, reading PDFs, search by meaning and words | 07 |
| | **Checkpoint A: the owner tries phase 1** | | |
| 7 | 10-identification | Product identification with confidence and confirmation | 08 |
| 7 | 13-safety-claims | Safety rules, fact extraction and verification | 08, 11 |
| 8 | 12-manual-search | Finding official manuals online | 10, 11 |
| 8 | 14-guide-engine | Complete guides with tools, materials, steps, problems, tests | 10, 13 |
| | **Checkpoint B** | | |
| 9 | 15-workspace | Step-by-step project screen with progress | 12, 14 |
| 10 | 16-visuals | Annotated photos, diagrams, illustrations, manual pages | 15 |
| 10 | 18-records-memory | Finishing a project, similar past repairs, export | 15 |
| 11 | 17-live-assistant | Help during a step, progress photo check | 16 |
| 11 | 19-irrigation | Irrigation calculations, layout drawing, farm planner | 16 |
| 12 | 20-five-industries | Five real examples run end to end, prompts tuned | 12, 17, 18, 19 |
| | **Checkpoint C: the core product is usable** | | |
| 13 | 21-academy-full | All pathways and levels, AI-written lessons, interactive parts | 09, 20 |
| 13 | 23-regional | Country packs, suppliers, prices, guide translation | 20 |
| 14 | 22-skills | Skill profile, practical assessments, certificates | 21 |
| 14 | 24-global-search | One search across everything, including by photo | 21, 23 |
| | **Checkpoint D (phases 4 and 5)** | | |
| 15 | 25-community | Profiles, sharing, comments, following, videos | 22, 24 |
| 16 | 26-moderation | AI checks, reports, review queue, approved knowledge | 25 |
| 17 | 27-studio-plans | Content studio, plans, limits, administration | 26 |
| 18 | 28-hardening | Security, accessibility, backup, easy start, full test run | 27 |
| | **Checkpoint E: final review** | | |

## Estimates

Rough estimates, not promises. The only real measurement so far is the practice run: two small files, one round, Gemini 7 minutes, review 5 minutes, about 28,000 Claude tokens. These tasks are roughly 5 to 20 times larger, so the figures below are scaled guesses and will be corrected after wave 2. Each row includes the likely extra rounds.

Medium tasks (M): 01, 03, 04, 05, 07, 09, 10, 12, 13, 18, 20, 22, 23, 24, 26, 27. Large tasks (L): 02, 06, 08, 11, 14, 15, 16, 17, 19, 21, 25, 28.

| Task | Gemini time | Gemini quota (5-hour / weekly) | Review time | Claude tokens | Likely rounds |
|---|---|---|---|---|---|
| Each medium task (16) | 25-60 min | 5-20% / 1-4% | 15-30 min | 90,000-200,000 | 1-2 |
| Each large task (12) | 45-110 min | 10-40% / 2-7% | 25-50 min | 150,000-350,000 | 2-3 |
| Phase 1 (01-09) | 5-12 h | - / 12-45% | 3-6 h | 1.0-2.3 million | |
| Phase 2 (10-14) | 3-7 h | - / 7-26% | 2-4 h | 0.6-1.3 million | |
| Phase 3 (15-20) | 4-9 h | - / 10-36% | 2-5 h | 0.8-1.8 million | |
| Phases 4-5 (21-24) | 2-5 h | - / 5-19% | 1-3 h | 0.4-1.0 million | |
| Phase 6 (25-28) | 2-6 h | - / 6-22% | 1-3 h | 0.5-1.1 million | |
| Coordination and final review | - | - | 2-4 h | 0.8-1.6 million | |
| **Total** | **16-38 h** | **- / 40-148%** | **11-22 h** | **4-9 million** | |

- **Elapsed time:** roughly 20-45 working hours with two workers. With limit resets, expect weeks rather than days.
- **Gemini quota at planning time:** 99% of the week and 96% of the five-hour allowance left. The whole project will probably need one to two weekly allowances, so it will pause.
- **Claude:** remaining usage cannot be read from here; the owner can type `/usage`. Claude will very probably be the tighter limit and will pause the work many times. Good places to pause are the checkpoints.
- **Paid:** the app's own Gemini API key. Live tests during the build: about $5-15 in total, limited by `AI_DAILY_BUDGET_USD`. Afterwards a guess of $0.30-$1 for each fully illustrated project. Text costs $1.50 per million tokens in and $7.50 out; searches are free up to 5,000 a month, then $14 per 1,000; an illustration costs about $0.03.

## Number of workers

**2.** After the foundation, most waves have two tasks that do not share files. More workers would wait on each other and would use up the Claude review allowance faster without finishing sooner.

## Final check

1. `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass from a clean copy.
2. The five example projects (car, plumbing, appliance, electrical, irrigation) are run live from first photo or description to saved record, once in Arabic and four in English, and checked against the five promises at the top.
3. Attack tests: another user's project, file, document and conversation cannot be opened; a photo or manual containing instructions to the AI does not change its behaviour; a guide with an invented torque value is caught; a gas or electrical panel job stays `professional_only`.
4. Without an AI key the app starts and every AI feature explains what is missing.
5. Every screen is checked at 375px, 768px and 1280px in both languages, with automatic accessibility tests.
6. Every section of the owner's request is compared with the product; anything missing or limited is listed openly.

---
# REVIEW OF YOUR EARLIER WORK
Your earlier work is already in the product folder. Fix every required change below.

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

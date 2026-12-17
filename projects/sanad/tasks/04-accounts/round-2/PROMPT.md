# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder. Save every file, including notes, plans and drafts, inside the current folder: a write anywhere else is refused and ends your whole run.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.
8. You cannot delete files yourself. To delete or rename one, create the new file if there is one and list the old path in `.handoff/DELETE.txt`. The workflow removes it after your run. Record it in the log book as deleted.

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
Its full path: C:/Users/user/agent-workflow/.wt/sanad-04-accounts/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- C:/Users/user/agent-workflow/.wt/sanad-04-accounts/.handoff/REPORT.md
- C:/Users/user/agent-workflow/.wt/sanad-04-accounts/.handoff/LOGBOOK.md
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in C:/Users/user/agent-workflow/.wt/sanad-04-accounts/.handoff/DELETE.txt

---
# YOUR TASK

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
| Sign-in limits in browser tests | `RELAX_AUTH_LIMITS=1` raises the limits per address for sign-up and sign-in. The app refuses to start with it unless `ALLOW_TEST_AI=1` is also set, and only `playwright.config.ts` sets it. The limit per email never changes | All browser tests share one address, and 10 sign-ups an hour would block later tasks' tests |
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
`GEMINI_API_KEY`, `BETTER_AUTH_SECRET`, `APP_URL` (default `http://localhost:3000`), `DATABASE_URL` (empty = PGlite in `.data/db`), `DATA_DIR` (default `.data`), `AI_DAILY_BUDGET_USD` (default 1), `AI_PROVIDER` (default `gemini`; `scripted` gives fixed test answers, works only when `ALLOW_TEST_AI=1` is also set, and shows a permanent "Test answers" banner), `RELAX_AUTH_LIMITS` (browser tests only; works only when `ALLOW_TEST_AI=1` is also set), and one name per AI model. Missing key: the app runs, and AI features explain what is missing.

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

# Review: 04-accounts, round 1

## Result in one sentence
The accounts code is well built and the standard check passes, but `npm run e2e` fails because the main English test has a selector bug. Account deletion also leaves the user's email in `rate_limits` and their id in `audit_log`, the test that should prove "no rows in any table" only looks at 7 tables, and the new migration uses task 07's number.

## Checks I ran
All commands ran in `.wt/sanad-04-accounts/projects/sanad/product` with Node 24.24.0 on Linux. The worker ran no checks this round (REPORT.md says so). I ran all of them myself.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed |
| Standard check: types | `npm run typecheck` | Passed |
| Standard check: lint | `npm run lint` | Passed: 0 errors, 7 warnings (`window.location.assign` in the account components) |
| Standard check: unit tests | `npm run test` | Passed: 12 files, 48 tests |
| Build (part of the e2e web server) | `npm run build` via Playwright `webServer` | Passed |
| E2E | `npx playwright test -c <temporary config>` | **Failed**: 46 passed, 2 skipped, **3 failed**. The failing test is "English sign-up, onboarding, language preference memory, export, and deletion", on phone, tablet and desktop. |
| E2E probe (temporary, deleted afterwards) | The same English test, with only the alert selector narrowed to leave out Next's route announcer, desktop | Passed. So the selector is the only thing breaking this test; language memory, export and deletion work. |
| Direct library sign-up without age confirmation (temporary unit probe, deleted afterwards) | `auth.api.signUpEmail` without `adultConfirmed` on `createAuthInstance(testDb)` | Rejected, as required. With `adultConfirmed: true` it succeeds. |

About the e2e run: `playwright.config.ts` asks for Edge, which this Linux machine does not have. I ran it with a temporary config that changed only the browser, to the local Chromium 1243 headless shell (`/opt/pw-browsers`), and deleted it afterwards. Nothing is left in the worktree (`git status` is clean). The 3 failures do not come from Linux or Chromium. Next.js always renders `<div role="alert" id="__next-route-announcer__">`, so Edge would fail the same way.

LOGBOOK.md against the commit: the commit (`git show HEAD`) changes 53 files and the log book has 53 matching rows. Nothing is missing.

Migration `0007_accounts.sql`: the new `interests` column is **justified**. The brief requires optional interests in onboarding and in the profile ("edit everything above"), `user_profiles` has no column for them, and the plan allows a migration when a task truly needs one. The **name is not justified** (see required change 3).

## Required changes

1. **`tests/e2e/accounts.spec.ts` lines 40 and 155: the English e2e test fails on every viewport, so `npm run e2e` fails.**
   `page.getByRole('alert')` matches two elements: the form's error `<p role="alert">` and Next.js's always-present `<div role="alert" id="__next-route-announcer__">`. Playwright's strict mode then throws "resolved to 2 elements". Because of this, the English journey never runs: sign-up gate, onboarding, changing the language, language remembered at sign-in, export without the password hash, and deletion with the right password. Several Done-when items depend on it.
   Fix: limit the locator to the form's own alert, for example `page.locator('form').getByRole('alert')` or `page.getByRole('main').getByRole('alert')`, the same way line 144 already uses `dialog.getByRole('alert')`. Then run `npm run e2e` and record the result in REPORT.md.

2. **Account deletion leaves personal data behind, and the test claiming "no user rows in any table" only checks 7 tables.**
   - `src/app/api/auth/[...all]/route.ts` line 213 stores the user's email in plain text as a `rate_limits` key (`auth:signin:email:<email>`). `deleteAccount` (`src/modules/accounts/service.ts` lines 279-315) never removes these rows, and nothing else cleans `rate_limits`. So the deleted user's email stays in the database.
   - `scripts/reset-password.ts` line 114 writes `audit_log.target = <userId>`. `deleteAccount` does not touch `audit_log`, so after deletion these rows still name the deleted user's id. The brief says deletion records only a random id in the audit log.
   - `tests/unit/accounts/account-lifecycle.test.ts` lines 176-312 checks only `user`, `session`, `account`, `user_profiles`, `projects`, `uploads` and `usage_counters`. The Done-when asks to prove "leaves no rows for that user in any table", so the test does not prove that, and it misses the two leaks above.
   - Fix:
     - Do not store the raw email in the rate-limit key. Use a hash, for example SHA-256 of the lower-cased email with the auth secret.
     - In `deleteAccount`, anonymise or delete `audit_log` rows whose `target` (or `actor_id`) is the user, and delete that user's rate-limit rows.
     - Make the unit test cover every table: seed a sign-in rate-limit row and a reset-password audit row, then after deletion loop over all tables and columns from `information_schema.columns` and assert that no value contains the user id or the email. Keep the documented `ai_calls.user_id → NULL` behaviour.

3. **`db/migrations/0007_accounts.sql`: wrong migration number.**
   PLAN.md, "Rules for all code", says a later task adds `db/migrations/00NN_<task>.sql` "where NN is its own task number". For task 04 that is `0004_accounts.sql`. The worker's reason, that `0004_documents.sql` already exists, does not apply: the rule is number plus task name, the two files do not clash, and the runner (`src/db/migrate.ts`) records migrations by full file name. `0004_accounts.sql` would sort before `0004_documents.sql`, which is harmless because it only alters `user_profiles` from `0002_core.sql`. The current name uses task 07's number and breaks the rule other tasks rely on to tell which task changed the schema. It has to be fixed before this is merged and applied anywhere: once a database has recorded `0007_accounts.sql`, renaming the file makes the runner try the `ALTER TABLE ... ADD COLUMN` again, which fails because the column exists.
   Fix: rename the file to `0004_accounts.sql`, update the expected list in `tests/unit/db/migrations.test.ts`, and correct the note in REPORT.md.

4. **`tests/e2e/accounts.spec.ts`: sign-out in English is never tested.**
   The Done-when says "sign-out and sign-in in both languages". The English test switches to Arabic and then signs out with the Arabic button (line 105). The Arabic test uses "sign out everywhere" in Arabic. No test signs out from the English interface.
   Fix: add an English sign-out, for example in the English test before switching the language: sign out with the English "Sign out" button, check you land on `/en/sign-in`, sign in again, and land on `/en/home`. The sign-in rate-limit budget leaves plenty of room for this.

## Suggestions
- **For the orchestrator: the e2e sign-up budget will break later tasks.** With the brief's single shared address key and "10 sign-ups per hour per address", the whole e2e run can create only 10 accounts. This task's suite already uses 8: 2 UI journeys on 3 viewports, plus 2 direct API calls. The next task that calls `signUp()` in one test on all 3 viewports will get 429 errors. This needs a plan decision, for example an e2e-only setting that raises the auth limits, set in `playwright.config.ts` `webServer.env` and read through `src/lib/env.ts`. Those files belong to task 01, so I did not count this against this worker.
- `src/app/api/auth/[...all]/route.ts` `checkForeignOrigin`: a POST with no `Origin` header is let through, unlike `apiRoute`, which then requires `Sec-Fetch-Site: same-origin`. Using the same rule on the auth route would also block login CSRF from old clients.
- `DELETE /api/account` checks the password with no rate limit. Someone holding a stolen session could guess passwords there without limit. Consider `enforceRateLimit` per user, for example 10 per 10 minutes.
- `rate_limits` rows are never cleaned up. A small delete of windows older than a day, for example done now and then inside `rateLimit`, would keep the table small.
- The 7 lint warnings come from `window.location.assign` used for internal navigation. A full reload is deliberate here (to switch locale and cookies), so a short `eslint-disable-next-line` comment with the reason would make this clear.
- `ProfileView` shows Better Auth's own `result.error.message` for unknown password-change errors. That text is English only, so Arabic users would see English. Map the codes you know to message keys.
- Add a unit test that calls `auth.api.signUpEmail` directly without `adultConfirmed`. My probe shows the `before` hook works, but nothing in the suite would notice if it were removed.

VERDICT: CHANGES REQUIRED

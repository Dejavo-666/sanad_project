# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: FAILED (exit code 2). End of its output:

````

> sanad@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
src/modules/projects/service.ts(33,8): error TS2724: '"./types"' has no exported member named 'ProjectStatus'. Did you mean 'PROJECT_STATUSES'?
````

- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
     ✓ rejects an invalid body and an unknown field 5832ms
     ✓ answers user B with 404 for reading, changing and deleting user A's project 6748ms
     ✓ lets user A rename, refuses a forbidden status change, and then deletes 5240ms
     ✓ lists only the signed-in user's projects and finds Arabic search text with different diacritics 5649ms
     ✓ refuses attaching someone else's upload and serves events only to the owner 6157ms
     × suggests a field through the scripted AI fixture 13811ms
 ✓ tests/unit/ai/pricing-budget.test.ts (5 tests) 19893ms
   ✓ daily AI budget (3)
     ✓ sums only calls since local midnight and ignores yesterday 8278ms
     ✓ prevents two simultaneous calls from both passing a nearly full budget and releases reservations after errors 5607ms
     ✓ reports aiStatus accurately for no_key, available, budget_reached, and testMode 5990ms
stdout | tests/unit/jobs/jobs.test.ts > background jobs > returns not_found when reading another user job
{"ts":"2026-12-14T22:53:15.163Z","level":"info","event":"job.enqueued","jobId":"d559223a-5def-4da7-a300-6d2453a51d46","type":"demo.private","hasDedupeKey":false}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T22:53:22.335Z","level":"info","event":"job.enqueued","jobId":"69d06752-94df-456b-a362-e8c330dbb0bb","type":"demo.dedupe","hasDedupeKey":true}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T22:53:22.353Z","level":"info","event":"job.done","jobId":"69d06752-94df-456b-a362-e8c330dbb0bb","type":"demo.dedupe","attempts":1,"ms":3}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T22:53:22.359Z","level":"info","event":"job.enqueued","jobId":"30275dca-577d-4e8a-a0f3-0f33b0d9ed50","type":"demo.dedupe","hasDedupeKey":true}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:53:28.228Z","level":"info","event":"job.enqueued","jobId":"13d13a8b-8c9d-45cd-a3f0-e5be033b181f","type":"demo.app_error","hasDedupeKey":false}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:53:28.232Z","level":"info","event":"job.enqueued","jobId":"8043ddf5-e0e2-4f0d-93a3-52262b0ad745","type":"demo.crash","hasDedupeKey":false}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:53:28.242Z","level":"error","event":"job.failed","jobId":"13d13a8b-8c9d-45cd-a3f0-e5be033b181f","type":"demo.app_error","attempts":1,"errorCode":"budget_reached","ms":1}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:53:28.254Z","level":"error","event":"job.failed","jobId":"8043ddf5-e0e2-4f0d-93a3-52262b0ad745","type":"demo.crash","attempts":1,"errorCode":"internal","ms":9}

 ✓ tests/unit/jobs/jobs.test.ts (5 tests) 32936ms
   ✓ background jobs (5)
     ✓ never runs the same job twice when two runners compete 8199ms
     ✓ retries an abandoned running job once and marks it failed on a second abandonment 5783ms
     ✓ returns not_found when reading another user job 5848ms
     ✓ deduplicates active jobs by dedupeKey and allows re-enqueuing after completion 7191ms
     ✓ stores AppError codes on failure and maps unknown errors to internal 5905ms
 ✓ tests/unit/db/schema.test.ts (3 tests) 19912ms
   ✓ database schema integrity and foreign keys (3)
     ✓ matches every Drizzle table and column (including nullability) against information_schema 8209ms
     ✓ cascades user deletion to projects, documents, and guides while setting nullable references to null 5532ms
     ✓ sets user roles via make-admin helper, creates missing profiles, logs audit events, and handles unknown emails 6168ms
 ✓ tests/unit/env.test.ts (9 tests) 79ms
 ❯ tests/unit/projects/service.test.ts (13 tests | 1 failed) 80535ms
   ❯ projects service (13)
     ✓ creates a project, derives the title from the description and logs a created event 8390ms
     ✓ uses the given title when provided 6444ms
     ✓ rejects unknown, inactive-unknown and subcategory fields 6630ms
     ✓ gives user B a 404 for reading, changing and deleting user A's project 5740ms
     ✓ refuses status changes outside the fixed transition table and allows the ones inside it 5715ms
     × logs an updated event when details change and nothing when nothing changes 4888ms
     ✓ finds Arabic text with different diacritics and Latin text ignoring case 6022ms
     ✓ pages without repeating or skipping, newest change first 6857ms
     ✓ filters by status and category 5328ms
     ✓ attaches own uploads, refuses another user's upload, and protects attached uploads from deletion 5884ms
     ✓ deletes a project with its events and upload links 7432ms
     ✓ listEvents refuses another user and logEvent stores custom events 5053ms
     ✓ rejects a bad cursor 6142ms
 ✓ tests/unit/db/categories.test.ts (2 tests) 8847ms
   ✓ categories and manufacturer domain seed data (2)
     ✓ loads all categories and manufacturer domains into a seeded test database 8787ms
 ✓ tests/unit/jobs/use-job.test.ts (3 tests) 118ms
 ✓ tests/unit/db/search.test.ts (3 tests) 14695ms
   ✓ Arabic search normalisation, full-text search, and pgvector nearest-neighbour (3)
     ✓ finds diacritized Arabic text when searching without diacritics 8484ms
     ✓ returns the closest row in a 768-dimension pgvector cosine nearest-neighbour query 6198ms
 ✓ tests/unit/richtext.test.ts (8 tests) 58ms
 ✓ tests/unit/accounts/rate-limit.test.ts (6 tests) 38748ms
   ✓ rateLimit (6)
     ✓ allows up to the limit and blocks the 11th attempt within the same window 8022ms
     ✓ resets in the next time window and isolates distinct keys 4963ms
     ✓ prunes expired rate-limit windows older than the cutoff 6240ms
     ✓ hashes email addresses for sign-in rate-limit keys and never stores raw emails 6497ms
     ✓ applies normal auth limits (10 sign-ups/addr, 50 sign-ins/addr, 10/email) when RELAX_AUTH_LIMITS is off 6619ms
     ✓ raises per-address limits to 1000 when RELAX_AUTH_LIMITS=1 while keeping the 10-per-email limit unchanged 6399ms
 ✓ tests/unit/uploads/sniff.test.ts (3 tests) 50ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 82ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 132ms
 ✓ tests/unit/db/lock.test.ts (2 tests) 7077ms
   ✓ PGlite lockfile and client lifecycle (2)
     ✓ opens PGlite in a DATA_DIR containing spaces and retries cleanly after a failed open 7052ms
 ✓ tests/unit/db/migrations.test.ts (3 tests) 16065ms
   ✓ database migrations and seeding (3)
     ✓ applies migrations once and skips all of them on a second run 6969ms
     ✓ refuses to continue when an already-applied migration file is modified 4809ms
     ✓ seeds plans, categories, and manufacturer domains idempotently 4281ms
 ✓ tests/unit/projects/suggest.test.ts (6 tests) 33869ms
   ✓ suggestProjectCategory (6)
     ✓ accepts a suggestion for a field from the list 7564ms
     ✓ discards a suggestion whose field is outside the list 6855ms
     ✓ discards a suggestion pointing at a subcategory instead of a top-level field 5863ms
     ✓ falls back to the description when the suggested title is empty 6388ms
     ✓ reports unavailability, budget limits and AI failures instead of throwing 4272ms
     ✓ passes the description and any photos to the lite model with the project.classify purpose 2914ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/projects/routes.test.ts > projects API routes > suggests a field through the scripted AI fixture
AssertionError: expected 500 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 500

 ❯ tests/unit/projects/routes.test.ts:347:29
    345|       }),
    346|     );
    347|     expect(response.status).toBe(200);
       |                             ^
    348|     const body = (await response.json()) as {
    349|       suggestion: { categorySlug: string; title: string } | null;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/projects/service.test.ts > projects service > logs an updated event when details change and nothing when nothing changes
AssertionError: expected [ { …(4) }, { …(4) } ] to have a length of 1 but got 2

- Expected
+ Received

- 1
+ 2

 ❯ tests/unit/projects/service.test.ts:203:64
    201|     await updateProject(userA, detail.id, { title: 'New title' }, { db…
    202|     events = await listEvents(userA, detail.id, { db });
    203|     expect(events.filter((event) => event.type === 'updated')).toHaveL…
       |                                                                ^
    204|   });
    205|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed | 24 passed (26)
      Tests  2 failed | 138 passed (140)
   Start at  22:51:30
   Duration  154.52s (tests 92%, import 7%, transform 1%)


::error file=projects/sanad/product/tests/unit/projects/routes.test.ts,title=tests/unit/projects/routes.test.ts > projects API routes > suggests a field through the scripted AI fixture,line=347,column=29::AssertionError: expected 500 to be 200 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 200%0A+ 500%0A%0A ❯ tests/unit/projects/routes.test.ts:347:29%0A%0A

::error file=projects/sanad/product/tests/unit/projects/service.test.ts,title=tests/unit/projects/service.test.ts > projects service > logs an updated event when details change and nothing when nothing changes,line=203,column=64::AssertionError: expected [ { …(4) }, { …(4) } ] to have a length of 1 but got 2%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 2%0A%0A ❯ tests/unit/projects/service.test.ts:203:64%0A%0A
````

- `npm run build`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 59ms
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 12.5s
  Running TypeScript ...
src/modules/projects/service.ts(33,8): error TS2724: '"./types"' has no exported member named 'ProjectStatus'. Did you mean 'PROJECT_STATUSES'?
Failed to type check.

Turbopack build encountered 2 warnings:
./src/db/migrate.ts:38:19
Warning: Dynamic filesystem access causes tracing of the whole project
  36 |
  37 | export function resolveProductPath(...segments: string[]): string {
> 38 |   const fromCwd = path.join(process.cwd(), ...segments);
     |                   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  39 |   if (fs.existsSync(fromCwd)) {
  40 |     return fromCwd;
  41 |   }

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.join(/*turbopackIgnore: true*/ ...), or
- remove them.

Import traces:
  #1 [App Route]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #2 [App Route]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #3 [Server Component]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/server/auth.ts
    ./src/app/[locale]/(public)/sign-up/page.tsx

  #4 [Instrumentation]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/server/jobs.ts
    ./src/server/jobs-runner.ts
    ./src/instrumentation.ts


./src/server/ai/scripted.ts:107:15
Warning: Dynamic filesystem access causes tracing of the whole project
  105 |     return { found: false };
  106 |   }
> 107 |   const dir = path.resolve(getFixturesDir());
      |               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  108 |   const filePath = path.resolve(dir, `${purpose}.json`);
  109 |   if (!filePath.startsWith(`${dir}${path.sep}`)) {
  110 |     return { found: false };

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.resolve(/*turbopackIgnore: true*/ ...), or
- remove them.

Import traces:
  #1 [Server Component]:
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/app/[locale]/(app)/projects/new/page.tsx

  #2 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #3 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/[id]/thumb/route.ts


````


RESULT: FAILED

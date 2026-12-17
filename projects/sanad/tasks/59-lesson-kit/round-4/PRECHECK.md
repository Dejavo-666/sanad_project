# Automatic checks, round 4

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
{"ts":"2026-12-14T23:39:58.642Z","level":"info","event":"upload.created","uploadId":"7489c218-8fd8-4a48-a1db-e90643f84028","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T23:39:58.731Z","level":"info","event":"upload.created","uploadId":"7658396d-f0a2-4bac-b35e-42f006b94c37","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T23:39:58.786Z","level":"info","event":"upload.created","uploadId":"43227f52-85af-473c-8583-9d13c367903e","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T23:39:58.861Z","level":"info","event":"upload.created","uploadId":"be5a17b7-6b86-47b0-9911-a12e178b016d","kind":"document","mime":"application/pdf","size":329,"hasThumb":false,"pages":1}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T23:39:58.904Z","level":"info","event":"upload.created","uploadId":"498150f7-817b-43a6-821e-4762b329b51d","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T23:39:58.938Z","level":"info","event":"upload.deleted","uploadId":"498150f7-817b-43a6-821e-4762b329b51d","kind":"image"}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T23:40:03.189Z","level":"info","event":"job.enqueued","jobId":"ac84e047-59d4-497f-ab16-4ceb59d261a7","type":"demo.slow","hasDedupeKey":false}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T23:40:03.197Z","level":"warn","event":"job.requeued_stale","jobId":"ac84e047-59d4-497f-ab16-4ceb59d261a7","type":"demo.slow"}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T23:40:03.212Z","level":"error","event":"job.failed_stale","jobId":"ac84e047-59d4-497f-ab16-4ceb59d261a7","type":"demo.slow"}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T23:40:03.219Z","level":"info","event":"job.enqueued","jobId":"e4825941-5204-402b-9101-b99b5acc04aa","type":"demo.slow","hasDedupeKey":false}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T23:40:03.225Z","level":"warn","event":"job.requeued_stale","jobId":"e4825941-5204-402b-9101-b99b5acc04aa","type":"demo.slow"}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T23:40:03.237Z","level":"info","event":"job.done","jobId":"e4825941-5204-402b-9101-b99b5acc04aa","type":"demo.slow","attempts":2,"ms":6}

stdout | tests/unit/uploads/service.test.ts > uploads service > supports extensible uploadAccessRules and helpers for byte ranges and content-disposition
{"ts":"2026-12-14T23:40:05.502Z","level":"info","event":"upload.created","uploadId":"f13b678c-0cd6-404b-bbac-95f398ecbc0a","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

 ✓ tests/unit/uploads/service.test.ts (8 tests) 66030ms
   ✓ uploads service (8)
     ✓ strips GPS EXIF metadata, applies EXIF rotation, and generates a 400px WebP thumbnail 10277ms
     ✓ keeps transparent PNG as PNG and converts opaque PNG to JPEG 7114ms
     ✓ refuses HTML disguised as photo.jpg, 21 MB images, enormous dimensions, and HEIC 8882ms
     ✓ validates PDFs with unpdf, records page count, and distinguishes password-protected vs broken PDFs 8578ms
     ✓ stores video unchanged with cleaned poster thumbnail and saves generated images 6952ms
     ✓ enforces toAiParts order, ownership, file count cap, and 80 MB total cap 8911ms
     ✓ returns 409 conflict when deleting an upload used by a project, message, guide, or document 8736ms
     ✓ supports extensible uploadAccessRules and helpers for byte ranges and content-disposition 6575ms
 ✓ tests/unit/ai/pricing-budget.test.ts (5 tests) 26224ms
   ✓ daily AI budget (3)
     ✓ sums only calls since local midnight and ignores yesterday 10490ms
     ✓ prevents two simultaneous calls from both passing a nearly full budget and releases reservations after errors 8465ms
     ✓ reports aiStatus accurately for no_key, available, budget_reached, and testMode 7262ms
 ✓ tests/unit/env.test.ts (9 tests) 108ms
stdout | tests/unit/jobs/jobs.test.ts > background jobs > returns not_found when reading another user job
{"ts":"2026-12-14T23:40:10.436Z","level":"info","event":"job.enqueued","jobId":"abc00ff8-cffa-4d2e-ab26-1bb99d8e39e2","type":"demo.private","hasDedupeKey":false}

 ✓ tests/unit/db/schema.test.ts (3 tests) 27018ms
   ✓ database schema integrity and foreign keys (3)
     ✓ matches every Drizzle table and column (including nullability) against information_schema 9836ms
     ✓ cascades user deletion to projects, documents, and guides while setting nullable references to null 7931ms
     ✓ sets user roles via make-admin helper, creates missing profiles, logs audit events, and handles unknown emails 9244ms
stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T23:40:20.203Z","level":"info","event":"job.enqueued","jobId":"bbc2a661-694f-468e-ad6d-8b5a5dfad016","type":"demo.dedupe","hasDedupeKey":true}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T23:40:20.227Z","level":"info","event":"job.done","jobId":"bbc2a661-694f-468e-ad6d-8b5a5dfad016","type":"demo.dedupe","attempts":1,"ms":3}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T23:40:20.232Z","level":"info","event":"job.enqueued","jobId":"4f52ba79-938f-4521-a1b3-80bfdac0aa95","type":"demo.dedupe","hasDedupeKey":true}

 ✓ tests/unit/db/categories.test.ts (2 tests) 11070ms
   ✓ categories and manufacturer domain seed data (2)
     ✓ loads all categories and manufacturer domains into a seeded test database 10999ms
 ✓ tests/unit/jobs/use-job.test.ts (3 tests) 142ms
stdout | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T23:40:27.922Z","level":"info","event":"job.enqueued","jobId":"6a7b8994-37a4-4676-821c-6f1ef6aef029","type":"demo.app_error","hasDedupeKey":false}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T23:40:27.930Z","level":"info","event":"job.enqueued","jobId":"63e484a0-c172-4c79-9ac5-d75d56f2c0d0","type":"demo.crash","hasDedupeKey":false}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T23:40:27.957Z","level":"error","event":"job.failed","jobId":"6a7b8994-37a4-4676-821c-6f1ef6aef029","type":"demo.app_error","attempts":1,"errorCode":"budget_reached","ms":12}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T23:40:27.980Z","level":"error","event":"job.failed","jobId":"63e484a0-c172-4c79-9ac5-d75d56f2c0d0","type":"demo.crash","attempts":1,"errorCode":"internal","ms":2}

 ✓ tests/unit/jobs/jobs.test.ts (5 tests) 45243ms
   ✓ background jobs (5)
     ✓ never runs the same job twice when two runners compete 11978ms
     ✓ retries an abandoned running job once and marks it failed on a second abandonment 8496ms
     ✓ returns not_found when reading another user job 7216ms
     ✓ deduplicates active jobs by dedupeKey and allows re-enqueuing after completion 9772ms
     ✓ stores AppError codes on failure and maps unknown errors to internal 7765ms
 ✓ tests/unit/richtext.test.ts (8 tests) 118ms
 ✓ tests/unit/db/search.test.ts (3 tests) 19261ms
   ✓ Arabic search normalisation, full-text search, and pgvector nearest-neighbour (3)
     ✓ finds diacritized Arabic text when searching without diacritics 10951ms
     ✓ returns the closest row in a 768-dimension pgvector cosine nearest-neighbour query 8301ms
 ✓ tests/unit/uploads/sniff.test.ts (3 tests) 67ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 69ms
 ✓ tests/unit/db/lock.test.ts (2 tests) 11375ms
   ✓ PGlite lockfile and client lifecycle (2)
     ✓ opens PGlite in a DATA_DIR containing spaces and retries cleanly after a failed open 11340ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 146ms
 ✓ tests/unit/db/migrations.test.ts (3 tests) 22329ms
   ✓ database migrations and seeding (3)
     ✓ applies migrations once and skips all of them on a second run 10000ms
     ✓ refuses to continue when an already-applied migration file is modified 7733ms
     ✓ seeds plans, categories, and manufacturer domains idempotently 4586ms
 ✓ tests/unit/accounts/rate-limit.test.ts (6 tests) 41070ms
   ✓ rateLimit (6)
     ✓ allows up to the limit and blocks the 11th attempt within the same window 10579ms
     ✓ resets in the next time window and isolates distinct keys 7670ms
     ✓ prunes expired rate-limit windows older than the cutoff 9462ms
     ✓ hashes email addresses for sign-in rate-limit keys and never stores raw emails 7826ms
     ✓ applies normal auth limits (10 sign-ups/addr, 50 sign-ins/addr, 10/email) when RELAX_AUTH_LIMITS is off 3641ms
     ✓ raises per-address limits to 1000 when RELAX_AUTH_LIMITS=1 while keeping the 10-per-email limit unchanged 1883ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "courses.json: Hands-on verb /"صِل/" is not allowed in level 3 title/objectives for dangerous field /"electrical/".",
+ ]

 ❯ tests/unit/academy/content.test.ts:65:76
     63|   it('checks every starter lesson and the starting outlines', () => {
     64|     const result = checkAcademyContent(path.join(process.cwd(), 'conte…
     65|     expect(result.issues.map((issue) => `${issue.file}: ${issue.reason…
       |                                                                            ^
     66|     expect(result.ok).toBe(true);
     67|     expect(result.notWrittenYet.count).toBeGreaterThan(0);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 23 passed (24)
      Tests  1 failed | 137 passed (138)
   Start at  23:38:17
   Duration  151.45s (tests 92%, import 8%, transform 1%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "courses.json: Hands-on verb /"صِل/" is not allowed in level 3 title/objectives for dangerous field /"electrical/".",%0A+ ]%0A%0A ❯ tests/unit/academy/content.test.ts:65:76%0A%0A
````

- `npm run build`: passed

RESULT: FAILED

# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: FAILED (exit code 2). End of its output:

````

> sanad@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
src/modules/academy/quiz.ts(94,3): error TS2322: Type '{ minutes: number; intro: string; blocks: Block[]; keyPoints: string[]; exercise: LessonExercise; quiz: QuizQuestionPublic[]; }' is not assignable to type 'LessonContentPublic'.
  Type '{ minutes: number; intro: string; blocks: Block[]; keyPoints: string[]; exercise: LessonExercise; quiz: QuizQuestionPublic[]; }' is missing the following properties from type 'Omit<LessonContent, "quiz">': recap, objectiveBlocks
````

- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
     ✓ sums only calls since local midnight and ignores yesterday 8020ms
     ✓ prevents two simultaneous calls from both passing a nearly full budget and releases reservations after errors 5677ms
     ✓ reports aiStatus accurately for no_key, available, budget_reached, and testMode 7916ms
stdout | tests/unit/jobs/jobs.test.ts > background jobs > never runs the same job twice when two runners compete
{"ts":"2026-12-14T22:39:58.786Z","level":"info","event":"job.done","jobId":"e4d398ec-20eb-4631-a7c4-3c71d1077781","type":"demo.work","attempts":1,"ms":68}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T22:40:04.228Z","level":"info","event":"job.enqueued","jobId":"c1039e62-25b7-4f2d-b0b1-72e633cbab69","type":"demo.slow","hasDedupeKey":false}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T22:40:04.237Z","level":"warn","event":"job.requeued_stale","jobId":"c1039e62-25b7-4f2d-b0b1-72e633cbab69","type":"demo.slow"}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T22:40:04.245Z","level":"error","event":"job.failed_stale","jobId":"c1039e62-25b7-4f2d-b0b1-72e633cbab69","type":"demo.slow"}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T22:40:04.249Z","level":"info","event":"job.enqueued","jobId":"424169fc-22bb-40ea-9cef-6474ee5eb9be","type":"demo.slow","hasDedupeKey":false}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T22:40:04.253Z","level":"warn","event":"job.requeued_stale","jobId":"424169fc-22bb-40ea-9cef-6474ee5eb9be","type":"demo.slow"}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > retries an abandoned running job once and marks it failed on a second abandonment
{"ts":"2026-12-14T22:40:04.257Z","level":"info","event":"job.done","jobId":"424169fc-22bb-40ea-9cef-6474ee5eb9be","type":"demo.slow","attempts":2,"ms":0}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T22:40:05.030Z","level":"info","event":"upload.created","uploadId":"571ba6f4-3487-4dfe-95a3-e134e8c89731","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T22:40:05.082Z","level":"info","event":"upload.created","uploadId":"c1f8eb24-3b03-4ba3-a822-ac97b9c794e6","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T22:40:05.127Z","level":"info","event":"upload.created","uploadId":"226c45ad-7cd0-41f5-b9c6-73a7e509e6e3","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T22:40:05.181Z","level":"info","event":"upload.created","uploadId":"df08e5c3-c856-4b1a-8724-b89fa5542c76","kind":"document","mime":"application/pdf","size":329,"hasThumb":false,"pages":1}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T22:40:05.237Z","level":"info","event":"upload.created","uploadId":"e336e65e-86ac-4797-a5b6-474cce9e06fd","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

stdout | tests/unit/uploads/service.test.ts > uploads service > returns 409 conflict when deleting an upload used by a project, message, guide, or document
{"ts":"2026-12-14T22:40:05.283Z","level":"info","event":"upload.deleted","uploadId":"e336e65e-86ac-4797-a5b6-474cce9e06fd","kind":"image"}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > returns not_found when reading another user job
{"ts":"2026-12-14T22:40:10.609Z","level":"info","event":"job.enqueued","jobId":"baf72e6a-c200-4618-8d7e-ad22bb28cfe3","type":"demo.private","hasDedupeKey":false}

stdout | tests/unit/uploads/service.test.ts > uploads service > supports extensible uploadAccessRules and helpers for byte ranges and content-disposition
{"ts":"2026-12-14T22:40:11.463Z","level":"info","event":"upload.created","uploadId":"50de190b-fdc9-4b1e-bbf9-7a93d872a37b","kind":"image","mime":"image/jpeg","size":340,"hasThumb":true,"pages":null}

 ✓ tests/unit/uploads/service.test.ts (8 tests) 52587ms
   ✓ uploads service (8)
     ✓ strips GPS EXIF metadata, applies EXIF rotation, and generates a 400px WebP thumbnail 8016ms
     ✓ keeps transparent PNG as PNG and converts opaque PNG to JPEG 5612ms
     ✓ refuses HTML disguised as photo.jpg, 21 MB images, enormous dimensions, and HEIC 6687ms
     ✓ validates PDFs with unpdf, records page count, and distinguishes password-protected vs broken PDFs 7034ms
     ✓ stores video unchanged with cleaned poster thumbnail and saves generated images 5695ms
     ✓ enforces toAiParts order, ownership, file count cap, and 80 MB total cap 6810ms
     ✓ returns 409 conflict when deleting an upload used by a project, message, guide, or document 6560ms
     ✓ supports extensible uploadAccessRules and helpers for byte ranges and content-disposition 6170ms
 ✓ tests/unit/db/schema.test.ts (3 tests) 21740ms
   ✓ database schema integrity and foreign keys (3)
     ✓ matches every Drizzle table and column (including nullability) against information_schema 9268ms
     ✓ cascades user deletion to projects, documents, and guides while setting nullable references to null 6206ms
     ✓ sets user roles via make-admin helper, creates missing profiles, logs audit events, and handles unknown emails 6259ms
 ✓ tests/unit/env.test.ts (9 tests) 50ms
stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T22:40:16.160Z","level":"info","event":"job.enqueued","jobId":"7e0efb34-3457-418d-9f7a-d4bdce4bc9f1","type":"demo.dedupe","hasDedupeKey":true}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T22:40:16.175Z","level":"info","event":"job.done","jobId":"7e0efb34-3457-418d-9f7a-d4bdce4bc9f1","type":"demo.dedupe","attempts":1,"ms":3}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > deduplicates active jobs by dedupeKey and allows re-enqueuing after completion
{"ts":"2026-12-14T22:40:16.180Z","level":"info","event":"job.enqueued","jobId":"3926035b-e157-4d80-bebb-7175bfa1f193","type":"demo.dedupe","hasDedupeKey":true}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:40:22.742Z","level":"info","event":"job.enqueued","jobId":"7bc9d157-9c2e-4a32-b233-cd528a9cd923","type":"demo.app_error","hasDedupeKey":false}

stdout | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:40:22.744Z","level":"info","event":"job.enqueued","jobId":"660add5d-bd59-4107-8c55-65ac5d8cbd85","type":"demo.crash","hasDedupeKey":false}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:40:22.755Z","level":"error","event":"job.failed","jobId":"7bc9d157-9c2e-4a32-b233-cd528a9cd923","type":"demo.app_error","attempts":1,"errorCode":"budget_reached","ms":3}

stderr | tests/unit/jobs/jobs.test.ts > background jobs > stores AppError codes on failure and maps unknown errors to internal
{"ts":"2026-12-14T22:40:22.759Z","level":"error","event":"job.failed","jobId":"660add5d-bd59-4107-8c55-65ac5d8cbd85","type":"demo.crash","attempts":1,"errorCode":"internal","ms":3}

 ✓ tests/unit/jobs/jobs.test.ts (5 tests) 32394ms
   ✓ background jobs (5)
     ✓ never runs the same job twice when two runners compete 8454ms
     ✓ retries an abandoned running job once and marks it failed on a second abandonment 5434ms
     ✓ returns not_found when reading another user job 6350ms
     ✓ deduplicates active jobs by dedupeKey and allows re-enqueuing after completion 5571ms
     ✓ stores AppError codes on failure and maps unknown errors to internal 6581ms
 ✓ tests/unit/db/categories.test.ts (2 tests) 8520ms
   ✓ categories and manufacturer domain seed data (2)
     ✓ loads all categories and manufacturer domains into a seeded test database 8461ms
 ✓ tests/unit/academy/kit.test.ts (7 tests) 22093ms
   ✓ syllabus-aware academy loader (3)
     ✓ loads syllabus lessons and keeps row counts and progress stable on a second load 8378ms
     ✓ stops with missing slugs when a syllabus drops a starter lesson 6033ms
     ✓ stops with the file name when a lesson is in another field folder 7588ms
 ✓ tests/unit/jobs/use-job.test.ts (3 tests) 133ms
 ✓ tests/unit/richtext.test.ts (8 tests) 73ms
 ✓ tests/unit/db/lock.test.ts (2 tests) 10233ms
   ✓ PGlite lockfile and client lifecycle (2)
     ✓ opens PGlite in a DATA_DIR containing spaces and retries cleanly after a failed open 10206ms
 ✓ tests/unit/uploads/sniff.test.ts (3 tests) 39ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 60ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 94ms
 ✓ tests/unit/db/search.test.ts (3 tests) 14551ms
   ✓ Arabic search normalisation, full-text search, and pgvector nearest-neighbour (3)
     ✓ finds diacritized Arabic text when searching without diacritics 9250ms
     ✓ returns the closest row in a 768-dimension pgvector cosine nearest-neighbour query 5295ms
 ✓ tests/unit/db/migrations.test.ts (3 tests) 16843ms
   ✓ database migrations and seeding (3)
     ✓ applies migrations once and skips all of them on a second run 8862ms
     ✓ refuses to continue when an already-applied migration file is modified 5017ms
     ✓ seeds plans, categories, and manufacturer domains idempotently 2958ms
 ✓ tests/unit/accounts/rate-limit.test.ts (6 tests) 30869ms
   ✓ rateLimit (6)
     ✓ allows up to the limit and blocks the 11th attempt within the same window 8742ms
     ✓ resets in the next time window and isolates distinct keys 6610ms
     ✓ prunes expired rate-limit windows older than the cutoff 7320ms
     ✓ hashes email addresses for sign-in rate-limit keys and never stores raw emails 4119ms
     ✓ applies normal auth limits (10 sign-ups/addr, 50 sign-ins/addr, 10/email) when RELAX_AUTH_LIMITS is off 2570ms
     ✓ raises per-address limits to 1000 when RELAX_AUTH_LIMITS=1 while keeping the 10-per-email limit unchanged 1502ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/academy/content.test.ts > academy content checks > catches dropped existing slug with a file and reason
Error: ENOENT: no such file or directory, copyfile 'projects/sanad/product/.data/academy-content-5pQZ95/courses.json' -> 'projects/sanad/product/.data/academy-content-5pQZ95/syllabus/plumbing.json'
 ❯ editCourses tests/unit/academy/content.test.ts:32:44
     30| function editCourses(dir: string, edit: (courses: CoursesFile) => void…
     31|   const file = path.join(dir, syllabus ? 'syllabus' : '', syllabus ? '…
     32|   if (syllabus && !fs.existsSync(file)) fs.copyFileSync(path.join(dir,…
       |                                            ^
     33|   const courses = readJson<CoursesFile>(file);
     34|   edit(courses);
 ❯ mutate tests/unit/academy/content.test.ts:84:24
 ❯ tests/unit/academy/content.test.ts:184:7

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 23 passed (24)
      Tests  1 failed | 130 passed (131)
   Start at  22:38:46
   Duration  118.02s (tests 92%, import 7%, transform 1%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > catches dropped existing slug with a file and reason,line=32,column=44::Error: ENOENT: no such file or directory, copyfile 'projects/sanad/product/.data/academy-content-5pQZ95/courses.json' -> 'projects/sanad/product/.data/academy-content-5pQZ95/syllabus/plumbing.json'%0A ❯ editCourses tests/unit/academy/content.test.ts:32:44%0A ❯ mutate tests/unit/academy/content.test.ts:84:24%0A ❯ tests/unit/academy/content.test.ts:184:7%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
````

- `npm run build`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 56ms
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 11.1s
  Running TypeScript ...
src/modules/academy/quiz.ts(94,3): error TS2322: Type '{ minutes: number; intro: string; blocks: Block[]; keyPoints: string[]; exercise: LessonExercise; quiz: QuizQuestionPublic[]; }' is not assignable to type 'LessonContentPublic'.
  Type '{ minutes: number; intro: string; blocks: Block[]; keyPoints: string[]; exercise: LessonExercise; quiz: QuizQuestionPublic[]; }' is missing the following properties from type 'Omit<LessonContent, "quiz">': recap, objectiveBlocks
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

  #2 [Server Component]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/server/auth.ts
    ./src/app/[locale]/(public)/sign-up/page.tsx

  #3 [App Route]:
    ./src/db/migrate.ts
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/[id]/thumb/route.ts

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
  #1 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/storage.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/route.ts

  #2 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/[id]/thumb/route.ts


````


RESULT: FAILED

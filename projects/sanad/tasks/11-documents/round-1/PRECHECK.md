# Automatic checks, round 1

Run by the workflow before the review. Passing here is not an approval.

- `npm run typecheck`: FAILED (exit code 2). End of its output:

````

> sanad@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
tests/unit/documents/extract-chunk.test.ts(74,9): error TS2353: Object literal may only specify known properties, and 'NODE_ENV' does not exist in type '{ APP_URL: string; DATA_DIR: string; AI_DAILY_BUDGET_USD: number; AI_PROVIDER: "scripted" | "gemini"; ALLOW_TEST_AI: boolean; RELAX_AUTH_LIMITS: boolean; AI_MODEL_MAIN: string; AI_MODEL_LITE: string; ... 5 more ...; DATABASE_URL?: string | undefined; }'.
tests/unit/documents/service-search.test.ts(94,7): error TS2353: Object literal may only specify known properties, and 'NODE_ENV' does not exist in type '{ APP_URL: string; DATA_DIR: string; AI_DAILY_BUDGET_USD: number; AI_PROVIDER: "scripted" | "gemini"; ALLOW_TEST_AI: boolean; RELAX_AUTH_LIMITS: boolean; AI_MODEL_MAIN: string; AI_MODEL_LITE: string; ... 5 more ...; DATABASE_URL?: string | undefined; }'.
````

- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 test
> vitest run --testTimeout=60000 --hookTimeout=60000 --maxWorkers=4


 RUN  v5.1.2 projects/sanad/product

stdout | tests/unit/documents/service-search.test.ts > documents service, ingestion job, search, isolation, and deletion > finds Arabic passages from an Arabic question and translates cross-language queries
{"ts":"2026-12-15T06:51:49.513Z","level":"info","event":"upload.created","uploadId":"7ed6792f-30ea-4253-8b13-bf64e7e0c1de","kind":"document","mime":"application/pdf","size":3980,"hasThumb":false,"pages":3}

stdout | tests/unit/documents/service-search.test.ts > documents service, ingestion job, search, isolation, and deletion > finds Arabic passages from an Arabic question and translates cross-language queries
{"ts":"2026-12-15T06:51:49.546Z","level":"info","event":"job.enqueued","jobId":"834a02f8-9adf-4acc-a190-5a0be431b9d8","type":"documents.ingest","hasDedupeKey":true}

stdout | tests/unit/documents/service-search.test.ts > documents service, ingestion job, search, isolation, and deletion > finds Arabic passages from an Arabic question and translates cross-language queries
{"ts":"2026-12-15T06:51:49.641Z","level":"info","event":"ai.call","purpose":"documents.describe","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/documents/service-search.test.ts > documents service, ingestion job, search, isolation, and deletion > finds Arabic passages from an Arabic question and translates cross-language queries
{"ts":"2026-12-15T06:51:49.665Z","level":"info","event":"ai.call","purpose":"documents.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":5}

stdout | tests/unit/documents/service-search.test.ts > documents service, ingestion job, search, isolation, and deletion > finds Arabic passages from an Arabic question and translates cross-language queries
{"ts":"2026-12-15T06:51:49.685Z","level":"info","event":"document.ingested","documentId":"5ef6b3da-c34e-4974-8f3f-ac24a4ddb1b9","sourceType":"user","pages":3,"chunks":2,"unreadablePages":0}

stdout | tests/unit/documents/service-search.test.ts > documents service, ingestion job, search, isolation, and deletion > finds Arabic passages from an Arabic question and translates cross-language queries
{"ts":"2026-12-15T06:51:49.696Z","level":"info","event":"ai.call","purpose":"documents.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ❯ tests/unit/documents/service-search.test.ts (7 tests | 1 failed) 57918ms
   ❯ documents service, ingestion job, search, isolation, and deletion (7)
     × finds Arabic passages from an Arabic question and translates cross-language queries 8541ms
 ❯ tests/unit/documents/extract-chunk.test.ts (8 tests | 2 failed) 10659ms
   ❯ document extraction, chunking, quoting, and manufacturer domain matching (8)
     × extracts Arabic text accurately from the Arabic fixture PDF 56ms
     × sends scanned pages (<40 chars) in batches of 10 up to 60 pages and reports overflow pages 10173ms
 ❯ tests/unit/db/migrations.test.ts (3 tests | 1 failed) 27318ms
   ❯ database migrations and seeding (3)
     × applies migrations once and skips all of them on a second run 12530ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/documents/extract-chunk.test.ts > document extraction, chunking, quoting, and manufacturer domain matching > extracts Arabic text accurately from the Arabic fixture PDF
AssertionError: expected 'ليغشتلا طغضو مامصلا صحف .2/nميسنتلا ي…' to contain 'مفتاح الضغط'

- Expected
+ Received

- مفتاح الضغط
+ ليغشتلا طغضو مامصلا صحف .2
+ ميسنتلا يغرب نم ءاوهلا غيرفتو لماكلاب ءاملاب بحسلا ةفرغ ءلم بجي ةخضملا ليغشت لبق
+ برستلا عنام يف بيرست دوجو مدع نم دكأتو راب ٣ دنع طغضلا حاتفم طبضا .يولعلا
+ .يكيناكيملا

 ❯ tests/unit/documents/extract-chunk.test.ts:55:35
     53|     expect(result.totalPages).toBe(3);
     54|     expect(result.pages[0]?.text).toContain('AR-900X');
     55|     expect(result.pages[1]?.text).toContain('مفتاح الضغط');
       |                                   ^
     56|     expect(result.pages[2]?.text).toContain('فلتر الشفط');
     57|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/unit/documents/extract-chunk.test.ts > document extraction, chunking, quoting, and manufacturer domain matching > sends scanned pages (<40 chars) in batches of 10 up to 60 pages and reports overflow pages
AssertionError: expected '' to contain 'Transcribed OCR text for scanned manu…'

- Expected
+ Received

- Transcribed OCR text for scanned manual page 1

 ❯ tests/unit/documents/extract-chunk.test.ts:112:35
    110|     expect(result.totalPages).toBe(65);
    111|     expect(seenBatches.length).toBe(MAX_OCR_PAGES / OCR_BATCH_SIZE); /…
    112|     expect(result.pages[0]?.text).toContain('Transcribed OCR text for …
       |                                   ^
    113|     expect(result.pages[59]?.text).toContain('Transcribed OCR text for…
    114|     expect(result.unreadablePages).toEqual([61, 62, 63, 64, 65]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/documents/service-search.test.ts > documents service, ingestion job, search, isolation, and deletion > finds Arabic passages from an Arabic question and translates cross-language queries
AssertionError: expected 'غيرفتو لماكلاب ءاملاب بحسلا ةفرغ ءلم …' to contain 'مفتاح الضغط'

- Expected
+ Received

- مفتاح الضغط
+ غيرفتو لماكلاب ءاملاب بحسلا ةفرغ ءلم بجي ةخضملا ليغشت لبق
+ برستلا عنام يف بيرست دوجو مدع نم دكأتو راب ٣ دنع طغضلا حاتفم طبضا .يولعلا
+ .يكيناكيملا
+
+ طفشلا رتلف فيظنت .3
+ ةكبشلا لسغاو ةيلفسلا بحسلا ةافصم كف مث ًالوأ ءابرهكلا لصفا هايملا قفدت فعض دنع
+ .ةقلاعلا قاروألاو لمرلا ةلازإل ةيندعملا

 ❯ tests/unit/documents/service-search.test.ts:313:36
    311|     expect(arabicResults.length).toBeGreaterThan(0);
    312|     expect(arabicResults[0]?.pageFrom).toBe(2);
    313|     expect(arabicResults[0]?.text).toContain('مفتاح الضغط');
       |                                    ^
    314|
    315|     // Exact code in Arabic manual is found on page 1.

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/unit/db/migrations.test.ts > database migrations and seeding > applies migrations once and skips all of them on a second run
AssertionError: expected [ '0001_extensions.sql', …(9) ] to deeply equal [ '0001_extensions.sql', …(8) ]

- Expected
+ Received

@@ -6,6 +6,7 @@
    "0004_documents.sql",
    "0005_learning.sql",
    "0005_uploads.sql",
    "0006_community.sql",
    "0009_academy.sql",
+   "0011_documents.sql",
  ]

 ❯ tests/unit/db/migrations.test.ts:20:29
     18|
     19|       const first = await runMigrations({ kind: 'pglite', client: pgli…
     20|       expect(first.applied).toEqual([
       |                             ^
     21|         '0001_extensions.sql',
     22|         '0002_core.sql',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  3 failed | 27 passed (30)
      Tests  4 failed | 191 passed (195)
   Start at  08:51:10
   Duration  241.51s (tests 87%, import 12%, transform 1%)

````

- `npm run build`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 225ms
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 18.8s
  Running TypeScript ...
tests/unit/documents/extract-chunk.test.ts(74,9): error TS2353: Object literal may only specify known properties, and 'NODE_ENV' does not exist in type '{ APP_URL: string; DATA_DIR: string; AI_DAILY_BUDGET_USD: number; AI_PROVIDER: "scripted" | "gemini"; ALLOW_TEST_AI: boolean; RELAX_AUTH_LIMITS: boolean; AI_MODEL_MAIN: string; AI_MODEL_LITE: string; ... 5 more ...; DATABASE_URL?: string | undefined; }'.
tests/unit/documents/service-search.test.ts(94,7): error TS2353: Object literal may only specify known properties, and 'NODE_ENV' does not exist in type '{ APP_URL: string; DATA_DIR: string; AI_DAILY_BUDGET_USD: number; AI_PROVIDER: "scripted" | "gemini"; ALLOW_TEST_AI: boolean; RELAX_AUTH_LIMITS: boolean; AI_MODEL_MAIN: string; AI_MODEL_LITE: string; ... 5 more ...; DATABASE_URL?: string | undefined; }'.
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
    ./src/app/[locale]/(app)/layout.tsx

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
    ./src/server/ai/index.ts
    ./src/modules/documents/http.ts
    ./src/app/api/documents/[id]/file/route.ts

  #3 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/storage.ts
    ./src/modules/uploads/service.ts
    ./src/modules/documents/http.ts
    ./src/app/api/documents/route.ts

  #4 [Instrumentation]:
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/documents/service.ts
    ./src/modules/documents/jobs.ts
    ./src/server/jobs-runner.ts
    ./src/instrumentation.ts


````


RESULT: FAILED

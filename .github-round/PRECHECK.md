# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 124). End of its output:

````

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا يمكنني مساعدتك في هذا." with the code-built summary
{"ts":"2026-12-21T18:58:52.052Z","level":"info","event":"job.enqueued","jobId":"85efd83f-9ecf-4692-a8c7-4d87d5db75c7","type":"records.summarise","hasDedupeKey":true}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا يمكنني مساعدتك في هذا." with the code-built summary
{"ts":"2026-12-21T18:58:52.076Z","level":"info","event":"ai.call","purpose":"records.summarise","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا يمكنني مساعدتك في هذا." with the code-built summary
{"ts":"2026-12-21T18:58:52.114Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا يمكنني مساعدتك في هذا." with the code-built summary
{"ts":"2026-12-21T18:58:52.135Z","level":"info","event":"job.done","jobId":"85efd83f-9ecf-4692-a8c7-4d87d5db75c7","type":"records.summarise","attempts":1,"ms":74}

 ✓ tests/unit/examples/scenarios.test.ts (4 tests) 15ms
stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع أن أساعدك." with the code-built summary
{"ts":"2026-12-21T18:58:52.248Z","level":"info","event":"job.enqueued","jobId":"2ff2aa4c-40da-4a5a-a649-ed800e1dadfc","type":"records.summarise","hasDedupeKey":true}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع أن أساعدك." with the code-built summary
{"ts":"2026-12-21T18:58:52.272Z","level":"info","event":"ai.call","purpose":"records.summarise","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع أن أساعدك." with the code-built summary
{"ts":"2026-12-21T18:58:52.276Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع أن أساعدك." with the code-built summary
{"ts":"2026-12-21T18:58:52.284Z","level":"info","event":"job.done","jobId":"2ff2aa4c-40da-4a5a-a649-ed800e1dadfc","type":"records.summarise","attempts":1,"ms":25}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيعُ تقديمَ ذلك." with the code-built summary
{"ts":"2026-12-21T18:58:52.367Z","level":"info","event":"job.enqueued","jobId":"63b48456-6b62-43dc-9637-fe209383bdb6","type":"records.summarise","hasDedupeKey":true}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيعُ تقديمَ ذلك." with the code-built summary
{"ts":"2026-12-21T18:58:52.415Z","level":"info","event":"ai.call","purpose":"records.summarise","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيعُ تقديمَ ذلك." with the code-built summary
{"ts":"2026-12-21T18:58:52.425Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيعُ تقديمَ ذلك." with the code-built summary
{"ts":"2026-12-21T18:58:52.437Z","level":"info","event":"job.done","jobId":"63b48456-6b62-43dc-9637-fe209383bdb6","type":"records.summarise","attempts":1,"ms":52}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستـطيع مساعدتكم." with the code-built summary
{"ts":"2026-12-21T18:58:52.571Z","level":"info","event":"job.enqueued","jobId":"6f14b6e8-9038-45c9-929f-55017e416b20","type":"records.summarise","hasDedupeKey":true}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستـطيع مساعدتكم." with the code-built summary
{"ts":"2026-12-21T18:58:52.595Z","level":"info","event":"ai.call","purpose":"records.summarise","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستـطيع مساعدتكم." with the code-built summary
{"ts":"2026-12-21T18:58:52.599Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستـطيع مساعدتكم." with the code-built summary
{"ts":"2026-12-21T18:58:52.604Z","level":"info","event":"job.done","jobId":"6f14b6e8-9038-45c9-929f-55017e416b20","type":"records.summarise","attempts":1,"ms":23}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع‏ مساعدتك." with the code-built summary
{"ts":"2026-12-21T18:58:52.646Z","level":"info","event":"job.enqueued","jobId":"69929905-98e2-4ed2-8c9d-9baa176d6d52","type":"records.summarise","hasDedupeKey":true}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع‏ مساعدتك." with the code-built summary
{"ts":"2026-12-21T18:58:52.666Z","level":"info","event":"ai.call","purpose":"records.summarise","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع‏ مساعدتك." with the code-built summary
{"ts":"2026-12-21T18:58:52.670Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > replaces "لا أستطيع‏ مساعدتك." with the code-built summary
{"ts":"2026-12-21T18:58:52.675Z","level":"info","event":"job.done","jobId":"69929905-98e2-4ed2-8c9d-9baa176d6d52","type":"records.summarise","attempts":1,"ms":22}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "نظفت المصفاة في الأسفل."
{"ts":"2026-12-21T18:58:52.725Z","level":"info","event":"job.enqueued","jobId":"528f1864-589a-4e29-acb1-59a08aa71bea","type":"records.summarise","hasDedupeKey":true}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "نظفت المصفاة في الأسفل."
{"ts":"2026-12-21T18:58:52.766Z","level":"info","event":"ai.call","purpose":"records.summarise","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "نظفت المصفاة في الأسفل."
{"ts":"2026-12-21T18:58:52.770Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "نظفت المصفاة في الأسفل."
{"ts":"2026-12-21T18:58:52.776Z","level":"info","event":"job.done","jobId":"528f1864-589a-4e29-acb1-59a08aa71bea","type":"records.summarise","attempts":1,"ms":38}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "قدمت المساعدة للجار في تركيب المصفاة."
{"ts":"2026-12-21T18:58:52.856Z","level":"info","event":"job.enqueued","jobId":"d4da66b3-3ce0-4442-a543-65595034690d","type":"records.summarise","hasDedupeKey":true}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "قدمت المساعدة للجار في تركيب المصفاة."
{"ts":"2026-12-21T18:58:52.901Z","level":"info","event":"ai.call","purpose":"records.summarise","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "قدمت المساعدة للجار في تركيب المصفاة."
{"ts":"2026-12-21T18:58:52.911Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":7}

stdout | tests/unit/records/refusal.test.ts > record summary falls back when the AI refuses in Arabic > keeps "قدمت المساعدة للجار في تركيب المصفاة."
{"ts":"2026-12-21T18:58:52.929Z","level":"info","event":"job.done","jobId":"d4da66b3-3ce0-4442-a543-65595034690d","type":"records.summarise","attempts":1,"ms":59}

 ✓ tests/unit/records/refusal.test.ts (33 tests) 8506ms
 ✓ tests/unit/examples/false-alarms.test.ts (3 tests) 802ms
   ✓ example safety levels stay between the expected and the highest expected level (3)
     ✓ does not raise a false alarm on any example text, answers and repeat text, in both languages 520ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the prefix for required Arabic prefixed units written after the number
{"ts":"2026-12-21T18:58:57.879Z","level":"info","event":"identification.measurement_added","projectId":"993926d9-6824-4974-9359-fe7bad60c2f3","measurementId":"712c55fa-973f-4ac4-a1d4-487c0e484b0f","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the prefix for required Arabic prefixed units written after the number
{"ts":"2026-12-21T18:58:57.892Z","level":"info","event":"identification.measurement_added","projectId":"993926d9-6824-4974-9359-fe7bad60c2f3","measurementId":"d5bd9b1c-bbb2-4dab-9954-8dca459a43fb","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the prefix for required Arabic prefixed units written after the number
{"ts":"2026-12-21T18:58:57.902Z","level":"info","event":"identification.measurement_added","projectId":"993926d9-6824-4974-9359-fe7bad60c2f3","measurementId":"fd6f64c5-89f6-41e1-bb04-4a22ed48b27a","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the prefix for required Arabic prefixed units written after the number
{"ts":"2026-12-21T18:58:57.907Z","level":"info","event":"identification.measurement_added","projectId":"993926d9-6824-4974-9359-fe7bad60c2f3","measurementId":"1a957919-bc71-4d6f-bcc3-ba127abb879e","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the prefix for required Arabic prefixed units written after the number
{"ts":"2026-12-21T18:58:57.911Z","level":"info","event":"identification.measurement_added","projectId":"993926d9-6824-4974-9359-fe7bad60c2f3","measurementId":"f6acc9a4-4e5f-49a7-ab38-ddad5f10f7e6","source":"user"}

 ✓ tests/unit/senior/24-global-search/fix-a2.test.ts (2 tests) 13539ms
   ✓ senior search fix attempt 2 checks (2)
     ✓ finds a decimal number stored as one token in project and document text 7250ms
     ✓ finds spaced model codes written with Arabic-Indic digits in documents and lessons 6286ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the Arabic kilo prefix when a non-breaking space separates the words
{"ts":"2026-12-21T18:59:03.406Z","level":"info","event":"identification.measurement_added","projectId":"b78f9747-255a-427e-940e-6591808a3421","measurementId":"3defca3e-6c81-4fa6-a23b-ef66c76bbd07","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the Arabic kilo prefix when extra spaces separate the words
{"ts":"2026-12-21T18:59:09.558Z","level":"info","event":"identification.measurement_added","projectId":"3bbe1370-d7cb-4c7a-8c91-90c532b90a90","measurementId":"ca35a25d-9cb4-4e61-9680-ab202f06a752","source":"user"}

 ✓ tests/unit/search/suggestions.test.ts (2 tests) 13576ms
   ✓ search suggestions (2)
     ✓ suggests own projects, document titles and models without calling AI 7505ms
     ✓ includes lessons and categories and caps the list at eight 6066ms
 ✓ tests/unit/senior/24-global-search/service-exact-code.test.ts (3 tests) 17630ms
   ✓ senior search exact model codes across providers (3)
     ✓ finds a project when the goal writes the code with spaces and the query is compact 7203ms
     ✓ finds an indexed lesson whose text writes the code with spaces and the query is compact 5456ms
     ✓ finds a document passage whose text writes the code with spaces and the query is compact 4969ms
 ✓ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts (11 tests) 53ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers the metre unit from a value written as metres
{"ts":"2026-12-21T18:59:14.663Z","level":"info","event":"identification.measurement_added","projectId":"685d0851-8c36-4c65-b4c3-eea7e3ef704f","measurementId":"23690d4a-5f89-4aad-847a-0b3d7f0e5b2c","source":"user"}

 ✓ tests/unit/db/search.test.ts (3 tests) 12072ms
   ✓ Arabic search normalisation, full-text search, and pgvector nearest-neighbour (3)
     ✓ finds diacritized Arabic text when searching without diacritics 6952ms
     ✓ returns the closest row in a 768-dimension pgvector cosine nearest-neighbour query 5114ms
stdout | tests/unit/senior/29-fix-library/fix-a2.test.ts > senior fix library attempt 2 fix edge cases > keeps a bare allowed manufacturer domain while removing a bare disallowed domain
{"ts":"2026-12-21T18:59:23.307Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

stdout | tests/unit/senior/29-fix-library/fix-a2.test.ts > senior fix library attempt 2 fix edge cases > keeps a bare allowed manufacturer domain while removing a bare disallowed domain
{"ts":"2026-12-21T18:59:23.318Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/senior/29-fix-library/fix-a2.test.ts > senior fix library attempt 2 fix edge cases > keeps a bare allowed manufacturer domain while removing a bare disallowed domain
{"ts":"2026-12-21T18:59:23.322Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-21T18:59:25.744Z","level":"info","event":"identification.measurement_added","projectId":"546e9908-b33b-468b-a8ca-9b3b3ab69a10","measurementId":"a08b4384-1fd2-404f-9b7a-ca2d63541087","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-21T18:59:25.748Z","level":"info","event":"identification.measurement_added","projectId":"546e9908-b33b-468b-a8ca-9b3b3ab69a10","measurementId":"95406e56-aeaa-4405-b452-f2dfefc07007","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-21T18:59:25.752Z","level":"info","event":"identification.measurement_added","projectId":"546e9908-b33b-468b-a8ca-9b3b3ab69a10","measurementId":"903c5ed4-cf9b-4ed8-877d-8725cd717a12","source":"user"}

````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 124). End of its output:

````
[WebServer] > 73 |   const filePath = path.join(dir, fileName);
[WebServer]      |                    ^^^^^^^^^^^^^^^^^^^^^^^^
[WebServer]   74 |   if (!fs.existsSync(filePath)) {
[WebServer]   75 |     return null;
[WebServer]   76 |   }
[WebServer] 
[WebServer] Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
[WebServer] This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
[WebServer] This can slow down deployments or lead to failures when size limits are exceeded.
[WebServer] To resolve this, you can
[WebServer] - make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
[WebServer] - only use them in development, or
[WebServer] - opt out by adding an ignore comment to the highlighted call: path.join(/*turbopackIgnore: true*/ ...), or
[WebServer] - remove them.
[WebServer] 
[WebServer] Import traces:
[WebServer]   App Route:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/app/api/regions/[country]/route.ts
[WebServer] 
[WebServer]   Instrumentation:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer]   Server Component:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/identification/prompts.ts
[WebServer]     ./src/modules/identification/service.ts
[WebServer]     ./src/modules/community/share-data.ts
[WebServer]     ./src/modules/community/service.ts
[WebServer]     ./src/app/[locale]/(app)/layout.tsx
[WebServer] 
[WebServer] 
[WebServer] ./src/server/ai/scripted.ts:108:15
[WebServer] Warning: Dynamic filesystem access causes tracing of the whole project
[WebServer]   106 |     return { found: false };
[WebServer]   107 |   }
[WebServer] > 108 |   const dir = path.resolve(getFixturesDir());
[WebServer]       |               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
[WebServer]   109 |   const filePath = path.resolve(dir, `${purpose}.json`);
[WebServer]   110 |   if (!filePath.startsWith(`${dir}${path.sep}`)) {
[WebServer]   111 |     return { found: false };
[WebServer] 
[WebServer] Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
[WebServer] This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
[WebServer] This can slow down deployments or lead to failures when size limits are exceeded.
[WebServer] To resolve this, you can
[WebServer] - make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
[WebServer] - only use them in development, or
[WebServer] - opt out by adding an ignore comment to the highlighted call: path.resolve(/*turbopackIgnore: true*/ ...), or
[WebServer] - remove them.
[WebServer] 
[WebServer] Import traces:
[WebServer]   #1 [App Route]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/app/api/regions/[country]/route.ts
[WebServer] 
[WebServer]   #2 [App Route]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/uploads/http.ts
[WebServer]     ./src/app/api/jobs/[id]/route.ts
[WebServer] 
[WebServer]   #3 [Server Component]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/skills/service-precheck.ts
[WebServer]     ./src/modules/skills/service.ts
[WebServer]     ./src/app/[locale]/(app)/review/page.tsx
[WebServer] 
[WebServer]   #4 [Instrumentation]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer] 

Running 176 tests using 1 worker

(node:6065) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘    1 [phone] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in en (30.3s)
(node:6362) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓    2 [phone] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in en (retry #1) (7.6s)
  ✓    3 [phone] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in ar (7.8s)
  ✓    4 [phone] › tests/e2e/academy.spec.ts:52:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick (6.8s)
  ✓    5 [phone] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in en (1.8s)
  ✓    6 [phone] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in ar (1.8s)
[WebServer] 2026-12-21T19:02:07.112Z WARN [Better Auth]: User not found
  ✓    7 [phone] › tests/e2e/accounts.spec.ts:22:1 › English sign-up, onboarding, sign-out, sign-in, language preference memory, export, and deletion (10.3s)
  ✓    8 [phone] › tests/e2e/accounts.spec.ts:174:1 › Arabic sign-up helper, sign-out, sign-in, and password change (6.4s)
  -    9 [phone] › tests/e2e/accounts.spec.ts:205:1 › direct API checks: age gate, identical sign-in errors, rate limiting, and Origin protection
  ✓   10 [phone] › tests/e2e/assistant.spec.ts:320:1 › English: ask, send progress photos, get check first, fix, go on and finish the step (4.9s)
  ✓   11 [phone] › tests/e2e/assistant.spec.ts:326:1 › Arabic: ask, send progress photos, get check first, fix, go on and finish the step (4.5s)
{"ts":"2026-12-21T19:02:27.596Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   12 [phone] › tests/e2e/community.spec.ts:135:3 › community sharing journey in en (6.0m)
(node:7133) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-21T19:08:29.454Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   13 [phone] › tests/e2e/community.spec.ts:135:3 › community sharing journey in en (retry #1) (6.0m)
(node:7571) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-21T19:14:31.051Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   14 [phone] › tests/e2e/community.spec.ts:135:3 › community sharing journey in en (retry #2) (6.0m)
(node:7929) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-21T19:20:32.605Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   15 [phone] › tests/e2e/community.spec.ts:135:3 › community sharing journey in ar (6.0m)
(node:8290) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-21T19:26:34.243Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   16 [phone] › tests/e2e/community.spec.ts:135:3 › community sharing journey in ar (retry #1) (6.0m)
(node:8645) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-21T19:32:35.877Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   17 [phone] › tests/e2e/community.spec.ts:135:3 › community sharing journey in ar (retry #2) (6.0m)
(node:9010) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   18 [phone] › tests/e2e/design.spec.ts:8:5 › design page (en) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (2.1s)
  ✓   19 [phone] › tests/e2e/design.spec.ts:59:5 › design page (en) › dialog traps focus, closes with Escape, and returns focus to opener (772ms)
  ✓   20 [phone] › tests/e2e/design.spec.ts:98:5 › design page (en) › tabs respond to arrow keys in the active reading direction (631ms)
  ✓   21 [phone] › tests/e2e/design.spec.ts:8:5 › design page (ar) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (2.0s)
  ✓   22 [phone] › tests/e2e/design.spec.ts:59:5 › design page (ar) › dialog traps focus, closes with Escape, and returns focus to opener (707ms)
  ✓   23 [phone] › tests/e2e/design.spec.ts:98:5 › design page (ar) › tabs respond to arrow keys in the active reading direction (607ms)
  ✓   24 [phone] › tests/e2e/design.spec.ts:143:1 › language switch preserves query string ?a=1 (953ms)
  ✓   25 [phone] › tests/e2e/design.spec.ts:156:1 › favicon icon.svg loads with svg content type (478ms)
  ✓   26 [phone] › tests/e2e/documents.spec.ts:189:3 › English documents flow: upload PDF, ingest stages, search, open cited page, and Saved library (4.8s)
  ✓   27 [phone] › tests/e2e/documents.spec.ts:189:3 › Arabic documents flow: upload PDF, ingest stages, search, open cited page, and Saved library (4.8s)
  ✓   28 [phone] › tests/e2e/expert.spec.ts:158:3 › English AI expert flow: photo, reload during wait, answer, make project (5.0s)
  ✓   29 [phone] › tests/e2e/expert.spec.ts:158:3 › Arabic AI expert flow: photo, reload during wait, answer, make project (5.0s)
  ✓   30 [phone] › tests/e2e/farm.spec.ts:4:1 › Arabic phone: 50 x 100 m olive field from a well through the wizard to the drawing, materials and guide @workspace-phone (2.9s)
  ✓   31 [phone] › tests/e2e/fixes.spec.ts:46:1 › user B reuses a shared fix, asks for a fresh guide and reports the fix (4.8s)
  ✓   32 [phone] › tests/e2e/font-choice.spec.ts:4:1 › a signed-in user picks Tajawal and the choice persists after reload (2.5s)
  ✓   33 [phone] › tests/e2e/identification.spec.ts:122:3 › English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms (4.0s)
  ✓   34 [phone] › tests/e2e/identification.spec.ts:122:3 › Arabic identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms (4.4s)
  ✓   35 [phone] › tests/e2e/journeys.spec.ts:421:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic (33.9s)
  -   36 [phone] › tests/e2e/lesson-editor.spec.ts:117:1 › an administrator edits, adds a step picture, publishes, and restores an earlier version
  -   37 [phone] › tests/e2e/lesson-pictures-import.spec.ts:277:1 › an administrator imports pictures from the lesson files
{"ts":"2026-12-21T19:39:58.324Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-21T19:39:59.587Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓   38 [phone] › tests/e2e/lesson-pictures-import.spec.ts:344:1 › a learner sees imported pictures with AI illustration and can tap to zoom (15.5s)
  ✓   39 [phone] › tests/e2e/manual-search.spec.ts:103:1 › English manual search flow: search, open direct links, add with checks, wrong-model warning (3.5s)
````

- lint warnings compared with main: no new warnings

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

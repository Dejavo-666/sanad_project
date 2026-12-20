# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
     ✓ keeps a fix and another project use when the source project is deleted 3126ms
     ✓ lets another user read the fix but not the source project 3843ms
 ✓ tests/unit/senior/19-irrigation/fix-a3.test.ts (4 tests) 28ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-20T22:37:50.629Z","level":"info","event":"identification.measurement_added","projectId":"fc572c1b-9558-47cd-b532-6e86290cff16","measurementId":"7cae2688-7025-44fa-9efa-11aaa06a91f2","source":"user"}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T22:37:50.832Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T22:37:50.843Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T22:37:50.845Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 18564ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 4789ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 3485ms
     ✓ removes a two-word quote written with extra spaces or a line break 3558ms
     ✓ removes a quote across a line break 3377ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 3354ms
 ✓ tests/unit/senior/19-irrigation/fix-a4.test.ts (4 tests) 30ms
stdout | tests/unit/senior/22-skills/profile-links.edge.test.ts > senior practical next-step links and approved profile facts > keeps the profile approved task and withdrawal facts consistent
{"ts":"2026-12-20T22:37:51.506Z","level":"info","event":"skills.practical_withdrawn","submissionId":"9ce79c2d-5ab8-48b9-bc27-5cde95824742","taskId":"auto-l1-basics-tyre-sidewall-record"}

 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 218ms
 ✓ tests/unit/senior/22-skills/profile-links.edge.test.ts (2 tests) 4485ms
   ✓ senior practical next-step links and approved profile facts (2)
     ✓ keeps the profile approved task and withdrawal facts consistent 380ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 28ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 50ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 17ms
 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 62ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 41ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-20T22:37:53.921Z","level":"info","event":"identification.measurement_added","projectId":"92a6e69d-76c8-4ed3-b3d2-13924cff4649","measurementId":"d1a584ce-1edc-45e9-89fd-31a42449d4c6","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 25209ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 4471ms
     ✓ infers the metre unit from a value ending in m 3738ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 3845ms
     ✓ infers the square millimetre unit written as mm2 in the value 3338ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 2980ms
     ✓ infers cubic metres per hour written as m³/h in the value 3544ms
     ✓ infers the torque unit written as Nm in the value 3291ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 21ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 68ms
 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 20ms
stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T22:37:55.783Z","level":"info","event":"job.enqueued","jobId":"46cff5b9-2ae3-4608-987b-9595d86a50dd","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T22:37:55.785Z","level":"info","event":"skills.practical_submitted","submissionId":"c5cd1af0-4647-4194-a99d-5ae5c75581d9","taskId":"auto-l1-basics-tyre-sidewall-record","fileCount":2}

stderr | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T22:37:55.800Z","level":"warn","event":"skills.precheck_failed","submissionId":"c5cd1af0-4647-4194-a99d-5ae5c75581d9","reason":"not_found"}

 ✓ tests/unit/fixes/negation.test.ts (6 tests) 17ms
stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T22:37:55.880Z","level":"info","event":"skills.practical_decided","submissionId":"c5cd1af0-4647-4194-a99d-5ae5c75581d9","decision":"approved","markingCount":4}

stderr | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > returns unavailable without throwing when the pre-check job names a missing submission
{"ts":"2026-12-20T22:37:55.901Z","level":"warn","event":"skills.precheck_submission_missing","submissionId":"missing-submission"}

 ✓ tests/unit/senior/22-skills/fresh-precheck-storage.test.ts (2 tests) 4436ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 126ms
stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-20T22:37:57.061Z","level":"warn","event":"farm.safety_assess_failed","projectId":"6677b70e-c473-4dea-b147-77bdea2aab3b","reason":"unknown"}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 4085ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 4083ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 6ms
 ✓ tests/unit/regions/arabic-plurals.test.ts (1 test) 21ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 118ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 16ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 24ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 13ms
 ✓ tests/unit/senior/23-regional/fix-a2.test.ts (2 tests) 6ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 12ms
 ✓ tests/unit/senior/22-skills/schema-indexes.edge.test.ts (1 test) 2601ms
   ✓ schema indexes match the migrations (1)
     ✓ creates practical_submissions_project_id_idx and every other declared index 2599ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 2802ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 2800ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/24-global-search/fix-a2.test.ts > senior search fix attempt 2 checks > finds a decimal number stored as one token in project and document text
AssertionError: expected { project: false, document: false } to deeply equal { project: true, document: true }

- Expected
+ Received

  {
-   "document": true,
-   "project": true,
+   "document": false,
+   "project": false,
  }

 ❯ tests/unit/senior/24-global-search/fix-a2.test.ts:117:64
    115|       (hit) => hit.type === 'document' && hit.meta.documentId === doc.…
    116|     );
    117|     expect({ project: projectFound, document: documentFound }).toEqual…
       |                                                                ^
    118|       project: true,
    119|       document: true,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/senior/24-global-search/fix-a2.test.ts > senior search fix attempt 2 checks > finds spaced model codes written with Arabic-Indic digits in documents and lessons
AssertionError: expected { document: false, lesson: false } to deeply equal { document: true, lesson: true }

- Expected
+ Received

  {
-   "document": true,
-   "lesson": true,
+   "document": false,
+   "lesson": false,
  }

 ❯ tests/unit/senior/24-global-search/fix-a2.test.ts:173:62
    171|       (hit) => hit.type === 'lesson' && hit.meta.lessonId === lesson.l…
    172|     );
    173|     expect({ document: documentFound, lesson: lessonFound }).toEqual({
       |                                                              ^
    174|       document: true,
    175|       lesson: true,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 274 passed (275)
      Tests  2 failed | 2536 passed (2538)
   Start at  22:25:21
   Duration  759.09s (tests 92%, import 7%)

    Isolate  275 workers spawned · ~157ms startup each (spawn + environment, per file)
             at least ~10.66s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/24-global-search/fix-a2.test.ts,title=tests/unit/senior/24-global-search/fix-a2.test.ts > senior search fix attempt 2 checks > finds a decimal number stored as one token in project and document text,line=117,column=64::AssertionError: expected { project: false, document: false } to deeply equal { project: true, document: true }%0A%0A- Expected%0A+ Received%0A%0A  {%0A-   "document": true,%0A-   "project": true,%0A+   "document": false,%0A+   "project": false,%0A  }%0A%0A ❯ tests/unit/senior/24-global-search/fix-a2.test.ts:117:64%0A%0A

::error file=projects/sanad/product/tests/unit/senior/24-global-search/fix-a2.test.ts,title=tests/unit/senior/24-global-search/fix-a2.test.ts > senior search fix attempt 2 checks > finds spaced model codes written with Arabic-Indic digits in documents and lessons,line=173,column=62::AssertionError: expected { document: false, lesson: false } to deeply equal { document: true, lesson: true }%0A%0A- Expected%0A+ Received%0A%0A  {%0A-   "document": true,%0A-   "lesson": true,%0A+   "document": false,%0A+   "lesson": false,%0A  }%0A%0A ❯ tests/unit/senior/24-global-search/fix-a2.test.ts:173:62%0A%0
````

- `npm run build`: passed
- `npm run e2e`: passed

## Every failure, one per line

F1. test: tests/unit/senior/24-global-search/fix-a2.test.ts > senior search fix attempt 2 checks > finds a decimal number stored as one token in project and document text (at tests/unit/senior/24-global-search/fix-a2.test.ts:117:64): AssertionError: expected { project: false, document: false } to deeply equal { project: true, document: true }
F2. test: tests/unit/senior/24-global-search/fix-a2.test.ts > senior search fix attempt 2 checks > finds spaced model codes written with Arabic-Indic digits in documents and lessons (at tests/unit/senior/24-global-search/fix-a2.test.ts:173:62): AssertionError: expected { document: false, lesson: false } to deeply equal { document: true, lesson: true }

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

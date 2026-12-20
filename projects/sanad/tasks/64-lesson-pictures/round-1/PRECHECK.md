# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-20T16:26:55.656Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-20T16:26:55.667Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-20T16:26:55.671Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/senior/19-irrigation/fix-a3.test.ts (4 tests) 37ms
 ✓ tests/unit/senior/19-irrigation/fix-a4.test.ts (4 tests) 68ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-20T16:26:56.596Z","level":"info","event":"identification.measurement_added","projectId":"f75d692e-951a-4aee-9590-4a50b08507fc","measurementId":"9583c04a-9412-417d-ab93-1eef3beadf17","source":"user"}

 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 287ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T16:27:00.019Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T16:27:00.034Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T16:27:00.038Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-20T16:27:00.731Z","level":"info","event":"identification.measurement_added","projectId":"a2417d3a-281d-418b-ba64-51ee2edc56f8","measurementId":"1eab4d94-25c5-4bd1-9a0f-b05af2536d7f","source":"user"}

 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 15652ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 5972ms
     ✓ keeps a fix and another project use when the source project is deleted 4518ms
     ✓ lets another user read the fix but not the source project 5159ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 44ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 78ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T16:27:05.164Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-20T16:27:05.167Z","level":"warn","event":"farm.safety_assess_failed","projectId":"8e3b9bfd-6c36-4f15-b14b-e416ed575788","reason":"unknown"}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T16:27:05.177Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 6189ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 6186ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T16:27:05.183Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 26757ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 7294ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 4754ms
     ✓ removes a two-word quote written with extra spaces or a line break 5170ms
     ✓ removes a quote across a line break 4371ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 5166ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 27ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-20T16:27:05.499Z","level":"info","event":"identification.measurement_added","projectId":"a5ab592b-67c6-4d81-8c49-752accbb1817","measurementId":"74187a67-98ac-42bb-800f-d03fa97fe83d","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 34546ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 6637ms
     ✓ infers the metre unit from a value ending in m 5242ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 4804ms
     ✓ infers the square millimetre unit written as mm2 in the value 4813ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 4143ms
     ✓ infers cubic metres per hour written as m³/h in the value 4136ms
     ✓ infers the torque unit written as Nm in the value 4766ms
 ✓ tests/unit/academy/lesson-picture-viewer.test.ts (3 tests) 12ms
 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 58ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 69ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 35ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 39ms
 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 29ms
 ✓ tests/unit/fixes/negation.test.ts (6 tests) 22ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 8ms
 ✓ tests/unit/regions/arabic-plurals.test.ts (1 test) 43ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 19ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 205ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 183ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 41ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 26ms
 ✓ tests/unit/senior/23-regional/fix-a2.test.ts (2 tests) 6ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 15ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 3452ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 3449ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/64-lesson-pictures/fix-a2.test.ts > fix attempt 2 job summary and sheet edges > keeps one failure for each lesson when two broken files share a name and reason
AssertionError: expected [ 'steps-3-2.webp' ] to deeply equal [ 'steps-3-2.webp', 'steps-3-2.webp' ]

- Expected
+ Received

  [
    "steps-3-2.webp",
-   "steps-3-2.webp",
  ]

 ❯ tests/unit/senior/64-lesson-pictures/fix-a2.test.ts:171:58
    169|     const result = await runImportPicturesJob({ limit: 10 }, jobHandle…
    170|
    171|     expect(result.failed.map((failure) => failure.file)).toEqual([
       |                                                          ^
    172|       'steps-3-2.webp',
    173|       'steps-3-2.webp',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/senior/64-lesson-pictures/fix-a2.test.ts > fix attempt 2 job summary and sheet edges > counts stale entries after the last imported picture when the job runs in limit-sized batches
AssertionError: expected { imported: 1, …(4) } to match object { imported: 1, …(3) }
(1 matching property omitted from actual)

- Expected
+ Received

  {
    "alreadyImported": 0,
    "imported": 1,
    "ownerEdited": 0,
-   "stale": 1,
+   "stale": 0,
  }

 ❯ tests/unit/senior/64-lesson-pictures/fix-a2.test.ts:201:20
    199|     const result = await runImportPicturesJob({ limit: 1 }, jobHandle(…
    200|
    201|     expect(result).toMatchObject({
       |                    ^
    202|       imported: 1,
    203|       alreadyImported: 0,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 234 passed (235)
      Tests  2 failed | 2311 passed (2313)
   Start at  16:11:10
   Duration  960.33s (tests 92%, import 7%)

    Isolate  235 workers spawned · ~236ms startup each (spawn + environment, per file)
             at least ~13.64s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/fix-a2.test.ts,title=tests/unit/senior/64-lesson-pictures/fix-a2.test.ts > fix attempt 2 job summary and sheet edges > keeps one failure for each lesson when two broken files share a name and reason,line=171,column=58::AssertionError: expected [ 'steps-3-2.webp' ] to deeply equal [ 'steps-3-2.webp', 'steps-3-2.webp' ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A    "steps-3-2.webp",%0A-   "steps-3-2.webp",%0A  ]%0A%0A ❯ tests/unit/senior/64-lesson-pictures/fix-a2.test.ts:171:58%0A%0A

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/fix-a2.test.ts,title=tests/unit/senior/64-lesson-pictures/fix-a2.test.ts > fix attempt 2 job summary and sheet edges > counts stale entries after the last imported picture when the job runs in limit-sized batches,line=201,column=20::AssertionError: expected { imported: 1, …(4) } to match object { imported: 1, …(3) }%0A(1 matching property omitted from actual)%0A%0A- Expected%0A+ Received%0A%0A  {%0A    "alreadyImported": 0,%0A    "imported": 1,%0A    "ownerEdited": 0,%0A-   "stale": 1,%0A+   "stale": 0,%0A  }%0A%0A ❯ test
````

- `npm run build`: passed
- `npm run e2e`: passed

## Every failure, one per line

F1. test: tests/unit/senior/64-lesson-pictures/fix-a2.test.ts > fix attempt 2 job summary and sheet edges > keeps one failure for each lesson when two broken files share a name and reason (at tests/unit/senior/64-lesson-pictures/fix-a2.test.ts:171:58): AssertionError: expected [ 'steps-3-2.webp' ] to deeply equal [ 'steps-3-2.webp', 'steps-3-2.webp' ]
F2. test: tests/unit/senior/64-lesson-pictures/fix-a2.test.ts > fix attempt 2 job summary and sheet edges > counts stale entries after the last imported picture when the job runs in limit-sized batches (at tests/unit/senior/64-lesson-pictures/fix-a2.test.ts:201:20): AssertionError: expected { imported: 1, …(4) } to match object { imported: 1, …(3) }

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

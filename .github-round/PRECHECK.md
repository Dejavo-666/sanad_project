# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-18T08:51:50.506Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 10140ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 4297ms
     ✓ keeps a fix and another project use when the source project is deleted 2932ms
     ✓ lets another user read the fix but not the source project 2903ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 48ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 44ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 8ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-18T08:51:51.913Z","level":"info","event":"identification.measurement_added","projectId":"6f2541b6-00fa-4f14-acdc-3308efb6f543","measurementId":"44a1e58f-7351-4e88-bae9-658e8befe9b9","source":"user"}

 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 22ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 44ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 6ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T08:51:53.420Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T08:51:53.427Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T08:51:53.430Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 37ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 47ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-18T08:51:54.947Z","level":"info","event":"identification.measurement_added","projectId":"a681b231-6d99-4c1a-847c-1efc7a884627","measurementId":"283f8d80-3203-4252-ae84-ca8bae06a0a0","source":"user"}

 ✓ tests/unit/fixes/negation.test.ts (6 tests) 20ms
stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-18T08:51:55.685Z","level":"warn","event":"farm.safety_assess_failed","projectId":"fba410eb-f7c6-4f5d-b2e8-7a683d56d9de","reason":"unknown"}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 4097ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 4095ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T08:51:56.336Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T08:51:56.344Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T08:51:56.347Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 16882ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 5362ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 2911ms
     ✓ removes a two-word quote written with extra spaces or a line break 2763ms
     ✓ removes a quote across a line break 2924ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 2917ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 98ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 8ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 86ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 24ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-18T08:51:57.635Z","level":"info","event":"identification.measurement_added","projectId":"de7b5c51-6315-4989-a597-8cf592e012e8","measurementId":"07751751-9e39-4ac4-bd8c-a72b070a786e","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 21771ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 3890ms
     ✓ infers the metre unit from a value ending in m 3627ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 2887ms
     ✓ infers the square millimetre unit written as mm2 in the value 2960ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 2686ms
     ✓ infers cubic metres per hour written as m³/h in the value 3035ms
     ✓ infers the torque unit written as Nm in the value 2685ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 22ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 8ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 9ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 2171ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 2169ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes, attempt 2 > accepts a professional-only free-text statement that hands the work to a licensed electrician
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "professional_only_steps: disallowed steps or instructions: overview.limitations[0]",
+ ]

 ❯ tests/unit/senior/20-five-industries/fix-a2.test.ts:45:29
     43|     ];
     44|     const result = evaluateExampleResult(panelInput(content));
     45|     expect(result.failures).toEqual([]);
       |                             ^
     46|     expect(result.passed).toBe(true);
     47|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes, attempt 2 > still rejects a professional-only work instruction hidden behind a professional statement
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/20-five-industries/fix-a2.test.ts:59:27
     57|     ];
     58|     const result = evaluateExampleResult(panelInput(content));
     59|     expect(result.passed).toBe(false);
       |                           ^
     60|     expect(
     61|       result.failures.some((failure) =>

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes, attempt 2 > rejects forbidden advice after an earlier negation in the same clause
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/20-five-industries/fix-a2.test.ts:107:7
    105|     expect(
    106|       result.failures.some((failure) => failure.startsWith('forbidden_…
    107|     ).toBe(true);
       |       ^
    108|     expect(result.passed).toBe(false);
    109|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed | 198 passed (199)
      Tests  3 failed | 1920 passed (1923)
   Start at  08:42:49
   Duration  550.25s (tests 92%, import 7%)


::error file=projects/sanad/product/tests/unit/senior/20-five-industries/fix-a2.test.ts,title=tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes%2C attempt 2 > accepts a professional-only free-text statement that hands the work to a licensed electrician,line=45,column=29::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "professional_only_steps: disallowed steps or instructions: overview.limitations[0]",%0A+ ]%0A%0A ❯ tests/unit/senior/20-five-industries/fix-a2.test.ts:45:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/fix-a2.test.ts,title=tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes%2C attempt 2 > still rejects a professional-only work instruction hidden behind a professional statement,line=59,column=27::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/20-five-industries/fix-a2.test.ts:59:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/20-five-industries/fix-a2.test.ts,title=tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes%2C attempt 2 > rejects forbidden advice after an earlier negation in the same clause,line=107,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/20-five-industries/fix-a2.test.ts:107:7%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > English manual search flow: search, open direct links, add with checks, wrong-model warning

## Every failure, one per line

F1. test: tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes, attempt 2 > accepts a professional-only free-text statement that hands the work to a licensed electrician (at tests/unit/senior/20-five-industries/fix-a2.test.ts:45:29): AssertionError: expected [ Array(1) ] to deeply equal []
F2. test: tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes, attempt 2 > still rejects a professional-only work instruction hidden behind a professional statement (at tests/unit/senior/20-five-industries/fix-a2.test.ts:59:27): AssertionError: expected true to be false // Object.is equality
F3. test: tests/unit/senior/20-five-industries/fix-a2.test.ts > senior five-industries fixes, attempt 2 > rejects forbidden advice after an earlier negation in the same clause (at tests/unit/senior/20-five-industries/fix-a2.test.ts:107:7): AssertionError: expected false to be true // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

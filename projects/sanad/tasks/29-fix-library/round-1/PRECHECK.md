# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
{"ts":"2026-12-18T01:08:51.216Z","level":"info","event":"identification.measurement_added","projectId":"7115635c-1955-4877-88ed-42a706ef04a4","measurementId":"f735a05e-0c5b-41ff-9c10-9786656aa71f","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-18T01:08:51.219Z","level":"info","event":"identification.measurement_added","projectId":"7115635c-1955-4877-88ed-42a706ef04a4","measurementId":"7180ac43-dff8-4d3d-a2d8-170d406e5329","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the metre unit from a value ending in m
{"ts":"2026-12-18T01:08:53.285Z","level":"info","event":"identification.measurement_added","projectId":"31ed8a47-701b-4031-b309-30ce44366f67","measurementId":"5744b423-3604-4dd6-8496-78ba65017e7f","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps uppercase M as the nominal thread unit in a value
{"ts":"2026-12-18T01:08:55.556Z","level":"info","event":"identification.measurement_added","projectId":"f572760b-afac-496d-b253-ddc6cc967cf4","measurementId":"6773adbc-66c1-4826-b707-cfb1aa9206d8","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > keeps the kilo prefix for a value written with an Arabic kilovolt unit
{"ts":"2026-12-18T01:08:57.004Z","level":"info","event":"identification.measurement_added","projectId":"552d12f5-336c-40af-97eb-09efb09246c3","measurementId":"5337570c-b275-49b1-b00a-8e6ab7c060d2","source":"user"}

 ✓ tests/unit/db/lock.test.ts (2 tests) 5535ms
   ✓ PGlite lockfile and client lifecycle (2)
     ✓ opens PGlite in a DATA_DIR containing spaces and retries cleanly after a failed open 5518ms
 ✓ tests/unit/claims/units.test.ts (5 tests) 5ms
 ✓ tests/unit/uploads/sniff.test.ts (3 tests) 25ms
 ✓ tests/unit/senior/62-lesson-media/starter-lessons.test.ts (3 tests) 150ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value
{"ts":"2026-12-18T01:08:58.748Z","level":"info","event":"identification.measurement_added","projectId":"e799a6f9-d785-4b98-8029-6efa315dfa66","measurementId":"66d3b962-d974-41ae-afb7-ed6f90fbe171","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round3.test.ts (8 tests) 31097ms
   ✓ identification measurement extraction round 3 edge cases (8)
     ✓ keeps the prefix for required Arabic prefixed units written after the number 5111ms
     ✓ keeps the Arabic kilo prefix when a non-breaking space separates the words 3813ms
     ✓ keeps the Arabic kilo prefix when extra spaces separate the words 3866ms
     ✓ infers the metre unit from a value written as metres 3838ms
     ✓ does not infer a trailing m from inside a longer word 3962ms
     ✓ infers mm2, m3/h and Nm when the unit is attached to the number 2974ms
     ✓ keeps uppercase M as the nominal thread unit in a value 4339ms
     ✓ normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value 3192ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 19ms
 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 81ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 34ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 59ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 6ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 7ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 55ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-18T01:09:00.010Z","level":"info","event":"identification.measurement_added","projectId":"95dff7a6-a8c4-4dd7-946f-1f8975bd7d43","measurementId":"357d29e7-15a5-401e-be2b-524e551cd8c2","source":"user"}

 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 42ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 6ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 21ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 79ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 21ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 21ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-18T01:09:03.451Z","level":"info","event":"identification.measurement_added","projectId":"d45cb338-7738-4b2d-a90b-8a35bb58604a","measurementId":"2c29a6f5-0dd4-401a-a9a1-c948f0d4e920","source":"user"}

 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 11631ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 5469ms
     ✓ keeps a fix and another project use when the source project is deleted 3024ms
     ✓ lets another user read the fix but not the source project 3136ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 3573ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 3571ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-18T01:09:05.319Z","level":"info","event":"identification.measurement_added","projectId":"ea2abdce-ae80-453a-83f9-d59475928cdf","measurementId":"057696a2-a249-41b7-9669-49152524fdac","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-18T01:09:06.840Z","level":"info","event":"identification.measurement_added","projectId":"d9bd5a14-6a7f-40c5-9f4f-cd2bd651892b","measurementId":"9cd64e50-ea2a-49c1-a4b6-b82ad7c1a632","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 21203ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 4306ms
     ✓ infers the metre unit from a value ending in m 3343ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 3719ms
     ✓ infers the square millimetre unit written as mm2 in the value 3008ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 3439ms
     ✓ infers cubic metres per hour written as m³/h in the value 1867ms
     ✓ infers the torque unit written as Nm in the value 1520ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > still finds a fix for a real fault described with a negation
AssertionError: expected null to match object { …(2) }

- Expected:
{
  "fixId": "2eef6944-a853-4049-9865-a1be1332041e",
  "label": "same_model",
}

+ Received:
null

 ❯ tests/unit/senior/29-fix-library/fix-a3.test.ts:81:51
     79|     });
     80|     const ctx = await makeReuseContext(db, userB, projectId);
     81|     expect(await findReusableFix(ctx, projectId)).toMatchObject({
       |                                                   ^
     82|       fixId,
     83|       label: 'same_model',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > still finds an Arabic fix for a real fault described with a negation
AssertionError: expected null to match object { …(2) }

- Expected:
{
  "fixId": "24f84e17-ac28-4a59-b4fe-2ddbeb3683a7",
  "label": "same_model",
}

+ Received:
null

 ❯ tests/unit/senior/29-fix-library/fix-a3.test.ts:108:51
    106|     });
    107|     const ctx = await makeReuseContext(db, userB, projectId, { locale:…
    108|     expect(await findReusableFix(ctx, projectId)).toMatchObject({
       |                                                   ^
    109|       fixId,
    110|       label: 'same_model',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > does not corrupt a longer word when removing a short fact quote
AssertionError: expected 'Ask  to check the quty of the seal.' to contain 'quality'

Expected: "quality"
Received: "Ask  to check the quty of the seal."

 ❯ tests/unit/senior/29-fix-library/fix-a3.test.ts:139:18
    137|       rows[0]?.content as unknown as { overview: { goal: string } }
    138|     ).overview.goal;
    139|     expect(goal).toContain('quality');
       |                  ^
    140|     expect(goal).not.toMatch(//bali/b/i);
    141|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed | 159 passed (160)
      Tests  3 failed | 1641 passed (1644)
   Start at  00:59:25
   Duration  581.55s (tests 93%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fix-a3.test.ts,title=tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > still finds a fix for a real fault described with a negation,line=81,column=51::AssertionError: expected null to match object { …(2) }%0A%0A- Expected:%0A{%0A  "fixId": "2eef6944-a853-4049-9865-a1be1332041e",%0A  "label": "same_model",%0A}%0A%0A+ Received:%0Anull%0A%0A ❯ tests/unit/senior/29-fix-library/fix-a3.test.ts:81:51%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fix-a3.test.ts,title=tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > still finds an Arabic fix for a real fault described with a negation,line=108,column=51::AssertionError: expected null to match object { …(2) }%0A%0A- Expected:%0A{%0A  "fixId": "24f84e17-ac28-4a59-b4fe-2ddbeb3683a7",%0A  "label": "same_model",%0A}%0A%0A+ Received:%0Anull%0A%0A ❯ tests/unit/senior/29-fix-library/fix-a3.test.ts:108:51%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fix-a3.test.ts,title=tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > does not corrupt a longer word when removing a short fact quote,line=139,column=18::AssertionError: expected 'Ask  to check the quty of the seal.' to contain 'quality'%0A%0AExpected: "quality"%0AReceived: "Ask  to check the quty of the seal."%0A%0A ❯ tests/unit/senior/29-fix-library/fix-a3.test.ts:139:18%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick

## Every failure, one per line

F1. test: tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > still finds a fix for a real fault described with a negation (at tests/unit/senior/29-fix-library/fix-a3.test.ts:81:51): AssertionError: expected null to match object { …(2) }
F2. test: tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > still finds an Arabic fix for a real fault described with a negation (at tests/unit/senior/29-fix-library/fix-a3.test.ts:108:51): AssertionError: expected null to match object { …(2) }
F3. test: tests/unit/senior/29-fix-library/fix-a3.test.ts > senior fix library attempt 3 fix edge cases > does not corrupt a longer word when removing a short fact quote (at tests/unit/senior/29-fix-library/fix-a3.test.ts:139:18): AssertionError: expected 'Ask  to check the quty of the seal.' to contain 'quality'

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

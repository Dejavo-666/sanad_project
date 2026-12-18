# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps the Arabic kilo prefix when extra spaces separate the words
{"ts":"2026-12-18T00:02:56.828Z","level":"info","event":"identification.measurement_added","projectId":"505033a7-d13d-482e-838d-ee1596420e0e","measurementId":"246dd19c-b185-428b-9760-133e6c092603","source":"user"}

 ✓ tests/unit/senior/14-guide-engine/normalization.regression.test.ts (7 tests) 108ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the metre unit from a value ending in m
{"ts":"2026-12-18T00:03:00.164Z","level":"info","event":"identification.measurement_added","projectId":"0abe7ef9-43b3-4e05-a1c6-1f21826fc209","measurementId":"91b67bf4-c225-4b00-a5d9-37f6ef5812ec","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers the metre unit from a value written as metres
{"ts":"2026-12-18T00:03:01.264Z","level":"info","event":"identification.measurement_added","projectId":"b9c6e1ab-d942-4e7c-bb27-9bff74006312","measurementId":"6d71a753-39bf-47fd-9103-a6210d7ca468","source":"user"}

 ✓ tests/unit/db/migrations.test.ts (3 tests) 15959ms
   ✓ database migrations and seeding (3)
     ✓ applies migrations once and skips all of them on a second run 5625ms
     ✓ refuses to continue when an already-applied migration file is modified 3646ms
     ✓ seeds plans, categories, and manufacturer domains idempotently 6680ms
 ✓ tests/unit/db/lock.test.ts (2 tests) 6474ms
   ✓ PGlite lockfile and client lifecycle (2)
     ✓ opens PGlite in a DATA_DIR containing spaces and retries cleanly after a failed open 6444ms
 ✓ tests/unit/claims/units.test.ts (5 tests) 11ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > keeps the kilo prefix for a value written with an Arabic kilovolt unit
{"ts":"2026-12-18T00:03:05.414Z","level":"info","event":"identification.measurement_added","projectId":"fe74098c-202a-48ec-a4b3-584602eff7d0","measurementId":"a02851b1-68b7-4ac5-9ff2-d298475ef37e","source":"user"}

 ✓ tests/unit/uploads/sniff.test.ts (3 tests) 53ms
 ✓ tests/unit/senior/62-lesson-media/starter-lessons.test.ts (3 tests) 164ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 37ms
 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 113ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 82ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 111ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 11ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 65ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 11ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 50ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-18T00:03:08.792Z","level":"info","event":"identification.measurement_added","projectId":"63064825-1677-4138-af9b-2bff6404c02e","measurementId":"3e7a8a2e-ce1b-433d-b032-7e6ca069b2fe","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-18T00:03:08.797Z","level":"info","event":"identification.measurement_added","projectId":"63064825-1677-4138-af9b-2bff6404c02e","measurementId":"744ce549-a451-427c-91e9-f9879e02d2d4","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-18T00:03:08.800Z","level":"info","event":"identification.measurement_added","projectId":"63064825-1677-4138-af9b-2bff6404c02e","measurementId":"2f0755aa-2ba1-47ed-a6c9-272b0fec0388","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-18T00:03:09.531Z","level":"info","event":"identification.measurement_added","projectId":"8971e514-0159-4e08-9847-5154bb20fd2f","measurementId":"15f0e21a-18e4-447c-b7d8-120678d9e117","source":"user"}

 ❯ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests | 2 failed) 202ms
   ❯ senior assistant fix attempt 4 edge checks (4)
     × does not raise gasSmell for a water pipe leaking on a gas appliance 57ms
     × does not raise chemicalContact for protective or generic exposure wording near the connector window 21ms
     ✓ raises chemicalContact for the added exposure connector forms and window 12ms
     ✓ ignores the added possessive and Arabic fire alarm test forms in both detectors 95ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 210ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 9ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 20ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 33ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 36ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 19ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps uppercase M as the nominal thread unit in a value
{"ts":"2026-12-18T00:03:12.938Z","level":"info","event":"identification.measurement_added","projectId":"25b8d1de-e7b2-4918-a803-f027a54fa60d","measurementId":"86f21493-5412-4713-bd59-4dfed1b8c0e6","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-18T00:03:13.428Z","level":"info","event":"identification.measurement_added","projectId":"39b033e3-67e2-4191-ae17-94ca8bcfc88b","measurementId":"aeb9a9f2-3dfd-45a8-bc57-6dcb432f6195","source":"user"}

 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 4768ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 4765ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value
{"ts":"2026-12-18T00:03:16.646Z","level":"info","event":"identification.measurement_added","projectId":"3a931636-8602-4d0d-abc8-ddaba783f2e4","measurementId":"2ad25313-59e8-4330-aa0f-4c40095832a5","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round3.test.ts (8 tests) 35964ms
   ✓ identification measurement extraction round 3 edge cases (8)
     ✓ keeps the prefix for required Arabic prefixed units written after the number 6738ms
     ✓ keeps the Arabic kilo prefix when a non-breaking space separates the words 4910ms
     ✓ keeps the Arabic kilo prefix when extra spaces separate the words 4502ms
     ✓ infers the metre unit from a value written as metres 4432ms
     ✓ does not infer a trailing m from inside a longer word 3887ms
     ✓ infers mm2, m3/h and Nm when the unit is attached to the number 3645ms
     ✓ keeps uppercase M as the nominal thread unit in a value 4140ms
     ✓ normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value 3708ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-18T00:03:16.914Z","level":"info","event":"identification.measurement_added","projectId":"ba334d20-ae98-4731-87b2-ce98a0af1ed3","measurementId":"58a9497a-2082-4f9b-ab8a-b0b63957cc13","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-18T00:03:19.006Z","level":"info","event":"identification.measurement_added","projectId":"f0385bc7-345a-4295-9535-5591c4a99ade","measurementId":"10472698-1bf6-443b-aea9-0de13961cabd","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 29528ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 5951ms
     ✓ infers the metre unit from a value ending in m 4735ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 5247ms
     ✓ infers the square millimetre unit written as mm2 in the value 4118ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 3905ms
     ✓ infers cubic metres per hour written as m³/h in the value 3476ms
     ✓ infers the torque unit written as Nm in the value 2092ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/17-live-assistant/fix-a4.test.ts > senior assistant fix attempt 4 edge checks > does not raise gasSmell for a water pipe leaking on a gas appliance
AssertionError: expected [ 'gasSmell' ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "gasSmell",
+ ]

 ❯ tests/unit/senior/17-live-assistant/fix-a4.test.ts:9:7
      7|     expect(
      8|       detectEmergencyActions('The gas boiler water pipe is leaking.'),
      9|     ).toEqual([]);
       |       ^
     10|   });
     11|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/senior/17-live-assistant/fix-a4.test.ts > senior assistant fix attempt 4 edge checks > does not raise chemicalContact for protective or generic exposure wording near the connector window
AssertionError: expected [ …(3) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "Avoid contact between bleach and your eyes.",
+   "Protect your eyes from bleach splashes.",
+   "Exposure to bleach is harmful to your eyes.",
+ ]

 ❯ tests/unit/senior/17-live-assistant/fix-a4.test.ts:21:21
     19|       (text) => detectEmergencyActions(text).length > 0,
     20|     );
     21|     expect(matched).toEqual([]);
       |                     ^
     22|   });
     23|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 157 passed (158)
      Tests  2 failed | 1636 passed (1638)
   Start at  23:52:09
   Duration  669.82s (tests 93%, import 7%)


::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a4.test.ts,title=tests/unit/senior/17-live-assistant/fix-a4.test.ts > senior assistant fix attempt 4 edge checks > does not raise gasSmell for a water pipe leaking on a gas appliance,line=9,column=7::AssertionError: expected [ 'gasSmell' ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "gasSmell",%0A+ ]%0A%0A ❯ tests/unit/senior/17-live-assistant/fix-a4.test.ts:9:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a4.test.ts,title=tests/unit/senior/17-live-assistant/fix-a4.test.ts > senior assistant fix attempt 4 edge checks > does not raise chemicalContact for protective or generic exposure wording near the connector window,line=21,column=21::AssertionError: expected [ …(3) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "Avoid contact between bleach and your eyes.",%0A+   "Protect your eyes from bleach splashes.",%0A+   "Exposure to bleach is harmful to your eyes.",%0A+ ]%0A%0A ❯ tests/unit/senior/17-li
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/identification.spec.ts > Arabic identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms
  - known: e2e: tests/e2e/manual-search.spec.ts > Arabic manual search shows the nothing-found path plainly with upload and general guidance
  - known: e2e: tests/e2e/manual-search.spec.ts > English manual search flow: search, open direct links, add with checks, wrong-model warning

## Every failure, one per line

F1. test: tests/unit/senior/17-live-assistant/fix-a4.test.ts > senior assistant fix attempt 4 edge checks > does not raise gasSmell for a water pipe leaking on a gas appliance (at tests/unit/senior/17-live-assistant/fix-a4.test.ts:9:7): AssertionError: expected [ 'gasSmell' ] to deeply equal []
F2. test: tests/unit/senior/17-live-assistant/fix-a4.test.ts > senior assistant fix attempt 4 edge checks > does not raise chemicalContact for protective or generic exposure wording near the connector window (at tests/unit/senior/17-live-assistant/fix-a4.test.ts:21:21): AssertionError: expected [ …(3) ] to deeply equal []

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

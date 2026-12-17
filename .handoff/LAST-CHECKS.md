# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 46ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 6ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 40ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 35ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 8ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 23ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T23:14:10.853Z","level":"info","event":"identification.measurement_added","projectId":"9d998e42-3aa3-427c-8c11-5e6509393111","measurementId":"6479372f-06a7-43de-9d2a-ce15a0ca4470","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T23:14:10.856Z","level":"info","event":"identification.measurement_added","projectId":"9d998e42-3aa3-427c-8c11-5e6509393111","measurementId":"fec20a6c-64d0-4a34-a65e-16a2be908907","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T23:14:10.858Z","level":"info","event":"identification.measurement_added","projectId":"9d998e42-3aa3-427c-8c11-5e6509393111","measurementId":"976d032a-5000-4592-919f-8283f9229b6e","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-17T23:14:11.008Z","level":"info","event":"identification.measurement_added","projectId":"c74011ba-7e36-4ab8-9eee-82500d35e448","measurementId":"72a8d7d0-e327-46c8-9317-49bde507a3ce","source":"user"}

 ❯ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests | 3 failed) 153ms
   ❯ senior assistant fix attempt 3 edge checks (3)
     × still raises gasSmell when a location or competing substance word sits between gas and leaking 67ms
     × still raises chemicalContact when no contact connector sits between the substance and the body part 8ms
     × ignores past fire alarm tests in the assistant list and the safety rules, including possessive and Arabic plural forms 65ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 9ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 13ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 33ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 25ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 11ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps uppercase M as the nominal thread unit in a value
{"ts":"2026-12-17T23:14:13.588Z","level":"info","event":"identification.measurement_added","projectId":"6bd1dcfe-9e22-440e-966c-7e842ba12c01","measurementId":"769cc18c-1aca-4a0a-8709-3b88b63877b6","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-17T23:14:13.589Z","level":"info","event":"identification.measurement_added","projectId":"a4e31d07-a3b9-4fe2-83c3-1cc96f8fea60","measurementId":"e52f416f-6d3b-4ffd-b0cd-8a1f63e31e0d","source":"user"}

 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 3448ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 3446ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-17T23:14:15.247Z","level":"info","event":"identification.measurement_added","projectId":"910e2145-ff6b-4439-b666-ad00df6ff2f8","measurementId":"a934b498-33a1-4f70-ab69-8cfaf19beaa5","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value
{"ts":"2026-12-17T23:14:15.398Z","level":"info","event":"identification.measurement_added","projectId":"98c3e741-aa35-4b1a-95c7-4f3afd15ddcf","measurementId":"47e7d3e9-9926-460b-9829-1b0d13991cf4","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round3.test.ts (8 tests) 22239ms
   ✓ identification measurement extraction round 3 edge cases (8)
     ✓ keeps the prefix for required Arabic prefixed units written after the number 4591ms
     ✓ keeps the Arabic kilo prefix when a non-breaking space separates the words 2948ms
     ✓ keeps the Arabic kilo prefix when extra spaces separate the words 3037ms
     ✓ infers the metre unit from a value written as metres 2177ms
     ✓ does not infer a trailing m from inside a longer word 2805ms
     ✓ infers mm2, m3/h and Nm when the unit is attached to the number 2139ms
     ✓ keeps uppercase M as the nominal thread unit in a value 2731ms
     ✓ normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value 1809ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-17T23:14:16.413Z","level":"info","event":"identification.measurement_added","projectId":"2504af21-5e72-466e-b0b3-5e2efefede8e","measurementId":"668f2af0-9116-464e-9ede-51c3105a6629","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 17346ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 3979ms
     ✓ infers the metre unit from a value ending in m 2803ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 2895ms
     ✓ infers the square millimetre unit written as mm2 in the value 2265ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 2581ms
     ✓ infers cubic metres per hour written as m³/h in the value 1657ms
     ✓ infers the torque unit written as Nm in the value 1166ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > still raises gasSmell when a location or competing substance word sits between gas and leaking
AssertionError: expected [ …(4) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "The gas pipe under the sink is leaking.",
+   "The gas water heater is leaking.",
+   "The gas pipe near the sink is leaking.",
+   "أنبوب الغاز تحت الحوض فيه تسريب.",
+ ]

 ❯ tests/unit/senior/17-live-assistant/fix-a3.test.ts:16:20
     14|       (text) => !detectEmergencyActions(text).includes('gasSmell'),
     15|     );
     16|     expect(missed).toEqual([]);
       |                    ^
     17|   });
     18|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > still raises chemicalContact when no contact connector sits between the substance and the body part
AssertionError: expected [ …(3) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "My eyes were exposed to bleach.",
+   "My eye hurts after bleach splashed in it.",
+   "تعرضت عيني للكلور.",
+ ]

 ❯ tests/unit/senior/17-live-assistant/fix-a3.test.ts:28:20
     26|       (text) => !detectEmergencyActions(text).includes('chemicalContac…
     27|     );
     28|     expect(missed).toEqual([]);
       |                    ^
     29|   });
     30|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > ignores past fire alarm tests in the assistant list and the safety rules, including possessive and Arabic plural forms
AssertionError: expected [ …(3) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "assistant: We tested our fire alarm today. -> fire",
+   "rules: We tested our fire alarm today.",
+   "rules: اختبرنا جرس الحريق أمس.",
+ ]

 ❯ tests/unit/senior/17-live-assistant/fix-a3.test.ts:47:22
     45|       }
     46|     }
     47|     expect(problems).toEqual([]);
       |                      ^
     48|   });
     49| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed | 156 passed (157)
      Tests  3 failed | 1631 passed (1634)
   Start at  23:07:27
   Duration  409.17s (tests 92%, import 7%, transform 1%)


::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a3.test.ts,title=tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > still raises gasSmell when a location or competing substance word sits between gas and leaking,line=16,column=20::AssertionError: expected [ …(4) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "The gas pipe under the sink is leaking.",%0A+   "The gas water heater is leaking.",%0A+   "The gas pipe near the sink is leaking.",%0A+   "أنبوب الغاز تحت الحوض فيه تسريب.",%0A+ ]%0A%0A ❯ te

::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a3.test.ts,title=tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > still raises chemicalContact when no contact connector sits between the substance and the body part,line=28,column=20::AssertionError: expected [ …(3) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "My eyes were exposed to bleach.",%0A+   "My eye hurts after bleach splashed in it.",%0A+   "تعرضت عيني للكلور.",%0A+ ]%0A%0A ❯ tests/unit/senior/17-live-assistant/fix-a3.test.ts:28:20%0

::error file=projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a3.test.ts,title=tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > ignores past fire alarm tests in the assistant list and the safety rules%2C including possessive and Arabic plural forms,line=47,column=22::AssertionError: expected [ …(3) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "assistant: We tested our fire alarm today. -> fire",%0A+   "rules: We tested our fire alarm today.",%0A+   "rules: اختبرنا جرس الحريق أمس.",%0A+ ]%0A%0A ❯ tests/uni
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > Arabic manual search shows the nothing-found path plainly with upload and general guidance

## Every failure, one per line

F1. test: tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > still raises gasSmell when a location or competing substance word sits between gas and leaking (at tests/unit/senior/17-live-assistant/fix-a3.test.ts:16:20): AssertionError: expected [ …(4) ] to deeply equal []
F2. test: tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > still raises chemicalContact when no contact connector sits between the substance and the body part (at tests/unit/senior/17-live-assistant/fix-a3.test.ts:28:20): AssertionError: expected [ …(3) ] to deeply equal []
F3. test: tests/unit/senior/17-live-assistant/fix-a3.test.ts > senior assistant fix attempt 3 edge checks > ignores past fire alarm tests in the assistant list and the safety rules, including possessive and Arabic plural forms (at tests/unit/senior/17-live-assistant/fix-a3.test.ts:47:22): AssertionError: expected [ …(3) ] to deeply equal []

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

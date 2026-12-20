# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-18T16:44:44.906Z","level":"info","event":"identification.measurement_added","projectId":"a7256a95-8035-4835-a3d9-89e302aaeda0","measurementId":"c7873534-f6c9-4102-8209-bbcc0291e83d","source":"user"}

 ✓ tests/unit/assistant/emergency-false-alarms.test.ts (4 tests) 250ms
 ✓ tests/unit/senior/62-lesson-media/starter-lessons.test.ts (3 tests) 147ms
 ✓ tests/unit/senior/20-five-industries/fix-a2.test.ts (3 tests) 105ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-18T16:44:47.158Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-18T16:44:47.166Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-18T16:44:47.169Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/uploads/storage.test.ts (3 tests) 19ms
 ✓ tests/unit/senior/19-irrigation/fix-a3.test.ts (4 tests) 39ms
 ✓ tests/unit/senior/19-irrigation/fix-a4.test.ts (4 tests) 57ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-18T16:44:48.138Z","level":"info","event":"identification.measurement_added","projectId":"661ceba2-4842-4ff5-91cf-5e4bd8d7a73a","measurementId":"2b1be95e-da57-4c6d-8503-2716b3fde616","source":"user"}

 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 77ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T16:44:50.274Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T16:44:50.283Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T16:44:50.285Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-18T16:44:51.589Z","level":"info","event":"identification.measurement_added","projectId":"834d10ae-e937-4640-831a-bcb18be74790","measurementId":"dd38a109-f962-44bf-ae3a-8122b9e72f00","source":"user"}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T16:44:54.185Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T16:44:54.197Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T16:44:54.200Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 19201ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 5082ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 3615ms
     ✓ removes a two-word quote written with extra spaces or a line break 3466ms
     ✓ removes a quote across a line break 3116ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 3920ms
stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-18T16:44:54.447Z","level":"warn","event":"farm.safety_assess_failed","projectId":"29e8bc8e-22af-44a0-89b8-0eeae1c4c598","reason":"unknown"}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 4613ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 4611ms
 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 12442ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 4757ms
     ✓ keeps a fix and another project use when the source project is deleted 3641ms
     ✓ lets another user read the fix but not the source project 4043ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 30ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 48ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 9ms
 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 22ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-18T16:44:54.996Z","level":"info","event":"identification.measurement_added","projectId":"8f392145-e65d-456b-853d-945f72c34c35","measurementId":"a803d199-a9fb-428d-94b1-74610c05e73c","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 26040ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 4619ms
     ✓ infers the metre unit from a value ending in m 4066ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 3576ms
     ✓ infers the square millimetre unit written as mm2 in the value 3686ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 3232ms
     ✓ infers cubic metres per hour written as m³/h in the value 3451ms
     ✓ infers the torque unit written as Nm in the value 3404ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 8ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 42ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 31ms
 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 36ms
 ✓ tests/unit/fixes/negation.test.ts (6 tests) 16ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 6ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 17ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 96ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 25ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 27ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 14ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 73ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 2476ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 2474ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/21-academy-full/fix-a2.test.ts > senior academy fix attempt 2 edge cases > rejects gas practicals that turn the gas valve or heater on
AssertionError: expected [ 'turn the gas valve on', …(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "turn the gas valve on",
+   "switch the gas heater on",
+ ]

 ❯ tests/unit/senior/21-academy-full/fix-a2.test.ts:274:22
    272|       }
    273|     }
    274|     expect(accepted).toEqual([]);
       |                      ^
    275|   });
    276|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/senior/21-academy-full/fix-a2.test.ts > senior academy fix attempt 2 edge cases > accepts observe-only gas wording that starts or stays open before a gas word
AssertionError: expected [ …(2) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "start observation at gas meter",
+   "open cupboard beside gas valve",
+ ]

 ❯ tests/unit/senior/21-academy-full/fix-a2.test.ts:308:22
    306|       }
    307|     }
    308|     expect(rejected).toEqual([]);
       |                      ^
    309|   });
    310|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 211 passed (212)
      Tests  2 failed | 2035 passed (2037)
   Start at  16:33:53
   Duration  665.42s (tests 92%, import 7%)


::error file=projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts,title=tests/unit/senior/21-academy-full/fix-a2.test.ts > senior academy fix attempt 2 edge cases > rejects gas practicals that turn the gas valve or heater on,line=274,column=22::AssertionError: expected [ 'turn the gas valve on', …(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "turn the gas valve on",%0A+   "switch the gas heater on",%0A+ ]%0A%0A ❯ tests/unit/senior/21-academy-full/fix-a2.test.ts:274:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts,title=tests/unit/senior/21-academy-full/fix-a2.test.ts > senior academy fix attempt 2 edge cases > accepts observe-only gas wording that starts or stays open before a gas word,line=308,column=22::AssertionError: expected [ …(2) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "start observation at gas meter",%0A+   "open cupboard beside gas valve",%0A+ ]%0A%0A ❯ tests/unit/senior/21-academy-full/fix-a2.test.ts:308:22%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed

## Every failure, one per line

F1. test: tests/unit/senior/21-academy-full/fix-a2.test.ts > senior academy fix attempt 2 edge cases > rejects gas practicals that turn the gas valve or heater on (at tests/unit/senior/21-academy-full/fix-a2.test.ts:274:22): AssertionError: expected [ 'turn the gas valve on', …(1) ] to deeply equal []
F2. test: tests/unit/senior/21-academy-full/fix-a2.test.ts > senior academy fix attempt 2 edge cases > accepts observe-only gas wording that starts or stays open before a gas word (at tests/unit/senior/21-academy-full/fix-a2.test.ts:308:22): AssertionError: expected [ …(2) ] to deeply equal []

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

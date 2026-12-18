# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-18T15:44:27.774Z","level":"info","event":"identification.measurement_added","projectId":"850280ec-8e53-4015-9ab4-78db9412197a","measurementId":"5be5470a-8d19-4cd0-8238-ec0ce098c5fc","source":"user"}

 ✓ tests/unit/assistant/emergency-false-alarms.test.ts (4 tests) 180ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-18T15:44:28.972Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-18T15:44:28.978Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-18T15:44:28.980Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/senior/62-lesson-media/starter-lessons.test.ts (3 tests) 153ms
 ✓ tests/unit/senior/20-five-industries/fix-a2.test.ts (3 tests) 88ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-18T15:44:30.653Z","level":"info","event":"identification.measurement_added","projectId":"29288240-590c-4ff4-9ce5-96d3483156d1","measurementId":"c09d714c-e422-45cb-9fe8-5e79a5f0b279","source":"user"}

 ✓ tests/unit/uploads/storage.test.ts (3 tests) 15ms
 ✓ tests/unit/senior/19-irrigation/fix-a3.test.ts (4 tests) 37ms
 ✓ tests/unit/senior/19-irrigation/fix-a4.test.ts (4 tests) 52ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T15:44:31.715Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T15:44:31.722Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-18T15:44:31.724Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 97ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-18T15:44:33.421Z","level":"info","event":"identification.measurement_added","projectId":"cbfb1661-0980-4071-a69f-9ab0ece6ea4d","measurementId":"b76da636-b443-47e3-889d-55c46ce539e9","source":"user"}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T15:44:34.617Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T15:44:34.626Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-18T15:44:34.629Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 15146ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 4109ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 2740ms
     ✓ removes a two-word quote written with extra spaces or a line break 2643ms
     ✓ removes a quote across a line break 2744ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 2909ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 51ms
 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 9261ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 4103ms
     ✓ keeps a fix and another project use when the source project is deleted 2700ms
     ✓ lets another user read the fix but not the source project 2457ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 74ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 19ms
 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 21ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 18ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 40ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-18T15:44:36.328Z","level":"info","event":"identification.measurement_added","projectId":"5ad8cfed-6675-4469-829d-48b9a35d28da","measurementId":"e5497131-1ad2-48a3-ad31-97c275370af9","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 20993ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 4011ms
     ✓ infers the metre unit from a value ending in m 3126ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 2717ms
     ✓ infers the square millimetre unit written as mm2 in the value 2584ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 2879ms
     ✓ infers cubic metres per hour written as m³/h in the value 2767ms
     ✓ infers the torque unit written as Nm in the value 2906ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 23ms
 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 24ms
stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-18T15:44:37.123Z","level":"warn","event":"farm.safety_assess_failed","projectId":"3e6123c2-b22d-4e06-96de-8e813dc6e40c","reason":"unknown"}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 3793ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 3791ms
 ✓ tests/unit/fixes/negation.test.ts (6 tests) 15ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 5ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 26ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 119ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 21ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 12ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 130ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 16ms
 ❯ tests/unit/senior/23-regional/fix-a2.test.ts (2 tests | 2 failed) 11ms
   ❯ senior translation number check regressions after fix attempt 2 (2)
     × keeps the sign of a negative number after a word 8ms
     × rejects a translation that drops the minus sign from a negative value 2ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 1942ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 1940ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/23-regional/fix-a2.test.ts > senior translation number check regressions after fix attempt 2 > keeps the sign of a negative number after a word
AssertionError: expected [ '5' ] to deeply equal [ '-5' ]

- Expected
+ Received

  [
-   "-5",
+   "5",
  ]

 ❯ tests/unit/senior/23-regional/fix-a2.test.ts:9:68
      7| describe('senior translation number check regressions after fix attemp…
      8|   it('keeps the sign of a negative number after a word', () => {
      9|     expect(extractTranslationNumbers('Keep the freezer at -5°C.')).toE…
       |                                                                    ^
     10|       '-5',
     11|     ]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/senior/23-regional/fix-a2.test.ts > senior translation number check regressions after fix attempt 2 > rejects a translation that drops the minus sign from a negative value
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/23-regional/fix-a2.test.ts:26:7
     24|         'احفظ المجمد عند 5 درجة مئوية.',
     25|       ).ok,
     26|     ).toBe(false);
       |       ^
     27|   });
     28| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 214 passed (215)
      Tests  2 failed | 2070 passed (2072)
   Start at  15:34:55
   Duration  584.79s (tests 92%, import 8%, transform 1%)


::error file=projects/sanad/product/tests/unit/senior/23-regional/fix-a2.test.ts,title=tests/unit/senior/23-regional/fix-a2.test.ts > senior translation number check regressions after fix attempt 2 > keeps the sign of a negative number after a word,line=9,column=68::AssertionError: expected [ '5' ] to deeply equal [ '-5' ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A-   "-5",%0A+   "5",%0A  ]%0A%0A ❯ tests/unit/senior/23-regional/fix-a2.test.ts:9:68%0A%0A

::error file=projects/sanad/product/tests/unit/senior/23-regional/fix-a2.test.ts,title=tests/unit/senior/23-regional/fix-a2.test.ts > senior translation number check regressions after fix attempt 2 > rejects a translation that drops the minus sign from a negative value,line=26,column=7::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/23-regional/fix-a2.test.ts:26:7%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed

## Every failure, one per line

F1. test: tests/unit/senior/23-regional/fix-a2.test.ts > senior translation number check regressions after fix attempt 2 > keeps the sign of a negative number after a word (at tests/unit/senior/23-regional/fix-a2.test.ts:9:68): AssertionError: expected [ '5' ] to deeply equal [ '-5' ]
F2. test: tests/unit/senior/23-regional/fix-a2.test.ts > senior translation number check regressions after fix attempt 2 > rejects a translation that drops the minus sign from a negative value (at tests/unit/senior/23-regional/fix-a2.test.ts:26:7): AssertionError: expected true to be false // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 68ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 9ms
 ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests | 4 failed) 39ms
   ❯ senior farm fix attempt 2 checks (4)
     × preserves the entered area for an L-shape given width, area and a cut-out length 22ms
     × preserves the entered area for an L-shape given width, area and a cut-out width 3ms
     × flags an explicit grid connection when the text says it is not off-grid 4ms
     × does not treat feminine and attached Arabic off-grid wordings as a grid connection 8ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 56ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 6ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 21ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 5ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 13ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 21ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 15ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-17T22:47:51.713Z","level":"info","event":"identification.measurement_added","projectId":"fe122683-905c-4cbd-bdf5-41f00aa3d3bd","measurementId":"7e70eaa6-0606-4117-a12b-c80f69c331f1","source":"user"}

 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 13ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T22:47:51.995Z","level":"info","event":"identification.measurement_added","projectId":"7042a28f-5382-442b-92a9-fbcdcf9e604a","measurementId":"a295a8c9-2975-49b3-b06c-2edabded97dd","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T22:47:52.006Z","level":"info","event":"identification.measurement_added","projectId":"7042a28f-5382-442b-92a9-fbcdcf9e604a","measurementId":"7af2bf5b-533d-4b58-a61e-e13e6b48523e","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T22:47:52.007Z","level":"info","event":"identification.measurement_added","projectId":"7042a28f-5382-442b-92a9-fbcdcf9e604a","measurementId":"48491d1d-2ca2-470b-beaa-28b5aacf9db7","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-17T22:47:54.151Z","level":"info","event":"identification.measurement_added","projectId":"5baa3eca-fbf3-4f16-99de-f3e469a1f788","measurementId":"b034dc30-313c-4108-8e4c-b48f30bf425f","source":"user"}

 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 2877ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 2875ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps uppercase M as the nominal thread unit in a value
{"ts":"2026-12-17T22:47:54.293Z","level":"info","event":"identification.measurement_added","projectId":"19d30702-a186-4980-bcbc-4bb9889cd1a9","measurementId":"592bf035-68b4-4c3f-8ac2-3d9cfee57b8e","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-17T22:47:55.613Z","level":"info","event":"identification.measurement_added","projectId":"9845f80a-13d6-4534-8674-d1fefdc98003","measurementId":"8fb7f372-c7bf-4733-ade6-a043e1860a37","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value
{"ts":"2026-12-17T22:47:55.805Z","level":"info","event":"identification.measurement_added","projectId":"bc0bc5e5-a9c2-407d-bf1b-d39e8bc454ff","measurementId":"fb173e06-4708-4d26-903b-414c19b3751d","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round3.test.ts (8 tests) 21634ms
   ✓ identification measurement extraction round 3 edge cases (8)
     ✓ keeps the prefix for required Arabic prefixed units written after the number 4585ms
     ✓ keeps the Arabic kilo prefix when a non-breaking space separates the words 2763ms
     ✓ keeps the Arabic kilo prefix when extra spaces separate the words 2794ms
     ✓ infers the metre unit from a value written as metres 2848ms
     ✓ does not infer a trailing m from inside a longer word 2480ms
     ✓ infers mm2, m3/h and Nm when the unit is attached to the number 2364ms
     ✓ keeps uppercase M as the nominal thread unit in a value 2287ms
     ✓ normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value 1511ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-17T22:47:56.885Z","level":"info","event":"identification.measurement_added","projectId":"d9ec4e5d-ebb4-4bb2-aa89-da5e33072f1b","measurementId":"f874defe-13f8-4a37-86ba-8b16f78d22bf","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 16782ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 3878ms
     ✓ infers the metre unit from a value ending in m 2931ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 2627ms
     ✓ infers the square millimetre unit written as mm2 in the value 2173ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 2438ms
     ✓ infers cubic metres per hour written as m³/h in the value 1462ms
     ✓ infers the torque unit written as Nm in the value 1271ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width, area and a cut-out length
AssertionError: expected 1050 to be close to 1000, received difference is 50, but expected 5e-7
 ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:36:32
     34|     expect(design.ok).toBe(true);
     35|     if (!design.ok) return;
     36|     expect(design.land.areaM2).toBeCloseTo(1000, 6);
       |                                ^
     37|   });
     38|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width, area and a cut-out width
AssertionError: expected 958.3333333333333 to be close to 1000, received difference is 41.66666666666674, but expected 5e-7
 ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:51:32
     49|     expect(design.ok).toBe(true);
     50|     if (!design.ok) return;
     51|     expect(design.land.areaM2).toBeCloseTo(1000, 6);
       |                                ^
     52|   });
     53|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > flags an explicit grid connection when the text says it is not off-grid
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:60:42
     58|     expect(design.ok).toBe(true);
     59|     if (!design.ok) return;
     60|     expect(design.inputs.gridConnection).toBe(true);
       |                                          ^
     61|     expect(design.safety.flags).toContain('grid_connection');
     62|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > does not treat feminine and attached Arabic off-grid wordings as a grid connection
AssertionError: expected [ true, true, true ] to deeply equal [ false, false, false ]

- Expected
+ Received

  [
-   false,
-   false,
-   false,
+   true,
+   true,
+   true,
  ]

 ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:76:19
     74|       return design.inputs.gridConnection;
     75|     });
     76|     expect(flags).toEqual([false, false, false]);
       |                   ^
     77|   });
     78| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  1 failed | 154 passed (155)
      Tests  4 failed | 1619 passed (1623)
   Start at  22:41:29
   Duration  386.90s (tests 93%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts,title=tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width%2C area and a cut-out length,line=36,column=32::AssertionError: expected 1050 to be close to 1000, received difference is 50, but expected 5e-7%0A ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:36:32%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts,title=tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width%2C area and a cut-out width,line=51,column=32::AssertionError: expected 958.3333333333333 to be close to 1000, received difference is 41.66666666666674, but expected 5e-7%0A ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:51:32%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts,title=tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > flags an explicit grid connection when the text says it is not off-grid,line=60,column=42::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:60:42%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts,title=tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > does not treat feminine and attached Arabic off-grid wordings as a grid connection,line=76,column=19::AssertionError: expected [ true, true, true ] to deeply equal [ false, false, false ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A-   false,%0A-   false,%0A-   false,%0A+   true,%0A+   true,%0A+   true,%0A  ]%0A%0A ❯ tests/unit/senior/19-irrigation/fix-a2.test.ts:76:19%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick

## Every failure, one per line

F1. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width, area and a cut-out length (at tests/unit/senior/19-irrigation/fix-a2.test.ts:36:32): AssertionError: expected 1050 to be close to 1000, received difference is 50, but expected 5e-7
F2. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width, area and a cut-out width (at tests/unit/senior/19-irrigation/fix-a2.test.ts:51:32): AssertionError: expected 958.3333333333333 to be close to 1000, received difference is 41.66666666666674, but expected 5e-7
F3. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > flags an explicit grid connection when the text says it is not off-grid (at tests/unit/senior/19-irrigation/fix-a2.test.ts:60:42): AssertionError: expected false to be true // Object.is equality
F4. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > does not treat feminine and attached Arabic off-grid wordings as a grid connection (at tests/unit/senior/19-irrigation/fix-a2.test.ts:76:19): AssertionError: expected [ true, true, true ] to deeply equal [ false, false, false ]

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
{"ts":"2026-12-17T23:47:50.426Z","level":"info","event":"identification.measurement_added","projectId":"86596e70-02ac-4b58-9388-f1324de91835","measurementId":"a3fcb41c-0239-49d8-b9ea-1d97ef28377f","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T23:47:50.430Z","level":"info","event":"identification.measurement_added","projectId":"86596e70-02ac-4b58-9388-f1324de91835","measurementId":"d7323b4a-62f1-4e23-bdb8-67d7efc09fa4","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > infers mm2, m3/h and Nm when the unit is attached to the number
{"ts":"2026-12-17T23:47:50.433Z","level":"info","event":"identification.measurement_added","projectId":"86596e70-02ac-4b58-9388-f1324de91835","measurementId":"f1dc5a6e-e154-4d8c-ab27-320dd31c04cf","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-17T23:47:52.053Z","level":"info","event":"identification.measurement_added","projectId":"42543572-a5a3-470b-9701-ab39962a6a93","measurementId":"ada79da0-10fb-465c-b129-32d993b3b0de","source":"user"}

 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 3498ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 3495ms
stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > keeps uppercase M as the nominal thread unit in a value
{"ts":"2026-12-17T23:47:53.174Z","level":"info","event":"identification.measurement_added","projectId":"be1e9fcd-38a9-44b1-a25b-d209ba2a48b1","measurementId":"5539aeb3-e9e8-4054-9b45-40c4433fc9d3","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-17T23:47:54.132Z","level":"info","event":"identification.measurement_added","projectId":"228b2d1d-bb67-4042-8b23-3555ba15a71d","measurementId":"66ee2dfc-9a01-4061-90ad-ff276da85cef","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value
{"ts":"2026-12-17T23:47:54.985Z","level":"info","event":"identification.measurement_added","projectId":"ca911939-35d7-4f7f-bb92-772b612c9b59","measurementId":"d0eb1a39-ba54-4c14-be5f-857f275473cb","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round3.test.ts (8 tests) 27472ms
   ✓ identification measurement extraction round 3 edge cases (8)
     ✓ keeps the prefix for required Arabic prefixed units written after the number 5291ms
     ✓ keeps the Arabic kilo prefix when a non-breaking space separates the words 4273ms
     ✓ keeps the Arabic kilo prefix when extra spaces separate the words 3446ms
     ✓ infers the metre unit from a value written as metres 3428ms
     ✓ does not infer a trailing m from inside a longer word 3462ms
     ✓ infers mm2, m3/h and Nm when the unit is attached to the number 3016ms
     ✓ keeps uppercase M as the nominal thread unit in a value 2742ms
     ✓ normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value 1812ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-17T23:47:55.740Z","level":"info","event":"identification.measurement_added","projectId":"eb545a3c-713e-4d46-8a85-bdfa5667afc2","measurementId":"0dea118b-e17a-43b6-bc02-6c2090bcea90","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 21153ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 4797ms
     ✓ infers the metre unit from a value ending in m 3326ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 3582ms
     ✓ infers the square millimetre unit written as mm2 in the value 2776ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 2984ms
     ✓ infers cubic metres per hour written as m³/h in the value 2077ms
     ✓ infers the torque unit written as Nm in the value 1609ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > keeps the grid connection flag for Arabic wording that is not disconnected from the grid
AssertionError: expected [ false, false, false ] to deeply equal [ true, true, true ]

- Expected
+ Received

  [
-   true,
-   true,
-   true,
+   false,
+   false,
+   false,
  ]

 ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:42:56
     40|       };
     41|     });
     42|     expect(results.map((item) => item.gridConnection)).toEqual([true, …
       |                                                        ^
     43|     expect(results.map((item) => item.hasFlag)).toEqual([true, true, t…
     44|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > treats feminine Arabic no-grid wordings as off-grid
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

 ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:64:56
     62|       };
     63|     });
     64|     expect(results.map((item) => item.gridConnection)).toEqual([false,…
       |                                                        ^
     65|     expect(results.map((item) => item.hasFlag)).toEqual([false, false,…
     66|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > treats "not connected to the main grid" as off-grid
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:74:44
     72|     expect(design.ok).toBe(true);
     73|     if (design.ok) {
     74|       expect(design.inputs.gridConnection).toBe(false);
       |                                            ^
     75|       expect(design.safety.flags).not.toContain('grid_connection');
     76|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > flags "grid connection, not actually off-grid" as a grid connection
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:85:44
     83|     expect(design.ok).toBe(true);
     84|     if (design.ok) {
     85|       expect(design.inputs.gridConnection).toBe(true);
       |                                            ^
     86|       expect(design.safety.flags).toContain('grid_connection');
     87|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  1 failed | 155 passed (156)
      Tests  4 failed | 1623 passed (1627)
   Start at  23:39:44
   Duration  491.54s (tests 93%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a3.test.ts,title=tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > keeps the grid connection flag for Arabic wording that is not disconnected from the grid,line=42,column=56::AssertionError: expected [ false, false, false ] to deeply equal [ true, true, true ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A-   true,%0A-   true,%0A-   true,%0A+   false,%0A+   false,%0A+   false,%0A  ]%0A%0A ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:42:56%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a3.test.ts,title=tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > treats feminine Arabic no-grid wordings as off-grid,line=64,column=56::AssertionError: expected [ true, true, true ] to deeply equal [ false, false, false ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A-   false,%0A-   false,%0A-   false,%0A+   true,%0A+   true,%0A+   true,%0A  ]%0A%0A ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:64:56%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a3.test.ts,title=tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > treats "not connected to the main grid" as off-grid,line=74,column=44::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:74:44%0A%0A

::error file=projects/sanad/product/tests/unit/senior/19-irrigation/fix-a3.test.ts,title=tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > flags "grid connection%2C not actually off-grid" as a grid connection,line=85,column=44::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/19-irrigation/fix-a3.test.ts:85:44%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick

## Every failure, one per line

F1. test: tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > keeps the grid connection flag for Arabic wording that is not disconnected from the grid (at tests/unit/senior/19-irrigation/fix-a3.test.ts:42:56): AssertionError: expected [ false, false, false ] to deeply equal [ true, true, true ]
F2. test: tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > treats feminine Arabic no-grid wordings as off-grid (at tests/unit/senior/19-irrigation/fix-a3.test.ts:64:56): AssertionError: expected [ true, true, true ] to deeply equal [ false, false, false ]
F3. test: tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > treats "not connected to the main grid" as off-grid (at tests/unit/senior/19-irrigation/fix-a3.test.ts:74:44): AssertionError: expected true to be false // Object.is equality
F4. test: tests/unit/senior/19-irrigation/fix-a3.test.ts > senior farm fix attempt 3 checks > flags "grid connection, not actually off-grid" as a grid connection (at tests/unit/senior/19-irrigation/fix-a3.test.ts:85:44): AssertionError: expected false to be true // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

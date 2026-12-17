# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

 FAIL  tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > creates a separate step plan job while another plan job is active
AssertionError: expected '4a921ba8-f83d-4939-894b-84b76b0687e0' not to be '4a921ba8-f83d-4939-894b-84b76b0687e0' // Object.is equality
 ❯ tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:355:35
    353|       options,
    354|     );
    355|     expect(stepRequest.jobId).not.toBe(initial.jobId);
       |                                   ^
    356|     const rows = await db
    357|       .select()

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯

 FAIL  tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses a step illustration job that would exceed eight illustrations for a guide
AssertionError: expected null to match object { code: 'bad_request', status: 400 }

- Expected:
{
  "code": "bad_request",
  "status": 400,
}

+ Received:
null

 ❯ tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:401:19
    399|       ),
    400|     );
    401|     expect(error).toMatchObject({ code: 'bad_request', status: 400 });
       |                   ^
    402|     const rows = await db
    403|       .select()

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯

 FAIL  tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses an illustration job aimed at a non-illustration visual and leaves it unchanged
AssertionError: expected null to match object { code: 'bad_request', status: 400 }

- Expected:
{
  "code": "bad_request",
  "status": 400,
}

+ Received:
null

 ❯ tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:450:19
    448|       ),
    449|     );
    450|     expect(error).toMatchObject({ code: 'bad_request', status: 400 });
       |                   ^
    451|     const [row] = await db
    452|       .select()

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯

 FAIL  tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > keeps allowed numbers supplied in the object form of diagram sources
AssertionError: expected [] to have a length of 1 but got +0

- Expected
+ Received

- 1
+ 0

 ❯ tests/unit/senior/16-visuals/fresh-types.test.ts:41:50
     39|   it('keeps allowed numbers supplied in the object form of diagram sou…
     40|     const allowed = [{ value: 25, unit: 'Nm', source: 'fact' as const …
     41|     expect(normalizeDiagramSources({ allowed })).toHaveLength(1);
       |                                                  ^
     42|     const result = validateDiagramSpec(
     43|       twoNodeFlow('Tighten to 25 Nm'),

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯

 FAIL  tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > treats a full-width Latin unit as the same unit as its NFKC form
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/16-visuals/fresh-types.test.ts:54:69
     52|       { id: 'f1', kind: 'fact' as const, value: 230, unit: 'V' },
     53|     ];
     54|     expect(validateDiagramSpec(dimensionWithUnit('Ｖ'), sources).ok).to…
       |                                                                     ^
     55|   });
     56|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯

 FAIL  tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > ignores a zero-width space inside a unit
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/16-visuals/fresh-types.test.ts:63:7
     61|     expect(
     62|       validateDiagramSpec(dimensionWithUnit('V/u200b'), sources).ok,
     63|     ).toBe(true);
       |       ^
     64|   });
     65|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯

 FAIL  tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file
AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2
 ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57
     50|       const content = readLesson(file);
     51|       const count = pictureCount(content);
     52|       expect(count, path.relative(process.cwd(), file)).toBeGreaterTha…
       |                                                         ^
     53|       expect(count, path.relative(process.cwd(), file)).toBeLessThanOr…
     54|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯


 Test Files  4 failed | 124 passed (128)
      Tests  9 failed | 1365 passed (1374)
   Start at  16:29:51
   Duration  398.20s (tests 94%, import 5%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ …(112) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Lesson must contain 2-6 pictures in all (found 0).",%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",%0A+   "lessons/automotive/au

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fresh-service-jobs.test.ts,title=tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > creates a separate make-all plan job while the initial plan job is still active,line=326,column=27::AssertionError: expected 'cc7e184d-41fa-45d7-a88f-89cd02747f09' not to be 'cc7e184d-41fa-45d7-a88f-89cd02747f09' // Object.is equality%0A ❯ tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:326:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fresh-service-jobs.test.ts,title=tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > creates a separate step plan job while another plan job is active,line=355,column=35::AssertionError: expected '4a921ba8-f83d-4939-894b-84b76b0687e0' not to be '4a921ba8-f83d-4939-894b-84b76b0687e0' // Object.is equality%0A ❯ tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:355:35%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fresh-service-jobs.test.ts,title=tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses a step illustration job that would exceed eight illustrations for a guide,line=401,column=19::AssertionError: expected null to match object { code: 'bad_request', status: 400 }%0A%0A- Expected:%0A{%0A  "code": "bad_request",%0A  "status": 400,%0A}%0A%0A+ Received:%0Anull%0A%0A ❯ tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:401:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fresh-service-jobs.test.ts,title=tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses an illustration job aimed at a non-illustration visual and leaves it unchanged,line=450,column=19::AssertionError: expected null to match object { code: 'bad_request', status: 400 }%0A%0A- Expected:%0A{%0A  "code": "bad_request",%0A  "status": 400,%0A}%0A%0A+ Received:%0Anull%0A%0A ❯ tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:450:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fresh-types.test.ts,title=tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > keeps allowed numbers supplied in the object form of diagram sources,line=41,column=50::AssertionError: expected [] to have a length of 1 but got +0%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 0%0A%0A ❯ tests/unit/senior/16-visuals/fresh-types.test.ts:41:50%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fresh-types.test.ts,title=tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > treats a full-width Latin unit as the same unit as its NFKC form,line=54,column=69::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/16-visuals/fresh-types.test.ts:54:69%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fresh-types.test.ts,title=tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > ignores a zero-width space inside a unit,line=63,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/16-visuals/fresh-types.test.ts:63:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts,title=tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file,line=52,column=57::AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2%0A ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57%0A%0A
````

- `npm run build`: passed

## Every failure, one per line

F1. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > creates a separate make-all plan job while the initial plan job is still active (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:326:27): AssertionError: expected 'cc7e184d-41fa-45d7-a88f-89cd02747f09' not to be 'cc7e184d-41fa-45d7-a88f-89cd02747f09' // Object.is equality
F2. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > creates a separate step plan job while another plan job is active (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:355:35): AssertionError: expected '4a921ba8-f83d-4939-894b-84b76b0687e0' not to be '4a921ba8-f83d-4939-894b-84b76b0687e0' // Object.is equality
F3. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses a step illustration job that would exceed eight illustrations for a guide (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:401:19): AssertionError: expected null to match object { code: 'bad_request', status: 400 }
F4. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses an illustration job aimed at a non-illustration visual and leaves it unchanged (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:450:19): AssertionError: expected null to match object { code: 'bad_request', status: 400 }
F5. test: tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > keeps allowed numbers supplied in the object form of diagram sources (at tests/unit/senior/16-visuals/fresh-types.test.ts:41:50): AssertionError: expected [] to have a length of 1 but got +0
F6. test: tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > treats a full-width Latin unit as the same unit as its NFKC form (at tests/unit/senior/16-visuals/fresh-types.test.ts:54:69): AssertionError: expected false to be true // Object.is equality
F7. test: tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > ignores a zero-width space inside a unit (at tests/unit/senior/16-visuals/fresh-types.test.ts:63:7): AssertionError: expected false to be true // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

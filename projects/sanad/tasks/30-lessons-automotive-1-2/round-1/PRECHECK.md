# Automatic checks, round 1

Run by the workflow before the review. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 test
> vitest run --testTimeout=60000 --hookTimeout=60000 --maxWorkers=4


 RUN  v5.1.2 projects/sanad/product

 ❯ tests/unit/academy/service.test.ts (9 tests | 2 failed) 68917ms
   ❯ academy loader, service, quiz security, and progress isolation (9)
     × loads academy content idempotently without duplicating rows or wiping progress 10198ms
     × recommends unfinished lessons in user interests first, then remaining fields by category order 6145ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/academy/service.test.ts > academy loader, service, quiz security, and progress isolation > loads academy content idempotently without duplicating rows or wiping progress
AssertionError: expected 48 to be 40 // Object.is equality

- Expected
+ Received

- 40
+ 48

 ❯ tests/unit/academy/service.test.ts:71:34
     69|     const beforeContents = await db.select().from(schema.lessonContent…
     70|
     71|     expect(beforeCourses.length).toBe(40);
       |                                  ^
     72|     expect(beforeLessons.length).toBe(120);
     73|     expect(beforeContents.length).toBe(20);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/academy/service.test.ts > academy loader, service, quiz security, and progress isolation > recommends unfinished lessons in user interests first, then remaining fields by category order
AssertionError: expected [ { …(12) }, { …(12) }, …(14) ] to have a length of 8 but got 16

- Expected
+ Received

- 8
+ 16

 ❯ tests/unit/academy/service.test.ts:303:25
    301|
    302|     const autoCourses = await listCourses('automotive', user.id, db);
    303|     expect(autoCourses).toHaveLength(8);
       |                         ^
    304|
    305|     const courseDetail = await getCourseBySlug('auto-l1-basics', user.…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 26 passed (27)
      Tests  2 failed | 169 passed (171)
   Start at  09:34:42
   Duration  192.26s (tests 89%, import 10%, transform 1%)

````

- `npm run build`: passed

RESULT: FAILED

# Automatic checks, round 1

Run by the workflow before the review. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 test
> vitest run --testTimeout=60000 --hookTimeout=60000 --maxWorkers=4


 RUN  v5.1.2 projects/sanad/product

 ❯ tests/unit/academy/service.test.ts (9 tests | 1 failed) 97233ms
   ❯ academy loader, service, quiz security, and progress isolation (9)
     × loads academy content idempotently without duplicating rows or wiping progress 15959ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/academy/service.test.ts > academy loader, service, quiz security, and progress isolation > loads academy content idempotently without duplicating rows or wiping progress
AssertionError: expected 47 to be 40 // Object.is equality

- Expected
+ Received

- 40
+ 47

 ❯ tests/unit/academy/service.test.ts:71:34
     69|     const beforeContents = await db.select().from(schema.lessonContent…
     70|
     71|     expect(beforeCourses.length).toBe(40);
       |                                  ^
     72|     expect(beforeLessons.length).toBe(120);
     73|     expect(beforeContents.length).toBe(20);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 26 passed (27)
      Tests  1 failed | 170 passed (171)
   Start at  09:25:55
   Duration  226.98s (tests 89%, import 10%, transform 1%)

````

- `npm run build`: passed

RESULT: FAILED

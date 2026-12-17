# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
 ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30
     58|     caught = error;
     59|   }
     60|   expect(isAppError(caught)).toBe(true);
       |                              ^
     61|   if (!isAppError(caught)) {
     62|     throw new Error('Expected an AppError.');
 ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:151:19

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯

 FAIL  tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English minutes value instead of reusing the published minutes
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30
     58|     caught = error;
     59|   }
     60|   expect(isAppError(caught)).toBe(true);
       |                              ^
     61|   if (!isAppError(caught)) {
     62|     throw new Error('Expected an AppError.');
 ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:163:19

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯

 FAIL  tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English quiz instead of reusing the published quiz
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30
     58|     caught = error;
     59|   }
     60|   expect(isAppError(caught)).toBe(true);
       |                              ^
     61|   if (!isAppError(caught)) {
     62|     throw new Error('Expected an AppError.');
 ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:175:19

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯

 FAIL  tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English keyPoints list instead of reusing the published key points
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30
     58|     caught = error;
     59|   }
     60|   expect(isAppError(caught)).toBe(true);
       |                              ^
     61|   if (!isAppError(caught)) {
     62|     throw new Error('Expected an AppError.');
 ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:187:19

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯

 FAIL  tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a string exercise safety value instead of dropping the safety list
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30
     58|     caught = error;
     59|   }
     60|   expect(isAppError(caught)).toBe(true);
       |                              ^
     61|   if (!isAppError(caught)) {
     62|     throw new Error('Expected an AppError.');
 ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:200:19

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯

 FAIL  tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a string step number instead of coercing it to step zero
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30
     58|     caught = error;
     59|   }
     60|   expect(isAppError(caught)).toBe(true);
       |                              ^
     61|   if (!isAppError(caught)) {
     62|     throw new Error('Expected an AppError.');
 ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:213:19

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯

 FAIL  tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > allows reordering a diagram block while renaming its heading
AppError: bad_request
 ❯ publishLesson src/modules/lesson-editor/service.ts:2103:11
    2101|   );
    2102|   if (!validation.ok) {
    2103|     throw new AppError('bad_request', 400, {
       |           ^
    2104|       fields: validation.errors,
    2105|       errors: validation.errors,
 ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:282:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯


 Test Files  1 failed | 79 passed (80)
      Tests  10 failed | 859 passed (869)
   Start at  05:24:46
   Duration  865.06s (tests 95%, import 5%)


::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English content object instead of reusing published content,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:115:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English title instead of reusing the published title,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:127:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English intro instead of reusing the published intro,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:139:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English recap instead of reusing the published recap,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:151:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English minutes value instead of reusing the published minutes,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:163:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English quiz instead of reusing the published quiz,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:175:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a null English keyPoints list instead of reusing the published key points,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:187:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a string exercise safety value instead of dropping the safety list,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:200:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > refuses a string step number instead of coercing it to step zero,line=60,column=30::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ captureError tests/unit/senior/63-lesson-editor/round3.edge.test.ts:60:30%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:213:19%0A%0A

::error file=projects/sanad/product/src/modules/lesson-editor/service.ts,title=tests/unit/senior/63-lesson-editor/round3.edge.test.ts > senior lesson editor round 3 normalization follow-up > allows reordering a diagram block while renaming its heading,line=2103,column=11::AppError: bad_request%0A ❯ publishLesson src/modules/lesson-editor/service.ts:2103:11%0A ❯ tests/unit/senior/63-lesson-editor/round3.edge.test.ts:282:20%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { fields: [ { severity: 'error', path: 'en.blocks[3].spec', field: 'en.bl
````

- `npm run build`: passed

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

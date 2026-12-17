# Automatic checks, round 2

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
 ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:101:41
     99|     });
    100|     const result = checkAcademyContent(dir);
    101|     expect(hasForbiddenWarning(result)).toBe(true);
       |                                         ^
    102|   });
    103|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media Arabic forbidden-word edge cases > warns when an Arabic brief uses the dual form of the word for logo
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:111:41
    109|     });
    110|     const result = checkAcademyContent(dir);
    111|     expect(hasForbiddenWarning(result)).toBe(true);
       |                                         ^
    112|   });
    113|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media Arabic forbidden-word edge cases > warns when an Arabic brief uses the dual form of the brand phrase
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:121:41
    119|     });
    120|     const result = checkAcademyContent(dir);
    121|     expect(hasForbiddenWarning(result)).toBe(true);
       |                                         ^
    122|   });
    123|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media English forbidden-word edge cases > warns when a combining grapheme joiner splits the English word for text
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:169:7
    167|           /should not ask.*"text"/i.test(issue.reason),
    168|       ),
    169|     ).toBe(true);
       |       ^
    170|   });
    171|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media picture text length edge cases > rejects a picture brief of 19 emoji characters as shorter than 20 characters
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:208:7
    206|           issue.severity === 'error' && /Picture brief.*20-300/i.test(…
    207|       ),
    208|     ).toBe(true);
       |       ^
    209|   });
    210|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media picture text length edge cases > rejects a picture alt text of 4 emoji characters as shorter than 5 characters
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:222:7
    220|           issue.severity === 'error' && /Picture alt text.*5-150/i.tes…
    221|       ),
    222|     ).toBe(true);
       |       ^
    223|   });
    224|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯

 FAIL  tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media picture text length edge cases > accepts a picture brief of 151 emoji characters as within 20-300 characters
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "lessons/plumbing/fixture-water-awareness.en.json: Picture brief at blocks[2].pictures[0].picture must contain 20-300 characters (found 302).",
+ ]

 ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:233:7
    231|     expect(
    232|       result.issues.map((issue) => `${issue.file}: ${issue.reason}`),
    233|     ).toEqual([]);
       |       ^
    234|     expect(result.ok).toBe(true);
    235|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯


 Test Files  1 failed | 53 passed (54)
      Tests  9 failed | 588 passed (597)
   Start at  20:32:42
   Duration  387.47s (tests 93%, import 6%, transform 1%)


::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media Arabic forbidden-word edge cases > does not warn for an Arabic brief describing a digital device,line=81,column=41::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:81:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media Arabic forbidden-word edge cases > warns when an Arabic brief uses the dual form of the word for number,line=91,column=41::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:91:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media Arabic forbidden-word edge cases > warns when an Arabic brief uses the dual form of the word for text,line=101,column=41::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:101:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media Arabic forbidden-word edge cases > warns when an Arabic brief uses the dual form of the word for logo,line=111,column=41::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:111:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media Arabic forbidden-word edge cases > warns when an Arabic brief uses the dual form of the brand phrase,line=121,column=41::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:121:41%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media English forbidden-word edge cases > warns when a combining grapheme joiner splits the English word for text,line=169,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:169:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media picture text length edge cases > rejects a picture brief of 19 emoji characters as shorter than 20 characters,line=208,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:208:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media picture text length edge cases > rejects a picture alt text of 4 emoji characters as shorter than 5 characters,line=222,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts:222:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts,title=tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts > senior lesson media picture text length edge cases > accepts a picture brief of 151 emoji characters as within 20-300 characters,line=233,column=7::AssertionError: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/plumbing/fixture-water-awareness.en.json: Picture brief at blocks[2].pictures[0].picture must contain 20-300 characters (found 302).",%0A+ ]%0A%0A 
````

- `npm run build`: passed

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

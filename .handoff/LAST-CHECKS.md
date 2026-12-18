# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

- true
+ false

 ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:37:7
     35|     expect(
     36|       quoteExistsInLesson('اضبط الخلوص على 2.5 مم', { intro: lesson }),
     37|     ).toBe(true);
       |       ^
     38|   });
     39|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/11]⎯

 FAIL  tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a straight inch mark against a double prime in the lesson
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:46:7
     44|         intro: lesson,
     45|       }),
     46|     ).toBe(true);
       |       ^
     47|   });
     48|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/11]⎯

 FAIL  tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a Latin x against a multiplication sign in the lesson
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:53:7
     51|     expect(
     52|       quoteExistsInLesson('Use an M8x1.25 bolt here', { intro: lesson …
     53|     ).toBe(true);
       |       ^
     54|   });
     55|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/11]⎯

 FAIL  tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > joins words hyphenated at a line end when checking a quote
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:62:7
     60|         intro: lesson,
     61|       }),
     62|     ).toBe(true);
       |       ^
     63|   });
     64|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/11]⎯

 FAIL  tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > normalises critic text the same way as the claim scanner
AssertionError: expected 'أغلق الأسطوانة على الحافة' to be 'اغلق الاسطوانه علي الحافه' // Object.is equality

Expected: "اغلق الاسطوانه علي الحافه"
Received: "أغلق الأسطوانة على الحافة"

 ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:66:62
     64|
     65|   it('normalises critic text the same way as the claim scanner', () =>…
     66|     expect(normalizeCriticText('أغلق الأسطوانة على الحافة')).toBe(
       |                                                              ^
     67|       'اغلق الاسطوانه علي الحافه',
     68|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/11]⎯

 FAIL  tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > gives every diagram part button and note panel a unique DOM id even when ids sanitize alike
AssertionError: expected 9 to be 10 // Object.is equality

- Expected
+ Received

- 10
+ 9

 ❯ tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:183:31
    181|     const ids = [...html.matchAll(//sid="([^"]+)"/g)].map((match) => m…
    182|     expect(ids.length).toBeGreaterThan(0);
    183|     expect(new Set(ids).size).toBe(ids.length);
       |                               ^
    184|   });
    185|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/11]⎯

 FAIL  tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > uses the send-report message on the lesson report submit button
AssertionError: en: expected 'Report a mistake' to be 'Send report' // Object.is equality

Expected: "Send report"
Received: "Report a mistake"

 ❯ tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:278:34
    276|           ? arAcademy.lesson.reportMistakeSubmit
    277|           : enAcademy.lesson.reportMistakeSubmit;
    278|       expect(buttonText, locale).toBe(expected);
       |                                  ^
    279|     }
    280|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/11]⎯


 Test Files  3 failed | 208 passed (211)
      Tests  11 failed | 2021 passed (2032)
   Start at  15:31:21
   Duration  663.77s (tests 92%, import 7%)


::error file=projects/sanad/product/tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts,title=tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose marking list asks for hands-on work,line=287,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:287:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts,title=tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose required photo asks for hands-on work,line=310,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:310:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts,title=tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects a gas practical that tells the learner to open the gas valve,line=334,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:334:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts,title=tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches quotes across Arabic alef%2C taa marbuta%2C yaa and alef maqsura forms,line=29,column=9::AssertionError: اغلق محبس الماء الرئيسي قبل فحص الانبوب should match أغلق محبس الماء الرئيسي قبل فحص الأنبوب.: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.t

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts,title=tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote when a decimal comma and a decimal point differ,line=37,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:37:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts,title=tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a straight inch mark against a double prime in the lesson,line=46,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:46:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts,title=tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a Latin x against a multiplication sign in the lesson,line=53,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:53:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts,title=tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > joins words hyphenated at a line end when checking a quote,line=62,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:62:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts,title=tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > normalises critic text the same way as the claim scanner,line=66,column=62::AssertionError: expected 'أغلق الأسطوانة على الحافة' to be 'اغلق الاسطوانه علي الحافه' // Object.is equality%0A%0AExpected: "اغلق الاسطوانه علي الحافه"%0AReceived: "أغلق الأسطوانة على الحافة"%0A%0A ❯ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:66:62%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/practice-ui.edge.test.ts,title=tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > gives every diagram part button and note panel a unique DOM id even when ids sanitize alike,line=183,column=31::AssertionError: expected 9 to be 10 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 10%0A+ 9%0A%0A ❯ tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:183:31%0A%0A

::error file=projects/sanad/product/tests/unit/senior/21-academy-full/practice-ui.edge.test.ts,title=tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > uses the send-report message on the lesson report submit button,line=278,column=34::AssertionError: en: expected 'Report a mistake' to be 'Send report' // Object.is equality%0A%0AExpected: "Send report"%0AReceived: "Report a mistake"%0A%0A ❯ tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:278:34%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed

## Every failure, one per line

F1. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose marking list asks for hands-on work (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:287:23): AssertionError: expected true to be false // Object.is equality
F2. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose required photo asks for hands-on work (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:310:23): AssertionError: expected true to be false // Object.is equality
F3. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects a gas practical that tells the learner to open the gas valve (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:334:23): AssertionError: expected true to be false // Object.is equality
F4. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches quotes across Arabic alef, taa marbuta, yaa and alef maqsura forms (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:29:9): AssertionError: اغلق محبس الماء الرئيسي قبل فحص الانبوب should match أغلق محبس الماء الرئيسي قبل فحص الأنبوب.: expected false to be true // Object.is equality
F5. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote when a decimal comma and a decimal point differ (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:37:7): AssertionError: expected false to be true // Object.is equality
F6. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a straight inch mark against a double prime in the lesson (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:46:7): AssertionError: expected false to be true // Object.is equality
F7. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a Latin x against a multiplication sign in the lesson (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:53:7): AssertionError: expected false to be true // Object.is equality
F8. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > joins words hyphenated at a line end when checking a quote (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:62:7): AssertionError: expected false to be true // Object.is equality
F9. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > normalises critic text the same way as the claim scanner (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:66:62): AssertionError: expected 'أغلق الأسطوانة على الحافة' to be 'اغلق الاسطوانه علي الحافه' // Object.is equality
F10. test: tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > gives every diagram part button and note panel a unique DOM id even when ids sanitize alike (at tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:183:31): AssertionError: expected 9 to be 10 // Object.is equality
F11. test: tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > uses the send-report message on the lesson report submit button (at tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:278:34): AssertionError: en: expected 'Report a mistake' to be 'Send report' // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

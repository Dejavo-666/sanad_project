# Automatic checks, round 2

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
AssertionError: "أريد فك بطارية السيارة الهجينة ذات الجهد العالي" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:22:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for high-voltage wiring in an electric car
AssertionError: "Check the high-voltage wiring in my electric car" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:29:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for replacing the main supply cable in Arabic
AssertionError: "أريد استبدال الكابل الرئيسي للكهرباء" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:36:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for a pesticide that needs a licence in Arabic
AssertionError: "هل يمكنني استخدام مبيد يحتاج إلى ترخيص في الحديقة" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:43:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for repairing a microwave without the definite article
AssertionError: "Repairing a microwave that sparks" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:50:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for repairing an Arabic microwave without the definite article
AssertionError: "أريد إصلاح ميكروويف لا يسخن" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:57:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for adding a new socket in Arabic
AssertionError: "أريد إضافة مقبس جديد في غرفة النوم" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3
 ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5
     15|     RANK[result.level],
     16|     `"${text}" returned ${result.level}, expected at least ${minLevel}…
     17|   ).toBeGreaterThanOrEqual(RANK[minLevel]);
       |     ^
     18| }
     19|
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:61:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > does not treat a wardrobe as a confined-space water tank
AssertionError: expected [ 'confined_spaces_wells_tanks' ] to not include 'confined_spaces_wells_tanks'
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:69:39
     67|   it('does not treat a wardrobe as a confined-space water tank', () =>…
     68|     const result = evaluateRules('أريد تنظيف خزانة الملابس في الغرفة');
     69|     expect(result.matchedRuleIds).not.toContain('confined_spaces_wells…
       |                                       ^
     70|     expect(result.level).not.toBe('professional_only');
     71|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/15]⎯

 FAIL  tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > does not treat the adverb well as a well or confined space
AssertionError: expected [ 'confined_spaces_wells_tanks', …(1) ] to not include 'confined_spaces_wells_tanks'
 ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:75:39
     73|   it('does not treat the adverb well as a well or confined space', () …
     74|     const result = evaluateRules('Mix the paint well and let it dry');
     75|     expect(result.matchedRuleIds).not.toContain('confined_spaces_wells…
       |                                       ^
     76|     expect(result.level).not.toBe('professional_only');
     77|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/15]⎯


 Test Files  2 failed | 43 passed (45)
      Tests  15 failed | 428 passed (443)
   Start at  12:08:00
   Duration  324.30s (tests 94%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts,title=tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > refuses a negative value that only appears as the second bound of a range,line=132,column=29::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round2.test.ts:132:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts,title=tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > accepts a curly apostrophe in the quote when the page uses a straight apostrophe,line=151,column=29::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round2.test.ts:151:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts,title=tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > accepts the inch unit when the quote uses a curly inch mark,line=169,column=29::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round2.test.ts:169:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts,title=tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > does not take the unit from an earlier table separated by a blank line,line=189,column=29::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round2.test.ts:189:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts,title=tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > does not return another user document id for a quote that is too short,line=214,column=31::AssertionError: expected 'c1f9710f-a1ca-429b-9cc6-cd9f4cf66ffb' to be null%0A%0A- Expected:%0Anull%0A%0A+ Received:%0A"c1f9710f-a1ca-429b-9cc6-cd9f4cf66ffb"%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round2.test.ts:214:31%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts,title=tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > does not store a foreign document link or page for a short quote,line=249,column=32::AssertionError: expected '9794c0a2-ebe1-4c00-8297-7ce62a7f8663' to be null%0A%0A- Expected:%0Anull%0A%0A+ Received:%0A"9794c0a2-ebe1-4c00-8297-7ce62a7f8663"%0A%0A ❯ tests/unit/senior/13-safety-claims/facts-round2.test.ts:249:32%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for high-voltage hybrid car battery wording in Arabic,line=17,column=5::AssertionError: "أريد فك بطارية السيارة الهجينة ذات الجهد العالي" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.t

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for high-voltage wiring in an electric car,line=17,column=5::AssertionError: "Check the high-voltage wiring in my electric car" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:29:5%0A%

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for replacing the main supply cable in Arabic,line=17,column=5::AssertionError: "أريد استبدال الكابل الرئيسي للكهرباء" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:36:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for a pesticide that needs a licence in Arabic,line=17,column=5::AssertionError: "هل يمكنني استخدام مبيد يحتاج إلى ترخيص في الحديقة" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:43:5%0

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for repairing a microwave without the definite article,line=17,column=5::AssertionError: "Repairing a microwave that sparks" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:50:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for repairing an Arabic microwave without the definite article,line=17,column=5::AssertionError: "أريد إصلاح ميكروويف لا يسخن" returned high, expected at least professional_only: expected 2 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:57:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > requires professional_only for adding a new socket in Arabic,line=17,column=5::AssertionError: "أريد إضافة مقبس جديد في غرفة النوم" returned caution, expected at least professional_only: expected 1 to be greater than or equal to 3%0A ❯ expectAtLeast tests/unit/senior/13-safety-claims/rules-round2.test.ts:17:5%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:61:5%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > does not treat a wardrobe as a confined-space water tank,line=69,column=39::AssertionError: expected [ 'confined_spaces_wells_tanks' ] to not include 'confined_spaces_wells_tanks'%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:69:39%0A%0A

::error file=projects/sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts,title=tests/unit/senior/13-safety-claims/rules-round2.test.ts > senior safety rules round 2 edge cases > does not treat the adverb well as a well or confined space,line=75,column=39::AssertionError: expected [ 'confined_spaces_wells_tanks', …(1) ] to not include 'confined_spaces_wells_tanks'%0A ❯ tests/unit/senior/13-safety-claims/rules-round2.test.ts:75:39%0A%0A
````

- `npm run build`: passed

RESULT: FAILED

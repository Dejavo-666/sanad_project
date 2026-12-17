# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/12]⎯

 FAIL  tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > never includes a personal name joined to a model code with punctuation in one search term
AssertionError: expected 'Layla-Ali-WAN2828 Washing machine ser…' not to contain 'Layla'

- Expected
+ Received

- Layla
+ Layla-Ali-WAN2828 Washing machine service manual
+ Layla-Ali-WAN2828 Washing machine installation manual
+ Layla-Ali-WAN2828 Washing machine parts catalogue service bulletin

 ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:107:24
    105|     const joined = queries.join('/n');
    106|
    107|     expect(joined).not.toContain('Layla');
       |                        ^
    108|     expect(joined).not.toContain('Ali');
    109|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/12]⎯

 FAIL  tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > never includes a phone number from search terms
AssertionError: expected '+962 79 123 4567 service manual/n+962…' not to contain '962'

- Expected
+ Received

- 962
+ +962 79 123 4567 service manual
+ +962 79 123 4567 installation manual
+ +962 79 123 4567 parts catalogue service bulletin

 ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:122:24
    120|     const joined = queries.join('/n');
    121|
    122|     expect(joined).not.toContain('962');
       |                        ^
    123|     expect(joined).not.toContain('4567');
    124|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/12]⎯

 FAIL  tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer when the document writes alef without hamza
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:132:7
    130|         { publisher: 'ال جي', title: null, models: [] },
    131|       ),
    132|     ).toBe(true);
       |       ^
    133|   });
    134|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/12]⎯

 FAIL  tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer when the document writes alef maqsura instead of yaa
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:141:7
    139|         { publisher: 'هيتاشى', title: null, models: [] },
    140|       ),
    141|     ).toBe(true);
       |       ^
    142|   });
    143|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/12]⎯

 FAIL  tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer when the document writes haa instead of taa marbuta
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:150:7
    148|         { publisher: 'مؤسسه النور', title: null, models: [] },
    149|       ),
    150|     ).toBe(true);
       |       ^
    151|   });
    152|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/12]⎯

 FAIL  tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer written with a zero-width space inside the name
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:159:7
    157|         { publisher: 'بو/u200bش', title: null, models: [] },
    158|       ),
    159|     ).toBe(true);
       |       ^
    160|   });
    161| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/12]⎯


 Test Files  2 failed | 55 passed (57)
      Tests  12 failed | 564 passed (576)
   Start at  21:48:06
   Duration  372.41s (tests 93%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-service.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-service.test.ts > manual search round 2 service hardening > returns the stored result for the current product even when 21 newer results exist for other products,line=187,column=33::AssertionError: expected undefined to be 'Matching product result' // Object.is equality%0A%0A- Expected:%0A"Matching product result"%0A%0A+ Received:%0Aundefined%0A%0A ❯ tests/unit/senior/12-manual-search/hardening-round2-service.test.ts:187:33%0A%0A

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > removes an English street address whose suffix abbreviation has no period,line=33,column=24::AssertionError: expected 'Bosch WAN28281GB 44 Main St Washing m…' not to contain 'Main'%0A%0A- Expected%0A+ Received%0A%0A- Main%0A+ Bosch WAN28281GB 44 Main St Washing machine service manual%0A+ Bosch WAN28281GB 44 Main St Washing machine installation manual%0A+ Bosch WAN28281

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > removes an English street address whose suffix is Drive,line=48,column=24::AssertionError: expected 'Bosch WAN28281GB 12 Oak Drive Washing…' not to contain 'Oak'%0A%0A- Expected%0A+ Received%0A%0A- Oak%0A+ Bosch WAN28281GB 12 Oak Drive Washing machine service manual%0A+ Bosch WAN28281GB 12 Oak Drive Washing machine installation manual%0A+ Bosch WAN28281GB 12 Oak Drive 

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > removes a postal box address,line=63,column=24::AssertionError: expected 'Bosch WAN28281GB P.O. Box 1234 Washin…' not to contain 'Box'%0A%0A- Expected%0A+ Received%0A%0A- Box%0A+ Bosch WAN28281GB P.O. Box 1234 Washing machine service manual%0A+ Bosch WAN28281GB P.O. Box 1234 Washing machine installation manual%0A+ Bosch WAN28281GB P.O. Box 1234 Washing machine parts ca

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > removes an Arabic building address written with عمارة,line=78,column=24::AssertionError: expected 'Bosch عمارة النور 12 Washing machine …' not to contain 'عمارة'%0A%0A- Expected%0A+ Received%0A%0A- عمارة%0A+ Bosch عمارة النور 12 Washing machine service manual%0A+ Bosch عمارة النور 12 Washing machine installation manual%0A+ Bosch عمارة النور 12 Washing machine parts cat

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > removes an Arabic neighbourhood address written with the definite article,line=93,column=24::AssertionError: expected 'Bosch الحي الشرقي 12 Washing machine …' not to contain 'الشرقي'%0A%0A- Expected%0A+ Received%0A%0A- الشرقي%0A+ Bosch الحي الشرقي 12 Washing machine service manual%0A+ Bosch الحي الشرقي 12 Washing machine installation manual%0A+ Bosch الحي الشرقي 12 Was

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > never includes a personal name joined to a model code with punctuation in one search term,line=107,column=24::AssertionError: expected 'Layla-Ali-WAN2828 Washing machine ser…' not to contain 'Layla'%0A%0A- Expected%0A+ Received%0A%0A- Layla%0A+ Layla-Ali-WAN2828 Washing machine service manual%0A+ Layla-Ali-WAN2828 Washing machine installation manual%0A+ Layla-Ali-WAN28

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > never includes a phone number from search terms,line=122,column=24::AssertionError: expected '+962 79 123 4567 service manual/n+962…' not to contain '962'%0A%0A- Expected%0A+ Received%0A%0A- 962%0A+ +962 79 123 4567 service manual%0A+ +962 79 123 4567 installation manual%0A+ +962 79 123 4567 parts catalogue service bulletin%0A%0A ❯ tests/unit/senior/12-manual-search/ha

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer when the document writes alef without hamza,line=132,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:132:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer when the document writes alef maqsura instead of yaa,line=141,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:141:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer when the document writes haa instead of taa marbuta,line=150,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:150:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/12-manual-search/hardening-round2-types.test.ts,title=tests/unit/senior/12-manual-search/hardening-round2-types.test.ts > manual search round 2 query and matching hardening > matches an Arabic manufacturer written with a zero-width space inside the name,line=159,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/12-manual-search/hardening-round2-types.test.ts:159:7%0A%0A
````

- `npm run build`: passed

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

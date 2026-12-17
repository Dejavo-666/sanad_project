# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
//b7/b/

+ Received:
"The cap uses screw 7."

 ❯ tests/unit/senior/29-fix-library/capture.edge.test.ts:201:22
    199|       row?.content as unknown as { overview: { goal: string } }
    200|     ).overview.goal;
    201|     expect(goal).not.toMatch(//b7/b/);
       |                      ^
    202|   });
    203|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/10]⎯

 FAIL  tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > masks an Arabic-Indic fact value written with Latin digits in the guide
AssertionError: expected 'The valve needs 25 turns.' not to contain '25'

Expected: "25"
Received: "The valve needs 25 turns."

 ❯ tests/unit/senior/29-fix-library/capture.edge.test.ts:233:22
    231|       row?.content as unknown as { overview: { goal: string } }
    232|     ).overview.goal;
    233|     expect(goal).not.toContain('25');
       |                      ^
    234|   });
    235|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯

 FAIL  tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > removes a bare disallowed domain link without a scheme or www prefix
AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain 'evil.example'

Expected: "evil.example"
Received: "{"steps":[{"key":"isolate_water","goal":"Stop the water supply and make the area safe before touching the tap.","kind":"make_safe","title":"Isolate the water and prepare the sink","factIds":[],"observe":"Watch the tap spout for any remaining drip.","doneWhen":"No water comes from the open tap.","mistakes":["Forcing the valve against its stop."],"problems":[{"sign":"Water still runs","stop":true,"cause":"The wrong valve was closed.","action":"Close the correct valve and check again."}],"toolKeys":["adjustable_spanner"],"warnings":["Do not force a seized valve; stop if it cracks."],"p

 ❯ tests/unit/senior/29-fix-library/capture.edge.test.ts:248:46
    246|     const row = (await db.select().from(schema.fixLibrary))[0];
    247|     expect(row).toBeDefined();
    248|     expect(JSON.stringify(row?.content)).not.toContain('evil.example');
       |                                              ^
    249|   });
    250|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯

 FAIL  tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in taa marbuta and haa
AssertionError: expected null not to be null
 ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:101:23
     99|     const ctx = await makeReuseContext(db, userB, projectId);
    100|     const found = await findReusableFix(ctx, projectId);
    101|     expect(found).not.toBeNull();
       |                       ^
    102|     expect(found?.label).toBe('same_type');
    103|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯

 FAIL  tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in harakat
AssertionError: expected null not to be null
 ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:127:23
    125|     const ctx = await makeReuseContext(db, userB, projectId);
    126|     const found = await findReusableFix(ctx, projectId);
    127|     expect(found).not.toBeNull();
       |                       ^
    128|     expect(found?.label).toBe('same_type');
    129|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯

 FAIL  tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic manufacturer differs only in alef forms
AssertionError: expected null not to be null
 ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:153:23
    151|     const ctx = await makeReuseContext(db, userB, projectId);
    152|     const found = await findReusableFix(ctx, projectId);
    153|     expect(found).not.toBeNull();
       |                       ^
    154|     expect(found?.label).toBe('same_type');
    155|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯

 FAIL  tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_model when the description contains a zero-width space inside a word
AssertionError: expected null to match object { …(2) }

- Expected:
{
  "fixId": "ecca9b1d-b95a-402a-b4f7-9f9894fdfa81",
  "label": "same_model",
}

+ Received:
null

 ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:172:19
    170|     const ctx = await makeReuseContext(db, userB, projectId);
    171|     const found = await findReusableFix(ctx, projectId);
    172|     expect(found).toMatchObject({ fixId, label: 'same_model' });
       |                   ^
    173|   });
    174|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯

 FAIL  tests/unit/senior/29-fix-library/service.edge.test.ts > senior fix library service and exposure edge cases > shows the first-guide sharing notice on the earliest ready guide when two guides exist
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/29-fix-library/service.edge.test.ts:231:7
    229|     expect(
    230|       await shouldShowFirstGuideShareNoticeForProject(firstProject, { …
    231|     ).toBe(true);
       |       ^
    232|     expect(
    233|       await shouldShowFirstGuideShareNoticeForProject(secondProject, {…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯


 Test Files  3 failed | 149 passed (152)
      Tests  10 failed | 1584 passed (1594)
   Start at  22:19:11
   Duration  559.58s (tests 94%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/29-fix-library/capture.edge.test.ts,title=tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > removes local phone numbers written in Arabic-Indic and Persian digits,line=113,column=30::AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain '٠٧٩١٢٣٤٥٦٧'%0A%0AExpected: "٠٧٩١٢٣٤٥٦٧"%0AReceived: "{"steps":[{"key":"isolate_water","goal":"Stop the water supply and make the area safe before touching the tap.","kind":"make_safe","title":"Isolate the water and prepare the sink","f

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/capture.edge.test.ts,title=tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > does not mask a measured value inside a longer Arabic-Indic or Persian number,line=172,column=18::AssertionError: expected 'طول اللوح ١{{check}} واللوح الثاني ۱{…' to contain '١٤٥ سم'%0A%0AExpected: "١٤٥ سم"%0AReceived: "طول اللوح ١{{check}} واللوح الثاني ۱{{check}}."%0A%0A ❯ tests/unit/senior/29-fix-library/capture.edge.test.ts:172:18%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/capture.edge.test.ts,title=tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > does not copy a single-digit fact value into the shared fix,line=201,column=22::AssertionError: expected 'The cap uses screw 7.' not to match //b7/b/%0A%0A- Expected:%0A//b7/b/%0A%0A+ Received:%0A"The cap uses screw 7."%0A%0A ❯ tests/unit/senior/29-fix-library/capture.edge.test.ts:201:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/capture.edge.test.ts,title=tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > masks an Arabic-Indic fact value written with Latin digits in the guide,line=233,column=22::AssertionError: expected 'The valve needs 25 turns.' not to contain '25'%0A%0AExpected: "25"%0AReceived: "The valve needs 25 turns."%0A%0A ❯ tests/unit/senior/29-fix-library/capture.edge.test.ts:233:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/capture.edge.test.ts,title=tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > removes a bare disallowed domain link without a scheme or www prefix,line=248,column=46::AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain 'evil.example'%0A%0AExpected: "evil.example"%0AReceived: "{"steps":[{"key":"isolate_water","goal":"Stop the water supply and make the area safe before touching the tap.","kind":"make_safe","title":"Isolate the water and prepare the sink",

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/find-adapt.edge.test.ts,title=tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in taa marbuta and haa,line=101,column=23::AssertionError: expected null not to be null%0A ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:101:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/find-adapt.edge.test.ts,title=tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in harakat,line=127,column=23::AssertionError: expected null not to be null%0A ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:127:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/find-adapt.edge.test.ts,title=tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic manufacturer differs only in alef forms,line=153,column=23::AssertionError: expected null not to be null%0A ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:153:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/find-adapt.edge.test.ts,title=tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_model when the description contains a zero-width space inside a word,line=172,column=19::AssertionError: expected null to match object { …(2) }%0A%0A- Expected:%0A{%0A  "fixId": "ecca9b1d-b95a-402a-b4f7-9f9894fdfa81",%0A  "label": "same_model",%0A}%0A%0A+ Received:%0Anull%0A%0A ❯ tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:172:19%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/service.edge.test.ts,title=tests/unit/senior/29-fix-library/service.edge.test.ts > senior fix library service and exposure edge cases > shows the first-guide sharing notice on the earliest ready guide when two guides exist,line=231,column=7::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/29-fix-library/service.edge.test.ts:231:7%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/identification.spec.ts > Arabic identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms
  - known: e2e: tests/e2e/identification.spec.ts > English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms
  - known: e2e: tests/e2e/manual-search.spec.ts > English manual search flow: search, open direct links, add with checks, wrong-model warning

## Every failure, one per line

F1. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > removes local phone numbers written in Arabic-Indic and Persian digits (at tests/unit/senior/29-fix-library/capture.edge.test.ts:113:30): AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain '٠٧٩١٢٣٤٥٦٧'
F2. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > does not mask a measured value inside a longer Arabic-Indic or Persian number (at tests/unit/senior/29-fix-library/capture.edge.test.ts:172:18): AssertionError: expected 'طول اللوح ١{{check}} واللوح الثاني ۱{…' to contain '١٤٥ سم'
F3. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > does not copy a single-digit fact value into the shared fix (at tests/unit/senior/29-fix-library/capture.edge.test.ts:201:22): AssertionError: expected 'The cap uses screw 7.' not to match //b7/b/
F4. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > masks an Arabic-Indic fact value written with Latin digits in the guide (at tests/unit/senior/29-fix-library/capture.edge.test.ts:233:22): AssertionError: expected 'The valve needs 25 turns.' not to contain '25'
F5. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > removes a bare disallowed domain link without a scheme or www prefix (at tests/unit/senior/29-fix-library/capture.edge.test.ts:248:46): AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain 'evil.example'
F6. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in taa marbuta and haa (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:101:23): AssertionError: expected null not to be null
F7. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in harakat (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:127:23): AssertionError: expected null not to be null
F8. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic manufacturer differs only in alef forms (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:153:23): AssertionError: expected null not to be null
F9. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_model when the description contains a zero-width space inside a word (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:172:19): AssertionError: expected null to match object { …(2) }
F10. test: tests/unit/senior/29-fix-library/service.edge.test.ts > senior fix library service and exposure edge cases > shows the first-guide sharing notice on the earliest ready guide when two guides exist (at tests/unit/senior/29-fix-library/service.edge.test.ts:231:7): AssertionError: expected false to be true // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

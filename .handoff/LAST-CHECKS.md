# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0.13363062,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       -0.13363062,
+       -0.06681531,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       -0.13363062,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+       0,
+     ],
+     "faultKey": "kitchen mixer tap leaking at the spout base",
+     "id": "166570e4-a12a-4c65-965d-09cb041c845d",
+     "locale": "en",
+     "manufacturer": "WAN",
+     "modelKey": "wan28281gb",
+     "notSolved": 0,
+     "productType": "kitchen mixer tap",
+     "riskLevel": "low",
+     "search": "'28281':5 'a':21 'appears':23 'at':11 'base':14,20 'drips':16 'from':17 'gb':6 'kitchen':1,7,26 'leak':22 'leaking':10 'mixer':2,8 'spout':13,19 'tap':3,9,27 'the':12,18,25 'under':24 'wan':4 'water':15",
+     "solved": 0,
+     "sourceGuideId": "869b1842-cba5-4fd1-9718-7651e6efd0ff",
+     "sourceUserId": "87e7bb30-f460-49b0-a22b-fc44bf083945",
+     "status": "active",
+     "symptoms": [
+       "water drips from the spout base",
+       "a leak appears under the kitchen tap",
+     ],
+     "topics": [],
+     "trust": "general_ai",
+     "updatedAt": 2026-12-18T00:11:20.494Z,
+     "uses": 0,
+     "version": 1,
+   },
+ ]

 ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:228:55
    226|     await saveGuideVersion(projectId, content, 'test', { db });
    227|
    228|     expect(await db.select().from(schema.fixLibrary)).toEqual([]);
       |                                                       ^
    229|   });
    230|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯

 FAIL  tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not copy a short fact quote into the shared fix
AssertionError: expected 'Ask Ali to hold the cap and turn scre…' not to contain 'Ali'

Expected: "Ali"
Received: "Ask Ali to hold the cap and turn screw {{check}}."

 ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:256:22
    254|       rows[0]?.content as unknown as { overview: { goal: string } }
    255|     ).overview.goal;
    256|     expect(goal).not.toContain('Ali');
       |                      ^
    257|   });
    258|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯

 FAIL  tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts > senior fix library fresh find, adapt and outcome checks > does not reuse a leaking-tap fix for a stiff handle described as not leaking
AssertionError: expected { …(3) } to be null

- Expected:
null

+ Received:
{
  "fixId": "86bd3254-039d-4663-ba1f-7938964f1f43",
  "label": "same_model",
  "score": 0.85,
}

 ❯ tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts:94:51
     92|     });
     93|     const ctx = await makeReuseContext(db, userB, projectId);
     94|     expect(await findReusableFix(ctx, projectId)).toBeNull();
       |                                                   ^
     95|   });
     96|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯


 Test Files  2 failed | 157 passed (159)
      Tests  9 failed | 1632 passed (1641)
   Start at  00:04:58
   Duration  688.03s (tests 94%, import 6%)


::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > removes a phone number written with full-width digits,line=76,column=50::AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain '０７９１２３４５６７'%0A%0AExpected: "０７９１２３４５６７"%0AReceived: "{"steps":[{"key":"isolate_water","goal":"Stop the water supply and make the area safe before touching the tap.","kind":"make_safe","title":"Isolate the water and prepare the sink","factIds":[],"ob

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > masks a fact value written with full-width digits,line=104,column=22::AssertionError: expected 'The valve needs ２５ turns.' not to contain '２５'%0A%0AExpected: "２５"%0AReceived: "The valve needs ２５ turns."%0A%0A ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:104:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > masks a measurement written with full-width digits,line=130,column=22::AssertionError: expected 'The board is ４５ cm long.' not to contain '４５'%0A%0AExpected: "４５"%0AReceived: "The board is ４５ cm long."%0A%0A ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:130:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not replace a measurement value that is part of a longer decimal number,line=156,column=18::AssertionError: expected 'The board is {{check}} cm long.' to contain '45.4 cm'%0A%0AExpected: "45.4 cm"%0AReceived: "The board is {{check}} cm long."%0A%0A ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:156:18%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not replace a measurement value that is part of a longer decimal number in Arabic digits,line=186,column=18::AssertionError: expected 'طول اللوح {{check}} سم.' to contain '٤٥٫٤ سم'%0A%0AExpected: "٤٥٫٤ سم"%0AReceived: "طول اللوح {{check}} سم."%0A%0A ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:186:18%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not mask a fact value inside a longer decimal number,line=214,column=18::AssertionError: expected 'The valve needs {{check}}.4 turns.' to contain '25.4 turns'%0A%0AExpected: "25.4 turns"%0AReceived: "The valve needs {{check}}.4 turns."%0A%0A ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:214:18%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not save a fix when the privacy model returns an object with no quote fields,line=228,column=55::AssertionError: expected [ { …(23) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "categorySlug": "plumbing",%0A+     "content": {%0A+       "emergency": {%0A+         "actions": [%0A+           "Close the main water valve if it is safe, move electrical items away 

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-capture.test.ts,title=tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not copy a short fact quote into the shared fix,line=256,column=22::AssertionError: expected 'Ask Ali to hold the cap and turn scre…' not to contain 'Ali'%0A%0AExpected: "Ali"%0AReceived: "Ask Ali to hold the cap and turn screw {{check}}."%0A%0A ❯ tests/unit/senior/29-fix-library/fresh-capture.test.ts:256:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts,title=tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts > senior fix library fresh find%2C adapt and outcome checks > does not reuse a leaking-tap fix for a stiff handle described as not leaking,line=94,column=51::AssertionError: expected { …(3) } to be null%0A%0A- Expected:%0Anull%0A%0A+ Received:%0A{%0A  "fixId": "86bd3254-039d-4663-ba1f-7938964f1f43",%0A  "label": "same_model",%0A  "score": 0.85,%0A}%0A%0A ❯ tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts:94:51%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > Arabic manual search shows the nothing-found path plainly with upload and general guidance

## Every failure, one per line

F1. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > removes a phone number written with full-width digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:76:50): AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain '０７９１２３４５６７'
F2. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > masks a fact value written with full-width digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:104:22): AssertionError: expected 'The valve needs ２５ turns.' not to contain '２５'
F3. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > masks a measurement written with full-width digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:130:22): AssertionError: expected 'The board is ４５ cm long.' not to contain '４５'
F4. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not replace a measurement value that is part of a longer decimal number (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:156:18): AssertionError: expected 'The board is {{check}} cm long.' to contain '45.4 cm'
F5. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not replace a measurement value that is part of a longer decimal number in Arabic digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:186:18): AssertionError: expected 'طول اللوح {{check}} سم.' to contain '٤٥٫٤ سم'
F6. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not mask a fact value inside a longer decimal number (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:214:18): AssertionError: expected 'The valve needs {{check}}.4 turns.' to contain '25.4 turns'
F7. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not save a fix when the privacy model returns an object with no quote fields (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:228:55): AssertionError: expected [ { …(23) } ] to deeply equal []
F8. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not copy a short fact quote into the shared fix (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:256:22): AssertionError: expected 'Ask Ali to hold the cap and turn scre…' not to contain 'Ali'
F9. test: tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts > senior fix library fresh find, adapt and outcome checks > does not reuse a leaking-tap fix for a stiff handle described as not leaking (at tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts:94:51): AssertionError: expected { …(3) } to be null

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/16-visuals/types.edge.test.ts:139:23
    137|   it('rejects an unsourced lowercase 230v voltage in a diagram label',…
    138|     const result = validateDiagramSpec(flowWithLabel('Connect 230v'), …
    139|     expect(result.ok).toBe(false);
       |                       ^
    140|     expect(result.issues.some((issue) => issue.code === 'unsourced_num…
    141|       true,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/16]⎯

 FAIL  tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side in an equivalent unit converted from the source (0.23 kV = 230 V)
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/16-visuals/types.edge.test.ts:183:23
    181|       { id: 'f1', kind: 'fact', value: 0.23, unit: 'kV' },
    182|     ]);
    183|     expect(result.ok).toBe(true);
       |                       ^
    184|   });
    185|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/16]⎯

 FAIL  tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side whose exact source unit is outside the claim scanner list (µF)
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/16-visuals/types.edge.test.ts:203:23
    201|       { id: 'f1', kind: 'fact', value: 470, unit: 'µF' },
    202|     ]);
    203|     expect(result.ok).toBe(true);
       |                       ^
    204|   });
    205|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/16]⎯

 FAIL  tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension source unit written as uF when the fact uses µF
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/16-visuals/types.edge.test.ts:223:23
    221|       { id: 'f1', kind: 'fact', value: 470, unit: 'µF' },
    222|     ]);
    223|     expect(result.ok).toBe(true);
       |                       ^
    224|   });
    225|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/16]⎯

 FAIL  tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat an illustration check missing safety and text confirmation as passed
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/16-visuals/types.edge.test.ts:357:22
    355|   it('does not treat an illustration check missing safety and text con…
    356|     const check = normalizeIllustrationCheck({ matches: true });
    357|     expect(check.ok).toBe(false);
       |                      ^
    358|   });
    359|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/16]⎯

 FAIL  tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat a non-boolean hasText answer as "no text"
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/16-visuals/types.edge.test.ts:367:22
    365|       hasText: 'yes',
    366|     });
    367|     expect(check.ok).toBe(false);
       |                      ^
    368|   });
    369|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯


 Test Files  5 failed | 117 passed (122)
      Tests  16 failed | 1324 passed (1340)
   Start at  14:43:16
   Duration  540.94s (tests 94%, import 5%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ …(112) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Lesson must contain 2-6 pictures in all (found 0).",%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",%0A+   "lessons/automotive/au

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts,title=tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file,line=52,column=57::AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2%0A ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/panel.edge.test.ts,title=tests/unit/senior/16-visuals/panel.edge.test.ts > senior VisualsPanel edge cases > keeps the budget explanation visible when the step already has a non-AI diagram,line=105,column=18::AssertionError: expected '<section data-testid="step-visuals" c…' to contain 'spending limit'%0A%0AExpected: "spending limit"%0AReceived: "<section data-testid="step-visuals" class="flex flex-col gap-4"><div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-xl font-semibold text-ink">Pictures for this 

::error file=projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts,title=tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > keeps both marks hidden when two different marks are hidden at the same time,line=431,column=37::AssertionError: expected [ 1 ] to deeply equal [ +0, 1 ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A-   0,%0A    1,%0A  ]%0A%0A ❯ tests/unit/senior/16-visuals/service.edge.test.ts:431:37%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts,title=tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > refuses an annotated photo for a project photo the planner never received,line=535,column=57::AssertionError: expected [ 'annotated_photo' ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "annotated_photo",%0A+ ]%0A%0A ❯ tests/unit/senior/16-visuals/service.edge.test.ts:535:57%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts,title=tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > accepts a manual page when the page text writes "Figures" in the plural,line=566,column=28::AssertionError: expected [] to have a length of 1 but got +0%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 0%0A%0A ❯ tests/unit/senior/16-visuals/service.edge.test.ts:566:28%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts,title=tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > treats a check response missing safe and hasText as failed and tries twice,line=738,column=27::AssertionError: expected 'ready' to be 'failed' // Object.is equality%0A%0AExpected: "failed"%0AReceived: "ready"%0A%0A ❯ tests/unit/senior/16-visuals/service.edge.test.ts:738:27%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts,title=tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > does not leave a pending illustration when the AI budget is already exhausted,line=810,column=7::AssertionError: no picture may stay pending when no job can run: expected [ { …(16) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "createdAt": "2026-12-17T14:43:26.552Z",%0A+     "errorCode": null,%0A+     "guideId": "e1738282-a01a-4851-8ad3-bba8764475e4",%0A+     "hiddenMarks": [],%0

::error file=projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts,title=tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > creates only one illustration row when two requests for the same step arrive at the same time,line=1155,column=18::AssertionError: expected [ { …(12) }, { …(12) } ] to have a length of 1 but got 2%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 2%0A%0A ❯ tests/unit/senior/16-visuals/service.edge.test.ts:1155:18%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts,title=tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > rejects an unsourced number hidden inside fact braces in a diagram label,line=131,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/16-visuals/types.edge.test.ts:131:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts,title=tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > rejects an unsourced lowercase 230v voltage in a diagram label,line=139,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/16-visuals/types.edge.test.ts:139:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts,title=tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side in an equivalent unit converted from the source (0.23 kV = 230 V),line=183,column=23::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/16-visuals/types.edge.test.ts:183:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts,title=tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side whose exact source unit is outside the claim scanner list (µF),line=203,column=23::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/16-visuals/types.edge.test.ts:203:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts,title=tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension source unit written as uF when the fact uses µF,line=223,column=23::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/16-visuals/types.edge.test.ts:223:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts,title=tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat an illustration check missing safety and text confirmation as passed,line=357,column=22::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/16-visuals/types.edge.test.ts:357:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts,title=tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat a non-boolean hasText answer as "no text",line=367,column=22::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/16-visuals/types.edge.test.ts:367:22%0A%0A
````

- `npm run build`: passed

## Every failure, one per line

F1. test: tests/unit/senior/16-visuals/panel.edge.test.ts > senior VisualsPanel edge cases > keeps the budget explanation visible when the step already has a non-AI diagram (at tests/unit/senior/16-visuals/panel.edge.test.ts:105:18): AssertionError: expected '<section data-testid="step-visuals" c…' to contain 'spending limit'
F2. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > keeps both marks hidden when two different marks are hidden at the same time (at tests/unit/senior/16-visuals/service.edge.test.ts:431:37): AssertionError: expected [ 1 ] to deeply equal [ +0, 1 ]
F3. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > refuses an annotated photo for a project photo the planner never received (at tests/unit/senior/16-visuals/service.edge.test.ts:535:57): AssertionError: expected [ 'annotated_photo' ] to deeply equal []
F4. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > accepts a manual page when the page text writes "Figures" in the plural (at tests/unit/senior/16-visuals/service.edge.test.ts:566:28): AssertionError: expected [] to have a length of 1 but got +0
F5. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > treats a check response missing safe and hasText as failed and tries twice (at tests/unit/senior/16-visuals/service.edge.test.ts:738:27): AssertionError: expected 'ready' to be 'failed' // Object.is equality
F6. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > does not leave a pending illustration when the AI budget is already exhausted (at tests/unit/senior/16-visuals/service.edge.test.ts:810:7): AssertionError: no picture may stay pending when no job can run: expected [ { …(16) } ] to deeply equal []
F7. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > creates only one illustration row when two requests for the same step arrive at the same time (at tests/unit/senior/16-visuals/service.edge.test.ts:1155:18): AssertionError: expected [ { …(12) }, { …(12) } ] to have a length of 1 but got 2
F8. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > rejects an unsourced number hidden inside fact braces in a diagram label (at tests/unit/senior/16-visuals/types.edge.test.ts:131:23): AssertionError: expected true to be false // Object.is equality
F9. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > rejects an unsourced lowercase 230v voltage in a diagram label (at tests/unit/senior/16-visuals/types.edge.test.ts:139:23): AssertionError: expected true to be false // Object.is equality
F10. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side in an equivalent unit converted from the source (0.23 kV = 230 V) (at tests/unit/senior/16-visuals/types.edge.test.ts:183:23): AssertionError: expected false to be true // Object.is equality
F11. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side whose exact source unit is outside the claim scanner list (µF) (at tests/unit/senior/16-visuals/types.edge.test.ts:203:23): AssertionError: expected false to be true // Object.is equality
F12. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension source unit written as uF when the fact uses µF (at tests/unit/senior/16-visuals/types.edge.test.ts:223:23): AssertionError: expected false to be true // Object.is equality
F13. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat an illustration check missing safety and text confirmation as passed (at tests/unit/senior/16-visuals/types.edge.test.ts:357:22): AssertionError: expected true to be false // Object.is equality
F14. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat a non-boolean hasText answer as "no text" (at tests/unit/senior/16-visuals/types.edge.test.ts:367:22): AssertionError: expected true to be false // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Flagged for the review, not errors by themselves. For each one, the review must say why it is right or require it undone:

- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx
- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/visuals/components/Compare.tsx
- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/visuals/components/Illustration.tsx
- Guard: 2 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/visuals/components/ToolPicture.tsx
- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx
- Guard: 2 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/tests/e2e/visuals.spec.ts

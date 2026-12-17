# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
{"ts":"2026-12-17T15:50:13.545Z","level":"info","event":"identification.measurement_added","projectId":"23371467-5c44-457c-8593-fc262459c77b","measurementId":"be46da10-2129-4c3c-841a-78504014b260","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-17T15:50:13.598Z","level":"info","event":"identification.measurement_added","projectId":"19422db9-3911-4364-9628-c69edfb8e10a","measurementId":"bd1eecaa-ed0a-4fae-b3dd-640dfd21feef","source":"user"}

stdout | tests/unit/senior/10-identification/service.round3.test.ts > identification measurement extraction round 3 edge cases > normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value
{"ts":"2026-12-17T15:50:14.965Z","level":"info","event":"identification.measurement_added","projectId":"e6792b56-b5a0-4a16-9bd3-0d333804ebe3","measurementId":"2ac2484f-4955-4bd4-acae-e07f08e00022","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round3.test.ts (8 tests) 21015ms
   ✓ identification measurement extraction round 3 edge cases (8)
     ✓ keeps the prefix for required Arabic prefixed units written after the number 4297ms
     ✓ keeps the Arabic kilo prefix when a non-breaking space separates the words 2716ms
     ✓ keeps the Arabic kilo prefix when extra spaces separate the words 2864ms
     ✓ infers the metre unit from a value written as metres 2694ms
     ✓ does not infer a trailing m from inside a longer word 3027ms
     ✓ infers mm2, m3/h and Nm when the unit is attached to the number 2505ms
     ✓ keeps uppercase M as the nominal thread unit in a value 1489ms
     ✓ normalizes Persian digits, Arabic decimal separator and an Arabic unit inside a value 1421ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-17T15:50:15.035Z","level":"info","event":"identification.measurement_added","projectId":"21fbe36c-5115-4a3c-b5a7-333c6e0beaac","measurementId":"7c2c82a8-78bf-4cf7-959a-06a3dbddfd47","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-17T15:50:16.220Z","level":"info","event":"identification.measurement_added","projectId":"9827d961-2960-4bd0-9b72-1517b3948a24","measurementId":"7091d4ce-1eeb-4748-ae8c-e9a2d6b5e3f9","source":"user"}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-17T15:50:17.360Z","level":"info","event":"identification.measurement_added","projectId":"41496e9c-f70c-4f6d-9d82-6313ffa9755f","measurementId":"4046476b-3f6f-41f4-9d0a-b693d6c22dc2","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 15318ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 4291ms
     ✓ infers the metre unit from a value ending in m 3182ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 2547ms
     ✓ infers the square millimetre unit written as mm2 in the value 1535ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 1437ms
     ✓ infers cubic metres per hour written as m³/h in the value 1184ms
     ✓ infers the torque unit written as Nm in the value 1141ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/63-lesson-editor/pictures.edge.test.ts > senior Pictures wanted listing > filters by field and keeps grouping aligned with the returned items
AssertionError: expected 61 to be 50 // Object.is equality

- Expected
+ Received

- 50
+ 61

 ❯ tests/unit/senior/63-lesson-editor/pictures.edge.test.ts:101:46
     99|     expect(filtered.items.length).toBeGreaterThan(0);
    100|     expect(filtered.items.every((item) => item.field.slug === 'automot…
    101|     expect(filtered.filteredMissingPictures).toBe(filtered.items.lengt…
       |                                              ^
    102|     expect(filtered.field).toBe('automotive');
    103|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > names wheel chocks and parking brake in the raised-car axle-stand picture in both languages
AssertionError: English axle-stand brief: Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete.: expected 'Low-angle view under a raised car sho…' to match /chocks?/i

- Expected:
/chocks?/i

+ Received:
"Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete."

 ❯ tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:54:51
     52|     const ar = imageBrief(readLesson('automotive', 'auto-workshop-safe…
     53|
     54|     expect(en, `English axle-stand brief: ${en}`).toMatch(/chocks?/i);
       |                                                   ^
     55|     expect(en, `English axle-stand brief: ${en}`).toMatch(/parking bra…
     56|     expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/مصد|مصدات/u);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows gloved hands rather than bare dry hands when tightening the toilet seat screw
AssertionError: English step 3 brief: Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force.: expected 'Close view of a dry hand tightening a…' to match /glov/i

- Expected:
/glov/i

+ Received:
"Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force."

 ❯ tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:70:47
     68|     );
     69|
     70|     expect(en, `English step 3 brief: ${en}`).toMatch(/glov/i);
       |                                               ^
     71|     expect(en, `English step 3 brief: ${en}`).not.toMatch(//bdry hands…
     72|     expect(ar, `Arabic step 3 brief: ${ar}`).toMatch(/قفاز/u);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > keeps gloves and eye protection visible when refitting and testing the sink trap
AssertionError: English step 4 brief: Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint.: expected 'Close view under a sink of a clean re…' to match /glov/i

- Expected:
/glov/i

+ Received:
"Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint."

 ❯ tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:86:47
     84|     );
     85|
     86|     expect(en, `English step 4 brief: ${en}`).toMatch(/glov/i);
       |                                               ^
     87|     expect(en, `English step 4 brief: ${en}`).toMatch(/safety glasses|…
     88|     expect(ar, `Arabic step 4 brief: ${ar}`).toMatch(/قفاز/u);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows protective gloves when loosening a fastener in the hand-tools lesson
AssertionError: English step 2 brief: Close view of a dry hand pulling a ring spanner toward the body with an open palm on a clean hex bolt, safety glasses worn, magnetic dish holding removed bolts nearby, dry bench.: expected 'Close view of a dry hand pulling a ri…' to match /glov/i

- Expected:
/glov/i

+ Received:
"Close view of a dry hand pulling a ring spanner toward the body with an open palm on a clean hex bolt, safety glasses worn, magnetic dish holding removed bolts nearby, dry bench."

 ❯ tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:102:47
    100|     );
    101|
    102|     expect(en, `English step 2 brief: ${en}`).toMatch(/glov/i);
       |                                               ^
    103|     expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/قفاز/u);
    104|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  2 failed | 110 passed (112)
      Tests  5 failed | 1265 passed (1270)
   Start at  15:44:19
   Duration  358.05s (tests 95%, import 5%)


::error file=projects/sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts,title=tests/unit/senior/63-lesson-editor/pictures.edge.test.ts > senior Pictures wanted listing > filters by field and keeps grouping aligned with the returned items,line=101,column=46::AssertionError: expected 61 to be 50 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 50%0A+ 61%0A%0A ❯ tests/unit/senior/63-lesson-editor/pictures.edge.test.ts:101:46%0A%0A

::error file=projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts,title=tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > names wheel chocks and parking brake in the raised-car axle-stand picture in both languages,line=54,column=51::AssertionError: English axle-stand brief: Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete.: expected 'Low-a

::error file=projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts,title=tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows gloved hands rather than bare dry hands when tightening the toilet seat screw,line=70,column=47::AssertionError: English step 3 brief: Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force.: expected 'Close view of a dry hand tightening a…' to match /glov/i%0A%0A- Expecte

::error file=projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts,title=tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > keeps gloves and eye protection visible when refitting and testing the sink trap,line=86,column=47::AssertionError: English step 4 brief: Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint.: expected 'Close view under a sink of a clean re…' to match /glov/i%0A%0A- Expected:%0A/glov/i%0A%0A+ 

::error file=projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts,title=tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows protective gloves when loosening a fastener in the hand-tools lesson,line=102,column=47::AssertionError: English step 2 brief: Close view of a dry hand pulling a ring spanner toward the body with an open palm on a clean hex bolt, safety glasses worn, magnetic dish holding removed bolts nearby, dry bench.: expected 'Close view of a dry hand pulling a ri…' to match /glov/i%0
````

- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick

## Every failure, one per line

F1. test: tests/unit/senior/63-lesson-editor/pictures.edge.test.ts > senior Pictures wanted listing > filters by field and keeps grouping aligned with the returned items (at tests/unit/senior/63-lesson-editor/pictures.edge.test.ts:101:46): AssertionError: expected 61 to be 50 // Object.is equality
F2. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > names wheel chocks and parking brake in the raised-car axle-stand picture in both languages (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:54:51): AssertionError: English axle-stand brief: Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete.: expected 'Low-angle view under a raised car s
F3. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows gloved hands rather than bare dry hands when tightening the toilet seat screw (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:70:47): AssertionError: English step 3 brief: Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force.: expected 'Close view of a dry hand tightening a…' to match /glov/i
F4. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > keeps gloves and eye protection visible when refitting and testing the sink trap (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:86:47): AssertionError: English step 4 brief: Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint.: expected 'Close view under a sink of a clean re…' to match /glov/i
F5. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows protective gloves when loosening a fastener in the hand-tools lesson (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:102:47): AssertionError: English step 2 brief: Close view of a dry hand pulling a ring spanner toward the body with an open palm on a clean hex bolt, safety glasses worn, magnetic dish holding removed bolts nearby, dry bench.: expected 'Close view of a dry hand pulling a ri…' to match /glov/i

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

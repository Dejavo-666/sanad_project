# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
    243|   });
    244|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/20]⎯

 FAIL  tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes a hands-on step written in NFKC full-width letters from a professional_only guide
AssertionError: expected [ 'remove_cartridge', …(2) ] to include 'unscrew_fullwidth'
 ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:260:36
    258|       locale: 'en',
    259|     });
    260|     expect(result.removedStepKeys).toContain('unscrew_fullwidth');
       |                                    ^
    261|   });
    262|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/20]⎯

 FAIL  tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes an Arabic remove-cover step phrased with the verbal noun izala from a professional_only guide
AssertionError: expected [ 'remove_cartridge', …(2) ] to include 'izala_cover'
 ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:278:36
    276|       locale: 'ar',
    277|     });
    278|     expect(result.removedStepKeys).toContain('izala_cover');
       |                                    ^
    279|   });
    280|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/20]⎯

 FAIL  tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > does not keep a hands-on problem action with undo in a professional_only step
AssertionError: expected '[{"key":"understand_valve","title":"U…' not to contain 'Undo the gas union'

Expected: "Undo the gas union"
Received: "[{"key":"understand_valve","title":"Understand the gas valve","goal":"Know what the valve controls","kind":"understand","toolKeys":["adjustable_spanner"],"materialKeys":["cleaning_cloth"],"instructions":["Read the label on the gas valve and note the model."],"observe":"You can read the label.","doneWhen":"You know the model.","mistakes":[],"problems":[{"sign":"Gas smell","cause":"Leaking seal","action":"Undo the gas union and pull the valve off the pipe.","stop":true}],"warnings":[],"photoCheck":"Photograph the valve handle position.","visualHint":"The valve sits on the small pipe e

 ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:307:54
    305|       locale: 'en',
    306|     });
    307|     expect(JSON.stringify(result.content.steps)).not.toContain(
       |                                                      ^
    308|       'Undo the gas union',
    309|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/20]⎯

 FAIL  tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes a dangerous hands-on instruction from finalCheck tests in a professional_only guide
AssertionError: expected '{"checklist":[{"key":"dry_joint","tex…' not to contain 'Unscrew the gas pipe fitting'

Expected: "Unscrew the gas pipe fitting"
Received: "{"checklist":[{"key":"dry_joint","text":"All joints are dry after one minute."},{"key":"smooth_handle","text":"The handle turns smoothly and stops the water."}],"tests":["Unscrew the gas pipe fitting and replace the valve."],"expected":["No water appears at the spout or under the sink."],"wrongSigns":["A drip remains at the spout or a joint stays wet."],"maintenance":["Wipe the tap dry after use and check for drips once a month."],"professionalInspection":"Call a licensed plumber if the tap body cracks or the valve is seized."}"

 ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:321:59
    319|       locale: 'en',
    320|     });
    321|     expect(JSON.stringify(result.content.finalCheck)).not.toContain(
       |                                                           ^
    322|       'Unscrew the gas pipe fitting',
    323|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/20]⎯

 FAIL  tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > keeps an allowed understand step that tells the user not to remove a cover
AssertionError: expected [ 'warn_no_remove', …(3) ] to not include 'warn_no_remove'
 ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:347:40
    345|       locale: 'en',
    346|     });
    347|     expect(result.removedStepKeys).not.toContain('warn_no_remove');
       |                                        ^
    348|   });
    349|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/20]⎯

 FAIL  tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > keeps a make_safe isolation step that mentions loosening fittings in a professional_only guide
AssertionError: expected [ 'isolate_water', …(3) ] to not include 'isolate_water'
 ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:371:40
    369|       locale: 'en',
    370|     });
    371|     expect(result.removedStepKeys).not.toContain('isolate_water');
       |                                        ^
    372|     expect(result.content.steps.some((step) => step.key === 'isolate_w…
    373|       true,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/20]⎯

 FAIL  tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > does not reinsert an isolation step on a second professional_only safety pass
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:391:42
    389|       locale: 'en',
    390|     });
    391|     expect(second.insertedIsolationStep).toBe(false);
       |                                          ^
    392|     expect(second.removedStepKeys).not.toContain('safety-isolation');
    393|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[20/20]⎯


 Test Files  3 failed | 78 passed (81)
      Tests  20 failed | 859 passed (879)
   Start at  03:56:59
   Duration  568.05s (tests 94%, import 5%)


::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts,title=tests/unit/senior/14-guide-engine/normalization.round2.test.ts > senior guide round 2 scan and vague edge cases > treats a leading-zero decimal-comma torque as 0.125 Nm rather than 125 Nm,line=23,column=18::AssertionError: expected [ { text: '0,125 Nm', …(5) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "end": 37,%0A+     "kind": "torque",%0A+     "start": 29,%0A+     "text": "0,125 Nm",%0A+     "unit": "Nm",%0A+     "value": "0,125",%0A+   },%0A+ ]%0A%

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts,title=tests/unit/senior/14-guide-engine/normalization.round2.test.ts > senior guide round 2 scan and vague edge cases > does not allow an invented 0%2C125 Nm value merely because 125 Nm is allowed,line=29,column=18::AssertionError: expected [] to have a length of 1 but got +0%0A%0A- Expected%0A+ Received%0A%0A- 1%0A+ 0%0A%0A ❯ tests/unit/senior/14-guide-engine/normalization.round2.test.ts:29:18%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts,title=tests/unit/senior/14-guide-engine/normalization.round2.test.ts > senior guide round 2 scan and vague edge cases > treats a full-width leading-zero decimal-comma torque as 0.125 Nm in the guide scanner,line=39,column=7::AssertionError: expected [ { …(3) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "hits": [%0A+       {%0A+         "end": 37,%0A+         "kind": "torque",%0A+         "start": 29,%0A+         "text": "０，１２５ Nm",%0A+         "unit": "Nm",%

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts,title=tests/unit/senior/14-guide-engine/normalization.round2.test.ts > senior guide round 2 scan and vague edge cases > detects a vague remove-the instruction under 40 characters with six object words,line=45,column=38::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/14-guide-engine/normalization.round2.test.ts:45:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts,title=tests/unit/senior/14-guide-engine/normalization.round2.test.ts > senior guide round 2 scan and vague edge cases > detects a short vague instruction containing a word joiner,line=51,column=38::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/14-guide-engine/normalization.round2.test.ts:51:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/normalization.round2.test.ts,title=tests/unit/senior/14-guide-engine/normalization.round2.test.ts > senior guide round 2 scan and vague edge cases > detects a short vague Arabic instruction addressed to a female user,line=55,column=49::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/14-guide-engine/normalization.round2.test.ts:55:49%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/repair.round2.test.ts,title=tests/unit/senior/14-guide-engine/repair.round2.test.ts > senior guide round 2 repair edge cases > ignores a repair patch that targets a field that does not exist in the guide,line=24,column=38::AssertionError: expected [ 'overview.injectedField' ] to not include 'overview.injectedField'%0A ❯ tests/unit/senior/14-guide-engine/repair.round2.test.ts:24:38%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > does not treat a must-not turn-off instruction as an isolation step,line=136,column=42::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:136:42%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > does not count people isolated near a water heater as water isolation,line=160,column=42::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:160:42%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > recognizes a turn-the-water-off instruction as an existing isolation step,line=184,column=42::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:184:42%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes an English take-the-valve-off hands-on step from a professional_only guide,line=204,column=36::AssertionError: expected [ 'remove_cartridge', …(2) ] to include 'take_valve_off'%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:204:36%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes an English hands-on step using undo and pull from a professional_only guide,line=224,column=36::AssertionError: expected [ 'remove_cartridge', …(2) ] to include 'undo_and_pull'%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:224:36%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes a hands-on step whose English verb contains a zero-width space,line=242,column=36::AssertionError: expected [ 'remove_cartridge', …(2) ] to include 'remove_with_mark'%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:242:36%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes a hands-on step written in NFKC full-width letters from a professional_only guide,line=260,column=36::AssertionError: expected [ 'remove_cartridge', …(2) ] to include 'unscrew_fullwidth'%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:260:36%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes an Arabic remove-cover step phrased with the verbal noun izala from a professional_only guide,line=278,column=36::AssertionError: expected [ 'remove_cartridge', …(2) ] to include 'izala_cover'%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:278:36%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > does not keep a hands-on problem action with undo in a professional_only step,line=307,column=54::AssertionError: expected '[{"key":"understand_valve","title":"U…' not to contain 'Undo the gas union'%0A%0AExpected: "Undo the gas union"%0AReceived: "[{"key":"understand_valve","title":"Understand the gas valve","goal":"Know what the valve controls","kind":"understand","toolKeys":["adjustable_spanner"],

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > removes a dangerous hands-on instruction from finalCheck tests in a professional_only guide,line=321,column=59::AssertionError: expected '{"checklist":[{"key":"dry_joint","tex…' not to contain 'Unscrew the gas pipe fitting'%0A%0AExpected: "Unscrew the gas pipe fitting"%0AReceived: "{"checklist":[{"key":"dry_joint","text":"All joints are dry after one minute."},{"key":"smooth_handle","text":"The handl

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > keeps an allowed understand step that tells the user not to remove a cover,line=347,column=40::AssertionError: expected [ 'warn_no_remove', …(3) ] to not include 'warn_no_remove'%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:347:40%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > keeps a make_safe isolation step that mentions loosening fittings in a professional_only guide,line=371,column=40::AssertionError: expected [ 'isolate_water', …(3) ] to not include 'isolate_water'%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:371:40%0A%0A

::error file=projects/sanad/product/tests/unit/senior/14-guide-engine/safety.round2.test.ts,title=tests/unit/senior/14-guide-engine/safety.round2.test.ts > senior guide round 2 safety edge cases > does not reinsert an isolation step on a second professional_only safety pass,line=391,column=42::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/14-guide-engine/safety.round2.test.ts:391:42%0A%0A
````

- `npm run build`: passed

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

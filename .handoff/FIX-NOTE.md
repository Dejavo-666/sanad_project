Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
Lessons 30 (automotive) and 32 (plumbing), levels 1 and 2, were written and approved before task 62 added picture slots to the lesson format. This task adds the picture slots to every one of those lessons, in English and Arabic, following the picture rule, and changes nothing else in them.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
- projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json
- projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/63-lesson-editor/pictures.edge.test.ts > senior Pictures wanted listing > filters by field and keeps grouping aligned with the returned items (at tests/unit/senior/63-lesson-editor/pictures.edge.test.ts:101:46): AssertionError: expected 61 to be 50 // Object.is equality
F2. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > names wheel chocks and parking brake in the raised-car axle-stand picture in both languages (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:54:51): AssertionError: English axle-stand brief: Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete.: expected 'Low-angle view under a raised car s
F3. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows gloved hands rather than bare dry hands when tightening the toilet seat screw (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:70:47): AssertionError: English step 3 brief: Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force.: expected 'Close view of a dry hand tightening a…' to match /glov/i
F4. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > keeps gloves and eye protection visible when refitting and testing the sink trap (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:86:47): AssertionError: English step 4 brief: Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint.: expected 'Close view under a sink of a clean re…' to match /glov/i
F5. test: tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts > senior task 65 picture rule and safety details > shows protective gloves when loosening a fastener in the hand-tools lesson (at tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts:102:47): AssertionError: English step 2 brief: Close view of a dry hand pulling a ring spanner toward the body with an open palm on a clean hex bolt, safety glasses worn, magnetic dish holding removed bolts nearby, dry bench.: expected 'Close view of a dry hand pulling a ri…' to match /glov/i

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | The raised-car axle-stand picture brief does not show the wheel chocks or parking brake required before lifting. The Arabic brief has the same omission. | `content/academy/lessons/automotive/auto-workshop-safety.en.json` `blocks[9].picture.brief`: "Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete." | Brief must show the safe setup: task 65 picture rule says always show correct protective equipment/safe actions; lesson key point (line 116) says "Only work on level, solid ground with the parking brake set and grounded tyres chocked." Fails because no chocks or parking brake are described in either language. | `tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts`: "names wheel chocks and parking brake in the raised-car axle-stand picture in both languages" |
T2. | medium | The toilet-seat step 3 brief shows a bare dry hand tightening the screw even though the lesson requires disposable household gloves. | `content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json` order step 3 `picture.brief`: "Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force." (Arabic: "يد جافة") | Gloved hand, because the first order item says "Wear disposable household gloves..." and the exercise safety says "Wear disposable gloves..."; task 65 picture rule requires correct PPE when the step needs it. Fails because brief explicitly says dry hand. | `tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts`: "shows gloved hands rather than bare dry hands when tightening the toilet seat screw" |
T3. | medium | The sink-trap step 4 brief shows hands refitting/testing the trap without the rubber gloves and eye protection required by the procedure. | `content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json` order step 4 `picture.brief`: "Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint." (Arabic has the same omission.) | Gloved hands and safety glasses/eye protection, because order step 0 says "put on household rubber gloves and eye protection" and the exercise safety says "Wear household rubber gloves and eye protection when rinsing drain sludge." Task 65 picture rule requires correct PPE when the step needs it. Fails because neither gloves nor eye protection are described. | `tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts`: "keeps gloves and eye protection visible when refitting and testing the sink trap" |
T4. | low | The added hand-tools step 2 brief shows a bare dry hand loosening a hex bolt although the lesson recap instructs wearing suitable gloves before working near a vehicle. | `content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json` order step 2 `picture.brief`: "Close view of a dry hand pulling a ring spanner toward the body with an open palm on a clean hex bolt, safety glasses worn, magnetic dish holding removed bolts nearby, dry bench." | Gloved hand, because the recap (line 3) says "wear eye protection, sturdy shoes, and suitable gloves before working near a vehicle"; task 65 picture rule requires correct PPE when the step needs it. Fails because the hand is explicitly dry/bare. | `tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts`: "shows protective gloves when loosening a fastener in the hand-tools lesson" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests.
   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says "Still running"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.

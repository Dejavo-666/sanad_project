# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
+   "lessons/automotive/auto-dashboard-warning-lights.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-dashboard-warning-lights.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-dashboard-warning-lights.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-dashboard-warning-lights.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-fluid-level-checks.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-fluid-level-checks.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-fluid-level-checks.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-fluid-level-checks.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-four-stroke-engine-basics.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-four-stroke-engine-basics.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-four-stroke-engine-basics.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-four-stroke-engine-basics.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-fuel-air-exhaust-path.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-fuel-air-exhaust-path.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-fuel-air-exhaust-path.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-fuel-air-exhaust-path.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-fuses-relays-basics.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-fuses-relays-basics.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-fuses-relays-basics.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-fuses-relays-basics.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-high-risk-systems-awareness.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-high-risk-systems-awareness.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-high-risk-systems-awareness.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-high-risk-systems-awareness.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-leaks-sounds-smells.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-leaks-sounds-smells.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-leaks-sounds-smells.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-leaks-sounds-smells.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-lights-and-wipers.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-lights-and-wipers.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-lights-and-wipers.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-lights-and-wipers.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-oil-service-principles.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-oil-service-principles.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-oil-service-principles.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-oil-service-principles.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-service-schedules-logs.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-service-schedules-logs.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-service-schedules-logs.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-service-schedules-logs.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-steering-fluid-and-feel.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-steering-fluid-and-feel.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-steering-fluid-and-feel.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-steering-fluid-and-feel.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-suspension-visual-check.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-suspension-visual-check.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-suspension-visual-check.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-suspension-visual-check.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-transmission-clutch-health.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-transmission-clutch-health.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-transmission-clutch-health.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-transmission-clutch-health.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-transmission-drivetrain-basics.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-transmission-drivetrain-basics.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-transmission-drivetrain-basics.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-transmission-drivetrain-basics.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-tyre-inspection.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-tyre-inspection.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-tyre-inspection.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-tyre-inspection.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-tyre-rotation-spare-care.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-tyre-rotation-spare-care.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-tyre-rotation-spare-care.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-tyre-rotation-spare-care.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-tyre-sidewall-and-pressure.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-tyre-sidewall-and-pressure.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-vehicle-id-and-manuals.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-vehicle-id-and-manuals.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-vehicle-id-and-manuals.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-vehicle-id-and-manuals.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-wheel-change-safety.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-wheel-change-safety.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-wheel-change-safety.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-wheel-change-safety.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-wiper-washer-servicing.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-wiper-washer-servicing.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-wiper-washer-servicing.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-wiper-washer-servicing.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+ ]

 ❯ tests/unit/academy/content.test.ts:65:76
     63|   it('checks every starter lesson and the starting outlines', () => {
     64|     const result = checkAcademyContent(path.join(process.cwd(), 'conte…
     65|     expect(result.issues.map((issue) => `${issue.file}: ${issue.reason…
       |                                                                            ^
     66|     expect(result.ok).toBe(true);
     67|     expect(result.notWrittenYet.count).toBeGreaterThan(0);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/unit/senior/16-visuals/fix-a2.test.ts > senior visuals fix attempt 2 edge cases > does not treat case-distinct unknown units as the same unit
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/unit/senior/16-visuals/fix-a2.test.ts:88:23
     86|       { id: 'f1', kind: 'fact', value: 470, unit: 'mF' },
     87|     ]);
     88|     expect(result.ok).toBe(false);
       |                       ^
     89|   });
     90| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file
AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2
 ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57
     50|       const content = readLesson(file);
     51|       const count = pictureCount(content);
     52|       expect(count, path.relative(process.cwd(), file)).toBeGreaterTha…
       |                                                         ^
     53|       expect(count, path.relative(process.cwd(), file)).toBeLessThanOr…
     54|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/unit/senior/63-lesson-editor/persistence.edge.test.ts > senior lesson editor drafts, restore, attach and loader > keeps a draft row when a picture is attached from Pictures wanted
AppError: bad_request
 ❯ attachLessonPicture src/modules/lesson-editor/service.ts:2712:11
    2710|   );
    2711|   if (!validation.ok) {
    2712|     throw new AppError('bad_request', 400, {
       |           ^
    2713|       fields: validation.errors,
    2714|       errors: validation.errors,
 ❯ tests/unit/senior/63-lesson-editor/persistence.edge.test.ts:140:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  4 failed | 119 passed (123)
      Tests  4 failed | 1341 passed (1345)
   Start at  15:05:06
   Duration  387.58s (tests 94%, import 5%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ …(112) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Lesson must contain 2-6 pictures in all (found 0).",%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",%0A+   "lessons/automotive/au

::error file=projects/sanad/product/tests/unit/senior/16-visuals/fix-a2.test.ts,title=tests/unit/senior/16-visuals/fix-a2.test.ts > senior visuals fix attempt 2 edge cases > does not treat case-distinct unknown units as the same unit,line=88,column=23::AssertionError: expected true to be false // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- false%0A+ true%0A%0A ❯ tests/unit/senior/16-visuals/fix-a2.test.ts:88:23%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts,title=tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file,line=52,column=57::AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2%0A ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57%0A%0A

::error file=projects/sanad/product/src/modules/lesson-editor/service.ts,title=tests/unit/senior/63-lesson-editor/persistence.edge.test.ts > senior lesson editor drafts%2C restore%2C attach and loader > keeps a draft row when a picture is attached from Pictures wanted,line=2712,column=11::AppError: bad_request%0A ❯ attachLessonPicture src/modules/lesson-editor/service.ts:2712:11%0A ❯ tests/unit/senior/63-lesson-editor/persistence.edge.test.ts:140:5%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { fields: [ { severity: 'error', path: 'en.blo
````

- `npm run build`: passed

## Every failure, one per line

F1. test: tests/unit/senior/16-visuals/fix-a2.test.ts > senior visuals fix attempt 2 edge cases > does not treat case-distinct unknown units as the same unit (at tests/unit/senior/16-visuals/fix-a2.test.ts:88:23): AssertionError: expected true to be false // Object.is equality
F2. test: tests/unit/senior/63-lesson-editor/persistence.edge.test.ts > senior lesson editor drafts, restore, attach and loader > keeps a draft row when a picture is attached from Pictures wanted (at attachLessonPicture src/modules/lesson-editor/service.ts:2712:11): AppError: bad_request

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

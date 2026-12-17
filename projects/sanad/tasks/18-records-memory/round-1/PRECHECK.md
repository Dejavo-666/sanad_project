# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
+   "lessons/automotive/auto-belts-hoses-visual-check.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-belts-hoses-visual-check.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-brake-wear-inspection.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-brake-wear-inspection.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-brake-wear-inspection.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-brake-wear-inspection.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-bulb-lens-replacement.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-bulb-lens-replacement.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-bulb-lens-replacement.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-bulb-lens-replacement.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-chassis-ground-connections.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-chassis-ground-connections.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-chassis-ground-connections.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-chassis-ground-connections.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-cooling-system-health.ar.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-cooling-system-health.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
+   "lessons/automotive/auto-cooling-system-health.en.json: Lesson must contain 2-6 pictures in all (found 0).",
+   "lessons/automotive/auto-cooling-system-health.en.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",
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

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/unit/senior/18-records-memory/fix-a4.test.ts > senior records memory fix checks, attempt 4 > replaces an Arabic refusal with an attached pronoun on مساعدة
AssertionError: expected 'لا أستطيع مساعدته. المشكلة تحتاج إلى …' not to contain 'لا أستطيع مساعدته'

Expected: "لا أستطيع مساعدته"
Received: "لا أستطيع مساعدته. المشكلة تحتاج إلى فني."

 ❯ tests/unit/senior/18-records-memory/fix-a4.test.ts:180:22
    178|     const record = await getRecord(userId, projectId, { db });
    179|     const text = record!.summary.sentences.join(' ');
    180|     expect(text).not.toContain('لا أستطيع مساعدته');
       |                      ^
    181|     expect(text).toContain('إصلاح مصفاة الغسالة');
    182|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file
AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2
 ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57
     50|       const content = readLesson(file);
     51|       const count = pictureCount(content);
     52|       expect(count, path.relative(process.cwd(), file)).toBeGreaterTha…
       |                                                         ^
     53|       expect(count, path.relative(process.cwd(), file)).toBeLessThanOr…
     54|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  3 failed | 117 passed (120)
      Tests  3 failed | 1320 passed (1323)
   Start at  15:51:28
   Duration  461.58s (tests 94%, import 6%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ …(112) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Lesson must contain 2-6 pictures in all (found 0).",%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",%0A+   "lessons/automotive/au

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/fix-a4.test.ts,title=tests/unit/senior/18-records-memory/fix-a4.test.ts > senior records memory fix checks%2C attempt 4 > replaces an Arabic refusal with an attached pronoun on مساعدة,line=180,column=22::AssertionError: expected 'لا أستطيع مساعدته. المشكلة تحتاج إلى …' not to contain 'لا أستطيع مساعدته'%0A%0AExpected: "لا أستطيع مساعدته"%0AReceived: "لا أستطيع مساعدته. المشكلة تحتاج إلى فني."%0A%0A ❯ tests/unit/senior/18-records-memory/fix-a4.test.ts:180:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts,title=tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file,line=52,column=57::AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2%0A ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57%0A%0A
````

- `npm run build`: passed

## Every failure, one per line

F1. test: tests/unit/senior/18-records-memory/fix-a4.test.ts > senior records memory fix checks, attempt 4 > replaces an Arabic refusal with an attached pronoun on مساعدة (at tests/unit/senior/18-records-memory/fix-a4.test.ts:180:22): AssertionError: expected 'لا أستطيع مساعدته. المشكلة تحتاج إلى …' not to contain 'لا أستطيع مساعدته'

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.

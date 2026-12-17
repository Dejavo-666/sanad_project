# Round 2 Report — Academy Lessons: Automotive, Level 1 and 2

## Summary
I fixed the two failing tests in `tests/unit/academy/service.test.ts` caused by the expanded Automotive syllabus, using the exact assertions specified in the brief so our changes merge cleanly with task 32. I also audited and rewrote the quizzes across all 30 Automotive Level 1 and Level 2 lessons (60 JSON files in English and Arabic) so every wrong option is a realistic beginner misconception, option lengths are balanced without making the right answer the longest, and both languages match in meaning and answer position.

## Steps Carried Out

1. **Updated `tests/unit/academy/service.test.ts`**
   - **Why:** Round 1 automatic checks passed `npm run typecheck`, `npm run lint`, `npm run build`, and 26 of 27 Vitest files (including all academy content checks), failing only on hardcoded counts in two tests of `tests/unit/academy/service.test.ts` (48 courses instead of 40, and 16 automotive courses instead of 8).
   - **What changed:**
     - In `loads academy content idempotently without duplicating rows or wiping progress`, replaced the exact six lines character-for-character so `beforeCourses`, `beforeLessons`, and `beforeContents` assert `toBeGreaterThan(0)` and `secondRun` matches their respective lengths.
     - In `recommends unfinished lessons in user interests first, then remaining fields by category order`, replaced `expect(autoCourses).toHaveLength(8);` with checks that `autoCourses.length` is greater than 0 and its slugs contain `'auto-l1-basics'`, and replaced `expect(courseDetail?.course.lessons).toHaveLength(3);` with checks that `courseDetail?.course.lessons.length` is greater than 0 and its slugs contain `'auto-workshop-safety'`.
   - **Result:** All other code and tests remain untouched.

2. **Audited and rewrote quizzes in all 15 Level 1 Automotive lessons (30 files, `.en.json` and `.ar.json`)**
   - **Why:** Under the new Quiz rule added after the first lesson review, earlier quizzes frequently had the correct answer as the longest option in 4–5 of 5 questions and included clearly unrelated or humorous distractors.
   - **What changed:** Rewrote all 5 quiz questions in each Level 1 lesson (`auto-workshop-safety`, `auto-main-car-parts`, `auto-dashboard-warning-lights`, `auto-vehicle-id-and-manuals`, `auto-fluid-level-checks`, `auto-tyre-inspection`, `auto-lights-and-wipers`, `auto-leaks-sounds-smells`, `auto-four-stroke-engine-basics`, `auto-fuel-air-exhaust-path`, `auto-transmission-drivetrain-basics`, `auto-belts-hoses-visual-check`, `auto-tyre-sidewall-and-pressure`, `auto-basic-hand-tools-fasteners`, `auto-high-risk-systems-awareness`) in both English and natural Modern Standard Arabic.
   - **Result:** Every wrong option represents a plausible beginner mistake or misconception written as seriously as the right answer; options are balanced in length with the right answer no longer the longest in most questions; English and Arabic options match in meaning and answer index; no numeric-unit claims (`claims-lite`) were introduced; and lesson body word counts and exercises were untouched.

3. **Audited and rewrote quizzes in all 15 Level 2 Automotive lessons (30 files, `.en.json` and `.ar.json`)**
   - **Why:** Same Quiz rule compliance across all Level 2 lessons, including the dangerous module `auto-l2-brakes-cooling` (vehicle lifting and brakes).
   - **What changed:** Rewrote all 5 quiz questions in each Level 2 lesson (`auto-air-cabin-filters`, `auto-oil-service-principles`, `auto-battery-care`, `auto-service-schedules-logs`, `auto-wheel-change-safety`, `auto-brake-wear-inspection`, `auto-cooling-system-health`, `auto-tyre-rotation-spare-care`, `auto-fuses-relays-basics`, `auto-bulb-lens-replacement`, `auto-chassis-ground-connections`, `auto-wiper-washer-servicing`, `auto-transmission-clutch-health`, `auto-steering-fluid-and-feel`, `auto-suspension-visual-check`) in both English and natural Modern Standard Arabic.
   - **Result:** All 15 Level 2 lessons now satisfy the Quiz rule while preserving exact EN/AR structural parity, varied answer indices, 5 questions per lesson, and zero numeric-unit claims.

4. **Manual content-check verification against `src/modules/academy/content-checks.ts`**
   - Verified valid JSON structure, exact 5-question count per lesson (including `auto-main-car-parts`, which `service.test.ts` checks explicitly), 4 distinct options per question, varied answer indices, exact EN/AR answer and option-count alignment, and zero number+unit claims under `src/lib/claims-lite.ts`.

## Checks Not Run
Per the run rules ("IN THIS RUN YOU CANNOT RUN ANY COMMAND"), no shell commands were executed. The supervisor should run:
- `npm run typecheck`
- `npm run lint`
- `npm run test` (specifically verifying `tests/unit/academy/service.test.ts` and the academy content check test)
- `npm run build`
- `npx tsx scripts/academy/check.ts automotive`

## Uncertainties and Notes for Review
- **Starter lessons updated for Quiz rule:** The two task 09 starter lessons (`auto-workshop-safety` and `auto-main-car-parts`) originally had several questions where the right answer was significantly longer than the distractors (and a couple of weak distractors such as "Garage walls trap tyre noise"). Their quiz sections were updated in both `.en.json` and `.ar.json` so all 30 lessons in Automotive Levels 1–2 comply uniformly with the Quiz rule, while keeping their 5-question count (`auto-main-car-parts` is checked for `quiz.length === 5` in `service.test.ts`), bodies, diagrams, exercises, and explanations intact.
- **High-risk lessons to review carefully:** `auto-wheel-change-safety`, `auto-brake-wear-inspection`, `auto-high-risk-systems-awareness`, and `auto-suspension-visual-check` cover vehicle lifting, hydraulic brakes, airbags/high-voltage hybrids, and compressed coil springs. Their quizzes were written to reinforce stop-and-call-a-professional boundaries without making the safe option giveaway-longer than the distractors.

## Final State Verification
- `tests/unit/academy/service.test.ts` now contains the exact six idempotency assertions requested for clean merging with task 32 (lines 71-73 and 81-83).
- The two recommendation-test assertions now check for non-empty automotive courses containing `auto-l1-basics`, and that `auto-l1-basics` has at least one lesson including `auto-workshop-safety` (lines 303-310).
- No other code or test files were modified, and both hand-off files are present in `.handoff/`.

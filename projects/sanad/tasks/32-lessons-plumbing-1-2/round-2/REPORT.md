# Report — Task 32: Academy lessons: Plumbing, level 1 and 2 (Round 2)

## Summary
This round fixed the single automatic-check failure from round 1 in `tests/unit/academy/service.test.ts`, where the idempotent academy loader test asserted hard-coded starter counts (40 courses, 120 lessons, 20 lesson contents) that broke when the plumbing syllabus and lessons were added. Following the post-round-1 decision, those six fixed numbers were replaced with count-agnostic checks that remain valid as new field syllabi and lessons are added, while preserving all assertions for idempotency, no duplicate rows, and preserved learner progress. No other code, tests, or plumbing lesson content files were changed.

## Steps Taken
1. **Inspected the failing test and loader implementation**
   - **What:** Read `projects/sanad/product/tests/unit/academy/service.test.ts` (specifically the `loads academy content idempotently without duplicating rows or wiping progress` test) and verified `loadAcademyContent` in `projects/sanad/product/src/modules/academy/loader.ts`.
   - **Why:** To confirm the exact assertions failing after the plumbing syllabus was added and verify that `secondRun.coursesLoaded`, `secondRun.lessonsLoaded`, and `secondRun.contentsLoaded` always match the row counts from the initial load.
   - **Result:** Confirmed lines 71–73 (`40`, `120`, `20`) and lines 81–83 (`40`, `120`, `20`) were the only hard-coded starter counts in the failing test, and that `loadAcademyContent` upserts every course, lesson, and content row and returns the exact counts loaded.

2. **Updated `tests/unit/academy/service.test.ts`**
   - **What:** Replaced the six fixed count assertions in `loads academy content idempotently without duplicating rows or wiping progress`:
     - Lines 71–73: changed `toBe(40)`, `toBe(120)`, `toBe(20)` to `toBeGreaterThan(0)` for `beforeCourses.length`, `beforeLessons.length`, and `beforeContents.length`.
     - Lines 81–83: changed `toBe(40)`, `toBe(120)`, `toBe(20)` to `toBe(beforeCourses.length)`, `toBe(beforeLessons.length)`, and `toBe(beforeContents.length)` for `secondRun.coursesLoaded`, `secondRun.lessonsLoaded`, and `secondRun.contentsLoaded`.
   - **Why:** To follow the post-round-1 decision so the test stays true as fields and lessons are added while still proving idempotent loading without duplicating rows or wiping progress.
   - **Result:** Re-read lines 60–100 of `tests/unit/academy/service.test.ts` to verify syntax, types, formatting, and that all remaining checks (row count equality before/after reload and preserved `reachedBlocks` / `status` progress) remain intact.

## Round 1 Failure Addressed
- **Failure:** `tests/unit/academy/service.test.ts` > `loads academy content idempotently without duplicating rows or wiping progress` failed with `AssertionError: expected 47 to be 40` at line 71 because the plumbing syllabus added courses, lessons, and lesson contents beyond the starter set.
- **Fix:** Replaced the six hard-coded starter counts (`40`, `120`, `20` on both the initial row count assertions and the `secondRun` return count assertions) with `toBeGreaterThan(0)` after the first load and equality against `beforeCourses.length`, `beforeLessons.length`, and `beforeContents.length` on the second load.

## Checks
No shell commands were run in this round because running commands (including `npm`, `vitest`, `npx`, and `git status`) is disallowed in this worker run.

### Checks not run
The supervisor should run the standard and academy checks in `projects/sanad/product`:
- `npm run typecheck`
- `npm run lint`
- `npm run test` (specifically confirming `tests/unit/academy/service.test.ts` and all 171 tests pass)
- `npm run build`
- `npx tsx scripts/academy/check.ts plumbing`

## Unfinished, Uncertain, or Different from the Brief
- None. Only `projects/sanad/product/tests/unit/academy/service.test.ts` was modified in this round, as explicitly permitted by the decision after round 1's automatic checks; all plumbing syllabus and lesson content files from round 1 remain unchanged.

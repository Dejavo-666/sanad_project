# Logbook — Task 32: Academy lessons: Plumbing, level 1 and 2 (Round 2)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/tests/unit/academy/service.test.ts` | Changed | In `loads academy content idempotently without duplicating rows or wiping progress`, replaced the three hard-coded initial row count assertions (`40`, `120`, `20`) with `toBeGreaterThan(0)` and replaced the three hard-coded second-load count assertions (`40`, `120`, `20`) with equality checks against `beforeCourses.length`, `beforeLessons.length`, and `beforeContents.length`. | Fix the round 1 test failure caused by hard-coded starter counts now that the plumbing syllabus and lessons are present, per the post-round-1 decision. |

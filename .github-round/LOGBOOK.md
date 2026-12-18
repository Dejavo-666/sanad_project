# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/content/academy/practicals.json | Changed | Fixed duplicated Arabic verb in `plumb-l2-valves-angle-valve-operation` marking list. | T6 |
| 2 | projects/sanad/product/src/modules/academy/content-check-practicals.ts | Created | Added practicals check split from `content-checks.ts`; checks all visible fields for electrical/gas observe-only work and handles gas actions plus `غير الواضحة` false positive. | F1, F2, F3, T2, T3, T7 |
| 3 | projects/sanad/product/src/modules/academy/content-checks.ts | Changed | Replaced with orchestrator and public re-export facade over split content-check modules. | T7 |
| 4 | projects/sanad/product/src/modules/academy/content-check-types.ts | Created | Moved content-check types here. | T7 |
| 5 | projects/sanad/product/src/modules/academy/content-check-utils.ts | Created | Moved shared content-check utilities here. | T7 |
| 6 | projects/sanad/product/src/modules/academy/content-check-syllabus.ts | Created | Moved syllabus, prerequisites, string collection, word/sentence count and claim checks here. | T7 |
| 7 | projects/sanad/product/src/modules/academy/content-check-pictures.ts | Created | Moved picture checks and helpers here. | T7 |
| 8 | projects/sanad/product/src/modules/academy/content-check-lesson.ts | Created | Moved lesson content and language-pair checks here. | T7 |
| 9 | projects/sanad/product/src/modules/academy/content-check-exercises.ts | Created | Moved exercise safety checks here. | T7 |
| 10 | projects/sanad/product/src/modules/academy/critic-types.ts | Created | Moved critic schemas, types and constants here. | T7 |
| 11 | projects/sanad/product/src/modules/academy/critic-prompts.ts | Created | Moved critic system and user prompt builders here. | T7 |
| 12 | projects/sanad/product/src/modules/academy/critic-text.ts | Created | Moved critic normalisation and quote matching here; now delegates to claim-scanner `normalizeForComparison`. | F4–F9, T1, T7 |
| 13 | projects/sanad/product/src/modules/academy/critic-lessons.ts | Created | Moved critic lesson discovery here. | T7 |
| 14 | projects/sanad/product/src/modules/academy/critic-report.ts | Created | Moved quiz extraction and markdown rendering here. | T7 |
| 15 | projects/sanad/product/src/modules/academy/critic-run.ts | Created | Moved critic AI run, cap and budget handling here. | T7 |
| 16 | projects/sanad/product/src/modules/academy/critic.ts | Changed | Replaced with public re-export facade over split critic modules. | T7 |
| 17 | projects/sanad/product/src/modules/academy/service-helpers.ts | Created | Moved shared service helpers here. | T7 |
| 18 | projects/sanad/product/src/modules/academy/service-data.ts | Created | Moved shared DB data helpers and course-finished audit logic here. | T7 |
| 19 | projects/sanad/product/src/modules/academy/service-practicals.ts | Created | Moved practical listing here. | T7 |
| 20 | projects/sanad/product/src/modules/academy/service-catalog.ts | Created | Moved academy categories and course listing here. | T7 |
| 21 | projects/sanad/product/src/modules/academy/service-field-map.ts | Created | Moved field map and course detail queries here. | T7 |
| 22 | projects/sanad/product/src/modules/academy/service-lesson.ts | Created | Moved lesson view query here. | T7 |
| 23 | projects/sanad/product/src/modules/academy/service-recommendations.ts | Created | Moved recommendations query here. | T7 |
| 24 | projects/sanad/product/src/modules/academy/service-progress.ts | Created | Moved lesson progress update here. | T7 |
| 25 | projects/sanad/product/src/modules/academy/service-quiz.ts | Created | Moved lesson quiz prompt and submission here. | T7 |
| 26 | projects/sanad/product/src/modules/academy/service-academy-progress.ts | Created | Moved academy and course progress queries here. | T7 |
| 27 | projects/sanad/product/src/modules/academy/service-module-test.ts | Created | Moved module test get/submit queries here. | T7 |
| 28 | projects/sanad/product/src/modules/academy/service-approval.ts | Created | Moved lesson approval and reporting here. | T7 |
| 29 | projects/sanad/product/src/modules/academy/service.ts | Changed | Replaced with public re-export facade over split service modules. | T7 |
| 30 | projects/sanad/product/src/modules/academy/components/InteractiveDiagram.tsx | Changed | Uses position-based unique DOM ids for part buttons and note panels. | F10, T4 |
| 31 | projects/sanad/product/src/modules/academy/components/LessonReportForm.tsx | Changed | Submit button uses `reportMistakeSubmit`. | F11, T5 |
| 32 | projects/sanad/product/tests/unit/academy/full-critic.test.ts | Changed | Updated stale normalisation expectation to match claim-scanner folding. | T1 |
| 33 | .handoff/QUICK-TESTS.txt | Created | Quick-check test list, then emptied before the full check. | Check workflow |
| 34 | .handoff/REPORT.md | Created | Hand-off report. | Required hand-off |
| 35 | .handoff/LOGBOOK.md | Created | This file-change log. | Required hand-off |

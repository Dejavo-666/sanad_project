# Full academy: interactive parts, module tests, final checks

Depends on: 09-academy-basics, 59-lesson-kit, 20-five-industries

## Goal
The academy becomes complete around the lessons that tasks 30-58 write: interactive diagrams and step ordering, module tests and "test out", practical tasks, recommendations, reports and approval, and the final content checks using the real claim scanner and safety rules. Lessons are **not** written by the app when a learner opens them, and there is no paid content run (owner's decisions, 14 December 2026). The lesson format, folders, loader and first checks already exist from task 59.

## Files
`src/modules/academy/{practice,module-test,critic}.ts`, changes to `src/modules/academy/content-checks.ts`, `scripts/academy/critic.ts`, new components, changes to academy pages, `src/app/api/courses/[id]/test/route.ts`, `content/academy/practicals.json`, `messages/{en,ar}/academy.json`, `tests/fixtures/ai/critic.*.json`, `tests/unit/academy/*`, `tests/e2e/academy-full.spec.ts`; lesson files under `content/academy/lessons/**` only where step 1 requires a fix.

## Approach
1. **Final checks:** in `content-checks.ts`, replace `claimsLite` with task 13's `scanClaims` (no allowed numbers) and add task 13's safety rules on every exercise (at `high` or above the exercise may only watch or explain). Keep `claimsLite` as an extra check. Run the content test over all lesson files present. If a lesson now fails, fix only the flagged sentence or exercise in both languages, keeping structure and answers, and list every such change in the report.
2. **No writing on first open:** a lesson without content shows "Not written yet" with no button; there is no `lessons/[id]/content` route.
3. **Optional critic** `scripts/academy/critic.ts [--field <slug>] --max-usd <n>`: only if the app has an API key and the owner agrees. For each lesson: the main model reads it with a strict list (factual error, unsafe advice, missing safety step, a step a beginner could not follow, unsupported claim, wrong level) and returns findings with quotes and severity; a second call answers the quiz without the key. Quotes not found in the lesson are ignored. It writes `DATA_DIR/academy-critic/<field>.md` and changes nothing. Stops at the cap. Calls use `purpose` `academy.critic` and count against `--max-usd`, not the daily budget; if the AI core's budget check has no way to do this, add one small `budgetUsd` option to it and nothing else in that module.
4. **Reports and approval:** "Report a mistake" on every lesson writes to `reports`. A reviewer can approve a version, which then shows `expert` (screen in task 27; here only the service function `approveLesson`). A new version loses the `expert` label.
5. **Interactive:** diagrams where pressing a part shows its `notes` (drawn by task 16's `Diagram`); a "label the parts" exercise made from the same diagram; the `order` block shuffled on screen, usable with buttons as well as dragging. Both are for practice and not scored.
6. **Module page and module test:** progress, objectives, estimated time, entry advice ("Level 2 assumes ..."); any module may be opened. Module finished: all its lessons finished and the module test (8-10 questions taken from its lesson quizzes on the server) at 75%. "Already know this? Take the module test" lets a learner pass it before reading; passing marks the module `tested out`, shown differently from finished, and the lessons stay open. `courses/[id]/test` GET gives questions without answers, POST marks them.
7. `practicals.json`: two practical tasks for each level 1 and 2 module with a hands-on exercise in the five launch fields, at least 20, with instructions, required photos and a marking list, using module slugs from the syllabus files. "Do a real project" opens a new project with the description filled in. Submission and review come in task 22.
8. Recommendations use interests, finished lessons and the fields of current projects ("You are working on a pump. This lesson helps."), and the next unfinished lesson whose `requires` are finished.

## Interfaces
Provides `listPracticals(courseId)`, `getCourseProgress(userId)` (with `finished` and `testedOut` per module), `approveLesson(reviewerId, contentId)`, event course_finished in `audit` style for task 22. Uses the lesson format, loader and checks from task 59, `DiagramSpec` and `Diagram` from task 16, `scanClaims` and the safety rules from task 13.

## Done when
- The standard check and `npm run e2e` pass, with the final checks over every lesson file present.
- Tests prove: a critical value that `scanClaims` catches but `claimsLite` misses (for example a value written in words) fails; a hands-on exercise at `high` fails; module test answers are not sent before submission; tested-out and finished are told apart; the critic script with scripted answers writes findings, ignores a quote that is not in the lesson, and stops at its cap.
- Browser test: open a field map, jump to a level 2 lesson, use the diagram by keyboard, label the parts, order the steps, pass the quiz, test out of a module, in both languages.

## Out of scope
Writing new lessons (tasks 30-58), running the critic, certificates, skill levels, human review screens, making videos.

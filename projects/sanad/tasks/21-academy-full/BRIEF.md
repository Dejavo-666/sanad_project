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

## Builder notes (from Opus, 18 Dec)

Added after reading main on 18 Dec (64 written lesson pairs: automotive and plumbing levels 1-2 complete, a few appliances, electrical and agriculture starters). They do not change the goal, scope or "Done when" above. Where a note names a file outside "Files", the work cannot be done without it; list each such change in REPORT.md.

### 1. Read this first: two facts the brief gets wrong
- **`scanClaims` does not catch values written in words.** Checked on main: "twelve volts", "twenty-five newton metres", "thirty psi", "اثنا عشر فولت" give no hit from either scanner. Do not change the claims module to make it so. For the required test use what `scanClaims` catches and `claimsLite` misses: "set the gap to 0.8 mm" (clearance), "use an M8 bolt" (fastener), "a 13 mm socket", "3/4 inch pipe", "PN10 pipe", "1.5 mm² cable", "0.03 in". The reverse also exists ("80 degrees", "add 50 ml of bleach" are caught only by `claimsLite`), which is why `claimsLite` stays as an extra check. Today no written lesson has a `scanClaims`-only hit, so step 1's claim switch fails nothing.
- **The safety rule in step 1, done the obvious way, fails half the academy.** Running `evaluateRules` (`src/modules/safety/rules.ts`) over each exercise (title, steps, doneWhen; max of English and Arabic) and failing any hands-on step (`textHasProfessionalOnlyHandsOn` from `src/modules/guides/checks.ts`) at `high` or above fails **32 of 64 lesson pairs (66 steps)**. Nearly all are false alarms in safe beginner steps: "apply the parking brake" and "check the brake fluid through the reservoir wall" count as brake work (`high`); "أساس" matches "أساسيات/الأساسية" (basics) as structural work (`professional_only`); "خزان" matches any reservoir, washer fluid included, as a confined space (`professional_only`); "open the bonnet" and "pull the plug out" count as hands-on. **Do not reword 32 lessons, and do not edit `content/safety/rules.json` or `guides/checks.ts` in this task.** The owner decides how to handle this (question sent with these notes). Until the brief says otherwise: build the check exactly as below, make it a **warning** (not an error) for lessons written before this task, list every hit in REPORT.md grouped by cause, and fix lesson text only where a step really asks a beginner to do high-risk hands-on work.
  - Judge the level from the exercise's title, steps and doneWhen, not its `safety` list (that list names dangers in order to warn about them).
  - Take the higher level of the English and Arabic files, so both languages get the same verdict (MISTAKES "a word rule ... same result in the other language").
  - Reuse `textHasProfessionalOnlyHandsOn`; do not write a third hands-on verb list. The existing `dangerous-topics.json` check stays as it is.

### 2. Files the work needs that "Files" leaves out
- **New migration** `db/migrations/0021_academy_full.sql` and `src/db/schema/learning.ts` (+ `community.ts`):
  - a `course_tests` table (id, user_id, course_id, locale, question_refs jsonb, score int null, passed bool null, created_at, submitted_at null). `quiz_attempts.lesson_id` is NOT NULL, so module tests cannot go there. There is no place today to record "tested out".
  - add `'lesson'` to `reports_target_type_check` (now `post, comment, profile, fix`, last set in `0029_fix_library.sql`) and to `ReportTargetType`.
- `src/modules/academy/loader.ts`: re-seeding the same file version runs `onConflictDoUpdate` with `trust: 'general_ai'`, which would wipe an approved `expert` label on every start. Keep `trust`/`reviewed_by` when the stored content equals the file content; reset them only when the content changed.
- `tests/e2e/academy.spec.ts` (task 09/10 test): its check that the order list's first item equals `items[0]` must change because step 5 shuffles it. Change that one assertion (items present as a set, then "Check order" shows the right order); do not weaken anything else.

### 3. Reuse, do not duplicate
- Quiz secrecy and shuffling: `src/modules/academy/quiz.ts` (`createQuizSeed`, `getOptionOrder`, `preparePublicQuiz`, `gradeQuiz`). The module test uses the same seeded shuffle; the order exercise uses `getOptionOrder` with the lesson id as seed (deterministic, so server and browser render the same; no `Math.random` in render). If the seeded order equals the right order, rotate by one.
- Lesson data: `getLesson`, `getCourseBySlug`, `getFieldMap`, `listRecommendedLessons`, `getAcademyProgress` in `service.ts`; published content via its `findPublishedLessonContent` helper. Extend `getCourseBySlug` and `getAcademyProgress` rather than writing parallel queries; `getCourseProgress(userId)` can build on `getAcademyProgress`.
- Diagrams: `Diagram` (`src/modules/visuals/components/Diagram.tsx`) is an SVG with `role="img"` and no clickable parts. Wrap it: put one real `<button>` per part id (ids from `diagram-list.ts`/the spec) beside or under the drawing, `aria-expanded` plus a panel showing that id's `notes` entry. If you need a highlight, add one optional prop (e.g. `highlightId`) to `Diagram` and keep task 16's tests passing; do not copy the drawing code. Keep the current `sr-only` text list (`lesson-diagram-text-fallback`).
- Diagram types in the written lessons: `flow` 31, `assembly` 17, `sequence` 7, `compare` 6, `section` 3; 61 `order` blocks. "Label the parts" must work for every type whose items have labels; for `compare`, use the "right" side.
- Not written yet: the field map, course page and `messages/*/academy.json` (`notWrittenYet`) already show it with no link. There is no `lessons/[id]/content` route; keep it that way.
- Lesson versions and trust: `lesson_contents` (`trust`, `status`, `reviewed_by`, `source`); the lesson editor (`src/modules/lesson-editor/service.ts`, `effectiveTrust`) already drops `expert` on a new version. `approveLesson` sets `trust='expert'`, `reviewed_by` on that exact version row, reviewer role checked with `UserRole` `'reviewer' | 'admin'`. `TrustBadge` in `LessonReader` already shows `expert`.
- Audit: `auditLog` in `src/db/schema/shared.ts` (actor_id, action, target, data). `course_finished`: action `'course_finished'`, target `course:<id>`, written once per user and course (guard with `INSERT ... WHERE NOT EXISTS` in the same transaction).
- New project link: `/[locale]/projects/new?text=...&category=<field>` already pre-fills the form (`projects/new/page.tsx`). "Do a real project" is a link with those two values, not a new create route.
- Critic script: `scripts/evaluate.ts` (around line 177) shows how a tsx script loads the AI core past `import 'server-only'`; copy that pattern. Budget: `executeWithAccounting` in `src/server/ai/index.ts` passes `budgetUsd: env.AI_DAILY_BUDGET_USD` to `reserveBudget`, which already accepts `budgetUsd`; the "one small option" is to let the call context override that value. Scripted answers go in `tests/fixtures/ai/academy.critic.json` like the 18 fixtures there.

### 4. Module test: shape and guards
- Questions come from the published quizzes of the module's lessons in the reader's locale. Quiz ids are only unique within a lesson (`q1`...`q5`), so refer to a question as `<lessonId>:<questionId>`.
- GET creates a `course_tests` row holding the served refs and option order and returns `{ testId, questions }` with no `answer` or `explanation` anywhere in the JSON. POST `{ testId, answers }` marks that row with a conditional `UPDATE ... WHERE submitted_at IS NULL` (two tabs or a double click must not record two results; MISTAKES item 2).
- 8-10 questions, at most 3 from one lesson; if the module has fewer than 8 written questions, hide the test and say why. Pass: `correct * 100 >= 75 * total` (6 of 8 passes).
- `finished` = every lesson of the module finished and a passed test; `testedOut` = a passed test with lessons not all finished. Lessons stay open either way. Today automotive and plumbing levels 1-2 have 15-20 questions per module; `auto-l2-brakes-cooling` (4 lessons, 20 questions) suits the browser test.

### 5. Screens and gates the browser test passes
- `signUp(page, { locale })` from `tests/e2e/helpers.ts`, then `/<locale>/academy` -> `[data-field-slug="automotive"]` -> field map -> `[data-lesson-slug=...] a`. No safety boxes or confirmations on academy pages; the quiz button is "Check answers" / "التحقق من الإجابات", then `lesson-finished-badge`.
- Read right answers from the lesson files on disk, as `academy.spec.ts` does; never from the page.
- Pick lessons by reading the content files, never a hard-coded "not written" slug (MISTAKES, task 10).
- Keyboard: reach a part button with Tab, open it with Enter/Space, check its note shows; label the parts and order the steps with buttons only (Move up/Move down), no drag.
- Run the new spec in Arabic and English, on phone, tablet and desktop, and keep the existing axe and no-overflow check on every new screen.

### 6. Cases the tester should cover
- Claims: each `scanClaims`-only example above fails a lesson; "3 steps", "2 people", "Step 2 of 5", "lasts 10 minutes" do not; Arabic-Indic digits ("٢٥ نيوتن متر") fail.
- Safety: an English-only hands-on step at `high` gives the same verdict for the Arabic pair; a step inside the `safety` list does not count; "Open the gas valve" in a gas exercise still fails as an error (existing test).
- Module test: GET JSON has no `answer`/`explanation`; POST twice records one result; a test id from another user is refused; 75% boundary (6/8 pass, 5/8 fail); tested out vs finished; approving a version then saving a new one in the editor drops `expert`; re-seeding keeps `expert`.
- Critic: a quote not found in the lesson is dropped (compare after the same normalisation as the claim scanner, Arabic included); stops before the call that would pass `--max-usd`; writes only under `DATA_DIR/academy-critic/`.
- Recommendations: a user with an active plumbing project sees a plumbing lesson with the "You are working on ..." line in both languages; a lesson whose `requires` are not finished is not recommended next.

### 7. Content quality (practicals.json and all new text)
- At least 20 practicals, two per level 1-2 module that has a hands-on exercise, only in automotive, plumbing, appliances, electrical, agriculture, using module slugs that exist in `content/academy/syllabus/*.json` or `courses.json`. In electrical and any gas module the practical is observe-and-record only (same rule as section 1).
- Realistic household tasks a beginner can photograph, e.g. "Photograph your car's tyre sidewall and write down the size code and the date code" / "صوّر جانب إطار سيارتك واكتب رمز المقاس ورمز تاريخ الصنع"; "Find your home's main water stop valve, photograph it, and show it turned off and on again" / "حدّد محبس المياه الرئيسي في بيتك وصوّره مغلقًا ثم مفتوحًا". Required photos say what must be visible; the marking list has 3-5 checkable points.
- No values with units (the same final checks run over `practicals.json`). Arabic written naturally, not word for word, with the same number of photos and marking points as the English.
- Every new visible string goes through `messages/{en,ar}/academy.json`; add `dir="auto"` where lesson text can appear in the other language.

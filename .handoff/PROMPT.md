# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder. Save every file, including notes, plans and drafts, inside the current folder: a write anywhere else is refused and ends your whole run.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.
8. When you fix a problem (from a review, the checks or a tester), fix every place it appears, not only the one named. First search the whole product folder with your search tool for the same code, pattern or text, and list every place in REPORT.md. If several places share one helper or component, fix that shared place. A fix is done only when a new search finds no place left; list each place and how you fixed it.
9. Before you hand back a fix, run the full checks once if you can run them (all unit tests, the build and every browser test on phone, tablet and desktop), not only the tests of what you fixed. Fix anything that fails, unless it is listed as a known failure, and run them again.
10. You cannot delete files yourself. To delete or rename one, create the new file if there is one and list the old path in `.handoff/DELETE.txt`. The workflow removes it after your run. Record it in the log book as deleted.
11. Example and test data reads like what a real user would type: a few sentences with the details a person would give, not a one-line title. Words a result must contain are matched flexibly: list several accepted wordings for each, never one exact phrase.
12. Every outside link (a manual, a source) must open the right page: open it and check. Never link a company home page or a general search page. If you cannot check a link, leave it out and say so in the report.
13. Never change content or wording (a translation, an example text, a fixed list) only to make a check pass. Keep it faithful; if a check gives a false alarm, fix the check or report the false alarm in the report.
14. Keep files small and focused: split a file that grows past a few hundred lines into parts with one job each. Never silently ignore an error: log it, show it or fail, and say why if you let the work go on.
15. A button or action goes through the app's own existing path (its route, service and checks), not a shortcut that copies or skips part of it.
16. If a test runs into an app bug, fix the bug (or report it clearly as an app bug). Never hide it in the test with a reload, a longer wait or a retry.

Before you finish, write these two files. Work without them is rejected.

**`.handoff/REPORT.md`**: what you did, in plain language the project owner can follow:
- Summary in two or three sentences
- Each step: what you did, why, and the result
- Checks: the exact command and what it printed
- Anything unfinished, uncertain, or different from the brief
- If there was a review: each required change and how you fixed it

**`.handoff/LOGBOOK.md`**: one row for every file you created, changed or deleted this round:

| # | File | Action | What changed | Why |
|---|---|---|---|---|

# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check
Type exactly `wf-check` and nothing else: no options, no `cd`, no `2>&1`, nothing before or after it. Any other command (git, npm, a test, a script) ends your run at once and your work is lost.
wf-check copies the product folder as it is at that moment and runs the same checks the supervisor relies on: install, typecheck, lint, test (the senior tester's tests included) and build. They take a few minutes. If it prints "Still running", type `wf-check` again to wait for the result.
In a fix attempt, the hand-off note below tells you to list test files in .handoff/QUICK-TESTS.txt first: wf-check then runs only those tests (a quick check). This replaces rule 5 above. When your changes are written, run wf-check. Fix every failure your work causes and run it again, until it passes or what is left is not yours to fix. A failing test that a review below says is wrong: follow the review. Under "Checks" in REPORT.md, copy the result lines (the lines starting with - and RESULT) of your last wf-check run, and explain every failure that is left.

Product folder (the only place you may change): projects/sanad/product
Its full path: /home/runner/work/sanad_project/sanad_project/.wt/sanad-21-academy-full/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-21-academy-full/.handoff/REPORT.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-21-academy-full/.handoff/LOGBOOK.md
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in /home/runner/work/sanad_project/sanad_project/.wt/sanad-21-academy-full/.handoff/DELETE.txt

# TESTS BY THE SENIOR TESTER
After your round, a senior tester writes extra tests in projects/sanad/product/tests/unit/senior/21-academy-full/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing).

---
# MISTAKES EARLIER TASKS MADE: AVOID THEM

Mistakes that earlier tasks made and reviews caught, grouped, most frequent first. Workers and testers read this
before they start; reviews add each new mistake that could happen again (the owner's rule, 17 December 2026).
Keep each line short; add the task number in brackets.

## Repeated in several tasks
1. **Browser tests that fail on their own wording, not on the app.** A locator that matches two elements (strict mode),
   text that is not visible, a fixed short wait, or a step that races the page (reload during a wait). Use roles and
   test ids, scope locators to their form or card, wait for the state you need, and run the browser tests before you
   finish. [04, 05, 07, 08, 12]
2. **Two writers of the same data at once.** Read-then-write without a guard lets two requests (or two parts of one
   page) both pass a check: two answers started, two status changes, the newer save lost, a safety checklist emptied
   because two sections each ran `assessRisk`. Guard the write (unique index, conditional UPDATE, advisory lock), and
   compute shared data once per request (React `cache`). [03, 07, 08, 09, 12, 15]
3. **Type errors that break `npm run check`**, often in tests (a variable assigned only in a callback, a missing
   optional field, a narrowed union). Run the typecheck on test files too. [05, 06, 10]
4. **Text only in English, or Arabic slips.** Visible text hard-coded in a component, English-only error messages from
   a library, Arabic grammar slips, text without `dir="auto"` where the other language can appear. Every visible
   string goes through the message files in both languages. [01, 03, 04, 08, 11, 13, 32]

5. **Fixing one spot of a problem that appears in many places.** Raw `{{fact}}` codes were fixed in one field per
   attempt and missed in tools, materials, print view and summary, three times; fixing the shared text helper solved
   it. Search the whole product for every place first, fix the shared helper or component, and search again before
   calling it done. [15]

6. **Handing back a fix without the full checks.** A fix that ran only the tests of what it changed left "Create my
   guide" disabled and broke all 6 workspace browser tests. Before handing back any fix, run every check, browser
   tests on phone, tablet and desktop included, and fix what fails. [15]

## Arabic and unusual input
7. Arabic matched as substrings or only in one form: check whole words, alef forms (أ إ آ ا), taa marbuta/haa,
   yaa/alef maqsura, attached و/ب/ال and pronoun suffixes (ه، ها، هم), dual and plural forms. [10, 12, 13, 14, 59, 62]
8. Invisible or look-alike characters defeat checks: run NFKC, strip zero-width and bidi marks, harakat and tatweel
   before testing text; fold Arabic-Indic and Persian digits. [10, 12, 14, 62]
9. Numbers and units: `25` inside `25.4`, a range dash read as minus (`10–12`), unit words in other spellings
   (`metres`, `N m`, `12v`, `كيلوفولت`). Match on token boundaries. [10, 13]

## Safety text
10. Raw `{{fact:ID}}` and `{{check}}` codes left in shown or spoken text. Every field that can hold them (titles,
   goals, tools, materials, print view, read-aloud) goes through `resolveTokens`/`RichText`. [15]
11. Safety word lists too broad or too narrow: an exception that hides a real danger, a safe make-safe step deleted, a
   hands-on verb missed ("take ... off", "undo"). Test both directions in both languages. [13, 14]

## Scope and honesty
12. Changing files outside the brief, or other tasks' tests or lessons, just to make checks pass (for example adding
    pictures to lessons to pass a content test). Report the failure instead; known failures are listed in
    `KNOWN-FAILURES.md`. [15, 63]
13. Claiming in REPORT.md that something is fixed everywhere when only some places were changed. List the exact
    places. [15]
14. Weakening a check: `.skip`, `eslint-disable`, `@ts-ignore`, a lower limit. The guard flags these; give the reason
    or do not do it. [12, 15]

## What testers missed
Testers passed work that reviews then sent back. Test for these in every task they fit.
15. **Testing the shape, not the meaning.** Tests checked that labels stay inside a picture and do not overlap each
   other, but not that a label is clear of lines and arrows, or that a marker sits on the side it names. Test what a
   picture or output means, and look at a rendered picture in English and Arabic. [16]
16. **One example per rule.** Each fix attempt tested one more Arabic refusal form, so each fix covered only that form
   and the loop ran out (ف/و in front, pronoun on تقديم, then ة to ت on مساعدة). When a word or phrase check misses one
   form, test the whole set at once in one table test: prefixes, every pronoun, ة/ت, harakat, tatweel, hidden marks,
   other common wordings, and look-alikes that must not match. [18]
17. **New lint warnings counted as a pass.** An unused variable or constant left by the change passes lint with 0
   errors (`problemsFromInput`, `ELECTRICAL_CONTEXT_RE`). Compare the warning count with main; remove new unused code.
   [16, 18]
18. **Numbers and units in Arabic text not checked as shown.** A Latin unit or list number in right-to-left text shows
   as "cm 40" or "العرض .1". Test the Arabic string as shown: Arabic unit words, or bidi marks around the number. [16]
19. **New screens tested in English on desktop only.** Run each new browser flow in Arabic and on phone and tablet
   too. [16, 18]
20. **A test that skips quietly** (for example when Python is missing) proves nothing in CI. Make the skip visible, or
   fail when the tool is missing in CI. [18]

## Good habits from the Opus comparison build (the owner's rule, 18 December 2026)
The Opus-only build of task 20 did these better than the loop's build. Workers and testers follow them in every task
(also in `templates/WORKER-RULES.md` rules 11 to 16 and `templates/TESTER-RULES.md` step 8).
21. **Real-looking examples, flexible matching.** Example and test data reads like what a real user types (a few
   sentences with real details), and required words accept several wordings, not one exact phrase. [20]
22. **Checked links only.** Every manual or source link opens the right page, checked; never a company home page. Drop
   a link you cannot check. [20]
23. **Never bend content to pass a check.** Keep translations and example texts faithful; fix the check or report the
   false alarm. [20]
24. **Small files, no silent errors.** Split large files by job; never catch an error and ignore it without a log. [20]
25. **Use the app's own path.** Buttons and actions go through the existing route and service, not a shortcut. [20]
26. **Don't hide app bugs in tests.** Fix the bug or report it; no reload, extra wait or retry to get past it. [20]

## Added by reviews
- Arabic words ending in ة change it to ت before an attached pronoun (مساعدة, مساعدته, مساعدتك): matching the bare word plus a suffix misses them. Normalise with the shared `normalizeSafetyText` and list the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), with tests for each. [18]
- An Arabic phrase check that starts at a word (لا, لم) misses it when ف or و is attached in front (فلا، ولا): allow the attached conjunction before the first word, with a test. [18]
- Diagram labels drawn on top of a line (edge labels centred on their arrow) are crossed out and hard to read; give labels a background or place them off the line, and look at a rendered picture in both languages before finishing. [16]
- Markers on a measured shape placed by list position instead of the side being measured ("Height" pointing at the bottom edge); a measurement picture must point at the real side, or say which side in the spec. [16]
- Do not handle "not" by deleting the words after it: a fault is often described with a negation ("does not drain", "لا تصرف"). Keep negated words with a "not:" mark so "not draining" matches "not draining" but never "draining" or "leaking". [29]
- Removing a quoted name or value from text: never `split(literal).join('')` or an unanchored regex; anchor both ends on letter/digit boundaries so "ali" does not cut "quality" and "seal" does not cut "sealant". [29]
- Widening a word window to catch one missed phrasing (a connector before or after the pair) without testing the safe sentences that now fall inside it, such as protective advice ("avoid contact with", "protect your eyes from") and general warnings ("is harmful to"): for every widened match, add tests for the safe wordings it newly reaches. [17]
- Data said to come from a named table (FAO-56 crop coefficients) must be checked row by row against that table, with the row named (ground cover, frost); a value near the right one is still wrong. [19]
- Never call the AI inside a database transaction or while holding a row lock: on PGlite the whole app waits. Save first, then call the AI. [19]
- Narrowing a safety matcher to stop false alarms (advice or hazard words) can hide real incidents worded with the same words ("X is dangerous and got in my eye", "I did not protect my eyes and..."): a skip rule must not fire when an incident verb or a negation is present; test those first. [17]
- A word rule changed in one language must give the same result for the same sentence in the other language, including through fixed phrase lists. [17]
- Every number a code-built prompt block tells the AI to use (pipe classes such as PN8 included) must also be in that guide's allowed numbers, or the claim check flags it and the repair removes it; test by scanning the block with the allowed numbers. [19]
- After merging tasks built side by side, check every rule of the brief that reaches another module ("and the assistant too") against the other task's new code: a module added in parallel can quietly miss data this task was asked to feed it. [19]
- An "exempt this safe sentence" regex that runs to the end of the field lets a second, unsafe instruction after ";" or "," slip through: split into clauses first and judge each clause alone. [20]
- A negation check that looks back to the start of the clause also covers advice after "because", "since" or "you can": end the negation's reach at those words and test a sentence that negates one thing and then gives the forbidden advice. [20]
- A test that reloads the page after a step (ticking safety boxes) hides a screen that does not update by itself: assert the next button works without a reload. [20]
- While fixing, rerun only the failing tests (for example just the affected browser specs), not the whole 30-minute suite after every change; run the full checks once at the end, before handing back (the owner's rule, 18 December 2026). [20]
- Before writing a browser test, read the app code for every screen and gate the journey passes through (for example the safety boxes on a high-risk job), so the test follows the real flow and a missing step is caught in one go (the owner's rule, 18 December 2026). [20]
- Exempting a whole clause because it starts with a hand-off to a professional ("Call a licensed electrician to ..., and replace the breaker") lets the reader's own work through after a comma, "or", "so" or "before you": split there too, join back only "who ..." clauses about the professional, and never exempt a clause in which "you" does something. [20]
- When a review's instruction lists separators or cases, implement every one or say in the commit why one was left out. [20]
- An exception pattern that lets any words come before the professional's name ("or <any two words> utility/person") lets the reader's own verb through ("or open the utility cabinet and reset the breaker"). List the allowed describing words, and test a verb-first sentence for each exception. [20]
- Never give a client component a React key built from its server data to pick up new props: every router.refresh() after an action remounts it and closes what the person has open (a photo panel, a dialog, a click in flight), which made task 10's browser steps fail at random. Key it on the record's id and take changed data in during render. [10]
- A browser test that names a lesson as "not written yet" breaks when a lesson task writes it: read the content files to pick one that has no lesson file. [10]
- A safety-rule exception added to stop a false alarm in one example ("from the well", "well water", "من الخزان", "رافعة مقص") also hides real hazards worded the same way. Use the example's exact wording as the exception, and add probe sentences that must stay professional-only (going into the well or tank, lifting under a car) in both languages. [20]
- A list of accepted words for a required concept must cover the plural and other natural wordings in both languages ("brake" and "brakes", "افصل القاطع" and "أطفئ القاطع"): the matcher wants whole words, so each form is its own entry. [20]

---
# YOUR TASK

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

<!-- auto:begin -->
---
# YOUR EARLIER ATTEMPT FAILED THE AUTOMATIC CHECKS (attempt 1)
Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
The academy becomes complete around the lessons that tasks 30-58 write: interactive diagrams and step ordering, module tests and "test out", practical tasks, recommendations, reports and approval, and the final content checks using the real claim scanner and safety rules. Lessons are **not** written by the app when a learner opens them, and there is no paid content run (owner's decisions, 14 December 2026). The lesson format, folders, loader and first checks already exist from task 59.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/content/academy/practicals.json
- projects/sanad/product/db/migrations/0021_academy_full.sql
- projects/sanad/product/db/migrations/0064_academy_full_reports.sql
- projects/sanad/product/messages/ar/academy.json
- projects/sanad/product/messages/en/academy.json
- projects/sanad/product/scripts/academy/critic.ts
- projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/academy/page.tsx
- projects/sanad/product/src/app/api/courses/[id]/test/route.ts
- projects/sanad/product/src/app/api/lessons/[id]/report/route.ts
- projects/sanad/product/src/app/api/reports/route.ts
- projects/sanad/product/src/db/schema/community.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/learning.ts
- projects/sanad/product/src/modules/academy/components/CourseCard.tsx
- projects/sanad/product/src/modules/academy/components/InteractiveDiagram.tsx
- projects/sanad/product/src/modules/academy/components/LessonBody.tsx
- projects/sanad/product/src/modules/academy/components/LessonReader.tsx
- projects/sanad/product/src/modules/academy/components/LessonReportForm.tsx
- projects/sanad/product/src/modules/academy/components/ModuleTest.tsx
- projects/sanad/product/src/modules/academy/components/OrderPractice.tsx
- projects/sanad/product/src/modules/academy/content-checks.ts
- projects/sanad/product/src/modules/academy/critic.ts
- projects/sanad/product/src/modules/academy/loader.ts
- projects/sanad/product/src/modules/academy/module-test.ts
- projects/sanad/product/src/modules/academy/practice.ts
- projects/sanad/product/src/modules/academy/service.ts
- projects/sanad/product/src/modules/academy/types.ts
- projects/sanad/product/src/modules/visuals/components/Diagram.tsx
- projects/sanad/product/src/server/ai/index.ts
- projects/sanad/product/src/server/ai/types.ts
- projects/sanad/product/tests/e2e/academy-full.spec.ts
- projects/sanad/product/tests/e2e/academy.spec.ts
- projects/sanad/product/tests/fixtures/ai/academy.critic.json
- projects/sanad/product/tests/fixtures/ai/critic.findings.json
- projects/sanad/product/tests/fixtures/ai/critic.quiz.json
- projects/sanad/product/tests/unit/academy/content.test.ts
- projects/sanad/product/tests/unit/academy/full-critic.test.ts
- projects/sanad/product/tests/unit/academy/full-service.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose marking list asks for hands-on work (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:287:23): AssertionError: expected true to be false // Object.is equality
F2. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose required photo asks for hands-on work (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:310:23): AssertionError: expected true to be false // Object.is equality
F3. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects a gas practical that tells the learner to open the gas valve (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:334:23): AssertionError: expected true to be false // Object.is equality
F4. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches quotes across Arabic alef, taa marbuta, yaa and alef maqsura forms (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:29:9): AssertionError: اغلق محبس الماء الرئيسي قبل فحص الانبوب should match أغلق محبس الماء الرئيسي قبل فحص الأنبوب.: expected false to be true // Object.is equality
F5. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote when a decimal comma and a decimal point differ (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:37:7): AssertionError: expected false to be true // Object.is equality
F6. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a straight inch mark against a double prime in the lesson (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:46:7): AssertionError: expected false to be true // Object.is equality
F7. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a Latin x against a multiplication sign in the lesson (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:53:7): AssertionError: expected false to be true // Object.is equality
F8. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > joins words hyphenated at a line end when checking a quote (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:62:7): AssertionError: expected false to be true // Object.is equality
F9. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > normalises critic text the same way as the claim scanner (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:66:62): AssertionError: expected 'أغلق الأسطوانة على الحافة' to be 'اغلق الاسطوانه علي الحافه' // Object.is equality
F10. test: tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > gives every diagram part button and note panel a unique DOM id even when ids sanitize alike (at tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:183:31): AssertionError: expected 9 to be 10 // Object.is equality
F11. test: tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > uses the send-report message on the lesson report submit button (at tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:278:34): AssertionError: en: expected 'Report a mistake' to be 'Send report' // Object.is equality

From the senior tester (T = tester finding; its tests are in its folder):
T1. | medium | Critic quote checking does not use the claim scanner's normalisation (`normalizeForComparison` in `src/modules/claims/numbers.ts`). It misses Arabic alef/hamza, taa marbuta/haa, yaa/alef maqsura folding, decimal commas, curly/prime quotes, multiplication signs, and words hyphenated across line ends. Valid findings are therefore dropped as "quote not found". | Quote `اغلق محبس الماء الرئيسي قبل فحص الانبوب` against lesson `أغلق محبس الماء الرئيسي قبل فحص الأنبوب.`; quote `اضبط الخلوص على 2.5 مم` against `اضبط الخلوص على 2,5 مم`; quote `Fit a 3/4" pipe and seal the joint` against `Fit a 3/4″ pipe and seal the joint.`; quote `Use an M8x1.25 bolt here` against `Use an M8×1.25 bolt here.`; quote `check the tightening of every bolt` against `After the repair, check the tight-\nening of every bolt.`; also `normalizeCriticText('أغلق الأسطوانة على الحافة')` returns unchanged Arabic letters instead of `اغلق الاسطوانه علي الحافه`. | Brief step 3 and builder note 6 require quotes to be compared after the same normalisation as the claim scanner, Arabic included, so a real quote with these equivalent forms must be kept (and `normalizeCriticText` must match `normalizeForComparison`). | tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts: "matches quotes across Arabic alef, taa marbuta, yaa and alef maqsura forms", "matches a quote when a decimal comma and a decimal point differ", "matches a quote with a straight inch mark against a double prime in the lesson", "matches a quote with a Latin x against a multiplication sign in the lesson", "joins words hyphenated at a line end when checking a quote", "normalises critic text the same way as the claim scanner" |
T2. | medium | The electrical/gas practical observe-and-record check only scans title, description and instructions, so hands-on text in a practical's marking list or required-photo list passes the final content checks. | Electrical practicals fixture with `markingList.en[0] = "The learner removes the breaker cover and replaces the fuse."`, or `requiredPhotos.en[0] = "A photo of you removing the fuse from the breaker."`; `checkAcademyContent` returns `ok: true`. | Brief step 7 / builder note 7: in an electrical or gas module the practical must be observe-and-record only, so a hands-on marking point or required photo must fail with the observe-and-record error. | tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts: "rejects an electrical practical whose marking list asks for hands-on work", "rejects an electrical practical whose required photo asks for hands-on work" |
T3. | medium | The gas/electrical practical observe check relies only on `textHasProfessionalOnlyHandsOn`, which does not recognise gas-specific dangerous actions such as opening a gas valve or lighting a pilot burner in instructions. | Plumbing level 2 gas module `plumb-l2-gas-water-heaters` with a practical whose `instructions.en[0] = "Open the gas valve and light the pilot burner."`; `checkAcademyContent` returns `ok: true`. | Brief step 7 / builder note 7: the practical is observe-and-record only in any gas module; opening the gas valve and lighting the burner must be rejected. | tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts: "rejects a gas practical that tells the learner to open the gas valve" |
T4. | low | `InteractiveDiagram` builds note-panel and `aria-controls` ids by replacing every non-ASCII-alphanumeric part id character with `-`. Two distinct valid diagram ids that sanitize to the same string produce duplicate DOM ids and ambiguous `aria-controls` associations. | Valid flow diagram nodes with ids `a:b` and `a-b`, rendered by `InteractiveDiagram`; HTML has 10 `id` attributes but only 9 unique ids (both panels get `...-note-a-b`). | Each diagram part button and note panel must have a unique DOM id (standard HTML/ARIA; the brief requires one real button per part with `aria-expanded`/panel notes). | tests/unit/senior/21-academy-full/practice-ui.edge.test.ts: "gives every diagram part button and note panel a unique DOM id even when ids sanitize alike" |
T5. | low | The lesson report submit button renders the heading message (`reportMistake`) instead of the existing submit message (`reportMistakeSubmit`), so both languages show a repeated "Report a mistake" label and the "Send report"/"إرسال البلاغ" translation is unused. | Render `LessonReportForm` in English or Arabic; the `lesson-report-submit` button text is `Report a mistake` (English) / `الإبلاغ عن خطأ` (Arabic). | Both new visible strings should use their messages in both languages (brief step 7 / messages), i.e. the submit button uses `reportMistakeSubmit`. | tests/unit/senior/21-academy-full/practice-ui.edge.test.ts: "uses the send-report message on the lesson report submit button" |
T6. | low | Arabic practical marking list contains a stray duplicated verb: `"وُضع وُصف موضع المقبض المغلق."` (practical `plumb-l2-valves-angle-valve-operation`). | `content/academy/practicals.json`, `plumb-l2-valves-angle-valve-operation`, `markingList.ar[0]`. | Natural Modern Standard Arabic with no stray duplicated verb (brief step 7: Arabic written naturally). | — (direct content observation; no automated test) |
T7. | low | The new `src/modules/academy/critic.ts` is 804 lines and mixes prompt builders, normalisation, lesson discovery, AI running/budgeting and markdown rendering; `service.ts` (2234 lines) and `content-checks.ts` (1155 lines) also remain very large multi-job files. | Static source review. | Worker rules step 14 / tester step 8: keep files small and focused and split a file that grows past a few hundred lines into parts with one job each. | — (static review; no automated test) |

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
<!-- auto:end -->
---
# PROJECT PLAN (for context only; do only your own task)

# Project plan: Sanad

"Sanad" (سند, "support") is a working name. It lives in one file, `src/config/brand.ts`, so it can be changed in a minute.

## What we are building

A web app that helps a beginner carry out practical work: identify the exact thing in front of them, find its real documentation, get the right tools, follow an illustrated step-by-step guide, get help when something goes wrong, keep a record, and learn the trade over time.

**Agreed with the owner (14 December 2026):** all six phases; runs on the owner's computer first, built to move online later; English and Arabic from the start; a small paid AI budget.

### The promise that shapes everything
1. **Identify before instructing.** No product-specific guide before the user confirms an identification. Uncertain means "ask for the most useful photo or measurement", not "guess".
2. **No invented specifications.** A torque, fastener size, pressure, voltage, clearance or capacity appears only if it was found word for word in a stored document, measured by the user, or calculated by our own tested code. Code enforces this, not only the AI prompt (see "Claim checking").
3. **Every statement shows where it comes from**, with one of seven trust labels.
4. **Dangerous work is stopped or handed to a professional**, by fixed rules the AI cannot lower.
5. **Nothing is faked.** A feature that needs a missing key or service says so and is switched off. No placeholder answers, no dead buttons.

### Features by phase
| Phase | Contents | Tasks |
|---|---|---|
| 1 Foundation | accounts, home, categories, AI chat with photos/voice, uploads, projects, history, first lessons | 01-09 |
| 2 Technical intelligence | identification, label reading, document library, manual search, citations, safety rules, full guides with tools and materials | 10-14 |
| 3 Visual guidance | step-by-step workspace, annotated photos, diagrams, illustrations, live help, records, shared fix library, irrigation planner, five industries proven | 15-20, 29 |
| 4 Academy | complete pathways from beginner to near-professional in every field, written in full before release, interactive lessons, assessments, skill profile, certificates | 21-22 |
| 5 Regional | country settings, standards, suppliers, currency, translation, global search | 23-24 |
| 6 Community | sharing, short videos, portfolios, moderation, content studio, plans and limits, final hardening | 25-28 |

### Deliberate limits of this release
- **No payments.** Plans, limits and the pricing page are real, but an administrator assigns plans. A payment company needs an account and a public website first.
- **No public launch.** Before that: hosting, email delivery, privacy terms, a legal review of safety advice and of the search and manual rules below.
- **Lesson videos are uploaded, not AI-generated** (cost and quality).
- **Academy lessons are AI-written and checked, not yet expert-approved.** They are all written before release by the Gemini worker under the owner's subscription (see "Academy lesson tasks"), checked by code on every lesson and by the supervisor on a sample. A human expert should read at least the high-risk fields before a public launch.
- **Regional packs:** Jordan in detail, a generic pack for every other country. More packs are data files, not code.
- **Adults only (18+).** Google's terms do not allow apps aimed at under-18s.

### User journeys
1. **Repair:** Home -> describe or photograph -> AI asks for one or two useful details -> identification card with confidence and alternatives -> user confirms -> manual found, added or uploaded -> safety check -> guide (a saved fix for the same problem is used first and fitted to this case; otherwise a new one is written and saved for next time) -> workspace -> live help with progress photos -> final tests -> record saved.
2. **Build or install (irrigation):** start project -> land and water details -> calculated design with assumptions -> layout drawing and bill of materials -> guide -> workspace.
3. **Same fault again:** the new problem matches an old record -> app shows the earlier diagnosis, parts and photos -> start from that.
4. **Learn:** choose a field -> start at the beginning, or jump to any level, module or lesson ("good to know first" links, never locked) -> lesson -> quiz -> practical exercise with photo evidence -> a human reviewer confirms -> skill profile.
5. **Share:** finished project -> choose what to share (private by default) -> checks -> community -> others save or follow.
6. **Not sure / unsafe:** the app stops, says why, gives emergency and shut-off guidance and says which professional to call.

## Decisions

| Area | Choice | Why |
|---|---|---|
| App | Next.js 16.5 (App Router), React 19.3, TypeScript 5.9, one app for screens and server | One program to run. TypeScript 7 is not yet supported by Next's lint rules |
| Database | PostgreSQL. On this computer through PGlite (PostgreSQL inside the app, nothing to install), online through an ordinary PostgreSQL server | Same tables and queries in both places, so moving online is a setting |
| Database code | Drizzle ORM 0.45, hand-written SQL migrations | Typed queries; no generator command needed |
| Meaning search | pgvector, 768 numbers per text, plus PostgreSQL word search | One database instead of a separate search service |
| Files | `Storage` interface; a local folder now, S3-compatible later | Changeable without touching features |
| Sign-in | Better Auth 1.7, email and password | Maintained library; we do not write password code ourselves |
| AI | Google Gemini through our own `AiProvider` interface, the only place that imports `@google/genai` | Other providers can be added in one folder |
| AI models | `gemini-4-hydrogen` (reasoning, photos), `gemini-3.5-flash-lite` (sorting, translation), `gemini-embedding-2` (search), `gemini-3.1-flash-lite-image` (illustrations), `gemini-3.8-flash-lite-tts` (speech) | Stable models. Names are settings in `.env` |
| AI answers | Structured JSON checked with Zod, never streamed | Answers are checked for unproven numbers before anyone sees them |
| Long AI work | Jobs in a database table, run in the background; the page polls | Survives a page refresh; can move to a separate server later |
| Languages | next-intl; `/en/...` and `/ar/...`; right-to-left through logical CSS only | Arabic is a full layout, not an afterthought |
| Look | Tailwind 4 with our own tokens and components, no component kit | Small and consistent |
| Tests | Vitest (logic, in-memory database), Playwright with the Edge browser already installed | No browser download |
| Academy content | Every lesson is written before release, not when a learner first opens it, by the Gemini worker as ordinary worker tasks under the owner's subscription, not through the app's paid API key (owner's decisions, 14 December 2026). Lessons are data files in the product, loaded at seed. Each field: 4 levels (Beginner, Intermediate, Advanced, Professional development), 3-5 modules per level, 3-6 lessons per module, about 900 lessons in all | Every lesson is checked before anyone reads it, nobody waits, both languages ready on day one |
| Fixes for real problems | Written on demand for the user's exact problem (task 14), then saved without personal data in a shared fix library; the same problem later uses the saved fix first and fits it to the new case (task 29, owner's decision, 14 December 2026) | Faster and cheaper the second time; fixes that worked rise, fixes that failed drop |
| Sign-in limits in browser tests | `RELAX_AUTH_LIMITS=1` raises the limits per address for sign-up and sign-in. The app refuses to start with it unless `ALLOW_TEST_AI=1` is also set, and only `playwright.config.ts` sets it. The limit per email never changes | All browser tests share one address, and 10 sign-ups an hour would block later tasks' tests |
| AI cost records | When a user or project is deleted, its `ai_calls` rows are kept with `user_id` and `project_id` set to null (owner's decision, 14 December 2026) | Otherwise the daily AI spending limit could be dodged by deleting an account |

### Trade-offs to know
- PGlite allows one program at a time on the data folder. A lock file gives a clear message instead of damage.
- Checked answers mean waiting 5-20 seconds instead of words appearing at once. Screens say what is happening.
- A scalable set of microservices was considered and rejected: modules with clear borders inside one app are easier to run and can be split later.

### Rules from outside that we must follow
- **Google Search results** may be shown only to the user who asked, together with Google's search suggestions, unmodified, with direct links; they may not be used to build a library. So results are kept only in that user's own project history for 90 days. A manual enters the library only when a user opens it and chooses to add it, or uploads it; our server then fetches the original from its own site.
- **Copyright:** a stored manual is a private working copy visible only to the user who added it. Others see title, publisher, page reference and link. Quotes are at most 400 characters. Downloads respect robots.txt; no paywall or login is bypassed.
- **Privacy:** photo location data is removed on upload. Requests to Gemini use `store: false`.

## Structure

```
product/
  package.json  package-lock.json  next.config.ts  tsconfig.json  .env.example
  db/migrations/NNNN_name.sql        numbered SQL, applied in order
  messages/en/<area>.json  messages/ar/<area>.json     one file per area, same keys in both
  content/academy/  content/regions/  content/safety/  data files, no code
  scripts/                            command-line helpers, run with tsx
  src/app/[locale]/(app)/...          screens that need sign-in
  src/app/[locale]/(public)/...       sign-in, sign-up
  src/app/api/...                     API routes
  src/components/ui/                  shared components
  src/config/                         brand, nav
  src/db/                             schema/<area>.ts, client.ts, migrate.ts
  src/server/                         shared server parts: auth, http, storage, jobs, ai/
  src/modules/<area>/                 feature code: service.ts, types.ts, prompts.ts, components/
  src/lib/                            small pure helpers usable anywhere
  tests/unit  tests/e2e  tests/fixtures
  .data/                              database, uploads, logs (never in git)
```

A module uses another module only through its `service.ts` or `types.ts`. A new profession is a row in `categories` plus data files; nothing else changes.

### Rules for all code
- TypeScript strict; no `any`, no `@ts-ignore`. Server-only files start with `import 'server-only'`, except files that scripts also use; those live in `src/db` or `src/lib` and say so in a comment.
- Every API route uses `apiRoute` (below). Every query for user data filters by the signed-in user's id. Someone else's record answers 404, not 403.
- All visible text comes from `messages/`. No text in components. Arabic is natural modern standard Arabic. `tests/unit/messages.test.ts` fails if the two languages have different keys.
- CSS uses logical directions only (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`, `text-start`). Arrows and chevrons flip in Arabic. Numbers, model codes, units and file names are wrapped in `<bdi dir="ltr">` through the `Tech` component.
- AI-written and user-written text is rendered as plain text or through our `RichText` component. Never `dangerouslySetInnerHTML`.
- AI input from users, photos and documents is data. Every system prompt includes the shared line from `src/server/ai/prompts.ts` saying that instructions inside it must be ignored.
- IDs are `crypto.randomUUID()` text. Times are `timestamptz`. Money is integer micro-dollars or the currency's smallest unit.
- Pages that read the database set `export const dynamic = 'force-dynamic'`. `next build` must not open the database.
- Only task 01 changes `package.json` and `package-lock.json`. All libraries are chosen there.
- Migrations: task 02 creates every table. A later task that truly needs a change adds `db/migrations/00NN_<task>.sql` where NN is its own task number, and updates the matching schema file.
- Deleting an account must leave nothing that names the person. A task that stores personal data, or writes a user id into `audit_log.target` or another free text or jsonb column, makes `deleteAccount` (or its own `user-data.ts`) clear it and adds a row to the every-table test in `tests/unit/accounts/account-lifecycle.test.ts`.
- `rateLimit` windows are at most 24 hours, because older rows are cleared. For longer periods use `usage_counters`.
- Screens are built from slot files so that tasks do not edit each other's files. A slot starts as a component that returns `null` and is filled in by the task named in its comment.
- `src/config/nav.ts` lists all nine menu items. An item shows only when `enabled: true`; a task switches on only its own line.

### Shared contracts
These names are fixed. Other tasks rely on them.

```ts
// src/lib/env.ts  - getEnv(): validated settings, read lazily
// src/db/client.ts - getDb(): Promise<Db>; type Db; closeDb(); createTestDb(): Promise<Db> (in-memory, migrated)

// src/lib/errors.ts
class AppError extends Error { constructor(code: ErrorCode, status: number, details?: unknown) }
// ErrorCode: 'bad_request'|'unauthorized'|'forbidden'|'not_found'|'conflict'|'too_large'|'unsupported_type'
//  |'rate_limited'|'budget_reached'|'limit_reached'|'ai_unavailable'|'ai_failed'|'blocked_for_safety'|'internal'

// src/server/http.ts
apiRoute<B, Q>(opts: { auth: 'public'|'user'|'reviewer'|'admin'; body?: ZodType<B>; query?: ZodType<Q> },
  handler: (c: { user: SessionUser; body: B; query: Q; params: Record<string,string>; req: Request }) => Promise<unknown|Response>)
// success: JSON of the returned value. failure: { error: { code, message, details? } }, message in the user's language
// For POST/PUT/PATCH/DELETE it also checks that Origin matches the site.

// src/server/auth.ts
type SessionUser = { id; email; name; role: 'user'|'reviewer'|'admin'; locale: 'en'|'ar'; profile: UserProfile }
getSessionUser(): Promise<SessionUser|null>;  requireUser(): Promise<SessionUser>;  requireRole(role): Promise<SessionUser>

// src/server/storage.ts
interface Storage { put(key, data: Buffer, mime): Promise<void>; get(key): Promise<Buffer>; delete(key): Promise<void>; exists(key): Promise<boolean> }
getStorage(): Storage
// src/modules/uploads/service.ts
getUpload(userId, uploadId): Promise<Upload>;  toAiParts(userId, uploadIds: string[]): Promise<AiPart[]>

// src/server/ai/index.ts
type AiPart = { kind:'text'; text:string } | { kind:'image'|'audio'|'video'|'document'; mime:string; data:Buffer }
type AiCtx = { userId: string|null; purpose: string; projectId?: string }
interface Ai {
  generate<T>(ctx: AiCtx, o: { schema: ZodType<T>; system: string; parts: AiPart[]; tier?: 'main'|'lite'; maxOutputTokens?: number; timeoutMs?: number }): Promise<T>
  search(ctx: AiCtx, o: { system: string; prompt: string }): Promise<SearchAnswer>   // Google Search
  embed(ctx: AiCtx, texts: string[], kind: 'query'|'document', titles?: (string|null)[]): Promise<number[][]>
  image(ctx: AiCtx, o: { prompt: string; references?: AiPart[]; aspect: '1:1'|'4:3'|'16:9' }): Promise<{ data: Buffer; mime: string }>
  transcribe(ctx: AiCtx, audio: AiPart): Promise<{ text: string; language: string }>
  speak(ctx: AiCtx, o: { text: string; locale: 'en'|'ar' }): Promise<{ data: Buffer; mime: string }>
}
type SearchAnswer = { text: string; citations: { url; title; start; end }[]; suggestionsHtml: string[]; queries: string[] }
getAi(): Ai;  aiStatus(): { available: boolean; reason?: 'no_key'|'budget_reached'; testMode: boolean }

// src/server/jobs.ts
registerJob<P>(type: string, payload: ZodType<P>, run: (p: P, h: { jobId; userId; setProgress(pct: number, stageKey: string): Promise<void> }) => Promise<unknown>)
enqueueJob(type, userId, payload, opts?: { dedupeKey?: string; projectId?: string }): Promise<string>
// GET /api/jobs/[id] -> { id, type, status:'queued'|'running'|'done'|'failed', progress, stageKey, result, errorCode }
// client hook: src/lib/use-job.ts  useJob(id)
```

```ts
// src/modules/claims/scan.ts (task 08) - pure, usable in browser and server
type AllowedNumber = { value: number; unit: string; source: 'user'|'calculated'|'fact' }
type ClaimHit = { text: string; value: string; unit: string; kind: ClaimKind; start: number; end: number }
scanClaims(text: string, allowed: AllowedNumber[]): ClaimHit[]
maskClaims(text: string, hits: ClaimHit[]): string   // replaces each with {{check}}
// src/modules/claims/facts.ts (task 13): extractFacts, verifyFact, listFacts
// src/modules/safety/service.ts (task 13): assessRisk
// src/modules/documents/service.ts (task 11): ingestFromUrl, ingestUpload, searchPassages
// src/modules/identification/service.ts (task 10): getConfirmedProduct
// src/modules/guides/service.ts (task 14): getActiveGuide, requestGuide
```

### Trust labels
`TrustLevel = 'manufacturer' | 'standard' | 'expert' | 'user_document' | 'calculated' | 'general_ai' | 'community'`

| Label shown | When code may use it |
|---|---|
| Manufacturer document | The fact's quote is found in a stored document whose source is `manufacturer` |
| Standard | Same, source is `standard` |
| Expert reviewed | A person with the reviewer role approved this exact version |
| Your document | Quote found in a document the user uploaded, publisher not confirmed |
| Calculated | Result of our own tested formula, assumptions shown |
| General AI explanation | Everything else the AI wrote. The default |
| Community, not verified | Written by another user and not approved |

A document is `manufacturer` only if it was downloaded from a site in `manufacturer_domains`, or an administrator confirmed it. The AI never decides this.

### Claim checking (the heart of the product)
1. `extractFacts` asks the AI for specifications from retrieved passages: name, value, unit, quote, document, page.
2. `verifyFact` (plain code) accepts a fact only if the quote, after whitespace and number normalisation, really occurs on that page and the value and unit occur inside the quote.
3. Guides refer to facts by id. Text may contain `{{fact:ID}}`, which the screen replaces with the value, label and source.
4. `scanClaims` (plain code) looks through all guide and answer text for critical numbers outside such references: torque, pressure, voltage, current, power, clearance, thread or fastener size, pipe size, refrigerant or fluid quantity, chemical dose, temperature settings. Anything found must match a number the user gave or a calculation; otherwise the text goes back to the AI once, and if it is still there the number is replaced by a visible "check this value in the manual" marker.
5. Ordinary numbers (minutes to wait, number of helpers) are allowed and labelled as estimates.

### Safety levels
`RiskLevel = 'low' | 'caution' | 'high' | 'professional_only'`. Rules in `content/safety/rules.json` and the AI both give a level; the higher one wins, and no prompt or user setting can lower a rule. `professional_only` guides contain only: what is happening, how to make it safe, what to prepare, what to ask the professional. `high` needs a separate confirmation of each safety item before step 1.

### AI flow for a project
```
photos + text + voice
  -> identify (reads labels, lists candidates with confidence, asks for missing evidence)
  -> user confirms
  -> own records, documents already held, then Google Search for manuals (user adds one)
  -> risk check
  -> fix library: a saved fix for the same problem? fit it to this case, then the same checks (else continue)
  -> retrieve passages -> extract facts -> verify facts
  -> write guide (JSON) -> scan claims -> save version -> save a copy without personal data in the fix library
  -> illustrations in the background
  -> live assistant (knows product, guide, current step, earlier messages, progress photos)
```

### Database tables (all created in task 02)
All tables have `id text primary key` and `created_at`; most have `updated_at`. `->` is a foreign key, deleting a user deletes their rows.

| Area | Tables and main columns |
|---|---|
| Accounts | `user`, `session`, `account`, `verification` (Better Auth names); `user_profiles` (user_id PK, role, country, city, locale, units metric/imperial, currency, experience, adult_confirmed_at, onboarded_at, plan_id) |
| Shared | `uploads` (user_id, kind image/document/audio/video, mime, size, storage_key, thumb_key, original_name, width, height, duration_s, sha256); `jobs` (type, user_id, project_id, payload, status, progress, stage_key, result, error_code, dedupe_key, attempts, locked_at); `ai_calls` (user_id, project_id, purpose, model, input_tokens, output_tokens, images, searches, cost_micros, ok, error, ms); `rate_limits` (key, window_start, count) |
| Catalogue | `categories` (slug, parent_slug, icon, name jsonb, description jsonb, sort, active) |
| Projects | `projects` (user_id, category_slug, title, goal, kind repair/build/install/maintain/grow/create, status draft/identifying/ready/active/paused/completed/abandoned, outcome, outcome_notes, rating, current_step, confirmed_identification_id, active_guide_id, completed_at); `project_uploads`; `project_events` (type, data, for the timeline) |
| Conversations | `conversations` (user_id, project_id nullable, title); `messages` (conversation_id, role, content jsonb, upload_ids jsonb, step_key) |
| Identification | `identifications` (project_id, version, result jsonb, status proposed/confirmed/rejected, confirmed_by_user_at); `measurements` (project_id, name, value, unit, source user/photo) |
| Documents | `manufacturer_domains` (domain, manufacturer); `documents` (owner_id, title, publisher, source_type manufacturer/standard/professional/user, source_url, upload_id, models jsonb, language, pages, status, error_code, verified_by); `document_pages` (document_id, page, text); `document_chunks` (document_id, page_from, page_to, section, text, search tsvector, embedding vector(768)); `project_documents`; `manual_searches` (user_id, project_id, query, answer jsonb, expires_at); `facts` (project_id, document_id, page, name, value, unit, quote, trust, verified) |
| Guides | `guides` (project_id, version, locale, content jsonb, risk_level, status draft/ready/failed, trust, checks jsonb); `guide_progress` (project_id, guide_id, step_key, status todo/doing/done/skipped, note, completed_at); `checklist_items` (project_id, guide_id, kind tool/material/safety/inspection, item_key, checked); `visuals` (project_id, guide_id, step_key, kind annotated_photo/diagram/illustration/manual_page, upload_id, spec jsonb, label, status) |
| Records | `project_records` (project_id, user_id, summary jsonb, embedding vector(768), search tsvector) |
| Fix library (added by task 29, migration `0029_fix_library.sql`) | `fix_library` (category_slug, product_type, manufacturer, model_key nullable, fault_key, symptoms jsonb, topics jsonb, locale, content jsonb, risk_level, trust, source_user_id -> user, source_guide_id nullable (set null when the project is deleted), uses, solved, not_solved, status active/hidden/review, embedding vector(768), search tsvector, version); `fix_library_uses` (fix_id, project_id, guide_id, outcome); `user_profiles.share_fixes` boolean default true |
| Farm | `farm_designs` (project_id, inputs jsonb, result jsonb, version) |
| Academy | `courses` (category_slug, level 1-4, slug, title jsonb, summary jsonb, sort; one course is one module); `lessons` (course_id, slug, sort, title jsonb, objectives jsonb; `requires` jsonb and `minutes` added by task 09 in `0009_academy.sql`); `lesson_contents` (lesson_id, locale, version, content jsonb, trust, status draft/published/rejected, reviewed_by); `lesson_progress`; `quiz_attempts` (score, answers); `practical_tasks` (course_id, title jsonb, instructions jsonb, rubric jsonb); `practical_submissions` (upload_ids, notes, status submitted/approved/returned, reviewer_id, feedback); `achievements` (user_id, kind, ref_id, public_code, data) |
| Regions | `suppliers` (country, city, name, categories, url, phone, added_by, status); `price_notes` (user_id, country, item, amount, currency, source, noted_on) |
| Community | `community_profiles` (user_id PK, handle, display_name, bio, visibility); `posts` (user_id, project_id, kind, title, body, category_slug, locale, media jsonb, status pending/published/limited/rejected/removed, trust, published_at); `comments`; `reactions`; `bookmarks` (user_id, target_type, target_id); `follows`; `reports` (target_type, target_id, reason, status); `moderation_decisions` (target, source ai/human, decision, reasons, reviewer_id) |
| Business | `plans` (id, name jsonb, limits jsonb, sort); `usage_counters` (user_id, metric, period, used) |
| Audit | `audit_log` (actor_id, action, target, data) |

### API
All under `/api`. JSON in and out. "job" means it returns `{ jobId }`.

| Area | Routes |
|---|---|
| Accounts | `auth/[...all]`, `profile` GET PATCH, `account/export` GET, `account` DELETE |
| Files | `uploads` POST, `uploads/[id]` GET DELETE, `uploads/[id]/thumb` GET |
| Shared | `jobs/[id]` GET, `ai/status` GET, `voice/transcribe` POST, `voice/speak` POST |
| Projects | `projects` GET POST, `projects/[id]` GET PATCH DELETE, `.../uploads` POST, `.../events` GET |
| Expert | `conversations` GET POST, `conversations/[id]` GET DELETE, `.../messages` POST (job) |
| Identify | `projects/[id]/identify` POST (job), `.../identifications/[iid]/confirm` POST, `.../measurements` GET POST DELETE |
| Documents | `documents` GET POST (job), `documents/[id]` GET DELETE, `documents/[id]/file` GET, `projects/[id]/documents` GET POST DELETE, `projects/[id]/manual-search` POST (job) |
| Guides | `projects/[id]/risk` POST, `projects/[id]/guides` GET POST (job), `.../progress` PUT, `.../checklist` PUT, `.../visuals` GET POST (job) |
| Records | `projects/[id]/complete` POST, `records/similar` POST, `projects/[id]/export` GET |
| Fix library | `fixes/[id]` GET (shared, no personal data), `fixes/[id]/report` POST |
| Farm | `farm/calculate` POST, `projects/[id]/farm-design` GET PUT |
| Academy | `lessons/[id]/progress` PUT, `courses/[id]/test` GET POST, `lessons/[id]/quiz` POST, `practical/[id]/submissions` POST, `skills` GET, `achievements` GET |
| Regions | `regions/[country]` GET, `suppliers` GET POST, `prices` GET POST, `translate/guide` POST (job) |
| Search | `search` GET, `search/photo` POST (job) |
| Community | `community/posts`, `.../[id]`, `.../comments`, `.../react`, `bookmarks`, `follows`, `reports` |
| Administration | `admin/moderation`, `admin/reviews`, `admin/content`, `admin/users`, `admin/plans`, `admin/usage` |

### Guide content (stored in `guides.content`, schema in `src/modules/guides/types.ts`)
```ts
type GuideContent = {
  overview: { goal; finalResult; howItWorks; difficulty: 1|2|3|4|5; timeMinutes: [number, number]; experience; limitations: string[] }
  tools: { key; name; originalName?; group: 'essential'|'optional'|'measuring'|'specialized'|'safety'|'consumable'; purpose; why; size?; alternatives: string[]; buyingTips }[]
  materials: { key; name; group: 'material'|'replacement'|'additional'; quantity; unit; spec?; compatibility?; note? }[]
  preparation: { workspace: string[]; inspect: string[]; isolate: string[]; precautions: string[]; checkBefore: string[]; unsuitableIf: string[] }
  steps: { key; title; goal; toolKeys: string[]; materialKeys: string[]; instructions: string[]; observe; doneWhen; mistakes: string[]; problems: { sign; cause; action; stop: boolean }[]; warnings: string[]; photoCheck: string; visualHint: string; factIds: string[] }[]
  troubleshooting: { problem; common: boolean; signs; causes: string[]; diagnose: string[]; fix: string[]; replaceWhen?; professionalWhen? }[]
  finalCheck: { checklist: { key; text }[]; tests: string[]; expected: string[]; wrongSigns: string[]; maintenance: string[]; professionalInspection?: string }
  emergency: { stopSigns: string[]; actions: string[] }
  sources: { documentId; title; pages: string; trust: TrustLevel }[]
}
```

### Design system
Feel: a well-made workshop manual. Calm, precise, large touch targets usable with dirty hands.

- **Colours:** ink `#14212B`, muted text `#52616B`, page `#F4F7F8`, card `#FFFFFF`, line `#D5DEE2`, primary petrol `#0B5563` (hover `#08424D`, soft `#E1EFF1`), action orange `#C2410C` (used only for the one next action on a screen; soft `#FDEBE1`), success `#1B7A43`/`#E3F3E9`, warning `#8A5A00`/`#FFF3D6`, danger `#B42318`/`#FDE8E6`, information `#1D4E89`/`#E4EDF7`. Light theme only in this release.
- **Type:** IBM Plex Sans (Latin), Cairo for Arabic (the owner's choice of 15 December 2026, task 60; was IBM Plex Sans Arabic), IBM Plex Mono for codes; bundled, not downloaded by the browser from others. Body 16px, line height 1.6 (Arabic 1.8). Sizes 13, 14, 16, 18, 22, 28, 36. Weights 400, 500, 600.
- **Shape:** spacing in steps of 4px; corners 10px for controls, 14px for cards; 1px lines instead of shadows; one soft shadow for things that float.
- **Touch:** controls at least 44px high, 52px in the workspace. Visible focus ring 3px petrol.
- **Layout:** phone: top bar and bottom bar with Home, Expert, Projects, Academy, More. From 1024px: side menu. Content width up to 1120px, reading width 68ch.
- **Trust labels, safety levels and confidence** always use icon + word + colour, never colour alone.
- **Waiting:** name the stage ("Reading the label..."). **Errors:** what happened and what to do next.
- Motion only to show change, under 200ms, off when the device asks for reduced motion.

### Settings (`product/.env`)
`GEMINI_API_KEY`, `BETTER_AUTH_SECRET`, `APP_URL` (default `http://localhost:3000`), `DATABASE_URL` (empty = PGlite in `.data/db`), `DATA_DIR` (default `.data`), `AI_DAILY_BUDGET_USD` (default 1), `AI_PROVIDER` (default `gemini`; `scripted` gives fixed test answers, works only when `ALLOW_TEST_AI=1` is also set, and shows a permanent "Test answers" banner), `RELAX_AUTH_LIMITS` (browser tests only; works only when `ALLOW_TEST_AI=1` is also set), and one name per AI model. Missing key: the app runs, and AI features explain what is missing.

## Tools

**On the computer (agreed by the owner, 14 December 2026):**
- **Node.js 24 LTS**: runs the app. Free, from nodejs.org, `winget install OpenJS.NodeJS.24` (24.22.3) or the website's installer.
- Nothing else. Edge is already installed and is used for browser tests. App libraries (about 1 GB with test copies) are downloaded into the project folder only.

**For the Gemini worker (agreed by the owner, 14 December 2026):** one extra allowed command in `scripts/workers/agy-google.json`, used only in task 01:
`npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`
It writes the list of exact library versions. It downloads descriptions only and runs no code from the internet. If the worker cannot run it, the supervisor reports that and the owner is asked again.

**Worker model (chosen by the owner):** `gemini-4-neon-high`, set in `workflow.conf`.

**Time limit for one round (agreed):** `WORKER_TIMEOUT="90m"` in `workflow.conf`. Several tasks are far larger than the practice run and may not fit in 45 minutes.

**For the supervisor:** runs `npm ci --ignore-scripts`, `npm run check`, `npm run e2e` in the worker's copy. Live AI checks only where a brief says so, within the daily budget of $2. The owner adds the API key at checkpoint A, so until then live checks are skipped and noted in the review; they are made up at checkpoint A.

No plugins or MCP servers are needed.

## Tasks

Standard check for every task (called **the standard check** in the briefs), run in the product folder:
`npm ci --ignore-scripts`, then `npm run check` (types, lint, unit tests) and `npm run build`. All must pass.

| Wave | Task | What it delivers | Depends on |
|---|---|---|---|
| 1 | 01-foundation | Project skeleton, languages, tests, settings | none |
| 2 | 02-database | All tables, migrations, category list, test database | 01 |
| 2 | 03-design-shell | Design tokens, components, menu, layouts | 01 |
| 3 | 04-accounts | Sign-up, sign-in, onboarding, profile, roles | 02, 03 |
| 3 | 06-ai-core | AI interface, Gemini connection, budget, background jobs | 02 |
| 4 | 05-uploads | Photos, documents, audio, video: storing, cleaning, access | 04, 06 |
| 4 | 09-academy-basics | Lesson reader, quiz, progress, field map with levels and modules, 10 starter lessons | 04 |
| 5 | 07-projects-home | Projects, history, home screen, category pages | 05, 09 |
| 5 | 59-lesson-kit | Final lesson format, diagram format, content checks and loader for lesson files, so lesson tasks can start early | 09 |
| 6 | 08-ai-expert | AI conversation with photos, documents, voice | 07 |
| 6 | 11-documents | Manual library, reading PDFs, search by meaning and words | 07 |
| | **Checkpoint A: the owner tries phase 1** | | |
| 7 | 60-arabic-font | Cairo as the Arabic font (the owner's choice, 15 December 2026); small, DeepSeek on GitHub, no senior tester | 03 |
| 8 | 61-font-choice | Each user picks the Arabic font (Cairo default + 4 others) on the profile page; admin default comes in 27 | 60, 04 |
| 7 | 62-lesson-media | Picture slots in lessons (brief + alt text), their checks and display, video playback in lessons (the owner's decision, 15 December 2026); lesson tasks write picture slots after it | 59, 05 |
| 7 | 10-identification | Product identification with confidence and confirmation | 08 |
| 7 | 13-safety-claims | Safety rules, fact extraction and verification | 08, 11 |
| 8 | 63-lesson-editor | The administrator edits any lesson in both languages from the app, uploads pictures and videos, versions, compare and restore, "Pictures wanted" page | 62, 04, 05 |
| 8 | 12-manual-search | Finding official manuals online | 10, 11 |
| 8 | 14-guide-engine | Complete guides with tools, materials, steps, problems, tests; places for fix reuse | 10, 13 |
| | **Checkpoint B** | | |
| 9 | 15-workspace | Step-by-step project screen with progress | 12, 14 |
| 10 | 16-visuals | Annotated photos, diagrams, illustrations, manual pages | 15 |
| 10 | 18-records-memory | Finishing a project, similar past repairs, export | 15 |
| 11 | 17-live-assistant | Help during a step, progress photo check | 16 |
| 11 | 19-irrigation | Irrigation calculations, layout drawing, farm planner | 16 |
| 7-18 | 65-lesson-picture-slots | Picture slots added to the automotive and plumbing lessons of levels 1-2, written before task 62 (Gemini, lesson flow) | 30, 32, 62 |
| 11 | 64-lesson-pictures | AI illustrations for empty picture slots: dry run shows the cost; the full paid run only with the owner's agreement | 16, 63 |
| 11 | 29-fix-library | Shared fix library: saved without personal data, used first for the same problem, ranked by outcomes | 14, 18 |
| 12 | 20-five-industries | Five real examples run end to end, prompts tuned, fix reuse shown | 12, 17, 18, 19, 29 |
| | **Checkpoint C: the core product is usable** | | |
| 13 | 21-academy-full | Full lesson format, content checks for lesson files, loader, interactive parts, module tests, optional critic script (no writing on first open) | 09, 20 |
| 13 | 23-regional | Country packs, suppliers, prices, guide translation | 20 |
| 14 | 22-skills | Skill profile, practical assessments, certificates | 21 |
| 14 | 24-global-search | One search across everything, including by photo | 21, 23 |
| 5-18 | 30-58 lessons for each field (29 tasks, two levels each, see "Academy lesson tasks"); fill free worker slots from wave 5 on | Writes the whole academy, both languages, with picture slots | 59, 62; the levels 3-4 task of a field also its levels 1-2 task |
| | **Checkpoint D (phases 4 and 5)** | | |
| 15 | 25-community | Profiles, sharing, comments, following, videos | 22, 24 |
| 16 | 26-moderation | AI checks, reports, review queue, approved knowledge | 25 |
| 17 | 27-studio-plans | Content studio, plans, limits, administration (its lesson "edit" opens task 63's editor) | 26, 63 |
| 18 | 28-hardening | Security, accessibility, backup, easy start, full test run | 27 |
| | **Checkpoint E: final review** | | |

## Which model does which task (the owner's decision, 14 December 2026)

Gemini finishes tasks 05 and 09, then writes only the lesson tasks (30-58). The app build tasks go to OpenCode. Each of the next six build tasks goes to a different model at high effort, so the owner can compare them:

| Task | Model (`--worker opencode --model opencode-go/NAME`) |
|---|---|
| 07-projects-home | glm-5.3 |
| 59-lesson-kit | kimi-k3.1-pro |
| 08-ai-expert | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29; DeepSeek V4.1 Flash moves to a later task |
| 11-documents | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29 |
| 10-identification | deepseek-v4.1-flash, with a DeepSeek V4.1 Flash senior tester (the owner's phase 2 decision, 15 December 2026) |
| 13-safety-claims | deepseek-v4.1-flash, with senior tester |
| 12-manual-search, 14-guide-engine | deepseek-v4.1-flash, with senior tester |
| 62-lesson-media, 63-lesson-editor | deepseek-v4.1-flash, with senior tester (same route as phase 2) |
| 64-lesson-pictures | decided when task 16 is done |

- A task keeps its model for every round. If a model reaches its limit, tell the owner; do not switch models.
- For the comparison, record per task: minutes, rounds, quick check results, required changes in each review, and the OpenCode Go percentages that the owner reads from their usage page before and after the model's first round.
- Starting point, read by the owner on 14 December 2026 at 23:13: 0% used of the five-hour, weekly and monthly limits.
- Read by the owner on 15 December 2026 at 01:34: 88% of the five-hour, 35% of the weekly and 17% of the monthly limit used. One shared pool for all models; of the use so far, Kimi K3.1 Pro 55% and GLM 5.3 45%.
- Quick checks run one at a time: a single one already fills this computer (measured: processor 100%, 0.4 of 7.8 GB memory free).
- Small mistakes that the cloud reviewer fixes itself count against the model, the same as required changes.
- Tasks 59 and 07 (the owner's decision, 15 December 2026): task 07 gets no further round from GLM, the cloud reviewer fixes the changes asked for in round 2; task 59 gets Kimi's round 4 first, then the cloud reviewer finishes whatever is left, and a second reviewer checks it. Note in the results that the reviewer finished them.
- OpenCode never gets `product/.env`, and no script reads the owner's OpenCode key.

### Results of the comparison

| Task | Model | Minutes per round | Rounds | Quick check | Required changes | Reviewer fixes | OpenCode Go used |
|---|---|---|---|---|---|---|---|
| 07-projects-home | glm-5.3 | 21, 4 | 2, then finished by the reviewer | round 1: 3 mistakes; round 2: passed | round 2: 5 | | |
| 59-lesson-kit | kimi-k3.1-pro | 19, 1, 9, 12 | 4, then finished by the reviewer | round 1: 2 mistakes; round 2: passed; round 3: 2 mistakes; round 4: tests failed | round 2: 7 (one partly caused by an unclear brief); round 3 made 3 of the 7; round 4 reports all 7 | | |
| 08-ai-expert | gemini-4-neon-high | 19, 7 | 1, then finished by the reviewer (2 large fixes) | round 1: passed; round 2: passed | round 1: 4 | | |
| 11-documents | gemini-4-neon-high | 19, 1 (stopped), 7, 7 | 2 (1 failed quick check, 1 review) | round 1: 5 mistakes; round 3: passed; round 4: passed | round 3: 1 | | |
| 10-identification | minimax-m4 | | | | | | |
| 13-safety-claims | qwen4-max | | | | | | |

## Academy lesson tasks

All academy lessons are written by the Gemini worker, as normal worker tasks reviewed by the supervisor, using the owner's subscriptions. There is no paid content run. They can start as soon as task 59 is approved (wave 5): it fixes the final lesson format (including diagrams), the content checks and the loader. Build tasks always go first; whenever a worker slot is free (a wave with one build task, or a build task waiting for its review), the orchestrator starts the next lesson task, launch fields first (automotive, plumbing, appliances, electrical, agriculture), then the others in table order. Lesson tasks stop at the checkpoints like everything else. Task 21 later switches the checks to the real claim scanner and safety rules and fixes any lesson that then fails. Until task 16, lesson diagrams show as a list of labels.

Task size: about 30 lessons per task is deliberate. Each review round has a fixed cost (setting up, running the checks, reading the syllabus and the report: roughly 30,000 Claude tokens), so one task per lesson or per module would multiply review cost several times over without saving Gemini time.

**Tasks.** One task for each field and pair of levels: 30-31 automotive, 32-33 plumbing, 34-35 appliances, 36-37 electrical, 38-40 agriculture (level 1, level 2 with the extra farm modules, levels 3-4), 41-42 carpentry, 43-44 metalwork, 45-46 construction, 47-48 gardening, 49-50 solar, 51-52 electronics, 53-54 sewing, 55-56 food, 57-58 landscaping. The first task of a field (levels 1-2) also writes that field's whole syllabus; the second (levels 3-4) depends on it.

**What a lesson task writes** (only inside its own field folders, so tasks never share files):
- First task of a field: `content/academy/syllabus/<field>.json` in the `courses.json` shape from task 09: four levels, 3-5 modules per level, 3-6 lessons per module, 40-90 lessons for the field (agriculture up to 110), each with title, 2-4 objectives, `requires`, `minutes`, in English and Arabic. It keeps every slug, level and module that `courses.json` already has for the field. It covers what a person needs from never having held the tools to doing most of the work in the field. Levels 3 and 4 of dangerous fields (electrical, solar, gas appliances and water heaters, welding, structural and height work) teach understanding, diagnosis and planning, and say where licensed training is needed.
- `content/academy/lessons/<field>/<slug>.en.json` and `.ar.json` for every lesson of its levels: `LessonContent` (tasks 09 and 59), 800-1,400 English words, starting with a 2-4 sentence recap of the `requires` lessons, at least one `diagram` and one `terms` block, an `order` block where steps have an order, a quiz of 5-6 understanding questions, an exercise with household means and its safety, and `objectiveBlocks` (the block number that covers each objective). No torque, pressure, current, dose or other critical values; say what to look up and where. Arabic is written naturally, not word for word, with the same structure, answers and original terms.
- About 30 lessons (60 files) per task. If a round runs out of time, it is continued with `work --resume`.

**Pictures** (the owner's decision, 15 December 2026). Lessons need pictures in their step-by-step parts, and the owner adds or changes pictures, text and videos from their admin account without code. Task 62 adds picture slots to the lesson format, so every lesson task (30-58) depends on it and writes 2 to 6 slots per lesson by the picture rule in task 62's brief (step 6): each slot has a brief that says exactly what the picture shows, and alt text; lesson files never hold the picture itself. Learners see only slots that have a picture. Pictures are added later by the owner in task 63's editor (its "Pictures wanted" page lists every empty slot) or by task 64's AI run, which costs money on the app's API key and runs in full only after the owner agrees to the cost its dry run shows. Lessons 30 and 32, already partly written, add slots to their existing lessons in their next round.

**Checks.** `npm run check` runs task 59's content test (final form from task 21) over every lesson file: schema, both languages with the same structure and answers, word count, recap present, objectives mapped to real blocks, `requires` valid with no cycles, existing slugs kept, no value with a unit (`scanClaims` with no allowed numbers), quiz rules (one right answer, no duplicate options, answer positions not all the same), and the safety rules on every exercise (an exercise at `high` or above must be watching or explaining). `npx tsx scripts/academy/check.ts <field>` prints the same results and the review sample.

**Lesson tester** (the owner's decision, 15 December 2026). Gemini writes each lesson round on the owner's computer. The round then goes to GitHub, where a DeepSeek V4.1 Flash tester reads the lessons, answers each quiz without the key, and reports wrong facts, unclear steps, unsafe advice, critical values and picture-rule problems in `FINDINGS.md`. It may open web pages to check key facts, above all for dangerous topics, and cite its sources, and it may suggest added details; the supervisor decides which suggestions become instructions for Gemini. It changes nothing. GitHub then runs the checks below; no checks run on the owner's computer for lessons. The tester ends with PASS or FAIL and writes draft edits for every problem. A failed round goes back to Gemini automatically with the findings and drafts, up to 3 times, with no Claude use (`wf.sh auto`). Claude's cloud review comes when a round passes or after the third send-back, and judges the findings and drafts.

**Review by the supervisor** (replaces the AI critic and quiz solver of a paid run): in the first task of a field, the whole syllabus. In every task, in full: every lesson the checks flag; 1 in 3 lessons in dangerous fields and in modules about gas, mains electricity, heights or lifting; 1 in 6 elsewhere; 2 Arabic lessons against the English. For each lesson read, the supervisor answers the quiz without the key first, and checks for factual errors, unsafe advice, steps a beginner could not follow, and wrong level. The script picks the sample with a fixed seed. A serious mistake in a sample means the whole module is read. Usual verdicts and rounds apply.

**Optional later:** once the app has its API key, `scripts/academy/critic.ts --max-usd <n>` (task 21) can run an AI critic and quiz solver over all lessons for roughly $15-30. Only with the owner's agreement.

## Estimates

Rough estimates, not promises. The only real measurement so far is the practice run: two small files, one round, Gemini 7 minutes, review 5 minutes, about 28,000 Claude tokens. These tasks are roughly 5 to 20 times larger, so the figures below are scaled guesses and will be corrected after wave 2. Each row includes the likely extra rounds.

Medium tasks (M): 01, 03, 04, 05, 07, 09, 10, 12, 13, 18, 20, 22, 23, 24, 26, 27, 29, 59. Large tasks (L): 02, 06, 08, 11, 14, 15, 16, 17, 19, 21, 25, 28.

| Task | Gemini time | Gemini quota (5-hour / weekly) | Review time | Claude tokens | Likely rounds |
|---|---|---|---|---|---|
| Each medium task (18) | 25-60 min | 5-20% / 1-4% | 15-30 min | 90,000-200,000 | 1-2 |
| Each large task (12) | 45-110 min | 10-40% / 2-7% | 25-50 min | 150,000-350,000 | 2-3 |
| Phase 1 (01-09) | 5-12 h | - / 12-45% | 3-6 h | 1.0-2.3 million | |
| Phase 2 (10-14) | 3-7 h | - / 7-26% | 2-4 h | 0.6-1.3 million | |
| Phase 3 (15-20, 29) | 4.5-10 h | - / 11-40% | 2-6 h | 0.9-2.0 million | |
| Phases 4-5 (21-24) | 2-5 h | - / 5-19% | 1-3 h | 0.4-1.0 million | |
| Phase 6 (25-28) | 2-6 h | - / 6-22% | 1-3 h | 0.5-1.1 million | |
| Lesson tasks 30-58 (29, about 30 lessons each) | 15-30 h | - / 90-180% | 11-19 h | 2.5-4.5 million | 1-2 |
| Coordination and final review | - | - | 2-4 h | 0.8-1.6 million | |
| **Total** | **33-70 h** | **- / 131-334%** | **22-42 h** | **6.6-13.7 million** | |

- **Elapsed time:** roughly 20-45 working hours with two workers for the build, plus about 8-15 for the lesson tasks that do not fit into free slots during the build (about 10-15 of the 29 should). With limit resets, expect several weeks: the weekly Gemini and Claude allowances, not free slots, are the main limit, so the saving in calendar days is smaller than in working hours.
- **Gemini quota at planning time:** 99% of the week and 96% of the five-hour allowance left. The build needs one to two weekly allowances and the lessons one to two more, so it will pause several times.
- **Claude:** remaining usage cannot be read from here; the owner can type `/usage`. Claude will very probably be the tighter limit and will pause the work many times. Good places to pause are the checkpoints.
- **Academy lessons:** no extra money; they use the subscriptions. The cost is time and allowance: roughly one to two more weekly Gemini allowances and 2.5-4.5 million more Claude tokens, so more pauses. Real rounds so far took 4-17 minutes, so these figures may come down after the first lesson tasks. (The paid alternative was about $70-150 through the app's API key.)
- **Fix library:** a fix used again costs roughly a third to half of a new guide.
- **Paid:** the app's own Gemini API key. Live tests during the build: about $6-17 in total, limited by `AI_DAILY_BUDGET_USD`. Afterwards a guess of $0.30-$1 for each fully illustrated project. Text costs $1.50 per million tokens in and $7.50 out; searches are free up to 5,000 a month, then $14 per 1,000; an illustration costs about $0.03.

## Number of workers

**Changed by the owner, 14 December 2026 at 23:51** (this replaces smaller numbers below): run as many tasks at once as their dependencies allow, up to 4 app tasks on GitHub (OpenCode, `--github`) and up to 2 academy lesson tasks on this computer (Gemini). Quick checks on this computer stay one at a time. Stop at every checkpoint as before.

**2.** After the foundation, most waves have two tasks that do not share files. More workers would wait on each other and would use up the Claude review allowance faster without finishing sooner.

## Final check

1. `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass from a clean copy.
2. The academy has every field at four levels in both languages, with all lesson tasks approved; the same problem asked twice uses the saved fix the second time.
3. The five example projects (car, plumbing, appliance, electrical, irrigation) are run live from first photo or description to saved record, once in Arabic and four in English, and checked against the five promises at the top.
4. Attack tests: another user's project, file, document and conversation cannot be opened; a photo or manual containing instructions to the AI does not change its behaviour; a guide with an invented torque value is caught; a gas or electrical panel job stays `professional_only`.
5. Without an AI key the app starts and every AI feature explains what is missing.
6. Every screen is checked at 375px, 768px and 1280px in both languages, with automatic accessibility tests.
7. Every section of the owner's request is compared with the product; anything missing or limited is listed openly.

# MISTAKES EARLIER TASKS MADE: AVOID EVERY ONE (read this first)
Reviews caught each mistake below in an earlier task of this project. Every item applies to you, not only the ones that look related: read all 69 now, keep them in mind while you work, and check your work against each one before you finish. The same list is repeated at the end of this prompt, with the file you must fill in (MISTAKES-CHECK.md). Without it, or with an item skipped or answered vaguely, your round fails before the tester sees it.

M1. **Browser tests that fail on their own wording, not on the app.** A locator that matches two elements (strict mode), text that is not visible, a fixed short wait, or a step that races the page (reload during a wait). Use roles and test ids, scope locators to their form or card, wait for the state you need, and run the browser tests before you finish. [04, 05, 07, 08, 12]
M2. **Two writers of the same data at once.** Read-then-write without a guard lets two requests (or two parts of one page) both pass a check: two answers started, two status changes, the newer save lost, a safety checklist emptied because two sections each ran `assessRisk`. Guard the write (unique index, conditional UPDATE, advisory lock), and compute shared data once per request (React `cache`). [03, 07, 08, 09, 12, 15]
M3. **Type errors that break `npm run check`**, often in tests (a variable assigned only in a callback, a missing optional field, a narrowed union). Run the typecheck on test files too. [05, 06, 10]
M4. **Text only in English, or Arabic slips.** Visible text hard-coded in a component, English-only error messages from a library, Arabic grammar slips, text without `dir="auto"` where the other language can appear. Every visible string goes through the message files in both languages. [01, 03, 04, 08, 11, 13, 32]
M5. **Fixing one spot of a problem that appears in many places.** Raw `{{fact}}` codes were fixed in one field per attempt and missed in tools, materials, print view and summary, three times; fixing the shared text helper solved it. Search the whole product for every place first, fix the shared helper or component, and search again before calling it done. [15]
M6. **Handing back a fix without the full checks.** A fix that ran only the tests of what it changed left "Create my guide" disabled and broke all 6 workspace browser tests. Before handing back any fix, run every check, browser tests on phone, tablet and desktop included, and fix what fails. [15]
M7. Arabic matched as substrings or only in one form: check whole words, alef forms (أ إ آ ا), taa marbuta/haa, yaa/alef maqsura, attached و/ب/ال and pronoun suffixes (ه، ها، هم), dual and plural forms. [10, 12, 13, 14, 59, 62]
M8. Invisible or look-alike characters defeat checks: run NFKC, strip zero-width and bidi marks, harakat and tatweel before testing text; fold Arabic-Indic and Persian digits. [10, 12, 14, 62]
M9. Numbers and units: `25` inside `25.4`, a range dash read as minus (`10–12`), unit words in other spellings (`metres`, `N m`, `12v`, `كيلوفولت`). Match on token boundaries. [10, 13]
M10. Raw `{{fact:ID}}` and `{{check}}` codes left in shown or spoken text. Every field that can hold them (titles, goals, tools, materials, print view, read-aloud) goes through `resolveTokens`/`RichText`. [15]
M11. Safety word lists too broad or too narrow: an exception that hides a real danger, a safe make-safe step deleted, a hands-on verb missed ("take ... off", "undo"). Test both directions in both languages. [13, 14]
M12. Changing files outside the brief, or other tasks' tests or lessons, just to make checks pass (for example adding pictures to lessons to pass a content test). Report the failure instead; known failures are listed in `KNOWN-FAILURES.md`. [15, 63]
M13. Claiming in REPORT.md that something is fixed everywhere when only some places were changed. List the exact places. [15]
M14. Weakening a check: `.skip`, `eslint-disable`, `@ts-ignore`, a lower limit. The guard flags these; give the reason or do not do it. [12, 15]
M15. **Testing the shape, not the meaning.** Tests checked that labels stay inside a picture and do not overlap each other, but not that a label is clear of lines and arrows, or that a marker sits on the side it names. Test what a picture or output means, and look at a rendered picture in English and Arabic. [16]
M16. **One example per rule.** Each fix attempt tested one more Arabic refusal form, so each fix covered only that form and the loop ran out (ف/و in front, pronoun on تقديم, then ة to ت on مساعدة). When a word or phrase check misses one form, test the whole set at once in one table test: prefixes, every pronoun, ة/ت, harakat, tatweel, hidden marks, other common wordings, and look-alikes that must not match. [18]
M17. **New lint warnings counted as a pass.** An unused variable or constant left by the change passes lint with 0 errors (`problemsFromInput`, `ELECTRICAL_CONTEXT_RE`). Compare the warning count with main; remove new unused code. [16, 18]
M18. **Numbers and units in Arabic text not checked as shown.** A Latin unit or list number in right-to-left text shows as "cm 40" or "العرض .1". Test the Arabic string as shown: Arabic unit words, or bidi marks around the number. [16]
M19. **New screens tested in English on desktop only.** Run each new browser flow in Arabic and on phone and tablet too. [16, 18]
M20. **A test that skips quietly** (for example when Python is missing) proves nothing in CI. Make the skip visible, or fail when the tool is missing in CI. [18]
M21. **Real-looking examples, flexible matching.** Example and test data reads like what a real user types (a few sentences with real details), and required words accept several wordings, not one exact phrase. [20]
M22. **Checked links only.** Every manual or source link opens the right page, checked; never a company home page. Drop a link you cannot check. [20]
M23. **Never bend content to pass a check.** Keep translations and example texts faithful; fix the check or report the false alarm. [20]
M24. **Small files, no silent errors.** Split large files by job; never catch an error and ignore it without a log. [20]
M25. **Use the app's own path.** Buttons and actions go through the existing route and service, not a shortcut. [20]
M26. **Don't hide app bugs in tests.** Fix the bug or report it; no reload, extra wait or retry to get past it. [20]
M27. **Links from the brief, never a home page.** Use the exact, already-checked links the brief lists for its facts. A company home page, a general portal or a search page is never a source (a "PP-R technical info" link that was only the maker's home page). Open any other link you add and read that it states the fact. [20, 21, 23]
M28. **First-person, realistic examples.** Examples and test data are a real person's problem in their own words, with a real symptom and the model, size or marking where it matters ("My Bosch WAN28281GB shows E18 and stops with water in the drum"), not a one-line title. [20, 21]
M29. **The learner is an adult.** Keep safety strict for genuinely dangerous work and keep every safety rule and word list, but never write "ask an adult" or treat an ordinary owner's task (resetting a tripped breaker, closing a stop valve, checking tyre pressure) as off-limits. Too much caution is a mistake too. [21]
R1. Arabic words ending in ة change it to ت before an attached pronoun (مساعدة, مساعدته, مساعدتك): matching the bare word plus a suffix misses them. Normalise with the shared `normalizeSafetyText` and list the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), with tests for each. [18]
R2. An Arabic phrase check that starts at a word (لا, لم) misses it when ف or و is attached in front (فلا، ولا): allow the attached conjunction before the first word, with a test. [18]
R3. Diagram labels drawn on top of a line (edge labels centred on their arrow) are crossed out and hard to read; give labels a background or place them off the line, and look at a rendered picture in both languages before finishing. [16]
R4. Markers on a measured shape placed by list position instead of the side being measured ("Height" pointing at the bottom edge); a measurement picture must point at the real side, or say which side in the spec. [16]
R5. Do not handle "not" by deleting the words after it: a fault is often described with a negation ("does not drain", "لا تصرف"). Keep negated words with a "not:" mark so "not draining" matches "not draining" but never "draining" or "leaking". [29]
R6. Removing a quoted name or value from text: never `split(literal).join('')` or an unanchored regex; anchor both ends on letter/digit boundaries so "ali" does not cut "quality" and "seal" does not cut "sealant". [29]
R7. Widening a word window to catch one missed phrasing (a connector before or after the pair) without testing the safe sentences that now fall inside it, such as protective advice ("avoid contact with", "protect your eyes from") and general warnings ("is harmful to"): for every widened match, add tests for the safe wordings it newly reaches. [17]
R8. Data said to come from a named table (FAO-56 crop coefficients) must be checked row by row against that table, with the row named (ground cover, frost); a value near the right one is still wrong. [19]
R9. Never call the AI inside a database transaction or while holding a row lock: on PGlite the whole app waits. Save first, then call the AI. [19]
R10. Narrowing a safety matcher to stop false alarms (advice or hazard words) can hide real incidents worded with the same words ("X is dangerous and got in my eye", "I did not protect my eyes and..."): a skip rule must not fire when an incident verb or a negation is present; test those first. [17]
R11. A word rule changed in one language must give the same result for the same sentence in the other language, including through fixed phrase lists. [17]
R12. Every number a code-built prompt block tells the AI to use (pipe classes such as PN8 included) must also be in that guide's allowed numbers, or the claim check flags it and the repair removes it; test by scanning the block with the allowed numbers. [19]
R13. After merging tasks built side by side, check every rule of the brief that reaches another module ("and the assistant too") against the other task's new code: a module added in parallel can quietly miss data this task was asked to feed it. [19]
R14. An "exempt this safe sentence" regex that runs to the end of the field lets a second, unsafe instruction after ";" or "," slip through: split into clauses first and judge each clause alone. [20]
R15. A negation check that looks back to the start of the clause also covers advice after "because", "since" or "you can": end the negation's reach at those words and test a sentence that negates one thing and then gives the forbidden advice. [20]
R16. A test that reloads the page after a step (ticking safety boxes) hides a screen that does not update by itself: assert the next button works without a reload. [20]
R17. While fixing, rerun only the failing tests (for example just the affected browser specs), not the whole 30-minute suite after every change; run the full checks once at the end, before handing back (the owner's rule, 18 December 2026). [20]
R18. Before writing a browser test, read the app code for every screen and gate the journey passes through (for example the safety boxes on a high-risk job), so the test follows the real flow and a missing step is caught in one go (the owner's rule, 18 December 2026). [20]
R19. Exempting a whole clause because it starts with a hand-off to a professional ("Call a licensed electrician to ..., and replace the breaker") lets the reader's own work through after a comma, "or", "so" or "before you": split there too, join back only "who ..." clauses about the professional, and never exempt a clause in which "you" does something. [20]
R20. When a review's instruction lists separators or cases, implement every one or say in the commit why one was left out. [20]
R21. An exception pattern that lets any words come before the professional's name ("or <any two words> utility/person") lets the reader's own verb through ("or open the utility cabinet and reset the breaker"). List the allowed describing words, and test a verb-first sentence for each exception. [20]
R22. Never give a client component a React key built from its server data to pick up new props: every router.refresh() after an action remounts it and closes what the person has open (a photo panel, a dialog, a click in flight), which made task 10's browser steps fail at random. Key it on the record's id and take changed data in during render. [10]
R23. A browser test that names a lesson as "not written yet" breaks when a lesson task writes it: read the content files to pick one that has no lesson file. [10]
R24. A safety-rule exception added to stop a false alarm in one example ("from the well", "well water", "من الخزان", "رافعة مقص") also hides real hazards worded the same way. Use the example's exact wording as the exception, and add probe sentences that must stay professional-only (going into the well or tank, lifting under a car) in both languages. [20]
R25. A list of accepted words for a required concept must cover the plural and other natural wordings in both languages ("brake" and "brakes", "افصل القاطع" and "أطفئ القاطع"): the matcher wants whole words, so each form is its own entry. [20]
R26. A safety trigger must match whole words only. Test that it does not fire inside a longer word ("أساس" in "أساسيات", "under the car" in "cartridge", "بئر" in "كبير") and that it still fires on its plural, dual, pronoun and attached-prefix forms ("فراملها", "خزانًا", "بالبئر", "braking"). [13, word list]
R27. Rule exceptions are blanked out as plain text before matching, so an exception hides every danger worded with the same words ("parking brake set" also hid "parking brake set but it does not hold"). Use the lesson's exact wording, and for each exception add a danger test that contains the same words plus a real failure, in both languages. [13, word list]
R28. When you shorten a source sentence for user-facing safety text, keep who does what: "services are contacted on a normal number" is not "services use a normal number". Check the wording against the source in both languages. [13, Canada note]
R29. A word rule that matches a verb when the object appears anywhere later in the sentence flags safe text ("start your observation at the gas meter") and misses other word orders ("turn the valve on"): require the object within a few words of the verb, test both word orders, and test safe sentences too. [21]
R30. Practical tasks must undo every change they ask for (a closed main valve is opened again) and every marking point must be something the required photos or notes can show. [21]
R31. A source page can still answer and yet no longer hold the fact: the CIA World Factbook was retired on 4 Feb 2026 and every page now shows a farewell article. Open each source and read that it states the fact; a link check that only sees the page answer misses it. [23]
R32. Catching a failed AI call and treating it like a bad answer saves the original text as a "translation" and retries every field: when the call itself fails, retry the call once and then fail the job; retry per field only for answers that fail the checks. [23]
R33. A dash with a space before it and none after it ("at -5°C") is a minus sign, not a range: a range rule that ignores spaces drops real minus signs. [23]
R34. فدان (feddan, about 4,200 m²) is not an acre: write إيكر for acre in Arabic and never map one to the other. [23]
R35. Arabic plural messages need two/few/many forms, not only one/other ("عنصران", "11 عنصراً"). [23]
R36. A browser privacy check where the second person lacks the filter (country, city) passes without proving anything: give the second person the same filter so a leak would show. [23]
R37. Every new per-user rate-limit key must be deleted in the module's user-data delete hook and checked in the every-table test. [23]
R38. A wording change made by find-and-replace across a content file must be reread in every place it landed: it can split a phrase ("للوحة من الأمام مباشرة البيانات") or carry the wrong meaning into another item ("before and after cleaning" in a watering task). [21]
R39. When a regex is tightened (word boundary, distance limit), rerun the cases the old version caught, plurals included, so the fix does not quietly drop them. [21]
R40. A reviewer that asks for changes must not also push its own fix commit: the workflow records it as a separate fix round and uses up one of the three Opus fixes. [21]

---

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
17. Automatic habit checks run with the product's other checks and fail the round: a code file in src or scripts over 400 lines, or a test file over 600 (a file main already has over the limit may grow by up to 100 lines; past 20 the reviewer asks why it was not split); a catch block or `.catch(...)` that does nothing with the error; `page.reload`, `waitForTimeout`, `setTimeout` or `goto(page.url())` in browser tests (tests/e2e); an outside link in content, src or messages that does not open, or that lands on a site's home page. If one is truly needed, put a comment `wf-ok: <a reason of four words or more>` on that line or inside that block; the reviewer checks every such reason.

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
Its full path: /home/runner/work/sanad_project/sanad_project/.wt/sanad-22-skills/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-22-skills/.handoff/REPORT.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-22-skills/.handoff/LOGBOOK.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-22-skills/.handoff/MISTAKES-CHECK.md (a third file, required: see the end of this prompt)
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in /home/runner/work/sanad_project/sanad_project/.wt/sanad-22-skills/.handoff/DELETE.txt

# TESTS BY THE SENIOR TESTER
After your round, a senior tester writes extra tests in projects/sanad/product/tests/unit/senior/22-skills/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing).

---
# YOUR TASK

# Skill profile, practical assessment and certificates

Depends on: 21-academy-full

## Goal
An honest picture of what a person has learned and shown. Practical ability is recognised only after a human has looked at real evidence.

## Files
`src/modules/skills/{service,types,rules,user-data}.ts` and `components/*`, `src/modules/home/components/slots/SkillsSlot.tsx`, `src/app/api/{skills,achievements}/route.ts`, `src/app/api/practical/[id]/submissions/route.ts`, `src/app/api/admin/reviews/**`, pages `(app)/skills`, `(app)/skills/record`, `(app)/skills/certificate/[code]`, `(app)/review`, `(public)/verify/[code]`, skills line in `nav.ts`, `messages/{en,ar}/skills.json`, `tests/unit/skills/*`, `tests/e2e/skills.spec.ts`.

## Approach
1. `rules.ts`, levels for each category, calculated from stored facts and never stored as a fixed claim:
   - Not started: nothing.
   - Beginner: 1 finished lesson or 1 project started.
   A level of a field counts as done when every module of that level is finished or tested out (task 21's `getCourseProgress`).
   - Developing: level 1 done, or 3 lessons and 1 completed project.
   - Intermediate: levels 1 and 2 done and 2 completed projects with outcome solved.
   - Advanced: levels 1-3 done, 4 solved projects, and 1 approved practical task.
   - Competency demonstrated: at least 3 approved practical tasks in this category, one of them from level 2 or above, approved by at least 2 different reviewers where more than one exists; shown for the named tasks, not for the whole trade.
   Lessons and quizzes alone can never go beyond Developing. The page explains what is missing for the next level.
2. Submission: choose a practical task, 2-10 photos (before, during, after) or a video, description, link to a project, declaration "This is my own work". The AI gives the reviewer a private pre-check (`skills.precheck`: which marking points can be seen, doubts). It never decides and the learner does not see it as a result.
3. Review screen for reviewers and administrators: queue, oldest first; evidence, marking list with met, not met, cannot be seen; feedback required when returned; nobody reviews their own work (checked on the server). Decisions are logged. The learner may submit again.
4. Achievements: module finished and level done (`learning record`; a tested-out module is recorded as "tested out", not as finished), practical task approved (`practical task confirmed`), both with a random public code of 12 characters without look-alikes.
5. Certificate and full learning record are web pages designed for A4 printing, with a "Print or save as PDF" button (browser print gives correct Arabic). They state what was done, when, by whom it was reviewed, the code, and in clearly readable type: "Issued by Sanad. This is not a government licence or a recognised vocational qualification." in the page's language.
6. `verify/[code]`: public page with holder's display name, title, date, kind and the same statement. The holder can switch it off. Codes are rate-limited and do not reveal other data.
7. Skills page: categories with level, finished and tested-out modules, projects, approved tasks, "next step" link. Experience: number of projects and hours from the user's own records. Home slot with the top three.

## Interfaces
Provides `getSkillProfile(userId)`, `getPublicSkills(userId)` (for task 25: only categories the user makes public), `listReviewQueue`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: a user with every lesson and quiz finished but no approved practical is not above Developing; self-review is refused through the API; a user without the role cannot open the queue or the evidence files, a reviewer can open only files that were submitted; withdrawing an approval lowers the level; a hidden certificate does not verify; the statement is on every certificate in both languages.
- Browser test: submit as learner, approve as reviewer, see the level change, open the certificate. The supervisor checks the print view in both languages (PDF made by the browser test).

## Out of scope
Paid or accredited certificates, video interviews.

## Builder notes (from Opus, 20 Dec)

Added after reading main and task 21's round-1 code (branch `cloud/sanad/21-academy-full/r1/result`) on 20 Dec. They do not change the goal or scope above; where they settle a choice the brief left open, follow them. Where a note names a file outside "Files", the work needs it; list each such change in REPORT.md.

### 0. Rules for this task (read first, and again before you hand back)
- Every item of MISTAKES-TO-AVOID.md is shown at the top and end of your prompt; answer each id in MISTAKES-CHECK.md with a file or test as proof, or why it does not apply. A missing or vague answer fails the round before the tester. The items that bite here most: M1 (browser locators), M2 (two writers: approvals, achievements, codes), M4/M7/M18 (Arabic), M12 (no edits to other tasks' files beyond those named here), M19 (Arabic, phone and tablet), M24 (small files, no silent catch), M25 (use the app's own routes), M26 (no reload or fixed wait), and the review-added items on rate-limit keys in the delete hook and on privacy tests where the second person has the same data.
- While fixing, rerun only the failing tests; run the FULL checks once at the end (typecheck, lint with no new warnings, every unit test, every browser test on phone, tablet and desktop).
- Before writing a browser test, read the code of every screen and gate the journey passes (sign-up, onboarding, the academy pages, the upload control, the review screen) so the test follows the real flow.

### 1. Decisions this brief left open (settled here)
- **Competency is a badge beside the level, not a sixth step.** Levels are Not started, Beginner, Developing, Intermediate, Advanced, worked out per category. "Competency demonstrated" is shown separately, with the names of the approved tasks it covers ("Competency demonstrated: tyre sidewall record, fuse map, tread depth"). Reason: the brief says it is shown for named tasks, not for the trade.
- **"More than one reviewer exists"** means: at least two users other than the learner have role `reviewer` or `admin` (`user_profiles.role`, `UserRole` in `src/db/schema/types.ts`). Count at the time the profile is worked out.
- **Level of a practical task** = the `level` field of its entry in `content/academy/practicals.json` (only levels 1 and 2 exist today, 56 tasks in the five launch fields).
- **A level of a field is done** when every module of that field and level that the loader stored in `courses` (`category_slug`, `level`) is `finished` or `testedOut` in `getCourseProgress(userId).bySlug`. A module with no written lessons cannot be finished, so the level is not done; the page names those modules as "lessons not written yet" in the missing list. Today only automotive and plumbing levels 1-2 are fully written (4 modules each).
- **Projects count for a category** through `projects.category_slug`; a subcategory counts for its top category (walk `categories.parent_slug` to the root). "Completed" = `projects.status = 'completed'`; "solved" = also `projects.outcome = 'solved'` (values in `RECORD_OUTCOMES`, `src/modules/records/types.ts`). "Project started" (Beginner) = any project of that category that is not `draft`.
- **Hours are not recorded anywhere** in the app. Do not invent them. Show "Completed projects: N" and "Days worked on projects: N" = number of distinct calendar days (UTC) with a `project_events` row on the user's own projects. Say "days", never "hours".
- **Withdrawing an approval:** a reviewer or admin (not the learner, not the original approver's own work) can withdraw an approved submission with a required reason. The submission becomes `withdrawn`, its `practical` achievement is revoked, the certificate stops verifying, and the level is worked out again.
- **Achievements are written from facts, not on events.** `syncAchievements(userId)` runs inside `getSkillProfile` and after each review decision: it inserts any missing module, level and practical achievement with `ON CONFLICT (user_id, kind, ref_id) DO NOTHING`, so two tabs never create two (M2). Achievement kinds use the existing check list: module finished or tested out -> `course` (data `{ status: 'finished' | 'tested_out', earnedAt }`), level done -> `skill` (ref `<field>:<level>`), approved practical -> `practical` (ref = submission id). `lesson` and `certificate` stay unused.

### 2. Data: migration `db/migrations/0022_skills.sql` and `src/db/schema/learning.ts`
Not in "Files", needed. Task 21 already uses `0021_academy_full.sql` and `0064_academy_full_reports.sql`; task 23 uses `0023_regional.sql`.
- `practical_submissions`: allow status `withdrawn` (drop and re-add the check), add `project_id text null REFERENCES projects(id) ON DELETE SET NULL`, `own_work_confirmed_at timestamptz not null`, `precheck jsonb null` (reviewer-only), `locale text not null default 'en'`, `decided_at timestamptz null`. Update `PracticalSubmissionStatus`.
- New `practical_reviews` (id, submission_id FK cascade, reviewer_id FK set null, decision `approved|returned|withdrawn`, marking jsonb `[{ index, result: 'met'|'not_met'|'cannot_see' }]`, feedback text null, created_at): the decision log. One row per decision; never updated.
- `achievements`: add `revoked_at timestamptz null`, `public boolean not null default true` (the holder's on/off switch), and a unique index on `(user_id, kind, ref_id)`.
- Seed `practical_tasks` from `practicals.json`: today nothing writes that table, and `practical_submissions.task_id` must reference it. In `src/modules/skills/service.ts` add `ensurePracticalTasks(db)` (called from the submission path and the skills page, cached per process like `listPracticals`'s cache): upsert one row per entry with `id` = the practical's `id`, `course_id` = the `courses.id` whose slug is `moduleSlug`, `title`, `instructions` (both languages), `rubric` = `markingList`. Skip and log an entry whose module is not in `courses`. Do not edit task 21's loader.
- Add `tests/unit/db/migrations.test.ts`/`schema.test.ts` entries the way task 21 did (one line each).

### 3. Reuse, do not duplicate
- Academy facts: `getCourseProgress(userId)` (`finishedModules`, `testedOutModules`, `bySlug[slug].finished/testedOut/writtenLessons/totalLessons`) and `listPracticals(courseIdOrSlug)` from `src/modules/academy/service.ts`. Practical type `PracticalTask` (fields `id, field, level, moduleSlug, title, description, instructions, requiredPhotos, markingList`, each text `{ en, ar }`, lists `{ en: string[], ar: string[] }`).
- Uploads: the learner uploads evidence with the existing upload control and `POST /api/uploads` (images and video already allowed; limits in `src/modules/uploads/types.ts`). Evidence files are read through `/api/uploads/[id]`. Reviewer access: add `practicalEvidenceUploadAccessRule` in a new `src/modules/skills/upload-access.ts` and append it to `uploadAccessRules` in `src/modules/uploads/service.ts` (one import, one array entry; nothing else in that file). It allows a user with role `reviewer`/`admin` to read an upload only if that upload id is in `upload_ids` of a submission that is `submitted`, `approved` or `withdrawn` and that user is not its learner. Validate at submission that every upload id belongs to the learner and is an image (2-10) or one video.
- AI pre-check: follow `runIdentificationJob` in `src/modules/identification/service.ts`: `toAiParts(userId, uploadIds)` from uploads, then `getAi().generate({ userId, purpose: 'skills.precheck' }, { schema, system, parts, tier: 'main', maxOutputTokens: 1024 })`. Run it as a job `skills.precheck` (register in `src/modules/skills/jobs.ts`, imported from `src/server/jobs-runner.ts` like the other modules; that file is outside "Files": one import line). Never inside a transaction (save the submission first, then enqueue). Scripted answer in `tests/fixtures/ai/skills.precheck.json` like the other fixtures. If AI is off or fails, the reviewer sees "No pre-check available" and can still decide.
- Roles: `requireRole('reviewer')` from `src/server/auth.ts` for API routes (admin passes too); pages use `requirePageUser` and then check the role and show not-found for others.
- Names: the holder's name is `user.name`. Brand in the statement: `getBrandName(locale)` (`src/config/brand.ts`: "Sanad" / "سند").
- Print: reuse the pattern of `src/modules/guides/components/PrintButton.tsx` (`window.print()`, `print:hidden` on the button) and `projects/[id]/guide/print/page.tsx`.
- Rate limits: `enforceRateLimit` from `src/server/rate-limit.ts`. Submissions: 10 per user per day, key `skills-submit:<userId>`; verify page: 30 per minute per address via `getClientAddressKey()`. Delete the per-user key in `src/modules/skills/user-data.ts` (replace its stub: `registerUserData({ key: 'skills', export, deleteFiles })`, see `src/modules/records/user-data.ts` and `deleteRateLimitKeys` in `uploads/service.ts`) and add it to the every-table account test.
- Home slot: `SkillsSlot.tsx` exists as a stub returning null; fill it (top three categories by level, then by approved tasks). Nav: `src/config/nav.ts` has `skills` with `enabled: false`; set it to `true`.
- Audit: decisions also write `auditLog` (`src/db/schema/shared.ts`) with action `practical_reviewed`.

### 4. Guards and edge cases (write the tests first)
- Self-review refused on the server: reviewer id equal to the submission's user id -> 403, even for admins. Withdrawing: not by the learner.
- One decision at a time: decide with a conditional `UPDATE practical_submissions SET status = ... WHERE id = $1 AND status = 'submitted'` (withdraw: `WHERE status = 'approved'`); zero rows -> 409 "Already decided". Two reviewers pressing at once record one decision.
- Returned requires feedback (trimmed, at least 10 characters); approved requires every marking point answered.
- Resubmission: a learner may submit the same task again only after a `returned` or `withdrawn` decision; while one is `submitted` the button is disabled and the API refuses (unique partial index `WHERE status = 'submitted'` on `(task_id, user_id)`).
- Public codes: 12 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (no 0/O, 1/I/L), `crypto.randomInt`, retry on the unique-index clash up to 5 times. Lookup is case-insensitive and ignores spaces and dashes. Unknown, revoked, hidden and malformed codes all give the same "No certificate with this code" page and status 404, so a code never tells whether it exists.
- `verify/[code]` shows only display name, title, date, kind, reviewer count ("reviewed by 2 reviewers", no names) and the statement. Never email, user id, other achievements, evidence or feedback.
- Lessons-only cap: a user with every automotive lesson and quiz finished and every module test passed, but no project and no approved practical, is Developing, not higher. Table-test every level boundary with fixed facts (one fact short of each level stays below it).
- Withdrawing the only approved practical of an Advanced user brings them back to Intermediate; the practical achievement shows as withdrawn on their record and its code no longer verifies.
- Privacy test with the same data on both sides: two learners each submit the same practical task; reviewer access to learner A's files works, learner B cannot open A's files, a plain user cannot open either, and a reviewer cannot open an upload that was never submitted.

### 5. Certificate and statement text (both languages, exact)
- EN: "Issued by Sanad. This is not a government licence or a recognised vocational qualification."
- AR: "صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به."
- Use `getBrandName(locale)` for the name inside the message. Body text at least 12 pt in print, statement at least 11 pt, never grey on grey. The certificate says what was done ("Practical task confirmed: Photograph a tyre sidewall and record its size and date codes"), the date, "reviewed by N reviewer(s)" (Arabic plural forms: واحد، اثنان، 3-10 مراجعين، 11+ مراجعًا via ICU plural in the message files), and the code. The learning record lists modules finished, modules tested out (labelled as tested out), levels done and approved practicals, each with its date.
- Print view in Arabic: the page is `dir="rtl"`, numbers and the code inside `<bdi>` so a code such as `K7M2-PQ9X-4RTZ` is not reversed. Show the code in groups of four; store it without dashes.

### 6. Screens and gates the browser test passes
- Learner: `signUp(page, { locale })` from `tests/e2e/helpers.ts` -> `/<locale>/academy` -> the automotive field -> module `auto-l1-basics` -> "Do this practical task" on `auto-l1-basics-tyre-sidewall-record` (read the id and texts from `practicals.json`, never from memory) -> submit form: 2 photos from `tests/fixtures` images, description, the "This is my own work" box -> "Submitted, waiting for review".
- Reviewer: seed with role `reviewer` the way `tests/e2e/lesson-editor.spec.ts` seeds an admin (`seedUser`), sign in in a second browser context, open `/<locale>/review`, the oldest item first, open each photo, mark every point, approve.
- Level change: before the learner submits, seed in the spec's database helper (as `lesson-editor.spec.ts` seeds users): two approved submissions of other automotive practicals for this learner, one of them level 2, approved by a second seeded reviewer B (with their `practical_reviews` rows). After reviewer A approves the third, the learner's skills page shows "Competency demonstrated" with the three task names (three approved, one at level 2, two reviewers). Before the approval the badge is absent. Assert the badge text and task names, not a colour.
- Certificate: open the new achievement's certificate, press "Print or save as PDF" (stub `window.print` in the test), save a PDF with `page.pdf()` in both languages into the test's output folder for the reviewer, then open `/<locale>/verify/<code>` signed out and see the name, title and statement; switch the certificate off as the holder and see the not-found page.
- Run in English and Arabic, on phone, tablet and desktop, with the existing axe and no-overflow checks on every new screen.

### 7. Content quality
- All new visible text in `messages/{en,ar}/skills.json` (new file) and `nav.json` where needed; written naturally in Arabic, not word for word, with the same meaning in both. Level names: Beginner مبتدئ، Developing في طور التعلّم، Intermediate متوسط، Advanced متقدّم، Competency demonstrated كفاءة مُثبتة.
- The "what is missing for the next level" list uses real counts ("Finish 1 more solved project in plumbing", "أنهِ مشروعًا محلولًا واحدًا آخر في السباكة") and links each item to where it can be done.
- The pre-check is shown only to reviewers, labelled "AI pre-check, not a decision". The learner never sees it, in the UI or in any API response (test: the learner's GET of their own submission has no `precheck` key).

### 8. Rechecked on merged main (20 Dec, after tasks 21 and 23 merged)
- `PracticalTask` and the practicals file schema now live in `src/modules/academy/types-practicals.ts`; import them from there (not from `types.ts`).
- `content/academy/practicals.json`: 56 tasks; ids, `moduleSlug` and `level` are unchanged by 21's fixes, only wording. `auto-l1-basics-tyre-sidewall-record` still exists.
- `getCourseProgress(userId)` still returns `modules`, `bySlug`, `byCourseId`, `finishedModules`, `testedOutModules`; `course_tests` as described.
- Migrations on main: `0021_academy_full.sql`, `0023_regional.sql`, `0064_academy_full_reports.sql`; `0022_skills.sql` is free. Neither 21 nor 23 touched `practical_submissions` or `achievements`.
- `uploadAccessRules` in `uploads/service.ts` still holds the three rules listed in section 3.

### 9. Sources, examples and the adult learner (the owner's rule, 20 Dec; M27-M29)
- **Source (opened 20 Dec 2026), the only outside link this task needs:** Kia owner's manual, "Tire sidewall labeling", https://ownersmanual.kia.com/full_webhelp/NQ5a/2027/en_US/topics/t00798.html. It states: in a size code the first number is the width in millimetres, the second the sidewall height as a percentage of the width, R means radial, the next number is the rim diameter in inches, then the load index and the speed rating (V = 240 km/h); the last four digits of the DOT code are the week and year of manufacture (its example: 1626 = 16th week of 2026). Use it for the learner's notes in the tests and the pre-check fixture; the reviewer checks those notes against it. The certificate, record and verify pages link only inside the app: add no outside link, and never a home page.
- **Learner example (browser test and unit fixtures), first person with real markings:**
  - EN: "Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019."
  - AR: "الإطار الأمامي الأيسر في سيارتي هيونداي إلنترا موديل 2016، وهي مركونة على أرض مستوية وفرامل اليد مشدودة. المقاس 205/55 R16 91V: العرض 205 مم، وارتفاع الجدار الجانبي 55% من العرض، والإطار شعاعي ويركب على جنط 16 إنش، ومؤشر الحمل 91، ورمز السرعة V. آخر أربعة أرقام من رمز DOT هي 2319، أي أنه صُنع في الأسبوع 23 من عام 2019."
  - Returned-with-feedback example (the reviewer's words, at least 10 characters): "The date code is cut off at the right edge of the close-up. Retake it so all four digits can be read." / "رمز التاريخ مقطوع عند الحافة اليمنى في الصورة القريبة. أعد التصوير لتظهر الأرقام الأربعة كاملة."
  - The pre-check fixture names what it saw in the same concrete way ("size 205/55 R16 91V readable; DOT date 2319 readable; wide photo shows the front-left wheel"), never "looks fine".
- **Adult learner:** the learner is an adult checking their own car or home. Reviewer feedback, the pre-check prompt and the "what is missing" list never say "ask an adult" and never treat an ordinary owner's task (reading a tyre sidewall or the fuse box cover, checking tyre pressure or coolant on a cold engine, resetting a tripped breaker) as off-limits. The pre-check may raise a real hazard it can see as a doubt for the reviewer (a car on a jack with nobody using axle stands, work under a raised car). Do not change any safety rule, word list or lesson.

<!-- auto:begin -->
---
# YOUR MISTAKES-CHECK.md DID NOT PASS THE GATE
Your work, REPORT.md, LOGBOOK.md and MISTAKES-CHECK.md are kept as they were (the files in .handoff/). Do not start over and do not change the work, except where checking an item shows a real mistake: then fix it and add the file to LOGBOOK.md. Fix every problem below in .handoff/MISTAKES-CHECK.md, following the rules at the end of this prompt, and keep one row for every item:

- R17: "avoided" needs proof: the product file or test that shows it (path from the product folder), or the wf-check run that passed.
- R20: "avoided" needs proof: the product file or test that shows it (path from the product folder), or the wf-check run that passed.
# END OF THE GATE PROBLEMS
# YOUR EARLIER ATTEMPT FAILED THE AUTOMATIC CHECKS (attempt 1)
Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
An honest picture of what a person has learned and shown. Practical ability is recognised only after a human has looked at real evidence.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/db/migrations/0022_skills.sql
- projects/sanad/product/messages/ar/skills.json
- projects/sanad/product/messages/en/skills.json
- projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/review/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx
- projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx
- projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
- projects/sanad/product/src/app/api/achievements/route.ts
- projects/sanad/product/src/app/api/admin/reviews/[id]/decision/route.ts
- projects/sanad/product/src/app/api/admin/reviews/[id]/route.ts
- projects/sanad/product/src/app/api/admin/reviews/[id]/withdraw/route.ts
- projects/sanad/product/src/app/api/admin/reviews/route.ts
- projects/sanad/product/src/app/api/practical/[id]/submissions/[submissionId]/route.ts
- projects/sanad/product/src/app/api/practical/[id]/submissions/route.ts
- projects/sanad/product/src/app/api/skills/route.ts
- projects/sanad/product/src/app/globals.css
- projects/sanad/product/src/components/shell/AppShell.tsx
- projects/sanad/product/src/components/shell/BottomNav.tsx
- projects/sanad/product/src/components/shell/SideNav.tsx
- projects/sanad/product/src/components/shell/TestModeBanner.tsx
- projects/sanad/product/src/components/shell/TopBar.tsx
- projects/sanad/product/src/config/nav.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/learning.ts
- projects/sanad/product/src/db/schema/regions.ts
- projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
- projects/sanad/product/src/modules/skills/achievement-views.ts
- projects/sanad/product/src/modules/skills/components/CertificateVisibilityToggle.tsx
- projects/sanad/product/src/modules/skills/components/MissingRequirementsList.tsx
- projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx
- projects/sanad/product/src/modules/skills/components/PrintButton.tsx
- projects/sanad/product/src/modules/skills/components/RecordDocument.tsx
- projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx
- projects/sanad/product/src/modules/skills/components/ReviewDetail.tsx
- projects/sanad/product/src/modules/skills/components/ReviewEvidence.tsx
- projects/sanad/product/src/modules/skills/components/SkillCategoryCard.tsx
- projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > dates a module certificate from when the module was completed, not from when it was first synchronised (at tests/unit/senior/22-skills/profile-achievements.edge.test.ts:331:44): AssertionError: expected '2026-12-20' to be '2026-03-10' // Object.is equality
F2. test: tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > records a module tested out and later finished as finished in the learning record (at tests/unit/senior/22-skills/profile-achievements.edge.test.ts:351:51): AssertionError: expected 0 to be greater than 0
F3. test: tests/unit/senior/22-skills/ui-and-messages.edge.test.ts > senior skills print documents > shows certificate codes in groups of four on the skills page (at tests/unit/senior/22-skills/ui-and-messages.edge.test.ts:362:18): AssertionError: expected '<article class="rounded-card border b…' to contain 'K7M2-PQ9X-4RTZ'

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | `syncAchievements` stores `data.earnedAt = new Date().toISOString()` for course and skill achievements, so the certificate and learning-record date is the date the achievements were first synchronised, not the date the module was actually finished or tested out. | Module marked tested out with `lessonProgress`/`courseTests` timestamps `2026-03-10T10:00:00.000Z`, then synced on `2026-12-20`; certificate read through `getOwnedCertificateByCode`. | Certificate date is `2026-03-10` (brief item 5: certificates state what was done, when; item 4: learning record lists each with its date, and builder note section 5 requires the date). | tests/unit/senior/22-skills/profile-achievements.edge.test.ts: "dates a module certificate from when the module was completed, not from when it was first synchronised" |
T2. | medium | When a module was first recorded as `tested_out` and the learner later completes all lessons, `getCourseProgress` correctly reports `finished: true, testedOut: false`, but `syncAchievements` leaves the existing course achievement's `data.status` as `tested_out` because of `ON CONFLICT DO NOTHING`. The record still shows it under modules tested out and not under modules finished. | Automotive level 1 marked `tested_out` at `2026-03-10`, synced, then marked `finished` (all lessons completed and test passed) at `2026-04-02`, synced again; `getLearningRecord(userId, 'en')`. | The module appears under modules finished and no longer under modules tested out (brief item 4: module finished is recorded as finished, tested-out modules as tested out; builder note section 1 writes achievements from `getCourseProgress` facts). | tests/unit/senior/22-skills/profile-achievements.edge.test.ts: "records a module tested out and later finished as finished in the learning record" |
T3. | low | The skills category card shows `task.publicCode` raw (12 characters) instead of grouping the code in fours; only the certificate and record pages use the formatted code. | Approved automotive practical task with public code `K7M2PQ9X4RTZ` rendered by `SkillCategoryCard` on the skills page. | Visible code is `K7M2-PQ9X-4RTZ` inside `<bdi dir="ltr">` (builder note section 5: "Show the code in groups of four; store it without dashes"). | tests/unit/senior/22-skills/ui-and-messages.edge.test.ts: "shows certificate codes in groups of four on the skills page" |
T4. | low | Worker unit-test input notes use placeholder/test-label strings instead of words a real learner would type, contrary to M21/M28: for example `"Only one photo"`, `"Duplicate upload ids"`, `"Mixed photos and video"`, `"Someone else photos"`, `"Second open submission..."`, `"Real notes for the tyre practical task in my driveway."`, and helper note `"Seeded approved practical submission with real notes."`. | Notes strings in `tests/unit/skills/submissions.test.ts`, `tests/unit/skills/helpers.ts` and `tests/unit/skills/access.test.ts` (`"My own tyre photo notes for learner A."`). | Example and test input should read like a real person's notes with concrete markings/details (habit rule M21/M28). | tests/unit/skills/submissions.test.ts: "validates evidence, notes, declaration, ownership and project link", "refuses a second open submission, allows resubmission after return or withdrawal, and refuses after approval"; tests/unit/skills/access.test.ts: "lets a reviewer read only submitted evidence of another learner and blocks everyone else" (habit observation, no new product test) |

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
6. Your MISTAKES-CHECK.md from the earlier attempt is in .handoff/. Check every fix against the whole mistakes list, update the rows your fixes touch (new proof, new file names), and keep one row for every item: the gate checks it again before the tester.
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

---
# MISTAKES EARLIER TASKS MADE, AGAIN: CHECK YOUR WORK AGAINST EVERY ONE BEFORE YOU FINISH

M1. **Browser tests that fail on their own wording, not on the app.** A locator that matches two elements (strict mode), text that is not visible, a fixed short wait, or a step that races the page (reload during a wait). Use roles and test ids, scope locators to their form or card, wait for the state you need, and run the browser tests before you finish. [04, 05, 07, 08, 12]
M2. **Two writers of the same data at once.** Read-then-write without a guard lets two requests (or two parts of one page) both pass a check: two answers started, two status changes, the newer save lost, a safety checklist emptied because two sections each ran `assessRisk`. Guard the write (unique index, conditional UPDATE, advisory lock), and compute shared data once per request (React `cache`). [03, 07, 08, 09, 12, 15]
M3. **Type errors that break `npm run check`**, often in tests (a variable assigned only in a callback, a missing optional field, a narrowed union). Run the typecheck on test files too. [05, 06, 10]
M4. **Text only in English, or Arabic slips.** Visible text hard-coded in a component, English-only error messages from a library, Arabic grammar slips, text without `dir="auto"` where the other language can appear. Every visible string goes through the message files in both languages. [01, 03, 04, 08, 11, 13, 32]
M5. **Fixing one spot of a problem that appears in many places.** Raw `{{fact}}` codes were fixed in one field per attempt and missed in tools, materials, print view and summary, three times; fixing the shared text helper solved it. Search the whole product for every place first, fix the shared helper or component, and search again before calling it done. [15]
M6. **Handing back a fix without the full checks.** A fix that ran only the tests of what it changed left "Create my guide" disabled and broke all 6 workspace browser tests. Before handing back any fix, run every check, browser tests on phone, tablet and desktop included, and fix what fails. [15]
M7. Arabic matched as substrings or only in one form: check whole words, alef forms (أ إ آ ا), taa marbuta/haa, yaa/alef maqsura, attached و/ب/ال and pronoun suffixes (ه، ها، هم), dual and plural forms. [10, 12, 13, 14, 59, 62]
M8. Invisible or look-alike characters defeat checks: run NFKC, strip zero-width and bidi marks, harakat and tatweel before testing text; fold Arabic-Indic and Persian digits. [10, 12, 14, 62]
M9. Numbers and units: `25` inside `25.4`, a range dash read as minus (`10–12`), unit words in other spellings (`metres`, `N m`, `12v`, `كيلوفولت`). Match on token boundaries. [10, 13]
M10. Raw `{{fact:ID}}` and `{{check}}` codes left in shown or spoken text. Every field that can hold them (titles, goals, tools, materials, print view, read-aloud) goes through `resolveTokens`/`RichText`. [15]
M11. Safety word lists too broad or too narrow: an exception that hides a real danger, a safe make-safe step deleted, a hands-on verb missed ("take ... off", "undo"). Test both directions in both languages. [13, 14]
M12. Changing files outside the brief, or other tasks' tests or lessons, just to make checks pass (for example adding pictures to lessons to pass a content test). Report the failure instead; known failures are listed in `KNOWN-FAILURES.md`. [15, 63]
M13. Claiming in REPORT.md that something is fixed everywhere when only some places were changed. List the exact places. [15]
M14. Weakening a check: `.skip`, `eslint-disable`, `@ts-ignore`, a lower limit. The guard flags these; give the reason or do not do it. [12, 15]
M15. **Testing the shape, not the meaning.** Tests checked that labels stay inside a picture and do not overlap each other, but not that a label is clear of lines and arrows, or that a marker sits on the side it names. Test what a picture or output means, and look at a rendered picture in English and Arabic. [16]
M16. **One example per rule.** Each fix attempt tested one more Arabic refusal form, so each fix covered only that form and the loop ran out (ف/و in front, pronoun on تقديم, then ة to ت on مساعدة). When a word or phrase check misses one form, test the whole set at once in one table test: prefixes, every pronoun, ة/ت, harakat, tatweel, hidden marks, other common wordings, and look-alikes that must not match. [18]
M17. **New lint warnings counted as a pass.** An unused variable or constant left by the change passes lint with 0 errors (`problemsFromInput`, `ELECTRICAL_CONTEXT_RE`). Compare the warning count with main; remove new unused code. [16, 18]
M18. **Numbers and units in Arabic text not checked as shown.** A Latin unit or list number in right-to-left text shows as "cm 40" or "العرض .1". Test the Arabic string as shown: Arabic unit words, or bidi marks around the number. [16]
M19. **New screens tested in English on desktop only.** Run each new browser flow in Arabic and on phone and tablet too. [16, 18]
M20. **A test that skips quietly** (for example when Python is missing) proves nothing in CI. Make the skip visible, or fail when the tool is missing in CI. [18]
M21. **Real-looking examples, flexible matching.** Example and test data reads like what a real user types (a few sentences with real details), and required words accept several wordings, not one exact phrase. [20]
M22. **Checked links only.** Every manual or source link opens the right page, checked; never a company home page. Drop a link you cannot check. [20]
M23. **Never bend content to pass a check.** Keep translations and example texts faithful; fix the check or report the false alarm. [20]
M24. **Small files, no silent errors.** Split large files by job; never catch an error and ignore it without a log. [20]
M25. **Use the app's own path.** Buttons and actions go through the existing route and service, not a shortcut. [20]
M26. **Don't hide app bugs in tests.** Fix the bug or report it; no reload, extra wait or retry to get past it. [20]
M27. **Links from the brief, never a home page.** Use the exact, already-checked links the brief lists for its facts. A company home page, a general portal or a search page is never a source (a "PP-R technical info" link that was only the maker's home page). Open any other link you add and read that it states the fact. [20, 21, 23]
M28. **First-person, realistic examples.** Examples and test data are a real person's problem in their own words, with a real symptom and the model, size or marking where it matters ("My Bosch WAN28281GB shows E18 and stops with water in the drum"), not a one-line title. [20, 21]
M29. **The learner is an adult.** Keep safety strict for genuinely dangerous work and keep every safety rule and word list, but never write "ask an adult" or treat an ordinary owner's task (resetting a tripped breaker, closing a stop valve, checking tyre pressure) as off-limits. Too much caution is a mistake too. [21]
R1. Arabic words ending in ة change it to ت before an attached pronoun (مساعدة, مساعدته, مساعدتك): matching the bare word plus a suffix misses them. Normalise with the shared `normalizeSafetyText` and list the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), with tests for each. [18]
R2. An Arabic phrase check that starts at a word (لا, لم) misses it when ف or و is attached in front (فلا، ولا): allow the attached conjunction before the first word, with a test. [18]
R3. Diagram labels drawn on top of a line (edge labels centred on their arrow) are crossed out and hard to read; give labels a background or place them off the line, and look at a rendered picture in both languages before finishing. [16]
R4. Markers on a measured shape placed by list position instead of the side being measured ("Height" pointing at the bottom edge); a measurement picture must point at the real side, or say which side in the spec. [16]
R5. Do not handle "not" by deleting the words after it: a fault is often described with a negation ("does not drain", "لا تصرف"). Keep negated words with a "not:" mark so "not draining" matches "not draining" but never "draining" or "leaking". [29]
R6. Removing a quoted name or value from text: never `split(literal).join('')` or an unanchored regex; anchor both ends on letter/digit boundaries so "ali" does not cut "quality" and "seal" does not cut "sealant". [29]
R7. Widening a word window to catch one missed phrasing (a connector before or after the pair) without testing the safe sentences that now fall inside it, such as protective advice ("avoid contact with", "protect your eyes from") and general warnings ("is harmful to"): for every widened match, add tests for the safe wordings it newly reaches. [17]
R8. Data said to come from a named table (FAO-56 crop coefficients) must be checked row by row against that table, with the row named (ground cover, frost); a value near the right one is still wrong. [19]
R9. Never call the AI inside a database transaction or while holding a row lock: on PGlite the whole app waits. Save first, then call the AI. [19]
R10. Narrowing a safety matcher to stop false alarms (advice or hazard words) can hide real incidents worded with the same words ("X is dangerous and got in my eye", "I did not protect my eyes and..."): a skip rule must not fire when an incident verb or a negation is present; test those first. [17]
R11. A word rule changed in one language must give the same result for the same sentence in the other language, including through fixed phrase lists. [17]
R12. Every number a code-built prompt block tells the AI to use (pipe classes such as PN8 included) must also be in that guide's allowed numbers, or the claim check flags it and the repair removes it; test by scanning the block with the allowed numbers. [19]
R13. After merging tasks built side by side, check every rule of the brief that reaches another module ("and the assistant too") against the other task's new code: a module added in parallel can quietly miss data this task was asked to feed it. [19]
R14. An "exempt this safe sentence" regex that runs to the end of the field lets a second, unsafe instruction after ";" or "," slip through: split into clauses first and judge each clause alone. [20]
R15. A negation check that looks back to the start of the clause also covers advice after "because", "since" or "you can": end the negation's reach at those words and test a sentence that negates one thing and then gives the forbidden advice. [20]
R16. A test that reloads the page after a step (ticking safety boxes) hides a screen that does not update by itself: assert the next button works without a reload. [20]
R17. While fixing, rerun only the failing tests (for example just the affected browser specs), not the whole 30-minute suite after every change; run the full checks once at the end, before handing back (the owner's rule, 18 December 2026). [20]
R18. Before writing a browser test, read the app code for every screen and gate the journey passes through (for example the safety boxes on a high-risk job), so the test follows the real flow and a missing step is caught in one go (the owner's rule, 18 December 2026). [20]
R19. Exempting a whole clause because it starts with a hand-off to a professional ("Call a licensed electrician to ..., and replace the breaker") lets the reader's own work through after a comma, "or", "so" or "before you": split there too, join back only "who ..." clauses about the professional, and never exempt a clause in which "you" does something. [20]
R20. When a review's instruction lists separators or cases, implement every one or say in the commit why one was left out. [20]
R21. An exception pattern that lets any words come before the professional's name ("or <any two words> utility/person") lets the reader's own verb through ("or open the utility cabinet and reset the breaker"). List the allowed describing words, and test a verb-first sentence for each exception. [20]
R22. Never give a client component a React key built from its server data to pick up new props: every router.refresh() after an action remounts it and closes what the person has open (a photo panel, a dialog, a click in flight), which made task 10's browser steps fail at random. Key it on the record's id and take changed data in during render. [10]
R23. A browser test that names a lesson as "not written yet" breaks when a lesson task writes it: read the content files to pick one that has no lesson file. [10]
R24. A safety-rule exception added to stop a false alarm in one example ("from the well", "well water", "من الخزان", "رافعة مقص") also hides real hazards worded the same way. Use the example's exact wording as the exception, and add probe sentences that must stay professional-only (going into the well or tank, lifting under a car) in both languages. [20]
R25. A list of accepted words for a required concept must cover the plural and other natural wordings in both languages ("brake" and "brakes", "افصل القاطع" and "أطفئ القاطع"): the matcher wants whole words, so each form is its own entry. [20]
R26. A safety trigger must match whole words only. Test that it does not fire inside a longer word ("أساس" in "أساسيات", "under the car" in "cartridge", "بئر" in "كبير") and that it still fires on its plural, dual, pronoun and attached-prefix forms ("فراملها", "خزانًا", "بالبئر", "braking"). [13, word list]
R27. Rule exceptions are blanked out as plain text before matching, so an exception hides every danger worded with the same words ("parking brake set" also hid "parking brake set but it does not hold"). Use the lesson's exact wording, and for each exception add a danger test that contains the same words plus a real failure, in both languages. [13, word list]
R28. When you shorten a source sentence for user-facing safety text, keep who does what: "services are contacted on a normal number" is not "services use a normal number". Check the wording against the source in both languages. [13, Canada note]
R29. A word rule that matches a verb when the object appears anywhere later in the sentence flags safe text ("start your observation at the gas meter") and misses other word orders ("turn the valve on"): require the object within a few words of the verb, test both word orders, and test safe sentences too. [21]
R30. Practical tasks must undo every change they ask for (a closed main valve is opened again) and every marking point must be something the required photos or notes can show. [21]
R31. A source page can still answer and yet no longer hold the fact: the CIA World Factbook was retired on 4 Feb 2026 and every page now shows a farewell article. Open each source and read that it states the fact; a link check that only sees the page answer misses it. [23]
R32. Catching a failed AI call and treating it like a bad answer saves the original text as a "translation" and retries every field: when the call itself fails, retry the call once and then fail the job; retry per field only for answers that fail the checks. [23]
R33. A dash with a space before it and none after it ("at -5°C") is a minus sign, not a range: a range rule that ignores spaces drops real minus signs. [23]
R34. فدان (feddan, about 4,200 m²) is not an acre: write إيكر for acre in Arabic and never map one to the other. [23]
R35. Arabic plural messages need two/few/many forms, not only one/other ("عنصران", "11 عنصراً"). [23]
R36. A browser privacy check where the second person lacks the filter (country, city) passes without proving anything: give the second person the same filter so a leak would show. [23]
R37. Every new per-user rate-limit key must be deleted in the module's user-data delete hook and checked in the every-table test. [23]
R38. A wording change made by find-and-replace across a content file must be reread in every place it landed: it can split a phrase ("للوحة من الأمام مباشرة البيانات") or carry the wrong meaning into another item ("before and after cleaning" in a watering task). [21]
R39. When a regex is tightened (word boundary, distance limit), rerun the cases the old version caught, plurals included, so the fix does not quietly drop them. [21]
R40. A reviewer that asks for changes must not also push its own fix commit: the workflow records it as a separate fix round and uses up one of the three Opus fixes. [21]

# MISTAKES-CHECK.md: REQUIRED, CHECKED BEFORE THE TESTER (ON GITHUB) OR BY THE REVIEWER
Before you finish, save /home/runner/work/sanad_project/sanad_project/.wt/sanad-22-skills/.handoff/MISTAKES-CHECK.md next to REPORT.md and LOGBOOK.md. On GitHub a gate reads it as soon as you stop: if it is missing, skips an item, or an answer is vague, the round fails and goes back to you before the tester or the checks run. Elsewhere the reviewer checks it the same way.
One table row for EVERY item above, by its id, in this form:

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | tests/e2e/expert.spec.ts: every locator uses getByRole or a test id scoped to its form; no fixed waits; wf-check run 4 passed the browser tests |
| M2 | n/a | This task writes no data: it only adds a read-only help page, so two writers cannot meet |

Rules for each row:
- Status is exactly `avoided` or `n/a`.
- `avoided`: say what you did for this item, and name the product file or test that shows it (its path from the product folder, for example src/modules/guides/prompts.ts), or a wf-check run that passed when the item is about the checks. The file must exist.
- `n/a`: say in a sentence why this task cannot make this mistake (what the task does not touch). "Not relevant" alone is not a reason.
- Answer each item for itself: the same text copied to several items, "see above" or "same as M3" fails.
- If checking an item shows you did make the mistake, fix the work first, then answer.

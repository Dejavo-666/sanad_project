# MISTAKES EARLIER TASKS MADE: AVOID EVERY ONE (read this first)
Reviews caught each mistake below in an earlier task of this project. Every item applies to you, not only the ones that look related: read all 84 now, keep them in mind while you work, and check your work against each one before you finish. The same list is repeated at the end of this prompt, with the file you must fill in (MISTAKES-CHECK.md). Without it, or with an item skipped or answered vaguely, your round fails before the tester sees it.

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
M30. **Quizzes you can pass without reading.** Every wrong option is a mistake a real beginner might make about the same part, symptom or step, as long and serious as the right answer: never a joke, an unrelated part or an impossible effect ("an overfilled washer reservoir" for a spongy clutch). The right answer is taught in the lesson, is not the longest or shortest in 3 or more questions of a lesson, and sits in at least three positions per lesson; Arabic options match the English. [31, 33] The lesson checker (`scripts/academy/check.ts`, `npm run check`) now FAILS a lesson file whose right answers use fewer than 3 positions or are the longest option in 3 or more questions, and warns when they are the shortest in 3 or more (owner, 20 December 2026). Run it before you finish.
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
R41. Quiz wrong options that name an unrelated part or an impossible effect (a washer reservoir for a slipping clutch) let anyone pick the answer without reading: every wrong option must be a real mistake or belief about the same part or symptom. [31]
R42. A test that checks a content folder holds exactly one level's files breaks as soon as the next level is written into the same folder: check against the syllabus, not against a fixed level. [31]
R43. A quiz answer must be taught in the lesson text; if the reason only appears in the answer (the hybrid jump-start converter), add it to the text or change the question. [31]
R44. Every wrong quiz option must be a belief a real beginner could hold; a wrong option that is impossible or a joke ("the fan cools gas into pools") gives the answer away, and so does a right answer that is the only short or only long one. [33]
R45. Quiz answers must not follow a fixed position pattern (1,3,1,3,1); spread the right answer over at least three positions in each lesson. [33]
R46. A step that tells people what not to do alone ("don't lift covers without tools") reads as permission to do it with tools; say who does it instead ("leave covers closed for the specialist"). [33]
R47. A reviewer screen that lists every submission also shows reviewers who are learners their own work, including private reviewer-only data (AI pre-check). Leave the viewer's own items out of the list and give 404 on their detail, not only refuse the decision. [22]
R48. A "public" interface built by filtering whole categories still carries private parts inside them (reviewer user ids, items the holder hid). Build a separate public shape, field by field. [22]
R49. An ICU `zero {…}` branch never fires in English. Use `=0 {…}` when a zero message is needed, and check both languages give the same meaning for 0. [22]
R50. An index declared in the Drizzle schema must also be created in the migration. Tests run on the migrations, so a missing index goes unnoticed. [22]
R51. A caption or label passed as a zoomable viewer's `overlay` is drawn on top of the picture and scales with it, so it hides part of the picture at every zoom. Put text beside the picture, never on it. [64]
R52. A rule tested with an input that cannot exist in real data (a picture slot on a `warning` block, which has no picture) passes while the rule never fires. Build test content in the real shape and check the rule fires on the real lessons. [64]
R53. Removing duplicates by a key that repeats across lessons or folders (a bare file name such as `steps-3-2.webp`) merges different items: include the lesson or full path in the key and in what people see. [64]
R54. One screen that formats some numbers with `Intl.NumberFormat('ar-JO')` and passes others raw to next-intl shows Arabic-Indic and Latin digits side by side; format all numbers on a page the same way. [64]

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
Its full path: /home/runner/work/sanad_project/sanad_project/.wt/sanad-24-global-search/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-24-global-search/.handoff/REPORT.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-24-global-search/.handoff/LOGBOOK.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-24-global-search/.handoff/MISTAKES-CHECK.md (a third file, required: see the end of this prompt)
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in /home/runner/work/sanad_project/sanad_project/.wt/sanad-24-global-search/.handoff/DELETE.txt

# TESTS BY THE SENIOR TESTER
After your round, a senior tester writes extra tests in projects/sanad/product/tests/unit/senior/24-global-search/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing).

---
# YOUR TASK

# One search for everything

Depends on: 21-academy-full, 23-regional

## Goal
One search box that understands a question, a model number, a symptom, a tool or a photo, and shows results grouped by where they come from.

## Files
`src/modules/search/{service,types,providers,query,jobs}.ts` and `components/*`, `src/app/api/search/route.ts`, `src/app/api/search/photo/route.ts`, page `(app)/search`, search box in the top bar and on home, `messages/{en,ar}/search.json`, `tests/unit/search/*`, `tests/e2e/search.spec.ts`. If indexes are needed: `db/migrations/0024_search.sql`.

## Approach
1. `SearchProvider = { key, search(user, q: ParsedQuery, limit): Promise<Hit[]> }`, `Hit = { type, title, snippet, href, trust, score, meta }`. Providers: own projects and records, own documents (passages with page), own guides (tools, steps, problems), lessons and courses, shared fixes from the fix library (task 29: active ones only, titles, symptoms and summary, never personal data), categories, verified facts of the user's projects. Community is added in task 26 by a provider file `src/modules/community/search-provider.ts`; load it through the fixed list in `providers.ts`, where you create a stub returning nothing.
2. `query.ts`, without AI: normalises, recognises model and part numbers (letters and digits, dashes, at least 4 characters), sizes ("1/2", "M8", "20mm"), known manufacturers (from `manufacturer_domains`), categories and tools by name in both languages, and removes filler words. Filters: type, category, manufacturer, "only mine", sort by best or newest.
3. Ranking: exact code match first; then rank fusion of words and meaning within a provider; between providers fixed weights: own records 1.2, documents 1.15, guides 1.0, shared fixes 0.97, lessons 0.95, categories 0.8. Groups show the 3 best and "Show all". Trust label on every result.
4. Meaning search needs an embedding for the query: at most one per search, cached in memory by text for an hour (500 entries). If AI is unavailable, word search works alone and says so in small print. Lessons and courses need embeddings: a job `search.index-lessons` indexes all lessons without one (title, objectives, key points); the academy import (task 21) starts it after loading a pack, by job type name. Shared fixes already have embeddings from task 29.
5. While typing (from 2 characters, 250 ms pause): quick word-only suggestions from titles, models and categories, no AI. Full arrow-key and screen reader support for the list (combobox pattern).
6. No good result: say so, and offer "Ask the AI expert" and "Start a project", with the text filled in.
7. Photo: upload, then job `search.photo`: `identify.read` and a short `search.photo` call (what is it, codes, words in both languages), then the normal search with these words. Shows what was understood and lets the user correct it. The photo is deleted after 24 hours unless used in a project.
8. The search history stays in the browser (last 10, can be cleared).

## Interfaces
Provides `search(user, q, filters)`, `SearchProvider`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: results never contain another user's projects, documents, guides or facts (test every provider with two users); "WAN28281GB", "wan 28281 gb" and "WAN-28281-GB" find the same; a question in Arabic finds an English lesson through meaning; a search text full of special characters or SQL causes no error; with 300 projects and 3,000 passages the answer takes under 800 ms without AI.
- Browser test in both languages: by keyboard alone from the box to a result; photo search with scripted answers; no results path.

## Out of scope
Community results, web search.

## Builder notes (from Opus, 20 Dec)

Added after reading main, task 21's round-1 code (`cloud/sanad/21-academy-full/r1/result`) and task 23's (`cloud/sanad/23-regional/r1/result`) on 20 Dec. They do not change the goal or scope above; where they settle a choice the brief left open, follow them. Where a note names a file outside "Files", the work needs it; list each such change in REPORT.md.

### 0. Rules for this task (read first, and again before you hand back)
- Every item of MISTAKES-TO-AVOID.md is shown at the top and end of your prompt; answer each id in MISTAKES-CHECK.md with a file or test as proof, or why it does not apply. A missing or vague answer fails the round before the tester. The items that bite here most: M1 and M26 (the suggestion list and the 250 ms pause invite fixed waits: wait for the list state instead), M2, M4 and M18 (Arabic text and numbers as shown), M7, M8 and M9 (Arabic forms, hidden characters, digits, model numbers on token boundaries), M10 (raw `{{fact:...}}` codes in guide snippets), M19, M24, M25, and the review-added item on privacy tests where the second person has the same data.
- While fixing, rerun only the failing tests; run the FULL checks once at the end (typecheck, lint with no new warnings, every unit test, every browser test on phone, tablet and desktop).
- Before writing a browser test, read the code of every screen the journey passes (top bar, search page, photo upload control, the result's target pages) so the test follows the real flow.

### 1. Never call another module's search function that calls the AI itself
- `searchPassages` (`src/modules/documents/search.ts`) may make a `lite` translation call and its own `embed` call; `searchFixes` (`src/modules/fixes/service.ts`) and `findSimilar` (`src/modules/records/similar.ts`) also embed by themselves. Calling them would break "at most one embedding per search". Each provider runs its own SQL and receives the one query vector (or `null`) from `search()`.
- Embed once in `service.ts`: `getAi().embed({ userId, purpose: 'search.query' }, [text], 'query')`, only when `aiStatus().available` and the parsed query has at least one word that is not a code or size. Cache by normalised text for one hour, at most 500 entries (a plain `Map` with insertion order; delete the oldest). The cache key never includes the user id (the vector is the same) but the cache is never written for an empty string. If the call fails, log it (`logEvent('warn', 'search.embed_failed', ...)`) and continue with words only; no empty catch (M24).

### 2. Who owns what (each provider filters by the caller, in SQL)
- Projects: `projects.user_id = caller`; match `title`, `goal`, and the confirmed product's manufacturer/model (`identifications` via `projects.confirmed_identification_id`).
- Documents: `documents.owner_id = caller AND status = 'ready'` joined to `document_chunks` (`search` tsvector with a GIN index; `embedding vector(768)`); a hit gives the document title, page (`page_from`) and a snippet, href to the document page at that page. `documents.models` also matches model codes.
- Guides: `guides` joined to `projects` where `projects.user_id = caller`; only the newest version per project and locale; prefer the user's locale, else the other (task 23 makes both exist). Search `content.title`, `content.tools[].name`, `content.steps[].title` and step problems. Snippets go through `resolveTokens` (`src/modules/guides/tokens.ts`) with that guide's facts so no `{{...}}` code is ever shown (M10); test with a step title holding `{{fact:...}}`.
- Verified facts: `facts` joined to `projects` where `projects.user_id = caller AND facts.verified = true`.
- Records: `project_records` where `user_id = caller AND hidden = false` (`search` tsvector, `embedding`).
- Shared fixes: `fix_library` where `status = 'active'`; title, symptoms and summary only; never `source_user_id`, project ids or anything from `content` beyond those fields.
- Lessons and courses: published `lesson_contents` in the user's locale, else the other locale with a language tag on the hit; courses by title. Categories: `categories.name` both languages.
- Community: `src/modules/community/search-provider.ts` does not exist yet; create it as a stub returning `[]` (that file is task 26's to fill) and list it in `providers.ts`'s fixed array.
- The privacy test seeds the same words for two users in every provider (same project title, same document text, same guide tool, same fact, same record) and asserts each user sees only their own; a test where the second user lacks the data proves nothing.

### 3. Data: migration `db/migrations/0024_search.sql`
- `lesson_search` (lesson_id FK cascade, locale `en|ar`, content_version int, text, `search tsvector`, `embedding vector(768) null`, updated_at; primary key `(lesson_id, locale)`), GIN index on `search`, HNSW index on `embedding` with `vector_cosine_ops` (copy `fix_library`'s index line). Text = title, objectives and key points of the published content.
- `projects`: add `search tsvector` filled on insert and update of `title`/`goal` (keep it in the projects service, one helper call where the row is written, or a generated column `to_tsvector('simple', ...)` if the normalisation can stay in SQL; prefer the service helper `toSearchVector` from `src/db/text.ts` so Arabic normalisation matches), plus a GIN index, and a backfill `UPDATE` in the migration.
- `search_photos` (upload_id PK FK cascade to uploads, user_id FK cascade, understood jsonb, created_at) for the 24-hour rule.
- No other table changes. Add the `migrations.test.ts`/`schema.test.ts` lines as earlier tasks did.

### 4. Query parsing (`query.ts`, no AI), examples are the tests
- Normalise: NFKC, remove zero-width and bidi marks, then `normalizeSearch` (`src/db/text.ts`: alef forms, ى/ي, ة/ه, harakat, tatweel, Arabic-Indic digits).
- Model and part codes: a token of letters and digits with at least one of each, 4+ characters after removing dashes, dots and slashes. Neighbouring short tokens are joined into one code only when one of them has 3+ digits and every letters-only token in the run has 1-4 letters and is not a filler or counting word (page, step, part, no, صفحة, خطوة, رقم): so "wan 28281 gb" joins, "page 12" and "step 3" do not. Sizes are recognised first and never become codes. Compare on the compact upper-case key. Must give `WAN28281GB` for: "WAN28281GB", "wan 28281 gb", "WAN-28281-GB", "wan28281gb washing machine", "غسالة WAN28281GB", full-width "ＷＡＮ２８２８１ＧＢ" (NFKC), and the code with a zero-width space inside. Must NOT make a code from: "2024", "M8", "20mm", "1/2", "page 12", "step 3", "Bosch", "PN10" is a pipe class (a size token, not a model).
- Sizes: "1/2", "3/4 inch", "M8", "M10x1.25", "20mm", "20 mm", "٢٠ مم", "½" -> one size token each; "10–12 bar" is a range (M9).
- Manufacturers: from `manufacturer_domains.manufacturer`, whole word, case-insensitive ("bosch" yes, "boschx" no).
- Categories and tools by name in both languages, plus task 23's local terms: `content/regions/packs/*.json` `localTerms[]` (`{ key, en, ar, local: string[] }`, for example حنفية -> tap/صنبور, محبس -> stop valve, بربيش -> hose). A local word adds its `en` and `ar` words to the word search. Read them through task 23's `getRegionPack(country)`; do not parse the files yourself.
- Filler words removed in both languages ("how do I", "the", "my", "كيف", "ال" only as a prefix handled by normalisation, "عندي", "في"), but never inside a code. Arabic matched as whole words (M7): "حنفية" must not match "حنفيات" only by substring; plural and attached و/ب/ال forms are handled by the tsvector prefix query.
- Unusual input: 500+ characters (cut to 200), SQL and tsquery syntax (`' OR 1=1 --`, `&|!():*<>`, `\`), emoji, only spaces, only filler. All return a normal (possibly empty) result, never a 500. Build tsquery from parsed words with `plainto_tsquery`/parameter binding, never by string join.

### 5. Ranking (fixed numbers so tests can check order)
- Within a provider: score = exact code match ? 1000 : reciprocal-rank fusion of the word rank and the meaning rank, `1/(60+rank_words) + 1/(60+rank_meaning)` (missing side counts 0). Multiply by the provider weight in the brief; community 0.9. Exact code hits from any provider sort before all others.
- Each provider returns at most `limit` (default 10, "Show all" = 50). The page shows groups in order of their best score, 3 hits each.
- Trust label on every hit from the existing `TrustBadge`/trust values (`src/lib/trust.ts`): own records and projects "Your own", documents by `source_type`, guides and lessons by their `trust`, shared fixes "Shared by users".

### 6. Lesson embeddings job `search.index-lessons`
- Register in `src/modules/search/jobs.ts` (the stub is already imported by `src/server/jobs-runner.ts`). It upserts `lesson_search` for every published lesson whose row is missing or whose `content_version` differs, then embeds rows with `embedding IS NULL` in batches of 50 (`purpose: 'search.index-lessons'`, kind `document`, titles passed), stopping cleanly when AI is off.
- Starting it: after the academy loader has seeded, enqueue it by job type name with `dedupeKey: 'search.index-lessons'`. The loader is task 21's `src/modules/academy/loader.ts` (outside "Files"): add one guarded enqueue call at the end of its seeding function and nothing else. Word search on lessons works before any embedding exists.
- The meaning test (Arabic question finds an English lesson): the default scripted embedding hashes words, so Arabic and English never meet. Register scripts (`registerScript` from `src/server/ai/scripted.ts`, as in `tests/unit/records/service.test.ts`) that return the same 768-number unit vector for the Arabic query (`search.query`) and the target English lesson (`search.index-lessons`), and a far vector for the others. Use a realistic question: "كيف أعرف إذا كان إطار السيارة يحتاج تغيير؟" finding the English lesson on tyre wear.

### 7. Suggestions while typing and keyboard use
- `GET /api/search?q=...&mode=suggest`: words only, titles of the caller's projects, document titles and models, lesson titles, category names; at most 8; no AI, no embedding (test: the AI call counter stays at 0).
- The input is a combobox (WAI-ARIA 1.2 pattern): `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`; list `role="listbox"`, options `role="option"` with `aria-selected`. Down/Up move, Enter opens, Escape closes and keeps the text, Home/End stay in the input. A polite live region says the result count. In Arabic, arrow keys keep the same meaning (down is next).
- Debounce 250 ms in the component; abort the previous request (`AbortController`) so an old answer never replaces a newer one (M2-like race). The browser test waits for `aria-expanded="true"` and the option count, never a fixed time.
- History: `localStorage` key `sanad.search.history`, last 10 distinct, newest first, "Clear history" button; nothing is sent to the server.

### 8. Photo search
- `POST /api/search/photo` takes an upload id that the caller owns (upload with the existing control first), rate limit 20 per user per day, key `search-photo:<userId>` (delete it in the account-delete hook through a new `src/modules/search/user-data.ts` registered in `USER_DATA_LOADERS` if none exists, and check it in the every-table test).
- Job `search.photo`: reuse identification's read step without a project: `toAiParts(userId, [uploadId])`, `getAi().generate({ userId, purpose: 'identify.read' }, { schema: identificationReadSchema, system: buildIdentifyReadSystemPrompt(locale), parts: buildIdentifyReadUserParts(parts), tier: 'main' })`, `sanitizeRead`, then one `lite` call `purpose: 'search.photo'` that returns `{ what: { en, ar }, codes: string[], words: { en: string[], ar: string[] } }` (fixture `tests/fixtures/ai/search.photo.json`). Then the normal `search()` with those words and codes. Never inside a transaction.
- Show "We understood: <what>, codes: <codes>" with editable chips; editing reruns the word search (no new AI call).
- 24-hour rule: write `search_photos`; at each photo search, enqueue `search.photo-cleanup` with `dedupeKey` of the current UTC hour. It deletes uploads in `search_photos` older than 24 hours that are not in `project_uploads`, through the uploads service's delete function (files and rows), and logs each failure.

### 9. Speed test (under 800 ms without AI)
- Seed 300 projects and 3,000 chunks (50 documents) for one user plus the same for a second user, in one transaction with batch inserts (not 3,300 single inserts). Measure `search()` only, with AI off, median of 5 runs after one warm-up, on PGlite. If it is over, add the missing GIN index; do not raise the limit (M14).

### 10. Content quality
- All visible text in `messages/{en,ar}/search.json` (new file), natural Arabic. Group names: Your projects مشاريعك، Your documents مستنداتك، Your guides أدلّتك، Shared fixes حلول مشتركة، Lessons الدروس، Categories الفئات، Community المجتمع. Small print when AI is off: "Search by meaning is off right now; results match your words only." / "البحث بالمعنى متوقف الآن، والنتائج تطابق كلماتك فقط."
- No results: "Nothing matched “<text>”." with "Ask the AI expert" (`/<locale>/expert?text=...`) and "Start a project" (`/<locale>/projects/new?text=...`), the text URL-encoded; check both links open with the text filled in. `projects/new` already reads `text`; the expert page does not yet: read `searchParams.text` in `src/app/[locale]/(app)/expert/page.tsx` and pass it as the new message box's starting value in `ExpertWorkspace` (one optional prop, nothing sent until the user presses Send). Both files are outside "Files"; list them in REPORT.md.
- The search text and snippets can be in either language: `dir="auto"` on each, codes in `<bdi>`.

### 11. Rechecked on merged main (20 Dec, after tasks 21 and 23 merged)
- Lesson indexing trigger: the loader's seeding function is `loadAcademyContent(db)` in `src/modules/academy/loader.ts`, called from `src/db/seed.ts`. Add the one guarded enqueue (same `db`) at its end.
- Published lesson content: `findPublishedLessonContent(db, lessonId, locale)` in `src/modules/academy/service-data.ts`. Content fields to index: `title`, `objectives` and `keyPoints` (types in `src/modules/academy/types.ts`).
- Local words: `getRegionPack(country)` is in `src/modules/regions/packs.ts` (re-exported by `regions/service.ts`); `RegionPack.localTerms: RegionLocalTerm[]` with `key`, `en`, `ar`, `local`. Use the caller's profile country; with none, the generic pack.
- Guide versions per language: `selectGuideFromState` in `src/modules/guides/display.ts`.
- `src/modules/search/jobs.ts` is still an empty stub; no `src/modules/search/user-data.ts` exists, so create it and add it to `USER_DATA_LOADERS` (and the `search` area) in `src/modules/accounts/export-registry.ts`.
- The expert page still does not read `?text=`, so the change in section 10 is still needed.
- Migrations on main: `0021_academy_full.sql`, `0023_regional.sql`, `0064_academy_full_reports.sql`; `0024_search.sql` is free (task 22 will use `0022_skills.sql`; if 22 and 24 run side by side they touch `db/schema/learning.ts` and the migration tests, so run 22 first or merge carefully).

### 12. Sources, examples and the adult learner (the owner's rule, 20 Dec; M27-M29)
- **Sources (each opened 20 Dec 2026; what the page states):**
  - W3C APG "Combobox Pattern", https://w3.org/WAI/ARIA/apg/patterns/combobox: the input has role `combobox`; `aria-expanded` is true while the popup shows; `aria-controls` points at the popup; DOM focus stays in the input and `aria-activedescendant` names the focused option; the popup is a `listbox` of `option`s with `aria-selected`; Down Arrow moves into the popup, Escape dismisses it. Section 7 follows it.
  - PostgreSQL "Controlling Text Search", https://www.postgresql.org/docs/current/interactive/textsearch-controls.html: `plainto_tsquery` does not recognise operators and discards punctuation ("The Fat & Rats:C" gives 'fat' & 'rat' & 'c'); `websearch_to_tsquery` never raises syntax errors. Section 4's "never a 500" rule rests on this.
  - Cormack, Clarke and Büttcher, "Reciprocal Rank Fusion..." (SIGIR 2009), https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf: score = sum of 1/(k + rank), with k = 60. Section 5's formula.
  - Unicode Standard Annex #15, revision 56, https://www.unicode.org/reports/tr15/tr15-56.html: NFKC folds compatibility-equivalent characters (checked in Node: full-width "ＷＡＮ２８２８１ＧＢ" becomes "WAN28281GB").
  - Bosch UK spec sheet, https://media3.bosch-home.com/Documents/specsheet/en-GB/WAN28281GB.pdf: WAN28281GB is a real Series 4 front-loader washing machine, 8 kg, 1400 rpm.
  - Bosch UK "Washing machine E18 error", https://www.bosch-home.co.uk/customer-service/get-support/washing-machine-e18-error: E18 points to a blocked filter or a blocked or kinked hose, and the machine stops its wash; its steps are cleaning the drain pump and checking the drain hose.
  These back the brief and the test data. The search screens show no outside links (web search is out of scope): add none, and never a home page.
- **Test data reads like real people (M28).** Seed the privacy, ranking and browser tests with first-person problems, for example:
  - Project: "My Bosch WAN28281GB shows E18 and stops with water still in the drum." / "غسالتي بوش WAN28281GB تعطي خطأ E18 وتتوقف والماء ما زال في الحوض."
  - Record: "Opened the flap at the bottom left, drained the water into a tray and cleaned the drain pump filter. Found a coin and a hair grip. E18 gone after the Drain programme."
  - Queries the tests type: "my washer says E18 and won't drain", "wan 28281 gb not draining", "غسالتي ما بتصرّف المي E18", "الحنفية بتنقّط" (local word for the tap, through task 23's local terms).
  - Photo fixture (`search.photo.json`): what = washing machine rating plate, codes = ["WAN28281GB"], words that a plate shows.
  Keep the exact-code, size and privacy examples of sections 2 and 4 as they are.
- **Adult learner (M29).** The person searching is an adult fixing their own home, car or garden. The no-results text, the AI-off note and any hint never say "ask an adult" and never hide or label an ordinary owner's task (cleaning a pump filter, resetting a tripped breaker, closing a stop valve) as off-limits. Show lessons' and guides' own safety labels exactly as they are; add or remove no safety filtering.

<!-- auto:begin -->
---
# YOUR MISTAKES-CHECK.md DID NOT PASS THE GATE
Your work, REPORT.md, LOGBOOK.md and MISTAKES-CHECK.md are kept as they were (the files in .handoff/). Do not start over and do not change the work, except where checking an item shows a real mistake: then fix it and add the file to LOGBOOK.md. Fix every problem below in .handoff/MISTAKES-CHECK.md, following the rules at the end of this prompt, and keep one row for every item:

- M6: "avoided" needs proof: the product file or test that shows it (path from the product folder), or the wf-check run that passed.
- M13: "avoided" needs proof: the product file or test that shows it (path from the product folder), or the wf-check run that passed.
- R17: the proof names .handoff/QUICK-TESTS.txt, but no such file is in the product folder. Name a real file (path from the product folder).
# END OF THE GATE PROBLEMS
# YOUR EARLIER ATTEMPT FAILED THE AUTOMATIC CHECKS (attempt 1)
Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
One search box that understands a question, a model number, a symptom, a tool or a photo, and shows results grouped by where they come from.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/db/migrations/0024_search.sql
- projects/sanad/product/messages/ar/search.json
- projects/sanad/product/messages/en/search.json
- projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/layout.tsx
- projects/sanad/product/src/app/[locale]/(app)/search/page.tsx
- projects/sanad/product/src/app/api/search/photo/route.ts
- projects/sanad/product/src/app/api/search/route.ts
- projects/sanad/product/src/components/shell/AppShell.tsx
- projects/sanad/product/src/components/shell/SideNav.tsx
- projects/sanad/product/src/components/shell/TopBar.tsx
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/projects.ts
- projects/sanad/product/src/db/schema/search.ts
- projects/sanad/product/src/modules/academy/loader.ts
- projects/sanad/product/src/modules/accounts/export-registry.ts
- projects/sanad/product/src/modules/community/search-provider.ts
- projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
- projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx
- projects/sanad/product/src/modules/projects/service.ts
- projects/sanad/product/src/modules/search/components/PhotoChips.tsx
- projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx
- projects/sanad/product/src/modules/search/components/SearchBox.tsx
- projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx
- projects/sanad/product/src/modules/search/components/SearchFilters.tsx
- projects/sanad/product/src/modules/search/components/SearchResults.tsx
- projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx
- projects/sanad/product/src/modules/search/display.ts
- projects/sanad/product/src/modules/search/embedding-cache.ts
- projects/sanad/product/src/modules/search/history.ts
- projects/sanad/product/src/modules/search/job-deps.ts
- projects/sanad/product/src/modules/search/jobs.ts
- projects/sanad/product/src/modules/search/lesson-index.ts
- projects/sanad/product/src/modules/search/photo-cleanup.ts
- projects/sanad/product/src/modules/search/photo-job.ts
- projects/sanad/product/src/modules/search/photo-prompts.ts
- projects/sanad/product/src/modules/search/photo-query.ts
- projects/sanad/product/src/modules/search/photo.ts
- projects/sanad/product/src/modules/search/product-context.ts
- projects/sanad/product/src/modules/search/providers.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > cleans an uploaded photo whose photo search job failed before recording a search_photos row (at tests/unit/senior/24-global-search/photo-edge.test.ts:169:28): AssertionError: expected +0 to be 1 // Object.is equality
F2. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > handles the Arabic decimal separator in a size value (at tests/unit/senior/24-global-search/query-edge.test.ts:81:27): AssertionError: expected '5 مم' to match /2[.,٫]5/s*مم/
F3. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > recognises standard unit symbols kilovolt, ohm, microfarad and ordinal-degree Celsius (at tests/unit/senior/24-global-search/query-edge.test.ts:87:28): AssertionError: 0.23 kV: expected [] to have a length of 1 but got +0
F4. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the minus sign on a temperature written with a Unicode minus (at tests/unit/senior/24-global-search/query-edge.test.ts:95:27): AssertionError: expected '5°c' to match /^[-−–]5/
F5. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not treat a spaced minus sign as a range separator (at tests/unit/senior/24-global-search/query-edge.test.ts:100:57): AssertionError: expected true to be false // Object.is equality
F6. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the nominal value when a size has a tolerance (at tests/unit/senior/24-global-search/query-edge.test.ts:108:27): AssertionError: expected '0.5 nm' to contain '12'
F7. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not keep fragments of contracted helper words as search words (at tests/unit/senior/24-global-search/query-edge.test.ts:125:30): AssertionError: expected [ 'washer', 'won', 'drain' ] to not include 'won'
F8. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > removes an Arabic filler word with an attached conjunction (at tests/unit/senior/24-global-search/query-edge.test.ts:137:30): AssertionError: expected [ 'وكيف', 'انظف', 'فلتر', 'الغساله' ] to not include 'وكيف'
F9. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not recognise field or tool names inside longer words (at tests/unit/senior/24-global-search/query-edge.test.ts:143:61): AssertionError: expected [ 'plumbing' ] to deeply equal []
F10. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > matches 25 only as a whole number in project titles and goals (at tests/unit/senior/24-global-search/service-boundaries.test.ts:115:28): AssertionError: expected [ …(3) ] to not include 'fab209c1-4160-4545-a772-059ec4b355d0'
F11. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > does not match 250 in documents, guides, facts, records or fixes when searching 25 (at tests/unit/senior/24-global-search/service-boundaries.test.ts:171:9): AssertionError: unexpected document hit for a longer number: expected [ { type: 'document', …(6) } ] to deeply equal []
F12. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > finds a shared fix by words in its summary (at tests/unit/senior/24-global-search/service-boundaries.test.ts:190:20): AssertionError: expected undefined to be defined
F13. test: tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds an indexed lesson whose text writes the code with spaces and the query is compact (at tests/unit/senior/24-global-search/service-exact-code.test.ts:143:7): AssertionError: expected false to be true // Object.is equality
F14. test: tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds a document passage whose text writes the code with spaces and the query is compact (at tests/unit/senior/24-global-search/service-exact-code.test.ts:167:7): AssertionError: expected false to be true // Object.is equality
F15. test: tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > wraps model codes in a bdi element inside result text (at tests/unit/senior/24-global-search/ui-and-messages.test.ts:111:18): AssertionError: expected '<div class="flex flex-col gap-5" data…' to match /<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/bdi>
F16. test: tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > announces the suggestion result count in a polite live region (at tests/unit/senior/24-global-search/ui-and-messages.test.ts:144:28): AssertionError: en: expected '<div class="relative w-full min-w-0" …' to match /aria-live="polite"|role="status"/

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | Search word prefix matching treats `25` as matching longer numbers in project text, so unrelated projects appear. | Query `25` with projects "Garden hose 25 mm replacement", "gauge reads 250 bar" and "bolt head is 25.4 mm". | Only the project with the whole token `25` matches; `250` and `25.4` do not (edge-case list: number boundaries, M9; Brief §4). | tests/unit/senior/24-global-search/service-boundaries.test.ts: "matches 25 only as a whole number in project titles and goals" |
T2. | high | The same longer-number match leaks into documents, guides, facts, records and shared fixes. | Query `25` against documents, a guide step, a fact quote, a record and a fix containing `250`. | No document, guide, fact, record or fix hit for `250` when searching `25` (edge-case list: number boundaries, M9; Brief §2). | tests/unit/senior/24-global-search/service-boundaries.test.ts: "does not match 250 in documents, guides, facts, records or fixes when searching 25" |
T3. | medium | Arabic decimal separator is ignored, so a size is parsed as the wrong number: `٢٫٥ مم` becomes the size `5 مم`. | `٢٫٥ مم` | One dimension size token carrying the value 2.5 mm (edge-case list: "Arabic decimal separator ٫"). | tests/unit/senior/24-global-search/query-edge.test.ts: "handles the Arabic decimal separator in a size value" |
T4. | medium | Standard size units/symbols `kV`, `Ω`, `µF`/`uF` and `º C` are not recognised at all. | `0.23 kV`, `10 Ω`, `4.7 µF`, `4.7 uF`, `20 º C` | Each is extracted as one dimension size token (edge-case list: units written in many ways; signs and symbols `°C` vs `º C`, `Ω`, `µF` vs `uF`). | tests/unit/senior/24-global-search/query-edge.test.ts: "recognises standard unit symbols kilovolt, ohm, microfarad and ordinal-degree Celsius" |
T5. | medium | A Unicode minus sign before a temperature is dropped; the size becomes positive `5°c`. | `store at −5°C` | The extracted size keeps the minus sign, not just the positive value (edge-case list: minus vs dash vs en dash; R33). | tests/unit/senior/24-global-search/query-edge.test.ts: "keeps the minus sign on a temperature written with a Unicode minus" |
T6. | medium | A dash with a space before it and none after is treated as a range separator instead of a minus sign. | `10 -12 bar` | Not one range token; the negative size `-12 bar` is retained (R33: "at -5°C" style dash is a minus sign, not a range). | tests/unit/senior/24-global-search/query-edge.test.ts: "does not treat a spaced minus sign as a range separator" |
T7. | medium | A size with a tolerance drops the nominal value; only the tolerance part becomes the size. | `12 ±0.5 Nm` | One size token that retains both `12` and `0.5` (edge-case list: "Ranges and tolerances: ... 12 ±0.5"). | tests/unit/senior/24-global-search/query-edge.test.ts: "keeps the nominal value when a size has a tolerance" |
T8. | low | Contracted helper words leave fragments as search words, adding noise to word queries. | `my washer won't drain`, `the pump doesn't start` | Words are `washer`, `drain` and `pump`, `start`; fragments `won` and `doesn` are removed (Brief §4: filler words removed; builder example query). | tests/unit/senior/24-global-search/query-edge.test.ts: "does not keep fragments of contracted helper words as search words" |
T9. | low | An Arabic filler word with an attached conjunction is not removed. | `وكيف أنظف فلتر الغسالة` | `كيف`/`وكيف` is removed as a filler word; remaining content words stay (Brief §4; M7 attached prefixes). | tests/unit/senior/24-global-search/query-edge.test.ts: "removes an Arabic filler word with an attached conjunction" |
T10. | low | Category and tool names are recognised inside longer words. | `plumbingx job` and `hammered the nail` | No `plumbing` category and no `hammer` tool; names match whole words (Brief §4: categories and tools by name; M7 whole-word matching). | tests/unit/senior/24-global-search/query-edge.test.ts: "does not recognise field or tool names inside longer words" |
T11. | medium | Shared fixes are searched only through `fix_library.search`, which does not include the summary fields, so a fix found only by its summary is missed. | Fix with fault "Washing machine stops with water in the drum", symptom "Cycle ends early and water stays", summary goal "Clear the blocked drain pump filter and check the kinked hose."; query `blocked drain pump filter`. | A fix hit is returned with the matching summary (Brief builder §2: shared fixes search title, symptoms and summary). | tests/unit/senior/24-global-search/service-boundaries.test.ts: "finds a shared fix by words in its summary" |
T12. | medium | Compact code query does not find an indexed lesson whose text writes the code with spaces. | Indexed lesson key point "The rating plate says WAN 28281 GB and shows E18 when the drain is blocked."; query `WAN28281GB`. | A lesson hit for the lesson (Brief Done when: `WAN28281GB`, `wan 28281 gb` and `WAN-28281-GB` find the same; Brief §5 exact code ranking). | tests/unit/senior/24-global-search/service-exact-code.test.ts: "finds an indexed lesson whose text writes the code with spaces and the query is compact" |
T13. | medium | Compact code query does not find a document passage whose text writes the code with spaces when `documents.models` is empty. | Chunk "The rating plate inside the door reads WAN 28281 GB and shows E18." with `models: []`; query `WAN28281GB`. | A document hit for the matching passage (Brief Done when: code spellings find the same; Brief §2 documents include passages). | tests/unit/senior/24-global-search/service-exact-code.test.ts: "finds a document passage whose text writes the code with spaces and the query is compact" |
T14. | medium | A photo uploaded for photo search whose job fails before writing `search_photos` is never deleted after 24 hours. | Upload `rating-plate.jpg`; `runSearchPhotoJob` fails with `ai_unavailable`; cleanup runs 25 hours later. | Cleanup deletes the upload row and file (`deleted: 1`; Brief bullet 7 and builder §8: photo deleted after 24 hours unless used in a project). | tests/unit/senior/24-global-search/photo-edge.test.ts: "cleans an uploaded photo whose photo search job failed before recording a search_photos row" |
T15. | low | Search result titles and snippets render model codes as plain text, not isolated in `<bdi>`. | Arabic result title "غسالتي بوش WAN28281GB تعطي خطأ E18" and snippet containing `WAN28281GB`. | Model codes are wrapped in `<bdi>` (Brief builder §10: codes in `<bdi>`; plan rule for model codes). | tests/unit/senior/24-global-search/ui-and-messages.test.ts: "wraps model codes in a bdi element inside result text" |
T16. | medium | The suggestion combobox has no polite live region announcing the result count. | Render `SearchBox` in English and Arabic (suggestions combobox). | A polite live region reports the suggestion result count (Brief builder §7: "A polite live region says the result count"; report claim). | tests/unit/senior/24-global-search/ui-and-messages.test.ts: "announces the suggestion result count in a polite live region" |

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
| 11 | 64-lesson-pictures | Pictures for lesson slots made by Gemini in Antigravity on the owner's plan (no charge per picture): committed WebP files with a manifest, checked on GitHub, one Opus review, imported into the app by an admin button; the agent's picture lane is Part B (the owner's decision, 20 December 2026) | 62, 63 |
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
| 64-lesson-pictures | Part A (app side): deepseek-v4.1-flash with senior tester on GitHub; Part B (agent lane, review steps): an Opus helper; the pictures themselves: Gemini in Antigravity |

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

## Checks in the build loop on GitHub

Each app task round runs on GitHub: the worker builds, the senior tester adds tests, and the checks job runs the full checks (typecheck, lint, every unit test, the build and every browser test on phone, tablet and desktop). When a fix attempt passes, the senior tester takes one fresh look at the whole task and adds tests for what nothing covers yet (the owner's rule, 17 December 2026).

**Lighter checks after the fresh look** (the owner's decision, 20 December 2026). The fresh look stays. If its changes are test files only, read from the diff and not from the tester's report, the checks job runs only the typecheck, the lint and the tests it added or changed (unit or browser), and the round goes to the Opus review if they pass. The work under those tests already passed the full checks in the attempt before. If the fresh look changed anything else, or one of its new tests fails, the full checks run as before. The Opus review then runs the full checks once, every browser test included, before it approves, and the cost log says which checks ran.

## Academy lesson tasks

All academy lessons are written by the Gemini worker, as normal worker tasks reviewed by the supervisor, using the owner's subscriptions. There is no paid content run. They can start as soon as task 59 is approved (wave 5): it fixes the final lesson format (including diagrams), the content checks and the loader. Build tasks always go first; whenever a worker slot is free (a wave with one build task, or a build task waiting for its review), the orchestrator starts the next lesson task, launch fields first (automotive, plumbing, appliances, electrical, agriculture), then the others in table order. Lesson tasks stop at the checkpoints like everything else. Task 21 later switches the checks to the real claim scanner and safety rules and fixes any lesson that then fails. Until task 16, lesson diagrams show as a list of labels.

Task size: about 30 lessons per task is deliberate. Each review round has a fixed cost (setting up, running the checks, reading the syllabus and the report: roughly 30,000 Claude tokens), so one task per lesson or per module would multiply review cost several times over without saving Gemini time.

**Tasks.** One task for each field and pair of levels: 30-31 automotive, 32-33 plumbing, 34-35 appliances, 36-37 electrical, 38-40 agriculture (level 1, level 2 with the extra farm modules, levels 3-4), 41-42 carpentry, 43-44 metalwork, 45-46 construction, 47-48 gardening, 49-50 solar, 51-52 electronics, 53-54 sewing, 55-56 food, 57-58 landscaping. The first task of a field (levels 1-2) also writes that field's whole syllabus; the second (levels 3-4) depends on it.

**What a lesson task writes** (only inside its own field folders, so tasks never share files):
- First task of a field: `content/academy/syllabus/<field>.json` in the `courses.json` shape from task 09: four levels, 3-5 modules per level, 3-6 lessons per module, 40-90 lessons for the field (agriculture up to 110), each with title, 2-4 objectives, `requires`, `minutes`, in English and Arabic. It keeps every slug, level and module that `courses.json` already has for the field. It covers what a person needs from never having held the tools to doing most of the work in the field. Levels 3 and 4 of dangerous fields (electrical, solar, gas appliances and water heaters, welding, structural and height work) teach understanding, diagnosis and planning, and say where licensed training is needed.
- `content/academy/lessons/<field>/<slug>.en.json` and `.ar.json` for every lesson of its levels: `LessonContent` (tasks 09 and 59), 800-1,400 English words, starting with a 2-4 sentence recap of the `requires` lessons, at least one `diagram` and one `terms` block, an `order` block where steps have an order, a quiz of 5-6 understanding questions, an exercise with household means and its safety, and `objectiveBlocks` (the block number that covers each objective). No torque, pressure, current, dose or other critical values; say what to look up and where. Arabic is written naturally, not word for word, with the same structure, answers and original terms.
- About 30 lessons (60 files) per task. If a round runs out of time, it is continued with `work --resume`.

**Pictures** (the owner's decision, 15 December 2026). Lessons need pictures in their step-by-step parts, and the owner adds or changes pictures, text and videos from their admin account without code. Task 62 adds picture slots to the lesson format, so every lesson task (30-58) depends on it and writes 2 to 6 slots per lesson by the picture rule in task 62's brief (step 6): each slot has a brief that says exactly what the picture shows, and alt text; lesson files never hold the picture itself. Learners see only slots that have a picture. Pictures are added later by the owner in task 63's editor (its "Pictures wanted" page lists every empty slot) or by task 64: the Antigravity agent (Gemini, on the owner's Google AI plan, no charge per picture) makes pictures for merged lessons in a picture lane of its own, commits them as small WebP files with a manifest, GitHub checks them, one Opus review approves them, and an admin imports them into the app with one button; a picture the owner set in the editor is never replaced (the owner's decision, 20 December 2026; the paid API run is kept only as a fallback the owner must agree to). The owner's picks of 20 December 2026: the picture lane uses the Antigravity runs that would otherwise stop because two lesson pull requests are open; 30 pictures per run, 12 in the first; no extra night automation for now; paid API off. The agent reads only a short list of empty slots (task 64, step 9), not whole lessons. Lessons 30 and 32, already partly written, add slots to their existing lessons in their next round.

**Checks.** `npm run check` runs task 59's content test (final form from task 21) over every lesson file: schema, both languages with the same structure and answers, word count, recap present, objectives mapped to real blocks, `requires` valid with no cycles, existing slugs kept, no value with a unit (`scanClaims` with no allowed numbers), quiz rules (one right answer, no duplicate options, answer positions not all the same; from 20 December 2026, the owner's quiz balance rule: right answers in at least 3 positions and the longest option in at most 2 questions per lesson file, shortest in 3+ a warning, the 8 starter lessons of task 09 grandfathered as warnings until their quizzes change), and the safety rules on every exercise (an exercise at `high` or above must be watching or explaining). `npx tsx scripts/academy/check.ts <field>` prints the same results and the review sample.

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
M30. **Quizzes you can pass without reading.** Every wrong option is a mistake a real beginner might make about the same part, symptom or step, as long and serious as the right answer: never a joke, an unrelated part or an impossible effect ("an overfilled washer reservoir" for a spongy clutch). The right answer is taught in the lesson, is not the longest or shortest in 3 or more questions of a lesson, and sits in at least three positions per lesson; Arabic options match the English. [31, 33] The lesson checker (`scripts/academy/check.ts`, `npm run check`) now FAILS a lesson file whose right answers use fewer than 3 positions or are the longest option in 3 or more questions, and warns when they are the shortest in 3 or more (owner, 20 December 2026). Run it before you finish.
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
R41. Quiz wrong options that name an unrelated part or an impossible effect (a washer reservoir for a slipping clutch) let anyone pick the answer without reading: every wrong option must be a real mistake or belief about the same part or symptom. [31]
R42. A test that checks a content folder holds exactly one level's files breaks as soon as the next level is written into the same folder: check against the syllabus, not against a fixed level. [31]
R43. A quiz answer must be taught in the lesson text; if the reason only appears in the answer (the hybrid jump-start converter), add it to the text or change the question. [31]
R44. Every wrong quiz option must be a belief a real beginner could hold; a wrong option that is impossible or a joke ("the fan cools gas into pools") gives the answer away, and so does a right answer that is the only short or only long one. [33]
R45. Quiz answers must not follow a fixed position pattern (1,3,1,3,1); spread the right answer over at least three positions in each lesson. [33]
R46. A step that tells people what not to do alone ("don't lift covers without tools") reads as permission to do it with tools; say who does it instead ("leave covers closed for the specialist"). [33]
R47. A reviewer screen that lists every submission also shows reviewers who are learners their own work, including private reviewer-only data (AI pre-check). Leave the viewer's own items out of the list and give 404 on their detail, not only refuse the decision. [22]
R48. A "public" interface built by filtering whole categories still carries private parts inside them (reviewer user ids, items the holder hid). Build a separate public shape, field by field. [22]
R49. An ICU `zero {…}` branch never fires in English. Use `=0 {…}` when a zero message is needed, and check both languages give the same meaning for 0. [22]
R50. An index declared in the Drizzle schema must also be created in the migration. Tests run on the migrations, so a missing index goes unnoticed. [22]
R51. A caption or label passed as a zoomable viewer's `overlay` is drawn on top of the picture and scales with it, so it hides part of the picture at every zoom. Put text beside the picture, never on it. [64]
R52. A rule tested with an input that cannot exist in real data (a picture slot on a `warning` block, which has no picture) passes while the rule never fires. Build test content in the real shape and check the rule fires on the real lessons. [64]
R53. Removing duplicates by a key that repeats across lessons or folders (a bare file name such as `steps-3-2.webp`) merges different items: include the lesson or full path in the key and in what people see. [64]
R54. One screen that formats some numbers with `Intl.NumberFormat('ar-JO')` and passes others raw to next-intl shows Arabic-Indic and Latin digits side by side; format all numbers on a page the same way. [64]

# MISTAKES-CHECK.md: REQUIRED, CHECKED BEFORE THE TESTER (ON GITHUB) OR BY THE REVIEWER
Before you finish, save /home/runner/work/sanad_project/sanad_project/.wt/sanad-24-global-search/.handoff/MISTAKES-CHECK.md next to REPORT.md and LOGBOOK.md. On GitHub a gate reads it as soon as you stop: if it is missing, skips an item, or an answer is vague, the round fails and goes back to you before the tester or the checks run. Elsewhere the reviewer checks it the same way.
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

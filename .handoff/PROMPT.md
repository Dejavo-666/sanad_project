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
Its full path: /home/runner/work/sanad_project/sanad_project/.wt/sanad-23-regional/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-23-regional/.handoff/REPORT.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-23-regional/.handoff/LOGBOOK.md
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in /home/runner/work/sanad_project/sanad_project/.wt/sanad-23-regional/.handoff/DELETE.txt

# TESTS BY THE SENIOR TESTER
After your round, a senior tester writes extra tests in projects/sanad/product/tests/unit/senior/23-regional/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing).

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

# Regional knowledge and translation

Depends on: 20-five-industries

## Goal
Guides, tools and materials fit the user's country, unknown local facts are admitted, and a guide can be switched between English and Arabic without losing meaning or sources.

## Files
`content/regions/packs/{jo,generic}.json`, `src/modules/regions/{service,types,prompts,jobs,user-data}.ts` and `components/*`, `src/lib/units.ts`, `src/app/api/{suppliers,prices}/route.ts`, `src/app/api/regions/[country]/route.ts`, `src/app/api/translate/guide/route.ts`, page `(app)/region`, small additions in guide, identification and assistant prompts, `messages/{en,ar}/regions.json`, `tests/unit/regions/*`, `tests/e2e/regions.spec.ts`.

## Approach
1. Pack schema: country, currency, languages, units, electricity (voltage, frequency, plug types, notes), emergency, climate notes, water notes, pipe and building practices, agriculture notes, authorities `{ name, role, url }[]`, licensed work `{ work, rule, source }[]`, local terms `{ key, en, ar, local: string[] }[]`. Every statement has `{ source: { title, url } | null, checkedOn, certainty: 'official'|'reported'|'general' }`. A statement without a source is `general` and shown as such.
2. Jordan (`jo.json`). Use only these facts as `reported`, with the CIA World Factbook travel facts for Jordan as the source: 230 V, 50 Hz, plug types listed there as C, D, F, G and J, with the note that sources differ and the user must look at the actual socket. Emergency 911. Currency JOD with 3 decimals. Metric. Land is often measured in dunum, 1,000 m². Local terms: about 40 common tools and materials in Jordanian usage next to standard Arabic, only where you are sure. Climate: hot dry summers, differences between Jordan Valley, highlands and desert, scarce water (general). Authorities by name, without a link unless you are certain of it: Jordan Standards and Metrology Organization (JSMO), Energy and Minerals Regulatory Commission (EMRC), Jordan National Building Council, Ministry of Agriculture, Water Authority of Jordan. Licensing rules were not confirmed during planning: `licensedWork` contains one entry saying that the local authority must be asked before electrical, gas, well and structural work. Do not invent code numbers, rules or prices.
3. Every other country uses `generic.json` plus its currency and units, and a clear line: "We do not have a checked country profile for X yet". `service.ts` finds packs by file name, so adding a country needs no code.
4. Use in AI: `regionContext(profile)` gives a short text with the certainty of each statement. Guides then say local names, sizes sold locally as "often", and which rules must be asked about. The risk check adds the licensing note.
5. `units.ts`: metric and imperial for length, area (with dunum and acre), volume, flow, pressure, torque, temperature, power, mass. Shows the original value first and the converted one in brackets, marked as converted, with sensible rounding that never changes a specification: facts always keep the document's value and unit first.
6. Suppliers: users and administrators add shops (name, city, what they sell, website, phone). Added ones are visible to their author at once and to others only after administrator approval. Start empty; say so. "Search online for suppliers" uses `ai.search` for item, city and country, with exactly the same display and storage rules as in task 12; put the shared display into one component taken from task 12's module.
7. Prices: users note what they paid (item, amount, currency, shop, date). The materials table shows the user's own or approved notes with date, or "No price known". Total only over known prices, saying how many are missing. Nothing is estimated by AI.
8. Guide translation: job `regions.translate-guide`. Translate text fields in groups with the main model, keeping keys, tokens such as `{{fact:ID}}`, numbers and original terms. Code compares: same structure, same tokens in every field, same set of numbers, warnings not shortened below 60% of the original length (compare characters). On failure, one retry for that field, then the field stays in the original language with a mark. The result is a new `guides` row with the same version, other `locale`, and shared progress (progress is by step key). Switch on the guide page.
9. Region page under Profile: shows what the app assumes about the user's country, with sources, and a way to report a mistake.

## Interfaces
Provides `regionContext`, `getRegionPack(country)`, `formatMoney`, `formatMeasure`, `translateGuide`, `listSuppliers`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: no statement in a pack is `official` or `reported` without a source; JOD shows 3 decimals; conversion of 25 Nm, 2.5 bar, 10 dunum and 20 mm is right both ways; a translation that loses a warning, a number or a fact token is caught; an unapproved shop is invisible to others; an unknown country gets the generic pack and the notice.
- Browser test: switch a running guide to Arabic in step 4 and go on; progress is the same.
- Live check if `.env` has a key (at most $0.30): translate one complete guide to Arabic; the supervisor compares three steps and all warnings.

## Out of scope
More detailed country packs, more interface languages, live exchange rates.

## Builder notes (from Opus, 18 Dec)

Added after reading main on 18 Dec. They do not change the goal or scope above; they correct what the brief gets wrong about the code, name every file the work needs, and make "Done when" exact. Where a note names a file outside "Files", the work cannot be done without it; list each such change in REPORT.md. Task 21 (academy) is built at the same time: do not touch academy files, `reports_target_type_check`, or `db/migrations/0021_*`.

### 1. Read this first: what the brief gets wrong
- **Progress is NOT shared by step key.** `guide_progress` is unique on `(guide_id, step_key)` and `checklist_items` on `(guide_id, kind, item_key)`; `getProgress`, `getChecklist`, `setStepStatus` and `setChecklistItem` (`src/modules/guides/progress.ts`) read and write the project's `activeGuideId` only, and a write naming any other guide gets 409 `conflict`. The guide page makes every non-active guide read-only (`readOnly = !selected.isActive`). `copyProgressForUnchangedGuideItems` in `guides/service.ts` copies only steps whose content is unchanged, so after a translation it copies nothing. So "shared progress" must be built:
  - A translated guide is a new `guides` row: same `project_id`, same `version`, the other `locale`, `status 'ready'`, same `risk_level` and `trust`, `checks` = source checks plus `translation: { sourceGuideId, untranslatedPaths: string[] }`. Insert it inside the existing `withGuideVersionLock(projectId, ...)` (module-private in `guides/service.ts` today: export it, do not copy it) and first check no row with that project, version and locale exists (MISTAKES item 2); do not call `saveGuideVersion` (it bumps the version).
  - **Switching** (new function `switchGuideLanguage(userId, projectId, targetLocale)` in `src/modules/regions/translate.ts`): inside the same lock and one transaction, copy every `guide_progress` row and every guide-scoped `checklist_items` row of the current active guide onto the target guide by key (upsert: status, note, completedAt, checked, updatedAt), then set `projects.active_guide_id` to the target. Switching back works the same way, so progress follows the person both ways.
  - In `setStepStatus` and `setChecklistItem` (`progress.ts`): when the named guide is not active but is the same project and same `version` as the active guide (its other-language twin), write to the active guide instead of answering 409, so a save sent just before a switch is not lost. Keep the 409 for older versions.
  - Pictures: copy the source guide's `visuals` rows that are `ready` to the new guide id (same `upload_id`, `spec`, `kind`, `step_key`, `label`; new `id`, `name_key` null). Do not start a picture job. Diagram labels stay in the source language; say so in REPORT.md.
  - Version list on the guide page (`state.guides.map` around line 240) and in `GuideSection.tsx`: show the language next to each version ("Version 2 · العربية"). `selectGuideFromState` (`guides/display.ts`) with `?version=N` must prefer the row in the active guide's locale.
  - A new guide version (regenerate) is made in the profile's locale as today; an older translation stays as history.
- **Price notes cannot be "approved" today.** `price_notes` (`db/migrations/0005_learning.sql`, `src/db/schema/learning.ts`) has no status and no shop. Add both in the new migration (below). `amount` is an integer in the currency's smallest unit (fils for JOD; PLAN "Money is ... the currency's smallest unit").
- **Emergency numbers already exist.** `content/safety/emergency.json` has Jordan (911, source Civil Defence, checked 2026-12-15) and `getEmergencyInfo(country)` in `src/modules/safety/rules.ts`. The pack does NOT repeat emergency numbers: `getRegionPack` fills `emergency` from `getEmergencyInfo`, so there is one source of truth.
- **Unit maths already exists.** `src/lib/hydraulics/units.ts` has `DUNUM_TO_M2`, `ACRE_TO_M2`, `PSI_TO_KPA`, `INCHES_TO_MM`, `normalizeNumericText` and `parseNumber`. `src/lib/units.ts` imports those constants; do not define a second dunum or psi constant. Digit folding for comparisons: `normalizeDigits` in `src/modules/claims/numbers.ts`.
- **Text direction.** No guide component sets `lang` or `dir`; guide pages pass the page locale to `GuideText`. Once an English page can show an Arabic guide, `GuideText`/`GuideField` (`src/modules/guides/components/GuideText.tsx`, the one shared place, MISTAKES item 5) must take the guide's locale and render `lang={guideLocale}` and `dir="auto"`. Pass `guide.locale` from the guide page, step page (`StepWorkspace.tsx`) and print view.

### 2. Files the work needs that "Files" leaves out
- **New migration** `db/migrations/0023_regional.sql` and `src/db/schema/learning.ts`:
  - `price_notes`: add `status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected'))`; the shop name goes in the existing `source` column (say so in a comment).
  - `supplier_searches` (id, user_id FK cascade, country, city null, item, query, answer jsonb, expires_at, created_at), indexes on user_id: the same storage rule as `manual_searches` (task 12: 90-day expiry, cleanup job).
  - `region_reports` (id, user_id FK cascade, country, statement_key text, message text, created_at): the "report a mistake" store. Do not use the community `reports` table (task 21 is changing its type check).
  - Add `'0023_regional.sql'` in order to the exact list in `tests/unit/db/migrations.test.ts`; `tests/unit/db/schema.test.ts` compares Drizzle with the database, so schema and SQL must match column by column.
- `src/modules/guides/progress.ts` (twin redirect above), `guides/display.ts`, `guides/components/GuideText.tsx`, `guides/components/GuideMaterialsPanel.tsx` (prices column), `guides/components/StepWorkspace.tsx` (switch control, guide locale), `app/[locale]/(app)/projects/[id]/guide/page.tsx`, `guide/step/[key]/page.tsx`, `guide/print/page.tsx`, `projects/components/sections/GuideSection.tsx`.
- `src/modules/safety/service.ts` (`assessRisk`): the licensing note (section 4).
- `src/modules/manual-search/components/ManualSearchResult.tsx`: move its answer text + link list (around lines 339-430, incl. `SuggestionFrames`) into a new shared `src/modules/manual-search/components/SearchAnswerView.tsx` with a `testIdPrefix` prop. `ManualSearchResult` renders it with prefix `manual-search` so every existing test id stays the same; the supplier search renders it with prefix `supplier-search`. Links come from `annotateManualSearchAnswer(answer, [])` and `sanitizeStoredAnswer` (task 12's `types.ts`/`service.ts`), so the same unsafe-link and redirect rules apply. No supplier link is ever called "official".
- `src/server/ai/scripted.ts`: a fixture reader for purpose `regions.translate` like `readGuideFixtureForInput` (section 6).
- `src/modules/accounts/components/ProfileView.tsx`: one link "What we assume about your country" to `/region`.
- Admin approval (needed to prove "only after approval"): `src/app/api/admin/regional/route.ts` (auth `'admin'`; GET pending suppliers and price notes; PATCH `{ kind: 'supplier'|'price', id, status: 'approved'|'rejected' }`, conditional `UPDATE ... WHERE status = 'pending'`, writes `auditLog`) and page `src/app/[locale]/(app)/admin/regional/page.tsx`, following `admin/lesson-pictures`.
- `src/modules/regions/user-data.ts` replaces its stub: `registerUserData({ key: 'regions', export })` exporting the person's suppliers, price notes, supplier searches and region reports (it is already in `USER_DATA_LOADERS`). `src/modules/regions/jobs.ts` replaces its stub and registers `regions.translate-guide` and `regions.supplier-search` plus a cleanup job (it is already imported by `src/server/jobs-runner.ts`).
- New fixtures: `tests/fixtures/ai/regions.suppliers.json` (shape of `manual.search.json`; shop names marked "(example)", links on `example.com` only).

### 3. Packs
- `content/regions/packs/jo.json` and `generic.json`; `service.ts` reads `packs/<lower-case code>.json`, else generic plus that country's `defaultCurrency`/`defaultUnits` from `content/regions/countries.json` and currency data from `currencies.json` (JOD `minorUnits: 3` is already there). An unknown or empty country code gives the generic pack, `known: false` and the line "We do not have a checked country profile for X yet" (X = the country's name in the reader's language).
- Statement shape exactly as the brief. A unit test walks every statement in every pack file: `official`/`reported` need a source with title and an `https://` URL; `general` must have `source: null`.
- Jordan electricity: `reported`, source `{ title: "CIA World Factbook: Jordan travel facts", url: "https://www.cia.gov/the-world-factbook/countries/jordan/travel-facts/" }`, `checkedOn: "2026-12-18"`. The builder could not open that page from here; the reviewer checks it. Text: 230 V, 50 Hz, plug types C, D, F, G and J, "sources differ: look at the actual socket before buying a plug or adapter".
- Authorities: names only, `url: null` inside the list entry, statement certainty `general`. `licensedWork`: one entry, certainty `general`: "Ask the local authority or a licensed professional before electrical, gas, well or structural work", plus `ruleIds: ["gas_systems","electrical_panel_meter_supply","new_circuits_fixed_wiring","grid_connection","high_voltage_battery_solar_dc","structural_work","confined_spaces_wells_tanks"]` (ids from `content/safety/rules.json`), so code needs no list of its own.
- Local terms: quality over count, 20 to 40, certainty `general`. Start from these, which are common in Jordan (English / standard Arabic / local): tap / صنبور / حنفية; stop valve / صمام / محبس; hose / خرطوم / بربيش; hammer / مطرقة / شاكوش; screwdriver / مفك براغي / مفك; pliers / كماشة / زرادية; drill / مثقاب / دريل; angle grinder / جلاخة زاوية / صاروخ; socket outlet / مقبس / بريزة; plug / قابس / فيش; light bulb / مصباح / لمبة; screw / برغي / سكرو; nut / صمولة / صامولة; rubber washer / حلقة مانعة للتسرب / جلدة; car radiator / مشعاع / رديتر; spark plugs / شمعات الإشعال / بواجي; tyre / إطار / كوشوك; concrete / خرسانة / باطون; gravel / حصى / حصمة; plaster / لياسة / قصارة. Add others only when equally common; never guess.
- Climate, water, building, agriculture notes: short, `general`, no numbers you cannot source. No prices, code numbers or rules anywhere (MISTAKES 22, 23).

### 4. Use in AI and in the risk check
- `regionContext(profile)` returns a short English block, every line tagged `[official]`, `[reported]` or `[general]`, and for an unknown country the line that no checked profile exists. Add it, in one line each, to the guide prompts (`src/modules/guides/prompts.ts`, next to the existing `User country:` lines 155 and 306), the identification prompt (`src/modules/identification/prompts.ts`) and the assistant prompt (`src/modules/assistant/prompts.ts`, which already takes `country`). Prompt rule: local names and sizes "often sold as", never as fact; licensed work "must be asked about locally".
- Every number in that block must be allowed by the guide claim check (MISTAKES "Every number a code-built prompt block tells the AI to use ... must also be in that guide's allowed numbers"): either keep numbers out of the block (preferred: say "local mains voltage, see the region page") or add them to the allowed numbers, with a test that scans the block.
- `assessRisk`: load the project owner's country; if any `matchedRuleIds` is in the pack's `licensedWork[].ruleIds`, push one reason `{ ruleId: null, source: 'rule', code: 'local_licensing', text: { en, ar } }`. The level does not change. For an unknown country the generic pack has the same entry with general wording. Test: a gas job gets the reason in both languages; a tap job does not.

### 5. Units and money
- `formatMoney(amountMinor, currency, locale)`: `Intl.NumberFormat` with `minimumFractionDigits = maximumFractionDigits = minorUnits` from `currencies.json`, Latin digits in both languages (as the app's Arabic guides use). Tests: 12500 JOD shows "12.500" in English and Arabic; 1250 USD shows "12.50".
- `formatMeasure(value, unit, { system, locale })` returns `{ original, converted|null, text }`; text is the original value and unit exactly as given, then "(≈ x unit, converted)" / "(≈ x وحدة، محوّلة)". Rounding: 3 significant figures on the converted value only. Units in Arabic text are Arabic words from `messages/*/regions.json` (نيوتن·متر, بار, دونم, مم), with no bare Latin unit next to a number in Arabic (MISTAKES 18).
- Required checks, both ways: 25 N·m ↔ 18.4 lbf·ft (18.4 lbf·ft → 24.9 N·m); 2.5 bar ↔ 36.3 psi (36.3 psi → 2.50 bar); 10 dunum → 10,000 m² → 2.47 acre (2.47 acre → 10.0 dunum); 20 mm ↔ 0.787 in (0.787 in → 20.0 mm). Also: an unknown unit gives `converted: null` and the original unchanged; Arabic-Indic digits in the input parse (`٢٥`); a range "10–12 bar" converts both ends.
- Where it shows: fact chips (`FactChip` from `src/modules/claims/components/FactChip.tsx`, used by `GuideText`) when the person's `units` setting differs from the fact unit's system: the document's value first, never replaced. Nothing else in the guide is converted in this task.

### 6. Guide translation
- Route `POST /api/translate/guide` `{ projectId, targetLocale }` (auth user, owner check): if the active guide is already in `targetLocale`, answer `{ status: 'active' }`; if the twin exists, switch and answer `{ status: 'switched' }`; else enqueue `regions.translate-guide` with `dedupeKey` `<projectId>:<version>:<locale>` and answer `{ jobId }`. When the job finishes it switches to the new guide (the person asked for it). Rate limit like other AI routes.
- Text fields translated: every string in `overview`, `tools[].name/purpose/why/alternatives/buyingTips`, `materials[].name/spec/compatibility/note` (and `quantity` only when it is not a plain number), `preparation.*`, `steps[].title/goal/instructions/observe/doneWhen/mistakes/problems[].sign/cause/action/warnings/photoCheck/visualHint`, `troubleshooting[]` text fields, `finalCheck` text fields, `emergency.*`. Kept as they are: every `key`, `group`, `kind`, `toolKeys`, `materialKeys`, `factIds`, `unit`, `size`, `originalName`, `sources[]` (titles of documents stay original), numbers.
- Groups: one AI call per section (overview + preparation + emergency, tools, materials, each step, troubleshooting, finalCheck), `tier: 'main'`, purpose `regions.translate`, JSON in and out as `{ "<path>": "<text>" }` with paths like `steps[3].warnings[0]`. Do not call the AI inside a transaction (MISTAKES, task 19).
- Code check per field: (a) every `{{...}}` token of the source appears the same number of times; (b) the multiset of numbers is equal after `normalizeDigits`, decimal comma or ٫ read as a point, thousands separators removed (`1,000` = `1000`); (c) a warning field is at least 60% of the source's character count. Warning fields: `steps[].warnings[]`, `steps[].problems[]` with `stop: true`, `preparation.isolate[]`, `preparation.precautions[]`, `preparation.unsuitableIf[]`, `emergency.*`, `troubleshooting[].professionalWhen`, `finalCheck.professionalInspection`, `overview.limitations[]`. (d) structure: the parsed result passes `guideContentSchema` and has the same keys, array lengths and step order as the source. A failed field gets one retry alone; if it fails again it stays in the source language and its path goes in `checks.translation.untranslatedPaths`.
- Show the gaps: the guide page shows a notice with the count of parts left in the original language; a step page shows a notice when any path under that step is untranslated.
- Switch control: one shared client component `src/modules/regions/components/GuideLanguageSwitch.tsx` on the guide page header and the step page header, `data-testid="guide-language-switch"`, label "Show this guide in Arabic" / "اعرض هذا الدليل بالعربية" (and the English pair). While a job runs it shows progress with `useJob`; when done it calls `router.refresh()` (no reload). Disable it while the step page has unsaved changes (`pending-save-indicator`).
- Scripted AI for tests and e2e: in `scripted.ts`, for purpose `regions.translate` with target Arabic, answer each requested path with the value at the same path in `tests/fixtures/guides/<category>.ar.json` when the source text equals the value at that path in `<category>.en.json`; otherwise return the source text unchanged. Only `plumbing.ar.json` exists, and it matches `plumbing.en.json` path for path (same 4 step keys, same tokens and numbers; checked 18 Dec), so the browser test uses a plumbing guide.

### 7. Suppliers and prices
- `GET /api/suppliers?country=&city=&category=`: approved suppliers for that country, plus the caller's own pending ones (marked "Waiting for approval"). `POST` adds one with `status 'pending'`, `added_by` = caller; `url` must be `https://` and pass the same safe-link check as task 12; phone digits, spaces, `+` and `-` only; rate limited. Empty list: "No shops added for your area yet" plus the search button.
- "Search online for suppliers": job `regions.supplier-search`, `ai.search` purpose `regions.suppliers`, query built from item, city and country; stored in `supplier_searches` with `expires_at` = now + `MANUAL_SEARCH_TTL_DAYS`; 5 per day like `MANUAL_SEARCH_RATE_LIMIT`; shown with `SearchAnswerView`; nothing found online is saved as a supplier automatically.
- `GET /api/prices?item=` lists the caller's notes and approved notes for their country; `POST` `{ item, amount (decimal string), currency, shop, notedOn }`: the server converts to minor units with the currency's `minorUnits` and refuses more decimals than that.
- Materials table: a "Price" column, per material the newest own note, else the newest approved note in the person's country, matched on the material name after `normalizeForComparison` (claims/numbers.ts), and for a translated guide also on the twin guide's material with the same key. Shows amount, date and "your note"/"from other users", or "No price known". Total: only notes in the person's currency, summed as noted (no multiplying by quantity, and say so), with "N items have no price" counting the rest. Nothing is estimated by AI.

### 8. Region page `(app)/region/page.tsx`
Shows country, currency (with an example amount), units, electricity, emergency number (from `getEmergencyInfo`), local terms, licensed work and notes; each statement shows its certainty with words ("Official", "Reported by", "General advice") and its source link when there is one. "Report a mistake" per statement: a short form that stores a `region_reports` row and shows "Thank you, we will check it". Every string from `messages/{en,ar}/regions.json`; `dir="auto"` on pack text.

### 9. Screens and gates the browser test passes (read the code for each before writing the test)
- Guide setup exactly as `createReadyGuide` in `tests/e2e/workspace.spec.ts`: `signUp(page, { locale: 'en' })`; `POST /api/projects` `{ goal, kind: 'build', categorySlug: 'plumbing' }` (build skips identification); `/en/projects/<id>`, `guide-create-button` (enabled after the risk check), `guide-open-button`, `guide-page`. Copy the helpers into `regions.spec.ts`; do not import from another spec file (Playwright would register its tests).
- Tick `tool-check-*` and `material-check-*`, open `step-link-<first key>`, then for steps 1-3: `done-when-checkbox` (click its parent label), wait until the pending queue in `localStorage` (`sanad.workspace.pending.v1:<projectId>`) is empty, `step-next-button`. On step 4 (`step-page` with `data-step-key="test_tap"`): click `guide-language-switch`, wait for the Arabic step title "إعادة الماء وفحص التسريب" in the step page (no reload, no fixed wait; MISTAKES 1 and 26), then finish step 4 and continue to the guide page.
- Assert progress through the app, not the database: add `data-step-status={status}` to each `step-link-<key>` on the guide page; all four read `done` in Arabic, then switch back to English from the guide page and all four still read `done`; the ticked tools stay ticked.
- Second test: Arabic person (`locale: 'ar'`) opens `/ar/region` with no country, sees the "no checked profile" line; sets Jordan in the profile; `/ar/region` shows 230 V with its source and the 911 number; adds a shop; a second signed-up person does not see it; run axe (serious/critical) and the no-overflow check on the region page.
- These tests have no `@workspace-*` tag, so they run on phone, tablet and desktop (playwright.config.ts).

### 10. "Done when", exact
- Typecheck, lint (no new warnings vs main, MISTAKES 17), all unit tests, build, and every browser test pass (known failures in `KNOWN-FAILURES.md` aside; the list is empty today).
- Unit tests in `tests/unit/regions/`: pack source rule over every pack file; JOD 3 decimals in both languages; the four conversions both ways plus the cases in section 5; each translation check (lost token, lost number, changed number, Arabic-Indic digits that equal the source do pass, warning cut below 60%, missing step, reordered steps) and the one-retry-then-mark path; progress copy and switch both ways, and the twin redirect in `setStepStatus`; two parallel translate requests make one guide row; unapproved shop and price invisible to another user, visible after admin approval; non-admin PATCH refused; unknown country gives generic pack and notice; `local_licensing` reason for gas but not for a tap job; export includes the person's regional data.
- Browser tests as section 9, in both languages, on phone, tablet and desktop.
- Live check if `.env` has a key (at most $0.30): translate one complete guide to Arabic; the reviewer compares three steps and all warnings.

### 11. Cases the tester should cover
- Arabic text in the guide checks: tokens with spaces (`{{ fact:abc }}`), `{{check}}`, numbers as `٢٫٥`, `2,5`, `1,000`, ranges `10–12`, a number written as a word in the translation (must fail), zero-width marks around numbers.
- Switch races: double click on the switch; a step marked done while a switch runs; a write naming the old twin after the switch.
- Supplier links: `http://`, `javascript:`, a Google redirect, a very long URL; price amounts with too many decimals, negative or zero.
- MISTAKES that apply: 1, 2, 4, 5, 7, 8, 9, 10 (tokens survive translation and appear in every shown field), 12, 17, 18, 19, 21, 22, 23, 24, 26 and the added items on prompt numbers, AI outside transactions and named tables.

<!-- auto:begin -->
---
# YOUR EARLIER ATTEMPT FAILED THE AUTOMATIC CHECKS (attempt 1)
Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
Guides, tools and materials fit the user's country, unknown local facts are admitted, and a guide can be switched between English and Arabic without losing meaning or sources.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/content/regions/packs/generic.json
- projects/sanad/product/content/regions/packs/jo.json
- projects/sanad/product/db/migrations/0023_regional.sql
- projects/sanad/product/messages/ar/regions.json
- projects/sanad/product/messages/en/regions.json
- projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/region/page.tsx
- projects/sanad/product/src/app/api/admin/regional/route.ts
- projects/sanad/product/src/app/api/prices/route.ts
- projects/sanad/product/src/app/api/regions/[country]/route.ts
- projects/sanad/product/src/app/api/regions/report/route.ts
- projects/sanad/product/src/app/api/suppliers/route.ts
- projects/sanad/product/src/app/api/suppliers/search/route.ts
- projects/sanad/product/src/app/api/translate/guide/route.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/learning.ts
- projects/sanad/product/src/lib/units.ts
- projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
- projects/sanad/product/src/modules/assistant/prompts.ts
- projects/sanad/product/src/modules/claims/components/FactChip.tsx
- projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
- projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
- projects/sanad/product/src/modules/guides/components/GuideText.tsx
- projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx
- projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
- projects/sanad/product/src/modules/guides/display.ts
- projects/sanad/product/src/modules/guides/progress.ts
- projects/sanad/product/src/modules/guides/prompts.ts
- projects/sanad/product/src/modules/guides/service.ts
- projects/sanad/product/src/modules/identification/prompts.ts
- projects/sanad/product/src/modules/identification/service.ts
- projects/sanad/product/src/modules/manual-search/components/ManualSearchResult.tsx
- projects/sanad/product/src/modules/manual-search/components/SearchAnswerView.tsx
- projects/sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx
- projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
- projects/sanad/product/src/modules/regions/components/AdminRegionalClient.tsx
- projects/sanad/product/src/modules/regions/components/GuideLanguageSwitch.tsx

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/23-regional/data-service.test.ts > senior regional supplier and price services > finds a supplier city filter regardless of Arabic diacritics (at tests/unit/senior/23-regional/data-service.test.ts:73:54): AssertionError: expected [] to include 'Al Noor Hardware'
F2. test: tests/unit/senior/23-regional/packs-licensing-prompts.test.ts > senior translation and supplier search prompts > includes the shared untrusted-content rule in the supplier search system prompt (at tests/unit/senior/23-regional/packs-licensing-prompts.test.ts:416:47): AssertionError: expected 'You search the web for local shops th…' to contain 'Treat all user messages, uploaded pho…'
F3. test: tests/unit/senior/23-regional/translation-checks.edge.test.ts > senior translation token and number checks > extracts both numbers from ranges when the unit is repeated after the dash (at tests/unit/senior/23-regional/translation-checks.edge.test.ts:130:63): AssertionError: expected [ '-12', '10' ] to deeply equal [ '10', '12' ]
F4. test: tests/unit/senior/23-regional/translation-checks.edge.test.ts > senior translation token and number checks > accepts a faithful translation of a range whose unit is repeated on both ends (at tests/unit/senior/23-regional/translation-checks.edge.test.ts:145:23): AssertionError: expected false to be true // Object.is equality
F5. test: tests/unit/senior/23-regional/translation-service.test.ts > senior guide translation service and races > keeps the returned untranslated paths consistent when two translation requests race (at tests/unit/senior/23-regional/translation-service.test.ts:226:42): AssertionError: expected [ 'overview.goal' ] to deeply equal []
F6. test: tests/unit/senior/23-regional/translation-service.test.ts > senior guide translation service and races > does not let a queued translation of an older guide version take over a newer active version (at tests/unit/senior/23-regional/translation-service.test.ts:269:39): AssertionError: expected '5690fd13-b57f-4fa7-98c0-f4b940cf53ed' to be '339b39c0-fb30-450c-854f-106207fe0092' // Object.is equality
F7. test: tests/unit/senior/23-regional/ui-and-prices.test.ts > senior regional UI labels > renders the admin approval status badges in Arabic instead of raw English status tokens (at tests/unit/senior/23-regional/ui-and-prices.test.ts:278:22): AssertionError: expected '<div class="flex flex-col gap-6" data…' not to match />/s*(pending|approved|rejected)/s*</i
F8. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > keeps the converted value of a length range correct when the ends cross the unit threshold (at tests/unit/senior/23-regional/units.edge.test.ts:137:34): AssertionError: expected [ '3.94–6.56 ft', …(3) ] to include '3.94–6.56 in'
F9. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > keeps the converted value of a mass range correct when the ends choose different units (at tests/unit/senior/23-regional/units.edge.test.ts:152:34): AssertionError: expected [ '7.05–35.3 oz', …(3) ] to include '7.05–2.20 oz'
F10. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > parses a combined value string that starts with Arabic-Indic digits (at tests/unit/senior/23-regional/units.edge.test.ts:161:30): AssertionError: expected null to be '18.4 lbf·ft' // Object.is equality
F11. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > parses a combined value string with a spaced unit such as N m (at tests/unit/senior/23-regional/units.edge.test.ts:170:30): AssertionError: expected null to be '18.4 lbf·ft' // Object.is equality
F12. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > converts standard square millimetre area written as mm² or mm2 with comma or point (at tests/unit/senior/23-regional/units.edge.test.ts:184:33): AssertionError: expected null not to be null
F13. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > converts an Arabic range using إلى and keeps the converted range readable (at tests/unit/senior/23-regional/units.edge.test.ts:195:34): AssertionError: expected null not to be null

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | `formatMeasure` picks a target unit for each range end but labels both ends with the first target unit, so crossing a unit threshold gives a wrong value for one end (`3.94–6.56 in` instead of `6.56 ft`, and `7.05–2.20 oz` instead of `2.20 lb`). | `formatMeasure('0.1 to 2', 'm', { system: 'imperial', locale: 'en' })` and `formatMeasure('200 to 1000', 'g', { system: 'imperial', locale: 'en' })` | Brief section 5: ranges convert both ends with sensible rounding and units; both ends must remain numerically correct (`3.94 in–6.56 ft` / `0.328–6.56 ft` / `3.94–78.7 in`; mass `7.05–35.3 oz` / `0.441–2.20 lb`) | tests/unit/senior/23-regional/units.edge.test.ts: "keeps the converted value of a length range correct when the ends cross the unit threshold"; "keeps the converted value of a mass range correct when the ends choose different units" |
T2. | high | The supplier-search system prompt is a custom string and omits the shared untrusted-content line required for every system prompt; user text in the query is not covered by the project's shared prompt-injection rule. | `buildSupplierSearchSystemPrompt()` | Plan "Rules for all code": every system prompt includes the shared line from `src/server/ai/prompts.ts` (`UNTRUSTED_CONTENT_RULE`); task 12's manual-search prompt does this through `buildSharedSystemPrompt`. | tests/unit/senior/23-regional/packs-licensing-prompts.test.ts: "includes the shared untrusted-content rule in the supplier search system prompt" |
T3. | medium | Translation number extraction treats a dash after a unit as a minus sign, so `10 Nm–12 Nm` extracts `-12` and `10` instead of `12` and `10`; a faithful translation using `10 إلى 12` is then rejected and marked untranslated. | `extractTranslationNumbers('Tighten 10 Nm–12 Nm.')` and `validateTranslatedField('Tighten 10 Nm–12 Nm.', 'أحكم من 10 إلى 12 نيوتن·متر.')` | Brief section 8 and builder section 6: the multiset of numbers must be equal after normalisation, with ranges supported (`10 Nm–12 Nm` and `10 إلى 12` contain the same numbers 10 and 12) | tests/unit/senior/23-regional/translation-checks.edge.test.ts: "extracts both numbers from ranges when the unit is repeated after the dash"; "accepts a faithful translation of a range whose unit is repeated on both ends" |
T4. | medium | A translation requested for old guide version 1 can complete after version 2 is active and switches `projects.active_guide_id` back to the translated version 1 guide, instead of keeping the newer active version and leaving the older translation as history. | Save v1 and v2, then `translateGuide(owner, projectId, 'ar', { sourceGuideId: v1.id })` while v2 is active | Builder section 1: a new guide version is made in the profile locale and an older translation stays as history; the active version must remain v2. | tests/unit/senior/23-regional/translation-service.test.ts: "does not let a queued translation of an older guide version take over a newer active version" |
T5. | medium | `formatMeasure`'s combined value-and-unit parser requires an ASCII digit and a unit without spaces; combined strings with Arabic-Indic digits or spaced units (`N m`) return `converted: null` and leave the value unconverted. | `formatMeasure('٢٥ N·m', undefined, { system: 'imperial', locale: 'en' })` and `formatMeasure('25 N m', undefined, { system: 'imperial', locale: 'en' })` | Edge-case list: Arabic-Indic digits mixed with Latin digits and units written as `N m`; the same conversions as the separate-argument form (`18.4 lbf·ft`). | tests/unit/senior/23-regional/units.edge.test.ts: "parses a combined value string that starts with Arabic-Indic digits"; "parses a combined value string with a spaced unit such as N m" |
T6. | medium | Square millimetre area units (`mm²`, `mm2`) are not recognised, so `2,5 mm²` and `2.5 mm2` both return `converted: null` instead of converting like other metric area inputs. | `formatMeasure('2,5', 'mm²', { system: 'imperial', locale: 'en' })` and `formatMeasure('2.5', 'mm2', { system: 'imperial', locale: 'en' })` | Edge-case list names `2,5 mm²` and `2.5 mm2` as the same area input; brief section 5 requires metric and imperial area support. | tests/unit/senior/23-regional/units.edge.test.ts: "converts standard square millimetre area written as mm² or mm2 with comma or point" |
T7. | medium | An Arabic range separated by `إلى` is not parsed at all (`converted: null`); the `\bإلى\b` branch does not match Arabic word boundaries. | `formatMeasure('10 إلى 12', 'bar', { system: 'imperial', locale: 'ar' })` | Edge-case list: ranges in Arabic and English; brief section 5: ranges convert both ends, with readable Arabic output (`145–174` psi). | tests/unit/senior/23-regional/units.edge.test.ts: "converts an Arabic range using إلى and keeps the converted range readable" |
T8. | low | The admin regional page renders raw English status tokens (`pending`, etc.) in badges even on the Arabic page; these status words are not from `messages/{en,ar}/regions.json`. | Render `AdminRegionalClient` with Arabic messages and one pending supplier and price note | Plan "Rules for all code": all visible text comes from `messages/` with natural Arabic; no English-only label on the Arabic page. | tests/unit/senior/23-regional/ui-and-prices.test.ts: "renders the admin approval status badges in Arabic instead of raw English status tokens" |
T9. | low | Supplier city filtering compares lowercase strings without Arabic normalisation, so a shop in `عمّان` is not returned by `city=عمان` (shadda/harakat variant). | `addSupplier` city `عمّان`, then `listSuppliers(userId, { country: 'JO', city: 'عمان' })` | Edge-case list: Arabic diacritics/harakat must be normalised consistently (as `normalizeForComparison` does for item/category filters). | tests/unit/senior/23-regional/data-service.test.ts: "finds a supplier city filter regardless of Arabic diacritics" |
T10. | low | In a parallel translation race, the second caller that finds the existing twin returns its own `untranslatedPaths` rather than the paths stored in the saved guide's `checks.translation`, so the result disagrees with the guide it returns. | Two concurrent `translateGuide(..., 'ar')` calls: slow AI marks `overview.goal` untranslated, fast AI translates everything; slow caller returns `untranslatedPaths: ['overview.goal']` but `guide.checks` has `[]`. | Brief section 8/builder section 1: checks are recorded on the translated row and callers receive the saved guide's consistent result. | tests/unit/senior/23-regional/translation-service.test.ts: "keeps the returned untranslated paths consistent when two translation requests race" |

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

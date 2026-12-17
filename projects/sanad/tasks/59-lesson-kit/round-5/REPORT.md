# Report: 59-lesson-kit, round 5 (by the reviewer of round 4)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 59-lesson-kit, round 4

## Result in one sentence

Kimi did round-2 changes 4 to 7, but change 5 had a bug that broke the starter content test, and I found more gaps in the safety words, the unit check, the word count, the review sample and the compare-diagram list; the owner asked me to finish this task, so I fixed all of them myself, every "Done when" check now passes, and a second reviewer should check my fix commit.

## Checks I ran

I ran everything in `/home/user/rv-59d/.wt/sanad-59-lesson-kit/projects/sanad/product` with Node 24.24.0, after `npm ci --ignore-scripts`. I ran them first on Kimi's commit `7c939e4`, then again on my fix. The fix commit holds exactly the tree I tested.

| Check | Command | Result on Kimi's round 4 | Result after my fix |
|---|---|---|---|
| Typecheck | `npm run typecheck` | Passed | Passed |
| Lint | `npm run lint` | Passed (0 errors, 7 warnings in older account files) | Same |
| All unit tests (the standard check, with the content test over the starter lessons) | `npm run test` | **Failed**: 137 of 138. `courses.json: Hands-on verb "صِل" is not allowed in level 3 title/objectives for dangerous field "electrical"` | Passed: 24 files, 145 tests |
| Content check script, all fields | `npx tsx scripts/academy/check.ts` | **FAIL**, the same error, exit code 1 | PASS, 0 errors, 110 lessons not written yet, sample of 5, exit code 0 |
| Content check script, one field and levels | `npx tsx scripts/academy/check.ts electrical --levels 1-2` | PASS | PASS, sample now has 2 Arabic lessons |
| Content check script, each field | `npx tsx scripts/academy/check.ts <field>` for automotive, plumbing, appliances, agriculture, electrical | electrical FAIL | All PASS |
| Build | `npm run build` | (not run separately; the round could not pass the unit tests) | Passed |
| Browser tests | `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers npx playwright test -c <temporary config> --trace off` (all spec files, phone, tablet and desktop) | not run | 60 passed, 6 skipped (conditional `test.skip` calls already in `accounts.spec.ts` and `uploads.spec.ts`), 0 failed. This includes the new recap, order list and diagram list tests in English and Arabic |
| Probe: `claimsLite` | temporary script | All 10 round-2 cases are caught. Missed: "12v", "60w", "12-volt", "13-amp", "200 Ah", "2000 mAh", "5 kWh", "11 kV", "100 kpa", "20° C", "٢٠°م", "٣٠٠٠ دورة في الدقيقة", "٥ مل", "٤٥ نيوتن·متر", "120 km/h" | All caught. "2 people", "3 steps", "Take 2 a day", "3 V-belts", "4 wheels", "٥ ملاعق", "step 3a" still pass |
| Probe: dangerous modules in the current outline | temporary script | 9 modules, all correct | Same 9 |
| Log book against changes | read both | `LOGBOOK.md` lists all 26 product files in `CHANGES.md` | n/a |

**Browser note:** the tests are fixed to Microsoft Edge, which this Linux machine does not have. I used the installed **Chromium** (`/opt/pw-browsers/chromium`) through a temporary copy of `playwright.config.ts` that only removed `channel: 'msedge'` and added `launchOptions.executablePath`. I deleted that file afterwards. It is not in the commit.

Probe scripts were in the ignored `.data/` folder and are deleted. `git status` is clean after the commit.

## Round-2 required changes: who did what

The brief says round 3 did changes 1 to 3 and changes 4 to 7 were left for this round.

| # | Round-2 change | Done by Kimi (rounds 3-4) | Done by me |
|---|---|---|---|
| 1 | `DiagramSpec` with the six types, fields and limits | **Yes, complete.** I checked every type against brief step 1. The sequence 3-6 limit has tests. | Nothing on the shape. I added the right/wrong split to the reader's list view (see fix 6). |
| 2 | Syllabus for a field missing from `courses.json` | **Yes, complete**, in the loader and the checks, with tests. | Nothing. |
| 3 | Lesson and module slugs unique across fields | **Yes, complete**, also with a field filter. Both files are named. | Nothing. Small related fix: prerequisite errors now name the real file (fix 4). |
| 4 | Units written as words in `claims-lite` | **Yes.** All 10 round-2 examples are caught, and the false hits are gone. | Closed further gaps it still missed (fix 3). |
| 5 | Arabic whole-word matching and clearer danger words | **Partly.** Whole-word matching and the new title words were done. But stripping one-letter prefixes before a two-letter verb made "فصل" (a breaker tripping) count as "صِل" (connect). That broke the starter content test and `npm run check`. Kimi could not run any command this round (its report says so), so it never saw the failure. | Fixed the matching rule (fix 1). I also made more title words clearer and added -ing forms (fix 2). |
| 6 | Correct `objectiveBlocks` in the starter lessons | **Yes.** All four wrong mappings named in round 2 are fixed, in both languages. | Two more improvements, where a better block exists (fix 8). |
| 7 | Own text instead of the copied filler block | **Yes.** All 10 copied sections are replaced with text written for each lesson, and every lesson still has over 1,000 visible English words. | Arabic wording errors in some of the new sections (fix 8), and one copied done-when line (fix 8). |

The brief's other items were already done: both wording fixes from task 09 ("الأعرض" and the exact RCD sentence) are present, and `scripts/academy/update-starter.ts` is gone (`RUN.log` notes it was not a tracked file).

## Reviewer fixes

1. **`src/modules/academy/content-checks.ts`, `arabicWordMatches` (about line 195).**
   - **What was wrong:** it stripped و، ف، ب، ل and ال from any word, even when only two letters were left. So "وفصل" became "فصل" and then "صل", which matched "صِل" (connect). The objective "التمييز بين فصل الحمل الزائد وفصل القصر المفاجئ…" (telling overload trips from short-circuit trips) failed. That objective is correct Arabic and is not hands-on. The rule was wrong, not the text. "ورش" (workshops) would also have matched "رش" (spray).
   - **What I changed:** a prefix is stripped only if at least three letters are left, so a two-letter verb matches only as a whole word. The common prefixed forms are now written out in `dangerous-topics.json` ("بفك", "وفك", "برش").
   - **Tests:** "فصل", "وصل", "ورش" and "فكرة" do not match. "صِل", "قم بفك", "قم برش" and "وافصل" do.
2. **`content/academy/dangerous-topics.json`.**
   - **English -ing forms:** English verbs matched only the base form, so a level 4 title such as "Installing a Sub-Panel" or "Replacing a Breaker" passed. I added the -ing forms ("installing", "replacing", "testing live", …). I left out "wiring", "opening", "lighting" and "handling", because they are mostly nouns. A test shows that "hidden wiring errors" and "installed solar systems" still pass.
   - **Title words that were too broad, each marking ordinary modules as dangerous:**
     - "mains" matched "Mains water supply"; "height" matched "Ride height"; "combustion" matched "Internal combustion engines"; "foundation" matched "Foundation skills".
     - Arabic "كهرباء" matched "كهرباء السيارة" (12 V car electrics). Arabic "ارتفاع" matched "ارتفاع حرارة المحرك" (engine overheating).
     - I replaced them with specific phrases, for example "mains electricity", "consumer unit", "working at height", "ladders", "combustion appliances", "flues", "الكهرباء المنزلية", "العمل على ارتفاع".
     - I also added missing plurals ("herbicides", "refrigerants", "electric vehicles").
   - **Arabic verbs:** fixed the misspelt "عبئة" (now "عبّئ") and added "اخلط".
   - **Gas verb "light":** replaced it with "ignite", "relight" and "light the pilot/burner", because "warning light" would have been refused.
   - **Tests:** 6 ordinary titles are not dangerous, and 3 real ones are.
3. **`src/lib/claims-lite.ts`.**
   - **What was wrong:** it still missed common ways of writing a critical value: "12v", "60w", "12-volt", "13-amp", "5-litre", battery capacity (Ah, mAh, Wh, kWh), kV and kVA, lower-case "kpa", "20° C", the Arabic "°م", km/h, mph, gallons, Arabic rpm ("دورة في الدقيقة", "لفة/دقيقة"), "٥ مل", "نيوتن·متر", Eastern Arabic digits, and "1,500,000 W" was only partly matched.
   - **What I changed:** I added these forms. Lower-case v and w count only when they are written directly after the number. Longer units win, so "kWh" is not cut down to "kW".
   - **Tests:** 21 hit cases and 6 ordinary-count cases.
4. **`content-checks.ts`, word count, recap sentences and prerequisite file names.**
   - **Word count:** the 800-1,400 English word limit counted ids, block types, node kinds and edge ends (`countWords`), which added tens of words per lesson. It now counts only text the reader sees (`countLessonWords`). A test shows that renaming ids does not change the count.
   - **Recap sentences:** the 2-4 sentence count split on "e.g." and on decimals. It now splits only at a sentence end followed by a word that does not start in lower case.
   - **Prerequisite errors:** they named `syllabus/<field>.json` even when the field had no syllabus, or the label "courses.json + syllabus". They now name the lesson's own source file. Test added.
5. **`src/modules/academy/sample.ts`.** The two Arabic review lessons were taken only from lessons not already picked for English review. In a small or very dangerous field there were none left. For example, `check.ts electrical --levels 1-2` gave only one Arabic lesson. Now two Arabic lessons are always picked when two exist, preferring lessons not already picked. Test added.
6. **`src/modules/academy/components/LessonBody.tsx`, new `src/modules/academy/diagram-list.ts`, `messages/{en,ar}/academy.json` (three new keys).**
   - **What was wrong:** a `compare` diagram was shown as one mixed list of the right and wrong labels, with no reason. A learner could follow the wrong steps.
   - **What I changed:** the list now shows a "Right way" list and a "Wrong way" list and the reason. Notes set on the compare diagram itself are also shown.
   - The list logic is a pure function, so `kit.test.ts` can test it. Nothing changes for the other five types, and the browser tests still pass.
7. **`content/academy/courses.json`, lesson `elec-cable-zones-drilling` (level 3, electrical).** With the -ing forms, its title "Avoiding Hidden Cables Before Drilling Into Walls" is refused, and rightly so: drilling is a refused hands-on verb in the electrical field. I renamed it "Where Hidden Cables Run Inside Walls" / "أين تمر الأسلاك المخفية داخل الجدران". The slug, level, module and objectives are unchanged, and nothing else used the old title.
8. **Starter lesson text.**
   - **`objectiveBlocks`:**
     - `plumb-pipe-materials`: `[5, 4, 2]` became `[6, 5, 2]`. "Match supply and drainage pipes to their joining methods" had pointed to the good-and-bad list. It now points to the diagram "supply or drainage → markings → joint style → fitting". "Distinguish the pipes" now points to the identification section.
     - `agri-soil-texture-hand-test`: `[1, 2, 2]` became `[1, 2, 6]`. "Improvements without over-working wet soil" now points to the section that covers both.
     - Both languages were changed together.
   - **Arabic wording:**
     - "ولا تزع غطاءً" (not a correct form) became "ولا تنزع غطاءً", in both electrical lessons.
     - "واحمِ من الحواف الحادة" became "واحمِ يديك من الحواف الحادة".
     - The garbled "راجع كل جزء متاح للمالك حركته" became "تحقق من كل جزء حرّكته مما يُسمح للمالك بالوصول إليه".
     - "يقود مجاري الهواء إلى سحب المحرك" became "يقود مجرى الهواء إلى مدخل هواء المحرك".
     - "لا تحفر النقّاطة بجسم مرتجل" ("do not dig the emitter") became "لا تُدخل جسمًا مرتجلًا في النقّاطة", which matches the English "probe".
     - "أضف تاريخًا لكل فصل يقوم به جهاز حماية" became "سجّل تاريخ كل مرة يفصل فيها جهاز حماية".
   - **Copied done-when line:** `elec-breaker-panel-basics` had the same done-when line as `elec-hazards-and-limits`. It now has its own, in English and Arabic.

Reviewer fix commit: 5f35156150e6390cc9adc79155091cdb708d4ca1

It is one commit directly on top of `7c939e497e2a5b30e395ac5c6164a9391951c3c1`. It changes 21 files under `projects/sanad/product` (one new file), with 365 lines added and 136 removed. It is pushed to `cloud/sanad/59-lesson-kit/r4/fix`.

## Required changes

None left. Every problem I found is fixed in the commit above. Because this fix is large, it must go through a second, fresh review, as the owner's decision says.

## Suggestions

- No check produces a `warning` yet, so "every lesson with a warning" in the review sample never selects anything. Task 21's critic can add warnings. Until then the sample relies on the 1-in-3 and 1-in-6 rules.
- The exercise check also reads `exercise.safety`. A correct prohibition such as "Never open the panel" fails in a dangerous field. This follows the brief literally. Lesson writers should phrase safety lines without the listed verbs, for example "Keep panel covers closed". The writing tasks' briefs could say so.
- Arabic danger verbs are mostly imperatives. An Arabic-only noun form such as "تركيب" is not refused. This is acceptable because the English text of the same lesson is checked too, and both languages must match block for block.
- A single capital "A" after a number still counts as amperes ("Step 3 A good habit" is a hit). That is the price of a strict check. Writers can reword.
- The good fixture is a one-lesson `courses.json` field. A full 40-lesson `syllabus/<field>.json` fixture under `tests/fixtures/academy/` would make the limits test easier to read than the generated one in `content.test.ts`.

VERDICT: APPROVED

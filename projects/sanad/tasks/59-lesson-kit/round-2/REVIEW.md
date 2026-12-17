# Review: 59-lesson-kit, round 2

## Result in one sentence

Every "Done when" check passes. But the kit is not ready to be the base for the 29 lesson tasks: `DiagramSpec` does not have task 16's fields, the loader and the checks refuse any field that is not in `courses.json` (9 of the 14 fields), the checks miss slugs repeated across fields, `claims-lite` misses spelled-out units such as "230 volts", Arabic hands-on verbs are matched inside other words, and the starter lessons have wrong `objectiveBlocks` and a copied filler section.

## Checks I ran

All commands ran in `/home/user/rv-59b/.wt/sanad-59-lesson-kit/projects/sanad/product` with Node 24.24.0, after `npm ci --ignore-scripts`.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Passed |
| Lint | `npm run lint` | Passed (0 errors, 7 warnings, all in older account files) |
| Unit tests, including the content test over the starter lessons | `npm run test` | Passed: 24 files, 131 tests |
| Academy tests, one by one | `npx vitest run tests/unit/academy --reporter=verbose` | Passed: 31 tests. These cover all 13 broken-fixture cases, "2 people" and "3 steps", the good fixture, the same sample on two runs, loading twice keeping progress, a dropped slug stopping loading, syllabus lessons being loaded, and the wrong-folder stop |
| Content CLI | `npx tsx scripts/academy/check.ts` and `npx tsx scripts/academy/check.ts electrical --levels 1-2` | Both PASS with 0 errors. They report 110 and 10 lessons not written yet, and the sample is printed |
| Build | `npm run build` (started by the Playwright web server) | Passed (two older Turbopack tracing warnings only) |
| Browser test | `npx playwright test -c <temporary config> tests/e2e/academy.spec.ts` | Passed: 9 of 9 (phone, tablet, desktop). The new tests check the recap box, the order list and the diagram list in English and Arabic. I used the installed **Chromium** (`/opt/pw-browsers/chromium-1243`) instead of Microsoft Edge, through a temporary config that changed only the browser. I deleted that config afterwards |
| Wording fixes | grep in the two lesson files | Both present ("الأعرض"; the exact RCD sentence) |
| Temporary helper | `ls scripts/academy` | `update-starter.ts` is gone. Only `check.ts` is left |
| Probe: new field | temporary script: a 48-lesson `syllabus/carpentry.json` that is not in `courses.json` | The check fails with "absent from courses.json". The loader throws "has no matching field" |
| Probe: same slug in two fields | temporary script: one slug in both `syllabus/plumbing.json` and `syllabus/automotive.json` | No issue reported |
| Probe: claimsLite | temporary script | It misses "230 volts", "13 amps", "100 ohms", "1500 watts", "2 bars", "20 degrees Celsius", "45 newton metres", "5 litres", "٢٢٠ فولتاً", "٣ درجات". It flags "Take 2 a day" ("2 a") and "3 V-belts" |
| Probe: Arabic danger verbs | temporary script using the product `dangerous-topics.json` | Ordinary Arabic words fail the exercise check ("رش" inside "إرشادات", "المس" inside "المسافة", "ازل" inside "المنازل"). Modules titled "المبرد" (file, the tool), "تجهيز السطح" (preparing the surface) and "البذور الهجينة" (hybrid seeds) are marked dangerous |

The probe scripts and the test output were in ignored folders (`.data/`, `test-results`). I deleted them all, and `git status` is clean.

Log book and changes: the round 2 `LOGBOOK.md` matches `CHANGES.md` (`quiz.ts`, `content.test.ts`, deletion of `update-starter.ts`). The round 1 log book covers the other 37 files. There was no earlier review. Both round 1 automatic-check failures (the `LessonContentPublic` type error and the `ENOENT` in the test) are fixed.

## Reviewer fixes

None. The problems below are design and content changes, not small fixes.

## Required changes

1. **`src/lib/diagram-spec.ts` (whole file), `DiagramSpec` does not have the fields of task 16, step 3.**
   - **What is wrong:** the brief asks for "exactly the six types of task 16's brief, step 3 ... with the same fields and limits", and task 16 "must not change its shape". The schemas here are `.strict()` and keep only `{ id, label }` items:
     - `flow`: the node `kind` and `icon?`, the edge `kind` (`water|power|air|fuel|signal|mechanical`) and `direction` are missing.
     - `assembly`: the part `shape` (`cylinder|ring|plate|bolt|box|seal|pipe`), the axis order and `note?` are missing.
     - `section`: there are no layers with `thickness`.
     - `dimension`: it is a list of `{ value, unit }` nodes, not one shape with measured sides whose numbers carry a source (fact id, measurement or calculation).
     - `compare`: it is `nodes` with `side: left|right`, not two small diagrams marked Right and Wrong with a reason.
     - `sequence`: it allows 1-12 nodes, not 3-6 boxes.
   - **What happens:** tasks 30-58 will write hundreds of diagrams in this reduced shape. Task 16 then cannot draw shapes, flow kinds, layers or right-and-wrong pairs without changing the shape, which its brief forbids, or without editing every lesson file.
   - **How to fix:** model each type with the fields and limits of task 16, step 3. Fields that task 16 marks optional stay optional. Keep `id` on items, because `notes` is keyed by node or part id, and keep `notes`. Where task 16 lists a field but no values (for example the node `kind`, the flow `direction`), choose a small enum and document it in the file. Then update the 20 starter diagrams, the reader's diagram list (for `section` layers and `compare` sub-diagrams), the fixture, and the `kit.test.ts` cases, including the 3-6 limit for `sequence`.

2. **`src/modules/academy/loader.ts` lines 245-250 (`applySyllabusFiles`) and `src/modules/academy/content-checks.ts` lines 452-456 refuse a syllabus for a field that has no entries in `courses.json`.**
   - **What is wrong:** `courses.json` has only automotive, plumbing, appliances, electrical and agriculture. Tasks 41-58 (carpentry, metalwork, construction, gardening, solar, electronics, sewing, food, landscaping) each write `content/academy/syllabus/<field>.json`, and brief 41 says outright that "`courses.json` has no entries for this field yet". The fields are already listed in `content/categories.json`.
   - **What happens:** I confirmed with a probe. Loading stops with "has no matching field in the starting courses file". The check fails with "absent from courses.json", and `check.ts carpentry` also reports "Unknown field". 18 of the 29 lesson tasks cannot pass. The `solar` entry in `dangerous-topics.json` can never be used.
   - **How to fix:** in both places, accept a syllabus whose field is not in `courses.json`: add it as a new field, with nothing to keep. Keep the existing rules for fields that are in `courses.json`. If you want a guard, refuse only fields that are missing from `content/categories.json`. Add tests: a new-field syllabus is loaded and its lessons appear, and `checkAcademyContent(dir, { field })` passes for it.

3. **`src/modules/academy/content-checks.ts`: lesson and module slugs are checked only inside one file.**
   - **Where:** `checkSyllabusFile` (lines 200-230) uses a `seenSlugs` and `seenModules` set for one file only. The `locations` map (line 469) then overwrites silently.
   - **What happens:** two lesson tasks working in parallel can both use a slug such as `workshop-safety-basics`. I confirmed with a probe that the check reports nothing. `npm run check` passes, and then `loadAcademyContent` throws "Duplicate lesson slug" when the app seeds. Lesson and course slugs are unique in the database.
   - **How to fix:** after building the outline from `courses.json` plus every syllabus file, check that lesson slugs and module slugs are unique across all fields. Name both files. Do this always, also when `--field` is used, so that a field check sees a clash with another field. Add a broken-fixture test.

4. **`src/lib/claims-lite.ts` lines 6-30, 59-63: units written as words are missed, and single-letter units cause false hits.**
   - **What is wrong:** the pattern is followed by `(?![\p{L}...])`, so any letter after the unit stops the match. The English word forms are not in the list at all. The `i` flag makes `A`, `V`, `W` and `L` match lower case and other words.
   - **What happens:** "230 volts", "13 amps", "1500 watts", "100 ohms", "2 bars", "20 degrees Celsius", "45 newton metres", "5 litres", "٢٢٠ فولتاً" and "٣ درجات" all pass. "ohm" and "bar" are named in the brief, yet "100 ohms" and "2 bars" are not caught. These are the most likely ways for a lesson writer to put a critical value into a lesson. On the other side, "Take 2 a day" and "3 V-belts" are flagged.
   - **How to fix:**
     - Match the single-letter units (`V`, `A`, `W`, `L`, `mA`) case-sensitively and require a word end after them.
     - Add the English word forms, singular and plural: volt, amp, ampere, watt, kilowatt, ohm, bar, degree(s) (Celsius/Fahrenheit, or alone after a number), litre/liter, millilitre, newton metre/meter, psi.
     - Allow the common Arabic endings (تنوين, ات) on the Arabic units.
     - Add tests for each case and keep the "2 people" and "3 steps" tests.

5. **`src/modules/academy/content-checks.ts` lines 171-178 (`containsPhrase`) and `content/academy/dangerous-topics.json`: Arabic verbs are matched as substrings, and some module title words are too broad.**
   - **What is wrong:** any phrase that is not ASCII is matched with `includes`. Short verbs such as "فك", "رش", "المس", "ازل" and "طبق" match inside ordinary words: "فكرة", "إرشادات", "المسافة", "المنازل", "طبقة", "تطبيق". The title words "مبرد" (also "file", the tool), "السطح" (surface), "حامل" (stand, holder), "قاطع" (cutter) and "hybrid" (hybrid seeds) mark ordinary carpentry, finishing and gardening modules as dangerous.
   - **What happens:** I confirmed with a probe. A pesticide lesson that tells the learner to read "إرشادات الملصق" (the label instructions) fails. So do exercises that mention "المسافة" or "المنازل". Ordinary modules get the dangerous-module verb ban and are sampled more often. Lesson writers will be blocked by errors they cannot understand.
   - **How to fix:**
     - Match Arabic verbs as whole words. Split the text into words and allow only the usual attached prefixes (و، ف، ب، ل، ال) and, if needed, pronoun suffixes.
     - Replace the ambiguous title words with clearer phrases, for example "غاز التبريد" or "وسيط التبريد" instead of "مبرد"; "العمل على الأسطح" instead of "السطح"; "جدار حامل" or "الأحمال الإنشائية" instead of "حامل"; "قاطع كهربائي" or "القواطع الكهربائية" instead of "قاطع"; "hybrid vehicle" or "hybrid system" instead of "hybrid".
     - Add tests that these ordinary words pass and that the real verbs still fail.

6. **Starter lessons: `objectiveBlocks` is `[0,1,2]` in all 20 files, and several entries point to the wrong block.**
   - **Where:**
     - `plumbing/plumb-home-water-flow`: "Locate and test shut-off valves" points to block 1 "How waste water leaves safely", and "water traps" points to block 2 "Finding and using your shut-off valves".
     - `automotive/auto-main-car-parts`: "Locate the main under-bonnet components safely on a cold engine" points to block 0, but the order block 4 "How to orient yourself under a cold bonnet" covers it. "Distinguish routine check points from specialist assemblies" points to block 2 "The electrical system".
     - `agriculture/agri-drip-irrigation-basics`: "filtration and pressure regulation" points to block 1 "Distribution lines", and "Inspect a drip line" points to the diagram.
     - `agriculture/agri-soil-texture-hand-test`: "how texture controls infiltration" points to the order block "How to run the test".
   - **What happens:** the brief defines the field as "the index of the block that covers it". Task 21 uses this field, and these files are the model that tasks 30-58 copy.
   - **How to fix:** map each objective to the block that really covers it, in both languages (they must stay equal). Check the other six lessons the same way.

7. **Starter lessons: the same filler section, about 250-290 words, appears in both lessons of every field, in English and Arabic (10 pairs).**
   - **Where:** the text block "Observe, record, and verify" (block 6, or block 5 in `appl-safe-isolation`, `elec-breaker-panel-basics` and `elec-hazards-and-limits`). For example, `elec-breaker-panel-basics` and `elec-hazards-and-limits` have the same block.
   - **What happens:** a learner reads the same section twice, and it was clearly added only to reach the 800-word floor. Without it, `elec-hazards-and-limits` has about 770 words. The starter lessons are the example the lesson tasks follow.
   - **How to fix:** replace the copied block with text written for each lesson, so that each lesson reaches 800 English words with its own content. Keep the Arabic structure the same.

## Suggestions

- `countWords` (content-checks.ts lines 295-303) also counts `type`, `kind`, ids and edge `from`/`to` values, which adds about 20-30 words per lesson. Counting only the reader-visible text would make the 800-1,400 limit exact.
- No check ever produces a `warning`, so the "every lesson with a warning" part of the review sample can never select anything. Either make some soft checks warnings, or note that this part waits for task 21.
- The dangerous-exercise check also scans `exercise.safety`. Correct prohibitions such as "Do not open the panel" or "لا تفك الوصلات" therefore fail. This follows the brief literally, but you could skip the `safety` list or negated phrases.
- The level 3-4 title check for dangerous fields reports `courses.json` as the file when the lesson came from a syllabus file and no `--field` is given. Report the real source file.
- With a field filter, a lesson file of another field placed in this field's folder is skipped silently (lines 489-497). Only the all-fields run catches it.
- `sentenceCount` is fooled by "e.g." and decimals. Consider a smarter splitter for the recap's 2-4 sentences.
- Add a good fixture with a full `syllabus/<field>.json` (40+ lessons, 3-5 modules per level) to prove that a valid syllabus passes the limits.

VERDICT: CHANGES REQUIRED

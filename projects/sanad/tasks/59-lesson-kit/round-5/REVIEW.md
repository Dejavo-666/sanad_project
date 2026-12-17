# Review: 59-lesson-kit, round 5

## Result in one sentence

I checked the whole task against the brief, not only the round-4 reviewer's fix: the diagram format, lesson format, reader, loader, content checks, danger list, review sample, script, starter lessons and tests all do what the brief asks; the one real gap was that `claims-lite` still let common torque, pressure, electrical and dose units through (for example "45 ft-lb", "20 mbar", "12VDC", "5 mg/L", "2 g per litre"), which I fixed in a small commit, and every "Done when" check passes after the fix.

## Checks I ran

All in `/home/user/rv-59e/.wt/sanad-59-lesson-kit/projects/sanad/product` with Node 24.24.0, after `npm ci --ignore-scripts`. I ran everything first on commit `5f35156`, then again on my fix commit.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Passed, before and after the fix |
| Lint | `npm run lint` | Passed: 0 errors, 7 warnings in older account files (not this task) |
| Unit tests (the standard check, including the content test over the 20 starter lessons and the broken-fixture tests) | `npm run test` | Passed: 24 files, 145 tests, before and after the fix |
| New claims-lite tests prove something | ran `tests/unit/academy/kit.test.ts` with the old `claims-lite.ts` and the new test file | Old code fails (`torque to 45 ft-lb: expected [] ...`), new code passes 13 of 13 |
| Content script, all fields | `npx tsx scripts/academy/check.ts` | PASS, 0 errors, 110 lessons not written yet, sample of 5 (3 English, 2 Arabic), exit code 0 |
| Content script, each field | `npx tsx scripts/academy/check.ts <field>` for automotive, plumbing, appliances, agriculture, electrical | All PASS |
| Content script, field and levels | `npx tsx scripts/academy/check.ts electrical --levels 1-2` | PASS, 10 not written yet, sample of 3 including 2 Arabic |
| Content script, unknown field | `npx tsx scripts/academy/check.ts nosuch` | FAIL with `Unknown field "nosuch"`, exit code 1 (correct) |
| Build | `npm run build` (run by the Playwright web server before the browser tests) | Passed, before and after the fix |
| Browser tests (all spec files, phone, tablet and desktop) | `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers npx playwright test -c <temporary config> --trace off` | 60 passed, 6 skipped (existing conditional `test.skip` in `accounts.spec.ts` and `uploads.spec.ts`), 0 failed, before and after the fix. This includes "starter lesson format renders recap, order, and diagram list" in `en` and `ar` on all three sizes |
| Probe: `claimsLite` edge cases | temporary script | Before the fix it missed ft-lb, lb-ft, in-lb, mbar, Pa, mV, VAC/VDC, mg/L, g per litre, kg/ha, quarts, pints, cc, m/s, "20 ºC", ملي بار، ملغ/لتر، غرام لكل لتر، كغ/هكتار. After the fix all are caught; "2 people", "3 steps", "3 hours", "5 metres", "2 in a row", "٣ مغامرات" still pass |
| Probe: starter lesson structure | temporary script | Every lesson 1,054-1,320 visible English words; recap present exactly when `requires` is set; every `objectiveBlocks` entry points to a block that covers its objective; one `flow` diagram and one `terms` block each; quiz answers vary |
| Probe: repeated sentences across lessons | temporary script | Only the two shared electrical safety lines repeat; the copied "Observe, record, and verify" filler is gone |
| Brief wording fixes from task 09 | `grep` | "أنابيب الصرف الأعرض" present, "الأعراض" gone; the exact RCD sentence is present |
| Temporary helper removed | `git ls-files` | `scripts/academy/update-starter.ts` is not in the tree; only `check.ts` is in `scripts/academy/` |
| Log book against changes | compared the file lists | `LOGBOOK.md` lists the same 21 files as `CHANGES.md` and the commit |

**Browser note:** the tests are fixed to Microsoft Edge, which this Linux machine does not have. I ran them with the installed **Chromium** (`/opt/pw-browsers/chromium`) through a temporary copy of `playwright.config.ts` that only removed `channel: 'msedge',` and added `launchOptions: { executablePath: '/opt/pw-browsers/chromium' }` under `use:`. I deleted that file, my probe scripts and the test output folders afterwards; none of them are in the commit.

## What I checked against the brief

- **Step 1, `DiagramSpec`:** all six types with exactly the fields, enums and limits of the brief; labels 1-40 characters (also edge labels); unique ids; notes keys must exist (for `compare`, in the right or wrong part); edges must join existing nodes; field name `type`. No server-only import.
- **Step 2, lesson format:** `recap`, `objectiveBlocks`, the `order` block and `diagram` blocks using `DiagramSpec` are in `types.ts`; `quiz.ts` passes the two new fields to the browser.
- **Step 3, reader:** recap box ("You should know" / "ينبغي أن تعرف"), `order` as a numbered list, diagrams as heading plus a list of labels and notes, `compare` diagrams as separate right and wrong lists with the reason, `renderDiagram` still takes over when given. Only three new message keys were added in each language in this round (five over the whole task).
- **Step 4, folders and loader:** `discoverDefaultAcademyFiles` finds `syllabus/*.json`; a syllabus replaces its field, must keep every slug at its level and module (stops with the missing slugs named), may add a field listed in `content/categories.json`, and is refused otherwise; slugs are unique across fields; a lesson in another field's folder stops loading with the file named; loading twice keeps rows and progress. All covered by tests in `kit.test.ts`.
- **Steps 5-7, `claims-lite`, content checks, danger list:** every listed syllabus and lesson check is present; the 40-90 (agriculture 110), 3-6 and 3-5 limits apply only to `syllabus/` files; the danger list has both fields and all ten module topics with English and Arabic verbs; Arabic matching is whole-word with safe prefix stripping.
- **Steps 8-9, tests, sample, script:** each "Done when" broken case has a test that fails on it, with the file in the message; the sample is seeded by slug and repeatable.
- **Steps 10-12:** the 20 starter lessons use the full format and pass; both wording fixes are in; the helper script is gone; round-2 changes 4 to 7 are done (units as words, Arabic whole-word matching, correct `objectiveBlocks`, own text instead of the filler).
- **Lesson text:** I read the English and Arabic of several lessons in full and the new sections of the others. The English is clear and correct. The Arabic is understandable and the round-4 corrections are right; a few sentences are stiff (see suggestions), none is wrong or unsafe.

## Reviewer fixes

1. **`src/lib/claims-lite.ts`, the two unit lists (lines 11-24 and 27-110), and `tests/unit/academy/kit.test.ts`, the "finds attached, hyphenated, capacity, speed and Arabic unit forms" test (about line 150).**
   - **What was wrong:** brief step 5 says any number followed by a unit of torque, pressure, electricity, temperature setting, dose, speed or capacity is a hit. The list still missed common units of exactly those kinds: imperial torque ("45 ft-lb", "30 lb-ft", "20 in·lbs"), gas and low pressures ("20 mbar", "50 Pa", "hPa"), "500 mV", "12VDC" and "230 Vac", doses and application rates ("5 mg/L", "500 mg", "2 g per litre", "50 kg/ha"), capacities ("5 quarts", "2 pints", "500 cc"), "10 m/s", the "º" sign often typed instead of "°" ("20 ºC"), and the Arabic "ملي بار", "ملي فولت", "باسكال", "ملغ", "ملغ/لتر", "غرام لكل لتر", "كغ/هكتار". So a gas lesson could state an unsourced supply pressure in mbar, a car lesson a torque in ft-lb, or an agriculture lesson a pesticide dose in g per litre, and the check would pass it. These are the lessons the check exists for (gas, vehicle, pesticide modules in tasks 30-58).
   - **What I changed:** added these forms to the two lists (case-sensitive for `Pa`, `mV` and `V AC/DC`, so ordinary words are not hit). Added 16 hit cases and 2 ordinary-text cases ("2 in a row", "٣ مغامرات") to the existing test. The test fails on the old code and passes on the new one; the starter lessons and the good fixture still pass. 39 lines added, 3 changed, in two files this task already changed.

Reviewer fix commit: bb4515b3a51ea1caaf418f7eedf649a1de8ca457

It is one commit directly on top of `5f35156150e6390cc9adc79155091cdb708d4ca1`, pushed to `cloud/sanad/59-lesson-kit/r5/fix`.

## Required changes

None.

## Suggestions

- **No warnings exist yet.** No check produces a `warning`, so "every lesson with a warning" in the review sample never picks anything until task 21 adds the critic.
- **Danger title words that are still broad.** "gas" also marks modules about exhaust gas or a gas pedal, "heights" marks "Ride heights", and Arabic "رافعة" also means a tap lever. These only make the check stricter (and add those lessons to the 1-in-3 sample), so they are safe, but lesson writers may be surprised.
- **Verbs that are also nouns.** In electrical and solar exercises, English "wire", "open" and "work on" and Arabic "اختبر" are refused, so "Note the wire colours" or "اختبر فهمك" fail. The briefs of the lesson tasks should tell writers to use "cable", "keep closed", "check your understanding" and similar wording, and to word safety lines without the listed verbs.
- **Recap with no prerequisites must be empty.** The check fails a first lesson that has a recap. This is a fair reading of the brief, but lesson briefs should say it.
- **"3 A" still counts as amperes** ("Step 3 A good habit"). Writers can reword.
- **`check.ts` prints one total "not written yet" count.** A count per field would help when running all fields.
- **Arabic wording.** The shared electrical safety line in Arabic ("راقب بالنظر فقط ولا تدخل أدوات في المقابس…") leaves out "do not unscrew covers", which the English has; the lesson says it elsewhere, so it is not unsafe. A few Arabic sentences are stiff, for example "ابدأ بتحكم الجهاز المعتاد حتى تتوقف الحركة كما صُمم" in `appl-safe-isolation.ar.json`. A native-speaker pass before more lessons are modelled on these would help.
- **Fixtures.** The broken examples are made in the tests by changing copies of one good fixture. That works and is readable; separate broken fixture folders would only matter if task 21 wants to reuse them.

VERDICT: APPROVED

# Review: 32-lessons-plumbing-1-2, round 2

## Result in one sentence

The plumbing syllabus, all 28 level 1-2 lessons and the course-count test fix pass every automatic check. The lessons I read are technically sound and put safety first, especially the gas lessons. But the quizzes in all 26 new lessons can be answered without learning anything: in 127 of 130 questions the right answer is simply the longest option, and most wrong options are jokes. So the brief's "quiz that tests understanding" is not met, and the work goes back.

## Checks I ran

All commands ran in `/home/user/rv-32b/.wt/sanad-32-lessons-plumbing-1-2/projects/sanad/product` with Node 24.24.0 first on PATH, at commit f71db9f.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed |
| Standard check | `npm run check` | Typecheck passed. Lint passed with 0 errors and 10 warnings, none of them in this task's files. Test: 8 failures, all `Test timed out in 5000ms` in tests this task does not touch (db, ai, jobs, rate-limit). This machine is slow; it is not a fault in the task. |
| Tests with the workflow's own timeouts | `npx vitest run --testTimeout=60000 --hookTimeout=60000 --maxWorkers=4` (the flags PRECHECK.md uses) | Passed: 27 files, 171 tests. With `--reporter=verbose`, every test in `tests/unit/academy` passed, including the changed `service.test.ts` test and the content test. |
| Academy content, all fields | `npx tsx scripts/academy/check.ts` | PASS: 0 errors, 0 warnings. 113 lessons not written yet (other fields and levels) |
| Academy content, plumbing | `npx tsx scripts/academy/check.ts plumbing` | PASS: 0 errors, 0 warnings. 25 lessons not written yet, all at levels 3-4. The sample is 8 lessons |
| Academy content, plumbing levels 1-2 | `npx tsx scripts/academy/check.ts plumbing --levels 1-2` | PASS: 0 errors, 0 warnings, 0 lessons not written. All level 1-2 lessons exist in both languages |
| Build | `npm run build` | Passed |
| Files changed | `git diff --name-only 1656f6d f71db9f` | Only `content/academy/syllabus/plumbing.json`, 52 new files in `content/academy/lessons/plumbing/`, and `tests/unit/academy/service.test.ts`. All are allowed by the brief. The two starter lessons are untouched |
| Log book against CHANGES.md | read both rounds | Every changed file is in a log book: round 1 lists the syllabus and the 52 lesson files, round 2 lists the test |
| Test fix | read `tests/unit/academy/service.test.ts` lines 63-97 | Matches the decision exactly. Counts must be greater than zero after the first load, the second load must report the row counts found after the first load, the rows must be equal after reloading, and the progress checks are kept |
| Browser tests | not run | The brief does not require them, and only content changed |

What I read by hand, following the plan's review rule:
- **The whole syllabus**, all four levels: 15 modules and 53 lessons, with titles, summaries, objectives, `requires` and minutes in English and Arabic.
- **Every lesson the worker flagged**, in full: `plumb-gas-heater-isolation`, `plumb-gas-flue-ventilation`, `plumb-gas-vs-electric-care`, `plumb-roof-tank-float` and `plumb-water-heater-types`. This means all three lessons of the dangerous gas module were read, more than the 1 in 3 the rule asks for.
- **The script's sample** of routine lessons, in English: `plumb-basic-hand-tools`, `plumb-bathtub-floor-traps`, `plumb-pipe-insulation-sealing`, `plumb-sediment-carbon-cartridges` and `plumb-toilet-seat-seal-care`. The sample's dangerous lesson, `plumb-gas-heater-isolation`, is already in the list above.
- **Two Arabic lessons against the English**, side by side: `plumb-aerator-cleaning` and `plumb-toilet-anatomy-care`.
- **Every quiz** in the 12 lessons above, answered before I looked at the key. All 60 of my answers matched the key, and the English and Arabic keys are the same. I also counted, for all 28 lesson files, how often the right answer is the longest option, and listed the answer keys.

## Reviewer fixes

None. One required change below is not small (it touches about 130 quiz questions in two languages), so under my role nothing is fixed here and every problem goes back together.

## Required changes

1. **Quizzes in all 26 new lessons can be passed without understanding the lesson** (`content/academy/lessons/plumbing/*.en.json` and `*.ar.json`, the `quiz` array of every lesson except the two starter lessons).
   - **What is wrong:** In 127 of the 130 new questions, the right option is clearly the longest and most detailed one. Most of the other options are absurd. Examples:
     - `plumb-gas-vs-electric-care` q2: "Gas pipes are always made of glass" and "PTFE tape turns gas into liquid water".
     - `plumb-pipe-insulation-sealing` q4: "Foam turns brass into plastic".
     - `plumb-toilet-seat-seal-care` q3: "Silicone turns cold water hot".
     - `plumb-toilet-anatomy-care` q4: "They freeze the tank water".
     - `plumb-sediment-carbon-cartridges` q1: "Turning off the kitchen lights".
     - `plumb-roof-tank-float` q3: "To increase municipal street pressure".

     I answered all 60 sampled questions correctly from the options alone.
   - **What happens because of it:** The app shuffles the order of the options, but that does not hide length or absurdity. A learner who never read the lesson passes every quiz, and the quiz score feeds progress and the skill profile. The brief (Approach 2) and the plan ask for "a quiz of 5-6 questions that test understanding", and the plan's review rule exists to catch exactly this.
   - **How to fix:** For every question in the 26 new lessons, rewrite the wrong options as plausible mistakes a beginner might really make. Good examples already in the work: "Unscrew the sink P-trap" for the slow-aerator question, and "The fill valve float is set too high" for the phantom-refill question. Keep all options of a question similar in length and detail, so the right one cannot be spotted by length or tone.
     - Keep each right answer technically correct, update the `explanation` where needed, and keep the English and Arabic answers and option counts identical.
     - Introduce no numbers with units.
     - Leave the starter lessons `plumb-home-water-flow` and `plumb-pipe-materials` as they are, because the brief keeps them.
     - Before finishing, check every new quiz yourself: in no lesson should the right answer be the longest option in most questions.
     - List the files in the log book.

2. **Arabic grammar slips in `plumb-toilet-anatomy-care.ar.json` and `plumb-toilet-seat-seal-care.ar.json`.**
   - **What is wrong, with the fix for each:**
     - `plumb-toilet-anatomy-care.ar.json` line 37 (a `compare` item) and line 167 (q4, option 3) say "تُنتفخ وتُتلف". "انتفخ" cannot be made passive, so this is not correct Arabic. Write, for example, "التي تسبب انتفاخ جلد الطرد المطاطية وتلفها", and in q4 "تسبب انتفاخ جلد الطرد ... وتلفها بسرعة".
     - `plumb-toilet-anatomy-care.ar.json` line 10 (block 0) says "يتصرف الماء الزائد بأمان داخل الوعاء". "يتصرف" means "behaves". The sentence means "drains", so write "ينصرف الماء الزائد" or "يُصرَّف الماء الزائد".
     - `plumb-toilet-anatomy-care.ar.json` line 116 and `plumb-toilet-seat-seal-care.ar.json` line 116 (`doneWhen`) say "وتحققّت". It has an extra shadda; write "وتحقّقت".
   - **What happens because of it:** Arabic readers see broken grammar or a wrong meaning in a lesson that is otherwise written naturally.

## Suggestions

These do not block approval.

1. **Gas module safety is good, keep it this way.** The three gas lessons put isolation and evacuation first, never give pressures or settings, and say plainly that a licensed gas engineer does every internal, burner, flue and gas-pipe job. Their exercises are watching, writing and explaining only. `plumb-water-heater-types` and `plumb-roof-tank-float` also handle gas, mains electricity and roof access carefully: stay on safe ground, and skip roof access without stairs and parapets.
2. **`plumb-roof-tank-float.en.json`/`.ar.json`, order block step 3:** the step unscrews a waterlogged float ball before step 4 closes the tank inlet. With the ball off, the valve opens fully and water runs out through the overflow. Close the inlet first, or hold the arm up while you swap the ball.
3. **`plumb-gas-flue-ventilation`, block 0:** it calls room-sealed heaters "balanced-flue or fan-assisted", then says "an electric fan pulls outdoor fresh air in". Classic balanced flues have no fan, so say "on fan-assisted models a fan ...".
4. **Syllabus, `plumb-gas-heater-isolation` objective 2:** the Arabic drops "scorched casing" and "lifting" flames and adds "احمرار" (reddening). Align it with the English.
5. **Syllabus, level 1 module order:** the new module "How Faucets, Showers, and Toilets Work" comes after "Simple Fixture Care". Understanding the parts would sit more naturally before caring for them, if the sort order of the existing modules allows the change.
6. **Repeated answer key:** all 26 new lessons use the answer key [1,2,0,3,1]. The app shuffles options for each attempt, so learners do not see it, but varying the keys would make the files look less templated. This is easy to do during required change 1.
7. **Level 3 overlap with level 2 (for task 33):** `plumb-pressure-and-pumps` overlaps `plumb-booster-pump-checks`, but its `requires` does not list `plumb-booster-pump-checks` or `plumb-filter-pump-overview`. Consider adding one of them when levels 3-4 are written.
8. **Sound content:** apart from the quizzes, the lessons I read are concrete and technically right. Examples: the PTFE tape direction, washer-sealed against tapered threads, condensation against a real leak, filter stage order and pressure relief, half-filling the bath before sealing it, and warning against silicone around a toilet base. The Arabic in both sampled lessons is natural modern standard Arabic, not a word-for-word translation, with the same structure, answers and English original terms.
9. **Environment note:** with vitest's default 5-second timeout, `npm run check` hits timeouts in unrelated tests on this Linux machine. With the workflow's own timeouts (PRECHECK.md) all 171 tests pass.

VERDICT: CHANGES REQUIRED

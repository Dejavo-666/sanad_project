# Review: 33-lessons-plumbing-3-4, round 1 (agent pull request #2)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round.

## Checks
- Agent change log (run 50625970335): passed, so the branch did not change main's workflow or anything outside the lessons.
- Agent PR checks (run 50625222601): one failure, `tests/unit/senior/65-lesson-picture-slots/scope-and-slots.test.ts`
  ("no extra files"): task 65's scope test allowed only level 1-2 files in the plumbing and automotive folders, so any
  level 3-4 lesson broke it. Not a lesson fault. Fixed in the test: every file must belong to the syllabus (any level)
  and every level 1-2 file must still be there. The wording is identical to task 31's review fix of the same test, so
  the two merge cleanly in either order. Habits, typecheck, lint, build and all browser tests passed in that run.
- Lesson tester (run 50625972039): ran (0.13 USD; its web search could not run, so it checked facts from pages it
  could fetch), verdict FAIL with 12 problems and 3 additions, saved on main as
  [agent-tester/pr-2-33-lessons-plumbing-3-4.md](../../../agent-tester/pr-2-33-lessons-plumbing-3-4.md). The workflow's
  last step stopped on a shell quoting error, so the review-queue note and cost update for PR #2 did not happen (task 31's
  review reported this; not fixed here). Every finding is judged below.
- After the fixes: `scripts/academy/check.ts plumbing --levels 3-4` PASS (0 errors, 0 warnings); typecheck, lint, all
  unit tests and build pass; every browser test (phone, tablet, desktop) on GitHub, see "Browser tests" below.

## What was read
- In full (English): all 4 lessons of the gas, heating and regulatory module (`plumb-gas-safety-boundaries`,
  `plumb-central-heating-overview`, `plumb-main-drain-specialist`, `plumb-gas-heater-commissioning-limits`) and the
  script's sample: `plumb-water-heater-safety`, `plumb-thermostatic-mixers`, `plumb-drain-slope-venting`,
  `plumb-manifold-sizing-concepts`, plus `plumb-tank-cleaning-hygiene` (bleach and confined spaces).
- Arabic against English: `plumb-gas-heater-commissioning-limits` (whole lesson) and `plumb-commissioning-checks`
  (text, exercise). Natural modern standard Arabic, faithful, same structure and answers.
- All 125 quiz questions answered without the key first (all right), then checked against the key.
- Every picture brief (2 per lesson; 54 slots): visible scene only, no text, brands or numbers asked for, protective
  equipment where hands work (augers, cutting, fusion), no dangerous action shown as correct.
- No torque, pressure, temperature or dose values anywhere; every limit is sent to the manual, rating plate or a
  licensed professional. Gas, flue, boiler and sewer work is clearly licensed-only; exercises in those lessons are
  watch, note or explain only.

## Findings and fixes (all made in this review)
1. Quiz rule broken across the task: most wrong options were jokes or impossible ("the fan cools LPG into pools",
   "carbon powder improves tap pressure", "two photos double the warranty"), so the right answer could be picked
   without the lesson; right answers were also often the only short or the only long option, and each lesson used
   only two answer positions in a fixed A-B-A-B-A pattern. Rewrote 212 wrong options (in English and Arabic each) as
   real beginner beliefs, reworded 25 right answers (mostly too-short ones), balanced lengths (no lesson now has the right
   answer longest or shortest in 3 or more questions, in either language), and moved answers so every lesson uses at
   least three positions (overall 32/31/31/31). English and Arabic keep the same option order and answer.
2. `plumb-main-drain-specialist`: step 4 implied lifting manhole covers is fine with gloves and tools; now "leave
   manhole and inspection chamber covers closed for the specialist". The warning told people to isolate a breaker
   when sewage reaches sockets; now "keep out of the water; switch off at the breaker only if you can reach it from a
   dry spot".
3. `plumb-gas-heater-commissioning-limits`: "stop relying on" a sooty legacy heater is now "stop using" it; the
   warning now says what to do when the CO alarm sounds or people get headaches, dizziness or nausea (everyone into
   fresh air, call the gas emergency number from outside), which the lesson mentioned but never stated.
4. `plumb-central-heating-overview`: the diagram drew the expansion vessel in series in the flow path; it now hangs
   off the loop beside the pump.
5. `plumb-pressure-reducing-valves`, question 4: reworded the question ("indirect hot-water system requirement" was
   unclear).
6. `plumb-manifold-sizing-concepts`: "gallons" changed to "litres" (metric rule).

7. Tester findings, all applied after checking them: P1 quizzes (done in 1); P2 `plumb-thermostatic-mixers` the wax
   element reacts to the mixed water's temperature, not to pressure (reworded EN/AR); P3 `plumb-drinking-filters`
   ultrafiltration passes dissolved salts and only reverse osmosis removes them (split EN/AR); P4/P5 safety glasses added
   to the cutting, fusion and deburring picture briefs (`plumb-ppr-and-pvc-joints`, `plumb-pex-copper-transitions`);
   P6 `plumb-gas-safety-boundaries` exercise step 4 now follows the lesson's own order (sparks, leave, valve only if safe,
   outdoors, call) and avoids the word "open", which the dangerous-module check rejects; P7 `plumb-concealed-cisterns`
   step 2 names only the flush-plate frame screws, never the carrier-frame bolts; P8 `plumb-hard-water-scale-control`
   "three things" and "most automatic ion-exchange units"; P9 Arabic solar exercise "تهوية" not "تصريف"; P10 augers
   warning reworded; P11 the O-ring warning is for push-fit fittings only; P12 Arabic gas warning gained the "outdoor
   traffic" clause; A1 (breaker in sewage) done in 2; A2 CO alarm testing and "backup, not a substitute for servicing"
   added; A3 isolate, let hot water cool and wear eye protection before opening a mixer. The tester's question on brass
   transitions: the claim that brass "reduces corrosion speed" was dropped; the lesson now says some codes accept listed
   brass or bronze transition fittings, and to use only what the code and fitting maker name.

Left as they are (judged fine): the tape measure in `plumb-wet-room-planning`'s pre-tiling photo brief (the lesson
teaches including one for scale), and the plain sketches and blank booklets in two handover briefs (no legible text is
asked for); the order of the gas emergency steps (leave first, close the outside valve only if safe on the way); level
and word counts (1,039-1,371 English words). For the owner or the final review, not changed here (syllabus is out of
this task's scope): the tester notes that `plumb-pressure-and-pumps` sits in the pipe-joining module and that two
non-gas lessons sit in the gas and heating module.

## Browser tests
GitHub run 50640045601 (branch `cloud/sanad/33-lessons-plumbing-3-4/r1/e2e`): full checks with every browser test on
phone, tablet and desktop, RESULT: PASSED. After that, main (with task 31) was merged in and the tester's text fixes
were made; check.ts (levels 3-4) PASS, typecheck, lint, every unit test and the build passed again here. The only local
failure is the habit check's link test, which cannot reach outside sites from this session (it passed on GitHub).

## New mistakes to avoid
- Every wrong quiz option must be a belief a real beginner could hold; a wrong option that is impossible or a joke ("the fan cools gas into pools") gives the answer away, and so does a right answer that is the only short or only long one. [33]
- Quiz answers must not follow a fixed position pattern (1,3,1,3,1); spread the right answer over at least three positions in each lesson. [33]
- A step that tells people what not to do alone ("don't lift covers without tools") reads as permission to do it with tools; say who does it instead ("leave covers closed for the specialist"). [33]

Run usage: model=claude-opus-5-5 tokens_in=~8000000 tokens_out=~70000 paid_by="Duet credit" minutes=~65 started=2026-12-20T14:26Z

VERDICT: APPROVED

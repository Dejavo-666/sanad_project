# Review: 34-lessons-appliances-1-2, round 1 (agent pull request #4)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round.
Started at the owner's request ("Start the review no need to wait"), not by the morning review starter.

## Checks
- Agent change log (run 50690151735): passed, so the branch changed nothing outside the lessons, the syllabus and its run log.
- Agent PR checks (run 50690153192): two failures, both task 21's senior tests
  (`approval-practicals-recommendations.edge.test.ts` and `content-checks-practicals.edge.test.ts`): they expected exactly
  28 level 1-2 launch modules and 56 practicals. The new appliances syllabus adds four level 1-2 modules
  (`appl-l1-kitchen-basics`, `appl-l1-air-home-care`, `appl-l2-laundry-kitchen-faults`, `appl-l2-climate-and-purifiers`),
  so there were 32 modules and the four new ones had no practicals. Not a lesson fault: the brief let the writer touch
  only the syllabus and lessons. Fixed in this review: 8 new practicals in `content/academy/practicals.json` (two per new
  module, English and Arabic, owner-level tasks taken from the lessons, photos and marking lists as task 21's), and the
  two tests now require at least the 28 launch modules and two practicals for every level 1-2 module the syllabus files
  list, instead of a fixed count. Electrical (36) and agriculture (38) will add modules the same way; see "For the owner".
- Lesson tester (run 50690153503): ran (0.16 USD, 8 minutes), verdict FAIL with 28 problems and 6 additions, saved on
  main as [agent-tester/pr-4-34-lessons-appliances-1-2.md](../../../agent-tester/pr-4-34-lessons-appliances-1-2.md).
  Its 120 blind quiz answers all matched the key. Every finding is judged below.
- After the fixes: `scripts/academy/check.ts appliances --levels 1-2` PASS (0 errors; the 12 warnings are the two task-09
  starter lessons, left as the owner decided on 20 December); typecheck, lint and every unit test pass here; the full
  checks with every browser test ran on GitHub, see "Browser tests" below.

## What was read
- The whole syllabus (`syllabus/appliances.json`): all four levels, 14 modules, every slug and `requires` chain. It keeps
  every slug, level and module of `courses.json`, covers all six sub-fields, and puts microwave, gas cooker and control
  board work at level 4 as hand-off lessons. No change needed.
- All 24 new lessons in full, in English and in Arabic (text, steps, compare, warnings, exercises, terms, every quiz
  and its explanations), and every picture brief (2 or 3 per lesson, 72 slots): visible scenes only, no text, numbers or
  brands asked for, gloves where hands meet dirt, glass or sharp metal, nothing dangerous shown as correct.
- All 120 quiz questions answered from the lesson first, then checked against the key (all right), then read with only
  their options to see whether the answer could be picked without the lesson.
- No torque, pressure, voltage, temperature or dose values; limits are sent to the manual, rating plate or a
  professional. Gas, refrigerant, mains wiring, outdoor AC units and sealed systems are clearly professional-only, and
  their exercises are watch, note or explain.

## Findings and fixes (all made in this review)
1. Quiz rule broken across the task, as the tester found (P1-P24): many wrong options were jokes, unrelated parts or
   impossible effects ("dust absorbs electricity and trips the lighting circuit", "power strips reverse live and
   neutral", "the coat hanger", "magnetic coils round the door hinge spin the arms"). Rewrote 227 wrong options in
   English and 220 in Arabic (85 questions) as beliefs real beginners hold about the same part (topping up refrigerant
   from a can, a power strip lowering the voltage, a small motor turning the spray arms, a reset button under the
   heater). Positions and keys unchanged. No lesson now has the right answer longest or shortest in 3 or more
   questions, in either language; every lesson uses at least three answer positions.
2. Gas smell wording (tester A1): `appl-oven-stove-daily-care` and `appl-oven-door-seal-and-temp` said only "isolate
   safely, ventilate". Both warnings now say: switch nothing on or off, no flame, open windows and doors, close the gas
   at the meter or cylinder only if easy and safe, leave, call the gas emergency service from outside (EN/AR).
3. `appl-portable-heater-safety` (A4): the warning now says never to run an unvented gas or kerosene heater in a closed
   room, and to use only flued or room-sealed gas heaters fitted by a licensed professional, with a working CO alarm.
4. `appl-washer-drain-troubleshooting` (A2): the impeller was turned "with a fingertip"; now with a plastic rod or blunt
   plastic tweezers, never a bare finger, because broken glass or a hairpin may hide there (step and text, EN/AR).
5. `appl-small-kitchen-troubleshooting` (P27, P28): drip coffee makers do not have rim interlock pins; now blenders and
   food processors have them and some coffee makers will not start unless the lid or carafe is seated. The blade check
   now turns the blades by the drive socket under the jar, never by touching them, and the Arabic again says to check
   that they turn freely.
6. `appl-air-purifier-filter-care` (P26, A3): "unless the rating plate stamps them washable" is now "unless the manual or
   a label on the filter says so"; the text and exercise now say the order of the HEPA and carbon stages differs by model.
7. `appl-fridge-defrost-drain` (A6): the cotton swab was dropped from the drain-clearing tools (its tip can come off in
   the tube); the same belief is now a wrong quiz option.
8. `appl-dishwasher-daily-care` (A5): the exercise safety line now says to lift glass out with tongs or cut-resistant
   gloves. `appl-dishwasher-wash-quality` Arabic (P25) now lists foil flakes and baked egg crumbs like the English.
9. `appl-vacuum-suction-care`: the opening of block 0 was a confusing run-on with "test briefly where airflow stops only
   if manual-approved ... while completely unplugged!"; now a plain unplugged, section-by-section torch check.
10. `appl-small-appliance-cord-care`: the toaster sentence linked shaking a toaster with forks in live slots; now two
    plain sentences. "Never insert cutlery or metal fingers" is now "cutlery, metal tools or fingers".
11. `appl-oven-door-seal-and-temp`: the thermometer picture brief asked for a "dial-free analog" thermometer (a
    contradiction); now a small standalone oven thermometer.
12. Arabic wording: the plural of "seal" was written جِلد, which reads as "skin/leather" ("ثقب الجِلد"); now الحشوات
    throughout (29 places, 10 lessons). رولمان is now المحامل (bearings, MSA). `appl-levelling-vibration` "كأنه طرّاد"
    (a cruiser ship) is now "كأنه نابض مرتخٍ" (like a slack spring). `appl-basic-tools-workspace` translated "specialist
    pullers" as industrial heat dryers; fixed. `appl-portable-heater-safety` "اوصل" fixed to "صِل". The descaling
    exercise's vague "tool for making hot water or coffee" now names the electric kettle (in words the gas check does not
    take for a boiler).

Left as they are (judged fine): the remaining tester points on quizzes that only needed the rewrite in 1; the fact that
the kitchen and air modules mix several appliances (the syllabus groups them by owner task, which the brief allows);
the starter lessons' quiz warnings (owner, 20 December: "Leave them for now").

## For the owner
- Later lesson tasks whose syllabus adds level 1-2 modules (36 electrical and 38 agriculture are next on the Antigravity
  line) will again need two practicals per new module, and their briefs do not say so. Either the review adds them, as
  here, or the briefs could ask the writer to add them to `practicals.json`. Not changed here.

## Browser tests
GitHub run 50694410263 (branch `cloud/sanad/34-lessons-appliances-1-2/r1/e2e`): full checks with every browser test on
phone, tablet and desktop, RESULT: PASSED (habit checks, typecheck, lint, all 2,480 unit tests, build, every browser test). Here too: typecheck, lint, all 2,480 unit tests, and the lint-warning check against main (no new warnings).

## New mistakes to avoid
- A test that counts content (modules, practicals) with a fixed number breaks as soon as a new syllabus file adds level 1-2 modules: count from the syllabus files and check that each module has what it needs. [34]
- A lesson syllabus that adds level 1-2 modules in a launch field needs two practicals per new module in `practicals.json`, or task 21's checks fail. [34]
- In Arabic, write the plural of a rubber seal as الحشوات, not جِلد, which readers take as "skin" or "leather". [34]

Run usage: model=claude-opus-5-5 tokens_in=~7000000 tokens_out=~110000 paid_by="Duet credit" minutes=~50 started="2026-12-20 23:09 UTC"

VERDICT: APPROVED

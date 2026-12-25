# Review: 44-lessons-metalwork-3-4, round 1 (agent pull request #26)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round. Built on the
pull request's head `c3dc794` merged with main, no helper.

## Checks
- GitHub checks on the head `c3dc794`: "Agent change log" and "emails" passed. "Agent PR checks" had not finished when this
  review ended. It will probably fail on one test that this review corrected (see "One test corrected").
- Lesson tester (DeepSeek V4.1 Flash): finished, verdict FAIL. Its 24 findings were judged one by one, see below.
- After the fixes, the product's content check for metalwork: 0 errors, 0 warnings, quiz balance included.
- Unit tests after the fixes, with a 60-second limit on this slow machine: skills and lesson editor 118 of 118; search,
  projects, db and the lesson, picture and academy tests under `senior` 340 of 340; academy 105 of 106, and the one that
  failed was corrected and its file run again: 24 of 24.
- The full checks were not run here; those on GitHub decide.

## What was read
- All 20 lessons in full, in English and in Arabic, with every picture brief, exercise and diagram text.
- All 100 quiz questions with their answers and explanations. The set adds no practicals and no syllabus change.
- Facts were checked from the reviewer's own knowledge, without web sources.

## The tester's findings
- P1-P13 and P15-P21, wrong quiz options that are jokes, impossible effects or off the subject: right, and fixed. Most of
  its drafts repaired one question per lesson, so this review wrote its own options for all of them.
- P14, "WPQR" used for a welder's own test: right, fixed in both languages (WPQ or WQTR).
- P22-P24, an extra Arabic sentence, a mistranslated pilot flame and a second person in an Arabic answer: right, fixed.
- It called the set factually sound and missed the mistakes in fixes 1 to 6 below.

## Findings and fixes (all made in this review)
1. Sliding gate, safety: the text and a diagram had the track slope toward a drain, so a gate could roll by itself. The
   track is level and the water runs off sideways.
2. Chemicals, safety: a splash is rinsed with running water at once, before reading the data sheet. Acid with bleach (toxic
   gas) and acid with alkali (heat, spatter) are now told apart. Oily rags can heat up and catch fire by themselves.
3. Oxygen: grease and oil can ignite violently in it; cloth burns fiercely. The text said cloth ignites by itself.
4. Maintenance, safety: "tape trigger switches open" said the opposite of what was meant; regulators never get oil or
   grease. A welder with scorched parts is switched off at a dry, safe wall switch, not unplugged by hand.
5. Railings: the diagram showed the wrong bolts pulling out when someone leans outward; a loose railing is taken out of
   use ("stop using", not "stop working").
6. Facts: the workers wear the air-sampling pumps, not the hygienists; the topcoat, not the barrier coat, resists sunlight;
   mild steel does not conduct heat slowly; aluminium is often, not always, welded with alternating current; a coiled reel
   overheats from trapped heat, not induction; cast iron cannot stretch as a weld shrinks (an answer said it resists it).
   Added: the cancer agency IARC lists all welding fume as a cause of cancer.
7. Bill of materials: a right answer named items of another group; it now lists real consumables.
8. Quiz rule: rewrote 580 wrong options (English and Arabic counted separately) as real beginner mistakes. Answer keys
   unchanged; 40 right answers reworded so that length or an echo of the question does not give them away.
9. Arabic: pickling paste was "passivation", cured epoxy was "frozen", flat position was "horizontal", edge retention was
   "corrosion resistance". Other spelling and grammar put right.
10. Picture briefs: a cabinet with closed doors was meant to show its contents; its doors are now open.

## One test corrected
`tests/unit/academy/content.test.ts` expected that at least one planned lesson is still unwritten. With this set every lesson
in today's outlines is written, so it failed only because the new lessons exist (rule 9 of the lesson flow). It now
compares the check's list with the lesson files themselves, which is stricter and holds for every later set. A new test in
a temporary folder proves that a missing lesson is still reported. No other test was found with the same assumption; the
browser test in `tests/e2e/academy.spec.ts` already allows for it.

## Browser tests
Not run here. The merge script runs the full checks with every browser test on this set combined with main.

## New mistakes to avoid
- A sliding gate's track is level along its length; drain the water sideways, never by sloping the track. [44]
- WPQR and PQR record a procedure's test; a welder's own test is a WPQ or WQTR. [44]
- Pickling is التخليل, passivation is التخميل; pilot flames are الشعلات الدليلية, never شعلات الإرشاد. [44]
- After a chemical splash, rinse at once; reading the data sheet comes second. [44]

Usage: measured, in the cost log (CLAUDE-RUNS.csv); no estimate here, so that it is not counted twice.


VERDICT: APPROVED

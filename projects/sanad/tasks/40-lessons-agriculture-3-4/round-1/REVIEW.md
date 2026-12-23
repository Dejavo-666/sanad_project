# Review: 40-lessons-agriculture-3-4, round 1 (agent pull request #25)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round. Built on the
pull request's head `06da9a1` (made on the cleaned history) merged with main, no helper.

## Checks
- GitHub checks on the pull request's head `06da9a1`: "Agent change log" passed. "Agent PR checks" never started, because
  the pull request conflicts with main (both added a row to AGENT-RUNS.md; both rows are kept).
- Lesson tester (DeepSeek V4.1 Flash): finished, verdict FAIL. Its findings were judged one by one, see below.
- After the fixes, the product's content check for agriculture, levels 3-4: 0 errors, 0 warnings, quiz balance included.
- Academy, lesson editor and skills unit tests: 126 of 142 passed at first. The other 16 are in 7 files whose setup hit a
  10-second limit on this slow machine; those 7 files, run again with a longer limit from the command line, all passed.
  No test was changed.
- The full checks were not run here; those on GitHub decide.

## What was read
- All 50 lessons in full, in English and in Arabic, with every picture brief, exercise and diagram text.
- All 250 quiz questions with their answers and explanations.
- Facts were checked from the reviewer's own knowledge, without web sources. The tester confirmed 9 facts online.

## The tester's findings
- P1, surface drainage: the right answer said the guard is there "to keep animals nesting inside". Right, fixed.
- P2-P51, wrong quiz options that are jokes or impossible effects: right, and fixed in nearly every question. This review
  wrote its own options instead of taking the drafts.
- Its two open questions: both fixed in English and Arabic. Sterile sample bottles from the lab are not rinsed, and
  nobody feels a pump motor by hand beside water.
- It missed the other safety errors below and most of the Arabic mistakes.

## Findings and fixes (all made in this review)
1. Quiz rule: rewrote 1,483 wrong options (English and Arabic counted separately) as real beginner mistakes in 247 of the
   250 questions. Answer keys unchanged; 471 right answers reworded so that length does not give them away.
2. Tanks and cisterns, safety: "never enter alone" allowed entry with a helper. Only licensed confined-space crews enter.
3. Hydroponic acids, safety: after a splash the lesson only said to phone; it now says to rinse with running water at once.
   Acid must not be mixed with chlorine products (it said "chlorine water").
4. Hydraulic leaks, safety: two lessons told a beginner to pass cardboard near the hose; finding the leak is now left to a
   mechanic.
5. Filters, safety: pressure is bled and both gauges read zero before a filter is taken apart (it said "read calm").
6. Pesticides in the machinery lesson: left to licensed applicators only.
7. Rations: the Arabic said rumen acidity falls in acidosis; it rises.
8. Water budget exercise: farm blocks were to be put in tier 1, which the lesson keeps for people and livestock.
9. Salinity: salts gather where water evaporates, not "where evaporation stops"; the Arabic question had the hardpan above.
10. Tractor check: "four rules" listed five.
11. Headings that did not match their picture (fungal signs, pasture), and picture briefs that were unclear.
12. Arabic: spider mites were called spiders in several lessons, missing details were added, and wording was put right.
In all, 94 text fields changed besides the quiz options.

## Browser tests
Not run here. The merge script runs the full checks with every browser test on this set combined with main.

## New mistakes to avoid
- "Never enter a tank alone" is wrong: a beginner never enters a tank or cistern, with or without a helper. [40]
- First aid for a chemical splash starts with running water at once, then the phone call. [40]
- Never tell a beginner how to look for a hydraulic leak, not even with cardboard: stop, tag out, call a mechanic. [40]
- Sterile or treated sample bottles from a lab are never rinsed. [40]
- Acidosis: the pH falls and acidity rises; in Arabic ترتفع الحموضة, never تنخفض. [40]
- Never tell a learner to feel a motor by hand for heat, least of all near water. [40]

Usage: measured, in the cost log (CLAUDE-RUNS.csv); no estimate here, so that it is not counted twice.

VERDICT: APPROVED

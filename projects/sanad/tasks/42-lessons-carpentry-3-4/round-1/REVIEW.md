# Review: 42-lessons-carpentry-3-4, round 1 (agent pull request #22)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round. Built on the
pull request's head `e507270` (made on the cleaned history) merged with main, no helper.

## Checks
- GitHub checks on the pull request's head `e507270`: "Agent change log", "emails" and "checks" (Agent PR checks) passed.
- Lesson tester (DeepSeek V4.1 Flash): finished, verdict FAIL. Its findings were judged one by one, see below.
- After the fixes, the product's content check for carpentry, levels 3-4: 0 errors, 0 warnings, quiz balance included.
- Academy, lesson editor and skills unit tests: 136 of 142 passed. The other 6 hit the 5-second limit on this slow
  machine; run again alone with a longer limit from the command line, all 6 passed. No test was changed.
- The full checks were not run here; those on GitHub decide.

## What was read
- All 20 lessons in full, in English and in Arabic, with every picture brief, exercise and diagram text.
- All 100 quiz questions with their answers and explanations. The set adds no practicals and no syllabus change.
- Facts were checked from the reviewer's own knowledge, without web sources.

## The tester's findings
- P1-P20, wrong quiz options that are jokes or impossible effects: right, and fixed. Most of its 200 replacement drafts
  still were impossible effects, so this review wrote its own options.
- P21, a finishing picture without safety glasses: right, fixed in both languages.
- P22, details missing in one language: right, fixed (the saw's guard size, shade purlins, the rotating corner shelf,
  the sealant along wall tiles).
- It missed the wrong router direction (1), the false reason for cupping (2) and the mistranslations (4).

## Findings and fixes (all made in this review)
1. Router lesson, safety: the English exercise had the bit turn counter-clockwise seen from above. It turns clockwise, and
   the safe feed direction depends on that. The Arabic was right.
2. Wood movement: boards were said to cup "toward the bark side if one face dries faster". They cup because the two faces
   shrink by different amounts. A garbled sentence on breadboard ends now says: fix at the centre, let the rest slide.
3. Quiz rule: rewrote 594 wrong options (English and Arabic counted separately) as real beginner mistakes. Answer keys
   unchanged; 87 right answers reworded so that length or an echo of the question does not give them away.
4. Arabic mistranslations: sapwood was "sap", steel post bases were "shoes", suspected dry rot was "suspected of being
   dry", smouldering dust was "smoking", and figure-eight clips were "swinging clips".
5. Rot and pests: an exercise kept to safe flooring also spoke of looking into crawl spaces; it now says not to enter
   them. Fresh dust was called a sign of larvae coming out; it is a sign that insects are active.
6. Handover: appliance vents must not be "blocked" (the English said "unguarded").
7. Workshop: machines are unplugged before their vents are vacuumed; the Arabic got back which fires the extinguisher
   must suit and that it is checked regularly.
8. Stain: oily rags lie flat outdoors to dry, or under water in a sealed metal can (both languages now say it clearly).
9. Kitchen and pergola diagrams: two labels that misled ("Keep valves & switches open", "post bases hold dry").
10. Picture briefs: removed "no writing" phrases. Arabic details, spelling and grammar put right in 17 lessons.

## Browser tests
Not run here. The merge script runs the full checks with every browser test on this set combined with main.

## New mistakes to avoid
- A handheld router's bit turns clockwise seen from above; feed counter-clockwise around outside edges. [42]
- Boards cup because their two faces shrink by different amounts, not because of which face dries first. [42]
- Sapwood is الخشب النسغي in Arabic, never عصارة (sap); a steel post base is قاعدة, never حذاء (shoe). [42]
- "Suspected dry rot" is ما يُشتبه بأنه تعفن جاف; never "suspected of dryness". [42]

Usage: measured, in the cost log (CLAUDE-RUNS.csv); no estimate here, so that it is not counted twice.


VERDICT: APPROVED

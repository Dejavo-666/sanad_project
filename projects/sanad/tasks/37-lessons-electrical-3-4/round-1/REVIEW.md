# Review: 37-lessons-electrical-3-4, round 1 (agent pull request #18)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round. Done on
`cloud/sanad/37-lessons-electrical-3-4/r1/agent` (the pull request's files on the cleaned history), no helper.

## Checks
- GitHub checks on the pull request's head `e12465b`: "checks" and "emails" passed.
- Lesson tester: it stopped at its start on 22 December and wrote NO findings (`agent-tester/pr-18-*.md`: verdict none,
  0 tokens). So there was no blind quiz run and no online fact check for this set; this review checked the facts, the
  quizzes and the Arabic from its own knowledge while reading, without web sources.
- After the fixes, the product's content check for electrical, levels 3-4: 0 errors, 0 warnings. The quiz balance,
  practice and content unit tests: 45 of 47 passed in one run; the other 2 failed on one exercise wording made in this
  review, and passed when run again after it was put back.
- The full checks were not run here; those on GitHub decide.

## What was read
- All 22 lessons in full, in English and in Arabic, with every picture brief, exercise and diagram text.
- All 110 quiz questions with their answers and explanations. The set adds no practicals.

## Findings and fixes (all made in this review)
1. Quiz rule: many wrong options were jokes or impossible effects (solar panels turning voltage into clean air, a meter
   door locked against neighbours). Rewrote 501 wrong options (English and Arabic counted separately) as real beginner
   mistakes. Answer keys unchanged; 7 right answers reworded.
2. Emergency plan: added checking for breathing and CPR once the power is certainly off, in both languages; the Arabic
   now names a shock from the mains instead of "a main shock", and says to leave smoky rooms, not to "evacuate smoke".
3. Fan planning: added that a strong fan can pull the fumes of a gas or other fuel-burning appliance back indoors.
4. Generator: the exercise looked for a "wind-sheltered" spot, which holds exhaust gas; it now says uncovered paving,
   as the Arabic did. The Arabic got back the missing advice on temporary extension leads.
5. Test instruments: the Arabic called fused test leads "melted" leads.
6. Inspection reports: the Arabic sorted findings by "clarity" instead of urgency; a quiz option described a panel slot
   left open as harmless, now closed with its proper cover.
7. Room planning: a right answer read as if good planning encouraged extension leads; reworded.
8. Solar: "batteries sit on the roof" became "the building has solar panels or batteries".
9. Arabic: details missing from the English put back (final payment, yearly plan review, smoke alarms in the panel
   questions, tingling taps), a wrongly translated solar and car charger list, and spelling and grammar mistakes.

Left as it is: the three-phase lesson's comparison diagram shows the three-phase side in the "wrong" column. The text is
correct, but the layout may suggest that three-phase is a mistake.

## Browser tests
Not run here. The merge script runs the full checks with every browser test on this set combined with main.

## New mistakes to avoid
- Fused test leads are مجسات مزودة بمصهرات in Arabic; "منصهرة" means melted. [37]
- Never advise a wind-sheltered place for a generator: still air holds carbon monoxide. [37]
- An emergency lesson about electric shock must say to check breathing and start CPR once the power is off. [37]
- A panel slot without its cover is a danger, never a harmless quiz option. [37]

Tokens are this task's estimated share of the conversation's total, cached input included; the measured total is in the cost log.

Run usage: model=claude-opus-5-6 tokens_in=~3500000 cache_read=~3000000 tokens_out=~80000 paid_by="Claude plan" minutes=~15 started="2026-12-23 14:24 UTC" queue_min=0

VERDICT: APPROVED

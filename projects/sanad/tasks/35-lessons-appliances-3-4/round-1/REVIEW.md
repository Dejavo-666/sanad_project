# Review: 35-lessons-appliances-3-4, round 1 (agent pull request #17)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round. Done on
`cloud/sanad/35-lessons-appliances-3-4/r1/agent` (the pull request's files on the cleaned history), no helper.

## Checks
- GitHub checks on the pull request's head `3d747ac`: "checks" and "emails" passed.
- Lesson tester: it stopped at its start on 22 December and wrote NO findings (`agent-tester/pr-17-*.md`: verdict none,
  0 tokens). So there was no blind quiz run and no online fact check for this set; this review checked the facts, the
  quizzes and the Arabic from its own knowledge while reading, without web sources.
- After the fixes, the product's content check for appliances, levels 3-4: 0 errors, 0 warnings. The quiz balance,
  practice and content unit tests pass (47).
- The wider academy, search, skills and lesson-editor unit tests were tried here before the last quiz fixes: apart from
  the quiz balance failures fixed since, the failing files need parts this container lacks (picture tools) or hit the
  10 second start limit with several test databases at once. They are NOT counted as passed here; the full checks on
  GitHub decide.
- `tests/unit/search/suggestions.test.ts`: main already has the fix for a crowded appliances field (task 26).

## What was read
- All 20 lessons in full, in English and in Arabic, with every picture brief, exercise and diagram text.
- All 100 quiz questions with their answers and explanations. The set adds no practicals.

## Findings and fixes (all made in this review)
1. Quiz rule: many wrong options were jokes or impossible effects (pets release moisture that shrinks nylon, solder
   flux corrodes the door). Rewrote 422 wrong options (English and Arabic counted separately) as real beginner mistakes.
   Answer keys unchanged; 10 right answers reworded.
2. Capacitors on inverter boards: "briefly" charged after unplugging became "long after" and "sometimes for many
   minutes", in the body, warning, key points and quiz, in both languages.
3. Gas cooker: "do not light matches or phones" became "do not strike matches or use a phone"; the Arabic now also says
   to put out open flames only when they are within reach.
4. Error codes: write the code down first, unless there is smoke, sparks or leaking water; then cut the power first.
5. Sealed cooling: added what to do when a pipe hisses or is damaged (no flames or switches, open windows, leave).
6. Bearings check: the whole tub bouncing on its springs is normal; the drum moving inside the tub is the fault.
7. High-limit switches cut the heater, not "power permanently"; portable heaters go straight into a wall outlet only
   while someone is in the room; the bearing exercise is done unplugged.
8. Smaller facts: frost melts to steam (not the reverse), litres instead of gallons, an empty salt container, broken
   (not "seized") drum belts, and an unsupported "fail twice as fast" about cheap parts became "fail early".
9. Arabic: door gaskets are جلدات, not جلد (leather); tip-over switch is مفتاح أمان الانقلاب, not "anti-fall"; refrigerant
   is قابل للاشتعال, not مشتعل (burning); frostbite is عضة الصقيع; missing details from the English put back in the
   energy audit lesson; several grammar mistakes.

Left as it is: the older lesson `appl-portable-heater-safety` still says "منع السقوط"; it is outside this set.

## Browser tests
Not run here. The merge script runs the full checks with every browser test on this set combined with main.

## New mistakes to avoid
- Inverter and power-board capacitors can stay dangerously charged for many minutes; never write "briefly". [35]
- In Arabic appliance lessons a door gasket is جلدة, plural جلدات; "جلد" means leather. [35]
- "Flammable" is قابل للاشتعال; "مشتعل" means already burning. [35]
- Advice to note a fault code before switching off needs its exception: smoke, sparks or water, cut the power first. [35]

Tokens are this task's estimated share of the conversation's total, cached input included; the measured total is in the cost log.

Run usage: model=claude-opus-5-6 tokens_in=~3500000 cache_read=~3000000 tokens_out=~60000 paid_by="Claude plan" minutes=~25 started="2026-12-23 14:12 UTC" queue_min=0

VERDICT: APPROVED

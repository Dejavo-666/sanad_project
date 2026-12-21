# Review: 36-lessons-electrical-1-2, round 1 (agent pull request #6)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round.
Started by the owner's main chat on 21 December after the tester's FAIL, as a full review (owner, 20 December: "Keep
full reviews").

## Checks
- Agent change log (run 50855863244): passed, so the branch changed nothing outside the lessons, the syllabus and its run log.
- Agent PR checks (run 50855850133): four failures, none a lesson fault.
  - Task 21's practical tests (`approval-practicals-recommendations.edge.test.ts`, `content-checks-practicals.edge.test.ts`):
    the electrical syllabus adds four level 1-2 modules (`elec-l1-lighting-fans-basics`, `elec-l1-doorbells-cabling-intro`,
    `elec-l2-lighting-switches-care`, `elec-l2-fans-intercoms-triage`) with no practicals. Fixed in this review: 8 new
    practicals in `content/academy/practicals.json` (two per new module, English and Arabic, observe-and-record only, as
    the electrical check demands). Since review 34 the tests count from the syllabus files, so no test change was needed.
  - The module-test tests "hides the module test when fewer than eight eligible questions exist" (`full-service.test.ts`
    and the senior `module-test-service.edge.test.ts`) used the real module `elec-l1-safety-foundations`, which had fewer
    than eight quiz questions only while it held one lesson; the new lessons give it more. Both tests now keep only
    `elec-hazards-and-limits` published in that module first (a small helper in each file), so they test the rule and no
    longer depend on how many lessons a syllabus adds.
- Lesson tester (run 50855866910): ran (0.21 USD, 11 minutes), verdict FAIL with 31 problems and 4 additions, saved on
  main as [agent-tester/pr-6-36-lessons-electrical-1-2.md](../../../agent-tester/pr-6-36-lessons-electrical-1-2.md).
  Its 120 blind quiz answers all matched the key. Every finding is judged below.
- After the fixes: `scripts/academy/check.ts electrical --levels 1-2` PASS (0 errors; the 6 warnings are the two task-09
  starter lessons, left as the owner decided on 20 December); the 150 academy and task-21 unit tests, typecheck, lint
  on the changed tests and the lint-warning check against main (no new warnings) pass here; the full checks with every
  browser test ran on GitHub, see "Browser tests" below.

## What was read
- The whole syllabus (`syllabus/electrical.json`): all four levels, 14 modules, 48 lessons, every slug and `requires`
  chain. It keeps every slug, level and module of `courses.json` and covers lighting, switches and outlets, testing and
  safety, fans, and doorbells, intercoms and cabling. One objective changed (finding 13).
- All 24 new lessons in full, in English and in Arabic (text, steps, compare, warnings, exercises, terms, every quiz and
  its explanations), and every picture brief (72 slots): visible scenes only, no text, numbers or brands asked for,
  nothing dangerous shown as correct.
- All 120 quiz questions answered from the lesson first, checked against the key (all right), then read with only their
  options to see whether the answer could be picked without the lesson.
- No voltage, current, torque or time values given as limits; mains wiring, panels, fixed fittings and outdoor mains are
  clearly for a licensed electrician, and every exercise is watch, note or explain.

## Findings and fixes (all made in this review)
1. Quiz rule broken across the task, as the tester found (P1-P24): most wrong options were jokes, unrelated parts or
   impossible effects ("dimmers reverse the blades", "rain raises socket voltage", "a wooden spoon", "the dimmer knob
   controls water temperature", "press the bulge between books"). Rewrote 306 options in English and 273 in Arabic over
   96 questions as beliefs real beginners hold about the same part (a coiled reel being safer, a pen tester only working
   on bare copper, resetting a breaker by holding it up, a surge strip that still lights being still protective).
   Answer positions and keys unchanged. No lesson has the right answer longest or shortest in 3 or more questions, in
   either language; every lesson uses at least three answer positions.
2. `elec-bulb-replacement-safety` (P26, A3, tester question 3): the warning told readers not to poke "pliers or raw
   vegetables" into the holder (a garbled version of the cut-potato trick for broken bulbs). Now: do not try pliers, a
   cut potato or any other home trick in the holder; if glass breaks, pick it up with thick gloves and keep children and
   pets away (EN/AR). "Three checks" is now "Four checks" to match the list. q1's right option no longer repeats the
   question's words.
3. `elec-rcd-test-button` (A1, tester questions 1 and 4): the RCD test button at level 2 matches the syllabus objective
   and HSE advice, so it stays. After a failed test the lesson now says to stop using sockets and appliances in the
   bathroom, kitchen and outdoors on those circuits until an electrician has checked it, and gives the interval as the
   maker's (many say every three months, some monthly). The exercise now asks only to look at the front of the switches
   behind the outer door (no "open").
4. `elec-recognising-wiring-warning-signs` (tester question 2): "touch the faceplate to feel for warmth" is now a brief
   back-of-hand check of an intact, dry plate, and to stop touching and stop using it if it is warm (EN/AR).
5. `elec-lighting-fixtures-anatomy` (A2): added that recessed downlights must not be covered by loft insulation unless
   rated for it. q1 asked about a "yellowed" shade; now a brown, scorched-looking ring, the real heat sign.
6. `elec-doorbell-types-basics` (A4): added the coin-cell warning: keep spare and spent cells away from children and get
   urgent medical help if one is swallowed (EN/AR).
7. `elec-fan-noise-airflow-triage` (P8): q1's answer (why oil spray near a fan is dangerous) was not taught; added one
   sentence on the fire and short-circuit risk of grease mist on a hot motor (EN/AR).
8. `elec-switches-and-outlets-types` (P22): q5's answer said "red indicator" though the lesson says only a small indicator;
   now "small indicator light or window".
9. Counts that did not match their lists: `elec-wet-area-safety` "Three layers" (four listed, EN/AR) and
   `elec-cable-routing-protection` "Four zones" (five, P27).
10. `elec-wet-area-safety`: "RCDs work by slowing how quickly current crosses the body" is wrong; now "by limiting how
    much current can cross" with a fast cut-off (EN/AR).
11. Smaller English fixes: `elec-tripped-breaker-triage` "quiet room" is now "affected room" (P28);
    `elec-low-voltage-basics` "nine-block batteries" is now "block-shaped batteries"; `elec-low-voltage-cables-id` q1
    and q4 no longer give the TV away in the question (P15); `elec-exhaust-fan-basics` and `elec-led-flicker-and-dimming`
    each had one question reworded so the stem asks what the lesson teaches.
12. Arabic wording: `elec-outdoor-lighting-care` called the cable gland جلدة (skin/leather) throughout, diagram included;
    now حلقة إحكام. Also الحلة -> الحوض (`live-neutral-earth`), تصفح -> تفحّص (P29), الفاحة -> التي تصدر فحيحًا (P30),
    ومترك -> ومتروك, اشترِي -> اشتُري, تطهو -> تُسخّن, البطئ -> البطيء, فإنزلاق -> فانزلاق, الأعروض -> الأعرض, يزول السخونة ->
    تزول, "محرك الليد" (an LED has no motor) -> its electronics, the PPE lesson's "قراءة خاطئة بالسالب" (meaningless) ->
    "قد لا تُظهر وجود الجهد", and `low-voltage-cables-id` q5's options no longer all start with لأن (P31).
13. Syllabus (P25): `elec-cable-zones-drilling` (level 3) objective "Use a wall detector and visual checks, and stop
    immediately if uncertain" taught a hands-on step at level 3; now "Explain how wall detectors and visual clues help
    plan around likely cable routes, and why work stops when unsure" (EN/AR).

Left as they are (judged fine): the remaining tester points on quizzes that only needed the rewrite in 1; the starter
lessons' quiz warnings (owner, 20 December: "Leave them for now").

The review began 37 minutes after the tester's report (17:28 to 18:05 UTC), which is its queue wait on the Run usage
line; lesson reviews have no review request, so `costs.py` now also takes `queue_min` from that line.

## For the owner
- 38 agriculture (pull request #7, under review now) adds level 1-2 modules too and will need practicals the same way;
  the later lesson briefs still do not ask the writer for them. Either each review adds them, as here and in 34, or the
  briefs could ask the writer to add two observe-and-record practicals per new module. Not changed here.
- The electrical practicals check rejects many plain words (for example "fitting", "wire", "hard-wired", and negatives
  such as "nothing was cut"), so practicals and exercises in electrical work need careful wording. Worth a line in the
  lesson briefs.

## Browser tests
GitHub run 50869137587 (branch `cloud/sanad/36-lessons-electrical-1-2/r1/e2e`): full checks with every browser test on
phone, tablet and desktop, RESULT: PASSED (habit checks, typecheck, lint, every unit test, build, every browser test,
26 minutes). Its lint-warning comparison could not read main there; here it ran against main and found no new warnings.

## New mistakes to avoid
- A test that needs a module with few quiz questions must make that module small itself (draft the other lessons) rather
  than rely on a real module staying small, because new syllabus files add lessons to it. [36]
- In electrical and gas practicals and exercises, write observe-and-record steps without hands-on verbs, even negated
  ones ("open only the outer door", "nothing was unplugged"): the check reads them as hands-on work. [36]
- In Arabic, call a cable gland حلقة إحكام or جلبة, not جلدة, which reads as "skin" or "leather". [36]

Run usage: model=claude-opus-5-5 tokens_in=~8000000 tokens_out=~140000 paid_by="Duet credit" minutes=~60 started="2026-12-21 18:05 UTC" queue_min=37

VERDICT: APPROVED

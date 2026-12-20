# Review: 31-lessons-automotive-3-4, round 1 (agent pull request #3)

## Result in one sentence

The 28 Automotive level 3-4 lessons the Antigravity agent (Gemini) wrote are accurate and put safety first in every dangerous topic; I fixed the tester's ten findings, rewrote the quiz wrong options in all 28 lessons (English and Arabic) because most could be answered from wording alone, widened one old test that failed on the new files, and approve and merge them.

Notes:
- The owner's lesson flow (20 Dec 2026): Gemini writes, the DeepSeek lesson tester reports, GitHub checks, then this one Opus review fixes or approves and merges. No second round, nothing sent back to the agent.
- Pull request #3, head `0d4d22e` (agent run log `agent-runs/2026-12-20-31-lessons-automotive-3-4-1.md`). Merged on top of main `c94d097` as `eb5bcb0`, review fixes in `1ab2ab3`.

## Checks on the pull request

| Check | Result | What I did |
|---|---|---|
| Agent change log (run 50625966313, main's workflow copy) | passed | none needed: the branch did not change the workflow or the log check |
| Agent PR checks (run 50625878925) | failed: 1 of 2,254 tests | `tests/unit/senior/65-lesson-picture-slots/scope-and-slots.test.ts` required the automotive and plumbing folders to hold exactly the level 1-2 files, so any level 3-4 lesson failed it. Not a lesson fault. I changed "no extra files" to mean no file outside the field's syllabus, still requiring every level 1-2 file. Plumbing PR #2 needs the same fix and now gets it from main. Typecheck, lint, build and every browser test passed in that run. |
| Agent lesson tester (run 50625967924) | tester job passed (verdict FAIL, findings saved on main); the publish step failed | The publish step's last part has a bash quoting bug (`${saved:-the pull request's comment}`: bash reads the apostrophe inside `${...}` as an open quote, "unexpected EOF" on line 23). Findings and the PR comment were saved; the review-queue note and the cost rebuild did not run. Not changed here (workflow, not lesson content); reported to the owner. |

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Content checks, this task | `npx tsx scripts/academy/check.ts automotive --levels 3-4` | PASS, 0 errors, 0 warnings, 0 lessons missing |
| Content checks, whole field | `npx tsx scripts/academy/check.ts automotive` | 0 errors; 16 warnings, all in level 1-2 lessons already on main (exercise hands-on wording), none in this task |
| Picture rule, script over all 56 files | own script | every lesson has 3 slots (1 image + 2 order-step pictures), same places in EN and AR, briefs 20-300 and alt 5-150 characters, no `uploadId`/`credit`, no digits in briefs; every order block of 5 items has step pictures. Briefs read: correct gloves and glasses where hands are near parts, no text or brands asked for, dangerous systems shown only from a distance. |
| EN/AR structure | own script | same block types, `objectiveBlocks`, quiz count, option count and answer positions in all 28 pairs |
| Quiz balance after my changes | own script | right answer strictly longest: EN 41/140, AR 26/140; strictly shortest: EN 25/140, AR 20/140; no lesson has it longest or shortest in 3 or more of its 5 questions in either language. Answer positions 34/35/36/35 over A-D. |
| Academy and senior unit tests | `npx vitest run tests/unit/academy tests/unit/senior --testTimeout=30000` | 142 files, 1,361 tests passed |
| Full checks on the merged tree, every browser test | GitHub run 50639625726 "E2E (temporary)" on `edaba23` (= `1ab2ab3` + only `.github/workflows/e2e-temp.yml`) | Habit checks passed; typecheck passed; lint passed; unit tests passed; build passed; `npm run e2e` passed (phone, tablet, desktop). `RESULT: PASSED`, run conclusion success. |

## Quizzes answered without the key

I answered all 140 English questions before looking at the keys: 140/140 matched, but I could pick nearly every answer from the wording alone, because the wrong options named unrelated parts or impossible effects ("washer reservoir" for a slipping clutch, "forum software corrupts torque conversions", "coil springs lose tension" from a wrong bearing). That breaks the brief's quiz rule (tester P10). After my rewrite every wrong option is a real beginner's mistake or belief in the same area (for example, for a soft pedal after brake fade: "the pedal turns rock-hard and the wheels lock", "the ABS light comes on but braking stays normal", "brakes grab harder because hot fluid expands"), so the lesson has to be read. Keys and positions are unchanged.

## Tester's findings, judged

| # | Tester finding | My decision |
|---|---|---|
| P1 | ADAS Arabic lost "airbag / steering-angle sensor work" | Right. Fixed: أعمال الوسائد الهوائية أو حساس زاوية المقود |
| P2 | OBD Arabic quiz options q2, q3, q5 did not match the English | Right. q3 and q5 Arabic now mirror the English (stray tatweel removed); q2 got new options in both languages |
| P3 | Hybrid Arabic dropped "read the manual first and stop if caps warn against owner opening" | Right. Added |
| P4 | Driveline Arabic said wheel weights for driveshaft balance weights | Right. Fixed in the text block (the compare item about wheel rims was correct and stays) |
| P5 | Pre-purchase Arabic dropped the ABS lamp | Right. Fixed in both languages, and the English now says "a lit red brake lamp, amber ABS lamp, or SRS lamp" (the tester's question: ABS lamps are amber) |
| P6 | "Angle turns finish TTY bolts smoothly in one pass" | Right, many procedures stage the angle. Now "Apply the manual's staged torque and angle steps in order." in both |
| P7 | O-rings grouped with yield-once fasteners | Right. O-rings now get their own clause (replace when the manual marks them single-use or when flattened, cracked or swollen) |
| P8 | "Which two simple checks" with a three-item answer | Right. Stem now "which simple checks" in both |
| P9 | Starter surge "every rotation" | Right, it is once per engine cycle. Stem fixed in both |
| P10 | Quiz wrong options absurd in most lessons | Right. Rewritten in all 28 lessons, see above |
| A1 | Add the HSE warning not to tow a hybrid/EV with drive wheels turning | Right: the tester quotes HSE's electric and hybrid vehicles page, and it matches makers' usual towing rules (I did not open the page myself). Added to the warning block in both languages |
| Question: caster pull direction | Lesson says the car drifts toward the side with less positive caster | Correct as written; no change |
| Question: ADAS calibration triggers | windscreen, bumper/radar knocks, alignment and ride height | These are the standard triggers; no change |

## Reviewer fixes (all in commit `1ab2ab3`)

- The tester items above.
- `auto-hybrid-ev-boundaries`: quiz q5's answer ("DC converters dislike heavy donor jump currents") was not taught by the lesson; the text now says why many makers forbid jump-starting another car from a hybrid or EV (the small DC converter that charges the low-voltage battery cannot take a starter's current), and the answer reads "Its small DC converter cannot take jump current". "12-volt" was removed again because the content check rejects that number.
- `auto-reading-factory-manuals`: "that single mix-up snaps bolts instantaneously" was an overstatement; now: one foot-pound is about a third larger than one newton-metre, so a mix-up can snap a bolt or leave it loose (both languages).
- `auto-fastener-torque-thread-standards`: an empty bracket left by removing grade numbers ("such as property classes commonly stamped…") rewritten as a plain sentence.
- `auto-adas-calibration-awareness` q4: the right answer only restated the question ("Small angle errors grow huge downrange"); now "The aim lands metres off target, so aids misjudge".
- `auto-post-repair-verification` Arabic: "حبة" (grain) was used for a socket; now "لقمة", and "a wrench on the cowl" is "مفتاح ربط منسي عند قاعدة الزجاج".
- About 70 right answers were shortened (same meaning) so the right answer is no longer the longest option in most questions.
- The task 65 senior test, as above.

## Arabic against English

Read in full: `auto-multimeter-voltage-drop` and `auto-post-repair-verification` (the script's Arabic sample), plus every place the tester flagged and every quiz. The Arabic is natural modern standard Arabic with the same structure and meaning; the only faults were the ones fixed above.

## Facts and safety

I read every English lesson in full. The technical content is correct and at the right level; every dangerous topic (brakes, airbags, high voltage, refrigerant, fuel pressure, lifting and coil springs) puts isolation first, says plainly when the work is a workshop's, and keeps its exercise to reading, drawing and explaining. No torque, pressure or current values are given. No links are used.

## Required changes

None.

## Suggestions

- Fix the quoting bug in `.github/workflows/agent-lesson-tester.yml` (publish step): write "findings in ${saved:-the comment on the pull request}" without an apostrophe, so the review-queue note and the cost rebuild run after each tester run.
- PR #2 (plumbing 3-4) also adds a row to `AGENT-RUNS.md`; whichever merges second keeps both rows.
- The tester flagged the quiz rule in almost every lesson; the agent's instructions could show two good and two bad wrong options from this review as examples.

## New mistakes to avoid

- Quiz wrong options that name an unrelated part or an impossible effect (a washer reservoir for a slipping clutch) let anyone pick the answer without reading: every wrong option must be a real mistake or belief about the same part or symptom. [31]
- A test that checks a content folder holds exactly one level's files breaks as soon as the next level is written into the same folder: check against the syllabus, not against a fixed level. [31]
- A quiz answer must be taught in the lesson text; if the reason only appears in the answer (the hybrid jump-start converter), add it to the text or change the question. [31]

Run usage: model=claude-opus-5-5 tokens_in=~9000000 tokens_out=~70000 paid_by="Duet credit" minutes=50 started="2026-12-20 14:26 UTC"

VERDICT: APPROVED

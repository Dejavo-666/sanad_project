# Report: 30-lessons-automotive-1-2, round 4 (by the reviewer of round 3)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 30-lessons-automotive-1-2, round 3

## Result in one sentence

The syllabus and the 60 lesson files are complete, pass the academy content check and read well, but the airbag and high-voltage lesson is not classified as dangerous, the English quizzes now give the answer away the other way round (the right answer is the shortest option in 91 of 150 questions), two Arabic quizzes still break the "longest option" rule, one tyre question contradicts itself, and the tester's three test files must leave the product.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Academy content check (brief's exact command), Node 24.22 as `engines` asks | `npx tsx scripts/academy/check.ts automotive` (in `projects/sanad/product`) | PASS: 0 errors, 0 warnings; 28 lessons of levels 3-4 "not written yet" (correct, out of scope); review sample of 9 lessons |
| Same, levels 1-2 only | `npx tsx scripts/academy/check.ts automotive --levels 1-2` | PASS: 0 errors, 0 warnings, 0 lessons missing |
| typecheck, lint, test, build | Not run again (no files changed); results from PRECHECK.md (GitHub) | typecheck pass, build pass. lint fails only on 3 `no-assign-module-variable` errors in the tester's `tests/unit/senior/30-lessons-automotive-1-2/content.test.ts`. test fails only in the tester's `quiz-quality.test.ts` and `safety.test.ts` (5 tests); the other 35 files, including the academy content test and `service.test.ts`, pass |
| Syllabus `requires` | small script over `content/academy/syllabus/automotive.json` | no forward references; 58 lessons; every `courses.json` slug and module kept |
| Quiz length statistics | small script over all 60 lesson files | EN: right answer strictly longest 1/150, strictly shortest 91/150. AR: longest 31/150, shortest 37/150 |
| Lesson review (plan's rule) | read without the key first, then checked | see below |

Lesson review: the script's sample (air-cabin-filters, bulb-lens-replacement, cooling-system-health, four-stroke-engine-basics, steering-fluid-and-feel, transmission-clutch-health (ar), tyre-inspection, tyre-rotation-spare-care (ar), wheel-change-safety), plus the flagged lessons high-risk-systems-awareness (high) and tyre-inspection (medium), plus fluid-level-checks and service-schedules-logs (Arabic length finding). I answered all 10 English quizzes I sampled without the key, and every answer matched the key. Bodies of wheel-change-safety and high-risk-systems-awareness are safety-first, give no critical values (torque only "from the owner manual"), say plainly when a professional is needed, and their exercises are reading, looking and explaining only. Arabic of tyre-rotation-spare-care and transmission-clutch-health is natural Modern Standard Arabic, with the same meaning and the same answer positions as the English. The whole syllabus covers the eight required sub-fields, builds in a sensible order, and has natural Arabic titles.

Earlier reviews: none exist for rounds 1 and 2 of this task, so there are no earlier required changes to confirm.

Guard: PRECHECK.md has no Guard section. The only change to an existing test, `tests/unit/academy/service.test.ts`, is exactly the eight lines the brief allows, character for character; I accept it.

LOGBOOK.md against CHANGES.md: the log book lists all 61 files of the worker's commit 5b5888e (60 lesson files and `service.test.ts`). Nothing is missing. (The log book and report are headed "Round 2"; see Suggestions.)

The previous reviewer of this round, cut off before writing a review, had left four uncommitted one-line edits in the worktree (Arabic fluid-level-checks q1 and service-schedules-logs q3 shortened, tyre-inspection q2 "rear" to "front" in both languages). They were correct, but because other problems below are not small, I undid them and list them as required changes instead.

### Tester findings, judged
1. High: `auto-high-risk-systems-awareness` not marked dangerous. **Real problem.** Its module "Tyres, Tools, and Vehicle Safety Boundaries" matches none of the airbag or high-voltage title words in `dangerous-topics.json`, so the review sample treats it as routine and the content check would not reject a hands-on airbag step in its exercise (I confirmed the module title and the matching code in `content-checks.ts`). Required change 1.
2. Medium: tyre-inspection q2 asks about a rear tyre but offers "move that wheel to the rear axle". **Real problem.** That option cannot be a real beginner's mistake. Required change 3.
3. Arabic "right answer longest in 3 of 5" in fluid-level-checks and service-schedules-logs (this came from the tester's test, not from FINDINGS.md). **Real problem**, though the margin is only 1-2 characters. The brief's rule is literal: the right answer must not be the longest in most questions of a lesson. Required change 4.
4. Starter lessons' quizzes rewritten without a check requiring it. **Tester's mistake.** The quiz rule was added after the starter lessons were written and applies to "every question" of the field's lessons. Bringing the two starter quizzes up to it is in scope, and their bodies, diagrams and exercises are unchanged.
5. Question: `auto-workshop-safety` has no `order` block. Leave it as it is: it is a kept task 09 starter lesson, and no check requires the block.
6. Question: should suspension/coil-spring lessons be sampled as dangerous? No. The brief's dangerous list for this field is lifting, brakes, airbags and high-voltage hybrids. `auto-suspension-visual-check`'s exercise is looking only, with "never loosen the centre strut nut".
7. Question: the same answer-position pattern `[1, 2, 0, 3, 1]` in most lessons. **Not a problem.** `src/modules/academy/quiz.ts` shuffles the options for every attempt, so stored positions are never shown to the learner.
8. "Report claims that do not hold": correct only for the tyre q2 option, already covered by finding 2.

The tester checked no facts online and suggested no additions, so there are no sources to check and no suggestions to accept or leave out.

## Reviewer fixes
None. Some problems below are not small (a syllabus design change touching safety classification, and option rewrites in about 20 lessons), so under my role everything goes back together.

## Required changes
1. `content/academy/syllabus/automotive.json`, level 1 module `auto-l1-chassis-electrical-basics` ("Tyres, Tools, and Vehicle Safety Boundaries"). The airbag and high-voltage lesson `auto-high-risk-systems-awareness` is classified `dangerous: false`. Because of this, the review sample reads it at the routine rate (1 in 6) instead of 1 in 3, and the content check will not stop a future hands-on airbag or high-voltage step in its exercise. The brief (Approach 4) names airbags and high-voltage hybrid systems as dangerous parts. Fix this in the syllabus only. Do not touch `dangerous-topics.json` (task 59). The check marks a lesson dangerous when its module title contains a listed title word (for example "Airbags", "High-Voltage", "SRS", in Arabic "الوسائد الهوائية", "الجهد العالي"), and modules must keep 3-6 lessons. Two ways:
   - (a) Rename this module so its English and Arabic titles name airbags and high voltage, for example "Tyres, Tools, Airbags, and High-Voltage Boundaries". Then reword the sibling exercises that would now break the airbag/high-voltage verb list: `auto-basic-hand-tools-fasteners` en step 2 "open the bonnet" and ar step 2 "وافتح غطاء المحرك", step 4 "أداة فك الديكور", safety 1 "لا تفك"; `auto-tyre-sidewall-and-pressure` ar title "فك رموز" (for example "اقرأ رموز"). Change nothing else in those lessons.
   - (b) Regroup the level 1 modules so that this lesson sits in a module with 3 or more lessons whose title names these systems.
   
   Re-read every exercise in the affected module against the airbag and high-voltage verb lists in `dangerous-topics.json`.
2. Quiz options in English (and two Arabic files): the right answer is now strictly the shortest option in 91 of 150 English questions, against about 25% by chance. It is the shortest in all 5 questions of `auto-bulb-lens-replacement`, `auto-steering-fluid-and-feel`, `auto-suspension-visual-check` and `auto-tyre-rotation-spare-care`. Example: tyre-rotation q1 is 63 characters against 73/73/76; steering q1 is 68 against 77/78/78. A learner who has not read the lesson passes most quizzes by picking the shortest option, which breaks the brief's quiz rule ("all options have about the same length and detail"; "someone who has not read the lesson must not be able to pick the right answers from the wording alone"). Fix it by lengthening the right answer or trimming the wrong options, without changing meaning, answer position or the Arabic alignment, so that in no lesson is the right answer the strictly shortest option in most questions, and it is also not the longest in most questions. Lessons to fix (right answer shortest in 3 or more of 5):
   - English: battery-care, belts-hoses-visual-check, brake-wear-inspection, bulb-lens-replacement, chassis-ground-connections, cooling-system-health, fluid-level-checks, fuel-air-exhaust-path, high-risk-systems-awareness, lights-and-wipers, main-car-parts, oil-service-principles, service-schedules-logs, steering-fluid-and-feel, suspension-visual-check, transmission-clutch-health, tyre-rotation-spare-care, tyre-sidewall-and-pressure, wiper-washer-servicing, workshop-safety.
   - Arabic: tyre-rotation-spare-care, workshop-safety.
3. `content/academy/lessons/automotive/auto-tyre-inspection.en.json` and `.ar.json`, quiz `q2`: the question says "rear tyre" / "لإطار خلفي", but option 2 says to move that wheel to the rear non-steering axle, which is where it already is. As written, this wrong option is not a mistake a real beginner could make (quiz rule). Fix: change the question to "front tyre" / "لإطار أمامي" in both files, which keeps every option and the answer valid, or replace that option in both languages.
4. Arabic "right answer longest in most questions" (quiz rule), 3 of 5 questions in each of:
   - `auto-fluid-level-checks.ar.json`: q1 option 2 (74 characters, the right answer), q4 and q5.
   - `auto-service-schedules-logs.ar.json`: q1, q2, and q3 option 1 (69 characters).
   
   Shorten one right answer in each file so that it is no longer the longest, keeping the meaning. For example, in fluid q1 "لأن رذاذ الزيت في الأنبوب أثناء السير قد يُظهر المستوى المنخفض ممتلئًا", and in service q3 "التواريخ وقراءات العداد والأعمال ورموز السوائل أو القطع والملاحظات". Do this together with change 2, so the Arabic does not swing to "shortest".
5. `tests/unit/senior/30-lessons-automotive-1-2/` (`content.test.ts`, `quiz-quality.test.ts`, `safety.test.ts`, commit 03c0d0a by the senior tester, not the worker): these are not part of the lesson task, cause the lint failure (3 errors) and the 5 test failures in PRECHECK.md, and must not stay in the product. Delete the folder and list the deletion in the log book.

## Suggestions
- LOGBOOK.md and REPORT.md are headed "Round 2" although they belong to round 3. Head them with the right round number next time.
- The Pictures section of the brief depends on task 62, which is not built yet, so picture slots are not required in this round (orchestrator's note). Expect them in a later round.
- `auto-l4-modern-safety-limits` and `auto-ac-refrigerant-rules` are out of this task's levels; nothing to do now.

VERDICT: CHANGES REQUIRED

# Review: 30-lessons-automotive-1-2, round 4

## Result in one sentence

The fixer's commit 5547b03 carries out all five required changes of round 3 correctly: the airbag and high-voltage lesson is now in a dangerous module, no lesson's quiz gives the answer away by length any more, the tyre question is consistent, the two Arabic quizzes are rebalanced, and the tester's test folder is gone, with every answer key, every option count and the English/Arabic alignment unchanged and every check passing.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Academy content check (brief's exact command), Node 24.24 as `engines` (">=24") asks | `npx tsx scripts/academy/check.ts automotive` in `projects/sanad/product` | PASS: 0 errors, 0 warnings; 28 lessons of levels 3-4 "not written yet" (out of scope); review sample of 9 lessons, now including `auto-tyre-sidewall-and-pressure` as "dangerous" (same module as the airbag/high-voltage lesson) |
| Same, levels 1-2 only | `npx tsx scripts/academy/check.ts automotive --levels 1-2` | PASS: 0 errors, 0 warnings, 0 lessons missing |
| Standard check (typecheck, lint, test) | `npm run check` | PASS: typecheck clean; lint 0 errors (only the existing `no-location-assign` warnings in files outside this task); vitest 34 files, 344 tests passed, including the academy content test and `service.test.ts` |
| Build | `npm run build` | PASS |
| What changed apart from quiz options | small script comparing every changed lesson file at 03c0d0a and 5547b03 as JSON | Only quiz option texts changed, plus: tyre-inspection q2 question (en, ar), basic-hand-tools exercise step 2 (en, ar) and step 4 (ar), tyre-sidewall exercise title (ar). No `answer`, option count, block, body text or objective changed |
| Answer keys English against Arabic | script over all 30 lesson pairs | 0 mismatches in question ids, answer positions and option counts |
| Quiz length rule | script over all 60 lesson files | Right answer strictly longest: EN 25/150, AR 31/150; strictly shortest: EN 43/150 (was 91), AR 32/150. No lesson in either language has the right answer longest, or shortest, in most of its questions |
| Quizzes read without the key | `auto-steering-fluid-and-feel.en` and `auto-bulb-lens-replacement.en` (the two most changed) | All 10 answers I chose match the key; the wrong options read as serious beginner mistakes |

PRECHECK.md and FINDINGS.md do not exist for this round (it was written by the fixer, not a worker, and no senior tester ran), so there was no Guard section to judge and I ran every check myself. The deletion of `tests/unit/senior/30-lessons-automotive-1-2/` (3 test files) is a deleted test, but round 3's review required it: those files were the senior tester's, not part of the lesson task, and caused the lint and test failures. I accept it.

LOGBOOK.md against CHANGES.md: the log book lists the 31 changed and 3 deleted files of commit 5547b03, which are exactly the 34 files in the commit's diff. Nothing is missing.

### Round 3's required changes, confirmed
1. Dangerous classification: module `auto-l1-chassis-electrical-basics` is renamed "Tyres, Tools, Airbags, and High-Voltage Boundaries" / "الإطارات والأدوات وحدود الوسائد الهوائية والجهد العالي". I checked `dangerForLesson` and `containsPhrase` in `src/modules/academy/content-checks.ts`: the English matches "airbags" and "high-voltage", the Arabic matches "وسائد هوائية" (the check strips the article) and "الجهد العالي", so the airbag and high-voltage verb lists now apply to every exercise in this module and the content check passes. The sibling exercises were reworded without changing what the learner does: "open the bonnet securely" became "with the bonnet securely propped up" (en and ar), "دون فك" became "دون أن ترخي", "أداة فك الديكور" became "أداة نايلون لمشابك الديكور" (now matching the English "nylon trim tool"), and "فك رموز" became "تفسير رموز". Round 3 also named the Arabic safety line "لا تفك" in that exercise. It was left as it is, and that is right: "تفك" is not on the verb list as the check matches it, and the line is a prohibition ("do not loosen") that must stay. Exercises in this module stay looking, reading and explaining only.
2. English quiz rebalancing: about 50 options in 22 English files were lengthened or trimmed. I read every changed line: each is a rewording with the same meaning ("can retain stored charge off" became "can hold stored charge even when off", "arrow forward" became "arrow pointing forward"). Small added details such as "in winter" or "quickly" are true, add no clue, and do not break the Arabic meaning. The safety answers keep their safe wording ("Leave all SRS wiring untouched and have a trained technician inspect the fault", "Leave the unit sealed for a trained technician because of its high-voltage risk").
3. Tyre inspection q2 now says "front tyre" / "لإطار أمامي". The option "move that wheel to the rear non-steering axle" is now a real beginner's mistake, and the right answer (replace the tyre promptly) is unchanged in both languages.
4. Arabic fluid-level-checks q1 and service-schedules-logs q3 are shortened as asked. "رموز السوائل أو القطع" now matches the English "exact fluid or part codes" more closely than the old "مواصفات". The Arabic tyre-rotation and workshop-safety options were also rebalanced with the same meaning ("مع بقاء السهم للأمام" matches "arrow pointing forward").
5. `tests/unit/senior/30-lessons-automotive-1-2/` is deleted and listed in the log book.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
- For the final review: the renamed module now mixes tyres and hand tools with airbags and high voltage, so `auto-tyre-sidewall-and-pressure` and `auto-basic-hand-tools-fasteners` are sampled as dangerous, and their exercises have to avoid words like "open". This is safe and passes the checks. A cleaner design could later move the airbag and high-voltage lesson into its own module of 3 or more lessons (round 3's option b).
- The English right answers are still somewhat more often the shortest option (43/150, against about 25% by chance), but no single lesson gives the answer away any more. A later pass could even this out.
- Picture slots are not required in this round; the separate follow-up task adds them.

VERDICT: APPROVED

# Report: 21-academy-full, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 21-academy-full, round 2

## Result in one sentence
The fixer made all five required changes and every check passes, but the new gas rule no longer catches plural objects ("Light the burners", "Open the valves"), which round 1 caught, so the gas safety check is weaker than before and needs one narrow fix; I also fixed six Arabic wording slips the fix left.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Previous review | `git show origin/main:projects/sanad/tasks/21-academy-full/round-1/REVIEW.md` | 5 required changes |
| Fix diff | `git diff 98264e0 ec50db0` (12 files) | changes 1, 2, 4 and 5 made; change 3 answered below |
| Full GitHub run (given by the orchestrator) | Actions run 50578340352, "E2E (temporary)", ec50db0 merged with main | habit checks, typecheck, lint, unit tests (incl. the tester's fix-a2 tests with the 2 added cases), build, every browser test (WF_E2E=1, phone/tablet/desktop, English and Arabic, incl. academy-full.spec.ts): PASSED |
| Gas rule probe | plain `node` script with the round's English and Arabic gas regexes | "Turn the gas valve on", "Switch the gas heater on", "Turn on the gas heater", "Do not turn on the gas" (negation then handled by the shared matcher), "افتح صمام الغاز", "افتح المحبس الرئيسي للغاز", "ادير مقبض صمام الغاز" caught; "Start your observation at the gas meter", "the open meter cupboard beside the gas valve", "open the window and look at the heater", "افتح النافذه للتهويه ثم صور السخان من بعيد", "افتح الباب وانظر الى الغاز" not caught (correct). NOT caught but should be: "Light the burners", "Open the valves", "Turn the burners on" (see required change 1). Also missed, acceptable: "Turn the main gas supply valve on" (object 3 words away). |
| Content read | every changed string in practicals.json and messages/{en,ar}/academy.json, plus a search for leftovers | 6 slips, fixed by me (below) |
| Exercise safety hits, grouped by cause (round-1 required change 3) | content check over every lesson file in run 50578340352, after main's word-list fix | 32 warnings in 16 lessons, 0 errors; all 16 lessons were written before task 21, so they are warnings by design. List under Suggestions. |

Required changes from round 1:
1. Gas rule: object within two words in both languages; "turn/switch on X" and "turn/switch X on" caught; the tester's two failing tests pass; the two new cases were added. Done, but see required change 1 below (plurals).
2. Habit checks: practical and module-test types moved to `types-practicals.ts` (types.ts back to 681 lines); types.ts imports only a type from it, so there is no runtime import loop; the empty catch in ModuleTest.tsx has a `wf-ok:` reason. Done.
3. Safety hits list: given below, from the GitHub run (the fixer cannot edit REPORT.md).
4. practicals.json wording: every listed item done in both languages where asked (dashboard ignition on, stopcock reopened, flush before closing the angle valve, no ladder for the roof tank, labels behind the board cover, "licensed electrician", hot-wash cooling, marking points the photos or notes can prove, and the Arabic word fixes). Done; the blanket "قبلية/بعدية" and "مباشرة" replacements caused new slips, which I fixed.
5. Academy messages: "اجتيزت بالاختبار", "خُض اختبار الوحدة", the report-received message and the practicals description in both languages; e2e badge text updated. Done.

## Reviewer fixes
Reviewer fix commit: 51364c99909dc4337e1cd21a7428b9ea4da790b5
Only Arabic JSON strings in `content/academy/practicals.json` (6 lines); no code, key or list length changed, so the code checks cannot be affected (no test refers to these strings).
1. appl laundry rating plate, requiredPhotos: "صورة للوحة من الأمام مباشرة البيانات" (the replacement split "لوحة البيانات") -> "صورة للوحة البيانات من الأمام مباشرة".
2. appl-l1-preventive-fridge-seal-paper-test, title still said "جلد باب الثلاجة" (round 1 asked "throughout") -> "الحشية المطاطية لباب الثلاجة".
3. Same practical, requiredPhotos: "لالحشية" -> "للحشية".
4. agri-l2-irrigation-emitter-wet-pattern markingList[0]: the blanket replacement wrote "صور ما قبل التنظيف وما بعده" in a watering task (nothing is cleaned) -> "صور ما قبل التشغيل وما بعده".
5. agri-l1-crop-hand-tool-care markingList[1]: "يظهر التراب والصدأ أقل بوضوح" reads as "appear less clearly" -> "يظهر بوضوح أن التراب والصدأ أقل" (English: visibly reduced).
6. Same practical, requiredPhotos[1]: "أي مقبض أو حد تالف" still had "حد" -> "أي مقبض أو حافة قاطعة تالفة".

## Required changes
1. `src/modules/academy/content-check-practicals.ts`, `GAS_ACTION_EN_RE`: the fix added `\b` after `${GAS_OBJECT_EN}` in all three branches, so plural objects no longer count: "Light the burners", "Open the valves", "Turn the burners on" pass as observe-only, while round 1 caught them (MISTAKES-TO-AVOID already says a safety trigger must still fire on plural forms). In each of the three places write `${GAS_OBJECT_EN}(?:e?s)?\\b` (keeps "gas" from matching inside a longer word; "heaters", "valves", "burners", "flames", "regulators", "pilots" match). Arabic is unaffected (its object has no end boundary). Add to `tests/unit/senior/21-academy-full/fix-a2.test.ts` rejected cases "Light the burners on the hob." and "Turn the burners on before the photo." and an accepted case "Photograph the burners from a distance." Then run the full checks once, every browser test included (phone, tablet, desktop), on the work merged with main. Start from the reviewer fix branch `cloud/sanad/21-academy-full/r2/fix` (51364c9) so my wording fixes are kept.

## Suggestions
- Exercise safety hits from run 50578340352, grouped by cause (32 warnings in 16 lessons, 0 errors, all lessons from before task 21):
  - (a) parking/hand brake or steering named in safe car steps: auto-brake-wear-inspection, auto-dashboard-warning-lights, auto-steering-fluid-and-feel (Arabic also "أساس"), auto-tyre-inspection.
  - (b) engine parts named in a drawing exercise: auto-four-stroke-engine-basics.
  - (c) explain-only awareness lessons naming airbags/SRS/high voltage: auto-high-risk-systems-awareness, auto-air-cabin-filters ("SRS", "open the bonnet").
  - (d) Arabic "غلاية" (kettle) matched as a boiler: appl-rating-plate, appl-safe-isolation.
  - (e) car fuse box matched as the home electrical panel: auto-fuses-relays-basics.
  - (f) water heater, gas or pump named in look-only exercises: plumb-water-heater-types, plumb-fittings-threads-basics, plumb-pipe-materials, plumb-filter-pump-overview.
  - (g) "inside the tank"/"the well" matched as confined spaces for a toilet cistern or floor drain: plumb-toilet-anatomy-care, plumb-bathtub-floor-traps.
  - (d), (e) and (g) are word-list false alarms; the owner decides whether to narrow the word list for them. (a), (b), (c) and (f) are expected warnings for older lessons.
- elec-l2-isolation-warning-labels-photo: "كل رمز أو تعليمات" pairs "كل" with a plural; "كل رمز أو عبارة تحذير" would read better. Harmless.
- The gas rule still misses an object three or more words away ("Turn the main gas supply valve on"). Two words was the agreed limit; fine for now.
- Round-1 suggestions (migration order, question_refs default, unlimited module-test attempts before task 22's certificates, duplicated result in the POST response, legacy slug list) still stand.

## New mistakes to avoid
- A wording change made by find-and-replace across a content file must be reread in every place it landed: it can split a phrase ("للوحة من الأمام مباشرة البيانات") or carry the wrong meaning into another item ("before and after cleaning" in a watering task).
- When a regex is tightened (word boundary, distance limit), rerun the cases the old version caught, plurals included, so the fix does not quietly drop them.

Run usage: model=claude-opus-5-5 tokens_in=~180000 tokens_out=~12000 paid_by="Duet credit" minutes=15

VERDICT: CHANGES REQUIRED

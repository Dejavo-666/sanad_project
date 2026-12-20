# Report: 21-academy-full, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 21-academy-full, round 1

## Result in one sentence
The academy work is sound and every browser test passes, but the round fails on the gas wording check (2 tester tests), two habit checks, and about 30 wording mistakes in the practical tasks and academy messages (mostly Arabic), so it needs one fix.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Full GitHub run on the work merged with today's main (the safety word-list fix, mistakes gate and habit checks came in after this round started) | Actions run 50575093004 ("E2E (temporary)", branch cloud/sanad/21-academy-full/r1/e2e = 98264e0 + main ce0a094 + the temporary workflow file only), job log read with `gh api` | typecheck, lint, build passed; `npm run e2e` with every browser test (WF_E2E=1, phone/tablet/desktop, English and Arabic, incl. the new academy-full spec) passed; unit tests 2156 passed, 2 failed (the tester's fix-a2 gas tests); habit checks failed (2 items). RESULT: FAILED |
| Gas-check probe | node script running the round's gas regexes on the tester's sentences | confirms N1 ("Turn the gas valve on", "Switch the gas heater on" not caught) and N2 ("Start your observation at the gas meter", "the open meter cupboard beside the gas valve" wrongly caught): the verb is matched when a gas word appears anywhere later in the sentence |
| Content read | all 56 practicals in content/academy/practicals.json (English and Arabic) and every new string in messages/{en,ar}/academy.json | about 30 problems, listed in required change 4 and 5 |
| Code read | module test (module-test.ts, service-module-test.ts, route), approval and reports, loader trust keeping, content checks, critic budget option, components | no blocking problem; notes under Suggestions |
| Guard | PRECHECK.md | nothing flagged |
| MISTAKES-CHECK.md | not in this round | the round started (18 Dec 12:25 UTC) before the mistakes gate was merged, so it has none; I checked the list myself (below) |
| Live critic with a real key | not run | needs a key; the brief keeps running the critic out of scope |

Mistakes list spot-check: item 2 (two writers) is handled: the module-test POST uses `UPDATE ... WHERE submitted_at IS NULL` and course_finished is written once with `WHERE NOT EXISTS`. Item 1 (browser tests): academy-full.spec.ts uses test ids and roles, no reloads, fixed waits or retries. Item 4 (Arabic slips): not avoided, see change 4. Item 5 (fix every place): the gas regex fixes one phrasing and breaks another, see change 1. Quiz secrecy: the GET response has no `answer` or `explanation` (tested).

## Reviewer fixes
None.

## Required changes
1. `src/modules/academy/content-check-practicals.ts`, `GAS_ACTION_EN_RE` and `GAS_ACTION_AR_RE`: a gas verb counts whenever a gas word appears anywhere later in the sentence, and "turn/switch <object> on" is not caught. So "Turn the gas valve on" passes as observe-only (unsafe) and "Start your observation at the gas meter" fails (false alarm). Require the gas object within two words after the verb (both languages), and catch "turn/switch on <object>" and "turn/switch <object> on". The tester's two failing tests in `tests/unit/senior/21-academy-full/fix-a2.test.ts` must pass; add "Turn on the gas heater" (reject) and an Arabic sentence where "افتح" is far from the gas word (accept).
2. Habit checks (main's checks, run on the merged work): `src/modules/academy/types.ts` grew from 608 to 760 lines: move the practical-task and module-test types (from `PracticalLocalizedList` to the end) into their own file and import them from there (no re-export from types.ts, to avoid an import loop). `src/modules/academy/components/ModuleTest.tsx:126`: the empty catch needs a real `wf-ok:` reason (the error body had no JSON; the localized fallback message is shown).
3. Brief, builder note 1: REPORT.md must list every exercise safety hit grouped by cause. The last report does not (attempt 2 replaced it). The fixer cannot change REPORT.md, so the next review gives this list from a GitHub run of the content check.
4. `content/academy/practicals.json`, wording (Arabic unless marked):
   - auto-l1-chassis-fastener-tool-match description: "مبرغمة" is not a word; use "مثبّت".
   - auto-l2-electrical-fuse-map-photo instructions[1]: "مرحة" -> "مروحة".
   - appl-l2-cooling-fridge-defrost-drain-clean: title "سلك ... مصارف" is dialect and plural; description "القطران" means tar and "وأزل" is the wrong form. Rewrite both; English: "check that the drip water reaches its collection tray".
   - appl-l2-laundry-drain-filter-clean description "وأأنظف" -> "وأنظّف"; instructions[0] (both languages): wait for the water to cool after a hot wash.
   - elec-l2-triage-worn-cord-record description: "تهترئ ... ضرر حراري ملتوٍ" -> "اهتراء أو التواء أو أثر حرارة"; English "twisted heat damage" -> "kinks, heat damage"; markingList.en[0] "safe concern" -> "safety concern".
   - plumb-l1-toilets-showerhead-hose-check "ووصليته" -> "ووصلتَيه"; agri-l2-plant-health-leaf-scout-record "مبقعّة" -> "مبقّعة"; elec-l2-isolation-warning-labels-photo "تعليم" -> "تعليمات".
   - agri-l1-crop-hand-tool-care: "افرش" (spread) -> remove with a brush; "الحدود/حد قطع" (borders) -> "الحواف القاطعة"; "المقصات" -> "مقص التقليم"; markingList[1] "أقل وضوحًا" says the opposite.
   - appl-l2-laundry-levelling-vibration-check "رجل طائرة" (literal) -> a foot that does not touch the floor; appl-l2-cooling-ac-filter-clean-photo "الستائر الهوائية" (air curtains) -> "شفرات توجيه الهواء".
   - auto-l2-drivetrain-tyre-rotation-record: "تبديل الإطارات" reads as replacing the tyres; use "تدوير الإطارات".
   - auto-l2-brakes-cooling-tread-depth-photo markingList[1] grammar; agri-l2-irrigation-emitter-wet-pattern instructions[1] "أول نقاطة ووسطها وآخرها" -> "النقاطة الأولى والوسطى والأخيرة".
   - elec-l2-triage-tripped-breaker-story: "توقف" for tripped -> "فصل"; "ليست من مسؤوليتي" -> not something I attempt myself.
   - plumb-l2-valves-angle-valve-operation: markingList[1] leaves out "shown"; instructions[1] (both) has nothing refilling: flush once first.
   - elec-l1-safety-hazards-photo-record: "وصلات محمّلة" -> overloaded multi-plug adapters; "adult or electrician" (the learner is an adult) -> a licensed electrician (instruction and marking list, both languages).
   - appl-l1-preventive-fridge-seal-paper-test: "جلد الباب" is dialect -> "الحشية المطاطية للباب" throughout.
   - agri-l1-crop-seedbed-prep-plan markingList[3] "spacing words" makes no sense (both languages); "مذراة" -> "شوكة الحديقة".
   - auto-l1-basics-dashboard-warning-survey instructions[0] (both): with the engine and ignition off no warning lights show; turn the ignition on without starting the engine.
   - plumb-l1-home-water-stopcock-photo instructions[2] (both): the learner closes the main valve but is never told to open it again.
   - plumb-l2-valves-roof-tank-float-record: description says "ladder", instructions say ground or window; no ladder. The float arm shows only if it can be seen without opening the lid.
   - plumb-l2-gas-heater-clearance-record instructions[2] "ask an adult" -> another household member (both).
   - agri-l2-irrigation-filter-flush-record description: "close the pump" -> switch off the pump.
   - elec-l1-circuits-breaker-map-record and elec-l2-isolation-rcd-button-read instructions[0]: add what to do when the labels are behind the cover (photograph the closed board only and say so).
   - plumb-l1-everyday-trap-inspection English "a slow smell" -> "a faint smell".
   - Marking points no required photo can prove: plumb-l1-everyday-aerator-clean-record[0], plumb-l2-faucets-mixer-cartridge-inspect[0] (valves "shown closed") -> the notes say so; auto-l2-servicing-air-filter-inspection[0] (filter photographed "after closing").
   - Literal Arabic in several practicals: "صورة قبلية/بعدية" -> "صورة قبل التنظيف/بعد التنظيف"; "صوّر ... مباشرة" for "straight on" reads as "immediately" -> "من الأمام مباشرة"; "مرجع الطراز" -> "رقم الطراز".
5. `messages/{en,ar}/academy.json`: "متجاوز بالاختبار" (both places) is awkward for a module (feminine) -> "اجتيزت بالاختبار", and the module test title, description and passed text to match; "اجتز اختبار الوحدة" says "pass", the English says "take" -> "خُض اختبار الوحدة"; reportMistakeSent "أُرسل الدرس للمراجعة" says the lesson was sent -> the report arrived and a reviewer will check the lesson; practicalsDescription "Hands-on tasks" is wrong for the observe-only electrical and gas practicals -> real tasks you can do and photograph at home (both languages). Update the Arabic badge text in tests/e2e/academy-full.spec.ts with it.

After the fix: run the full checks once, every browser test included (phone, tablet, desktop), on the work merged with main.

## Suggestions
- `db/migrations/0021_academy_full.sql` re-creates `reports_target_type_check`, which `0029_fix_library.sql` then replaces, so `0064_academy_full_reports.sql` sets it again. One migration numbered after 0063 would have been clearer; harmless now.
- `course_tests.question_refs` defaults to `'[]'` in SQL but `{}` in the Drizzle schema; every insert sets it, so no effect today.
- A learner can open new module tests without limit, and each result shows the right answers, so a later attempt can be passed from earlier results. Fine for practice; worth a note before task 22 uses "tested out" for certificates.
- `POST /api/courses/[id]/test` returns the result twice (`{...result, result}`).
- `LEGACY_EXERCISE_SAFETY_SLUGS` names all 64 lessons written before this task, so a lesson rewritten later stays a warning. The owner still has to decide how these are handled (brief, builder note 1).

## New mistakes to avoid
- A word rule that matches a verb when the object appears anywhere later in the sentence flags safe text ("start your observation at the gas meter") and misses other word orders ("turn the valve on"): require the object within a few words of the verb, test both word orders, and test safe sentences too.
- Practical tasks must undo every change they ask for (a closed main valve is opened again) and every marking point must be something the required photos or notes can show.

Run usage: model=claude-opus-5-5 tokens_in=~1600000 tokens_out=~30000 paid_by="Duet credit" minutes=45

VERDICT: CHANGES REQUIRED

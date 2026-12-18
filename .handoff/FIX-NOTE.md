Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
The academy becomes complete around the lessons that tasks 30-58 write: interactive diagrams and step ordering, module tests and "test out", practical tasks, recommendations, reports and approval, and the final content checks using the real claim scanner and safety rules. Lessons are **not** written by the app when a learner opens them, and there is no paid content run (owner's decisions, 14 December 2026). The lesson format, folders, loader and first checks already exist from task 59.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/content/academy/practicals.json
- projects/sanad/product/db/migrations/0021_academy_full.sql
- projects/sanad/product/db/migrations/0064_academy_full_reports.sql
- projects/sanad/product/messages/ar/academy.json
- projects/sanad/product/messages/en/academy.json
- projects/sanad/product/scripts/academy/critic.ts
- projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/academy/page.tsx
- projects/sanad/product/src/app/api/courses/[id]/test/route.ts
- projects/sanad/product/src/app/api/lessons/[id]/report/route.ts
- projects/sanad/product/src/app/api/reports/route.ts
- projects/sanad/product/src/db/schema/community.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/learning.ts
- projects/sanad/product/src/modules/academy/components/CourseCard.tsx
- projects/sanad/product/src/modules/academy/components/InteractiveDiagram.tsx
- projects/sanad/product/src/modules/academy/components/LessonBody.tsx
- projects/sanad/product/src/modules/academy/components/LessonReader.tsx
- projects/sanad/product/src/modules/academy/components/LessonReportForm.tsx
- projects/sanad/product/src/modules/academy/components/ModuleTest.tsx
- projects/sanad/product/src/modules/academy/components/OrderPractice.tsx
- projects/sanad/product/src/modules/academy/content-checks.ts
- projects/sanad/product/src/modules/academy/critic.ts
- projects/sanad/product/src/modules/academy/loader.ts
- projects/sanad/product/src/modules/academy/module-test.ts
- projects/sanad/product/src/modules/academy/practice.ts
- projects/sanad/product/src/modules/academy/service.ts
- projects/sanad/product/src/modules/academy/types.ts
- projects/sanad/product/src/modules/visuals/components/Diagram.tsx
- projects/sanad/product/src/server/ai/index.ts
- projects/sanad/product/src/server/ai/types.ts
- projects/sanad/product/tests/e2e/academy-full.spec.ts
- projects/sanad/product/tests/e2e/academy.spec.ts
- projects/sanad/product/tests/fixtures/ai/academy.critic.json
- projects/sanad/product/tests/fixtures/ai/critic.findings.json
- projects/sanad/product/tests/fixtures/ai/critic.quiz.json
- projects/sanad/product/tests/unit/academy/content.test.ts
- projects/sanad/product/tests/unit/academy/full-critic.test.ts
- projects/sanad/product/tests/unit/academy/full-service.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose marking list asks for hands-on work (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:287:23): AssertionError: expected true to be false // Object.is equality
F2. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects an electrical practical whose required photo asks for hands-on work (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:310:23): AssertionError: expected true to be false // Object.is equality
F3. test: tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts > senior academy final content checks edge cases > rejects a gas practical that tells the learner to open the gas valve (at tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts:334:23): AssertionError: expected true to be false // Object.is equality
F4. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches quotes across Arabic alef, taa marbuta, yaa and alef maqsura forms (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:29:9): AssertionError: اغلق محبس الماء الرئيسي قبل فحص الانبوب should match أغلق محبس الماء الرئيسي قبل فحص الأنبوب.: expected false to be true // Object.is equality
F5. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote when a decimal comma and a decimal point differ (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:37:7): AssertionError: expected false to be true // Object.is equality
F6. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a straight inch mark against a double prime in the lesson (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:46:7): AssertionError: expected false to be true // Object.is equality
F7. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > matches a quote with a Latin x against a multiplication sign in the lesson (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:53:7): AssertionError: expected false to be true // Object.is equality
F8. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > joins words hyphenated at a line end when checking a quote (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:62:7): AssertionError: expected false to be true // Object.is equality
F9. test: tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts > senior academy critic quote normalisation > normalises critic text the same way as the claim scanner (at tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts:66:62): AssertionError: expected 'أغلق الأسطوانة على الحافة' to be 'اغلق الاسطوانه علي الحافه' // Object.is equality
F10. test: tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > gives every diagram part button and note panel a unique DOM id even when ids sanitize alike (at tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:183:31): AssertionError: expected 9 to be 10 // Object.is equality
F11. test: tests/unit/senior/21-academy-full/practice-ui.edge.test.ts > senior academy interactive lesson components > uses the send-report message on the lesson report submit button (at tests/unit/senior/21-academy-full/practice-ui.edge.test.ts:278:34): AssertionError: en: expected 'Report a mistake' to be 'Send report' // Object.is equality

From the senior tester (T = tester finding; its tests are in its folder):
T1. | medium | Critic quote checking does not use the claim scanner's normalisation (`normalizeForComparison` in `src/modules/claims/numbers.ts`). It misses Arabic alef/hamza, taa marbuta/haa, yaa/alef maqsura folding, decimal commas, curly/prime quotes, multiplication signs, and words hyphenated across line ends. Valid findings are therefore dropped as "quote not found". | Quote `اغلق محبس الماء الرئيسي قبل فحص الانبوب` against lesson `أغلق محبس الماء الرئيسي قبل فحص الأنبوب.`; quote `اضبط الخلوص على 2.5 مم` against `اضبط الخلوص على 2,5 مم`; quote `Fit a 3/4" pipe and seal the joint` against `Fit a 3/4″ pipe and seal the joint.`; quote `Use an M8x1.25 bolt here` against `Use an M8×1.25 bolt here.`; quote `check the tightening of every bolt` against `After the repair, check the tight-\nening of every bolt.`; also `normalizeCriticText('أغلق الأسطوانة على الحافة')` returns unchanged Arabic letters instead of `اغلق الاسطوانه علي الحافه`. | Brief step 3 and builder note 6 require quotes to be compared after the same normalisation as the claim scanner, Arabic included, so a real quote with these equivalent forms must be kept (and `normalizeCriticText` must match `normalizeForComparison`). | tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts: "matches quotes across Arabic alef, taa marbuta, yaa and alef maqsura forms", "matches a quote when a decimal comma and a decimal point differ", "matches a quote with a straight inch mark against a double prime in the lesson", "matches a quote with a Latin x against a multiplication sign in the lesson", "joins words hyphenated at a line end when checking a quote", "normalises critic text the same way as the claim scanner" |
T2. | medium | The electrical/gas practical observe-and-record check only scans title, description and instructions, so hands-on text in a practical's marking list or required-photo list passes the final content checks. | Electrical practicals fixture with `markingList.en[0] = "The learner removes the breaker cover and replaces the fuse."`, or `requiredPhotos.en[0] = "A photo of you removing the fuse from the breaker."`; `checkAcademyContent` returns `ok: true`. | Brief step 7 / builder note 7: in an electrical or gas module the practical must be observe-and-record only, so a hands-on marking point or required photo must fail with the observe-and-record error. | tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts: "rejects an electrical practical whose marking list asks for hands-on work", "rejects an electrical practical whose required photo asks for hands-on work" |
T3. | medium | The gas/electrical practical observe check relies only on `textHasProfessionalOnlyHandsOn`, which does not recognise gas-specific dangerous actions such as opening a gas valve or lighting a pilot burner in instructions. | Plumbing level 2 gas module `plumb-l2-gas-water-heaters` with a practical whose `instructions.en[0] = "Open the gas valve and light the pilot burner."`; `checkAcademyContent` returns `ok: true`. | Brief step 7 / builder note 7: the practical is observe-and-record only in any gas module; opening the gas valve and lighting the burner must be rejected. | tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts: "rejects a gas practical that tells the learner to open the gas valve" |
T4. | low | `InteractiveDiagram` builds note-panel and `aria-controls` ids by replacing every non-ASCII-alphanumeric part id character with `-`. Two distinct valid diagram ids that sanitize to the same string produce duplicate DOM ids and ambiguous `aria-controls` associations. | Valid flow diagram nodes with ids `a:b` and `a-b`, rendered by `InteractiveDiagram`; HTML has 10 `id` attributes but only 9 unique ids (both panels get `...-note-a-b`). | Each diagram part button and note panel must have a unique DOM id (standard HTML/ARIA; the brief requires one real button per part with `aria-expanded`/panel notes). | tests/unit/senior/21-academy-full/practice-ui.edge.test.ts: "gives every diagram part button and note panel a unique DOM id even when ids sanitize alike" |
T5. | low | The lesson report submit button renders the heading message (`reportMistake`) instead of the existing submit message (`reportMistakeSubmit`), so both languages show a repeated "Report a mistake" label and the "Send report"/"إرسال البلاغ" translation is unused. | Render `LessonReportForm` in English or Arabic; the `lesson-report-submit` button text is `Report a mistake` (English) / `الإبلاغ عن خطأ` (Arabic). | Both new visible strings should use their messages in both languages (brief step 7 / messages), i.e. the submit button uses `reportMistakeSubmit`. | tests/unit/senior/21-academy-full/practice-ui.edge.test.ts: "uses the send-report message on the lesson report submit button" |
T6. | low | Arabic practical marking list contains a stray duplicated verb: `"وُضع وُصف موضع المقبض المغلق."` (practical `plumb-l2-valves-angle-valve-operation`). | `content/academy/practicals.json`, `plumb-l2-valves-angle-valve-operation`, `markingList.ar[0]`. | Natural Modern Standard Arabic with no stray duplicated verb (brief step 7: Arabic written naturally). | — (direct content observation; no automated test) |
T7. | low | The new `src/modules/academy/critic.ts` is 804 lines and mixes prompt builders, normalisation, lesson discovery, AI running/budgeting and markdown rendering; `service.ts` (2234 lines) and `content-checks.ts` (1155 lines) also remain very large multi-job files. | Static source review. | Worker rules step 14 / tester step 8: keep files small and focused and split a file that grows past a few hundred lines into parts with one job each. | — (static review; no automated test) |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests.
   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says "Still running"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.

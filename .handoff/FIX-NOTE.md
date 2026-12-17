Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
When the AI has written a detailed fix for someone's exact problem, a copy without any personal details is saved in a shared library. When the same problem comes up again, for anyone, the saved fix is used first and fitted to the new case, then checked exactly like a new guide. Fixes that worked rise; fixes that did not help drop and go to review. (Owner's decision, 14 December 2026.) The user's own earlier records (task 18, "You repaired this before") still come first and stay separate.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/db/migrations/0029_fix_library.sql
- projects/sanad/product/messages/ar/fixes.json
- projects/sanad/product/messages/en/fixes.json
- projects/sanad/product/src/app/[locale]/(app)/fixes/[id]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
- projects/sanad/product/src/app/api/fixes/[id]/report/route.ts
- projects/sanad/product/src/app/api/fixes/[id]/route.ts
- projects/sanad/product/src/app/api/fixes/settings/route.ts
- projects/sanad/product/src/db/client.ts
- projects/sanad/product/src/db/schema/accounts.ts
- projects/sanad/product/src/db/schema/community.ts
- projects/sanad/product/src/db/schema/fixes.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
- projects/sanad/product/src/modules/accounts/export-registry.ts
- projects/sanad/product/src/modules/accounts/service.ts
- projects/sanad/product/src/modules/accounts/types.ts
- projects/sanad/product/src/modules/fixes/adapt.ts
- projects/sanad/product/src/modules/fixes/capture.ts
- projects/sanad/product/src/modules/fixes/components/FixView.tsx
- projects/sanad/product/src/modules/fixes/components/ReusedBadge.tsx
- projects/sanad/product/src/modules/fixes/components/ShareFixesSetting.tsx
- projects/sanad/product/src/modules/fixes/find.ts
- projects/sanad/product/src/modules/fixes/jobs.ts
- projects/sanad/product/src/modules/fixes/outcomes.ts
- projects/sanad/product/src/modules/fixes/prompts.ts
- projects/sanad/product/src/modules/fixes/register.ts
- projects/sanad/product/src/modules/fixes/service.ts
- projects/sanad/product/src/modules/fixes/types.ts
- projects/sanad/product/src/modules/fixes/user-data.ts
- projects/sanad/product/src/modules/guides/components/slots/GuideNotice.tsx
- projects/sanad/product/src/modules/guides/reuse.ts
- projects/sanad/product/src/modules/guides/service.ts
- projects/sanad/product/src/modules/records/service.ts
- projects/sanad/product/src/server/auth.ts
- projects/sanad/product/tests/e2e/fixes.spec.ts
- projects/sanad/product/tests/fixtures/ai/fixes.adapt.json
- projects/sanad/product/tests/fixtures/ai/fixes.key.json
- projects/sanad/product/tests/fixtures/ai/fixes.privacy.json
- projects/sanad/product/tests/unit/db/migrations.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > removes local phone numbers written in Arabic-Indic and Persian digits (at tests/unit/senior/29-fix-library/capture.edge.test.ts:113:30): AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain '٠٧٩١٢٣٤٥٦٧'
F2. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > does not mask a measured value inside a longer Arabic-Indic or Persian number (at tests/unit/senior/29-fix-library/capture.edge.test.ts:172:18): AssertionError: expected 'طول اللوح ١{{check}} واللوح الثاني ۱{…' to contain '١٤٥ سم'
F3. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > does not copy a single-digit fact value into the shared fix (at tests/unit/senior/29-fix-library/capture.edge.test.ts:201:22): AssertionError: expected 'The cap uses screw 7.' not to match //b7/b/
F4. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > masks an Arabic-Indic fact value written with Latin digits in the guide (at tests/unit/senior/29-fix-library/capture.edge.test.ts:233:22): AssertionError: expected 'The valve needs 25 turns.' not to contain '25'
F5. test: tests/unit/senior/29-fix-library/capture.edge.test.ts > senior fix library capture edge cases > removes a bare disallowed domain link without a scheme or www prefix (at tests/unit/senior/29-fix-library/capture.edge.test.ts:248:46): AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain 'evil.example'
F6. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in taa marbuta and haa (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:101:23): AssertionError: expected null not to be null
F7. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic product type differs only in harakat (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:127:23): AssertionError: expected null not to be null
F8. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_type when the Arabic manufacturer differs only in alef forms (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:153:23): AssertionError: expected null not to be null
F9. test: tests/unit/senior/29-fix-library/find-adapt.edge.test.ts > senior fix library find and adapt edge cases > finds same_model when the description contains a zero-width space inside a word (at tests/unit/senior/29-fix-library/find-adapt.edge.test.ts:172:19): AssertionError: expected null to match object { …(2) }
F10. test: tests/unit/senior/29-fix-library/service.edge.test.ts > senior fix library service and exposure edge cases > shows the first-guide sharing notice on the earliest ready guide when two guides exist (at tests/unit/senior/29-fix-library/service.edge.test.ts:231:7): AssertionError: expected false to be true // Object.is equality

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | Capture keeps local phone numbers written with Arabic-Indic or Persian digits; the phone stripper only accepts an ASCII `0`, `+` or `00` prefix or ASCII separators. | `overview.goal = "اتصل بي على ٠٧٩١٢٣٤٥٦٧ أو ۰۷۹۱۲۳۴۵۶۷ قبل الزيارة."` (the two phones are 10 Arabic-Indic/Persian digits) | Both phone numbers are removed from the captured fix (brief step 2: phone numbers are removed; edge cases: Arabic-Indic and Persian digits). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "removes local phone numbers written in Arabic-Indic and Persian digits" |
T2. | medium | Measurement masking matches the measured digits inside a longer Arabic-Indic/Persian number and corrupts the guide copy. Observed output: `طول اللوح ١{{check}} واللوح الثاني ۱{{check}}.` | measurement value `45`, unit `cm`; `overview.goal = "طول اللوح ١٤٥ سم واللوح الثاني ۱۴۵ سم."` | `١٤٥ سم` and `۱۴۵ سم` stay intact because `45` is inside a longer number (edge cases: "A number inside a longer one: 25 must not match 125 ..."). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "does not mask a measured value inside a longer Arabic-Indic or Persian number" |
T3. | medium | A single-character fact value is not copied into `{{need:...}}` but is still left verbatim in the guide text; `cleanTextWithSensitive` skips fact values shorter than 2 characters. | fact value `"7"`; `overview.goal = "The cap uses screw 7."` | The fact value is masked too; no fact value may travel in the shared copy (brief step 2: "no fact values, quotes or document ids are copied"). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "does not copy a single-digit fact value into the shared fix" |
T4. | medium | A fact value stored with Arabic-Indic digits is matched only as that exact Arabic string, not as an equivalent Latin-digit value in the guide text. | fact value `"٢٥"`; `overview.goal = "The valve needs 25 turns."` | The value is masked in any digit form (brief step 2: no fact values copied; edge cases: fold Arabic-Indic/Persian digits). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "masks an Arabic-Indic fact value written with Latin digits in the guide" |
T5. | medium | A disallowed link written as a bare domain/path without a scheme or `www.` is kept in the captured fix. | `overview.goal = "See evil.example/private for the photo."` | The disallowed link is removed (brief step 2: links other than to domains in `manufacturer_domains` are removed). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "removes a bare disallowed domain link without a scheme or www prefix" |
T6. | medium | `findReusableFix` returns no candidate when the product type differs only by Arabic taa marbuta/ة vs haa/ه; `normalizeFixProductType` does not fold them. | Active fix: `productType = "حنفية مطبخ"`, `model_key = null`, `manufacturer = "أكوا"`, Arabic leak fault; project confirmed product `itemType = "حنفيه مطبخ"`, same manufacturer, Arabic leak goal. | Returns `same_type` (brief step 3: label same_type when product type and manufacturer match; edge cases: taa marbuta and haa). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_type when the Arabic product type differs only in taa marbuta and haa" |
T7. | medium | `findReusableFix` returns no candidate when the product type differs only by Arabic diacritics (harakat); the normalization turns marks into spaces inside the word. | Active fix: `productType = "حَنَفِيَّة مَطْبَخ"`, `model_key = null`; project confirmed product `itemType = "حنفية مطبخ"`, same manufacturer, Arabic leak goal. | Returns `same_type` (brief step 3: product type matches; edge cases: strip harakat before matching). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_type when the Arabic product type differs only in harakat" |
T8. | medium | `findReusableFix` returns no candidate when the manufacturer differs only by Arabic alef forms; `normalizeFixManufacturer` does not fold أ/إ/آ/ا. | Active fix: `productType = "حنفية مطبخ"`, `manufacturer = "أكوا"`, `model_key = "aq100"`; project `itemType = "حنفية مطبخ"`, `manufacturer = "اكوا"`, model `"AQ-200"`, Arabic leak goal. | Returns `same_type` (brief step 3: same product type and manufacturer; edge cases: alef forms). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_type when the Arabic manufacturer differs only in alef forms" |
T9. | medium | A zero-width space inside a word defeats semantic matching, so the same leak on the same model is not found. | Fix `model_key = "wan28281gb"`, English kitchen mixer tap leak; project goal `"The kitchen mixer tap is lea\u200bking at the spout base."`, same model. | Returns `same_model` after stripping invisible/zero-width marks (edge cases: strip zero-width spaces before matching; brief: same tap leak in other words finds same_model). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_model when the description contains a zero-width space inside a word" |
T10. | medium | The first-guide sharing notice is suppressed for every project when a user has two ready-guide projects, even for the earliest guide. `shouldShowFirstGuideShareNotice` returns true only when the user has exactly one ready-guide project. | Same user with two ready guides: first project guide created `2026-01-01`, second project guide created `2026-02-01`; check notice for the first project. | The earliest ready guide shows the notice once (brief step 7: "the first guide a user gets also shows this once, with a link to the setting"). | tests/unit/senior/29-fix-library/service.edge.test.ts: "shows the first-guide sharing notice on the earliest ready guide when two guides exist" |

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

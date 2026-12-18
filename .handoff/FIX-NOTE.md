Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 3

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
F1. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > removes a phone number written with full-width digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:76:50): AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain '０７９１２３４５６７'
F2. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > masks a fact value written with full-width digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:104:22): AssertionError: expected 'The valve needs ２５ turns.' not to contain '２５'
F3. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > masks a measurement written with full-width digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:130:22): AssertionError: expected 'The board is ４５ cm long.' not to contain '４５'
F4. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not replace a measurement value that is part of a longer decimal number (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:156:18): AssertionError: expected 'The board is {{check}} cm long.' to contain '45.4 cm'
F5. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not replace a measurement value that is part of a longer decimal number in Arabic digits (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:186:18): AssertionError: expected 'طول اللوح {{check}} سم.' to contain '٤٥٫٤ سم'
F6. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not mask a fact value inside a longer decimal number (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:214:18): AssertionError: expected 'The valve needs {{check}}.4 turns.' to contain '25.4 turns'
F7. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not save a fix when the privacy model returns an object with no quote fields (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:228:55): AssertionError: expected [ { …(23) } ] to deeply equal []
F8. test: tests/unit/senior/29-fix-library/fresh-capture.test.ts > senior fix library fresh capture checks > does not copy a short fact quote into the shared fix (at tests/unit/senior/29-fix-library/fresh-capture.test.ts:256:22): AssertionError: expected 'Ask Ali to hold the cap and turn scre…' not to contain 'Ali'
F9. test: tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts > senior fix library fresh find, adapt and outcome checks > does not reuse a leaking-tap fix for a stiff handle described as not leaking (at tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts:94:51): AssertionError: expected { …(3) } to be null

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | The privacy model response `{}` passes the permissive `fixPrivacyOutputSchema` (all fields optional) and capture saves the fix without privacy removal, keeping a personal name in the shared library. | Script `fixes.privacy` returns `{}`; `content.overview.goal = "Ask Layla Mansour about the leaking tap."` => fix row is saved with `Layla Mansour` still in it. Fails. | No fix is saved: the privacy call did not return the required `quotes` field and must be treated as a failed/malformed call (brief step 2: "If the call fails, the fix is not saved"; edge cases: AI answers with missing fields). | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "does not save a fix when the privacy model returns an object with no quote fields" |
T2. | high | Fact quotes shorter than 4 characters are filtered out of `factQuotes`, so a short personal name quote from a document is copied into the shared fix. | Fact `quote: "Ali"` (3 chars), value `"7"`; `content.overview.goal = "Ask Ali to hold the cap and turn screw 7."` => saved goal is `"Ask Ali to hold the cap and turn screw {{check}}."` Fails. | `Ali` is removed: brief step 2 says "no fact values, quotes or document ids are copied" (the brief sets no 4-character minimum). | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "does not copy a short fact quote into the shared fix" |
T3. | high | `stripEmailsAndPhones` only accepts ASCII, Arabic-Indic and Persian digits, not full-width look-alike digits; a phone number written in full-width digits survives capture. | `content.overview.goal = "Call ０７９１２３４５６７ before the visit."` => saved copy still contains `０７９１２３４５６７`. Fails. | Phone number removed: brief step 2 removes phone numbers; edge cases: "Unicode look-alikes: NFKC forms, full-width digits". | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "removes a phone number written with full-width digits" |
T4. | medium | `cleanTextWithSensitive` matches fact values only in ASCII/Arabic-Indic/Persian digit classes, not full-width digits; the same numeric fact value written in full-width digits survives. | Fact value `"25"`; `content.overview.goal = "The valve needs ２５ turns."` => saved goal still contains `２５`. Fails. | Value masked: brief step 2 ("no fact values ... copied"); edge cases: NFKC/full-width digits are the same number. | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "masks a fact value written with full-width digits" |
T5. | medium | `maskMeasurementText` digit patterns do not accept full-width digits; the user's measurement written in full-width digits is not masked. | Measurement value `45`, unit `cm`; `content.overview.goal = "The board is ４５ cm long."` => saved goal still contains `４５`. Fails. | Value masked: brief step 2 ("a user's measured sizes never travel"); edge cases: full-width digits are the same number. | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "masks a measurement written with full-width digits" |
T6. | medium | The measurement masking patterns match a shorter measurement value inside a longer decimal number, corrupting the copied guide text. | Measurement value `45`, unit `cm`; `content.overview.goal = "The board is 45.4 cm long."` => saved goal becomes `"The board is {{check}} cm long."` Fails. | `45.4 cm` stays intact: edge cases ("A number inside a longer one: 25 must not match ... 25.4"). | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "does not replace a measurement value that is part of a longer decimal number" |
T7. | medium | The same decimal-boundary bug also corrupts Arabic-Indic decimal values. | Measurement value `45`, unit `cm`; `content.overview.goal = "طول اللوح ٤٥٫٤ سم."` => saved goal becomes `"طول اللوح {{check}} سم."` Fails. | `٤٥٫٤ سم` stays intact: edge cases (Arabic decimal separator, number inside a longer number). | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "does not replace a measurement value that is part of a longer decimal number in Arabic digits" |
T8. | medium | Fact value masking only checks digit boundaries and treats `.` as a boundary, so a fact value matches the integer prefix of a longer decimal number. | Fact value `"25"`; `content.overview.goal = "The valve needs 25.4 turns."` => saved goal becomes `"The valve needs {{check}}.4 turns."` Fails. | `25.4 turns` stays intact: edge cases ("25" must not match "25.4"). | tests/unit/senior/29-fix-library/fresh-capture.test.ts: "does not mask a fact value inside a longer decimal number" |
T9. | medium | Concept matching ignores negation: a project explicitly saying the tap is not leaking, with a different fault (stiff handle), still matches the saved leaking-tap fix on the same model. | Active fix model_key `wan28281gb`, leak fault; project same model, goal `"The kitchen mixer tap is not leaking. The handle is stiff and hard to turn."` => returns `{ label: "same_model", score: 0.85 }`. Fails. | Returns `null`: brief step 3/find rules and "Done when" ("a different fault on the same model does not"). | tests/unit/senior/29-fix-library/fresh-find-outcomes.test.ts: "does not reuse a leaking-tap fix for a stiff handle described as not leaking" |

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

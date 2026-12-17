# Senior tester findings, sanad/29-fix-library, round 1

## Summary
The shared fix library is largely complete and well integrated: capture, sanitization, reuse, adaptation, outcomes, sharing settings, routes, export and authorization all pass the bulk of the 43 tests I wrote. Ten focused tests fail in the last wf-check run (run 2), showing real privacy leaks for Arabic-Indic/Persian phone numbers, some fact values and bare domain links, a measurement-masking corruption, missing Arabic/zero-width normalization in fix finding, and a missed first-guide sharing notice when two guides already exist.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | high | Capture keeps local phone numbers written with Arabic-Indic or Persian digits; the phone stripper only accepts an ASCII `0`, `+` or `00` prefix or ASCII separators. | `overview.goal = "اتصل بي على ٠٧٩١٢٣٤٥٦٧ أو ۰۷۹۱۲۳۴۵۶۷ قبل الزيارة."` (the two phones are 10 Arabic-Indic/Persian digits) | Both phone numbers are removed from the captured fix (brief step 2: phone numbers are removed; edge cases: Arabic-Indic and Persian digits). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "removes local phone numbers written in Arabic-Indic and Persian digits" |
| 2 | medium | Measurement masking matches the measured digits inside a longer Arabic-Indic/Persian number and corrupts the guide copy. Observed output: `طول اللوح ١{{check}} واللوح الثاني ۱{{check}}.` | measurement value `45`, unit `cm`; `overview.goal = "طول اللوح ١٤٥ سم واللوح الثاني ۱۴۵ سم."` | `١٤٥ سم` and `۱۴۵ سم` stay intact because `45` is inside a longer number (edge cases: "A number inside a longer one: 25 must not match 125 ..."). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "does not mask a measured value inside a longer Arabic-Indic or Persian number" |
| 3 | medium | A single-character fact value is not copied into `{{need:...}}` but is still left verbatim in the guide text; `cleanTextWithSensitive` skips fact values shorter than 2 characters. | fact value `"7"`; `overview.goal = "The cap uses screw 7."` | The fact value is masked too; no fact value may travel in the shared copy (brief step 2: "no fact values, quotes or document ids are copied"). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "does not copy a single-digit fact value into the shared fix" |
| 4 | medium | A fact value stored with Arabic-Indic digits is matched only as that exact Arabic string, not as an equivalent Latin-digit value in the guide text. | fact value `"٢٥"`; `overview.goal = "The valve needs 25 turns."` | The value is masked in any digit form (brief step 2: no fact values copied; edge cases: fold Arabic-Indic/Persian digits). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "masks an Arabic-Indic fact value written with Latin digits in the guide" |
| 5 | medium | A disallowed link written as a bare domain/path without a scheme or `www.` is kept in the captured fix. | `overview.goal = "See evil.example/private for the photo."` | The disallowed link is removed (brief step 2: links other than to domains in `manufacturer_domains` are removed). | tests/unit/senior/29-fix-library/capture.edge.test.ts: "removes a bare disallowed domain link without a scheme or www prefix" |
| 6 | medium | `findReusableFix` returns no candidate when the product type differs only by Arabic taa marbuta/ة vs haa/ه; `normalizeFixProductType` does not fold them. | Active fix: `productType = "حنفية مطبخ"`, `model_key = null`, `manufacturer = "أكوا"`, Arabic leak fault; project confirmed product `itemType = "حنفيه مطبخ"`, same manufacturer, Arabic leak goal. | Returns `same_type` (brief step 3: label same_type when product type and manufacturer match; edge cases: taa marbuta and haa). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_type when the Arabic product type differs only in taa marbuta and haa" |
| 7 | medium | `findReusableFix` returns no candidate when the product type differs only by Arabic diacritics (harakat); the normalization turns marks into spaces inside the word. | Active fix: `productType = "حَنَفِيَّة مَطْبَخ"`, `model_key = null`; project confirmed product `itemType = "حنفية مطبخ"`, same manufacturer, Arabic leak goal. | Returns `same_type` (brief step 3: product type matches; edge cases: strip harakat before matching). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_type when the Arabic product type differs only in harakat" |
| 8 | medium | `findReusableFix` returns no candidate when the manufacturer differs only by Arabic alef forms; `normalizeFixManufacturer` does not fold أ/إ/آ/ا. | Active fix: `productType = "حنفية مطبخ"`, `manufacturer = "أكوا"`, `model_key = "aq100"`; project `itemType = "حنفية مطبخ"`, `manufacturer = "اكوا"`, model `"AQ-200"`, Arabic leak goal. | Returns `same_type` (brief step 3: same product type and manufacturer; edge cases: alef forms). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_type when the Arabic manufacturer differs only in alef forms" |
| 9 | medium | A zero-width space inside a word defeats semantic matching, so the same leak on the same model is not found. | Fix `model_key = "wan28281gb"`, English kitchen mixer tap leak; project goal `"The kitchen mixer tap is lea\u200bking at the spout base."`, same model. | Returns `same_model` after stripping invisible/zero-width marks (edge cases: strip zero-width spaces before matching; brief: same tap leak in other words finds same_model). | tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: "finds same_model when the description contains a zero-width space inside a word" |
| 10 | medium | The first-guide sharing notice is suppressed for every project when a user has two ready-guide projects, even for the earliest guide. `shouldShowFirstGuideShareNotice` returns true only when the user has exactly one ready-guide project. | Same user with two ready guides: first project guide created `2026-01-01`, second project guide created `2026-02-01`; check notice for the first project. | The earliest ready guide shows the notice once (brief step 7: "the first guide a user gets also shows this once, with a link to the setting"). | tests/unit/senior/29-fix-library/service.edge.test.ts: "shows the first-guide sharing notice on the earliest ready guide when two guides exist" |

## Brief items not covered by the code
- Capture phone-number removal : local phone numbers written in Arabic-Indic/Persian digits without ASCII `0`, `+` or separators are not removed (problem 1).
- Capture fact-value removal : single-character fact values and stored Arabic-Indic fact values written with Latin digits are not masked (problems 3 and 4).
- Capture link removal : bare domain/path links without a scheme or `www.` are not removed (problem 5).
- Capture measurement privacy : unit-bound measurement masking over-matches inside longer Arabic-Indic/Persian numbers and corrupts the value (problem 2).
- Find `same_type` : Arabic product type and manufacturer matching does not normalize taa marbuta/haa, harakat or alef forms (problems 6-8).
- Find `same_model` with unusual text : zero-width/bidi marks inside a word are not stripped before matching (problem 9).
- Sharing setting first-guide notice : the notice is never shown when more than one project has a ready guide before the user opens one (problem 10).

## Report claims that do not hold
- "Removes markdown/mailto/phone forms including parentheses and Arabic-Indic digits" : local Arabic-Indic/Persian phone numbers without separators remain in the captured fix.
- "Removes fact values and fact quotes as well as fact document ids" : a single-character fact value and a stored Arabic-Indic fact value written as Latin digits remain.
- "Removes ... protocol-relative and disallowed URLs" : a bare disallowed domain/path without scheme or `www.` remains.
- "Masks measurements by both unit-bound phrase and standalone numeric value, including decimal commas and Arabic/Persian digits" : Arabic-Indic/Persian digits inside a longer number are partially masked, turning `١٤٥ سم` into `١{{check}}`.
- "Hardened find/adapt/outcomes/service behavior" : `find` still misses `same_type` for common Arabic spelling variants (taa marbuta/haa, harakat, alef) and `same_model` for a word split by a zero-width space.

## Questions for the supervisor
- Should the first-guide sharing notice be tied to the earliest ready guide (as the failing test expects), or is suppressing it whenever two ready guides already exist acceptable?
- Is a bare domain/path without a scheme or `www.` (for example `evil.example/private`) in scope for link removal, and should a stored Arabic-Indic fact value (`٢٥`) match its Latin-digit form (`25`)?
- Should `symptoms` inside a project record summary be treated as note text for capture removal? The code currently collects nested note/reason/description keys from summaries, not `symptoms`.

## Tests written
- tests/unit/senior/29-fix-library/capture.edge.test.ts: 15 tests, covering sanitization, phones/links/data images, measurement masking and over-matching, fact values, privacy model quotes/failure/malformed output, sharing toggle, reusedFrom use recording, unresolved checks, build projects without products, duplicate suppression and source-project outcome counting.
- tests/unit/senior/29-fix-library/find-adapt.edge.test.ts: 16 tests, covering model-key normalization, cross-user model matching, Arabic normalization, zero-width marks, risk/status/category filtering, scoring, identification symptoms, active-only search, Arabic search, adapt prompt/facts/measurements/need tokens/Arabic lookup/unverified facts/inactive fixes.
- tests/unit/senior/29-fix-library/service.edge.test.ts: 7 tests, covering visibility and review listing, token localization in both languages, account export and user-data handler isolation, removing only the owner's fixes with cascade, first-guide notice cases, and the sharing setting.
- tests/unit/senior/29-fix-library/routes.edge.test.ts: 5 tests, covering signed-out 401s, another user reading an active localized fix without source ids, 404s for review/hidden/missing fixes, reporting with target type `fix` and invalid bodies, and settings PATCH/DELETE isolation.
- tests/unit/senior/29-fix-library/helpers.ts: shared test fixtures/helpers (0 tests).

## Check results
Run 2 (product snapshot 2026-12-17 22:09:08 UTC):
```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
- `npm run build`: passed

RESULT: FAILED
```
Failing tests in my files (first line of error):
- tests/unit/senior/29-fix-library/capture.edge.test.ts "removes local phone numbers written in Arabic-Indic and Persian digits": AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain '٠٧٩١٢٣٤٥٦٧'
- tests/unit/senior/29-fix-library/capture.edge.test.ts "does not mask a measured value inside a longer Arabic-Indic or Persian number": AssertionError: expected 'طول اللوح ١{{check}} واللوح الثاني ۱{…' to contain '١٤٥ سم'
- tests/unit/senior/29-fix-library/capture.edge.test.ts "does not copy a single-digit fact value into the shared fix": AssertionError: expected 'The cap uses screw 7.' not to match //b7/b/
- tests/unit/senior/29-fix-library/capture.edge.test.ts "masks an Arabic-Indic fact value written with Latin digits in the guide": AssertionError: expected 'The valve needs 25 turns.' not to contain '25'
- tests/unit/senior/29-fix-library/capture.edge.test.ts "removes a bare disallowed domain link without a scheme or www prefix": AssertionError: expected '{"steps":[{"key":"isolate_water","goa…' not to contain 'evil.example'
- tests/unit/senior/29-fix-library/find-adapt.edge.test.ts "finds same_type when the Arabic product type differs only in taa marbuta and haa": AssertionError: expected null not to be null
- tests/unit/senior/29-fix-library/find-adapt.edge.test.ts "finds same_type when the Arabic product type differs only in harakat": AssertionError: expected null not to be null
- tests/unit/senior/29-fix-library/find-adapt.edge.test.ts "finds same_type when the Arabic manufacturer differs only in alef forms": AssertionError: expected null not to be null
- tests/unit/senior/29-fix-library/find-adapt.edge.test.ts "finds same_model when the description contains a zero-width space inside a word": AssertionError: expected null to match object { …(2) }
- tests/unit/senior/29-fix-library/service.edge.test.ts "shows the first-guide sharing notice on the earliest ready guide when two guides exist": AssertionError: expected false to be true // Object.is equality

Failures outside my tests: none (`npm run typecheck`, `npm run lint` and `npm run build` passed).

# Fix library attempt 3 report

## Summary
I fixed the nine remaining privacy, masking, malformed-AI-output and negation-matching problems in the shared fix library. A captured fix now strips full-width look-alike digits in phone numbers, fact values and measurements, keeps longer decimal numbers intact, refuses malformed privacy-model output, removes short fact quotes, and does not reuse a leaking-tap fix for a negated leak with a different fault. The full check (typecheck, lint, all unit tests, build and browser tests on phone, tablet and desktop) passed.

## Steps and problem-by-problem fixes

### F1 / T3 — full-width digits in phone numbers
- Fixed `src/modules/fixes/capture.ts` in `stripEmailsAndPhones`: added the full-width digit range `\uFF10-\uFF19` to the digit class and full-width zero to the zero class, plus the full-width hyphen in separator classes. Phone numbers written with full-width digits are now removed.
- Search across the product for phone/digit classes found the phone patterns only in `capture.ts`; no other copy of `stripEmailsAndPhones` exists.

### F2 / T4 — full-width digits in fact values
- Fixed `src/modules/fixes/capture.ts`: `foldDigitsToAscii` now folds full-width digits, `DIGIT_CLASSES` includes full-width digits for every number, and numeric fact-value masking uses that localized number pattern. `２５` now matches fact value `25` and is masked.
- Searched the whole product for `DIGIT_CLASSES`, `foldDigitsToAscii`, `localizedNumberPattern` and `cleanTextWithSensitive`: the only implementation is in `capture.ts`.

### F3 / T5 — full-width digits in measurements
- Fixed `src/modules/fixes/capture.ts` through the shared `DIGIT_CLASSES` and `localizedNumberPattern` used by `maskMeasurementText`, so measurement values written in full-width digits are masked with their unit.
- Searched for `maskMeasurementText` and measurement digit patterns: only `capture.ts` has this masking code.

### F4, F5 / T6, T7 — longer decimal numbers in measurements
- Fixed `src/modules/fixes/capture.ts` in `maskMeasurementText`: added shared number boundaries that reject digit/letter prefixes and reject a decimal continuation (`separator` followed by a digit) after the matched value. `45.4 cm` and `٤٥٫٤ سم` are no longer partially replaced by `{{check}}` when the stored measurement is `45 cm`.
- Also covered decimal separators `.`, `,`, `٫`, `،`, full-width `．` and `，` in the shared boundary/pattern constants, and allowed only zero fraction suffixes so a different decimal value is not treated as the stored measurement.
- Searched for `localizedNumberPattern` and decimal/measurement patterns across the product: only `capture.ts` had the flawed measurement/fact patterns.

### F6 / T8 — longer decimal numbers in fact values
- Fixed `src/modules/fixes/capture.ts` in `cleanTextWithSensitive`: numeric fact values now use the same decimal-aware left and right boundaries, so `25` masks `25 turns` but does not mask `25.4` and does not match a fractional prefix such as `1.25`.
- Searched the product for fact-value masking: only the shared block in `capture.ts` exists.

### F7 / T1 — malformed privacy-model response `{}`
- Fixed `src/modules/fixes/types.ts`: `fixPrivacyOutputSchema` now requires the `quotes` field on object responses instead of making every field optional. The array form used by existing tests remains accepted.
- Fixed `src/modules/fixes/capture.ts`: `normalizeQuotedSpans` now returns `null` on schema failure instead of falling back to raw fields, and capture logs and returns without saving when the privacy result is malformed.
- Searched for `fixPrivacyOutputSchema` and `normalizeQuotedSpans`: these two places are the only schema/normalizer sites.

### F8 / T2 — short fact quotes copied into shared fixes
- Fixed `src/modules/fixes/capture.ts`: removed the `length >= 4` filter on `factQuotes`, so every non-empty fact quote is stripped. `removeLiteralCaseInsensitive` now uses whole-word removal for short single-token strings (up to 3 letters/numbers such as `Ali`) so short quotes are removed without corrupting words like `quality`.
- Searched for `factQuotes` / quote-length filters across the product: the only filter was in `capture.ts`.

### F9 / T9 — negated fault matched as a leak
- Fixed `src/modules/fixes/find.ts`: added negation-aware clause stripping in the shared concept/similarity path (`semanticFixSimilarity` / `extractFixConcepts`) covering English negation forms (not, no, isn't, doesn't, without, never, etc.) and Arabic forms (لا، لم، لن، ليس، غير، بدون، بلا، دون، مش and common ما في / ما فيه / ما بتنقط phrases). A project saying the tap is **not leaking** and has a stiff handle no longer contributes a leak concept or leak wording to the match.
- Searched for `semanticFixSimilarity`, `fixMeaningSimilarity` and `extractFixConcepts`: `find.ts` is the implementation and `service.ts` calls the same shared helpers (so search and reuse both get the fix). No duplicate copy exists in the fix module.

### Tests and verification
- I did not change any senior-tester test.
- I wrote the relevant test files in `.handoff/QUICK-TESTS.txt` and ran a quick check first: typecheck, lint and 8 fix-library test files passed.
- I then emptied `.handoff/QUICK-TESTS.txt` and ran the full check.

## Checks
Command (typed exactly as required): `wf-check`

Last full run output lines:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > Arabic manual search shows the nothing-found path plainly with upload and general guidance

RESULT: PASSED

## Unfinished, uncertain, or different from the brief
- Nothing unfinished. No files were deleted or renamed.
- The live AI check was not run in this fix attempt; only the required scripted checks were run.
- The two browser-test failures above are the known failures already listed for this project and are not caused by these changes.

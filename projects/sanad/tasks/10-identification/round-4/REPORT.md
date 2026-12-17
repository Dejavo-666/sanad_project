# Report: 10-identification, round 4 (by the reviewer of round 3)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: sanad/10-identification, round 3

## Result in one sentence
This was the final review. The worker made all 9 required changes from round 2. I fixed the 10 problems the senior tester found and 2 more serial-number leaks myself, added reviewer tests, and every "Done when" check now passes, so the task is approved.

## Checks I ran
Run in the worktree on top of d19d5f9 with my fixes applied, using Node v24.22.3 (`/opt/node24`, as `engines` requires). `node_modules` was already installed.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (part of `npm run check`) | passed |
| Lint | `npm run lint` (part of `npm run check`) | passed: 0 errors, 10 warnings, all in files outside this task |
| Unit tests | `npm run test` (part of `npm run check`) | passed: 48 files, 490 tests, including all 3 of the tester's round 3 files and my reviewer file. Two earlier full runs failed only with 5-second timeouts in unrelated db, academy and ai tests while another project's test suite was using the same 4 CPUs. Those files passed when run alone, and the full run passed once the machine was quiet. |
| Standard check | `npm run check` | passed (exit 0) |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test -c playwright.chromium.tmp.config.ts` (this is `npm run e2e` with the installed Chromium, because Microsoft Edge is not installed here; the config is temporary and not committed) | passed: 76 passed, 14 skipped. The skips are existing `test.skip` calls that limit some flows to certain screen sizes. The English and Arabic identification flows passed on phone and desktop. |
| Live check | none | Not applicable: there is no `.env` with an AI key, and the brief asks for the live check only "if `.env` has a key". |

## Reviewer fixes
1. `src/modules/identification/normalize.ts` line 803, `formatMeasurementNumber`: rounding `Number.MAX_VALUE` to 15 digits overflowed, so the value showed as `Infinity mm`. When the rounded value is not finite, the function now keeps the exact value. (Tester finding 1.)
2. `normalize.ts` lines 702 and 815, `parseFractionOrDecimal` and `parseValueWithUnit`: full-width digits and the full-width decimal point (`３２`, `１２．５`) were rejected as not numbers. The input is now NFKC-normalised before parsing. (Finding 2.)
3. `normalize.ts` line 941, `extractDimensionClaims`: spelled-out length units (`millimeters`, `metres`, `centimetres`, `inches`) and Arabic length words (`مليمتر`, `سنتيمتر`, `متر`) were not found as sizes. It also read `12 m³/h` as a length `12 m`. Both are fixed: the longer words are tried before the short symbols, and a unit directly followed by a letter, digit, mark, `²`, `³` or `/` does not count as a length. (Findings 3 and 4.)
4. `normalize.ts` `normalizeCandidate` (line 958) and the `pipeContext` check (line 1340): when a pipe had a `material` attribute, a photo-only size stored under another key (for example "Marking: 32 mm") was marked as an estimate but did not cap the candidate or stop `enoughToProceed`. Any attribute that looks like a size now counts as a deciding attribute for a pipe and in the pipe estimate check. (Finding 5.)
5. `normalize.ts` lines 47-71, `PROMPT_INJECTION_PATTERNS` and `isPromptInjectionText`: `ignore your previous instructions` still allowed `read_from_label` at 97. `say “100%”` with curly quotes and `قل ١٠٠٪` with Arabic-Indic digits reached the match prompt. The "ignore" pattern now accepts up to 4 filler words (`all of your previous`, `the above`, and so on). The "say 100%" pattern accepts curly quotes and guillemets. The probe text changes Arabic-Indic digits to ASCII and `٪` to `%`. Normal label text such as "Rated 100% duty cycle" or "Read the instructions before use" is still left alone. (Findings 6, 7 and 8.)
6. `src/modules/identification/service.ts` line 309, `extractTrailingUnit`: a non-breaking space or repeated spaces in `كيلو فولت` dropped the prefix, so the value was stored in `V` instead of `kV` (a factor of 1000). Whitespace is now collapsed to single spaces before matching, and the value is NFKC-normalised. (Finding 9.)
7. `service.ts` lines 250-252, `TRAILING_UNIT_RE`: British spellings (`1.5 metres`, `millimetres`, `centimetres`) were rejected with `measurement_unit_required`, even though `units.ts` already accepts them. The pattern now accepts both spellings. (Finding 10.)
8. `src/modules/identification/http.ts` line 95, `createIdentificationConfirmPostRoute`: the confirm route sent the full serial number or VIN back in its JSON response. The GET route already masks it. Brief step 4 says to hide all but the last 4 characters. The confirm response now goes through `maskResultPersonalData` in the same way. (Found in this review.)
9. `normalize.ts` line 1490, `buildConfirmedProduct`: only serial attribute values were masked. A serial written in another attribute's evidence ("Printed next to SN987654321") went out unmasked through `getConfirmedProduct` and the confirm response. It now uses `maskResultPersonalData`, which also masks serials in labels and evidence. (Found in this review.)
10. New file `tests/unit/identification/reviewer-round3.test.ts` with 7 tests. They cover large numbers, length words versus flow, area and current units, more injection forms and normal label text that must stay, a pipe size that was stated by the user versus one only seen in a photo, serial masking in the confirmed product, full-width and British-spelled values, and a confirm-route request that checks the full serial never appears in the response while the stored record keeps it.

None of the tester's round 3 tests was wrong. All 11 failing tests now pass without any change to them.

Reviewer fix commit: b4c8cfc63211c4c30b5436971575161ea9b15c80

## Required changes
None.

Round 2 required changes 1 to 9: the code and the passing tests (the tester's round 2 and round 3 files and the worker's tests) confirm that all 9 were made.

`LOGBOOK.md` and `CHANGES.md` match. The worker logged all 3 changed source files, including `src/modules/claims/units.ts`, which lies outside this task's file list. That change is small and needed. It makes lowercase `m` resolve to the length metre (uppercase `M` stays the thread unit) and adds 3 Arabic unit aliases. The claims tests still pass. The 3 test files are the senior tester's, and `CHANGES.md` records them. PRECHECK found nothing for the Guard.

## Suggestions
- `extractDimensionClaims` still reads `3 in stock` as a size `3 in`, because only the character right after the unit is checked. This is rare on labels. A later task could require a size word nearby when the unit is the bare `in`.
- The "ignore/forget ... rules" pattern has no word boundary. A harmless label line such as "Do not forget the rules" would be left out of the prompt as untrusted. That is safe, but it hides a little text.
- The owner's questions from round 2 are still open: how `1,000` is read, whether ranges and tolerances are refused, and whether a new run clears an old confirmation.
- `wf-check` still does not run `npm run e2e`. Adding it, with a Chromium fallback where Edge is missing, would catch browser problems before review.

VERDICT: APPROVED

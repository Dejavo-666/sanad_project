# Report — round 2 (review round 1 fixes)

## Summary

I fixed every required change from review 1: the `MeasurementInput` type, the five React lint errors, the confidence/evidence normalization rules, label matching boundaries and invisible marks, unit-aware measurement merging and normalization, serial/VIN masking and search-term exclusion, Arabic prompt-injection neutralization, attribute corrections by label, measurement unit extraction, thread-pitch guidance, and passing voice notes to identification. I updated two existing unit tests to match the corrected behaviour and added a unit test for image + audio uploads. The final `wf-check` passed typecheck, lint, all 432 unit tests, and build.

## Steps

1. **Type fix** — Made `MeasurementInput.unit` optional in `src/modules/identification/types.ts`, and adjusted the prompt formatter to treat a missing unit as empty. Result: `npm run typecheck` and `npm run build` pass without changing the senior tests.
2. **Lint fix** — Removed the five effects in `IdentificationWorkspace.tsx` that copied initial props into state. The parent `IdentificationSection.tsx` now gives the workspace a key derived from the server data, so the workspace remounts with fresh state when server data changes. Result: `npm run lint` has no errors.
3. **Measurement/normalization fixes** — In `normalize.ts`, an AI `measured` attribute without a matching user measurement now becomes `seen_in_photo` with `estimate: true` and the 80% cap. Measurements are now merged by equivalent value across units (for example 3.2 cm vs 32 mm). `normalizeMeasurementUnit` now handles `uF`/`µF`/`μF` and ordinal/spaced degree forms.
4. **Label matching** — Label value matching now requires whole token boundaries, so `25` does not match inside `Model 125` or `125 mm`, while `ZX-4410B` still matches `Model ZX-4410B`. `normalizeForLabelMatch` and boundary matching strip bidi and zero-width marks, Arabic diacritics, and tatweel.
5. **Personal data** — Bare 17-character VINs are recognized regardless of label text. Serial masking and search-term exclusion now compare values ignoring spaces, dashes, case, and Arabic decorations, covering both masked results and shared results.
6. **Prompt injection** — `isPromptInjectionText` now tests text after removing Arabic harakat and tatweel, so decorated Arabic injection lines and user text are replaced by `[untrusted line omitted]`.
7. **Measurement units/service corrections** — `extractTrailingUnit` recognizes prefixed units (`kV`, `mV`, `mA`, etc.) and written English unit names (`volts`, `amps`, `watts`, etc.) and normalizes them. `applyAttributeCorrections` matches key + label first and falls back to key only when no labelled attribute matches. Thread-pitch instructions now say to divide 10 mm by the number of gaps/crests in both English and Arabic.
8. **Voice input** — `resolveIdentifyInputs` keeps both image and audio uploads when images exist; the read call receives image parts, and the identify/match call receives all image and audio parts. Added a unit test proving one image + one audio upload sends both kinds to `identify.match`.
9. **Tests** — Updated the existing "caps every basis" test to supply a real user measurement for the measured attribute, matching the new earned-measurement rule, and added the image + audio test.

## Checks

Last `wf-check` run (run 2, product folder as of 2026-12-15 11:51:12 UTC):

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED

No failures remain in the last `wf-check` run.

### Checks not run

The run limits for this worker allow only the exact command `wf-check` (no other shell commands). Therefore:

- `npm run e2e` was not run separately, and `wf-check` does not include browser tests. It remains for the supervisor to run.
- The live ZX-4410B label-photo check was not run (no command allowed and no `.env` key on this machine).

## Review required changes

1. **MeasurementInput.unit optional** — Done in `src/modules/identification/types.ts` (`unit?: string`); updated `prompts.ts` to use `measurement.unit ?? ''`. Senior tests unchanged; typecheck/build pass.
2. **Remove five setState-in-effect effects** — Done in `IdentificationWorkspace.tsx`; state is initialized from props and re-synced through a key in `IdentificationSection.tsx`. Lint passes with no errors.
3. **AI `measured` without user measurement** — Done in `normalize.ts`: reclassified to `seen_in_photo`, confidence capped at 80, `estimate: true`, upload index removed. The senior test passes.
4. **Token-boundary label matching** — Done in `normalize.ts` with `containsLabelValue` used for lines and codes. `25` in `Model 125` becomes `inferred`/60/without upload index; `ZX-4410B` in `Model ZX-4410B` still matches.
5. **Strip bidi / zero-width marks** — Done in `normalizeForLabelMatch` and boundary matching with `BIDI_AND_ZERO_WIDTH_RE` covering U+200B–U+200F, U+202A–U+202E, U+2066–U+2069 and U+FEFF.
6. **Dimension merging across units** — Done in `normalize.ts` with `parseValueWithUnit`, `measurementValuesEquivalent`, and conversion-aware merging; `3.2 cm` + user `32 mm` becomes one `measured` `32 mm` dimension with no estimate.
7. **Bare VIN detection** — Done in `isSerialOrVinAttribute`: removed the `SERIAL_LABEL_RE` condition from the 17-character VIN branch.
8. **Serial without dashes in masking and search terms** — Done: `replaceSerialMatches` / `maskWithSecrets` / `stripPersonalFromResult` match serial secrets ignoring spaces, dashes, case, and decorations; `buildSearchTermsFromResult` compares normalized serial values.
9. **Arabic decorated injection neutralization** — Done in `isPromptInjectionText`: tests the line after removing U+064B–U+065F, U+0670 and U+0640 before applying injection patterns.
10. **Corrections with shared key** — Done in `applyAttributeCorrections`: when a key and label are given, it finds the attribute with both first, then falls back to key only, then label. Shared-key senior test passes.
11. **extractTrailingUnit prefixed and written units** — Done in `service.ts`: added `kV`/`mV`/`mA`/`kPa` etc. before shorter units, written English forms like `volts`/`amps`/`watts`, and routes the match through `normalizeMeasurementUnit`. `230 volts` → 230 V and `0.23 kV` → 0.23 kV pass.
12. **Unit normalization for µF and degrees** — Done in `normalizeMeasurementUnit`: `uF`, `µF`, Greek `μF` normalize to `µF`; `º C`, `° C`, `ºC` normalize to `°C`.
13. **Thread-pitch how-to** — Done in both languages: count gaps (or crests minus one) over 10 mm and divide 10 mm by that count; Arabic updated equivalently. Senior tests pass.
14. **Keep voice notes when images exist** — Done in `resolveIdentifyInputs` and `executeIdentification`: file uploads include images and audio together; both go to `toAiParts` for `identify.match`. Added the required unit test in `tests/unit/identification/service.test.ts`.
15. **Run `npm run e2e`** — Not run: this run's limits allow only `wf-check`, which checks install/typecheck/lint/test/build and not Playwright e2e. Recorded openly under “Checks not run” for the supervisor to run.

## Unfinished / uncertain / different from brief

- Browser e2e and the live key check could not be run under this run's command limits; the standard check (`wf-check`) now passes.
- No files deleted or renamed; no `DELETE.txt` was needed.

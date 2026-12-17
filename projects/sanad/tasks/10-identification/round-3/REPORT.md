# Report: identification round 3

## Summary
I fixed all 9 required changes from the round 2 review. The correction rules now reject partial decimal label matches, sanitise hidden/look-alike prompt injection lines, store metre as lowercase `m`, keep Arabic unit prefixes and units written inside values, mask `S/N` serials, mark photo-only sizes as estimates, and format very large finite measurements without `Infinity`. `wf-check` passed typecheck, lint, unit tests (including the senior tester's round 2 tests) and build.

## Steps

1. **Required change 1 — partial decimal label matches (`normalize.ts`, `containsLabelValue`)**: A label match is now rejected when it sits inside a decimal like `25.4` or `0.25` (a comma or dot with a digit on the far side). Plain `Model 25` and sentence-ending `Model 25.` still match. Result: `25` is lowered to `inferred`, confidence 60, with no `uploadIndex`.
2. **Required change 2 — prompt injection with hidden/full-width/bare-alef characters (`normalize.ts`, `isPromptInjectionText`)**: The test probe now applies NFKC, removes bidi/zero-width characters and Arabic decorations, and converts `أ إ آ` to bare alef; the Arabic injection pattern now uses bare alef. Sent text is still neutralised via `neutralizeUntrustedText`, so injection labels are omitted both from the match prompt and from label matching. Result: zero-width, full-width and bare-alef injection lines become `[untrusted line omitted]` and do not support `read_from_label`.
3. **Required change 3 — metre unit (`normalize.ts`, `normalizeMeasurementUnit`; `units.ts`, `lookupUnitSpec`)**: Lowercase standalone `m` now returns `m` before `normalizeUnit`; uppercase `M` remains the thread unit. I also fixed `units.ts` so `normalizeUnit('m')` resolves to length metre (not nominal thread `M`), which makes the existing length conversion table merge `1 m` with `100 cm`. Result: `addMeasurement` stores `m`, values like `1.5 m` infer `m`, and the photo dimension `1 m` merges with user `100 cm` into one measured `100 cm` attribute with no estimate.
4. **Required change 4 — Arabic prefixed units (`service.ts`, `extractTrailingUnit`)**: Added `كيلوفولت` → `kV`, `ملي فولت` / `مللي فولت` / `ميلي فولت` → `mV`, `كيلوواط` / `كيلووات` → `kW`, `ملي أمبير` / `مللي أمبير` / `ملي امبير` → `mA`, and `كيلو باسكال` / `كيلوباسكال` → `kPa` before their short bases, plus Arabic decimal comma `٫` normalisation to `.`. Also added the missing Arabic aliases (`ميلي فولت`, `كيلووات`, `مللي امبير`) in `units.ts` so they normalise to canonical units. Result: `٠٫٢٣ كيلوفولت` stores `0.23` and `kV`.
5. **Required change 5 — units inside values (`service.ts`, `extractTrailingUnit`)**: Added `mm²`, `mm2`, `m³/h`, `m3/h` and `Nm` before `mm`/`m`, and required the unit to start after a digit or whitespace using a lookbehind. Result: `2.5 mm2` and `2,5 mm²` → `mm²`, `12 m³/h` → `m³/h`, `10 Nm` → `Nm`; longer words no longer end in a false `m` unit.
6. **Required change 6 — `S/N` serial labels (`normalize.ts`, `SERIAL_LABEL_RE`)**: Added `s/n`, `s\.n\.?`, whole-word `sn`, and `ser\.? ?no\.?`. Result: `S/N` attributes are masked to the last 4 characters in masked results and removed from shared results.
7. **Required change 7 — photo-only size estimates (`normalize.ts`, `isDimensionLike`, `extractDimensionClaims`, and candidate fallback estimate tracking)**: A `seen_in_photo`/`inferred` attribute whose value contains a dimension claim is now marked `estimate: true`; dimension claims require the unit not to be followed by a letter, so `16 mA`, `10 Nm` and `5 min` are not sizes. When candidate confidence falls back to all attributes, `usedEstimate` now reflects whether any of them is an estimate. Result: `Marking: 32 mm` gets `estimate: true`, candidate confidence ≤ 80, and `enoughToProceed: false`.
8. **Required change 8 — large finite number formatting (`normalize.ts`, `formatMeasurementNumber`)**: Values with `Math.abs(value) >= 1e9` now round through `Number(value.toPrecision(15))` instead of multiplying by `1e6`; smaller values keep the previous rounding. Result: `1e303 mm` formats as a finite value with `mm`, never `Infinity`; existing `2.5` and `0.000001` formatting is unchanged.
9. **Required change 9 — checks (`wf-check`)**: Ran `wf-check` until it completed. It passed typecheck, lint, unit tests and build; I did not change or remove any tester tests.

## Checks

Command: `wf-check` (run 1, product snapshot 2026-12-15 12:32:22 UTC)

```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED
```

No failures remain in `wf-check`.

## Anything unfinished, uncertain, or different from the brief

- `npm run e2e` was not run because `wf-check` only runs install, typecheck, lint, unit tests and build, and this run is restricted to the single `wf-check` command. Browser tests remain unverified by this round.
- The live AI check with a generated photo was not run in this environment; no live-key check was performed this round.
- I touched `src/modules/claims/units.ts` in addition to the identification files named in the review, because the round 2 merge requirement (`1 m` with `100 cm`) depends on `normalizeUnit('m')` being the length metre and on Arabic prefixed aliases resolving to canonical units.

## Review required changes checklist

1. Decimal-boundary label matching — done and covered by tests in `wf-check`.
2. Prompt injection normalisation and bare alef — done and covered by tests in `wf-check`.
3. Lowercase metre handling and metre/centimetre merge — done and covered by tests in `wf-check`.
4. Arabic prefixed units and Arabic decimal comma — done and covered by tests in `wf-check`.
5. `mm²`, `mm2`, `m³/h`, `m3/h`, `Nm` and unit-start boundary — done and covered by tests in `wf-check`.
6. `S/N` / `SN` / `S.N.` / `Ser. No.` serial label detection — done and covered by tests in `wf-check`.
7. Photo-only size estimates and dimension claim letter boundary — done and covered by tests in `wf-check`.
8. Large finite measurement formatting without `Infinity` — done and covered by tests in `wf-check`.
9. Run `wf-check` and keep tester tests unchanged — done; all checks passed.

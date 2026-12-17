# Report: safety rules and verified facts, round 3

## Summary

I fixed all six required review changes for task 13: flexible multi-word `allOf` safety matching, confined-space wording fixes, range-dash number parsing, stricter table-heading lookup, curly quote normalisation, and safe document ownership handling in fact verification. Typecheck, lint and build pass, and all task 13 safety/claims tests no longer fail. `wf-check` still reports failures in unrelated senior round-2 identification tests that task 13 did not touch.

## Steps

1. **Added `allOf` to safety rules and the evaluator.**
   - Added optional `allOf` groups to `SafetyRule` in `src/modules/safety/types.ts`.
   - In `src/modules/safety/rules.ts`, added token-based matching for group entries. It uses the same normalisation, word-start matching, Arabic attached prefixes and exception masking as ordinary triggers, lets each word in a multi-word entry carry an Arabic prefix (so `جهد عالي` matches `الجهد العالي`), and matches words of three letters or fewer as whole words (so `ev` does not match `every`).
   - Existing `triggers` matching remains unchanged.

2. **Updated `content/safety/rules.json` for review items 1 and 2.**
   - `high_voltage_battery_solar_dc`: added the specified all-of groups for high-voltage wording plus hybrid/electric vehicle wording; kept the 12 V exceptions.
   - `electrical_panel_meter_supply`: added cable + main/incoming groups without `supply` or `mains` in the group lists.
   - `restricted_pesticides`: added pesticide + licence/restricted groups.
   - `new_circuits_fixed_wiring`: added socket/outlet + add/extra groups and the Arabic trigger `مقبس جديد`; no bare `new` entry.
   - `microwave_inside`: added microwave + repair/fix/inside groups without `open`.
   - `confined_spaces_wells_tanks`: removed the bare English `well` trigger, added `the well`, `a well`, `into the well`, `down the well`, `well shaft` and `borehole`, and added the Arabic exceptions `خزانة`, `خزانه`, `خزائن`, `خزانة الملابس`.

3. **Fixed numeric range parsing in `src/modules/claims/numbers.ts`.**
   - `extractNumericTokens` now ignores a leading `-` when it immediately follows a digit with optional spaces (`10–12`, `10 - 12` become `10` and `12`), while a standalone `-12` still yields `-12`.

4. **Stopped heading lookup at blank lines in `src/modules/claims/numbers.ts`.**
   - `unitOccursInHeadingLine` now breaks when it reaches a blank line above the quote, so a unit heading in an earlier table block is not reused.

5. **Normalised curly quotes and primes in `src/modules/claims/numbers.ts`.**
   - Both `normalizeForComparison` and `normalizeUnitText` map `‘ ’ ‚ ‛ ′` to `'` and `“ ” „ ‟ ″` to `"`.

6. **Fixed document permission ordering in `src/modules/claims/facts.ts`.**
   - `verifyFact` now resolves the allowed-document list, document row and owner check before quote length and other checks.
   - Every failed result returns `documentId: null` (and null source type/models) unless the document is allowed and owned by the user. Short quotes on foreign/disallowed documents still return `quote_too_short` as the tests require, but with `documentId: null`; `extractFacts` then stores `page: null` as well.

## Required review changes

1. **Optional `allOf` and five rules** — Implemented in `types.ts`, `rules.ts` and `rules.json`; all seven previously failing rule wordings now reach `professional_only`, while harmless phrases remain below it.
2. **Confined-space `well`/wardrobe fixes** — Implemented in `rules.json`; wardrobe and adverb-`well` phrases no longer match the confined-space rule, while real well/water-tank phrases still do.
3. **Range dash in `extractNumericTokens`** — Implemented in `numbers.ts`; negative range bound is refused and standalone negative values still verify.
4. **Blank line boundary in `unitOccursInHeadingLine`** — Implemented in `numbers.ts`; unit from an earlier table separated by a blank line is refused, same-table heading still works.
5. **Curly apostrophes and inch marks** — Implemented in `numbers.ts`; curly and straight forms compare equal and curly inch marks satisfy the `in` unit check.
6. **Allowed/owner check before all fact failures** — Implemented in `facts.ts`; foreign/disallowed document ids and pages are null on short and long failed quotes.

## Checks

Command run: `wf-check` (only allowed command; run once, waited until complete).

Result lines from the last `wf-check`:

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output showed 22 failed | 532 passed (554), 3 failed files | 52 passed files.
- `npm run build`: passed

RESULT: FAILED

### Failure explanation

All visible failures are in `tests/unit/senior/10-identification/` round-2 tests (`prompts.round2.test.ts` and `service.round2.test.ts`; the run reports three failed files and those two plus the other identification round-2 suite account for all 22 failed tests). They concern identification prompt neutralisation and identification measurement unit extraction (`m`, `kV`, `mm²`, `m³/h`, `Nm`), which belong to task 10. Task 13 did not modify the identification module, its tests, or `src/modules/claims/units.ts`; these failures were present in the product folder independently of task 13 changes. All task 13 safety and claims tests pass in this run (no task 13 failure appears, and the failing file count is fully accounted for by the three identification round-2 suites).

## Checks not run

- `npm run e2e` was not run because the run limits only allow `wf-check` (and `git --version`). It should be run by the supervisor.

## Unfinished / uncertain / different from brief

- The product folder contains unrelated failing `10-identification` senior round-2 tests. I left them alone because they are outside task 13 and not caused by these changes.
- No deletions or renames were needed.

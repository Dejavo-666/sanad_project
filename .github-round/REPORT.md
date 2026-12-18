# Fix attempt 2 report — task 23-regional

## Summary
I fixed all 13 automatic-check failures and all 10 senior-tester findings without changing any tester tests. The fixes cover supplier city normalisation, the shared untrusted-content line in the supplier-search system prompt, translation range-number extraction, stale/racing translation activation and result consistency, Arabic admin status labels, and unit conversion for ranges, combined value/unit strings, mm²/mm2 areas, and Arabic `إلى` ranges. The quick check passed, then the full checks (typecheck, lint, all unit tests, build, and every browser test) passed.

## Problems fixed and search audit

- **F1 / T9 — Supplier city filtering ignores Arabic diacritics.**
  - Searched `city.*toLowerCase|toLowerCase.*city` across `projects/sanad/product/src`.
  - Places found and fixed:
    1. `src/modules/regions/data.ts` `listSuppliers`: city filter now uses `normalizeForComparison` on both the requested city and each supplier's city (`عمّان` matches `عمان`).
    2. `src/modules/regions/supplier-search.ts` `getLatestSupplierSearch`: city and item filters now use `normalizeForComparison` on both sides for consistent Arabic matching.
  - The only remaining `.toLowerCase()` in that search is the internal supplier-search dedupe hash (`parsed.item.trim().toLowerCase()`), which is not a city/list filter; left unchanged.

- **F2 / T2 — Supplier search system prompt misses the shared untrusted-content rule.**
  - Searched `buildSupplierSearchSystemPrompt|buildSharedSystemPrompt` across `src/modules/regions`.
  - `buildSupplierSearchSystemPrompt()` in `src/modules/regions/supplier-search.ts` now wraps its instructions with `buildSharedSystemPrompt` from `src/server/ai/prompts.ts`, so it includes `UNTRUSTED_CONTENT_RULE`, `ADMIT_UNCERTAINTY_RULE`, and `NO_UNVERIFIED_SPEC_RULE`. Its re-export in `src/modules/regions/prompts.ts` and the call in `runSupplierSearchJob` use the same shared helper.

- **F3 / F4 / T3 — Translation number extraction treats a range dash after a unit as a minus sign.**
  - Searched `extractTranslationNumbers` across `src`; it is the single shared helper in `src/modules/regions/translation-checks.ts`, used by `validateTranslatedField`.
  - Changed its range-dash normalisation so a dash after a number or unit character and before a number is treated as a range separator, not a minus sign. `10 Nm–12 Nm` now extracts `['10','12']`, `5°C–10°C` extracts `['10','5']`, and the faithful Arabic translation `10 إلى 12` validates.

- **F5 / F6 / T4 / T10 — Stale/racing translations could take over a newer active version or return inconsistent untranslated paths.**
  - Searched active-guide updates in `src/modules/regions`: `switchGuideLanguage` (intended switch of the active version's twin), `translateGuide` existing-twin save path, and `translateGuide` new-insert path.
  - `src/modules/regions/translate.ts`:
    - Early existing-twin path now switches only when the source guide is still the active guide; otherwise it returns the existing translation as history without changing `projects.active_guide_id`.
    - Save transaction now updates `projects.active_guide_id` only when the source guide is still the active guide (both for existing and newly inserted rows). A stale version-1 translation cannot replace an active version 2.
    - The final result now reads `untranslatedPaths` from the saved row's `checks.translation`, so in a parallel race both callers return the same guide and the same stored paths.

- **F7 / T8 — Admin regional page shows raw English status tokens in Arabic.**
  - Searched raw status rendering in `src/modules/regions`: only `AdminRegionalClient.tsx` rendered `{supplier.status}` and `{note.status}` directly. `SuppliersPanel.tsx` and `PriceNotesPanel.tsx` already used translated labels.
  - Added `admin.statusPending`, `admin.statusApproved`, and `admin.statusRejected` to `messages/en/regions.json` and `messages/ar/regions.json` with matching keys, and `AdminRegionalClient.tsx` now renders `statusLabel(...)` from those messages for both suppliers and price notes.

- **F8 / F9 / T1 — Range conversion labelled both ends with the first target unit.**
  - Searched `formatMeasure` / conversion logic across `src`: all measurement conversion is in `src/lib/units.ts` (used by `FactChip` and re-exported by regions).
  - Range conversion now chooses one target unit for the whole range from the larger base-value end, then converts both ends into that unit (`0.1 to 2 m` → `0.328–6.56 ft`; `200 to 1000 g` → `0.441–2.20 lb`), so both numeric values and the unit label agree.

- **F10 / F11 / T5 — Combined value+unit strings fail with Arabic-Indic digits or spaced units.**
  - Same shared `src/lib/units.ts`. Replaced the regex splitter in `splitValueAndUnit` with a right-to-left candidate splitter that accepts any parseable numeric/range prefix and any recognised unit suffix (including `٢٥ N·m` and `25 N m`). Both convert to `18.4 lbf·ft`.

- **F12 / T6 — `mm²` and `mm2` areas are not recognised.**
  - Same shared `src/lib/units.ts`: added `mm2` area unit definition (factor `0.000001` m²), aliases (`mm2`, `sqmm`, square millimetre spellings, Arabic spellings), metric-to-imperial area selection uses `ft²` for metric areas other than dunum, and added `areaMm2` unit labels to both `messages/en/regions.json` (`mm²`) and `messages/ar/regions.json` (`مليمتر مربع`).

- **F13 / T7 — Arabic range separator `إلى` does not parse.**
  - Same shared `src/lib/units.ts`: replaced `\bإلى\b` with Unicode-letter boundary lookarounds so `10 إلى 12` parses, and kept the Arabic separator with spaces in converted Arabic output (`145 إلى 174 ...`), which matches the readable-range expectation.

## Checks
Quick check (`wf-check` with `.handoff/QUICK-TESTS.txt` listing the 13 relevant test files):
```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

RESULT: PASSED
```
Full check (`.handoff/QUICK-TESTS.txt` emptied, then `wf-check`):
```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed

RESULT: PASSED
```

## Anything unfinished, uncertain, or different from the brief
- All numbered automatic-check failures (F1–F13) and senior-tester findings (T1–T10) are fixed.
- No senior/tester test files were modified. No product files were deleted or renamed.
- The two non-numbered notes in `LAST-FINDINGS.md` ("Brief items not covered by the code": the missing seed row in `tests/unit/accounts/account-lifecycle.test.ts`, and `regionContext` summarising rather than quoting all climate/water/building/agriculture statements) were not part of the numbered F/T problem list, so I left them unchanged per the instruction to fix only the listed problems.
- No live AI check was run; this environment has no web access and only `wf-check` was allowed as a command.

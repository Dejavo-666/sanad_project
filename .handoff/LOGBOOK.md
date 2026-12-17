# Logbook: task 29 fix library (attempt 2)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/fixes/capture.ts | changed | Hardened phone stripping for Arabic-Indic/Persian digits and separators; fixed measurement masking boundaries/localized digits; included single-character fact values and folded localized fact digits; stripped schemeless disallowed domains. | Fix F1/T1, F2/T2, F3/T3, F4/T4, F5/T5. |
| 2 | projects/sanad/product/src/modules/fixes/types.ts | changed | Normalized Arabic diacritics, tatweel, invisible marks, alef/taa-marbuta/yaa variants and localized digits in `normalizeFixProductType` (also used by `normalizeFixManufacturer`). | Fix F6/T6, F7/T7, F8/T8. |
| 3 | projects/sanad/product/src/modules/fixes/find.ts | changed | Stripped zero-width/bidi invisible marks with NFKC in fix concept extraction, semantic word matching and project query text. | Fix F9/T9. |
| 4 | projects/sanad/product/src/modules/fixes/service.ts | changed | Selected the earliest ready guide by creation time/id for the first-guide sharing notice. | Fix F10/T10. |
| 5 | .handoff/QUICK-TESTS.txt | created | Listed fix-library test files for the quick check, then emptied it before the full check. | Request quick check and then run full checks as instructed. |

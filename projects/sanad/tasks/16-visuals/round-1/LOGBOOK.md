# Logbook — 16-visuals fix attempt 4

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/visuals/service.ts | changed | Scoped plan job dedupe keys by mode/step; added 8-illustration limit check in step illustrate job; rejected non-illustration visualId rows with 400 | Fix F1, F2 / T1, F3 / T2, F4 / T3 |
| 2 | projects/sanad/product/src/modules/visuals/types.ts | changed | Added fallback id for object-form `allowed` diagram sources; stripped invisible characters in fallback unit normalization | Fix F5 / T4, F6, F7 / T5 |
| 3 | projects/sanad/product/src/modules/claims/units.ts | changed | Applied NFKC and stripped invisible characters in unit normalization/lookup | Fix F6, F7 / T5 |
| 4 | .handoff/QUICK-TESTS.txt | created | Listed the 11 test files for the quick check | Required by fix-attempt instructions |
| 5 | .handoff/REPORT.md | created | Documented fixes and check result | Required hand-off report |
| 6 | .handoff/LOGBOOK.md | created | Listed changed files this attempt | Required hand-off logbook |

# Logbook: sanad/13-safety-claims, round 2

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/safety/rules.ts | changed | Re-exported `maxRiskLevel` and `riskLevelRank`; added number-word depth parsing and Arabic/Trench unit handling | Required change 1 and 13 |
| 2 | projects/sanad/product/src/modules/claims/facts.ts | changed | Made extraction allowed-document id lists readonly; used `createAi({ db })` when db provided; cleared disallowed document ids/pages; filtered document join by owner; refused invalid conflict resolution | Required changes 2, 3, 5 and 15 |
| 3 | projects/sanad/product/src/modules/safety/service.ts | changed | Used `createAi({ db })` instead of `getAi()` when `opts.db` is given | Required change 3 |
| 4 | projects/sanad/product/src/modules/expert/service.ts | changed | Localised generated `professional_only` safety message using the conversation locale; passed locale into `applySafetyFloor` | Required change 14 |
| 5 | projects/sanad/product/src/modules/claims/numbers.ts | changed | Normalised unit look-alikes; made letter units whole-token with case-sensitive one-letter units and ambiguous-word guards; tightened table heading detection | Required changes 6, 7 and 8 |
| 6 | projects/sanad/product/content/safety/rules.json | changed | Added microwave, high-voltage hybrid/electric, Arabic tank, and restricted-pesticide triggers plus hyphenated well-known exceptions | Required changes 9, 10, 11 and 12 |
| 7 | projects/sanad/product/src/db/schema/documents.ts | changed | Declared `checklist_items_project_kind_key_no_guide_uidx` partial unique index | Required change 16 |
| 8 | projects/sanad/product/tests/unit/claims/facts.test.ts | changed | Corrected the broken-line quote test and added two `resolveFactConflict` refusal tests | Required changes 4 and 15 |
| 9 | .handoff/REPORT.md | created | Wrote round 2 report with steps, checks and required-change answers | Hand-off required before finishing |
| 10 | .handoff/LOGBOOK.md | created | Wrote this file change log | Hand-off required before finishing |

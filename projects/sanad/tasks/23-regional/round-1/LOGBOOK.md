# Log book — task 23-regional, attempt 2

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/lib/units.ts | changed | Added mm2 area definition/aliases; changed area imperial target selection; fixed Arabic `إلى` range parsing; added right-to-left combined value/unit splitting; made range conversion use one target unit for both ends and Arabic separator spacing. | Fixes F8, F9, F10, F11, F12, F13 (T1, T5, T6, T7). |
| 2 | projects/sanad/product/messages/en/regions.json | changed | Added `units.areaMm2` and `admin.statusPending` / `statusApproved` / `statusRejected` labels. | Unit label for mm² and localized admin status badges (T6, T8). |
| 3 | projects/sanad/product/messages/ar/regions.json | changed | Added matching Arabic `units.areaMm2` and admin status labels. | Keeps message keys in parity and localizes admin statuses (T6, T8). |
| 4 | projects/sanad/product/src/modules/regions/data.ts | changed | `listSuppliers` city filter now compares with `normalizeForComparison` on both sides. | Fixes F1 / T9 (Arabic diacritics in city filter). |
| 5 | projects/sanad/product/src/modules/regions/supplier-search.ts | changed | Supplier-search system prompt now uses `buildSharedSystemPrompt`; latest-search city/item filters use `normalizeForComparison`. | Fixes F2 / T2 and the same city-filter pattern (T9). |
| 6 | projects/sanad/product/src/modules/regions/translation-checks.ts | changed | Range dashes after a unit are treated as separators when followed by a number, not as minus signs. | Fixes F3, F4 / T3. |
| 7 | projects/sanad/product/src/modules/regions/translate.ts | changed | Guarded active-guide updates in existing-twin and save paths to only switch when the source is still active; result untranslated paths now come from saved row checks. | Fixes F5, F6 / T4, T10. |
| 8 | projects/sanad/product/src/modules/regions/components/AdminRegionalClient.tsx | changed | Replaced raw supplier/price status tokens with translated status labels. | Fixes F7 / T8. |
| 9 | .handoff/QUICK-TESTS.txt | created | Added the 13 relevant test files for the quick check, then emptied it for the full check. | Required by the fix-attempt workflow. |
| 10 | .handoff/REPORT.md | created | Wrote fix report with per-problem resolution and check results. | Required hand-off file. |
| 11 | .handoff/LOGBOOK.md | created | Wrote this file change log. | Required hand-off file. |

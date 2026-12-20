# Logbook — 24-global-search (fix attempt 2)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/lib/search-normalize.ts | created | Extracted pure normalizeSearch helper with the existing Arabic/digit normalisation | Keep query parsing browser-safe so SearchText can highlight model codes without pulling drizzle-orm into the client bundle |
| 2 | projects/sanad/product/src/db/text.ts | changed | Imports and re-exports normalizeSearch from src/lib/search-normalize.ts | Preserve the existing shared API while removing the pure helper's database import |
| 3 | projects/sanad/product/src/modules/search/query-terms.ts | changed | Added unit symbols kv/ω/μf/µf/uf/o c/oc and isFillerWord for attached و/ف fillers | F3/T4 standard unit symbols and F8/T9 Arabic fillers with conjunctions |
| 4 | projects/sanad/product/src/modules/search/query-syntax.ts | changed | Added contraction expansion, Arabic decimal separator in size numbers, tolerance pattern, Unicode-minus/multiple-dash signs, spaced-minus range rule and pure normalizeSearch import | F2/T3, F4/T5, F5/T6, F6/T7, F7/T8 and R33 |
| 5 | projects/sanad/product/src/modules/search/query.ts | changed | Uses isFillerWord and tokenizer for words, and exact word-variant matching for categories/tools/manufacturers | F8/T9 and F9/T10 whole-word matching |
| 6 | projects/sanad/product/src/modules/search/word-variants.ts | changed | Decimal-aware tokenizer, exact matching for digit-bearing variants, decimal variant builder, hasNumberSearchWord guard, pure normalizeSearch import | F10/T1, F11/T2 and M9 number boundaries |
| 7 | projects/sanad/product/src/modules/search/word-query.ts | changed | Numeric tsquery terms no longer use `:*` prefix matching | F10/T1 and F11/T2 number boundaries |
| 8 | projects/sanad/product/src/modules/search/suggestions.ts | changed | Uses isFillerWord for suggestion token filtering | Keeps filler handling consistent across search |
| 9 | projects/sanad/product/src/modules/search/photo-job.ts | changed | Inserts a pending search_photos row before AI work, then upserts the understood result as before | F1/T14 cleanup can delete photos whose search job failed before writing search_photos |
| 10 | projects/sanad/product/src/modules/search/providers/projects.ts | changed | Guards SQL numeric word matches against whole-token JS text match | F10/T1 prevents 25 matching 250 or 25.4 |
| 11 | projects/sanad/product/src/modules/search/providers/documents.ts | changed | Added numeric word guard and code-text/title compact-search branch for chunks | F11/T2 and F14/T13 spaced model codes in document passages |
| 12 | projects/sanad/product/src/modules/search/providers/records.ts | changed | Added numeric word guard for SQL records matches | F11/T2 number boundaries |
| 13 | projects/sanad/product/src/modules/search/providers/lessons.ts | changed | Added numeric word guard and exact-code branch over indexed lesson text, using shared lesson-rows helper | F11/T2 and F13/T12 spaced model codes in indexed lessons |
| 14 | projects/sanad/product/src/modules/search/providers/lesson-rows.ts | created | Shared lesson search select shape and exact-code lesson query helper | Keep lessons.ts under the 400-line habit limit |
| 15 | projects/sanad/product/src/modules/search/providers/fixes.ts | changed | Added overview summary tsvector search/rank, numeric guard, and pure normalizeSearch import | F12/T11 shared fixes found by summary words; F11/T2 number boundaries |
| 16 | projects/sanad/product/src/modules/search/components/SearchText.tsx | created | Component that splits model codes from result text and wraps them in Tech/<bdi dir="ltr"> | F15/T15 codes isolated in result titles and snippets |
| 17 | projects/sanad/product/src/modules/search/components/SearchResults.tsx | changed | Renders hit titles and snippets through SearchText | F15/T15 shared result component covers normal and photo results |
| 18 | projects/sanad/product/src/modules/search/components/SearchBox.tsx | changed | Added a polite status live region announcing suggestion count | F16/T16 combobox live region |
| 19 | projects/sanad/product/messages/en/search.json | changed | Added suggestionCount plural message | F16/T16 visible/announced text comes from messages |
| 20 | projects/sanad/product/messages/ar/search.json | changed | Added Arabic suggestionCount plural message with =0/one/two/few/many/other forms | F16/T16 and R35 Arabic plural forms |
| 21 | .handoff/QUICK-TESTS.txt | changed | Listed failing/senior/search test files for quick checks, then emptied before the full check | wf-check workflow |
| 22 | .handoff/REPORT.md | created | Wrote the fix attempt report | Required hand-off file |
| 23 | .handoff/LOGBOOK.md | created | Wrote this logbook | Required hand-off file |
| 24 | .handoff/MISTAKES-CHECK.md | changed | Updated all 84 mistake-check rows with current proofs and fixes | Required hand-off file |
| 25 | .handoff/MISTAKES-CHECK.md | changed | Rewrote M6, M13 and R17 proofs to cite existing product files/tests and the passing full wf-check run; removed the stale .handoff/QUICK-TESTS.txt reference from R17 | Fix the three mistakes-gate failures (M6, M13, R17) without changing product code |
| 26 | .handoff/REPORT.md | changed | Added the gate-follow-up section and refreshed the check record with the latest full wf-check result lines | Keep the report accurate for this attempt |
| 27 | .handoff/LOGBOOK.md | changed | Added the gate-follow-up rows | Required hand-off logbook |
| 28 | .handoff/QUICK-TESTS.txt | changed | Kept empty so wf-check runs the full checks | Run full typecheck, lint, unit tests, build and browser tests in this attempt |

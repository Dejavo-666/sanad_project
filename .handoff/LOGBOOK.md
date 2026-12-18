| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/farm/design.ts | Changed | Added `ARABIC_NEGATED_DISCONNECT_PATTERN` and an early `return true` for it in `detectGridConnection`; removed `مفصول|منفصل` from the negated-connect off-grid pattern; extended the no-grid pattern with `ليس(?:ت)?` and `فيها`; added `actually` and `main` to `ENGLISH_LINKING_WORDS` | F1: "غير منفصل عن الشبكة" (not disconnected) means connected, not off-grid; F2: feminine `ليست` and colloquial `ما فيها` no-grid wordings must count as off-grid; F3/F4: English negation scan stopped at "main"/"actually" and missed "not" |
| 2 | .handoff/QUICK-TESTS.txt | Created | Listed the 9 test files for the quick check, then emptied it | Hand-off note asks for the failing test and the tests of the changed code before `wf-check`; empty file triggers the full check |
| 3 | .handoff/REPORT.md | Created | This report | Required by the workflow |
| 4 | .handoff/LOGBOOK.md | Created | This log book | Required by the workflow |

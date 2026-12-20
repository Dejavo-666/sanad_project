# Senior tester findings, sanad/24-global-search, round 1, attempt 2

## Summary
All 16 earlier problems (F1–F16 / T1–T16) are fixed; the existing tester tests all pass. Two new problems opened by the fix: a decimal number query such as `25.4` returns no SQL-backed word hits, and the new exact-code prefilter misses spaced model codes written with Arabic-Indic digits in documents and lessons.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T14 photo cleanup after failed photo job | yes | `tests/unit/senior/24-global-search/photo-edge.test.ts` > "cleans an uploaded photo whose photo search job failed before recording a search_photos row" passed |
| F2 / T3 Arabic decimal separator in sizes | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "handles the Arabic decimal separator in a size value" passed |
| F3 / T4 kV, Ω, µF/uF and º C units | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "recognises standard unit symbols kilovolt, ohm, microfarad and ordinal-degree Celsius" passed |
| F4 / T5 Unicode minus before temperature | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "keeps the minus sign on a temperature written with a Unicode minus" passed |
| F5 / T6 spaced minus is not a range | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "does not treat a spaced minus sign as a range separator" passed |
| F6 / T7 tolerance keeps nominal value | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "keeps the nominal value when a size has a tolerance" passed |
| F7 / T8 contracted helper-word fragments | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "does not keep fragments of contracted helper words as search words" passed |
| F8 / T9 Arabic filler with attached conjunction | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "removes an Arabic filler word with an attached conjunction" passed |
| F9 / T10 field/tool names inside longer words | yes | `tests/unit/senior/24-global-search/query-edge.test.ts` > "does not recognise field or tool names inside longer words" passed |
| F10 / T1 `25` in project titles/goals | yes | `tests/unit/senior/24-global-search/service-boundaries.test.ts` > "matches 25 only as a whole number in project titles and goals" passed |
| F11 / T2 `250` in documents/guides/facts/records/fixes | yes | `tests/unit/senior/24-global-search/service-boundaries.test.ts` > "does not match 250 in documents, guides, facts, records or fixes when searching 25" passed |
| F12 / T11 shared fix found by summary words | yes | `tests/unit/senior/24-global-search/service-boundaries.test.ts` > "finds a shared fix by words in its summary" passed |
| F13 / T12 compact code finds indexed lesson with spaced code | yes | `tests/unit/senior/24-global-search/service-exact-code.test.ts` > "finds an indexed lesson whose text writes the code with spaces and the query is compact" passed |
| F14 / T13 compact code finds document passage with spaced code | yes | `tests/unit/senior/24-global-search/service-exact-code.test.ts` > "finds a document passage whose text writes the code with spaces and the query is compact" passed |
| F15 / T15 model codes in `<bdi>` inside result text | yes | `tests/unit/senior/24-global-search/ui-and-messages.test.ts` > "wraps model codes in a bdi element inside result text" passed |
| F16 / T16 suggestion count in polite live region | yes | `tests/unit/senior/24-global-search/ui-and-messages.test.ts` > "announces the suggestion result count in a polite live region" passed |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | medium | A decimal number query is tokenised as one token but `buildWordTsQuery` rejects any variant containing `.` (it only accepts `^[\p{L}\p{N}]+$`), so it builds no tsquery at all; SQL-backed word providers return no project or document hits. | Query `25.4` against project goal "The rusty bolt head is 25.4 mm and rounded off." and document chunk "Set the pump clearance to 25.4 mm before tightening the clamp." | The project and the document passage are returned. | `tests/unit/senior/24-global-search/fix-a2.test.ts` > "finds a decimal number stored as one token in project and document text" (failed: `{ project: false, document: false }`) |
| N2 | medium | The new exact-code SQL prefilter in `lesson-rows.ts` and `providers/documents.ts` runs `regexp_replace(lower(text), '[^a-z0-9]', '', 'g')` on raw text, which strips Arabic-Indic digits before comparing with the compact ASCII code, so spaced codes written with Arabic-Indic (or Persian) digits are missed. | Query `WAN28281GB` against document chunk "The rating plate inside the door reads WAN ٢٨٢٨١ GB and shows E18." and indexed lesson key point "The rating plate says WAN ٢٨٢٨١ GB and shows E18 when the drain is blocked." | The document passage and the indexed lesson are both returned (M8 folds Arabic-Indic/Persian digits). | `tests/unit/senior/24-global-search/fix-a2.test.ts` > "finds spaced model codes written with Arabic-Indic digits in documents and lessons" (failed: `{ document: false, lesson: false }`) |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/24-global-search/fix-a2.test.ts`: added two tests for regressions opened by this fix attempt (decimal-number word queries and Arabic-Indic digits in the new spaced exact-code prefilter).
- No existing tester tests were changed.

## Check results
wf-check run 1 (product folder as of 2026-12-20 22:22:34 UTC):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1).
RESULT: FAILED

The six existing tester test files passed (52 tests); the two added tests in `fix-a2.test.ts` failed as described above.

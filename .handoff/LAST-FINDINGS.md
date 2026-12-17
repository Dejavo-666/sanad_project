# Senior tester findings, sanad/19-irrigation, round 1, attempt 3

## Summary
All four earlier problems (F1-F4) are fixed and the previous senior tests still pass. The grid-connection fix introduced or left four related wrong results in the changed shared detector: negated Arabic "not disconnected from the grid" wording is treated as off-grid, feminine/dialect Arabic no-grid wording is treated as grid-connected, and English negation fails when a word sits between the negation and the grid wording.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 | yes | tests/unit/senior/19-irrigation/fix-a2.test.ts > "preserves the entered area for an L-shape given width, area and a cut-out length" — passed in wf-check run 2. |
| F2 | yes | tests/unit/senior/19-irrigation/fix-a2.test.ts > "preserves the entered area for an L-shape given width, area and a cut-out width" — passed in wf-check run 2. |
| F3 | yes | tests/unit/senior/19-irrigation/fix-a2.test.ts > "flags an explicit grid connection when the text says it is not off-grid" — passed in wf-check run 2. |
| F4 | yes | tests/unit/senior/19-irrigation/fix-a2.test.ts > "does not treat feminine and attached Arabic off-grid wordings as a grid connection" — passed in wf-check run 2. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | high | Arabic wording meaning "not disconnected from the grid" (i.e. grid-connected) matches the new off-grid patterns, clears `gridConnection` and drops the `grid_connection` safety flag in the shared detector. | `energySource: 'غير منفصل عن الشبكة'` (also `'ليست منفصلة عن الشبكة'`, `'مش منفصل عن الشبكة'`) | `gridConnection` true and `safety.flags` contains `grid_connection` | tests/unit/senior/19-irrigation/fix-a3.test.ts > "keeps the grid connection flag for Arabic wording that is not disconnected from the grid" — failed: expected `[false, false, false]` to deeply equal `[true, true, true]`. |
| N2 | medium | Feminine and dialect Arabic no-grid wordings are still flagged as grid connections because the off-grid patterns miss `ليست` in the no-grid forms and `ما فيها`. | `energySource: 'ليست هناك شبكة كهرباء'` (also `'ليست هناك أي شبكة كهرباء'`, `'ما فيها شبكة كهرباء'`) | `gridConnection` false and `safety.flags` does not contain `grid_connection` | tests/unit/senior/19-irrigation/fix-a3.test.ts > "treats feminine Arabic no-grid wordings as off-grid" — failed: expected `[true, true, true]` to deeply equal `[false, false, false]`. |
| N3 | medium | English "not connected to the main grid" is treated as a grid connection because the negation scan stops at the word "main". | `energySource: 'not connected to the main grid'` | `gridConnection` false and no `grid_connection` flag | tests/unit/senior/19-irrigation/fix-a3.test.ts > "treats \"not connected to the main grid\" as off-grid" — failed: expected `true` to be `false`. |
| N4 | high | English "grid connection, not actually off-grid" loses the grid connection and the safety flag because the negation scan stops at "actually" and treats "off-grid" as a real off-grid match. | `energySource: 'grid connection, not actually off-grid'` | `gridConnection` true and `safety.flags` contains `grid_connection` | tests/unit/senior/19-irrigation/fix-a3.test.ts > "flags \"grid connection, not actually off-grid\" as a grid connection" — failed: expected `false` to be `true`. |

## Tests changed or added
- projects/sanad/product/tests/unit/senior/19-irrigation/fix-a3.test.ts: new file with four tests for behaviour changed by the grid-detector fix in `src/modules/farm/design.ts`: negated Arabic disconnect wording, feminine/dialect Arabic no-grid wording, and English negation with an intervening word in both directions. No existing tests were changed.

## Check results
Run 2 (latest wf-check):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

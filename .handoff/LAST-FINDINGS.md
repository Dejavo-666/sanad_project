# Senior tester findings, 16-visuals, round 1, attempt 2

## Summary
All 14 earlier failed checks (11 tester findings, F1-F14 / T1-T11) now pass in the quick check. One new medium problem was introduced by the unknown-unit fallback: it lowercases unknown units, so case-distinct units such as `mF` and `MF` are treated as equal.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T11 | yes | `tests/unit/senior/16-visuals/panel.edge.test.ts` > "keeps the budget explanation visible when the step already has a non-AI diagram": passed (panel file 5/5 passed). |
| F2 / T8 | yes | `tests/unit/senior/16-visuals/service.edge.test.ts` > "keeps both marks hidden when two different marks are hidden at the same time": passed. |
| F3 / T9 | yes | `tests/unit/senior/16-visuals/service.edge.test.ts` > "refuses an annotated photo for a project photo the planner never received": passed. |
| F4 / T10 | yes | `tests/unit/senior/16-visuals/service.edge.test.ts` > "accepts a manual page when the page text writes \"Figures\" in the plural": passed. |
| F5 / T1 | yes | `tests/unit/senior/16-visuals/service.edge.test.ts` > "treats a check response missing safe and hasText as failed and tries twice": passed. |
| F6 / T6 | yes | `tests/unit/senior/16-visuals/service.edge.test.ts` > "does not leave a pending illustration when the AI budget is already exhausted": passed. |
| F7 / T7 | yes | `tests/unit/senior/16-visuals/service.edge.test.ts` > "creates only one illustration row when two requests for the same step arrive at the same time": passed. |
| F8 / T2 | yes | `tests/unit/senior/16-visuals/types.edge.test.ts` > "rejects an unsourced number hidden inside fact braces in a diagram label": passed. |
| F9 / T3 | yes | `tests/unit/senior/16-visuals/types.edge.test.ts` > "rejects an unsourced lowercase 230v voltage in a diagram label": passed. |
| F10 / T4 | yes | `tests/unit/senior/16-visuals/types.edge.test.ts` > "accepts a dimension side in an equivalent unit converted from the source (0.23 kV = 230 V)": passed. |
| F11 / T5 | yes | `tests/unit/senior/16-visuals/types.edge.test.ts` > "accepts a dimension side whose exact source unit is outside the claim scanner list (µF)": passed. |
| F12 / T5 | yes | `tests/unit/senior/16-visuals/types.edge.test.ts` > "accepts a dimension source unit written as uF when the fact uses µF": passed. |
| F13 / T1 | yes | `tests/unit/senior/16-visuals/types.edge.test.ts` > "does not treat an illustration check missing safety and text confirmation as passed": passed. |
| F14 / T1 | yes | `tests/unit/senior/16-visuals/types.edge.test.ts` > "does not treat a non-boolean hasText answer as \"no text\"": passed. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | medium | The new fallback unit comparison lowercases unknown units, so a diagram dimension in `MF` is accepted against a source fact in `mF` when the values match; SI prefixes are case-sensitive and these are different quantities. | `validateDiagramSpec({ type: 'dimension', shape: 'rectangle', sides: [{ id: 'cap', label: 'Capacitance', value: 470, unit: 'MF', source: { kind: 'fact', id: 'f1' } }] }, [{ id: 'f1', kind: 'fact', value: 470, unit: 'mF' }])` | `ok: false` (`source_value_mismatch`) | `tests/unit/senior/16-visuals/fix-a2.test.ts` > "does not treat case-distinct unknown units as the same unit": AssertionError: expected true to be false. |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/16-visuals/fix-a2.test.ts`: added five tests for behavior added by this fix (strict illustration check with missing `hasText` and conflicting aliases, braces in a compare reason, bare lowercase voltage with and without an allowed value, and case-distinct unknown units; the last test fails and exposes N1). No existing tests were changed.

## Check results
wf-check run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

# Senior tester findings, sanad/19-irrigation, round 1, attempt 2

## Summary
All 19 earlier automatic failures and all 16 earlier tester findings are fixed: design.edge, hydraulics.edge and service.edge all pass in quick-check run 1. The new L-shape area solver and the new grid-connection exclusion logic introduced new problems, covered by four failing tests in fix-a2.test.ts.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T5 | yes | `design.edge.test.ts`: "draws L-shape zone polygons with the same total area as the land" passed (run 1). |
| F2 / T6 | yes | `design.edge.test.ts`: "connects every submain to the main pipe in the drawing" passed (run 1). |
| F3 / T7 | yes | `design.edge.test.ts`: "groups drawn laterals to at most 40 segments and matches the reported group count" passed (run 1). |
| F4 / T8 | yes | `design.edge.test.ts`: "does not buy a whole coil for a pipe whose drawing length is zero" passed (run 1). |
| F5 / T9 | yes | `design.edge.test.ts`: "preserves the entered area for an L-shape given length and area" passed (run 1). |
| F6 / T10 | yes | `design.edge.test.ts`: "rejects four side lengths that do not close into a rectangle" passed (run 1). |
| F7 / T11 | yes | `design.edge.test.ts`: "rejects a negative width even when an area is also supplied" passed (run 1). |
| F8 / T12 | yes | `design.edge.test.ts`: "treats the English method answer \"I do not know\" as using the recommendation" passed (run 1). |
| F9, F10 / T3 | yes | `design.edge.test.ts`: "recognizes a deep well written as \"deep water well\"" and "recognizes the Arabic deep well wording \"بئر ماء عميق\"" passed (run 1). |
| F11, F12 / T4 | yes | `design.edge.test.ts`: "does not treat off-grid solar as a grid connection" and "treats net metering as a grid connection" passed (run 1). |
| F13 / T1 | yes | `design.edge.test.ts`: "rejects a design when the real hours across unequal zones exceed the available hours" passed (run 1). |
| F14 / T13 | yes | `design.edge.test.ts`: "allows the measured mains pressure in guide and assistant claim checking" passed (run 1). |
| F15 / T14 | yes | `hydraulics.edge.test.ts`: "does not treat inherited object keys as irrigation methods" passed (run 1). |
| F16 / T15 | yes | `hydraulics.edge.test.ts`: "rejects a mixed fraction with a zero denominator" passed (run 1). |
| F17, F18 / T2 | yes | `service.edge.test.ts`: "flags a grid connection chosen as the pump energy source even when the design fails" and "flags an Arabic deep well on a failed design save" passed (run 1). |
| F19 / T16 | yes | `service.edge.test.ts`: "ignores an empty cost row whose numeric fields contain only spaces" passed (run 1). |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | medium | New L-shape branch solves the missing length with the wrong formula when width, area and one cut-out length are given; computed land area is 1050 m² instead of the entered 1000 m². | `oliveField({ shape: "l_shape", lengthM: undefined, widthM: 30, areaM2: 1000, land: { cutoutLengthM: 10 } })` | `land.areaM2` close to 1000 | `tests/unit/senior/19-irrigation/fix-a2.test.ts`: "preserves the entered area for an L-shape given width, area and a cut-out length" (failed: expected 1050 to be close to 1000) |
| N2 | medium | Same new L-shape branch solves the missing length with the wrong formula when width, area and one cut-out width are given; computed land area is 958.3333333333333 m² instead of 1000 m². | `oliveField({ shape: "l_shape", lengthM: undefined, widthM: 30, areaM2: 1000, land: { cutoutWidthM: 10 } })` | `land.areaM2` close to 1000 | `tests/unit/senior/19-irrigation/fix-a2.test.ts`: "preserves the entered area for an L-shape given width, area and a cut-out width" (failed: expected 958.3333333333333 to be close to 1000) |
| N3 | high | New off-grid exclusion returns false as soon as any `off-grid` wording appears, even when the text explicitly says the connection is to the grid and not off-grid; `gridConnection` is false and the `grid_connection` safety flag is missing. | `oliveField({ energySource: "grid connection, not off-grid" })` | `inputs.gridConnection` true and `safety.flags` contains `grid_connection` | `tests/unit/senior/19-irrigation/fix-a2.test.ts`: "flags an explicit grid connection when the text says it is not off-grid" (failed: expected false to be true) |
| N4 | medium | New Arabic off-grid exclusions miss feminine/attached and `لا توجد` forms, so all three off-grid wordings are treated as grid connections. | `oliveField({ energySource: phrase })` for `"غير متصلة بالشبكة"`, `"منفصلة عن الشبكة"`, `"لا توجد شبكة كهرباء"` | `inputs.gridConnection` false for each phrase | `tests/unit/senior/19-irrigation/fix-a2.test.ts`: "does not treat feminine and attached Arabic off-grid wordings as a grid connection" (failed: expected `[true, true, true]` to deeply equal `[false, false, false]`) |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts`: added 4 tests for the new L-shape area-solving branch (width + area + one cut-out dimension) and for the new grid-connection off-grid exclusion (negated off-grid phrase and Arabic feminine/attached off-grid wordings).
- No earlier test file was changed.

## Check results
Run 1 (quick check: typecheck, lint and 4 test files):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

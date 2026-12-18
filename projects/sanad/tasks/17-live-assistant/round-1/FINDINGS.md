# Senior tester findings, sanad/17-live-assistant, round 1, attempt 4

## Summary
F1, F2, F3 and F4/T4 are fixed: the earlier failing `fix-a3.test.ts` tests now pass, and the new positive cases for the added connectors and fire-alarm exceptions pass. The fix introduced false-positive regressions: `gasSmell` now fires for a water pipe leaking on a gas appliance, and `chemicalContact` fires for protective or generic exposure wording because the connector window checks words outside the substance/body pair.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 | yes | `fix-a3.test.ts > still raises gasSmell when a location or competing substance word sits between gas and leaking` passed (3 tests passed in fix-a3.test.ts); must-not-raise cases in `fix-a2.test.ts` and `emergency.edge.test.ts` also passed. |
| F2 | yes | `fix-a3.test.ts > still raises chemicalContact when no contact connector sits between the substance and the body part` passed; `fix-a2.test.ts > does not treat unrelated leak or bleach safety wording as an emergency` passed. |
| F3 | yes | `fix-a3.test.ts > ignores past fire alarm tests in the assistant list and the safety rules, including possessive and Arabic plural forms` passed. |
| F4/T4 | yes | Same `fix-a3.test.ts` test now passes for `We tested our fire alarm today.` and `اختبرنا جرس الحريق أمس.` in both detectors; `fix-a2.test.ts > does not treat a past fire alarm test as a fire emergency` passed; the added forms test in `fix-a4.test.ts` passed. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | medium | Soft blockers are skipped when the gas word comes first, so a competitor word separated from the leak word is ignored and a water-pipe leak on a gas appliance raises `gasSmell`. | `The gas boiler water pipe is leaking.` | `[]` | `tests/unit/senior/17-live-assistant/fix-a4.test.ts > does not raise gasSmell for a water pipe leaking on a gas appliance` — failed: expected `[]`, received `['gasSmell']` |
| N2 | medium | `connectorWindow` looks before the pair, and the added `contact` connector plus the negation gap check lets protective wording raise a chemical emergency. | `Avoid contact between bleach and your eyes.` | `[]` | `tests/unit/senior/17-live-assistant/fix-a4.test.ts > does not raise chemicalContact for protective or generic exposure wording near the connector window` — failed: `AssertionError: expected [ …(3) ] to deeply equal []` (this input matched) |
| N3 | medium | `connectorWindow` looks after the pair, so `splashes` after `bleach` raises a chemical emergency for a protective instruction. | `Protect your eyes from bleach splashes.` | `[]` | `tests/unit/senior/17-live-assistant/fix-a4.test.ts > does not raise chemicalContact for protective or generic exposure wording near the connector window` — failed: `AssertionError: expected [ …(3) ] to deeply equal []` (this input matched) |
| N4 | medium | The added `exposure` connector in the before-window makes a general warning statement raise a chemical emergency. | `Exposure to bleach is harmful to your eyes.` | `[]` | `tests/unit/senior/17-live-assistant/fix-a4.test.ts > does not raise chemicalContact for protective or generic exposure wording near the connector window` — failed: `AssertionError: expected [ …(3) ] to deeply equal []` (this input matched) |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a4.test.ts`: added attempt-4 tests for the new exposure connectors/window, the added possessive and Arabic fire-alarm test forms, and the regression cases above. No earlier tests were changed.

## Check results
wf-check run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

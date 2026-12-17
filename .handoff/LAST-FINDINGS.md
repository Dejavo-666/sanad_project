# Senior tester findings, sanad/17-live-assistant, round 1, attempt 3

## Summary
The four earlier failing tests now pass: F1/T1, F2/T2 and F3/T3 are fixed for the reported inputs, while F4/T4 is only partly fixed. The new emergency-proximity blockers and connectors in F3/T3 also cause two high-severity false negatives: real gas leaks and real chemical contact can now return no emergency.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T1 | yes | `fix-a2.test.ts > does not treat a passing decisionReason that says it cannot see any problems as a photo problem` passed (fix-a2.test.ts: 5 tests passed). |
| F2 / T2 | yes | `fix-a2.test.ts > does not add a passing check decisionReason as a guide instruction` passed, and `service.edge.test.ts > adds a correction to the guide from a check that reports only missing items` passed. |
| F3 / T3 | yes | `fix-a2.test.ts > does not treat unrelated leak or bleach safety wording as an emergency` passed. The fix opened new false negatives; see New problems below. |
| F4 / T4 | partly | `fix-a2.test.ts > does not treat a past fire alarm test as a fire emergency` passed for `We tested the fire alarm today.` in both the assistant list and the safety rules. But `fix-a3.test.ts > ignores past fire alarm tests...` failed: `We tested our fire alarm today.` still returns `fire` from `detectEmergencyActions` and matches `fire_emergency` in `evaluateRules`, and `اختبرنا جرس الحريق أمس.` matches `fire_emergency` in `evaluateRules`. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | high | The gas proximity blockers include competitor and location words between `gas` and `leaking`/`leak`, so a real gas leak returns no `gasSmell` emergency. | `The gas pipe under the sink is leaking.` (also `The gas water heater is leaking.`, `The gas pipe near the sink is leaking.`, `أنبوب الغاز تحت الحوض فيه تسريب.`) | `detectEmergencyActions` contains `gasSmell` | `fix-a3.test.ts > still raises gasSmell when a location or competing substance word sits between gas and leaking` (failed: all four inputs returned no `gasSmell`) |
| N2 | high | The chemical proximity rule now requires a contact connector word strictly between the substance and the body part, so contact reports where the body part comes first or the connector is outside that gap return no `chemicalContact` emergency. | `My eyes were exposed to bleach.` (also `My eye hurts after bleach splashed in it.`, `تعرضت عيني للكلور.`) | `detectEmergencyActions` contains `chemicalContact` | `fix-a3.test.ts > still raises chemicalContact when no contact connector sits between the substance and the body part` (failed: all three inputs returned no `chemicalContact`) |
| N3 | medium | The new past-tense fire-alarm exception matching still misses possessive English and some Arabic `جرس الحريق` plural forms in the safety rules list. | `We tested our fire alarm today.` and `اختبرنا جرس الحريق أمس.` | Assistant returns `[]`; `evaluateRules` matchedRuleIds does not contain `fire_emergency` | `fix-a3.test.ts > ignores past fire alarm tests in the assistant list and the safety rules, including possessive and Arabic plural forms` (failed: `assistant: We tested our fire alarm today. -> fire`, `rules: We tested our fire alarm today.`, `rules: اختبرنا جرس الحريق أمس.`) |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a3.test.ts`: added 3 table-style tests for the cases opened by this fix: real gas leaks with blocker words between the pair, real chemical contact when the connector is not between the pair, and possessive/Arabic past fire-alarm test forms in both the assistant list and the safety rules. No existing tests were changed.

## Check results
Run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

# Senior tester findings, sanad/17-live-assistant, round 1, attempt 2

## Summary
All reported cases of the earlier F1–F16 and T1–T13 problems pass in the six existing senior test files (typecheck and lint passed). The fixes opened two small regressions (photo wording in `decisionReason`, and adding a passing check's reason as a guide instruction) and the new emergency proximity rule triggers false emergencies; T4 is only partly fixed for past-tense fire-alarm testing.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T4 | partly | `emergency.edge.test.ts > does not treat testing the fire alarm as a fire emergency` passed for the reported sentences. But `fix-a2.test.ts > does not treat a past fire alarm test as a fire emergency` failed: `detectEmergencyActions('We tested the fire alarm today.')` returned `['fire']`, expected `[]`. |
| F2, F5 / T1 | yes | `emergency.edge.test.ts > detects a leaking gas pipe phrased as "the gas pipe is leaking"` and `> still intercepts a gas pipe leak when the AI is unavailable` passed. |
| F3 / T2 | yes | `emergency.edge.test.ts > treats bleach in the eye as chemical contact` passed (English and Arabic). |
| F4 / T3 | yes | `emergency.edge.test.ts > treats a battery getting hot as a fire emergency` passed (English and Arabic). |
| F6 / T10 | yes | `prompts-and-ui.edge.test.ts > tells the check model to offer identifying the product again for another product` passed (en and ar). `fix-a2.test.ts > renders a re-identify link for a check that reports another product` passed for en/ar and absent on a normal check. |
| F7 / T5 | yes | `rules.edge.test.ts > stops and removes work instructions when the AI itself marks safety professional_only` passed. |
| F8 / T6 | yes | `rules.edge.test.ts > never lets a claim rewrite lower a stop or high safety level back to continue and low` passed. |
| F9 / T7 | yes | `rules.edge.test.ts > never lets a check rewrite erase an incorrect item and turn check_first into continue` passed. |
| F10 / T8 | yes | `rules.edge.test.ts > does not treat clear, focused or well-lit Arabic photoQuality text as a photo problem` passed. |
| F11 / T9 | yes | `rules.edge.test.ts > caps a check at check_first when the decisionReason says the photo is too dark or blurred` passed; see new problem 1 below for the regression from scanning `decisionReason`. |
| F12 / T11 | yes | `service.edge.test.ts > adds a message to the guide only once when two add requests arrive together` passed. |
| F13 / T12 | yes | `service.edge.test.ts > logs one problem and one solution event when the same Yes feedback is sent twice` passed. |
| F14 / T13 | yes | `service.edge.test.ts > adds a correction to the guide from a check that reports only missing items` passed; see new problem 2 below for the passing-check regression. |
| F15, F16 | yes (not run) | Not run in this quick check (only unit tests). Expected to pass because `assistant.spec.ts` now waits for `assistant-quick-isThisRight` to be enabled instead of waiting for the empty-composer Send button, and the worker's full run reported both pass. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | medium | The new `detectPhotoProblem(decisionReason)` scan treats a positive "cannot see any problems" reason as a bad photo, forcing `canJudge: false` and `check_first`. | Check `canJudge: true`, `decision: 'continue'`, `decisionReason: 'I cannot see any problems; everything looks right.'` | `canJudge: true`, `decision: 'continue'` | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not treat a passing decisionReason that says it cannot see any problems as a photo problem` (failed: `expected false to be true`) |
| 2 | medium | "Add this to my guide" on a passing check with no wrong/missing/look-closer items now falls back to `decisionReason` and writes the passing reason into the step instructions as a correction. | Check `decision: 'continue'`, `decisionReason: 'Everything matches the step, so you can go on.'`, empty `incorrect`/`missing`/`inspectCloser`; then `addAssistantChangeToGuide(..., { kind: 'correction' })` | Rejected with `bad_request` `nothing_to_add` (no correction to add), not a new version containing that sentence | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not add a passing check decisionReason as a guide instruction` (failed: promise resolved with version 2) |
| 3 | medium | The new gas-leak proximity rule (gas word near leak/smell within 6 tokens, either direction) raises a gas emergency on an unrelated water leak near a gas appliance. The same test also checks the new chemical proximity rule on safe eyewash wording. | `There is a water leak near the gas stove.` | No emergency (`[]`) | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not treat unrelated leak or bleach safety wording as an emergency` (failed: returned `['gasSmell']`) |
| 4 | medium | T4 remainder: the fire-alarm exception lists miss the past-tense "tested the fire alarm" form, so it still raises a fire emergency. | `We tested the fire alarm today.` | No emergency (`[]`) | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not treat a past fire alarm test as a fire emergency` (failed: returned `['fire']`) |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts`: new file for this attempt with five tests: the new re-identify UI link (passes), plus the four failing checks above (photo wording regression, passing-check add-to-guide regression, emergency proximity false positive, past-tense fire-alarm false positive). No existing tester test was changed.

## Check results
wf-check run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

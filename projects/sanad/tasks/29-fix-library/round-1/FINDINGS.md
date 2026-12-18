# Senior tester findings, sanad/29-fix-library, round 1, attempt 3

## Summary
All nine earlier problems are fixed (fresh capture and fresh find tests pass), but the fixes introduced three new problems: negation stripping now hides genuine negated faults in English and Arabic, and short-quote removal corrupts longer words that contain the quote.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T3 | yes | `fresh-capture.test.ts` > "removes a phone number written with full-width digits" passed. |
| F2 / T4 | yes | `fresh-capture.test.ts` > "masks a fact value written with full-width digits" passed. |
| F3 / T5 | yes | `fresh-capture.test.ts` > "masks a measurement written with full-width digits" passed. |
| F4 / T6 | yes | `fresh-capture.test.ts` > "does not replace a measurement value that is part of a longer decimal number" passed. |
| F5 / T7 | yes | `fresh-capture.test.ts` > "does not replace a measurement value that is part of a longer decimal number in Arabic digits" passed. |
| F6 / T8 | yes | `fresh-capture.test.ts` > "does not mask a fact value inside a longer decimal number" passed. |
| F7 / T1 | yes | `fresh-capture.test.ts` > "does not save a fix when the privacy model returns an object with no quote fields" passed. |
| F8 / T2 | yes | `fresh-capture.test.ts` > "does not copy a short fact quote into the shared fix" passed. |
| F9 / T9 | yes | `fresh-find-outcomes.test.ts` > "does not reuse a leaking-tap fix for a stiff handle described as not leaking" passed. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | high | Negation stripping drops the whole rest of a clause after "not", so a genuine negated fault loses its fault concept ("draining") from both query and saved fix; matching fails and returns null. | Saved fix: modelKey `wan28281gb`, faultKey `kitchen sink not draining`; project goal `"The kitchen sink is not draining."` with same model. | Fix found with `same_model`. Actual: `null`. | `tests/unit/senior/29-fix-library/fix-a3.test.ts` > "still finds a fix for a real fault described with a negation" |
| N2 | high | The same negation stripping in Arabic removes the fault (`تصرف الماء`) and water wording after `لا`, so a genuine Arabic negated fault no longer matches its saved fix. | Saved fix: modelKey `wanwatch123`, faultKey `مغسلة لا تصرف الماء`; project goal `"المغسلة لا تصرف الماء."` with same model. | Fix found with `same_model`. Actual: `null`. | `tests/unit/senior/29-fix-library/fix-a3.test.ts` > "still finds an Arabic fix for a real fault described with a negation" |
| N3 | medium | Short fact quote removal does a plain substring split before the whole-word regex, so a short quote removes the same letters inside a longer word and corrupts the copied guide text. | Fact quote `ali`; guide goal `"Ask ali to check the quality of the seal."` | Standalone `ali` removed and `quality` kept. Actual goal: `"Ask  to check the quty of the seal."`. | `tests/unit/senior/29-fix-library/fix-a3.test.ts` > "does not corrupt a longer word when removing a short fact quote" |

## Tests changed or added
- `tests/unit/senior/29-fix-library/fix-a3.test.ts`: new file with three tests for regressions caused by this attempt's negation stripping and short-quote removal. No existing tests were changed.

## Check results
Run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

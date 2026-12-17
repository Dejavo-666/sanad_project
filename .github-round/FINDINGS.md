# Senior tester findings, sanad/16-visuals, round 1, attempt 4

## Summary
All seven earlier check failures and all five senior tester findings (F1-F7 / T1-T5) are fixed. No new problems were found in the changed code.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T1 | yes | `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts` > "creates a separate make-all plan job while the initial plan job is still active": passed in wf-check run 1 (`npm run test`: passed) |
| F2 / T1 | yes | `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts` > "creates a separate step plan job while another plan job is active": passed in wf-check run 1 (`npm run test`: passed) |
| F3 / T2 | yes | `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts` > "refuses a step illustration job that would exceed eight illustrations for a guide": passed in wf-check run 1 (`npm run test`: passed) |
| F4 / T3 | yes | `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts` > "refuses an illustration job aimed at a non-illustration visual and leaves it unchanged": passed in wf-check run 1 (`npm run test`: passed) |
| F5 / T4 | yes | `tests/unit/senior/16-visuals/fresh-types.test.ts` > "keeps allowed numbers supplied in the object form of diagram sources": passed in wf-check run 1 (`npm run test`: passed) |
| F6 / T5 | yes | `tests/unit/senior/16-visuals/fresh-types.test.ts` > "treats a full-width Latin unit as the same unit as its NFKC form": passed in wf-check run 1 (`npm run test`: passed) |
| F7 / T5 | yes | `tests/unit/senior/16-visuals/fresh-types.test.ts` > "ignores a zero-width space inside a unit": passed in wf-check run 1 (`npm run test`: passed) |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| none | | | | | |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/16-visuals/fix-a4.test.ts`: added three tests for the fix attempt 4 changes: object-form allowed numbers with all source kinds and full-width units; full-width/zero-width unit normalization on the source side and combined on the diagram side; unknown-unit case sensitivity retained after removing invisible characters. No existing test was changed or weakened.

## Check results
Run 1 (quick check, 7 test files: fresh-service-jobs, fresh-types, fix-a4, service.edge, types.edge, fix-a2, fix-a3):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
RESULT: PASSED

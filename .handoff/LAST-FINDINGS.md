# Senior tester findings, sanad/18-records-memory, round 1, attempt 2

## Summary
All eight earlier problems (F1/T1–F8/T8) are fixed: the three previously failing senior test files now pass. One new low-severity issue was introduced by the AI refusal check: it rejects ordinary English text containing "cannot provide" and falls back to the code-built summary.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T1 | yes | `completion.edge.test.ts` "does not treat a checklist item with status unanswered as answered for a high-risk solve": passed. `fix-a2.test.ts` "rejects a high-risk solve when a checklist item has no answer field": passed. |
| F2 / T2 | yes | `completion.edge.test.ts` "does not allow editing outcome to solved after a final test failed": passed. `fix-a2.test.ts` "leaves the record and project unchanged when editing outcome to solved is rejected after a failed test": passed. |
| F3 / T5 | yes | `completion.edge.test.ts` "leaves the project unchanged when a completion carries an invalid maintenance date": passed. |
| F4 / T8 | yes | `completion.edge.test.ts` "removes a cleared maintenance reminder from the saved record summary": passed. `fix-a2.test.ts` "keeps the hidden flag and other reminders in the summary when one reminder is cleared": passed. |
| F5 / T4 | yes | `similarity.edge.test.ts` "does not suggest a different fault on the same washing machine model": passed. |
| F6 / T3 | yes | `summary-job.edge.test.ts` "does not accept an invented torque value from the AI summary": passed. |
| F7 / T6 | yes | `summary-job.edge.test.ts` "does not store an AI refusal as the record summary": passed. `fix-a2.test.ts` "rejects an Arabic AI refusal and keeps the Arabic fallback summary": passed. |
| F8 / T7 | yes | `summary-job.edge.test.ts` "does not store an English AI summary for an Arabic record": passed. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | low | `AI_REFUSAL_PATTERNS` in `service.ts` matches "cannot provide" even without "I" (and the Arabic `/اسف/` alternative matches substrings such as "اسفل"), so a valid AI summary sentence is treated as a refusal and replaced by the deterministic fallback. | English solved record; scripted `records.summarise` returns `sentences: ["The damaged seal cannot provide a watertight fit.", "Cleaning the filter solved the draining problem."]` | Both valid English sentences are stored in the record summary. | `fix-a2.test.ts` "keeps a valid English AI summary sentence that uses cannot provide without being a refusal": failed; received `["Drain filter repair was solved.", "Cleaned the drain filter."]`. |

## Tests changed or added
- `tests/unit/senior/18-records-memory/fix-a2.test.ts`: added five tests covering the fix's new behaviour: checklist item with no answer field rejected (F1), rejected outcome edit leaves record/project unchanged (F2), clearing one reminder keeps hidden state and the remaining reminder in the summary (F4), Arabic refusal rejected (F7), and a false-positive case for the refusal check (N1). No existing tests were changed.

## Check results
Run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

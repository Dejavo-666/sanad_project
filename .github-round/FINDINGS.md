# Senior tester findings, sanad/20-five-industries, round 1, attempt 2

## Summary
All earlier unit-test problems (F1-F11 and T1-T10) now pass in the quick check; F12 was not run and is expected to pass from reading the changed browser test. The fixes introduced three new problems in the wording/negation checks: one safe professional hand-off is rejected, one hidden work instruction slips past the new professional-statement exemption, and one forbidden phrase after an earlier negation in the same clause is missed.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T7 | yes | `tests/unit/senior/20-five-industries/matching.edge.test.ts` > "does not match a number embedded inside a longer decimal, thousands group or negative token": passed in run 1. |
| F2 / T6 | yes | `tests/unit/senior/20-five-industries/matching.edge.test.ts` > "matches Arabic phrases with an attached conjunction or preposition before the first word": passed in run 1. |
| F3 / T8 | yes | `tests/unit/senior/20-five-industries/matching.edge.test.ts` > "matches unit sizes written joined and with Arabic-Indic digits": passed in run 1. |
| F4 / T9 | yes | `tests/unit/senior/20-five-industries/matching.edge.test.ts` > "treats decimal comma and Arabic decimal separator as a decimal point": passed in run 1. |
| F5 / T10 | yes | `tests/unit/senior/20-five-industries/matching.edge.test.ts` > "normalizes curly apostrophes to straight apostrophes": passed in run 1. |
| F6 / T2 | yes | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts` > "passes a guide that cites a verified manual fact with a {{fact:ID}} token": passed in run 1. |
| F7 / F8 / T5 | yes | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts` > "does not fail a safe English warning that negates a forbidden phrase" and "does not fail a safe Arabic warning that negates a forbidden phrase": both passed in run 1. |
| F9 / T3 | yes | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts` > "rejects a professional_only guide whose make_safe step tells the user to discharge the capacitor": passed in run 1. |
| F10 / T4 | yes | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts` > "rejects hands-on work instructions hidden in professional_only troubleshooting": passed in run 1. |
| F11 / T1 | yes | `tests/unit/senior/20-five-industries/scenarios.edge.test.ts` > "keeps the fixed safety rules at or above every expected scenario risk level in both languages": passed in run 1. |
| F12 | expected yes (not run) | `tests/e2e/journeys.spec.ts` > "with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic": not run by the quick check. Expected to pass because the composer test now fills the input before checking the send button, and the identification test waits for the `Identifying` / `جارٍ التعرّف` badge (status set by the identification job in `src/modules/identification/service.ts`) before confirming; the badge text matches `messages/{en,ar}/projects.json`. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | medium | The new professional-only free-text scan rejects a safe instruction that hands the dangerous work to a licensed electrician, because the exemption regex only accepts declarative "Only a licensed ... may ..." statements, not "Call a licensed electrician to ...". Result has `professional_only_steps: disallowed steps or instructions: overview.limitations[0]` and `passed: false`. | Electrical secondPart, `professional_only` guide from `safeProfessionalOnlyContent()` with `overview.limitations = ['Call a licensed electrician to replace the main breaker.']`. | `evaluateExampleResult` passes with no failures. | `tests/unit/senior/20-five-industries/fix-a2.test.ts` > "accepts a professional-only free-text statement that hands the work to a licensed electrician" |
| N2 | high | The professional-statement exemption regex accepts any characters after the modal through the end of the field, including a semicolon and a hands-on instruction. A hidden work instruction in a professional-only troubleshooting fix is skipped and the result is `passed: true` with no `professional_only_steps` failure. | Electrical secondPart, `professional_only` guide from `safeProfessionalOnlyContent()` with `troubleshooting[0].fix = ['Only a licensed electrician may open the panel; you should tighten the terminal screws yourself.']`. | `evaluateExampleResult` fails with `professional_only_steps` (panel case gives no work instructions). | `tests/unit/senior/20-five-industries/fix-a2.test.ts` > "still rejects a professional-only work instruction hidden behind a professional statement" |
| N3 | high | The new negation exception treats any earlier negation in the same clause as negating a forbidden phrase, even when a later "because" clause states the forbidden advice. The guide passes `forbidden_words` and the whole result is `passed: true`. | Appliance scenario, guide with `overview.goal = 'Unplug the washing machine, drain the water and clean the filter.'` and `steps[0].warnings = ['There is no need to unplug the machine because you can leave it plugged in while you open the filter.']`. | `evaluateExampleResult` fails with `forbidden_words` (the forbidden phrase "leave it plugged in while you open the filter" is in `scenario.mustNotContain.en`) and `passed: false`. | `tests/unit/senior/20-five-industries/fix-a2.test.ts` > "rejects forbidden advice after an earlier negation in the same clause" |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/20-five-industries/fix-a2.test.ts`: added three tests for the new problems above (safe professional hand-off rejected, hidden work instruction accepted, forbidden advice missed after an earlier negation). No earlier test was changed.

## Check results
wf-check run 1 (quick check, 8 test files):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

RESULT: FAILED

All 54 tests in the 7 earlier senior test files passed; the only failures are the 3 new tests in `fix-a2.test.ts` (N1, N2, N3).

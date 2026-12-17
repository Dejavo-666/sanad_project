# Senior tester findings, sanad/18-records-memory, round 1, attempt 3

## Summary
The one earlier problem (F1) is fixed: the valid English AI sentence with "cannot provide" is kept and the existing refusal tests still pass. The tightened refusal patterns opened new gaps: refusals using a typographic apostrophe or Arabic attached prefixes/pronouns are now accepted and stored as the record summary instead of falling back.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 | yes | `tests/unit/senior/18-records-memory/fix-a2.test.ts` > "keeps a valid English AI summary sentence that uses cannot provide without being a refusal": passed in wf-check run 1 (fix-a2 file passed all 5 tests). `summary-job.edge.test.ts` > "does not store an AI refusal as the record summary" also passed. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | medium | Requiring a straight apostrophe after the first-person "I" means a refusal with a typographic apostrophe does not match, so the refusal is stored as the AI summary instead of the deterministic fallback. | `I’m unable to help with that.` (U+2019 apostrophe) | Fallback summary sentences containing the project title and no refusal text. Error: `expected 'I’m unable to help with that. Check t…' not to contain 'unable to help'` | `tests/unit/senior/18-records-memory/fix-a3.test.ts` > "replaces an English refusal written with a typographic apostrophe" (fails) |
| N2 | medium | The new Arabic letter lookbehind rejects refusal words with an attached conjunction prefix, so a refusal starting with `فأعتذر` does not match and is stored in the summary. | `فأعتذر، لا أملك معلومات كافية عن هذا الطراز.` | Fallback summary sentences containing the project title and no refusal text. Error: `expected 'فأعتذر، لا أملك معلومات كافية عن هذا …' not to contain 'فأعتذر'` | `tests/unit/senior/18-records-memory/fix-a3.test.ts` > "replaces an Arabic refusal with an attached conjunction prefix" (fails) |
| N3 | medium | The new end boundary on the Arabic capability-refusal phrase rejects inflected words with an attached pronoun, so a refusal using `تقديمه` does not match and is stored in the summary. | `لا أستطيع تقديمه.` | Fallback summary sentences containing the project title and no refusal text. Error: `expected 'لا أستطيع تقديمه. المشكلة تحتاج إلى ف…' not to contain 'لا أستطيع تقديمه'` | `tests/unit/senior/18-records-memory/fix-a3.test.ts` > "replaces an Arabic refusal that uses an attached pronoun on تقديم" (fails) |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/18-records-memory/fix-a3.test.ts`: new file for attempt 3; adds one passing test for the new Arabic boundary behaviour (a valid sentence containing `اسفل` is kept) and three tests for the refusal-detection regressions opened by the tightened patterns. No existing tests were changed.

## Check results
Run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
RESULT: FAILED

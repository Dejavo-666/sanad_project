# Senior tester findings, sanad/18-records-memory, round 1, attempt 4

## Summary
All three earlier problems (F1, F2, F3) are fixed. The fix introduces one new problem: attached pronouns on the ة-ending refusal verbs (مساعدة, الإجابة) still are not recognised.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 | yes | `tests/unit/senior/18-records-memory/fix-a3.test.ts` > "replaces an English refusal written with a typographic apostrophe": passed in wf-check run 1. |
| F2 | yes | `tests/unit/senior/18-records-memory/fix-a3.test.ts` > "replaces an Arabic refusal with an attached conjunction prefix": passed in wf-check run 1 (guard test for "اسفل" also passed). |
| F3 | yes | `tests/unit/senior/18-records-memory/fix-a3.test.ts` > "replaces an Arabic refusal that uses an attached pronoun on تقديم": passed in wf-check run 1. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | high | The added pronoun suffix only attaches to the bare form `مساعدة`/`الإجابة`, but with a pronoun the ة becomes ت (`مساعدته`, `مساعدتها`, `الإجابته`), so the refusal is not detected and is stored as the record summary. | Arabic record, AI sentences: `["لا أستطيع مساعدته.", "المشكلة تحتاج إلى فني."]`, title `"إصلاح مصفاة الغسالة"` | Refusal replaced by fallback summary containing `"إصلاح مصفاة الغسالة"` | `tests/unit/senior/18-records-memory/fix-a4.test.ts` > "replaces an Arabic refusal with an attached pronoun on مساعدة": failed; received `'لا أستطيع مساعدته. المشكلة تحتاج إلى فني.'` |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/18-records-memory/fix-a4.test.ts`: added for new behaviour the worker added (widened refusal patterns): typographic apostrophe in `can’t`, attached `و` prefix with `آسف`, and attached pronoun on `مساعدة` (this last test fails as N1).

## Check results
wf-check run 1 (quick check):

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1)

RESULT: FAILED

# Senior tester findings, sanad/23-regional, round 1, attempt 2

## Summary
All 13 automatic-check failures and all 10 earlier tester findings are fixed and their tests pass. The new range-dash regex in `extractTranslationNumbers` introduces one new medium problem: a negative number preceded by a word and a space loses its minus sign.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T9 | yes | `tests/unit/senior/23-regional/data-service.test.ts` > "finds a supplier city filter regardless of Arabic diacritics" — passed |
| F2 / T2 | yes | `tests/unit/senior/23-regional/packs-licensing-prompts.test.ts` > "includes the shared untrusted-content rule in the supplier search system prompt" — passed |
| F3 / T3 | yes | `tests/unit/senior/23-regional/translation-checks.edge.test.ts` > "extracts both numbers from ranges when the unit is repeated after the dash" — passed |
| F4 / T3 | yes | `tests/unit/senior/23-regional/translation-checks.edge.test.ts` > "accepts a faithful translation of a range whose unit is repeated on both ends" — passed |
| F5 / T10 | yes | `tests/unit/senior/23-regional/translation-service.test.ts` > "keeps the returned untranslated paths consistent when two translation requests race" — passed |
| F6 / T4 | yes | `tests/unit/senior/23-regional/translation-service.test.ts` > "does not let a queued translation of an older guide version take over a newer active version" — passed |
| F7 / T8 | yes | `tests/unit/senior/23-regional/ui-and-prices.test.ts` > "renders the admin approval status badges in Arabic instead of raw English status tokens" — passed |
| F8 / T1 | yes | `tests/unit/senior/23-regional/units.edge.test.ts` > "keeps the converted value of a length range correct when the ends cross the unit threshold" — passed |
| F9 / T1 | yes | `tests/unit/senior/23-regional/units.edge.test.ts` > "keeps the converted value of a mass range correct when the ends choose different units" — passed |
| F10 / T5 | yes | `tests/unit/senior/23-regional/units.edge.test.ts` > "parses a combined value string that starts with Arabic-Indic digits" — passed |
| F11 / T5 | yes | `tests/unit/senior/23-regional/units.edge.test.ts` > "parses a combined value string with a spaced unit such as N m" — passed |
| F12 / T6 | yes | `tests/unit/senior/23-regional/units.edge.test.ts` > "converts standard square millimetre area written as mm² or mm2 with comma or point" — passed |
| F13 / T7 | yes | `tests/unit/senior/23-regional/units.edge.test.ts` > "converts an Arabic range using إلى and keeps the converted range readable" — passed |
| T1 | yes | Covered by F8/F9 tests above — both passed |
| T2 | yes | Covered by F2 test above — passed |
| T3 | yes | Covered by F3/F4 tests above — both passed |
| T4 | yes | Covered by F6 test above — passed |
| T5 | yes | Covered by F10/F11 tests above — both passed |
| T6 | yes | Covered by F12 test above — passed |
| T7 | yes | Covered by F13 test above — passed |
| T8 | yes | Covered by F7 test above — passed |
| T9 | yes | Covered by F1 test above — passed |
| T10 | yes | Covered by F5 test above — passed |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | medium | The widened range-dash normalisation `(?<=[0-9A-Za-z\u0600-\u06FF°º²³%)])\s*-\s*(?=\d)` matches a space before a minus sign when a word/unit letter precedes that space. It turns `-5°C` after "at" ("at -5°C") into `5°C` in number extraction, so a translation that drops the minus sign is accepted as matching the source numbers. | `extractTranslationNumbers('Keep the freezer at -5°C.')` returns `['5']`; `validateTranslatedField('Keep the freezer at -5°C.', 'احفظ المجمد عند 5 درجة مئوية.')` returns `{ ok: true }` | `['-5']`; `{ ok: false }` | `tests/unit/senior/23-regional/fix-a2.test.ts`: "keeps the sign of a negative number after a word"; "rejects a translation that drops the minus sign from a negative value" |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/23-regional/fix-a2.test.ts`: new file with two tests for the negative-number sign regression opened by the range-dash fix. No existing tests were changed.

## Check results
Run 1 (quick check):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

RESULT: FAILED

Only the two new tests in `fix-a2.test.ts` failed; all 6 earlier test files passed (65 tests passed, 2 failed).

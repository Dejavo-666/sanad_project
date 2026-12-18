# Senior tester findings, sanad/21-academy-full, round 1, attempt 2

## Summary
17 of the 18 earlier items are fully fixed and T3 is partly fixed: all named tests pass, but the new gas-action matcher still misses "turn/switch ... on" and rejects two safe observe-only phrasings. No other new problems were found.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 | yes | `tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts` > "rejects an electrical practical whose marking list asks for hands-on work" passed in quick check run 1. |
| F2 | yes | `tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts` > "rejects an electrical practical whose required photo asks for hands-on work" passed in quick check run 1. |
| F3 | yes | `tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts` > "rejects a gas practical that tells the learner to open the gas valve" passed in quick check run 1. |
| F4–F9 | yes | `tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts` all 7 tests passed in quick check run 1. |
| F10 | yes | `tests/unit/senior/21-academy-full/practice-ui.edge.test.ts` > "gives every diagram part button and note panel a unique DOM id even when ids sanitize alike" passed; added `fix-a2.test.ts` > "points each colliding diagram part button at its own note panel via aria-controls" also passed in quick check run 1. |
| F11 | yes | `tests/unit/senior/21-academy-full/practice-ui.edge.test.ts` > "uses the send-report message on the lesson report submit button" passed in quick check run 1. |
| T1 | yes | `tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts` > "normalises critic text the same way as the claim scanner" passed in quick check run 1. |
| T2 | yes | Same fix as F1/F2; both named tests above passed, and code read confirms title, description, instructions, requiredPhotos and markingList in en/ar are checked. |
| T3 | partly | Named test "rejects a gas practical that tells the learner to open the gas valve" passed, but `fix-a2.test.ts` > "rejects gas practicals that turn the gas valve or heater on" failed: "turn the gas valve on" and "switch the gas heater on" returned `ok: true` (see N1). |
| T4 | yes | `tests/unit/senior/21-academy-full/practice-ui.edge.test.ts` unique-id test and added `fix-a2.test.ts` aria-controls test both passed in quick check run 1. |
| T5 | yes | `tests/unit/senior/21-academy-full/practice-ui.edge.test.ts` own-message test passed; `LessonReportForm.tsx` line 90 uses `reportMistakeSubmit`, and both message files define it. |
| T6 | yes | Read `content/academy/practicals.json` line 1348: `plumb-l2-valves-angle-valve-operation` `markingList.ar[0]` is now "وُصف موضع المقبض المغلق."; grep found no remaining "وُضع وُصف". |
| T7 | yes | Static read: `critic.ts` is 36 lines, `content-checks.ts` 226 lines, `service.ts` 13 lines, and the focused split files exist and re-export through the facades; existing service/content/critic tests passed. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| N1 | high | The new gas-action regex misses the common "turn/switch <object> on" word order, so a gas practical instruction can still pass the observe-and-record-only check. | Gas module `plumb-l2-gas-water-heaters`, `instructions.en[0] = "Turn the gas valve on, then look at the pilot flame."` or `"Switch the gas heater on before taking the photo."` | `checkAcademyContent` rejects with an /observe-and-record/ error | `tests/unit/senior/21-academy-full/fix-a2.test.ts` > "rejects gas practicals that turn the gas valve or heater on" (FAILED: both labels accepted) |
| N2 | medium | The new gas-action lookahead maps ordinary words such as "start" or adjectival "open" to "remove" whenever any gas word follows in the sentence, so safe observe-only text is rejected as hands-on. | Gas module `plumb-l2-gas-water-heaters`, `instructions.en[0] = "Start your observation at the gas meter and write down the reading."` or `requiredPhotos.en[0] = "A photo of the open meter cupboard beside the gas valve"` | Accepted (`ok: true`, no observe-and-record issue) | `tests/unit/senior/21-academy-full/fix-a2.test.ts` > "accepts observe-only gas wording that starts or stays open before a gas word" (FAILED: both labels rejected) |

## Tests changed or added
- `projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts`: added 5 tests for the new gas-action handling (English/Arabic dangerous cases, negation, "turn/switch ... on", safe start/open wording) and for the new diagram `aria-controls`/panel-id mapping. No existing tester tests were changed.

## Check results
Quick check run 1:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1)
RESULT: FAILED

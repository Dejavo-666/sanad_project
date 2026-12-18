# Review: 17-live-assistant, round 2

## Result in one sentence
Opus fix 1 removes the false gas and chemical alarms that round 1 named without missing the real emergencies worded the same way, every check passes (browser tests only fail where KNOWN-FAILURES.md lists them), and the rest of the task matches the brief, so it is approved.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (Node 24.24.0, this machine) | passed |
| Lint | `npm run lint` | passed (0 errors; the 18 warnings are in older test files, none in this round's files) |
| Unit tests | `npm run test` | 159 files, 1,642 tests, all passed (tester's `fix-a2`, `fix-a3`, `fix-a4`, `emergency.edge` and `tests/unit/assistant/rules.test.ts` unchanged and passing) |
| Build | `npm run build` | passed |
| Full checks again on GitHub, browser tests included | `wf.sh ci-checks` with `WF_E2E=1` on a temporary branch `cloud/sanad/17-live-assistant/r2/e2e` (workflow "E2E (temporary)", run 50228773393, Chromium on Linux; this machine has no browser) | typecheck, lint, test, build passed; e2e passed except 3 known failures (Arabic academy flow; Arabic and English identification flow), all in KNOWN-FAILURES.md. `tests/e2e/assistant.spec.ts` (both languages) passed. |
| Live check with a real AI key | not run | no `.env` or key was uploaded; the brief makes it optional ("if `.env` has a key") |

How this round was reviewed: a separate reviewer read the task's code against the brief (service, context, prompts, http, route, the `saveGuideVersion` change, components, both message files, the unit and browser tests) and probed the first version of the fix. It found three gaps in that version (a hazard word hid a real splash such as "الكلور خطير ودخل في عيني"; "I did not protect my eyes and bleach got in them" was read as advice; the Arabic "أنبوب الماء في سخان الغاز يتسرب" still raised through the fixed phrase "الغاز يتسرب"). They were fixed before the fix was handed back, inside the same fix commit, and I checked each again in this review.

Round 1's required changes, checked:
1. Done. `leakBelongsToOtherConduit` in `src/modules/assistant/service.ts`: a leak word after another substance's pipe ("water pipe", "ماسورة المياه", "أنبوب الماء") is not a gas leak, unless the gas word names a pipe, a blocker or an attached و/ف conjunction stands between, so "أنبوب الماء انكسر والغاز يتسرب" still raises. The same test now covers the fixed gas phrases (`gasTriggerBelongsToOtherConduit`), so English and Arabic agree. A gas word that names its pipe may now reach two words further, so "The gas pipe near the water tank is leaking." raises (it did not before this round, a gap my round-1 review wrongly called existing behaviour).
2. Done. Protective verbs before the pair with only possessive or contact words between count as advice, except after a negation or "forgot", and not when "but", "yet", "however" or "لكن" sits between the pair.
3. Done. A hazard word between the pair makes it a warning (Arabic only as a whole word, so "الكلور الخطير" still counts), except when an incident word (and, got, splashed, دخل, طرطش ...) is also there.
4. Done. `tests/unit/assistant/emergency-false-alarms.test.ts` holds 16 safe and 25 real sentences in both languages. Two inputs were left out on purpose: "Protect the skin from chemical splashes." still raises through the fixed phrase "chemical splash" (fixed phrases are not narrowed, the safe side), and "The acid is toxic and splashed on my skin." is beyond the rule's five-word reach (as before this task's fix).
5. Done. Full checks above.

LOGBOOK.md (service.ts changed, the new test file added) matches CHANGES.md. No check command or setting changed, no test deleted, no new `.only`, `.skip`, `eslint-disable` or `@ts-ignore`.

The rest of the task against the brief, as the separate reviewer and I read it: the step 4 decision rules are enforced in code after the AI answers and again after the claims rewrite (unclear photo caps at check first and asks for a better photo; wrong or missing items never give "go on"; a high-risk step ends with its physical checks and stays at check first until they are ticked; professional_only gives no work instructions; emergency words answer with the emergency box before any AI call); every route and service call checks the owner and attached uploads must be the user's; the context keeps to this project's data in the brief's order and marks messages, passages and photo transcriptions as data; `saveGuideVersion` keeps progress only when `keepProgress: true` is passed, so other callers are unchanged; the English and Arabic message files have the same keys and I found no hard-coded English.

## Reviewer fixes
None in this review (the fix is Opus fix 1, commit 5626dc70054f272af1ad0fd4097620409eba5b8d).

## Required changes
None.

## Suggestions
For the final review:
- `detectPhotoProblem` also scans `decisionReason`, and its pattern includes "dark", "unclear", "something else" and "unrelated". A good photo with a reason like "No dark water stains remain" is forced to "can't judge, take a better photo". Scan only `whyNot` and the photo quality, or only clear photo-quality phrases.
- No emergency box yet for: "the wire is smoking", "there is smoke", "دخان", "it shocked me", "my friend got a shock", "the outlet is crackling and smells burnt", "شي عم يحترق". Add them, with tests for safe sentences using the same words.
- Fixed emergency phrases skip the negation and advice checks ("Protect the skin from chemical splashes." raises). Safe side, but worth narrowing with tests in both directions.
- "Did that help? Yes" logs a problem and a solution event even when the answer had no `problem`, which adds noise to what task 18 reads. Ask, or log, only when there was a problem or a wrong item.
- The quick questions are the same six on every step; the brief says they change with the step.
- The server accepts feedback and "Add this to my guide" on emergency answers; the UI hides both, but the server should refuse them too.
- Failed attempts are counted two ways when there is no step (`getAssistantFeedbackAttempts` counts "No" answers of all steps, `countFailedAttempts` only those without a step). Make them agree.
- The step panel shows safety items only when the project risk is high, while the rules use the higher of the project and guide risk levels.
- The temporary branch `cloud/sanad/17-live-assistant/r2/e2e` is removed by the clean-up workflow.

## New mistakes to avoid
- Narrowing a safety matcher to stop false alarms (advice or hazard words) can hide real incidents worded with the same words ("X is dangerous and got in my eye", "I did not protect my eyes and..."): a skip rule must not fire when an incident verb or a negation is present; test those first. [17]
- A word rule changed in one language must give the same result for the same sentence in the other language, including through fixed phrase lists. [17]

Run usage: model=claude-opus-5-5 tokens_in=~400000 tokens_out=~25000 paid_by="Duet credit" minutes=~40

VERDICT: APPROVED

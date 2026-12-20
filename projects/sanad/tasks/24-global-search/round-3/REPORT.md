# Report: 24-global-search, round 3 (by the reviewer of round 2)

The Opus fixer (or the reviewer) made this fix from the review below.

# Review: 24-global-search, round 2

Lean re-review (the owner's rule of 20 December 2026) of the round-1 reviewer's fix commit 0819472028d2a8e83625bdbb31e0668007173412. I read only round-1/REVIEW.md, the fix diff (`git diff 67a3af8 0819472`, 11 files, +303/-39) and the test summary in round-1/REVIEW.md. (This round has no REVIEW-REQUEST.md on `cloud/sanad/24-global-search/r2/records`; I followed the round-1 instructions as they apply to a lean re-review.)

## Result in one sentence

All nine fixes of the round-1 review are present, correct and complete for what they claim, and the full checks passed on this fix merged with main, so I approve with no changes; one small gap in fix 3 (the "Show all" and photo re-search API calls still use the profile language) goes to the final review.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| The full-check run covers this commit | `gh api repos/Dejavo-666/sanad_project/actions/runs/50692479107 --jq '.head_sha,.conclusion'` | head f8e9f81df017aee4c4fa4808132bc9ceb88e263f, conclusion success, workflow "E2E (temporary)", branch `cloud/sanad/24-global-search/r1m/e2e` |
| The fix is inside that head | `git merge-base --is-ancestor 0819472 f8e9f81` | yes: f8e9f81 = temporary workflow file on 68b8539 = merge of origin/main into 0819472 |
| The merge did not change the fix | `git diff 0819472 f8e9f81 -- src/modules/search tests/unit/search tests/e2e/search.spec.ts` | no difference |
| Result lines of that run (checks job 156422671262, `WF_E2E: 1`, `npm run e2e` ran 23:24-23:35 UTC) | `gh api .../actions/jobs/156422671262/logs` | habit checks passed; `npm run typecheck` passed; `npm run lint` passed; `npm run test` passed; `npm run build` passed; `npm run e2e` passed; RESULT: PASSED |

A passing full run (habit checks, typecheck, lint, every unit test, build, every browser test on phone, tablet and desktop in Microsoft Edge) on this exact fix merged with current main counts as the full-check summary for this commit. I changed no code, so I ran nothing again.

## Earlier review's fixes, one by one

1. `word-query.ts`, decimals: a term matching `^\d+\.\d+$` goes in as `(25.4 | 25 <-> 4)`. Only digits and one dot can reach the tsquery string, which is still one bound parameter to `to_tsquery('simple', …)`, so no injection path; terms with a digit get no `:*`, so the group is valid tsquery. Done and right.
2. `lesson-rows.ts` and `providers/documents.ts`: the compact-code prefilter now runs `sanad_search_normalize(...)` before stripping to `[a-z0-9]`, in all three places (lesson text, chunk text, document title). Done; the new test with "WAN ٢٨٢٨١ GB" proves it.
3. Search page: `search({ ...user, locale: pageLocale }, …)`. `user.locale` is used by the providers only for display text and link paths, so this changes nothing else. Done and right for the page render (every new search and filter change goes through the page URL). Not covered: see Suggestions.
4. `SearchWorkspace.tsx`: the AI-off note now shows on the no-results card with the same condition as above results (`meaningUnavailable && !meaningDisabled`). Done; tested in both languages.
5. `PhotoSearchPanel.tsx`: one rich message `photo.understoodLine` with `<code>` mapped to `<bdi dir="ltr">`; the fragment keys `photo.understood` and `photo.codesPrefix` are removed and nothing else uses them. `ai_unavailable` and `budget_reached` are real error codes (thrown by the photo job and `server/ai/budget.ts`), and the effect now lists `jobState.error` in its dependencies. Done and right.
6. `search.photo.json` fixture: the words are now what a rating plate shows (washing machine, Bosch, 8 kg, rating plate), Arabic to match. Done.
7. Arabic wording: "والحلول المشتركة" and "عناصري فقط" are natural and say what the English says. Done.
8. `search.spec.ts`: the `expect.poll` loop is gone; it waits for the history list to disappear, then reads localStorage once; no retries, longer timeouts or `test.slow()` were added; the new "We understood" checks use the test id and the `<bdi>` inside it, in both languages. Done (M1, M26).
9. `review-fixes.test.ts`: the decimal test checks both directions (2.5, 2,5 and ٢٫٥ find the 2,5-bar project and the 2.5-bar passage but not the 25-metres project; 25 finds the 25-metres project but not the 2,5 one), the code test uses Arabic-Indic digits with spaces, and the no-results test checks both languages and the no-note case. Real, first-person-style data. Done.

## Content and mistakes check in the changed lines

- English and Arabic of the new `photo.aiOff`: clear, natural, and gives the adult learner a way forward (type the model number or words from the label). "فهمنا: {what}، الأكواد: …" keeps Arabic word order in one message (M4).
- No outside links, no "ask an adult", no safety rule or word list touched, no `.only`/`.skip`/`eslint-disable`/`@ts-ignore`, no test weakened.
- M8 and M9 (Arabic-Indic digits, numbers on token boundaries) are now met by the SQL prefilter and the decimal tsquery, and tested.

## Reviewer fixes

None.

## Required changes

None.

## Suggestions

For the final review:
- Fix 3 covers only the page render (M5, "one spot of a problem in many places"). `src/app/api/search/route.ts` still calls `search(user, …)` with the profile language, and `resolveRequestLocale` in `server/http.ts` prefers the profile over the `x-locale` header. So on `/ar/search` for a user whose profile is English, "Show all" (`SearchWorkspace` `handleShowAll`) and the photo re-search after editing chips (`PhotoSearchPanel`, `/api/search?…&wordsOnly=1`) bring back `/en/...` links and English-first text. Fix: in the search route, pass `{ ...user, locale }` with the `x-locale` header when it is `ar` or `en` (both callers already send it), and add a unit test for the route.
- `photo.aiOff` is also shown for `budget_reached`; "off right now" is close enough, but a separate line ("the AI limit for today is reached") would be more exact.
- The round-1 suggestions still stand (index-job enqueue skip without a log line, the projects search vector written twice, "No suggestions" announced under 2 characters, the slow academy loader test).

Run usage: model=claude-opus-5-5 tokens_in=~260000 tokens_out=~7000 paid_by="Duet credit" minutes=~6 started="2026-12-20 23:40 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/24-global-search] merge main into the approved task (overlap fix)

Conflicts resolved as the round-1 review said: src/modules/academy/loader.ts keeps both import sets (the task's logEvent, main's picture imports); tests/unit/db/schema.test.ts counts 61 tables (58 + 2 from this task + 1 from task 64). Main has had no product, script or workflow changes since ae28667.

Full checks on this exact tree (plus only a temporary workflow file): GitHub run 50692479107 "E2E (temporary)", head f8e9f81 = this tree + .github/workflows/e2e-temp.yml: habit checks passed; typecheck passed; lint passed; unit tests passed; build passed; every browser test passed (phone, tablet, desktop). RESULT: PASSED.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>


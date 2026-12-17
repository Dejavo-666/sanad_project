# Report: 12-manual-search, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 12-manual-search, round 2

## Result in one sentence
Round 1's instructions 1 to 6 were carried out as written and every check passes, including the 12 senior tests (unchanged), but instruction 4's new fallback rule lets a short all-capital name such as `OMAR`, `ALI` or `JOHN` reach the outgoing search queries, which the round 1 code blocked, so this personal-data regression goes back to the fixer with one instruction.

## Checks I ran
Worktree: `.wt/sanad-12-manual-search/projects/sanad/product` at commit `29330a9efffaa8f61226bc273fdf4a27a23dd6e5` (fixer commit; its parent `29a24d0` is a merge of main that changes none of this task's files: between `5fb9ec6` and `29a24d0` only lesson content and `messages/{en,ar}/academy.json` changed). Node v24.22.3 from `/opt/node24` (the project asks for `>=24`; the machine default is v22). Dependencies: `npm ci --ignore-scripts`.

This round has no FINDINGS.md or PRECHECK.md (the reviewer of round 1 wrote it, not a worker), so I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed (0 errors, 10 warnings, all in other tasks' files: accounts, home, projects header) |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: 64 files, 702 tests. This includes all 12 senior round-2 tests that failed in round 1 and the fixer's new `tests/unit/manual-search/query-safety.test.ts`. |
| Senior tests unchanged | `git diff --stat 5fb9ec6 29330a9 -- tests/unit/senior/12-manual-search` | no changes |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test -c <temporary config> tests/e2e/manual-search.spec.ts --retries=2`, Chromium at `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, port 3100 | passed: 2 passed, 2 flaky (passed on retry), 2 skipped (tablet, by design). Both first-try failures were inside task 10's identification steps: `Expected substring: "97%" Received string: "Likely·60%"` (phone, English) and `identification-upload-panel ... element(s) not found` (desktop, Arabic). The round 1 review showed the same flakiness on main without this task. Nothing failed in a manual-search step. |
| Probe of the query builder | temporary unit test (deleted, not committed) calling `buildManualSearchQueries` with fallback `searchTerms` | `'LAYLA ALI WAN2828'` gives `ALI WAN2828 Washing machine ...`, `'OMAR WAN2828'` gives `OMAR WAN2828 ...`, `'Mr JOHN SMITH WAN2828'` gives `JOHN WAN2828 ...`. With the round 1 code (`5fb9ec6`), all three gave `WAN2828` only. See Required change 1. |
| Live check (Bosch WAN28281GB) | not run | Needs a real key in `.env`; none was uploaded. The brief asks for it only "if `.env` has a key", so it does not block. |

Chromium was used in place of Microsoft Edge through a temporary config that changed only the browser. It was deleted and not committed.

### Round 1 instructions, one by one
1. English street address and P.O. box: both patterns added exactly as given in `types.ts` `sensitivePatterns`; bare `drive`/`box` not added. Test for `Hard drive`, `Gear box` and `KD-55X85J` added. Done.
2. Arabic address pattern replaced exactly as given (`(?:ال)?حي`, `عمارة`, `ص.ب`, `صندوق بريد`). Tests for `عمارة النور 12`, `الحي الشرقي 12`, `ص.ب 1234`, `حي الرابية 12`, `حيّ الرابية 12`, and `بوش` / `غسالة صحون` not matched. Done.
3. Phone pattern added exactly as given, with the test for `WAN28281GB`, `60 x 85 cm`, `M8 x 1.25`. Done.
4. `extractFallbackProductTerm` now splits on `[\s\-_./]+` and keeps segments with a digit or 1 to 4 capital letters. The early return for one token was removed, which gives the same result for one-token terms. Done as written, but see Required change 1.
5. `normalizeMatchText`: invisible characters removed before the punctuation replacement; alef forms, alef maqsura and taa marbuta unified. Done.
6. `getLatestManualSearch`: filters by `manualSearches.query` in the database when `storedQuery` is set, `.limit(1)`, `rows[0]`; the null case is unchanged. Done.
7. Log book backfill: not done. This round's LOGBOOK.md is made by git and matches CHANGES.md for this round's 3 files, so nothing from this round is missing from it. The older files from round 1 are still not described anywhere. This is not a safety or data problem, so I list it under "For the final review" and do not block on it.

### Guard
There is no PRECHECK.md for this round, so nothing is flagged. I checked the diff myself: the fixer commit adds no `.only`, `.skip`, `eslint-disable` or `@ts-ignore`, changes no check command or check settings file, and deletes no test. The flags kept in round 1 (two `eslint-disable-next-line react-hooks/exhaustive-deps` lines, two tablet `test.skip` lines, the `vitest.config.ts` stub) are unchanged, and round 1's reasons for keeping them still hold.

## Reviewer fixes
None. The one problem concerns personal data in outgoing queries, which my role file says I must not fix myself.

## Required changes
1. **Short all-capital names leak into the search queries (personal data, regression).** File `projects/sanad/product/src/modules/manual-search/types.ts`, function `extractFallbackProductTerm` inside `buildManualSearchQueries` (lines 419-439). The new rule keeps every segment that is 1 to 4 capital letters, and it now does this for words separated by spaces too. Before this round, a term of several words separated by spaces kept only the words with a digit. Product labels are often printed in capitals, and `searchTerms` comes from what the AI read off the photos, so a name on a sticker now reaches Google: `searchTerms: ['OMAR WAN2828']` gives the query `OMAR WAN2828 Washing machine service manual`, `'LAYLA ALI WAN2828'` gives `ALI WAN2828 ...`, `'Mr JOHN SMITH WAN2828'` gives `JOHN WAN2828 ...`. The brief says names are never sent.
   How to fix (keep the `manufacturer`/`brand` early return as it is):
   - First split the term on whitespace (`/\s+/`). If there is more than one word, keep only the words that contain a digit (after `normalizeDigits`), as in round 1. If there is one word, keep it.
   - Then split each kept word on `/[\-_./]+/` and apply the current segment rule to that word only (a segment is kept if it has a digit or matches `/^[A-Z]{1,4}$/`). If every segment of the word is kept, keep the word unchanged; otherwise keep only its kept segments.
   - Return the kept parts joined with one space, or `null` if nothing is left.

   Expected, with manufacturer and model `null` and item type `Washing machine`: `'OMAR WAN2828'`, `'LAYLA ALI WAN2828'`, `'Mr JOHN SMITH WAN2828'`, `'Layla Ali WAN2828'` and `'Layla-Ali-WAN2828'` each give queries that contain `WAN2828` and none of `OMAR`, `LAYLA`, `ALI`, `Ali`, `JOHN`, `SMITH`, `Mr`, `Layla`. `'KD-55X85J'` and `'WAN-2828'` stay unchanged. Add these cases to `tests/unit/manual-search/query-safety.test.ts`. Do not edit any file in `tests/unit/senior/12-manual-search/`.
   I tried exactly this on a scratch copy (about 14 lines replacing the body after the brand check). With it, `npx vitest run tests/unit/manual-search tests/unit/senior/12-manual-search` passed 106 of 106, and all the examples above behaved as expected. I then reverted it; nothing was committed. One case remains that no rule based on the letters alone can catch: a short capital name joined to the code with a hyphen and no space (`ALI-WAN2828`) looks exactly like `KD-55X85J`. That is acceptable and does not need to be handled.

After the change, run typecheck, lint, all unit tests and build again.

## Suggestions
For the final review:
- Round 1's instruction 7 (log book) is still open: the files changed in round 1 (migration `0012_manual_search.sql`, `documents/service.ts`, `vitest.config.ts`, the components, messages and tests) are not described in any log book row.
- The phone pattern also drops model values made only of spaced digit groups, for example `HW 12 345 678` or `2020-01-15`. The search then runs with only manufacturer and item type. That is the safe direction, but worth knowing.
- A search term labelled with `brand` or `manufacturer` is sent with the label word itself (`'brand Bosch'` gives `brand Bosch Washing machine ...`) and is not filtered further. This existed before this round. It only matters when there is no manufacturer field, but stripping the label word would give cleaner queries.
- From round 1, still open: `tests/e2e/manual-search.spec.ts:113` and `:263` wait only 5 seconds for the panel after confirming the product; task 10's identification flow is flaky on main (60% instead of 97%); the concurrency lock in `startManualSearch` works inside one process only.

VERDICT: CHANGES REQUIRED

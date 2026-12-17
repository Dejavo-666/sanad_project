# Report: 12-manual-search, round 4 (by the reviewer of round 3)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 12-manual-search, round 3

## Result in one sentence
Commit `96c5b11` carries out round 2's required change 1 exactly as written: names typed in capitals before a model code (`OMAR WAN2828`, `LAYLA ALI WAN2828`, `Mr JOHN SMITH WAN2828`, `Layla Ali WAN2828`, `Layla-Ali-WAN2828`) now send only `WAN2828`, real model codes (`KD-55X85J`, `WAN-2828`) stay unchanged, nothing regressed, and every check I ran passed, so the round is approved.

## Checks I ran
Worktree: `.wt/sanad-12-manual-search/projects/sanad/product` at commit `96c5b11d47706085278e527335a458da8deaa6f4` (branch `cloud/sanad/12-manual-search/r3/work`). Its parent is `29330a9`, the round 2 fixer commit. `git diff --stat 29330a9 96c5b11` shows 2 files changed: `src/modules/manual-search/types.ts` (+23/-14) and `tests/unit/manual-search/query-safety.test.ts` (+21). Node v24.22.3 from `/opt/node24` (the project asks for `>=24`). Dependencies: `npm ci --ignore-scripts`.

This round has no FINDINGS.md or PRECHECK.md (the reviewer of round 2 wrote it, not a worker), so I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (plus `npx tsc --noEmit`, exit code 0) | passed |
| Lint | `npm run lint` | passed: exit 0, 0 errors, 10 warnings, all in other tasks' files, the same as round 2 |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: 64 files, 707 tests. Round 2 had 702; the 5 new tests are the `it.each` cases added to `query-safety.test.ts`. |
| Senior tests unchanged | `git diff --stat 29330a9 96c5b11` | no file in `tests/unit/senior/12-manual-search/` changed |
| Build | `npm run build` | passed (exit 0) |
| Browser tests | `npx playwright test -c <temporary config> tests/e2e/manual-search.spec.ts --retries=2`, Chromium at `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, port 3100 | passed (exit 0): 2 passed, 2 flaky (passed on retry #1), 2 skipped (tablet, by design). Both first-try failures were in task 10's identification steps (`createProjectWithConfirmedProduct`): phone, English: `Expected substring: "97%" Received string: "Likely·60%"` (line 91); desktop, Arabic: `identification-upload-panel ... element(s) not found` (line 86). These are the same two flaky steps the round 1 and round 2 reviews saw on main. No manual-search step failed. |
| Probe of the query builder | temporary unit test (deleted, not committed) calling `buildManualSearchQueries` with `manufacturer: null`, `model: null`, item type `Washing machine` and one fallback search term | `OMAR WAN2828`, `LAYLA ALI WAN2828`, `Mr JOHN SMITH WAN2828`, `Layla Ali WAN2828`, `Layla-Ali-WAN2828`, `WAN2828 OMAR`, `Bosch WAN28281GB` give `WAN2828 ...` (or `WAN28281GB ...`) only. `KD-55X85J`, `WAN-2828` and `Sony KD-55X85J` keep the code `KD-55X85J` / `WAN-2828` unchanged. `OMAR` alone is dropped (no digit), and the query is `Washing machine service manual`. |
| Live check (Bosch WAN28281GB) | not run | Needs a real key in `.env`; none was uploaded. The brief asks for it only "if `.env` has a key", so it does not block. |

Chromium was used in place of Microsoft Edge through a temporary config that changed only the browser (`channel: 'msedge'` replaced by `launchOptions.executablePath`). It was deleted and not committed; `git status` in the worktree is clean.

### Round 2 required change 1, step by step
- The `manufacturer`/`brand` early return is unchanged (`types.ts` lines 420-423).
- The term is split on `/\s+/`; with more than one word only the words that contain a digit (after `normalizeDigits`) are kept; one word is kept as it is (lines 430-432).
- Each kept word is split on `/[\-_./]+/`; a segment is kept if it has a digit or matches `/^[A-Z]{1,4}$/`; if every segment is kept the word stays unchanged, otherwise only its kept segments are used (lines 433-446).
- The kept parts are joined with one space, or `null` is returned (line 447).
- The 5 cases named in the instruction are tested in `query-safety.test.ts` lines 95-114: each must contain `WAN2828`, contain none of `OMAR`, `LAYLA`, `ALI`, `Ali`, `JOHN`, `SMITH`, `Mr`, `Layla`, and every query must start with `WAN2828 Washing machine`. `KD-55X85J` and `WAN-2828` are still tested unchanged (lines 116-123). The assertions are real: with the round 2 code the first three cases would fail (round 2's probe showed `OMAR WAN2828 ...`, `ALI WAN2828 ...`, `JOHN WAN2828 ...`).

Done as instructed.

### Log book
LOGBOOK.md lists the same 2 files as CHANGES.md for this round (`types.ts`, `query-safety.test.ts`), so nothing from this round is missing from it.

### Guard
There is no PRECHECK.md for this round, so nothing is flagged. I checked the diff myself: commit `96c5b11` adds no `.only`, `.skip`, `eslint-disable` or `@ts-ignore`, changes no check command or check settings file, and deletes no test. The flags kept in round 1 (two `eslint-disable-next-line react-hooks/exhaustive-deps` lines, two tablet `test.skip` lines, the `vitest.config.ts` stub) are unchanged, and round 1's reasons for keeping them still hold.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
- Round 1's instruction 7 (log book) is still open: the files changed in round 1 (migration `0012_manual_search.sql`, `documents/service.ts`, `vitest.config.ts`, the components, messages and tests) are not described in any log book row.
- A short capital name joined to a model code by punctuation inside one word still passes, in either order: `ALI-WAN2828`, `JOHN_WAN2828` and `WAN2828/OMAR` are sent unchanged. Round 2 already judged this acceptable, because a rule based on letters alone cannot tell it from `KD-55X85J`. I list it so the final review knows the limit.
- A fallback term with Arabic-Indic digits (for example `٢٨٢٨WAN`) passes the filter but is never chosen as the model, because the `chosenModel` check in `buildManualSearchQueries` tests `/\d/` without `normalizeDigits`. The search then runs with item type only. This is not new in this round and it is the safe direction, but normalising the digits there would give better queries.
- `KD 55X85J` (code split by a space) loses `KD` and sends `55X85J`. This is the safe direction and matches the instruction.
- The phone pattern also drops model values made only of spaced digit groups, for example `HW 12 345 678` or `2020-01-15`. The search then runs with only manufacturer and item type. That is the safe direction, but worth knowing.
- A search term labelled with `brand` or `manufacturer` is sent with the label word itself (`'brand Bosch'` gives `brand Bosch Washing machine ...`) and is not filtered further. This only matters when there is no manufacturer field, but stripping the label word would give cleaner queries.
- From round 1, still open: `tests/e2e/manual-search.spec.ts:113` and `:263` wait only 5 seconds for the panel after confirming the product; task 10's identification flow is flaky on main (60% instead of 97%, and the upload panel sometimes missing after "try again"), seen again in this round; the concurrency lock in `startManualSearch` works inside one process only.

VERDICT: APPROVED

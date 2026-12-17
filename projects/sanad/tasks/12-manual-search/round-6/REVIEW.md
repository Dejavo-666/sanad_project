# Review: 12-manual-search, round 6

## Result in one sentence
Commit `c889515` carries out round 5's required change 1 exactly: `looksLikeSpacedModelCode` now refuses the nine label words and digit groups of 9 or more digits, so the labelled serial numbers, labelled phone numbers and name+phone values from round 5 no longer reach the query as `model` or `engineCode`, while the real spaced codes still go through; every check passed here (the browser check on its second run).

## Checks I ran
Fresh clone, worktree `.wt/sanad-12-manual-search` at `cloud/sanad/12-manual-search/r6/work` (`c88951586a496847a1865724027018f265929a6e`), folder `projects/sanad/product`. Node from `/opt/node24` (the project asks for `>=24`). `npm ci --ignore-scripts` passed. This round has no FINDINGS.md and no PRECHECK.md, so I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors, 10 warnings, all in other tasks' files (accounts, home, projects components), the same as round 5 |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: 81 files, 923 tests (round 5 had 915; the 8 new tests make the difference) |
| Build | `npm run build` | passed (exit 0) |
| Browser tests, run 1 | `npx playwright test -c <temporary config> tests/e2e/manual-search.spec.ts --retries=2`, port 3100 | failed (exit 1): 2 flaky (English, phone and desktop), 2 failed (Arabic, phone and desktop), 2 skipped (tablet, by design). Every failed try stopped in task 10's helper `createProjectWithConfirmedProduct`, line 88 or 91 (confidence stays "Likely 60%" instead of "97%"). |
| Browser tests, run 2 | same | passed (exit 0): 3 passed, 1 flaky (English phone, first try stopped at helper line 91, passed on retry 1), 2 skipped |
| Query builder probe | temporary unit test (deleted) that ran round 6's `buildManualSearchQueries` next to round 5's (`046683e`) on 24 model values and 3 engine codes | see "The fix" below |
| Live check (Bosch WAN28281GB) | not run | needs a real key in `.env`; none was uploaded. The brief asks for it only "if `.env` has a key", so it does not block. |

Chromium was used instead of Microsoft Edge (`/opt/pw-browsers/chromium`), through a temporary config that changed only the browser (`channel: 'msedge'` replaced by `launchOptions.executablePath`). The file was deleted and not committed. The browser failures are task 10's identification flow, which is flaky on main and was seen the same way in rounds 4 and 5; no manual-search step failed in any try, and this round only touches the query builder.

### Guard
No PRECHECK.md, so nothing is flagged. In commit `c889515` I found no added `.only`, `.skip`, `eslint-disable`, `@ts-ignore` or `@ts-expect-error`, no change to a check command or check settings file, and no deleted test.

### Log book
LOGBOOK.md lists `types.ts` and `query-safety.test.ts`; CHANGES.md shows the same two files for this round. Nothing is missing.

### The fix (round 5's required change 1)
- (a) `spacedCodeLabelWords` holds exactly `SN, VIN, SER, NO, NR, NUM, PH, TLF, IMEI`, compared with `word.toUpperCase()`, and refuses the value. (b) Pure-digit words are summed and the value is refused at 9 digits or more. The comment above the function was updated to match. The check runs on `safetyText`, which has Arabic and Persian digits already turned into ASCII digits.
- Round 5 sent, round 6 drops (query becomes `Bosch Washing machine service manual`): `SN 12 345 678`, `VIN 12 345 678`, `SER 12 345 678`, `NR 12 345 678`, `NUM 12 345 678`, `NO 79 123 4567`, `PH 79 123 4567`, `TLF 79 123 4567`, `IMEI 35 123 456`, `OMAR 79 123 4567`, `ALI 79 123 4567`, `ALI 555 123 4567`, `ALI ٧٩ ١٢٣ ٤٥٦٧`. As `engineCode` (no manufacturer, model or terms): `ALI 79 123 4567` and `SN 12 345 678` are dropped too.
- Still sent unchanged: `HW 12 345 678`, `WAN 28 281 GB`, `KD-55X85J`, `WAN-2828`, `WAN28281GB`, `KDL 40 W 600 B`, and `HW 12 345 678` as `engineCode`.
- The new tests are real: run against round 5's code, all 7 model values and the engine-code value give a query with the number in it, so these tests would fail there. The existing tests for `HW 12 345 678` and `WAN 28 281 GB` still pass.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review (carried forward from round 5, plus one new item):
- New: a short capital name with an 8-digit number in 3 groups still passes the exception (`OMAR 12 345 678`, or a Gulf mobile number such as `OMAR 65 123 456`; Kuwait, Qatar, Bahrain and Oman use 8-digit numbers without a leading 0). This needs a name and a phone number in the `model` field (or `engineCode` when the model is empty), which is rare. A stricter rule could accept the exception only when the letter word has at most 3 letters or matches a known code prefix for the manufacturer.
- Task 10's identification flow in the e2e helper (`tests/e2e/manual-search.spec.ts`, lines 86-91, task 10's screens) is flaky on main. It made my first browser run fail and needs its own follow-up in task 10. Until then, `npm run e2e` for this task cannot pass reliably.
- The two-process unit test runs on PGlite, which runs one transaction at a time, so it cannot prove the advisory lock itself. Round 5's reviewer proved it by hand on PostgreSQL 16. If the project ever gets a Postgres test job, move this test there.
- `findReusableManualSearch` runs before the lock. A request that arrives just after the same search finished, but before its result row is visible, can start and be charged for a second search. Rare, and already so before round 5.
- `stripBrandLabel` does not handle a typographic apostrophe: `Brand’s Bosch` gives `’s Bosch`. Cosmetic.
- A labelled brand term sends whatever follows the label (`brand Omar Khalid` gives `Omar Khalid`). Already so before round 5. Consider allowing at most 3 words and checking them against `manufacturer_domains` or a known-brands list.
- Known limit, documented in the code: a 3-4 letter capital name joined to digits only (`OMAR-2828`, `ALI-٢٨٢٨`) has the same shape as `WAN-2828` and is kept as a fallback term.
- Round 1's instruction 7 (log book rows for round 1's files) is still open from earlier rounds.

VERDICT: APPROVED

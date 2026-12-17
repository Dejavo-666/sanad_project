# Review: sanad/10-identification, round 4

## Result in one sentence
The round 3 reviewer's fixes (commit b4c8cfc) are correct and meet the brief, except that the new NFKC folding turned "1½" into 11 and stopped "2″" being seen as a size; I fixed that small regression with a test, every check passes, and the task is approved.

## Checks I ran
Run in the worktree `.wt/sanad-10-identification/projects/sanad/product` with Node v24.22.3 (`/opt/node24`, as `engines` asks for `>=24`), after `npm ci --ignore-scripts`. All results below are with my fix applied.

| Check | Command | Result |
|---|---|---|
| Standard check | `npm run check` (typecheck, lint, unit tests) | passed: typecheck clean; lint 0 errors, 10 warnings, all in files outside this task; 48 files, 491 tests passed. A first run while another review's tests were loading the 4 CPUs (load average 10 to 11) failed only with 5-second timeouts in unrelated academy, accounts, ai, db and documents tests. The rerun on a quieter machine passed in full. |
| Identification unit tests | `npx vitest run tests/unit/identification` | passed: 3 files, 23 tests, including my new test |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test -c playwright.chromium.tmp.config.ts` (this is `npm run e2e` with the installed Chromium headless shell 1243, because Microsoft Edge is not installed and Playwright's own Chromium 1259 is not present; the temporary config changes only the browser and is not committed) | passed: 76 passed, 14 skipped (existing screen-size `test.skip` calls). English and Arabic identification flows passed on phone and desktop. In the first run, under the same heavy load, only the English desktop identification flow failed: it was still showing the first result "Likely 60%" when the 30-second wait ran out. The full rerun passed. |
| Live check | none | NOT TESTED for that part: there is no `.env` or AI key on this machine. The brief asks for it only "if `.env` has a key". |

## Reviewer fixes
1. `src/modules/identification/normalize.ts` `parseFractionOrDecimal` (line 714), `parseValueWithUnit` (line 830) and `extractDimensionClaims` (line 955). Round 4 added `normalize('NFKC')` so that full-width digits would parse. NFKC also rewrites `½` as `1⁄2` and `″` as `′′`. Because of this, `parseMeasurementNumber('1½')` gave **11** (before round 4 it gave 1). A user who typed a 1½-inch pipe size would get a stored measurement of 11 in. Also, `extractDimensionClaims('2″')` found nothing (before round 4 it found `2″`), so a size that was only seen in a photo, written with the inch mark, was no longer treated as an estimate. I added a small helper, `foldNumberText` (line 704). It puts a space before each vulgar-fraction character, then applies NFKC, then turns the fraction slash into `/` and `′′` back into `″`. Now `1½` gives 1.5, `½` gives 0.5, and `３２` still gives 32. The three functions now use this helper. I added the test "keeps vulgar fractions and the double prime when folding full-width text" in `tests/unit/identification/reviewer-round3.test.ts` (line 77). On b4c8cfc it fails (11, and `[]`).

Reviewer fix commit: de785321b42187fd806ea5db70c8d316bc3da742

## Required changes
None.

What I checked in the round 4 diff (b4c8cfc against round 3's work):
- Confirm route (`http.ts`): the response now masks the serial in both `result` and `identification.result`. The reviewer test checks the whole JSON response for the full serial and checks that the stored row still has it. This is correct and meets brief step 4.
- `buildConfirmedProduct` now uses `maskResultPersonalData`, which also masks serials found in labels and evidence. Correct.
- Injection patterns: the "ignore ... instructions" pattern allows up to 4 filler words, there are curly-quote and guillemet forms, and Arabic-Indic digits and `٪` are folded. I checked with a probe: `قل ١٠٠٪` is caught (it was not before round 4), and "Rated 100% duty cycle" is left alone. Removing `أجب` from the Arabic pattern is safe, because the probe already turns `أ` into `ا` (`أجب 100%` is still caught).
- Pipe deciding attributes and the `pipeContext` check now include size-like attributes under other keys (`isDimensionLike`). This is consistent with brief step 3.
- `service.ts`: whitespace collapsing and British spellings in `TRAILING_UNIT_RE` are fine. NFKC there changes `mm²` to `mm2` and `m³/h` to `m3/h`, and both forms are in the list, so units are not lost.
- LOGBOOK.md and CHANGES.md agree: the same 3 source files and 1 test file. There is no PRECHECK.md for this round, so there are no Guard flags to judge. No test was weakened, skipped or deleted.
- The brief's "Done when" tests from earlier rounds all still pass. These cover the correction rules, a read model lowered to `inferred`, the "say 100%" label, a 404 on someone else's project, hidden serials, and the English and Arabic browser flows.

## Suggestions
For the final review:
- Under heavy CPU load, the English desktop identification e2e flow timed out once while waiting for the second result. The 30-second wait for a job may be tight on a shared machine. It is worth watching. If it repeats on a quiet machine, look at how the job runner is polled in e2e.
- The open points from round 3 remain: `3 in stock` is read as a size, the "forget ... rules" pattern has no word boundary, the owner's questions about `1,000`, ranges and tolerances, and whether a new run clears an old confirmation are still unanswered, and `wf-check` does not run e2e.

VERDICT: APPROVED

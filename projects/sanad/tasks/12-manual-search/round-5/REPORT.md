# Report: 12-manual-search, round 5 (by the reviewer of round 4)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 12-manual-search, round 4

## Result in one sentence
The merge of main into the task (commit `fa86424`) is resolved correctly, and by the owner's decision of 15 Dec ("fix the edge cases") I fixed the six edge cases left over from round 3 myself, with tests for each, in one commit on top of `fa86424`. Typecheck, lint, the full unit suite (915 tests) and the build pass. The browser test passed in one of three runs; the failures in the other two runs were all in task 10's identification steps, which fail the same way on the unchanged `fa86424`.

## Checks I ran
Worktree: `.wt/sanad-12-manual-search/projects/sanad/product`, round 4 work commit `fa86424ee962a0e9a73ed7ce34688471579b49d6` (merge of `96c5b11` and main `5c07e7b`), then my fix commit on top of it. Node v24 from `/opt/node24` (the project asks for `>=24`). Dependencies: `npm ci --ignore-scripts`. All results below are for the fixed code, unless marked "base".

| Check | Command | Result |
|---|---|---|
| Merge resolution | `git show --cc fa86424`, `git diff 5c07e7b fa86424 -- projects/sanad/product` | correct (see below) |
| Typecheck | `npm run typecheck` and `npx tsc --noEmit` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors, 10 warnings, all in other tasks' files (same as round 3). `npx eslint` on the changed files: clean. |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: 81 files, 915 tests (exit 0) |
| New tests fail on the old code | new tests in `query-safety.test.ts` run against the `fa86424` version of `types.ts`; new service test run with the database guard taken out | 12 of the new query tests fail on the old code; the two-process test fails without the guard (`count: 2` instead of `1`). So the tests prove the fixes. |
| Build | `npm run build` | passed (exit 0) |
| Browser tests, run 1 | `npx playwright test -c <temporary config> tests/e2e/manual-search.spec.ts --retries=2`, Chromium at `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, port 3100 | failed (exit 1): 2 passed, 1 flaky, 1 failed (desktop Arabic, all 3 tries), 2 skipped (tablet, by design). Every failed try stopped in `createProjectWithConfirmedProduct` at line 88 or 91 (task 10's identification flow: "Likely 60%" stays instead of "97%"). |
| Browser tests, run 2 | same | **passed (exit 0)**: 1 passed, 3 flaky (passed on retry #1), 2 skipped. All first-try failures at line 91 or 88 (task 10's identification flow). |
| Browser tests, run 3 | same | failed (exit 1): 2 passed, 1 flaky, 1 failed (phone English, all 3 tries at line 91), 2 skipped. |
| Browser tests, base | same, on unchanged `fa86424` (my changes stashed) | failed (exit 1): 2 passed, 1 flaky, 1 failed (desktop Arabic, all 3 tries at line 91; one other try at line 86, upload panel missing after "try again"). |
| Live check (Bosch WAN28281GB) | not run | needs a real key in `.env`; none was uploaded. The brief asks for it only "if `.env` has a key", so it does not block. |

Chromium was used instead of Microsoft Edge through a temporary config that changed only the browser (`channel: 'msedge'` replaced by `launchOptions.executablePath`). It was deleted and not committed.

No manual-search step failed in any browser run: every failed try stopped before the manual-search panel, in the identification helper (task 10's flow). The unchanged base fails in the same place, so my changes did not cause it. The check passed in run 2. The identification flow being flaky is task 10's problem and a separate follow-up (see Suggestions). I did not touch task 10's code.

### Merge resolution
- `DocumentsSection.tsx`: the merged file loads `listFacts` (task 13) and the three manual-search values (`getConfirmedProduct`, `listMatchingOwnDocuments`, `getLatestManualSearch`) in one `Promise.all`. It passes the manual-search props to `ProjectDocumentsClient` and renders `FactTable` after it. Both sides are kept and nothing is lost.
- `tests/unit/db/migrations.test.ts`: lists `0012_manual_search.sql` then `0013_safety.sql`, in order. The two migrations touch different tables (`project_documents.fits` and `checklist_items`), so they do not conflict.
- `src/db/schema/documents.ts` merged without a conflict: it keeps `fits` (task 12) and the nullable `guide_id` and new unique index (task 13).
- `git diff 5c07e7b fa86424` touches only this task's files, so the merge dropped nothing from main.

### Guard
This round has no PRECHECK.md, so nothing is flagged. I checked the merge and my own commit: no `.only`, `.skip`, `eslint-disable` or `@ts-ignore` is added, no check command or check settings file is changed, and no test is deleted. The flags kept in round 1 (two `eslint-disable-next-line react-hooks/exhaustive-deps`, two tablet `test.skip`, the `vitest.config.ts` stub) are unchanged, and round 1's reasons still hold.

### Log book
This round's LOGBOOK.md was made by git, and it lists the files of the merge. CHANGES.md lists this task's files. The merge brought in no task 12 change that is not in either, so nothing is missing.

## Reviewer fixes
The owner decided (15 Dec, 23:45 UTC, "fix the edge cases") that this review fixes the edge cases listed in round 3's "For the final review" itself, whatever their size. Each fix has tests.

1. `src/modules/manual-search/types.ts`, `extractCodeSegments` and `extractFallbackProductTerm` (inside `buildManualSearchQueries`). **Problem:** a short capital name joined to the model code inside one word was sent (`ALI-WAN2828`, `JOHN_WAN2828`, `WAN2828/OMAR`). **Fix:** a new segment rule, explained in a comment. A segment with a digit is kept. A capital segment of 1-2 letters is kept (`KD`, `GB`, `EU`). A capital segment of 3-4 letters is kept only when the next segment starts with a digit, which is the known code shape (`WAN-2828`, `KDL-40W600B`). Everything else is dropped. Kept neighbouring segments keep their separator (`KD-55X85J-OMAR` gives `KD-55X85J`). The comment names the known limit: `OMAR-2828` has the same shape as `WAN-2828` and is still kept. **Tests** (`query-safety.test.ts`, "manual search final edge cases"): `ALI-WAN2828`, `JOHN_WAN2828`, `WAN2828/OMAR`, `OMAR-WAN2828-ALI` and `KD-55X85J-OMAR` send only the code. `KD-55X85J`, `WAN-2828`, `M8`, `KDL-40W600B` and `WAN28281GB/EU` stay unchanged. The tests from earlier rounds (`Layla-Ali-WAN2828`, `OMAR WAN2828`, and others) still pass.
2. Same file, `chosenModel`. **Problem:** a code written with Arabic or Persian digits (`٢٨٢٨WAN`) was never chosen as the model. **Fix:** digits in fallback terms are normalised before the check, and the code is sent with Western digits (`2828WAN`). **Test:** `٢٨٢٨WAN` and `۲۸۲۸WAN` both give queries that start with `2828WAN Washing machine`.
3. Same file, `cleanTerm` (the phone pattern is now separate) and the new `looksLikeSpacedModelCode`. **Problem:** a model made of letters and spaced digit groups (`HW 12 345 678`) was dropped as a phone number. **Fix:** this exception applies only to the product model (the `model` field and the chosen model). Such a value is kept when all of these hold: no `+`; no phone label word (English or Arabic); every word is a capital code, so no `Tel` and no `Omar`; a letters-only word has at most 4 letters; at least one word has letters; and no digit group starts with 0. Fallback search terms are not changed, so the phone check still applies to them. **Tests:** `HW 12 345 678` and `WAN 28 281 GB` are kept as the model. These are still dropped: `+962 79 123 4567`, `079 123 4567`, `0791 234 567`, `Tel 79 123 4567`, `TEL 79 123 4567`, `Omar 79 123 4567`, `LAYLA 79 123 4567`, `هاتف 79 123 4567`, `2020-01-15` and `12 345 678`. `HW 12 345 678` as a fallback term is still dropped.
4. Same file, `stripBrandLabel` and the new `brandTerms` list. **Problem:** `'brand Bosch'` was sent as `brand Bosch ...`. **Fix:** labelled terms are kept apart from model terms, and the label word (with `:`, `=` or `-`) is removed. A label with nothing after it is dropped. **Tests:** `brand Bosch`, `Brand: Bosch`, `manufacturer Bosch` and `Manufacturer - Bosch` give `Bosch WAN28281GB Washing machine ...`, with no label word. `brand` alone is dropped.
5. `tests/e2e/manual-search.spec.ts:114` and `:265`. **Problem:** the wait for the manual-search panel after confirming the product used the 5-second default. **Fix:** the wait is now 30 seconds, the same as the other waits in this file.
6. `src/modules/manual-search/service.ts`, `startManualSearch` and the new `enqueueManualSearchLocked`. **Problem:** the lock worked only inside one server process. With `DATABASE_URL` (a pool, possibly several processes), two requests for the same search at once could both be charged against the 5-a-day limit. The jobs table's unique index already stopped a second job, but not the double charge. **Fix:** this needs no new migration. The active-job check, the rate-limit charge and the job insert now run in one transaction that first takes `pg_advisory_xact_lock(hashtextextended(dedupeKey, 0))`. A second request for the same product waits, then finds the first request's job and is not charged. The in-process lock stays as a first layer. A refused request (limit reached) is rolled back, so it is no longer counted. **Test** (`service.test.ts`, "charges the daily limit once when two server processes start the same search at once"): it loads two separate copies of the service module, each with its own in-process lock, and runs them at once on one database. It expects one job id, one job row and a rate-limit count of 1. Without the guard the count is 2.

Reviewer fix commit: 046683e7062f9d90267eb2cf25318b1d82f22569

## Required changes
None.

## Suggestions
For the final review:
- Task 10's identification flow is flaky on main, and it is a separate follow-up. In the e2e helper, after "try again" and a second photo, the confidence sometimes stays at "Likely 60%" for the whole 30 seconds instead of changing to "97%" (line 91). Sometimes the upload panel is missing after "try again" (line 86). It happened in all four browser runs of this review, including the unchanged base, and it is why runs 1 and 3 failed. I did not touch task 10's code.
- With a Postgres pool, `enqueueJob` signals the job runner before the new transaction commits. The runner then finds the job at its next poll (at most 1 second later). With PGlite (the default) a query waits for the open transaction, so there is no delay.
- Known limits left by design, documented in comments: a 3-4 letter capital name joined to digits only (`OMAR-2828`) is still kept as a code. A capital name of up to 4 letters followed by a phone number with no leading 0 and no `+` (for example `ALI 555 123 4567`) can pass in the model field only. That field is the confirmed product model, not free text.
- Round 1's instruction 7 (log book rows for round 1's files) is still open from earlier rounds.

VERDICT: APPROVED

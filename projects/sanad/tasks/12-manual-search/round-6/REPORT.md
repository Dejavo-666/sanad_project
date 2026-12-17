# Report: 12-manual-search, round 6 (by the reviewer of round 5)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 12-manual-search, round 5

## Result in one sentence
Most of round 5's fixes (commit `046683e`, by the reviewer of round 4) are correct and the advisory-lock guard works on a real Postgres. One fix is not safe: the new exception for spaced model codes lets a serial number with a short label (`SN 12 345 678`, `VIN 12 345 678`) and a short capital name with a phone number (`OMAR 79 123 4567`) into the search query. Round 4's code dropped both, so this is a new personal-data leak and breaks the brief's rule that queries never contain a serial number.

## Checks I ran
Fresh clone, worktree `.wt/sanad-12-manual-search` at `cloud/sanad/12-manual-search/r5/work` (`046683e7062f9d90267eb2cf25318b1d82f22569`), folder `projects/sanad/product`. Node v24.22.3 from `/opt/node24` (the project asks for `>=24`). `npm ci --ignore-scripts` passed. This round has no FINDINGS.md and no PRECHECK.md, so I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors, 10 warnings, all in other tasks' files (same as round 4) |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: 81 files, 915 tests (exit 0) |
| Build | `npm run build` | passed (exit 0) |
| Browser tests, run 1 | `npx playwright test -c <temporary config> tests/e2e/manual-search.spec.ts --retries=2`, port 3100 | failed (exit 1): 1 passed, 2 flaky, 1 failed (phone Arabic), 2 skipped (tablet, by design) |
| Browser tests, run 2 | same | failed (exit 1): 1 passed, 1 flaky, 2 failed (phone English, desktop Arabic), 2 skipped |
| Browser tests, run 3 | same | failed (exit 1): 1 passed, 1 flaky, 2 failed (desktop English, desktop Arabic), 2 skipped |
| Query builder probe | temporary unit test (deleted) that ran round 5's `buildManualSearchQueries` and round 4's version (`fa86424`) on about 50 edge inputs | found the leak in Required change 1. Everything else behaved as described. |
| Advisory lock on real Postgres | temporary unit test (deleted) against a local PostgreSQL 16 with pgvector: two `pg` pools and two fresh copies of the service module (two "server processes"), 8 starts of the same search at once, 5 rounds | with the lock: 1 job id, 1 job row, rate-limit count 1, 0 advisory locks left after each round. With the lock statement replaced by `SELECT 1`: count 2 every round. So the lock is what stops the double charge, and no lock is left held. |
| Live check (Bosch WAN28281GB) | not run | needs a real key in `.env`. None was uploaded. The brief asks for it only "if `.env` has a key", so it does not block. |

Chromium was used instead of Microsoft Edge (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`), through a temporary config that changed only the browser (`channel: 'msedge'` replaced by `launchOptions.executablePath`). The file was deleted and not committed.

About the browser tests: every failed try in all three runs stopped inside `createProjectWithConfirmedProduct` at line 86, 88 or 91. That is task 10's identification flow: the confidence stays at "Likely 60%" instead of "97%", or the upload panel is missing after "try again". This flow is flaky on main as well: round 4's review saw the same failures on the unchanged base `fa86424`. No manual-search step failed in any try. Across the three runs, each of the four test cases (phone and desktop, English and Arabic) passed at least once. The browser check still did not pass as a whole here. That is task 10's problem, not this task's, so I do not require a change for it in this task.

### Guard
This round has no PRECHECK.md, so nothing is flagged. In commit `046683e` I found no added `.only`, `.skip`, `eslint-disable`, `@ts-ignore` or `@ts-expect-error`, no change to a check command or check settings file, and no deleted test.

### Log book
LOGBOOK.md lists the five files that commit `046683e` changes, and they match CHANGES.md. Nothing is missing.

### Each fix of round 5
1. **Names joined to model codes** (`extractCodeSegments`): correct. `ALI-WAN2828`, `JOHN_WAN2828`, `WAN2828/OMAR`, `SAMI.WAN2828`, `OMAR-WAN2828-ALI`, `ALI_KD-55X85J` and `KD-55X85J_ALI` send only the code. Real codes like `KD-55X85J`, `KDL-40W600B`, `HP-LJ-P1102`, `WAN28281GB-UK` and `WAN28281GB/EU` stay unchanged. Some codes now lose a 3-4 letter suffix (`WAN28281GB/ECO` gives `WAN28281GB`), which is acceptable. This applies only to fallback search terms, not to the `model` field. The documented limit (`OMAR-2828`, `ALI-٢٨٢٨`) is still there.
2. **Arabic and Persian digits**: correct. `٢٨٢٨WAN` and `۲۸۲۸WAN` give `2828WAN`.
3. **Phone pattern and spaced model codes** (`looksLikeSpacedModelCode`): not safe, see Required change 1.
4. **Label words** (`stripBrandLabel`): correct for the tested forms. A brand term was already sent before this round, with its label word. So `brand Omar Khalid` sending `Omar Khalid` is not new.
5. **e2e waits raised to 30 s**: correct. These lines come after the flaky helper, so they do not fix the helper's failures.
6. **Advisory lock in `startManualSearch`**: correct. The transaction holds only one advisory lock, and it is a transaction lock, so it is released on commit and on rollback (I checked `pg_locks`). Inside it, the code takes only the user's rate-limit row and the job insert. It never takes a second advisory lock, so there is no lock-order cycle. Everything inside uses `tx`: `enforceRateLimit` and `enqueueJob` both receive it, and `aiStatus()` does not touch the database. So PGlite's single connection cannot deadlock on a second query outside the transaction. `ON CONFLICT DO NOTHING` does not abort the transaction. A refused request is rolled back and not counted. Under READ COMMITTED (the default), the waiting request's next statement sees the first request's committed job. The real-Postgres probe above confirms this.

## Reviewer fixes
None. The only real problem is about personal data, and my role file says such a problem is never a small fix.

## Required changes
1. **`projects/sanad/product/src/modules/manual-search/types.ts`, `looksLikeSpacedModelCode` (line 374), used for the product model and through `addPart(chosenModel, true)` (line 638), which also covers `engineCode`.**
   **What is wrong:** the exception accepts any capital word of up to 4 letters before spaced digit groups, as long as no digit group starts with 0. So these model values are now sent to Google, and round 4's code (`fa86424`) dropped every one of them:
   - `SN 12 345 678` gives `Bosch SN 12 345 678 Washing machine service manual`. This is a labelled serial number. The serial pattern in `sensitivePatterns` needs 4 joined characters after the label, so it misses it. The brief requires that queries never contain a serial number.
   - `VIN 12 345 678`: the same.
   - `NO 79 123 4567` and `PH 79 123 4567`: phone numbers with a short label.
   - `OMAR 79 123 4567`, `ALI 79 123 4567` and `ALI 555 123 4567`: a person's name with a phone number. This is also accepted as `engineCode` when the model and the fallback terms are empty.

   **How to fix it:** in `looksLikeSpacedModelCode`, return `false` in two more cases.
   - (a) Any word, compared in upper case, is one of `SN`, `VIN`, `SER`, `NO`, `NR`, `NUM`, `PH`, `TLF`, `IMEI`.
   - (b) The digit groups hold 9 or more digits in total. National phone numbers without a leading 0 have at least 9 digits (Jordan 79 123 4567, US 555 123 4567). The real spaced codes this exception is for (`HW 12 345 678`, 8 digits; `WAN 28 281 GB`, 7 digits) stay under that.

   Update the comment above the function to match.

   **Tests:** add to `tests/unit/manual-search/query-safety.test.ts`, in "manual search final edge cases":
   - each of `SN 12 345 678`, `VIN 12 345 678`, `NO 79 123 4567`, `PH 79 123 4567`, `OMAR 79 123 4567`, `ALI 79 123 4567` and `ALI 555 123 4567` as `model` gives 3 queries that all start with `Bosch Washing machine `;
   - `product({ manufacturer: null, model: null, searchTerms: [], engineCode: 'ALI 79 123 4567' })` gives no query that contains `79 123`;
   - the existing tests that keep `HW 12 345 678` and `WAN 28 281 GB` still pass.

   Then run typecheck, lint, the unit tests and the build again.

## Suggestions
For the final review:
- Task 10's identification flow in the e2e helper (`tests/e2e/manual-search.spec.ts`, lines 86-91, task 10's screens) is flaky on main. It made all three of my browser runs fail, and it needs its own follow-up in task 10. Until then, `npm run e2e` for this task cannot pass reliably.
- The new two-process unit test runs on PGlite, which runs one transaction at a time. So it passes as long as there is any transaction, with or without the advisory lock. It cannot prove the lock itself. I proved it by hand on PostgreSQL 16 (see Checks). If the project ever gets a Postgres test job, move this test there.
- `findReusableManualSearch` runs before the lock. A request that arrives just after the same search finished, but before its result row is visible, can start and be charged for a second search. This was already the case before this round and is rare.
- `stripBrandLabel` does not handle a typographic apostrophe: `Brand’s Bosch` gives `’s Bosch`. This is cosmetic.
- A labelled brand term sends whatever follows the label (`brand Omar Khalid` gives `Omar Khalid`). This was already the case before this round, when the label word was sent too. Consider allowing at most 3 words and checking them against `manufacturer_domains` or a known-brands list.
- Round 1's instruction 7 (log book rows for round 1's files) is still open from earlier rounds.

VERDICT: CHANGES REQUIRED

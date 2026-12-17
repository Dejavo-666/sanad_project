# Report: manual search hardening fixes (round 2)

## Summary
I fixed all eight problems reported by the senior tester for manual search. The changes tighten query safety (full-width VINs, personal names mixed with model codes, Arabic addresses with diacritics, dotted English street suffixes, masked serial tails), make Arabic manufacturer matching ignore tatweel and harakat, and make concurrent duplicate search starts spend only one daily search. The full `wf-check` suite (typecheck, lint, unit tests including the senior tests, and build) now passes.

## Steps

1. **Made concurrent duplicate start requests share one search and one quota unit (problem 1).**
   - File: `projects/sanad/product/src/modules/manual-search/service.ts`
   - What and why: Two simultaneous calls to `startManualSearch` for the same user/product both passed the active-job check before either job was enqueued, then each incremented the daily rate limit. I added an in-process async lock keyed by `userId:dedupeKey` around the active-job check, AI availability check, rate-limit increment, and `enqueueJob`. The second concurrent request waits, then sees the active job and returns the same `jobId` without spending quota.
   - Result: The concurrent hardening test now passes; two requests share one job and leave four of five daily searches available.

2. **Reject full-width and look-alike VINs in queries (problem 2).**
   - File: `projects/sanad/product/src/modules/manual-search/types.ts`
   - What and why: `containsVin` now applies NFKC normalization and digit normalization before compacting to A-Z/0-9, so full-width VIN characters such as `１ＨＧＣＭ８２６３３Ａ００４３５２` are detected as `1HGCM82633A004352` and dropped.
   - Result: The full-width VIN hardening test passes.

3. **Stop personal names mixed with a model code from entering fallback queries (problem 3).**
   - File: `projects/sanad/product/src/modules/manual-search/types.ts`
   - What and why: The fallback search-term filter previously accepted a multi-word term containing any digit as-is, so `Layla Ali WAN2828` was copied whole into queries. Multi-word unlabelled fallback terms now keep only tokens that contain digits (after digit normalization), then are cleaned again; explicitly `manufacturer`/`brand` labelled terms remain allowed.
   - Result: `Layla Ali WAN2828` contributes only `WAN2828`; `Layla` and `Ali` never appear in queries. The hardening test passes.

4. **Catch Arabic neighbourhood addresses written with shadda or other marks (problem 4).**
   - File: `projects/sanad/product/src/modules/manual-search/types.ts`
   - What and why: Sensitive patterns now run against text with Arabic diacritics and tatweel stripped and NFKC/digit normalization applied, and the Arabic `حي` check uses Arabic-letter-aware boundaries. `حيّ الرابية 12` normalizes to `حي الرابية 12` and is rejected.
   - Result: The Arabic shadda address hardening test passes.

5. **Catch English street suffixes abbreviated with a period (problem 5).**
   - File: `projects/sanad/product/src/modules/manual-search/types.ts`
   - What and why: The old trailing `\b` after `St.`/`Ave.` could not match after the period. The address pattern now uses a non-alphanumeric prefix and a `(?![a-z0-9])` lookahead instead of the trailing word boundary.
   - Result: `WAN28281GB 44 Main St.` is rejected as a model field and the hardening test passes.

6. **Keep models ending in the same digits as a masked serial tail (problem 6).**
   - File: `projects/sanad/product/src/modules/manual-search/types.ts`
   - What and why: Masked serial tails previously matched any normalized term ending with the tail (and any token equal to it), which deleted `WAN-2828` when the masked serial was `************2828`. Now a masked tail rejects only a term whose normalized form is exactly the tail, or a masked term containing `*` whose normalized form ends with the tail.
   - Result: `WAN-2828` stays in all queries; the hardening test passes.

7. **Match Arabic manufacturers written with tatweel (problem 7).**
   - File: `projects/sanad/product/src/modules/manual-search/types.ts`
   - What and why: `normalizeMatchText` now strips Arabic tatweel and diacritics before whole-word matching. `بـوش` matches `بوش`.
   - Result: The tatweel publisher hardening test passes.

8. **Match Arabic manufacturers written with harakat (problem 8).**
   - File: `projects/sanad/product/src/modules/manual-search/types.ts`
   - What and why: The same Arabic-mark stripping removes harakat, so `دليل بُوش` matches manufacturer `بوش`.
   - Result: The harakat title hardening test passes.

## Checks

Command: `wf-check`

Output of the last run (product snapshot 2026-12-15 21:22:14 UTC):

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED

No failures remain.

## Checks not run

- `npm run e2e`: `wf-check` does not run it and this run's limits allow only `wf-check` as a shell command. The browser test file `tests/e2e/manual-search.spec.ts` was left intact.
- Live check with product "Bosch WAN28281GB washing machine": not run because this run has no web access and only `wf-check` may be executed. Whether links came back and whether one could be added remains unverified here.
- No `git` status/diff ran (not allowed beyond `git --version`); changes are only in the two product source files below plus these hand-off files.

## Unfinished, uncertain, or different from the brief

- No senior tests were changed or deleted; no new product tests were added this round because the existing unit and senior tests already cover the reported failures and all now pass.
- The concurrency guard is an in-process lock, which matches the current single-process app/PGlite setup and the concurrent test. If the app later runs multiple server processes against one shared PostgreSQL database, a database-level lock or atomic quota reservation would be needed to keep the same guarantee across processes.
- The earlier guard flag for `projects/sanad/product/vitest.config.ts` refers to a change made before this round; I did not modify `vitest.config.ts` in this round.
- No files were deleted or renamed, so no `.handoff/DELETE.txt` was created.

## Review required changes

| # | Required change / problem | How fixed |
|---|---|---|
| 1 | Concurrent duplicate start requests spend two daily searches | Added per-user/product async lock around active-job check, rate-limit increment, and enqueue in `service.ts`; second request returns same job without spending quota. |
| 2 | Full-width VIN bypasses VIN check | NFKC and digit normalization in `containsVin`. |
| 3 | Personal name combined with model code is sent | Multi-word fallback terms keep only digit-bearing product tokens and are re-cleaned. |
| 4 | Arabic address with shadda bypasses address filter | Strip Arabic diacritics/tatweel before address matching; Arabic-aware `حي` boundary. |
| 5 | English dotted street suffix bypasses address filter | Replaced trailing `\b` with prefix check and lookahead. |
| 6 | Masked serial tail deletes a valid model ending in same digits | Only exact tail matches (or starred masked values ending with tail) are rejected; `WAN-2828` stays. |
| 7 | Tatweel breaks Arabic manufacturer matching | Strip tatweel in `normalizeMatchText`. |
| 8 | Harakat breaks Arabic manufacturer matching | Strip harakat/diacritics in `normalizeMatchText`. |

# Senior tester fix, sanad/28-hardening, round 2

## Summary
I fixed 12 of the 13 reported problems in the product code: all five unrate-limited AI paths now consume per-user rate limits, the proxy matcher keeps the CSP on dotted locale catch-all addresses, dotenv quoting/comments and BOM secret-line writing are corrected, and the manual-search rate-limit helper is enforced so the documentation claim is true. One item is left for the review: the placeholder file `src/modules/search/components/SearchBoxSuspense.tsx` cannot be deleted by the tester, so its path is listed in `.handoff/DELETE.txt` and under "Needs the review"; the full check's only failure is the test that expects that file to be gone.

## Problems
| # | Fixed? | What was wrong (cause) | What you changed (files) | Evidence (test and its last result) |
|---|---|---|---|---|
| F1 / T1 | yes | [app] `suggestProjectCategory` called `project.classify` without a per-user rate limit. | Added `getProjectSuggestRateLimitKey`, constants and `enforceRateLimit` in `src/modules/projects/service.ts`; constants in `src/modules/projects/types.ts`; delete the key in `src/modules/projects/user-data.ts`. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts` > "rate-limits project category suggestions" passed in full run 3 (and quick run 1). |
| F2 / T2 | yes | [app] `assessRisk` called the safety AI without a per-user rate limit; the HTTP route passed through to it. | Added `getSafetyAssessRateLimitKey`, constants and `enforceRateLimit` around the AI call in `src/modules/safety/service.ts`; delete the key in `src/modules/projects/user-data.ts`. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts` > "rate-limits AI risk assessments" passed in full run 3. |
| F3 / T3 | yes | [app] `findSimilar` embedded the query without a per-user rate limit. | Added `getRecordsSimilarRateLimitKey`, constants and `enforceRateLimit` before the embedding call in `src/modules/records/similar.ts`; delete the key in `src/modules/records/user-data.ts`. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts` > "rate-limits similar-record searches" passed in full run 3. |
| F4 / T4 | yes | [app] `searchPassages` embedded and translated queries without a per-user rate limit. | Added `getDocumentSearchRateLimitKey`, constants and `enforceRateLimit` in `src/modules/documents/search.ts`; delete the key in `src/modules/documents/user-data.ts`. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts` > "rate-limits document passage searches" passed in full run 3. |
| F5 / T5 | yes | [app] Global `search()` embedded queries for meaning without a per-user rate limit. | Added `getSearchQueryRateLimitKey` and `enforceSearchQueryRateLimit` in `src/modules/search/rate-limit.ts`, called it before the embedding call in `src/modules/search/service.ts`, and delete the key in `src/modules/search/user-data.ts`; constants in `src/modules/search/types.ts`. | `tests/unit/senior/28-hardening/ai-rate-limits.test.ts` > "rate-limits global search meaning embeddings" passed in full run 3. |
| F6 / T6 | yes | [app] `src/proxy.ts` skipped every path ending in a static extension (`.*\\.js`, etc.), so `/en/missing.js` and other dotted locale catch-all pages bypassed the CSP/nonce middleware. | Changed the extension exclusions to root-level file patterns (`[^/]*\\.js`, etc.) while keeping `api`, `_next`, `_vercel`, `manifest.webmanifest` and `icons/` excluded; dotted locale paths now reach the middleware. | `tests/unit/senior/28-hardening/headers-and-matcher.test.ts` > "keeps the CSP matcher on every locale catch-all page address" passed in full run 3. |
| F7 / T12 | yes | [joining] `getManualSearchRateLimitKey` in `src/modules/manual-search/service.ts` was exported but never enforced. Existing `tests/unit/senior/12-manual-search/service.test.ts` imports and checks this helper, so it was kept and enforced instead of removed. | Added `MANUAL_SEARCH_RATE_LIMIT` in `src/modules/manual-search/types.ts` and `enforceRateLimit(getManualSearchRateLimitKey(...), 30, 24h)` in `executeManualSearch` and `runManualSearchJob` in `src/modules/manual-search/service.ts` (the key was already deleted in `src/modules/documents/user-data.ts`). | `tests/unit/senior/28-hardening/leftovers.test.ts` > "enforces every exported rate-limit key helper through rateLimit or enforceRateLimit" passed in full run 3. |
| F8 / T11 | yes | [around the app] `docs/SECURITY.md` claimed a manual-search rate limit while no code enforced it. | Enforcement now exists (see F7/T12), so the `documents.manual-search` row is truthful; also added the new AI-call limits to the `SECURITY.md` limits paragraph. | `tests/unit/senior/28-hardening/leftovers.test.ts` > "does not claim a manual-search rate limit in the job table when no code enforces it" passed in full run 3; `tests/unit/job-limits.test.ts` passed in full run 3. |
| F9 / T13 | partly (needs review) | [joining] `src/modules/search/components/SearchBoxSuspense.tsx` is a placeholder-only module (`export {};`) not imported anywhere; the tester rules forbid deleting files. | Listed the file for deletion in `.handoff/DELETE.txt` and under "Needs the review" below. No other file references it. | `tests/unit/senior/28-hardening/leftovers.test.ts` > "leaves no placeholder-only source module in src" is the only remaining failure in full run 3; it will pass once the listed file is deleted. |
| F10 / T7 | yes | [around the app] `unquoteEnvValue` in `scripts/lib/start-steps.ts` returned a value that was only an inline comment (`# generate...`) instead of an empty value. | Rewrote `unquoteEnvValue` to treat a leading `#` after trimming as empty and to apply unquoted inline-comment stripping only outside quotes. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts` > "treats a value that is only a comment after spaces as empty" passed in full run 3. |
| F11 / T8 | yes | [around the app] Empty quoted secrets with a trailing inline comment were not recognized as missing/empty. | Handled quoted values by scanning for the matching closing quote before comment stripping, so `"" # fill me` and `'' # fill me` parse as empty. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts` > "recognizes an empty quoted secret followed by an inline comment" passed in full run 3. |
| F12 / T9 | yes | [around the app] Quoted values with trailing comments kept their quotes and hashes inside quotes were treated as comments. | Quote-aware parsing in `unquoteEnvValue` returns the unquoted value, preserves `#` inside quotes (both quote styles), and strips only trailing comments after the closing quote. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts` > "parses quoted values with a trailing comment and hashes inside quotes" passed in full run 3; existing `tests/unit/scripts/start-steps.test.ts` passed. |
| F13 / T10 | yes | [around the app] `setAuthSecretInEnv` did not match `BETTER_AUTH_SECRET=` on the first line when the file began with a UTF-8 BOM, so it appended a second line instead of filling the existing line. | Preserved the BOM while matching/replacing the first `BETTER_AUTH_SECRET` line in `scripts/lib/start-steps.ts`. | `tests/unit/senior/28-hardening/start-env-parsing.test.ts` > "fills an empty secret line after a UTF-8 BOM without adding a second line" passed in full run 3. |

## Wrong tests
- None: no earlier test or worker test was changed, skipped, loosened or deleted; all earlier tests were left locked and unchanged.

## Needs the review
- Delete `projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx` (comment-only `export {};` placeholder, imported nowhere). The tester cannot delete files; the path is also saved in `.handoff/DELETE.txt`. Removing it makes the last failing test pass.
- Decision for F7/T12: `getManualSearchRateLimitKey` was kept and enforced (30 per 24 hours on `executeManualSearch` and `runManualSearchJob`) instead of removed, because `tests/unit/senior/12-manual-search/service.test.ts` imports and tests that exported helper and existing manual-search tests expect `rate_limits` to stay empty on `startManualSearch`. The key is removed on account deletion in `src/modules/documents/user-data.ts`. The review may keep this enforcement or remove both the helper and the existing test if it prefers deletion.

## Tests added
- None.

## Check results
wf-check run 3: the product folder as it was at 2026-12-24 16:09:11 UTC.
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/visuals/service.ts:1: grew from 2856 to 2894 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: tests/unit/accounts/account-lifecycle.test.ts:1: grew from 825 to 859 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

Only failure in run 3:
F1. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src (at tests/unit/senior/28-hardening/leftovers.test.ts:66:65): AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []
Test Files  1 failed | 367 passed (368)
     Tests  1 failed | 3198 passed (3199)

- `npm run build`: passed
- `npm run e2e`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found
RESULT: FAILED

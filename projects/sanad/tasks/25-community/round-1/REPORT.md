# Report — task 25-community

## Summary

Task 25 Community is implemented across the product: community profiles with reserved handles and visibility, copy-by-allow-list project sharing with preview, copied before/after photos, server-checked short videos, feed/filters/cursor paging/search, post page with trust label/comments/one-level replies/likes/bookmarks/follows/blocks/reports/activity, profile pages with public skills, home slot, Saved posts section and account export/delete hooks. An earlier attempt of this round already wrote most files; this continuation verified them against the brief, fixed bugs found by the checks, strengthened bidi/error/guideline handling, and ran the available checks. Two unit-test bugs were corrected (WebM fixture encoding and bookmarking a hidden post), and all 16 affected test files passed in the final quick check; the full `wf-check` run passed typecheck, lint, habits, build and lint-warning comparison, while its unit-test step hit the harness's 20-minute timeout with no failing test listed (details under Checks).

## Steps

1. **Audited the earlier partial run.** Read `PROMPT.md`, `CONTENT-BRIEF.md`, migrations, schema, community modules, components, pages, API routes, messages, unit tests and e2e spec. Confirmed the brief's files and interfaces are present (`publishPost`, `listPublishedPosts`, `getPostForModeration`, `onPostSubmitted`, upload access rule, video parser, search provider, user-data hook).
2. **Fixed test problems found by the quick check.**
   - `tests/unit/community/video-duration.test.ts`: the test byte-builder wrote 4-byte-size WebM uint elements with only 1 data byte and encoded unknown EBML size as eight `0xFF` bytes. Fixed the helper to emit minimal big-endian uint bytes and a valid EBML unknown-size VINT; the parser was already spec-correct.
   - `tests/unit/community/visibility.test.ts`: the test tried to bookmark a post after the author set profile visibility to `nobody` (which the brief says must be hidden), contradicting `canView`/`visiblePostsWhere`. Moved the bookmark step before hiding the profile and added a check that saved posts hide while `nobody`.
3. **Hardened implementation details.**
   - `src/modules/community/follows.ts`: follow cap now removes only the just-inserted over-limit row instead of slicing old follows, avoiding deleting an older follow on timestamp ties.
   - `src/modules/community/schemas.ts`: comment body and video description no longer enforce UTF-16 `.max()` before the service's character-count check, so 1,000-character text (Arabic/emoji) is counted consistently by `Array.from`.
   - `src/modules/community/search-provider.ts` / `post-read.ts`: bound query `kind`/`category` filters in feed search, and returned no rows for non-positive limits.
   - `src/modules/community/post-create.ts`: the stored share snapshot title now matches the submitted post title.
   - `src/modules/community/components/PostContent.tsx`: each shared fact now displays its trust badge alongside value/page/document title.
   - `src/modules/community/components/ShareFields.tsx`: renders the `guidelines.*` texts on the share screen; `community/[id]/page.tsx` shows `status.pendingNote` to the author of a pending post.
   - `src/modules/community/components/CommentSection.tsx`: maps `comment_daily_limit`, `rate_limited`, `blocked` and `forbidden` to the community message keys.
   - `src/modules/community/components/ProfileForm.tsx` / `ProfileActions.tsx`: removed the hard-coded English handle preview fallback and refresh the profile after edit.
   - `src/components/ui/page-header.tsx`: added `dir="auto"` for user-generated profile names/bios.
   - `messages/ar/community.json`: distinct Arabic unlike text and full Arabic plural branches (two/few/many/other) for `activity.badge`.
4. **Verified the full feature set against the brief.** Checked migration 0025 vs schema/indexes, allow-list snapshot and recursive secret tests, copy/delete media behaviour, direct `/api/uploads/<id>` + thumb access, video MP4/WebM duration rules, feed filters/cursor, search privacy, comments/RichText, block/follow/general limits, activity count/badge in SideNav/BottomNav/MoreSheet, home slot, Saved posts, export/delete hooks and e2e journey selectors/gates.

## Checks

### Final quick check (affected tests) — PASSED

Command: `wf-check` with `.handoff/QUICK-TESTS.txt` listing 16 files (db migrations/schema, messages, account lifecycle, uploads service/routes, search privacy/ranking, skills access and all 7 community unit test files), run 7 at 2026-12-21 14:54:42 UTC:

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: Outside links not checked in a quick check (they are checked in every full run).
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- lint warnings compared with main: no new warnings

RESULT: PASSED
```

### Full check after all product changes — typecheck/lint/habit/build passed; unit-test step timed out

Command: `wf-check` with empty `.handoff/QUICK-TESTS.txt`, run 8, product folder copied at 2026-12-21 14:58:45 UTC:

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 124). End of its output:
... (test log tail shows tests passing/running through 15:19:33 UTC; no FAIL test lines) ...
- `npm run build`: passed
- lint warnings compared with main: no new warnings

RESULT: FAILED
```

Explanation: `wf.sh` wraps `npm run test` in `timeout 1200` (20 minutes). The full unit suite on this worker exceeded 1200 seconds while still actively completing/passing tests (the log tail has passing tests and no failing test; there is no `## Every failure, one per line` section). The same command previously timed out the same way in run 1 before this continuation's fixes (with the earlier two community test failures still present), so the timeout is a suite-duration limit on this machine, not a reported test failure caused by task 25. All 16 affected test files were run separately and passed (run 7).

### Checks not run

- `npm run e2e` / Playwright browser tests: this run's prompt restricts shell commands to `wf-check`, and `wf-check` here runs install/typecheck/lint/unit tests/build (not e2e). `tests/e2e/community.spec.ts` was added and checked by typecheck/lint/habit checks; the supervisor should run `npm run e2e` on phone/tablet/desktop (English and Arabic journey).
- Direct `npm run check`/`npm test`/`npm run build` commands were not run individually because only `wf-check` was allowed; their steps were run inside wf-check.

## Files outside the brief's "Files" list that this task touched

- `db/migrations/0025_community.sql`
- `src/db/schema/community.ts`, `src/db/schema/index.ts`
- `src/modules/community/upload-access.ts`, `video-duration.ts`, `search-provider.ts`
- `src/modules/uploads/service.ts` (community upload access rule + `findUploadReferences` community reference)
- `src/app/api/reports/route.ts` (routes post/comment/profile to `reportContent`, keeps lesson/fix branches)
- `src/app/[locale]/(app)/layout.tsx`, `src/components/shell/{AppShell,SideNav,BottomNav,MoreSheet}.tsx`, `src/config/nav.ts`
- `src/app/[locale]/(app)/saved/page.tsx`, `src/modules/home/components/slots/CommunitySlot.tsx`
- `src/modules/accounts/export-registry.ts`
- `src/modules/search/{providers,types,ranking,service}.ts`
- `src/server/jobs-runner.ts`
- `src/components/ui/page-header.tsx` (dir="auto" for user names/bios)
- `tests/unit/db/migrations.test.ts`, `tests/unit/db/schema.test.ts`, `tests/unit/accounts/account-lifecycle.test.ts`

No skeleton keys were renamed/dropped; no new message keys were added.

## Gate fix round (MISTAKES-CHECK.md)

The mistakes gate rejected 14 rows of `.handoff/MISTAKES-CHECK.md` because their proof text did not name an existing product file path (M12, M13, M25, M26, M27, R20, R22, R49, R52, R54, R56), named a bare filename pair or non-product path that could not be resolved (M14, M24, R17). I re-checked each claim against the product code and tests, then rewrote only those proof cells with exact product-relative paths that exist (`src/...`, `tests/...`, `messages/...`, `db/...`) and accurate descriptions. No product source, message, migration or test file was changed in this gate-fix round; only the handoff files changed (`MISTAKES-CHECK.md`, `REPORT.md`, `LOGBOOK.md`). A fresh `wf-check` was not rerun because the product folder is unchanged from run 7/8; the recorded check results below still apply.

## Unfinished / uncertain / differences from the brief

- Full `wf-check` unit-test step timed out at 1200 s (see Checks); no failing test was reported. Affected tests pass in run 7. Browser e2e was not run locally because this run only allows `wf-check` and its setup does not include e2e; supervisor should run `npm run e2e`.
- The earlier partial run had already written most task files; this continuation's specific edits are listed in LOGBOOK and Steps 2-3. No code review round requested product changes; the only review feedback was the mistakes-gate proof-path corrections recorded above.

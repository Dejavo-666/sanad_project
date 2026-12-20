# Report: One search for everything (task 24)

## Summary

Implemented global search across the user's projects, records, verified facts, documents, guides, shared fixes, lessons/courses, and categories, with bilingual query parsing, deterministic ranking, optional meaning search, keyboard-accessible suggestions while typing, photo search with a background job and 24-hour cleanup, and browser-local search history.

An earlier attempt of this round stopped before finishing and left most of the implementation in the product folder. This continuation reviewed that work against the brief and builder notes, fixed a model-code parsing bug and three smaller issues, added regression tests, and ran the full `wf-check`; typecheck, lint, all unit tests, and the build passed. Browser tests were not run by this run's `wf-check` and remain for the supervisor's `npm run e2e` run (listed below).

## Steps taken by this continuation

1. **Reviewed the existing search implementation against the brief and builder notes.** Checked every search file, the schema/migration, API routes, search page, shell/home entry points, the academy loader trigger, expert and new-project text hand-off, account user-data hook, message catalogues, unit tests, and the Playwright spec. Result: all major brief items were present; four small defects were found and fixed below.

2. **Fixed model-code extraction when short words follow a spaced code** (`src/modules/search/query-syntax.ts`). The previous run joined any neighbouring short letters-only token into a code, so `"wan 28281 gb not draining"` produced `WAN28281GBNOT`. The parser now centres on a digits run of at least 3 digits, expands only adjacent 1–4 letter code parts with a per-side budget of 4 letters, and excludes filler/counting words. `"wan 28281 gb not draining"` now yields `WAN28281GB`, while `"page 12"`, `"step 3"`, `"part 44"`, `"M8"`, `"20mm"`, `"1/2"`, `"PN10"`, `"2024"`, and `"Bosch"` still produce no code. Regression cases were added to `tests/unit/search/query.test.ts`.

3. **Made size recognition cover the extra unit spellings** (`src/modules/search/query-terms.ts`): added `N m`, `N·m`, `N.m` and the normalised standalone Arabic `مئويه`. Added table cases in `tests/unit/search/query.test.ts`.

4. **Tightened manufacturer recognition** (`src/modules/search/query.ts`): a manufacturer now matches its full name phrase or its first word (the brand token), so `"home appliances"` no longer falsely matches `"Bosch Home Appliances"` while `"bosch"` still matches and `"boschx"` does not. Added a test case.

5. **Fixed "Show all" to call the JSON search API** (`src/modules/search/components/SearchWorkspace.tsx`). It previously fetched the HTML page path `/search?...`; it now fetches `/api/search?...&limit=50` so the expanded group loads real JSON results.

6. **Ran the full checks once** (`wf-check`) after the edits. Result: `RESULT: PASSED` (habit checks, typecheck, lint, every unit test, and build).

## What the completed task provides

- `src/modules/search/service.ts` exports `search(user, q, filters, options)` and `SearchProvider` is exported from `types.ts`/`service.ts`. Providers filter by caller in SQL for projects, records, verified facts, ready documents/chunks, guides, lessons/courses; shared fixes expose active public fields only; categories are public; the community provider is a stub returning `[]`.
- `query.ts`/`query-syntax.ts` parse with NFKC, invisible-character stripping, `normalizeSearch`, model/part codes, sizes and ranges (including negative temperatures), manufacturers, bilingual categories/tools, regional local terms via `getRegionPack`, and bilingual fillers. SQL/tsquery punctuation and 500+ character input return normal results.
- Ranking uses exact-code score `1000 × weight`, RRF `1/(60+wordRank) + 1/(60+meaningRank)` with fixed provider weights, groups ordered by best score, 3 results per group, and a trust label on every hit.
- Meaning search embeds once per search with the query vector cached for one hour (max 500 entries), logs `search.embed_failed` and falls back to words only; the UI shows the small-print AI-off note.
- Suggestions use `GET /api/search?mode=suggest` without AI; the combobox follows the WAI-ARIA listbox pattern with debounce, `AbortController`, keyboard support, and a polite result-count live region.
- History uses `localStorage` key `sanad.search.history` (last 10 distinct, clear button, nothing sent to the server).
- Photo search uses `POST /api/search/photo` (ownership check, 20/day rate limit key `search-photo:<userId>`), job `search.photo` (identification read then `search.photo` lite call, then normal search), editable chips that rerun word-only search, and job `search.photo-cleanup` enqueued with an hourly dedupe key to delete unused uploads older than 24 hours and log failures. The rate-limit key is removed by `src/modules/search/user-data.ts` in the account-delete hook and checked by the account lifecycle test.
- Lesson indexing job `search.index-lessons` upserts `lesson_search` for published content versions and embeds missing rows in batches of 50; `loadAcademyContent` enqueues it with dedupe key `search.index-lessons` after seeding.
- Migration `db/migrations/0024_search.sql` creates `lesson_search` (GIN + HNSW indexes), adds `projects.search` with GIN index/backfill/trigger, and creates `search_photos`.
- All visible search text is in `messages/en/search.json` and `messages/ar/search.json`; no-results links pass URL-encoded text to the expert and new-project pages, both of which prefill the input; user text/snippets use `dir="auto"` and codes use `<bdi>`.

## Files changed outside the brief's "Files" list

Builder notes explicitly require these integration points, listed here as requested:
- `db/migrations/0024_search.sql` (new) and `src/db/schema/search.ts` (new), `src/db/schema/index.ts`, `src/db/schema/projects.ts`
- `src/modules/community/search-provider.ts` (stub for task 26)
- `src/modules/projects/service.ts` (fills projects search vector on create/update)
- `src/modules/academy/loader.ts` (guarded enqueue of `search.index-lessons`)
- `src/modules/accounts/export-registry.ts` (registers search user-data area/loader)
- `src/app/[locale]/(app)/expert/page.tsx` and `src/modules/expert/components/ExpertWorkspace.tsx` (`?text=` prefill)
- `src/modules/home/components/HomeSearchBar.tsx`, `src/app/[locale]/(app)/home/page.tsx`, `src/components/shell/TopBar.tsx`, `src/components/shell/SideNav.tsx`, `src/components/shell/AppShell.tsx`, `src/app/[locale]/(app)/layout.tsx` (search box in shell/home)
- `tests/fixtures/ai/search.photo.json` (photo search fixture)
- `tests/unit/db/migrations.test.ts` (0024 migration in expected list)
- `tests/unit/accounts/account-lifecycle.test.ts` (seeds and checks the `search-photo` rate-limit key deletion)

## Checks

Ran exactly:

```text
wf-check
```

Last `wf-check` result (run 4, product snapshot 2026-12-20 19:40:43 UTC):

```text
wf-check run 4: the product folder as it was at 2026-12-20 19:40:43 UTC.
If you changed product files after that, run wf-check again before you rely on this.

# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED
```

No failures remain in that run.

### Checks not run

- `npm run e2e` was not run. This run allows only the command `wf-check`, and the full `wf-check` for this attempt ran install/typecheck/lint/unit tests/build but not the Playwright suite. The new browser spec `tests/e2e/search.spec.ts` covers both languages and runs under the phone, tablet and desktop projects when the supervisor runs `npm run e2e`.

## Unfinished, uncertain, or different from the brief

- Browser tests (`npm run e2e`) remain to be run by the supervisor as noted above; the spec and screens were reviewed against the actual component/page code (shell, search page, photo upload, expert prefill, project creation).
- An unused two-line placeholder `src/modules/search/components/SearchBoxSuspense.tsx` from the earlier partial attempt remains; it is not imported by any file and does not affect checks. It can be removed with the round's cleanup if desired.
- No review instructions applied to this round; this is the continuation of the stopped attempt of round 1.

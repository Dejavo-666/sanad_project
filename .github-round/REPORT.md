# Report — 24-global-search (fix attempt 2)

## Summary

Fixed all 16 reported problems (F1–F16, matching senior findings T1–T16) across the search query parser, word matching, SQL providers, photo job cleanup tracking, result rendering and combobox live region. The final full `wf-check` run passed typecheck, lint, every unit test, build and browser tests on phone, tablet and desktop (results copied below).

### Gate follow-up

The mistakes gate then flagged only three proof-wording problems in `.handoff/MISTAKES-CHECK.md` (M6, M13 and R17); no product code changed in this follow-up. I corrected those rows to cite existing product files/tests or the passing full `wf-check` run, and removed the stale `.handoff/QUICK-TESTS.txt` path from R17 because it is not a product-folder file. I then ran the full `wf-check` again to confirm the unchanged product still passes (result lines copied under Checks).

## What I changed, problem by problem

### F1 / T14 — Photo cleanup when the photo job fails before writing `search_photos`
- `src/modules/search/photo-job.ts`: after verifying the upload belongs to the caller, the job now inserts a pending `search_photos` row (`{ pending: true }`, `createdAt: now`) before any AI availability check or AI call, using `onConflictDoNothing()`. The later successful path still upserts the real `understood` value as before. If the job fails early (for example `ai_unavailable`), the row exists so `runSearchPhotoCleanupJob` in `src/modules/search/photo-cleanup.ts` sees it after 24 hours, skips nothing (no `project_uploads` link), and deletes the upload through `deleteUpload` (row + storage file), with the cascade removing the tracking row.
- Verified by `tests/unit/senior/24-global-search/photo-edge.test.ts` (including the failed-job cleanup case) and existing `tests/unit/search/photo.test.ts`.

### F2 / T3 — Arabic decimal separator in sizes
- `src/modules/search/query-syntax.ts`: every size number pattern now accepts `٫` (U+066B) alongside `.` and `,` (`\d+(?:[.,\u066B]\d+)?`), in pipe classes, threads, tolerances, ranges, dimensions and fractions. `٢٫٥ مم` now yields one dimension size whose raw text matches `2[.,٫]5 مم`.
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts`.

### F3 / T4 — Standard unit symbols kV, Ω, µF/uF and º C
- `src/modules/search/query-terms.ts`: added `kv`, `ω`, `μf`, `µf`, `uf`, `o c` and `oc` to `SIZE_UNIT_WORDS`. NFKC folds `µF` to Greek `μf` and `º C` to `o c`, and lowercasing folds `Ω` to `ω`; all four requested values now extract as one `dimension` size each.
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts`.

### F4 / T5 — Unicode minus sign before temperatures
- `src/modules/search/query-syntax.ts`: it now accepts U+2212 (and en/em dash signs) alongside `-`/`+`, preserving the sign in `raw` (`−5°C` stays starting with the minus form).
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts`.

### F5 / T6 (and R33) — Spaced minus sign is not a range
- `src/modules/search/query-syntax.ts`: range detection now treats a dash with whitespace before and none after (`10 -12 bar`) as a negative dimension (`-12 bar`) rather than a range; ranges require either no space before the dash or spaces on both sides, for hyphen, en dash and em dash; `to` remains supported. The dimension sign class includes Unicode minus and en/em dashes.
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts` and existing `tests/unit/search/query.test.ts`.

### F6 / T7 — Size tolerance keeps the nominal value
- `src/modules/search/query-syntax.ts`: added a tolerance pattern before ranges/dimensions (`12 ±0.5 Nm`, also accepts `+/-`/`+-`), returning one token that retains `12` and `0.5`; its span masks the tolerance value from separate dimension matching.
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts`.

### F7 / T8 — Contracted helper words leave fragments
- `src/modules/search/query-syntax.ts`: `normalizeQueryText` expands English contractions (including curly apostrophes and common forms: won't, doesn't, isn't, can't, couldn't, shouldn't, wouldn't, didn't, don't, hasn't, haven't, hadn't, mustn't, needn't, shan't, ain't, let's, generic 're/'ve/'ll/'d/'m/'s) to helper words before normalisation/tokenisation. `my washer won't drain` now yields content words `washer`, `not`, `drain` (no `won`), and `the pump doesn't start` yields `pump`, `not`, `start` (no `doesn`).
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts` and `tests/unit/search/query.test.ts` (including `not draining`).

### F8 / T9 — Arabic filler with attached conjunction
- `src/modules/search/query-terms.ts`: added `isFillerWord(token)` which checks `FILLER_WORDS` and also strips attached conjunction prefixes (`و`, `ف`, `وب`, `فب`, `وال`, `فال`, `ول`, `فل`, including `وبال`/`فبال`) before matching a filler. `src/modules/search/query.ts` uses it for parsed words, meaning words and local-term additions; `src/modules/search/suggestions.ts` and `query-syntax.ts` use it too. `وكيف` is removed while `أنظف`, `فلتر`, `الغسالة` stay.
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts` and `tests/unit/search/query.test.ts`.

### F9 / T10 — Field and tool names inside longer words
- `src/modules/search/query.ts`: `tokenMatchesTerm` now compares exact word-variant sets instead of `token.startsWith(variant)`; manufacturer first-token matching uses the same helper. `plumbingx` no longer matches `plumbing`, `hammered` no longer matches `hammer`, while `بالمفك` still matches `screwdriver` and `الحنفية` still matches the local tap term.
- Verified by `tests/unit/senior/24-global-search/query-edge.test.ts` and `tests/unit/search/query.test.ts`.

### F10 / T1 & F11 / T2 — Number boundaries (`25` not in `250` or `25.4`)
- `src/modules/search/word-variants.ts`: `tokenizeNormalizedText` keeps decimal numbers (`25.4`, `2,5`, `٢٫٥`) as one token; `buildWordVariants` handles decimal tokens without stripping separators; `tokenStartsWordVariant` requires exact equality for any variant containing a digit; added `hasNumberSearchWord`.
- `src/modules/search/word-query.ts`: numeric tsquery terms are emitted without `:*` prefix matching.
- SQL providers: `providers/projects.ts`, `documents.ts`, `records.ts`, `lessons.ts` and `fixes.ts` guard numeric word matches with a whole-token JS text check using `normalizeSearch`, so a database tokenizer split can never leak `250`/`25.4` for `25`. Guides and facts already use the shared JS word matcher and benefit from the exact numeric token rule.
- Verified by `tests/unit/senior/24-global-search/service-boundaries.test.ts` (both project and all-other-provider tests) and existing search tests.

### F12 / T11 — Shared fix found by summary words
- `src/modules/search/providers/fixes.ts`: added a SQL `summarySearch` tsvector over `content->'overview'` `goal`, `finalResult`, `howItWorks` (normalised with `sanad_search_normalize`), searches/ranks it alongside `fix_library.search`, and only selects the existing non-personal overview fields. A fix whose `goal` contains "blocked drain pump filter" is now returned with its "Washing machine..." title.
- Verified by `tests/unit/senior/24-global-search/service-boundaries.test.ts` and `tests/unit/search/service-privacy.test.ts`.

### F13 / T12 — Compact code finds indexed lesson with spaced code
- `src/modules/search/providers/lessons.ts` and new `providers/lesson-rows.ts`: added an exact-code branch over indexed `lesson_search.text` using a compact alphanumeric SQL prefilter and `containsExactCode` confirmation on the normalized locale-chosen published lesson row; it adds or marks the candidate exact (score 1000·0.95). The shared select shape and exact-code query live in `lesson-rows.ts` so `lessons.ts` stays under the 400-line habit limit.
- Verified by `tests/unit/senior/24-global-search/service-exact-code.test.ts`.

### F14 / T13 — Compact code finds document passage with spaced code
- `src/modules/search/providers/documents.ts`: added a code branch querying document chunks of the caller's ready documents whose text or title compacts to the query code, then confirming via `hasCodeInChunk`/`extractModelCodes`; it marks the matching chunk exact (score 1000·1.15). The existing models-based branch remains for documents without chunk text.
- Verified by `tests/unit/senior/24-global-search/service-exact-code.test.ts` and `tests/unit/search/service-privacy.test.ts`.

### F15 / T15 — Model codes in `<bdi>` inside result text
- New `src/modules/search/components/SearchText.tsx`: splits result text using shared `extractModelCodes` and wraps each matched code (including spaced/hyphenated forms) in `<Tech mono>` which renders `<bdi dir="ltr">`; all other text stays plain text (no HTML injection).
- `src/modules/search/components/SearchResults.tsx`: renders both `hit.title` and `hit.snippet` through `SearchText`, covering the main results list and the photo-results panel that reuse `SearchResults`. Existing `dir="auto"` remains on title span/snippet paragraph.
- Verified by `tests/unit/senior/24-global-search/ui-and-messages.test.ts`.

### F16 / T16 — Suggestion count in a polite live region
- `src/modules/search/components/SearchBox.tsx`: added `<span role="status" aria-live="polite" aria-atomic="true" className="sr-only">` rendering `t('suggestionCount', { count: suggestions.length })`.
- `messages/en/search.json` and `messages/ar/search.json`: added `suggestionCount` with English 0/one/other and Arabic =0/one/two/few/many/other plural branches.
- Verified by `tests/unit/senior/24-global-search/ui-and-messages.test.ts` and `tests/unit/messages.test.ts`.

## Supporting change outside the brief's main file list
- Added `src/lib/search-normalize.ts` and made `src/db/text.ts` import/re-export `normalizeSearch` from it, then pointed `query-terms.ts`, `query-syntax.ts` and `word-variants.ts` at the pure helper. This keeps the existing `@/db/text` API identical but keeps query parsing (used by the new `SearchText` client component) free of `drizzle-orm`. All changes are inside `projects/sanad/product`; listed in LOGBOOK.md.

## Places checked for each problem (search sweep)
- `25` numeric boundary logic: `src/modules/search/word-variants.ts`, `word-query.ts`, and guard in `providers/{projects,documents,records,lessons,fixes}.ts` (guides/facts use shared JS matcher). No remaining `25:*`-style numeric prefix matching.
- Model code rendering: `SearchResults.tsx` title and snippet both use `SearchText`; `PhotoSearchPanel.tsx` already rendered understood codes in `<bdi dir="ltr">`, and `PhotoChips.tsx` inputs use `dir="ltr"`.
- Unit/size parsing: all number patterns in `detectSizesInNormalized` in `query-syntax.ts` updated together (pipe class, thread, tolerance, range, fraction, dimension).
- Filler/contraction filtering: shared `isFillerWord` / `normalizeQueryText` used by `query.ts`, `suggestions.ts`, `query-syntax.ts`.
- Fix summary search: `providers/fixes.ts` summary tsvector includes goal, finalResult and howItWorks; no other search provider reads fix overview fields.

## Checks

- Quick checks: run 2 and final quick run 5 (13 search/message test files) passed habit checks, typecheck, lint and tests, RESULT: PASSED. (Run 4 caught `lessons.ts` at 401 lines; split into `lessons.ts` + `lesson-rows.ts`, then run 5 passed.)
- Final full `wf-check` run 6 (product folder as of 2026-12-20 21:29:49 UTC):
  - habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
    - note: 5 outside link(s) checked.
  - `npm run typecheck`: passed
  - `npm run lint`: passed
  - `npm run test`: passed
  - `npm run build`: passed
  - `npm run e2e`: passed
  - RESULT: PASSED
- Latest full `wf-check` run 1 after the gate follow-up (product folder as of 2026-12-20 21:55:07 UTC, unchanged product):
  - habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
    - note: 5 outside link(s) checked.
  - `npm run typecheck`: passed
  - `npm run lint`: passed
  - `npm run test`: passed
  - `npm run build`: passed
  - `npm run e2e`: passed
  - RESULT: PASSED

## Anything unfinished, uncertain, or different from the brief

- No unfinished items. One supporting file `src/lib/search-normalize.ts` was added so the pure query parser and new client `SearchText` component do not import the database layer; `src/db/text.ts` still exports the same `normalizeSearch` function.
- No tester tests were modified.
- No additional task files outside search and the listed supporting normalization/UI files were changed.

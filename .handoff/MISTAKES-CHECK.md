# MISTAKES-CHECK — 24-global-search

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | tests/e2e/search.spec.ts scopes locators to visible combobox/listbox/test ids, waits for aria-expanded, option visibility and API responses, and has no fixed sleeps or reloads; wf-check run 4 passed typecheck/lint/unit/build and habit checks (Playwright not included in this attempt's wf-check, noted in REPORT.md). |
| M2 | avoided | src/modules/search/components/SearchBox.tsx aborts stale suggestion requests with AbortController/requestId, src/server/rate-limit.ts uses atomic upsert counting, src/modules/search/photo-job.ts upserts search_photos on conflict, and search reads are caller-scoped. |
| M3 | avoided | tests/unit/search/* are included in the TypeScript project and wf-check run 4 `npm run typecheck` passed, including the new query tests for spaced codes and units. |
| M4 | avoided | All visible search strings live in messages/en/search.json and messages/ar/search.json; components use useTranslations; tests/unit/messages.test.ts verifies key/placeholder parity; user text uses dir="auto". |
| M5 | avoided | Shared helpers centralise cross-cutting behaviour: src/modules/search/query-syntax.ts for codes/sizes, src/modules/search/word-variants.ts for word forms, src/modules/search/word-query.ts for safe tsquery building, src/modules/search/ranking.ts for scoring/filters and src/modules/search/display.ts for token stripping; every provider uses them. |
| M6 | avoided | Full wf-check run 4 passed habit checks, typecheck, lint, every unit test and build after the final edits; `npm run e2e` could not be run under this run's one-command limit and is listed under Checks not run in REPORT.md. |
| M7 | avoided | src/modules/search/word-variants.ts handles alef/ya/ta-marbuta normalisation, attached و/ف/ب/ل/ك/ال prefixes, pronoun suffixes and plural stems; tests/unit/search/query.test.ts and service-ranking.test.ts assert these forms. |
| M8 | avoided | src/modules/search/query-syntax.ts applies NFKC, strips zero-width/bidi marks and folds Arabic-Indic/Persian digits before parsing; tests/unit/search/query.test.ts includes full-width, zero-width, Arabic-Indic digit and hidden-character cases. |
| M9 | avoided | src/modules/search/query-syntax.ts uses token-boundary size/range/unit regexes and src/modules/search/query-terms.ts lists unit spellings including metres, N m/N·m/N.m, 12v and كيلوفولت; tests/unit/search/query.test.ts checks each kind and negative temperatures. |
| M10 | avoided | src/modules/search/display.ts resolves fact/check/need tokens and src/modules/search/providers/guides.ts passes project facts into resolveDisplayText for guide titles and snippets; no provider returns raw `{{...}}` tokens. |
| M11 | n/a | This task never edits safety word lists or risk assessment logic; src/modules/safety and content/safety remain unchanged. |
| M12 | avoided | Changes stay within src/modules/search/service.ts and the integration points required by the builder notes; no lessons or unrelated task tests were altered, and every outside-Files change is listed in REPORT.md. |
| M13 | avoided | REPORT.md lists exact integration files changed outside the brief's Files list (for example src/modules/academy/loader.ts and src/modules/search/service.ts) instead of claiming a broad change. |
| M14 | avoided | No .skip, eslint-disable, @ts-ignore or lowered threshold was added; wf-check run 4 lint and habit checks passed. |
| M15 | avoided | tests/unit/search/service-privacy.test.ts and service-ranking.test.ts assert ownership, hidden/unverified/inactive exclusion, result types, scores, ordering and meaning matches; tests/e2e/search.spec.ts opens real result links. |
| M16 | avoided | tests/unit/search/query.test.ts uses table tests for code spellings, non-codes, sizes, units, ranges, negative temperatures, Arabic forms, hidden chars and filler words; new cases cover spaced codes followed by words and extra unit spellings. |
| M17 | avoided | New code has no unused variables/imports and `npm run lint` passed with no new warnings in wf-check run 4. |
| M18 | avoided | messages/ar/search.json uses Arabic plural branches and words for counts/labels; src/modules/search/components/SearchResults.tsx uses dir="auto" for titles/snippets/pages and PhotoSearchPanel renders codes inside `<bdi dir="ltr">`. |
| M19 | avoided | tests/e2e/search.spec.ts loops English and Arabic and is configured to run under the phone, tablet and desktop Playwright projects; browser execution itself was not part of this attempt's wf-check and is listed under Checks not run in REPORT.md. |
| M20 | avoided | Every new unit and browser test is unconditional; no skip guards or missing-tool branches exist in tests/unit/search/* or tests/e2e/search.spec.ts. |
| M21 | avoided | Test data uses realistic first-person problems (Bosch WAN28281GB E18 washing machine) and flexible assertions (multiple code spellings, word forms and link regexes) in tests/unit/search/helpers.ts, query.test.ts and service-privacy.test.ts. |
| M22 | n/a | The search screens add no outside links; wf-check's outside-link habit check scanned the product and passed with 5 links checked. |
| M23 | n/a | No existing lesson, translation or example text was bent to satisfy a check; only new search messages and tests were added. |
| M24 | avoided | New code files are below 400 lines and test files below 600 lines (e.g. query-syntax.ts, embedding-cache.ts, PhotoChips.tsx), and every catch logs or rethrows, including search.embed_failed and search.provider_failed in src/modules/search/service.ts. |
| M25 | avoided | Search uses existing app paths: src/modules/uploads/service.ts for ownership/delete/AI parts, src/modules/academy/loader.ts enqueue, src/server/jobs.ts jobs, src/modules/projects/service.ts creation and existing result routes. |
| M26 | avoided | tests/e2e/search.spec.ts contains no page.reload, waitForTimeout or goto(page.url()); it waits on aria-expanded, listbox options, waitForResponse and visible result state; no app bug was hidden by retries. |
| M27 | n/a | No outside source or manual links were added to search content or UI; search displays only internal app routes. |
| M28 | avoided | Test fixtures and seed data are realistic first-person problems with model/symptom detail, e.g. tests/unit/search/helpers.ts, query.test.ts, service-privacy.test.ts and tests/fixtures/ai/search.photo.json. |
| M29 | avoided | messages/en/search.json and messages/ar/search.json never say "ask an adult" or mark ordinary owner tasks as off-limits; search adds or removes no safety filtering. |
| M30 | n/a | This task writes no lesson content or quiz questions; academy content files are untouched. |
| R1 | n/a | No safety refusal phrase list is added or changed; search only folds ta marbuta to haa through src/db/text.ts and never provides a safety matcher. |
| R2 | avoided | src/modules/search/word-variants.ts and query-terms.ts handle attached و/ف/ب/ل/ك/ال prefixes, and tests/unit/search/query.test.ts/service-ranking.test.ts cover prefixed forms. |
| R3 | n/a | This task draws no diagrams, arrows or diagram labels; no diagram component was changed. |
| R4 | n/a | Search adds no measured-shape picture or measurement marker. |
| R5 | avoided | src/modules/search/query-terms.ts keeps negation words (not/no/لا/لم) out of the filler set and query.ts preserves them in parsed words; tests/unit/search/query.test.ts checks `not draining` is retained and codes keep their meaning. |
| R6 | n/a | No quoted name or value is stripped with split/join or an unanchored regex in search; code keys are built explicitly from parsed tokens. |
| R7 | n/a | Search has no safety word-window matching; only query parsing/ranking were added. |
| R8 | n/a | This task uses no FAO-56 crop coefficient data. |
| R9 | avoided | Jobs write after AI calls and hold no transaction while calling AI: src/modules/search/photo-job.ts upserts search_photos after identify.read/search.photo, and src/modules/search/lesson-index.ts performs DB updates outside AI calls. |
| R10 | n/a | No safety matcher skip rule was added; safety rules were not edited. |
| R11 | avoided | Query parsing and Arabic variants are language-symmetric in src/modules/search/query.ts, query-syntax.ts and word-variants.ts; tests/unit/search/query.test.ts covers English and Arabic terms and units. |
| R12 | n/a | The photo search prompt in src/modules/search/photo-prompts.ts requests no numeric specification values; no code-built numeric prompt block was added. |
| R13 | avoided | Cross-module wiring is present: src/modules/search/query-context.ts uses task 23's getRegionPack, providers/fixes.ts and providers/lessons.ts read task 29/21 tables, and src/modules/academy/loader.ts enqueues task 24's job. |
| R14 | n/a | No exempt-safe-sentence regex exists in search code. |
| R15 | n/a | Search adds no negation lookback admission logic. |
| R16 | avoided | tests/e2e/search.spec.ts never reloads after a step; it asserts the live combobox, photo-understood state and updated results without reload. |
| R17 | avoided | After this continuation's edits to query-syntax/query-terms/query/SearchWorkspace and tests, one full wf-check run 4 passed typecheck, lint, all unit tests and build; browser tests are listed under Checks not run in REPORT.md. |
| R18 | avoided | Before finalizing tests/e2e/search.spec.ts, the shell, search page, photo panel/UploadButton, expert prefill and new-project form code were read so the journey follows the real routes/gates. |
| R19 | n/a | No professional hand-off exemption regex exists in search code. |
| R20 | n/a | There was no review instruction list of separators/cases in this round. |
| R21 | n/a | No professional-name exception pattern exists in this task. |
| R22 | avoided | SearchWorkspace, SearchBox, PhotoSearchPanel and SearchFilters avoid React keys built from server data; changed props are applied during render with stored prop keys, so router.refresh does not remount open panels. |
| R23 | avoided | Tests seed their own lesson slugs in tests/unit/search/helpers.ts rather than naming an unwritten academy lesson. |
| R24 | n/a | No safety-rule exception was added. |
| R25 | avoided | Accepted word forms are generated as whole-word variants (prefixes, plurals, pronouns, English plural) in src/modules/search/word-variants.ts and tested in tests/unit/search/query.test.ts. |
| R26 | avoided | Manufacturer detection in src/modules/search/query.ts uses whole-token/phrase checks (bosch yes, boschx no, home appliances no false match), tested in tests/unit/search/query.test.ts, while Arabic variants avoid substring hazards. |
| R27 | n/a | No safety exception blanking pattern is used by search. |
| R28 | n/a | No source sentence was shortened or reworded in user-facing safety text. |
| R29 | n/a | No verb/object proximity safety rule was added; query matching is whole-token variants and embeddings. |
| R30 | n/a | This task adds no practical task, marking point or photo requirement. |
| R31 | n/a | This task adds no web fact source and search displays no outside links. |
| R32 | avoided | Search AI calls fail explicitly: src/modules/search/lesson-index.ts logs and rethrows AI failure, and src/modules/search/service.ts logs search.embed_failed and continues word-only rather than saving fabricated data. |
| R33 | avoided | src/modules/search/query-syntax.ts matches negative numbers only through the dimension pattern and tests/unit/search/query.test.ts verifies `store at -5°C` yields a dimension and no range. |
| R34 | n/a | This task does not convert or map land area units. |
| R35 | avoided | messages/ar/search.json resultCount uses =0/one/two/few/many/other Arabic plural branches, checked by tests/unit/messages.test.ts. |
| R36 | avoided | tests/unit/search/service-privacy.test.ts seeds the same words and records for two users and asserts each user's results contain only their own identifiers, so a leak would show. |
| R37 | avoided | src/modules/search/rate-limit.ts defines search-photo:<userId>; src/modules/search/user-data.ts deletes it in deleteFiles; tests/unit/accounts/account-lifecycle.test.ts seeds and checks that key after account deletion. |
| R38 | n/a | No existing content file was find-and-replaced in this task. |
| R39 | avoided | tests/unit/search/query.test.ts and service-ranking.test.ts include plural, prefix, pronoun, case and unit-spelling variants alongside exact forms, including new spaced-code regression cases. |
| R40 | n/a | No reviewer commit action was taken by this worker. |
| R41 | n/a | This task writes no quiz questions or options. |
| R42 | n/a | No test here asserts a content folder has exactly one level's files. |
| R43 | n/a | No quiz answer/lesson text relationship was changed. |
| R44 | n/a | No quiz wrong options were written or changed. |
| R45 | n/a | No quiz answer positions were set in this task. |
| R46 | n/a | No safety step wording was added or edited. |
| R47 | n/a | Search adds no reviewer submission list screen. |
| R48 | avoided | src/modules/search/providers/fixes.ts selects only id/category/product/manufacturer/model/fault/symptoms/overview fields and never selects source_user_id, source_guide_id or full content; tests/unit/search/service-privacy.test.ts verifies private content does not leak. |
| R49 | avoided | messages/en/search.json and messages/ar/search.json use `=0` (not `zero`) in resultCount, and tests/unit/messages.test.ts checks both catalogues. |
| R50 | avoided | Indexes declared in src/db/schema/search.ts and src/db/schema/projects.ts (lesson_search GIN/HNSW, search_photos indexes, projects GIN) are all created in db/migrations/0024_search.sql; db migration/schema unit tests passed in wf-check run 4. |
| R51 | n/a | Search adds no zoomable picture viewer or overlay caption. |
| R52 | avoided | Tests create real search rows through helpers/services (projects, documents, facts, guides, records, lessons, search_photos) and exercise real providers/jobs rather than impossible shapes; tests/unit/search/* passed. |
| R53 | n/a | Search removes no duplicates by bare file name; no file deduplication was added. |
| R54 | avoided | All search counts/pages/labels go through next-intl messages in messages/{en,ar}/search.json; PhotoSearchPanel renders codes separately in `<bdi dir="ltr">` and results use dir="auto". |

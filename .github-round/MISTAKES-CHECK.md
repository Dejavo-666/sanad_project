# MISTAKES-CHECK — 24-global-search

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | tests/e2e/search.spec.ts uses role/test-id locators scoped to its combobox, listbox, result groups and photo panel, waits for aria-expanded, option visibility and API responses, and contains no fixed sleeps or reloads; the final full wf-check run 6 passed typecheck, lint, unit tests, build and the browser suite on phone, tablet and desktop. |
| M2 | avoided | src/modules/search/components/SearchBox.tsx aborts stale suggestion requests with AbortController/requestId, src/server/rate-limit.ts counts atomically, src/modules/search/photo-job.ts records a pending search_photos row before AI work and upserts on conflict, and every provider filters by the caller in SQL. |
| M3 | avoided | tests/unit/search/* and tests/unit/senior/24-global-search/* are typechecked; quick wf-check run 5 and final full wf-check run 6 both passed `npm run typecheck`. |
| M4 | avoided | All visible search strings are in messages/en/search.json and messages/ar/search.json, including the new suggestionCount plural message used by src/modules/search/components/SearchBox.tsx; components use useTranslations, tests/unit/messages.test.ts checks key parity, and user text uses dir="auto". |
| M5 | avoided | Fixes went into shared helpers: src/modules/search/query-syntax.ts for sizes/ranges/contractions, src/modules/search/query.ts for word/category/tool matching, src/modules/search/word-variants.ts and word-query.ts for token boundaries, src/modules/search/providers/fixes.ts for fix summaries, src/modules/search/components/SearchText.tsx for model-code bdi rendering in every SearchResults title and snippet, and src/lib/search-normalize.ts for pure normalisation shared through src/db/text.ts. |
| M6 | avoided | After the final edits, full wf-check runs 6 and 1 both passed typecheck, lint, every unit test, build and the browser tests in tests/e2e/search.spec.ts on phone, tablet and desktop; the latest result lines are copied in REPORT.md. |
| M7 | avoided | src/modules/search/word-variants.ts handles alef/ya/ta-marbuta normalisation, attached و/ف/ب/ل/ك/ال prefixes, pronoun suffixes and plural stems; src/modules/search/query-terms.ts isFillerWord also strips attached و/ف conjunctions from fillers; tests/unit/senior/24-global-search/query-edge.test.ts verifies بالمفك, وكيف and الحنفية. |
| M8 | avoided | src/modules/search/query-syntax.ts applies NFKC, strips zero-width/bidi marks, folds Arabic-Indic/Persian digits and accepts the Arabic decimal separator in sizes; tests/unit/senior/24-global-search/query-edge.test.ts checks full-width, zero-width, Arabic/Bidi and decimal-separator cases. |
| M9 | avoided | src/modules/search/query-syntax.ts uses token-boundary size/range/tolerance/unit patterns and rejects 25 matching 250 or 25.4; src/modules/search/word-variants.ts keeps decimal tokens whole and treats numeric variants as exact; src/modules/search/word-query.ts omits prefix matching for numeric terms and providers guard numeric SQL hits with token checks; senior query-edge and service-boundaries tests cover 25, 250, 25.4, ranges, tolerances and units. |
| M10 | avoided | src/modules/search/display.ts resolves fact/check/need tokens through flattenTokens, and src/modules/search/providers/guides.ts passes project facts into resolveDisplayText for guide titles and snippets; service-boundaries.test.ts verifies no raw `{{` remains. |
| M11 | n/a | This task never edits safety word lists or risk assessment logic; src/modules/safety and content/safety remain unchanged. |
| M12 | avoided | Changes stay inside projects/sanad/product and only touch search code plus the new pure helper src/lib/search-normalize.ts and src/db/text.ts re-export; no lessons, tester files or unrelated task tests were changed, and all outside-Files changes are listed in REPORT.md. |
| M13 | avoided | REPORT.md lists every fixed place exactly: src/modules/search/query-syntax.ts, src/modules/search/query-terms.ts, src/modules/search/query.ts, src/modules/search/word-variants.ts, src/modules/search/word-query.ts, src/modules/search/suggestions.ts, src/modules/search/photo-job.ts, src/modules/search/providers/projects.ts, src/modules/search/providers/documents.ts, src/modules/search/providers/records.ts, src/modules/search/providers/lessons.ts, src/modules/search/providers/lesson-rows.ts, src/modules/search/providers/fixes.ts, src/modules/search/components/SearchText.tsx, src/modules/search/components/SearchResults.tsx, src/modules/search/components/SearchBox.tsx, messages/en/search.json and messages/ar/search.json; covered by tests/unit/senior/24-global-search/query-edge.test.ts, tests/unit/senior/24-global-search/service-boundaries.test.ts, tests/unit/senior/24-global-search/service-exact-code.test.ts, tests/unit/senior/24-global-search/photo-edge.test.ts and tests/unit/senior/24-global-search/ui-and-messages.test.ts. |
| M14 | avoided | No .skip, eslint-disable, @ts-ignore or lowered threshold was added; wf-check lint and habit checks passed. |
| M15 | avoided | tests/unit/senior/24-global-search/service-boundaries.test.ts and service-exact-code.test.ts check result meaning (types, IDs, page, language tag, exact codes) and ui-and-messages.test.ts checks rendered bdi markup; full wf-check browser tests exercise real result links. |
| M16 | avoided | Table tests in tests/unit/search/query.test.ts and tests/unit/senior/24-global-search/query-edge.test.ts cover full sets of code spellings, non-codes, sizes, units, ranges, tolerances, negative temperatures, Arabic prefixes/fillers and whole-word negatives rather than single examples. |
| M17 | avoided | New code leaves no unused imports/variables (queryTokenSet was removed when its use moved to tokenMatchesTerm), and both quick wf-check run 5 and final full wf-check run 6 passed lint with no new warnings. |
| M18 | avoided | messages/ar/search.json has Arabic plural branches for resultCount and suggestionCount; src/modules/search/components/SearchResults.tsx uses dir="auto" and SearchText wraps codes in Tech/<bdi dir="ltr">; tests/unit/senior/24-global-search/ui-and-messages.test.ts checks Arabic rendering. |
| M19 | avoided | tests/e2e/search.spec.ts runs the search and photo flows in English and Arabic across the phone, tablet and desktop Playwright projects; final full wf-check run 6 `npm run e2e` passed. |
| M20 | avoided | Every new or changed unit and browser test is unconditional; no skip guards or missing-tool branches exist in tests/unit/search/*, tests/unit/senior/24-global-search/* or tests/e2e/search.spec.ts. |
| M21 | avoided | Test data uses realistic first-person problems (Bosch WAN28281GB E18 washing machine, washer pressure at 250 bar) and flexible assertions in tests/unit/search/helpers.ts, tests/unit/senior/24-global-search/*.test.ts and tests/e2e/search.spec.ts. |
| M22 | n/a | The search screens add no outside links; they only link to internal app routes, and the final full wf-check outside-link habit check passed. |
| M23 | n/a | No existing lesson, translation or example text was bent to satisfy a check; only search messages and search tests were edited. |
| M24 | avoided | New files src/lib/search-normalize.ts and src/modules/search/components/SearchText.tsx are small and focused; all code/test files remain under the habit limits; every catch logs or rethrows, including search.embed_failed, search.provider_failed and search.photo_cleanup_failed. |
| M25 | avoided | Search uses existing app paths: src/modules/uploads/service.ts for ownership/delete/AI parts, src/modules/academy/loader.ts enqueue, src/server/jobs.ts jobs, src/modules/projects/service.ts creation and existing result routes. |
| M26 | avoided | tests/e2e/search.spec.ts contains no page.reload, waitForTimeout or goto(page.url()); it waits on aria-expanded, listbox options, waitForResponse and visible result state; no app bug was hidden by reloads or retries. |
| M27 | n/a | No outside source or manual links were added to search content or UI; search displays only internal app routes. |
| M28 | avoided | Test fixtures and seed data are realistic first-person problems with model/symptom details, e.g. tests/unit/search/helpers.ts, tests/unit/search/service-privacy.test.ts and tests/unit/senior/24-global-search/service-boundaries.test.ts. |
| M29 | avoided | messages/en/search.json and messages/ar/search.json never say "ask an adult" or mark ordinary owner tasks as off-limits; search adds or removes no safety filtering. |
| M30 | n/a | This task writes no lesson content or quiz questions; academy content files are untouched. |
| R1 | n/a | No safety refusal phrase list is added or changed; search only folds ta marbuta to haa through src/lib/search-normalize.ts and never provides a safety matcher. |
| R2 | avoided | src/modules/search/query-terms.ts isFillerWord strips attached و/ف conjunctions before checking FILLER_WORDS; tests/unit/senior/24-global-search/query-edge.test.ts verifies وكيف is removed. |
| R3 | n/a | This task draws no diagrams, arrows or diagram labels; no diagram component was changed. |
| R4 | n/a | Search adds no measured-shape picture or measurement marker. |
| R5 | avoided | src/modules/search/query-terms.ts keeps negation words (not/no/لا/لم) out of the filler set and query.ts preserves them in parsed words; tests/unit/search/query.test.ts checks `not draining` is retained and query-edge checks contracted negations keep `not`. |
| R6 | n/a | No quoted name or value is stripped with split/join or an unanchored regex in search; code keys are built explicitly from parsed tokens. |
| R7 | n/a | Search has no safety word-window matching; only query parsing/ranking were added. |
| R8 | n/a | This task uses no FAO-56 crop coefficient data. |
| R9 | avoided | Jobs write after AI calls and hold no transaction while calling AI: src/modules/search/photo-job.ts inserts only a pending row before AI work without a transaction and updates search_photos after identify.read/search.photo, and src/modules/search/lesson-index.ts performs DB updates outside AI calls. |
| R10 | n/a | No safety matcher skip rule was added; safety rules were not edited. |
| R11 | avoided | Query parsing and Arabic variants are language-symmetric in src/modules/search/query.ts, query-syntax.ts and word-variants.ts; tests/unit/search/query.test.ts and senior query-edge.test.ts cover English and Arabic terms and units. |
| R12 | n/a | The photo search prompt in src/modules/search/photo-prompts.ts requests no numeric specification values; no code-built numeric prompt block was added. |
| R13 | avoided | Cross-module wiring is present: src/modules/search/query-context.ts uses task 23's getRegionPack, providers/fixes.ts and providers/lessons.ts read task 29/21 tables, and src/modules/academy/loader.ts enqueues task 24's job. |
| R14 | n/a | No exempt-safe-sentence regex exists in search code. |
| R15 | n/a | Search adds no negation lookback admission logic. |
| R16 | avoided | tests/e2e/search.spec.ts never reloads after a step; it asserts the live combobox, photo-understood state and updated results without reload. |
| R17 | avoided | While fixing, only the affected search and senior test suites such as tests/unit/senior/24-global-search/query-edge.test.ts and tests/e2e/search.spec.ts were run through the quick check; before hand-off the quick list was emptied and full wf-check runs 6 and 1 passed typecheck, lint, every unit test, build and browser tests on phone, tablet and desktop, as copied in REPORT.md. |
| R18 | avoided | Before finalizing tests/e2e/search.spec.ts, the shell, search page, photo panel/UploadButton, expert prefill and new-project form code were read so the journey follows the real routes/gates. |
| R19 | n/a | No professional hand-off exemption regex exists in search code. |
| R20 | n/a | There was no review instruction list of separators/cases in this round. |
| R21 | n/a | No professional-name exception pattern exists in this task. |
| R22 | avoided | src/modules/search/components/SearchWorkspace.tsx and SearchBox.tsx store prop keys and base keys and apply changed server props during render instead of keying components from server data, so router.refresh keeps open panels mounted; tests/e2e/search.spec.ts exercises the live screen without reloads. |
| R23 | avoided | Tests seed their own lesson slugs in tests/unit/search/helpers.ts and tests/unit/senior/24-global-search/service-exact-code.test.ts rather than naming an unwritten academy lesson. |
| R24 | n/a | No safety-rule exception was added. |
| R25 | avoided | Accepted word forms are generated as whole-word variants (prefixes, plurals, pronouns, English plural) in src/modules/search/word-variants.ts and compared as exact variant sets in query.ts; tests/unit/search/query.test.ts and senior query-edge.test.ts cover these forms. |
| R26 | avoided | Manufacturer, category and tool detection in src/modules/search/query.ts uses whole-token variant checks (bosch yes, boschx no; plumbing yes, plumbingx no; hammer yes, hammered no), tested in tests/unit/search/query.test.ts and senior query-edge.test.ts. |
| R27 | n/a | No safety exception blanking pattern is used by search. |
| R28 | n/a | No source sentence was shortened or reworded in user-facing safety text. |
| R29 | n/a | No verb/object proximity safety rule was added; query matching is whole-token variants and embeddings. |
| R30 | n/a | This task adds no practical task, marking point or photo requirement. |
| R31 | n/a | This task adds no web fact source and search displays no outside links. |
| R32 | avoided | Search AI calls fail explicitly: src/modules/search/lesson-index.ts logs and rethrows AI failure, and src/modules/search/service.ts logs search.embed_failed and continues word-only rather than saving fabricated data. |
| R33 | avoided | src/modules/search/query-syntax.ts treats a dash with space before and none after as a minus sign for hyphen, en dash and em dash, keeps Unicode minus signs, and adds tolerance patterns; tests/unit/senior/24-global-search/query-edge.test.ts verifies both Unicode minus and spaced-minus cases. |
| R34 | n/a | This task does not convert or map land area units. |
| R35 | avoided | messages/ar/search.json resultCount and suggestionCount use =0/one/two/few/many/other Arabic plural branches, checked by tests/unit/messages.test.ts and ui-and-messages.test.ts. |
| R36 | avoided | tests/unit/search/service-privacy.test.ts seeds the same words and records for two users and asserts each user's results contain only their own identifiers, so a leak would show. |
| R37 | avoided | src/modules/search/rate-limit.ts defines search-photo:<userId>; src/modules/search/user-data.ts deletes it in deleteFiles; tests/unit/accounts/account-lifecycle.test.ts seeds and checks that key after account deletion. |
| R38 | n/a | No existing content file was find-and-replaced in this task. |
| R39 | avoided | tests/unit/search/query.test.ts and tests/unit/senior/24-global-search/query-edge.test.ts keep plural, prefix, pronoun, case, unit and spaced-code regression cases alongside the tightened whole-word and numeric-boundary matching. |
| R40 | n/a | No reviewer commit action was taken by this worker. |
| R41 | n/a | This task writes no quiz questions or options. |
| R42 | n/a | No test here asserts a content folder has exactly one level's files. |
| R43 | n/a | No quiz answer/lesson text relationship was changed. |
| R44 | n/a | No quiz wrong options were written or changed. |
| R45 | n/a | No quiz answer positions were set in this task. |
| R46 | n/a | No safety step wording was added or edited. |
| R47 | n/a | Search adds no reviewer submission list screen. |
| R48 | avoided | src/modules/search/providers/fixes.ts selects only id/category/product/manufacturer/model/fault/symptoms/overview fields and never selects source_user_id, source_guide_id or full content; tests/unit/search/service-privacy.test.ts verifies private content does not leak. |
| R49 | avoided | messages/en/search.json and messages/ar/search.json use `=0` (not `zero`) in resultCount and suggestionCount, and tests/unit/messages.test.ts and ui-and-messages.test.ts check both catalogues. |
| R50 | avoided | Indexes declared in src/db/schema/search.ts and src/db/schema/projects.ts (lesson_search GIN/HNSW, search_photos indexes, projects GIN) are all created in db/migrations/0024_search.sql; db migration/schema unit tests passed in wf-check. |
| R51 | n/a | Search adds no zoomable picture viewer or overlay caption. |
| R52 | avoided | tests/unit/search/helpers.ts seeds real rows through real schema/services (createProject, document_chunks search vectors, guides, facts, records, lessons, uploads), and tests/unit/search/service-privacy.test.ts, photo.test.ts and senior tests exercise the real providers and jobs with those rows; no impossible-shape test content is used. |
| R53 | n/a | Search removes no duplicates by bare file name; no file deduplication was added. |
| R54 | avoided | All search counts, page labels and chip indices go through next-intl messages in messages/en/search.json and messages/ar/search.json; SearchResults.tsx uses t('resultCount') and t('pageLabel'), PhotoChips.tsx uses localized chip labels, SearchBox uses t('suggestionCount'), and there is no mixed Intl.NumberFormat('ar-JO') or raw number formatting on the screen. |

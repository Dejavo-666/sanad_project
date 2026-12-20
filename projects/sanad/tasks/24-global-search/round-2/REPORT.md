# Report: 24-global-search, round 2 (by the reviewer of round 1)

The reviewer of round 1 fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below.

# Review: 24-global-search, round 1

## Result in one sentence

The search works well and keeps every user's data private; I fixed the two real bugs the tester found (decimal numbers and Arabic-Indic digits in spaced model codes), five smaller problems in the screens and wording, and the full checks then passed on the fix merged with current main.

## Checks I ran

The work I reviewed is `cloud/sanad/24-global-search/r1/work` (67a3af8). `r1/result` (e196ec3) differs from it only by the round's record files (`.github-round/*`), no product change.

| Check | Command | Result |
|---|---|---|
| Tester's two failing tests, before my fix | `npx vitest run tests/unit/senior/24-global-search/fix-a2.test.ts` (Node 24.24.0, here) | 2 failed, as in PRECHECK.md |
| Same, after my fix | same | 2 passed |
| My new tests, with my fix undone | `npx vitest run tests/unit/search/review-fixes.test.ts` | 2 failed (so they prove the fixes) |
| Search unit tests, tester tests, my tests, message tests | `npx vitest run tests/unit/search tests/unit/senior/24-global-search tests/unit/messages.test.ts` | all passed (58 + 91 tests) |
| Typecheck | `npm run typecheck` | passed |
| Lint of the changed folders | `npx eslint src/modules/search src/app tests/unit/search tests/e2e/search.spec.ts` | 0 errors; 1 warning that is already on main (`academy/lesson/[slug]/history/page.tsx`, not this task) |
| FULL checks on the fix merged with current origin/main (task 64 and records included), GitHub run 50692479107, workflow "E2E (temporary)", branch `cloud/sanad/24-global-search/r1m/e2e` | `wf.sh ci-checks` with `WF_E2E=1` | see below |

Result lines of run 50692479107 (GitHub Ubuntu runner, Node 24; browser tests in Microsoft Edge, the config's own `msedge` channel, projects phone, tablet and desktop, retries 2 as the workflow runs them):

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed
- lint warnings compared with main: not compared (main's product could not be read here)
RESULT: PASSED
```

The habit notes in that run list files over the size line that grew on main (task 64: lesson pictures, guide page, safety service); of them only `academy/loader.ts` holds this task's 15 lines (the one guarded enqueue the brief asked for). The lint comparison could not run in that workflow, so I ran eslint on every file this task and my fix touched: no new warnings.

Merge with main: two conflicts, both additive, resolved in the e2e branch only (my fix commit stays directly on 67a3af8 as instructed):
- `src/modules/academy/loader.ts`, imports: keep both sides (this task's `logEvent` import and main's `picture-merge`/`pictures` imports).
- `tests/unit/db/schema.test.ts`: the table count becomes **61** (base 58, +2 here: `lesson_search`, `search_photos`; +1 on main: task 64).
`tests/unit/db/migrations.test.ts` merged by itself (`0024_search.sql` and `0065_lesson_pictures.sql` both listed). The orchestrator must make the same two resolutions when merging.

## Tester findings and failing tests

- **N1 (decimal "25.4" gives no word hits): real.** `buildWordTsQuery` dropped every term with a dot, so no SQL provider ran a word query for a decimal number. Fixed (fix 1).
- **N2 (spaced codes with Arabic-Indic digits missed): real.** The new exact-code prefilter in `lesson-rows.ts` and `providers/documents.ts` ran `regexp_replace(lower(text), '[^a-z0-9]', '')`, which deletes ٢٨٢٨١ instead of folding it to 28281 (M8). Fixed (fix 2).
- **F1-F16 of attempt 1:** the tester's tests for all of them pass, and I read the code of each; I agree they are fixed.
- **Guard:** nothing flagged; I found no `.only`, `.skip`, `eslint-disable` or `@ts-ignore`.

## Reviewer fixes

1. `src/modules/search/word-query.ts` (`buildWordTsQuery`): a decimal word such as `25.4`, `2,5` or `٢٫٥` was dropped (only letters and digits were allowed), so projects, documents, records, lessons and fixes never matched it. A decimal term now goes in as `(25.4 | 25 <-> 4)`: PostgreSQL keeps "25.4" as one lexeme but splits "2,5" into "2" then "5". It is still one bound parameter, and the providers still confirm whole tokens in JS, so `25` never matches `2,5`, `25.4` or `250`.
2. `src/modules/search/providers/lesson-rows.ts` line 35 and `providers/documents.ts` lines 230-231: the compact-code prefilter now runs `sanad_search_normalize(...)` (this task's own SQL function: lower case, Arabic-Indic and Persian digits to 0-9) before stripping non-alphanumerics, so "WAN ٢٨٢٨١ GB" in a passage, a document title or a lesson matches `WAN28281GB`.
3. `src/app/[locale]/(app)/search/page.tsx`: search ran with the profile's language, so on `/ar/search` a user whose profile is English got links to `/en/...` pages and English-first lessons. The page now passes its own locale.
4. `src/modules/search/components/SearchWorkspace.tsx`: the "Search by meaning is off right now..." note was shown only above results, never on the no-results card, where it matters most. It now shows there too.
5. `src/modules/search/components/PhotoSearchPanel.tsx` and `messages/{en,ar}/search.json`: "We understood: ..., codes: ..." was built from two message fragments joined in the component (`photo.understood` + `photo.codesPrefix` with a trailing space), which breaks word order in translation; the ready `photo.understoodLine` was unused. It is now one rich message with the codes in `<bdi dir="ltr">`; the two fragments are removed. When the photo job fails because the AI is off (or the budget is spent), the panel said "Please try again", which cannot help; it now says that photo search needs the AI, which is off, and to type the model number or a few words from the label instead (both languages).
6. `tests/fixtures/ai/search.photo.json`: the scripted rating-plate reading listed "E18", "drain pump filter", "not draining" as words seen on the plate; a rating plate shows none of these (brief §12: "words that a plate shows"). Now: washing machine, Bosch, 8 kg (from the WAN28281GB spec sheet the brief cites), rating plate; Arabic to match (غسالة ملابس، بوش، 8 كغ، لوحة البيانات).
7. `messages/ar/search.json`: the description said "حلول المستخدمين" where the English and the group name say shared fixes; now "الحلول المشتركة", with a more natural "بسؤال أو رقم طراز أو عَرَض أو صورة". "Only mine" was "خاصتي فقط", which reads oddly; now "عناصري فقط".
8. `tests/e2e/search.spec.ts`: after "Clear history" the test used an `expect.poll` loop on localStorage (house rule M26). It now waits for the history list to disappear and reads localStorage once. It also checks the new "We understood" line in both languages, with the code inside `<bdi>`. I read the search page, `SearchWorkspace`, `SearchBox`, `PhotoSearchPanel`, `PhotoChips` and the history module before changing it.
9. New `tests/unit/search/review-fixes.test.ts`: decimals written `2.5`, `2,5` and `٢٫٥` find a boiler project ("shows 2,5 bar when cold") and a manual passage ("locks out at 2.5 bar") but not a "25 metres" project, and `25` finds that one but not the 2,5 one; a document titled "دليل غسالة بوش WAN ٢٨٢٨١ GB" is found by `WAN28281GB`; the no-results card shows the AI-off note in both languages and no note when meaning search worked. Both database tests fail without fixes 1 and 2.

Size: 11 files, +303/-39 lines, one new test file, so this is larger than a small fix and becomes a new round for a lean re-review (Opus fix 1 of 3).

Reviewer fix commit: 0819472028d2a8e83625bdbb31e0668007173412

## What I checked and found right

- **Privacy:** every provider filters by the caller in SQL: projects `projects.user_id`, documents `documents.owner_id` + `status='ready'` (also in the meaning and code branches; the second chunk query uses only document ids from the owner query), guides and facts joined to the caller's projects (`facts.verified = true`), records `user_id` + `hidden = false`. Shared fixes select only title, symptoms and overview fields, never `source_user_id` or the full content, and only `status = 'active'`. `service-privacy.test.ts` seeds the same data for both users (`seedAllForUser` for A and B) and checks both directions.
- Query parsing matches the brief's examples (all spellings of WAN28281GB, full-width, zero-width, Arabic-Indic; no code from 2024, M8, 20mm, 1/2, page 12, step 3, Bosch, PN10); tsquery is built from cleaned words and bound as a parameter; SQL and tsquery punctuation give normal results.
- One embedding per search, cached by normalised text for an hour (500 entries), never for an empty string; failures are logged (`search.embed_failed`) and the search goes on by words. Suggestions make no AI call.
- Photo search: upload ownership checked, 20 per day per user, key deleted in `search/user-data.ts` (registered in `USER_DATA_LOADERS`), pending `search_photos` row before any AI call so a failed job's photo is still cleaned after 24 hours, no AI call inside a transaction.
- Combobox follows the APG pattern (role, `aria-expanded`, `aria-controls`, `aria-activedescendant`, listbox/options with `aria-selected`, Escape keeps text), stale requests are aborted, polite live region for the count.
- No outside links on the search screens; no "ask an adult"; guide snippets go through `resolveDisplayText` with the guide's facts (no `{{...}}` codes); `dir="auto"` on text and codes in `<bdi>`.

## Mistakes check and habits

- No `GATE.md`; MISTAKES-CHECK.md answers all 84 items. Spot-checked M1, M2, M7, M8, M9, M10, M24, M25, R48, R49 against the code. M8 ("folds Arabic-Indic digits") and M9 (numbers on token boundaries) were claimed as avoided, but the new SQL prefilter and the decimal tsquery missed them (N1, N2; fixed above). M1: the browser test had one `expect.poll` loop (fixed). The others hold.
- Files: the search module is split by job (query syntax, terms, variants, ranking, one file per provider, jobs, photo job, cleanup, components). `lessons.ts` was split at 401 lines into `lesson-rows.ts`, which holds the shared select and the code query, a real job of its own. No empty catches; every caught error is logged or shown in both languages.
- LOGBOOK.md covers only fix attempt 2; the first attempt's changes outside "Files" (academy loader enqueue, expert page `?text=`, `ExpertWorkspace` `initialText`, `server/jobs.ts` `userId: null` for system jobs, projects service search vector, shell search box) are in CHANGES.md and REPORT.md does not list them as the brief asked. I checked each: all are what the brief's sections 3, 6 and 10 ask for, and correct. This is a records gap of the loop (each attempt rewrites LOGBOOK.md), not a code problem.

## Required changes

None.

## Suggestions

- `academy/loader.ts` enqueues `search.index-lessons` only when the job type is registered in that process. In the running app the job runner imports `search/jobs` before the database is opened, so this works; but a seed run from a script without the job runner (or a future change of start order) skips it silently, and then lessons do not appear in search until something else starts the job. A log line on that skip, or starting the index job when the job runner starts, would make this visible.
- The projects search vector is written twice (the service helper and the new database trigger); the trigger alone is enough and also covers any other writer of `title`/`goal`.
- The suggestion live region says "No suggestions" whenever the list is empty, also after the text is cleared below 2 characters; it could stay silent until the user has typed 2 characters.
- `tests/unit/academy/service.test.ts` "loads academy content idempotently..." took 5.07 s and hit the 5 s default once here when I ran 28 test files in parallel on this machine (it passed alone and in the full GitHub run). After task 64 the loader does more work; a longer timeout for that one test may be needed later.

## New mistakes to avoid
- A SQL prefilter added beside JS matching must normalise the same way in SQL (Arabic-Indic digits, alef forms, case), or it drops rows the JS check would accept: `regexp_replace(lower(text), '[^a-z0-9]', '')` deleted ٢٨٢٨١ instead of folding it. Use the shared SQL normaliser and test with Arabic-Indic digits. [24]
- Never build one sentence from two translated fragments joined in a component ("We understood: X" + ", codes: " + codes); use one message with placeholders or rich tags so each language keeps its own word order. [24]

Run usage: model=claude-opus-5-5 tokens_in=~4200000 tokens_out=~30000 paid_by="Duet credit" minutes=~52 started="2026-12-20 22:56 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/24-global-search] round 1: reviewer fixes

- word-query.ts: decimal numbers (25.4, 2,5) now reach SQL word search,
  matched as one lexeme or as adjacent digits; providers still confirm whole
  tokens (fixes the tester's N1).
- lesson-rows.ts, providers/documents.ts: the spaced exact-code prefilter
  normalises text with sanad_search_normalize first, so Arabic-Indic and
  Persian digits match (fixes N2).
- search page: result links follow the page's language.
- No-results card shows the "search by meaning is off" note too.
- Photo search: "We understood" is one message with the codes in <bdi>
  (no joined message fragments); a clear message when the AI is off.
- search.photo fixture words are what a rating plate shows.
- Arabic wording: description and "Only mine" filter label.
- Browser test waits for the history list to go, not an expect.poll loop,
  and checks the "We understood" line in both languages.
- New tests: tests/unit/search/review-fixes.test.ts.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>


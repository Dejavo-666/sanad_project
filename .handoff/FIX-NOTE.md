Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
One search box that understands a question, a model number, a symptom, a tool or a photo, and shows results grouped by where they come from.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/db/migrations/0024_search.sql
- projects/sanad/product/messages/ar/search.json
- projects/sanad/product/messages/en/search.json
- projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/layout.tsx
- projects/sanad/product/src/app/[locale]/(app)/search/page.tsx
- projects/sanad/product/src/app/api/search/photo/route.ts
- projects/sanad/product/src/app/api/search/route.ts
- projects/sanad/product/src/components/shell/AppShell.tsx
- projects/sanad/product/src/components/shell/SideNav.tsx
- projects/sanad/product/src/components/shell/TopBar.tsx
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/projects.ts
- projects/sanad/product/src/db/schema/search.ts
- projects/sanad/product/src/modules/academy/loader.ts
- projects/sanad/product/src/modules/accounts/export-registry.ts
- projects/sanad/product/src/modules/community/search-provider.ts
- projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx
- projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx
- projects/sanad/product/src/modules/projects/service.ts
- projects/sanad/product/src/modules/search/components/PhotoChips.tsx
- projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx
- projects/sanad/product/src/modules/search/components/SearchBox.tsx
- projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx
- projects/sanad/product/src/modules/search/components/SearchFilters.tsx
- projects/sanad/product/src/modules/search/components/SearchResults.tsx
- projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx
- projects/sanad/product/src/modules/search/display.ts
- projects/sanad/product/src/modules/search/embedding-cache.ts
- projects/sanad/product/src/modules/search/history.ts
- projects/sanad/product/src/modules/search/job-deps.ts
- projects/sanad/product/src/modules/search/jobs.ts
- projects/sanad/product/src/modules/search/lesson-index.ts
- projects/sanad/product/src/modules/search/photo-cleanup.ts
- projects/sanad/product/src/modules/search/photo-job.ts
- projects/sanad/product/src/modules/search/photo-prompts.ts
- projects/sanad/product/src/modules/search/photo-query.ts
- projects/sanad/product/src/modules/search/photo.ts
- projects/sanad/product/src/modules/search/product-context.ts
- projects/sanad/product/src/modules/search/providers.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > cleans an uploaded photo whose photo search job failed before recording a search_photos row (at tests/unit/senior/24-global-search/photo-edge.test.ts:169:28): AssertionError: expected +0 to be 1 // Object.is equality
F2. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > handles the Arabic decimal separator in a size value (at tests/unit/senior/24-global-search/query-edge.test.ts:81:27): AssertionError: expected '5 مم' to match /2[.,٫]5/s*مم/
F3. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > recognises standard unit symbols kilovolt, ohm, microfarad and ordinal-degree Celsius (at tests/unit/senior/24-global-search/query-edge.test.ts:87:28): AssertionError: 0.23 kV: expected [] to have a length of 1 but got +0
F4. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the minus sign on a temperature written with a Unicode minus (at tests/unit/senior/24-global-search/query-edge.test.ts:95:27): AssertionError: expected '5°c' to match /^[-−–]5/
F5. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not treat a spaced minus sign as a range separator (at tests/unit/senior/24-global-search/query-edge.test.ts:100:57): AssertionError: expected true to be false // Object.is equality
F6. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > keeps the nominal value when a size has a tolerance (at tests/unit/senior/24-global-search/query-edge.test.ts:108:27): AssertionError: expected '0.5 nm' to contain '12'
F7. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not keep fragments of contracted helper words as search words (at tests/unit/senior/24-global-search/query-edge.test.ts:125:30): AssertionError: expected [ 'washer', 'won', 'drain' ] to not include 'won'
F8. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > removes an Arabic filler word with an attached conjunction (at tests/unit/senior/24-global-search/query-edge.test.ts:137:30): AssertionError: expected [ 'وكيف', 'انظف', 'فلتر', 'الغساله' ] to not include 'وكيف'
F9. test: tests/unit/senior/24-global-search/query-edge.test.ts > senior search query edges > does not recognise field or tool names inside longer words (at tests/unit/senior/24-global-search/query-edge.test.ts:143:61): AssertionError: expected [ 'plumbing' ] to deeply equal []
F10. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > matches 25 only as a whole number in project titles and goals (at tests/unit/senior/24-global-search/service-boundaries.test.ts:115:28): AssertionError: expected [ …(3) ] to not include 'fab209c1-4160-4545-a772-059ec4b355d0'
F11. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > does not match 250 in documents, guides, facts, records or fixes when searching 25 (at tests/unit/senior/24-global-search/service-boundaries.test.ts:171:9): AssertionError: unexpected document hit for a longer number: expected [ { type: 'document', …(6) } ] to deeply equal []
F12. test: tests/unit/senior/24-global-search/service-boundaries.test.ts > senior search service boundaries > finds a shared fix by words in its summary (at tests/unit/senior/24-global-search/service-boundaries.test.ts:190:20): AssertionError: expected undefined to be defined
F13. test: tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds an indexed lesson whose text writes the code with spaces and the query is compact (at tests/unit/senior/24-global-search/service-exact-code.test.ts:143:7): AssertionError: expected false to be true // Object.is equality
F14. test: tests/unit/senior/24-global-search/service-exact-code.test.ts > senior search exact model codes across providers > finds a document passage whose text writes the code with spaces and the query is compact (at tests/unit/senior/24-global-search/service-exact-code.test.ts:167:7): AssertionError: expected false to be true // Object.is equality
F15. test: tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > wraps model codes in a bdi element inside result text (at tests/unit/senior/24-global-search/ui-and-messages.test.ts:111:18): AssertionError: expected '<div class="flex flex-col gap-5" data…' to match /<bdi[^>]*>/s*WAN28281GB/s*<//bdi>/bdi>
F16. test: tests/unit/senior/24-global-search/ui-and-messages.test.ts > senior search UI and messages edges > announces the suggestion result count in a polite live region (at tests/unit/senior/24-global-search/ui-and-messages.test.ts:144:28): AssertionError: en: expected '<div class="relative w-full min-w-0" …' to match /aria-live="polite"|role="status"/

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | Search word prefix matching treats `25` as matching longer numbers in project text, so unrelated projects appear. | Query `25` with projects "Garden hose 25 mm replacement", "gauge reads 250 bar" and "bolt head is 25.4 mm". | Only the project with the whole token `25` matches; `250` and `25.4` do not (edge-case list: number boundaries, M9; Brief §4). | tests/unit/senior/24-global-search/service-boundaries.test.ts: "matches 25 only as a whole number in project titles and goals" |
T2. | high | The same longer-number match leaks into documents, guides, facts, records and shared fixes. | Query `25` against documents, a guide step, a fact quote, a record and a fix containing `250`. | No document, guide, fact, record or fix hit for `250` when searching `25` (edge-case list: number boundaries, M9; Brief §2). | tests/unit/senior/24-global-search/service-boundaries.test.ts: "does not match 250 in documents, guides, facts, records or fixes when searching 25" |
T3. | medium | Arabic decimal separator is ignored, so a size is parsed as the wrong number: `٢٫٥ مم` becomes the size `5 مم`. | `٢٫٥ مم` | One dimension size token carrying the value 2.5 mm (edge-case list: "Arabic decimal separator ٫"). | tests/unit/senior/24-global-search/query-edge.test.ts: "handles the Arabic decimal separator in a size value" |
T4. | medium | Standard size units/symbols `kV`, `Ω`, `µF`/`uF` and `º C` are not recognised at all. | `0.23 kV`, `10 Ω`, `4.7 µF`, `4.7 uF`, `20 º C` | Each is extracted as one dimension size token (edge-case list: units written in many ways; signs and symbols `°C` vs `º C`, `Ω`, `µF` vs `uF`). | tests/unit/senior/24-global-search/query-edge.test.ts: "recognises standard unit symbols kilovolt, ohm, microfarad and ordinal-degree Celsius" |
T5. | medium | A Unicode minus sign before a temperature is dropped; the size becomes positive `5°c`. | `store at −5°C` | The extracted size keeps the minus sign, not just the positive value (edge-case list: minus vs dash vs en dash; R33). | tests/unit/senior/24-global-search/query-edge.test.ts: "keeps the minus sign on a temperature written with a Unicode minus" |
T6. | medium | A dash with a space before it and none after is treated as a range separator instead of a minus sign. | `10 -12 bar` | Not one range token; the negative size `-12 bar` is retained (R33: "at -5°C" style dash is a minus sign, not a range). | tests/unit/senior/24-global-search/query-edge.test.ts: "does not treat a spaced minus sign as a range separator" |
T7. | medium | A size with a tolerance drops the nominal value; only the tolerance part becomes the size. | `12 ±0.5 Nm` | One size token that retains both `12` and `0.5` (edge-case list: "Ranges and tolerances: ... 12 ±0.5"). | tests/unit/senior/24-global-search/query-edge.test.ts: "keeps the nominal value when a size has a tolerance" |
T8. | low | Contracted helper words leave fragments as search words, adding noise to word queries. | `my washer won't drain`, `the pump doesn't start` | Words are `washer`, `drain` and `pump`, `start`; fragments `won` and `doesn` are removed (Brief §4: filler words removed; builder example query). | tests/unit/senior/24-global-search/query-edge.test.ts: "does not keep fragments of contracted helper words as search words" |
T9. | low | An Arabic filler word with an attached conjunction is not removed. | `وكيف أنظف فلتر الغسالة` | `كيف`/`وكيف` is removed as a filler word; remaining content words stay (Brief §4; M7 attached prefixes). | tests/unit/senior/24-global-search/query-edge.test.ts: "removes an Arabic filler word with an attached conjunction" |
T10. | low | Category and tool names are recognised inside longer words. | `plumbingx job` and `hammered the nail` | No `plumbing` category and no `hammer` tool; names match whole words (Brief §4: categories and tools by name; M7 whole-word matching). | tests/unit/senior/24-global-search/query-edge.test.ts: "does not recognise field or tool names inside longer words" |
T11. | medium | Shared fixes are searched only through `fix_library.search`, which does not include the summary fields, so a fix found only by its summary is missed. | Fix with fault "Washing machine stops with water in the drum", symptom "Cycle ends early and water stays", summary goal "Clear the blocked drain pump filter and check the kinked hose."; query `blocked drain pump filter`. | A fix hit is returned with the matching summary (Brief builder §2: shared fixes search title, symptoms and summary). | tests/unit/senior/24-global-search/service-boundaries.test.ts: "finds a shared fix by words in its summary" |
T12. | medium | Compact code query does not find an indexed lesson whose text writes the code with spaces. | Indexed lesson key point "The rating plate says WAN 28281 GB and shows E18 when the drain is blocked."; query `WAN28281GB`. | A lesson hit for the lesson (Brief Done when: `WAN28281GB`, `wan 28281 gb` and `WAN-28281-GB` find the same; Brief §5 exact code ranking). | tests/unit/senior/24-global-search/service-exact-code.test.ts: "finds an indexed lesson whose text writes the code with spaces and the query is compact" |
T13. | medium | Compact code query does not find a document passage whose text writes the code with spaces when `documents.models` is empty. | Chunk "The rating plate inside the door reads WAN 28281 GB and shows E18." with `models: []`; query `WAN28281GB`. | A document hit for the matching passage (Brief Done when: code spellings find the same; Brief §2 documents include passages). | tests/unit/senior/24-global-search/service-exact-code.test.ts: "finds a document passage whose text writes the code with spaces and the query is compact" |
T14. | medium | A photo uploaded for photo search whose job fails before writing `search_photos` is never deleted after 24 hours. | Upload `rating-plate.jpg`; `runSearchPhotoJob` fails with `ai_unavailable`; cleanup runs 25 hours later. | Cleanup deletes the upload row and file (`deleted: 1`; Brief bullet 7 and builder §8: photo deleted after 24 hours unless used in a project). | tests/unit/senior/24-global-search/photo-edge.test.ts: "cleans an uploaded photo whose photo search job failed before recording a search_photos row" |
T15. | low | Search result titles and snippets render model codes as plain text, not isolated in `<bdi>`. | Arabic result title "غسالتي بوش WAN28281GB تعطي خطأ E18" and snippet containing `WAN28281GB`. | Model codes are wrapped in `<bdi>` (Brief builder §10: codes in `<bdi>`; plan rule for model codes). | tests/unit/senior/24-global-search/ui-and-messages.test.ts: "wraps model codes in a bdi element inside result text" |
T16. | medium | The suggestion combobox has no polite live region announcing the result count. | Render `SearchBox` in English and Arabic (suggestions combobox). | A polite live region reports the suggestion result count (Brief builder §7: "A polite live region says the result count"; report claim). | tests/unit/senior/24-global-search/ui-and-messages.test.ts: "announces the suggestion result count in a polite live region" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests.
   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says "Still running"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
6. Your MISTAKES-CHECK.md from the earlier attempt is in .handoff/. Check every fix against the whole mistakes list, update the rows your fixes touch (new proof, new file names), and keep one row for every item: the gate checks it again before the tester.

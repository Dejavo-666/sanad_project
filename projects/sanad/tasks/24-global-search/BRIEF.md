# One search for everything

Depends on: 21-academy-full, 23-regional

## Goal
One search box that understands a question, a model number, a symptom, a tool or a photo, and shows results grouped by where they come from.

## Files
`src/modules/search/{service,types,providers,query,jobs}.ts` and `components/*`, `src/app/api/search/route.ts`, `src/app/api/search/photo/route.ts`, page `(app)/search`, search box in the top bar and on home, `messages/{en,ar}/search.json`, `tests/unit/search/*`, `tests/e2e/search.spec.ts`. If indexes are needed: `db/migrations/0024_search.sql`.

## Approach
1. `SearchProvider = { key, search(user, q: ParsedQuery, limit): Promise<Hit[]> }`, `Hit = { type, title, snippet, href, trust, score, meta }`. Providers: own projects and records, own documents (passages with page), own guides (tools, steps, problems), lessons and courses, shared fixes from the fix library (task 29: active ones only, titles, symptoms and summary, never personal data), categories, verified facts of the user's projects. Community is added in task 26 by a provider file `src/modules/community/search-provider.ts`; load it through the fixed list in `providers.ts`, where you create a stub returning nothing.
2. `query.ts`, without AI: normalises, recognises model and part numbers (letters and digits, dashes, at least 4 characters), sizes ("1/2", "M8", "20mm"), known manufacturers (from `manufacturer_domains`), categories and tools by name in both languages, and removes filler words. Filters: type, category, manufacturer, "only mine", sort by best or newest.
3. Ranking: exact code match first; then rank fusion of words and meaning within a provider; between providers fixed weights: own records 1.2, documents 1.15, guides 1.0, shared fixes 0.97, lessons 0.95, categories 0.8. Groups show the 3 best and "Show all". Trust label on every result.
4. Meaning search needs an embedding for the query: at most one per search, cached in memory by text for an hour (500 entries). If AI is unavailable, word search works alone and says so in small print. Lessons and courses need embeddings: a job `search.index-lessons` indexes all lessons without one (title, objectives, key points); the academy import (task 21) starts it after loading a pack, by job type name. Shared fixes already have embeddings from task 29.
5. While typing (from 2 characters, 250 ms pause): quick word-only suggestions from titles, models and categories, no AI. Full arrow-key and screen reader support for the list (combobox pattern).
6. No good result: say so, and offer "Ask the AI expert" and "Start a project", with the text filled in.
7. Photo: upload, then job `search.photo`: `identify.read` and a short `search.photo` call (what is it, codes, words in both languages), then the normal search with these words. Shows what was understood and lets the user correct it. The photo is deleted after 24 hours unless used in a project.
8. The search history stays in the browser (last 10, can be cleared).

## Interfaces
Provides `search(user, q, filters)`, `SearchProvider`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: results never contain another user's projects, documents, guides or facts (test every provider with two users); "WAN28281GB", "wan 28281 gb" and "WAN-28281-GB" find the same; a question in Arabic finds an English lesson through meaning; a search text full of special characters or SQL causes no error; with 300 projects and 3,000 passages the answer takes under 800 ms without AI.
- Browser test in both languages: by keyboard alone from the box to a result; photo search with scripted answers; no results path.

## Out of scope
Community results, web search.

## Builder notes (from Opus, 20 Dec)

Added after reading main, task 21's round-1 code (`cloud/sanad/21-academy-full/r1/result`) and task 23's (`cloud/sanad/23-regional/r1/result`) on 20 Dec. They do not change the goal or scope above; where they settle a choice the brief left open, follow them. Where a note names a file outside "Files", the work needs it; list each such change in REPORT.md.

### 0. Rules for this task (read first, and again before you hand back)
- Every item of MISTAKES-TO-AVOID.md is shown at the top and end of your prompt; answer each id in MISTAKES-CHECK.md with a file or test as proof, or why it does not apply. A missing or vague answer fails the round before the tester. The items that bite here most: M1 and M26 (the suggestion list and the 250 ms pause invite fixed waits: wait for the list state instead), M2, M4 and M18 (Arabic text and numbers as shown), M7, M8 and M9 (Arabic forms, hidden characters, digits, model numbers on token boundaries), M10 (raw `{{fact:...}}` codes in guide snippets), M19, M24, M25, and the review-added item on privacy tests where the second person has the same data.
- While fixing, rerun only the failing tests; run the FULL checks once at the end (typecheck, lint with no new warnings, every unit test, every browser test on phone, tablet and desktop).
- Before writing a browser test, read the code of every screen the journey passes (top bar, search page, photo upload control, the result's target pages) so the test follows the real flow.

### 1. Never call another module's search function that calls the AI itself
- `searchPassages` (`src/modules/documents/search.ts`) may make a `lite` translation call and its own `embed` call; `searchFixes` (`src/modules/fixes/service.ts`) and `findSimilar` (`src/modules/records/similar.ts`) also embed by themselves. Calling them would break "at most one embedding per search". Each provider runs its own SQL and receives the one query vector (or `null`) from `search()`.
- Embed once in `service.ts`: `getAi().embed({ userId, purpose: 'search.query' }, [text], 'query')`, only when `aiStatus().available` and the parsed query has at least one word that is not a code or size. Cache by normalised text for one hour, at most 500 entries (a plain `Map` with insertion order; delete the oldest). The cache key never includes the user id (the vector is the same) but the cache is never written for an empty string. If the call fails, log it (`logEvent('warn', 'search.embed_failed', ...)`) and continue with words only; no empty catch (M24).

### 2. Who owns what (each provider filters by the caller, in SQL)
- Projects: `projects.user_id = caller`; match `title`, `goal`, and the confirmed product's manufacturer/model (`identifications` via `projects.confirmed_identification_id`).
- Documents: `documents.owner_id = caller AND status = 'ready'` joined to `document_chunks` (`search` tsvector with a GIN index; `embedding vector(768)`); a hit gives the document title, page (`page_from`) and a snippet, href to the document page at that page. `documents.models` also matches model codes.
- Guides: `guides` joined to `projects` where `projects.user_id = caller`; only the newest version per project and locale; prefer the user's locale, else the other (task 23 makes both exist). Search `content.title`, `content.tools[].name`, `content.steps[].title` and step problems. Snippets go through `resolveTokens` (`src/modules/guides/tokens.ts`) with that guide's facts so no `{{...}}` code is ever shown (M10); test with a step title holding `{{fact:...}}`.
- Verified facts: `facts` joined to `projects` where `projects.user_id = caller AND facts.verified = true`.
- Records: `project_records` where `user_id = caller AND hidden = false` (`search` tsvector, `embedding`).
- Shared fixes: `fix_library` where `status = 'active'`; title, symptoms and summary only; never `source_user_id`, project ids or anything from `content` beyond those fields.
- Lessons and courses: published `lesson_contents` in the user's locale, else the other locale with a language tag on the hit; courses by title. Categories: `categories.name` both languages.
- Community: `src/modules/community/search-provider.ts` does not exist yet; create it as a stub returning `[]` (that file is task 26's to fill) and list it in `providers.ts`'s fixed array.
- The privacy test seeds the same words for two users in every provider (same project title, same document text, same guide tool, same fact, same record) and asserts each user sees only their own; a test where the second user lacks the data proves nothing.

### 3. Data: migration `db/migrations/0024_search.sql`
- `lesson_search` (lesson_id FK cascade, locale `en|ar`, content_version int, text, `search tsvector`, `embedding vector(768) null`, updated_at; primary key `(lesson_id, locale)`), GIN index on `search`, HNSW index on `embedding` with `vector_cosine_ops` (copy `fix_library`'s index line). Text = title, objectives and key points of the published content.
- `projects`: add `search tsvector` filled on insert and update of `title`/`goal` (keep it in the projects service, one helper call where the row is written, or a generated column `to_tsvector('simple', ...)` if the normalisation can stay in SQL; prefer the service helper `toSearchVector` from `src/db/text.ts` so Arabic normalisation matches), plus a GIN index, and a backfill `UPDATE` in the migration.
- `search_photos` (upload_id PK FK cascade to uploads, user_id FK cascade, understood jsonb, created_at) for the 24-hour rule.
- No other table changes. Add the `migrations.test.ts`/`schema.test.ts` lines as earlier tasks did.

### 4. Query parsing (`query.ts`, no AI), examples are the tests
- Normalise: NFKC, remove zero-width and bidi marks, then `normalizeSearch` (`src/db/text.ts`: alef forms, ى/ي, ة/ه, harakat, tatweel, Arabic-Indic digits).
- Model and part codes: a token of letters and digits with at least one of each, 4+ characters after removing dashes, dots and slashes. Neighbouring short tokens are joined into one code only when one of them has 3+ digits and every letters-only token in the run has 1-4 letters and is not a filler or counting word (page, step, part, no, صفحة, خطوة, رقم): so "wan 28281 gb" joins, "page 12" and "step 3" do not. Sizes are recognised first and never become codes. Compare on the compact upper-case key. Must give `WAN28281GB` for: "WAN28281GB", "wan 28281 gb", "WAN-28281-GB", "wan28281gb washing machine", "غسالة WAN28281GB", full-width "ＷＡＮ２８２８１ＧＢ" (NFKC), and the code with a zero-width space inside. Must NOT make a code from: "2024", "M8", "20mm", "1/2", "page 12", "step 3", "Bosch", "PN10" is a pipe class (a size token, not a model).
- Sizes: "1/2", "3/4 inch", "M8", "M10x1.25", "20mm", "20 mm", "٢٠ مم", "½" -> one size token each; "10–12 bar" is a range (M9).
- Manufacturers: from `manufacturer_domains.manufacturer`, whole word, case-insensitive ("bosch" yes, "boschx" no).
- Categories and tools by name in both languages, plus task 23's local terms: `content/regions/packs/*.json` `localTerms[]` (`{ key, en, ar, local: string[] }`, for example حنفية -> tap/صنبور, محبس -> stop valve, بربيش -> hose). A local word adds its `en` and `ar` words to the word search. Read them through task 23's `getRegionPack(country)`; do not parse the files yourself.
- Filler words removed in both languages ("how do I", "the", "my", "كيف", "ال" only as a prefix handled by normalisation, "عندي", "في"), but never inside a code. Arabic matched as whole words (M7): "حنفية" must not match "حنفيات" only by substring; plural and attached و/ب/ال forms are handled by the tsvector prefix query.
- Unusual input: 500+ characters (cut to 200), SQL and tsquery syntax (`' OR 1=1 --`, `&|!():*<>`, `\`), emoji, only spaces, only filler. All return a normal (possibly empty) result, never a 500. Build tsquery from parsed words with `plainto_tsquery`/parameter binding, never by string join.

### 5. Ranking (fixed numbers so tests can check order)
- Within a provider: score = exact code match ? 1000 : reciprocal-rank fusion of the word rank and the meaning rank, `1/(60+rank_words) + 1/(60+rank_meaning)` (missing side counts 0). Multiply by the provider weight in the brief; community 0.9. Exact code hits from any provider sort before all others.
- Each provider returns at most `limit` (default 10, "Show all" = 50). The page shows groups in order of their best score, 3 hits each.
- Trust label on every hit from the existing `TrustBadge`/trust values (`src/lib/trust.ts`): own records and projects "Your own", documents by `source_type`, guides and lessons by their `trust`, shared fixes "Shared by users".

### 6. Lesson embeddings job `search.index-lessons`
- Register in `src/modules/search/jobs.ts` (the stub is already imported by `src/server/jobs-runner.ts`). It upserts `lesson_search` for every published lesson whose row is missing or whose `content_version` differs, then embeds rows with `embedding IS NULL` in batches of 50 (`purpose: 'search.index-lessons'`, kind `document`, titles passed), stopping cleanly when AI is off.
- Starting it: after the academy loader has seeded, enqueue it by job type name with `dedupeKey: 'search.index-lessons'`. The loader is task 21's `src/modules/academy/loader.ts` (outside "Files"): add one guarded enqueue call at the end of its seeding function and nothing else. Word search on lessons works before any embedding exists.
- The meaning test (Arabic question finds an English lesson): the default scripted embedding hashes words, so Arabic and English never meet. Register scripts (`registerScript` from `src/server/ai/scripted.ts`, as in `tests/unit/records/service.test.ts`) that return the same 768-number unit vector for the Arabic query (`search.query`) and the target English lesson (`search.index-lessons`), and a far vector for the others. Use a realistic question: "كيف أعرف إذا كان إطار السيارة يحتاج تغيير؟" finding the English lesson on tyre wear.

### 7. Suggestions while typing and keyboard use
- `GET /api/search?q=...&mode=suggest`: words only, titles of the caller's projects, document titles and models, lesson titles, category names; at most 8; no AI, no embedding (test: the AI call counter stays at 0).
- The input is a combobox (WAI-ARIA 1.2 pattern): `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`; list `role="listbox"`, options `role="option"` with `aria-selected`. Down/Up move, Enter opens, Escape closes and keeps the text, Home/End stay in the input. A polite live region says the result count. In Arabic, arrow keys keep the same meaning (down is next).
- Debounce 250 ms in the component; abort the previous request (`AbortController`) so an old answer never replaces a newer one (M2-like race). The browser test waits for `aria-expanded="true"` and the option count, never a fixed time.
- History: `localStorage` key `sanad.search.history`, last 10 distinct, newest first, "Clear history" button; nothing is sent to the server.

### 8. Photo search
- `POST /api/search/photo` takes an upload id that the caller owns (upload with the existing control first), rate limit 20 per user per day, key `search-photo:<userId>` (delete it in the account-delete hook through a new `src/modules/search/user-data.ts` registered in `USER_DATA_LOADERS` if none exists, and check it in the every-table test).
- Job `search.photo`: reuse identification's read step without a project: `toAiParts(userId, [uploadId])`, `getAi().generate({ userId, purpose: 'identify.read' }, { schema: identificationReadSchema, system: buildIdentifyReadSystemPrompt(locale), parts: buildIdentifyReadUserParts(parts), tier: 'main' })`, `sanitizeRead`, then one `lite` call `purpose: 'search.photo'` that returns `{ what: { en, ar }, codes: string[], words: { en: string[], ar: string[] } }` (fixture `tests/fixtures/ai/search.photo.json`). Then the normal `search()` with those words and codes. Never inside a transaction.
- Show "We understood: <what>, codes: <codes>" with editable chips; editing reruns the word search (no new AI call).
- 24-hour rule: write `search_photos`; at each photo search, enqueue `search.photo-cleanup` with `dedupeKey` of the current UTC hour. It deletes uploads in `search_photos` older than 24 hours that are not in `project_uploads`, through the uploads service's delete function (files and rows), and logs each failure.

### 9. Speed test (under 800 ms without AI)
- Seed 300 projects and 3,000 chunks (50 documents) for one user plus the same for a second user, in one transaction with batch inserts (not 3,300 single inserts). Measure `search()` only, with AI off, median of 5 runs after one warm-up, on PGlite. If it is over, add the missing GIN index; do not raise the limit (M14).

### 10. Content quality
- All visible text in `messages/{en,ar}/search.json` (new file), natural Arabic. Group names: Your projects مشاريعك، Your documents مستنداتك، Your guides أدلّتك، Shared fixes حلول مشتركة، Lessons الدروس، Categories الفئات، Community المجتمع. Small print when AI is off: "Search by meaning is off right now; results match your words only." / "البحث بالمعنى متوقف الآن، والنتائج تطابق كلماتك فقط."
- No results: "Nothing matched “<text>”." with "Ask the AI expert" (`/<locale>/expert?text=...`) and "Start a project" (`/<locale>/projects/new?text=...`), the text URL-encoded; check both links open with the text filled in. `projects/new` already reads `text`; the expert page does not yet: read `searchParams.text` in `src/app/[locale]/(app)/expert/page.tsx` and pass it as the new message box's starting value in `ExpertWorkspace` (one optional prop, nothing sent until the user presses Send). Both files are outside "Files"; list them in REPORT.md.
- The search text and snippets can be in either language: `dir="auto"` on each, codes in `<bdi>`.

### 11. Rechecked on merged main (20 Dec, after tasks 21 and 23 merged)
- Lesson indexing trigger: the loader's seeding function is `loadAcademyContent(db)` in `src/modules/academy/loader.ts`, called from `src/db/seed.ts`. Add the one guarded enqueue (same `db`) at its end.
- Published lesson content: `findPublishedLessonContent(db, lessonId, locale)` in `src/modules/academy/service-data.ts`. Content fields to index: `title`, `objectives` and `keyPoints` (types in `src/modules/academy/types.ts`).
- Local words: `getRegionPack(country)` is in `src/modules/regions/packs.ts` (re-exported by `regions/service.ts`); `RegionPack.localTerms: RegionLocalTerm[]` with `key`, `en`, `ar`, `local`. Use the caller's profile country; with none, the generic pack.
- Guide versions per language: `selectGuideFromState` in `src/modules/guides/display.ts`.
- `src/modules/search/jobs.ts` is still an empty stub; no `src/modules/search/user-data.ts` exists, so create it and add it to `USER_DATA_LOADERS` (and the `search` area) in `src/modules/accounts/export-registry.ts`.
- The expert page still does not read `?text=`, so the change in section 10 is still needed.
- Migrations on main: `0021_academy_full.sql`, `0023_regional.sql`, `0064_academy_full_reports.sql`; `0024_search.sql` is free (task 22 will use `0022_skills.sql`; if 22 and 24 run side by side they touch `db/schema/learning.ts` and the migration tests, so run 22 first or merge carefully).

### 12. Sources, examples and the adult learner (the owner's rule, 20 Dec; M27-M29)
- **Sources (each opened 20 Dec 2026; what the page states):**
  - W3C APG "Combobox Pattern", https://w3.org/WAI/ARIA/apg/patterns/combobox: the input has role `combobox`; `aria-expanded` is true while the popup shows; `aria-controls` points at the popup; DOM focus stays in the input and `aria-activedescendant` names the focused option; the popup is a `listbox` of `option`s with `aria-selected`; Down Arrow moves into the popup, Escape dismisses it. Section 7 follows it.
  - PostgreSQL "Controlling Text Search", https://www.postgresql.org/docs/current/interactive/textsearch-controls.html: `plainto_tsquery` does not recognise operators and discards punctuation ("The Fat & Rats:C" gives 'fat' & 'rat' & 'c'); `websearch_to_tsquery` never raises syntax errors. Section 4's "never a 500" rule rests on this.
  - Cormack, Clarke and Büttcher, "Reciprocal Rank Fusion..." (SIGIR 2009), https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf: score = sum of 1/(k + rank), with k = 60. Section 5's formula.
  - Unicode Standard Annex #15, revision 56, https://www.unicode.org/reports/tr15/tr15-56.html: NFKC folds compatibility-equivalent characters (checked in Node: full-width "ＷＡＮ２８２８１ＧＢ" becomes "WAN28281GB").
  - Bosch UK spec sheet, https://media3.bosch-home.com/Documents/specsheet/en-GB/WAN28281GB.pdf: WAN28281GB is a real Series 4 front-loader washing machine, 8 kg, 1400 rpm.
  - Bosch UK "Washing machine E18 error", https://www.bosch-home.co.uk/customer-service/get-support/washing-machine-e18-error: E18 points to a blocked filter or a blocked or kinked hose, and the machine stops its wash; its steps are cleaning the drain pump and checking the drain hose.
  These back the brief and the test data. The search screens show no outside links (web search is out of scope): add none, and never a home page.
- **Test data reads like real people (M28).** Seed the privacy, ranking and browser tests with first-person problems, for example:
  - Project: "My Bosch WAN28281GB shows E18 and stops with water still in the drum." / "غسالتي بوش WAN28281GB تعطي خطأ E18 وتتوقف والماء ما زال في الحوض."
  - Record: "Opened the flap at the bottom left, drained the water into a tray and cleaned the drain pump filter. Found a coin and a hair grip. E18 gone after the Drain programme."
  - Queries the tests type: "my washer says E18 and won't drain", "wan 28281 gb not draining", "غسالتي ما بتصرّف المي E18", "الحنفية بتنقّط" (local word for the tap, through task 23's local terms).
  - Photo fixture (`search.photo.json`): what = washing machine rating plate, codes = ["WAN28281GB"], words that a plate shows.
  Keep the exact-code, size and privacy examples of sections 2 and 4 as they are.
- **Adult learner (M29).** The person searching is an adult fixing their own home, car or garden. The no-results text, the AI-off note and any hint never say "ask an adult" and never hide or label an ordinary owner's task (cleaning a pump filter, resetting a tripped breaker, closing a stop valve) as off-limits. Show lessons' and guides' own safety labels exactly as they are; add or remove no safety filtering.

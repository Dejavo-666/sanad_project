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

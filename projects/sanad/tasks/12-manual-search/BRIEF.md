# Finding official manuals online

Depends on: 10-identification, 11-documents

## Goal
With a confirmed product, the app searches the web for its official manuals and lets the user open one and add it. It says plainly when nothing official was found.

## Files
`src/modules/manual-search/{service,types,prompts,jobs}.ts` (register the job by importing this module from `src/modules/documents/jobs.ts`), `src/modules/manual-search/components/*`, small addition to `DocumentsSection.tsx`, `src/app/api/projects/[id]/manual-search/route.ts`, `messages/{en,ar}/manualsearch.json`, `tests/unit/manual-search/*`, `tests/e2e/manual-search.spec.ts`.

## Approach
1. Before searching: show the user's own documents that fit the product (by model or manufacturer). Searching costs money, so it starts only with a button.
2. Job `documents.manual-search`: builds up to 3 queries from `getConfirmedProduct().searchTerms` (manufacturer, model, kind of manual). Serial numbers, names, addresses and the user's own text are never sent. One `ai.search` call (`manual.search`). The prompt asks for pages that hold the original service manual, installation manual, parts catalogue or bulletin for exactly this model, says official sites first, and tells it to state when only related models were found.
3. Display rules from Google, which must all hold:
   - show the answer text unchanged, with its links, only to the user who asked;
   - show every `suggestionsHtml` block with the result, in an `<iframe sandbox="allow-popups allow-popups-to-escape-sandbox" srcdoc>`, unchanged;
   - links open the destination directly: no redirect through our server and no page in between;
   - keep the result only in `manual_searches` for this project, with `expires_at` 90 days ahead; a daily job deletes expired rows; never put result text in `document_chunks`, embeddings, facts or guides.
4. Next to each link, our own notes, visibly separate from Google's text: "Official site" if the host is in `manufacturer_domains`, otherwise "Not confirmed as official"; and a note for a file that looks like a PDF. Links in results may be Google redirect addresses: the note then says "source known after opening", and the official check happens on the final address when the user adds it.
5. Adding is the user's own act: "I opened it and it is the right one. Add it", with two checks (it is for my model; I may use it). This calls `ingestFromUrl(userId, url)` and links it to the project. If the site refuses automatic reading, explain how to download and upload it.
6. After adding, the job compares the covered models with the confirmed product: exact, same family, or different. "Different" shows a warning, and the document is marked `fits: false` in `project_documents` so guides do not use it for facts (add this column in migration `0012_manual_search.sql`).
7. Nothing official found: say so, offer upload, and explain that the guide will then contain general guidance without manufacturer values.
8. Limits: 5 searches a day per user; the same product searched within 7 days in this project shows the stored result.

## Interfaces
Provides `getUsableDocuments(projectId)`: linked, ready documents that fit, best source first. Uses `ingestFromUrl`, `getConfirmedProduct`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: the queries never contain a serial number or VIN; suggestions are displayed exactly as received and cannot run scripts in our page; expired results are deleted; result text reaches no other table; a manual for another model is marked as not fitting and left out of `getUsableDocuments`; no search runs without a confirmed product.
- Browser test with scripted answers: search, open, add, warning for the wrong model; also the "nothing found" path in Arabic.
- Live check if `.env` has a key (at most $0.20): product "Bosch WAN28281GB washing machine". Report which links came back and whether one could be added.

## Out of scope
Automatic adding of manuals, price or supplier search.

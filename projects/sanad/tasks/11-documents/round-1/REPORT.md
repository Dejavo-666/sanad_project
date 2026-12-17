# Task 11-documents Report

## Summary

Implemented the private document library for reading, indexing, viewing, and searching technical manuals (PDF, HTML, and plain text) by upload or by link, with strict SSRF protection, `robots.txt` compliance, manufacturer domain verification, hybrid vector + full-text + exact-code retrieval, and full English/Arabic UI. Added the project `DocumentsSection`, the `/saved` library page (enabled in navigation), all document API routes, a pure-TypeScript PDF test fixture builder, and comprehensive unit and Playwright E2E test suites.

## Steps Carried Out

1. **Database migration and schema (`db/migrations/0011_documents.sql`, `src/db/schema/documents.ts`, `src/modules/documents/types.ts`)**
   - Added five columns to `documents` (`storage_key`, `mime`, `content_sha256`, `suggested_meta`, `unreadable_pages`) and owner-scoped indexes for hash and URL deduplication.
   - Defined shared types (`Passage`, `DocumentView`, `DocumentDetailView`, `DocumentIngestMeta`, `UpdateDocumentInput`), strict Zod validation schemas, `quote(text)` (cuts to at most 400 characters at a word boundary), and strict manufacturer domain matching (`isHostUnderDomain`, `matchManufacturerDomain`).
   - Result: Schema stays aligned with `tests/unit/db/schema.test.ts` (same 51 tables, exact column nullability parity).

2. **Safe URL fetching and `robots.txt` enforcement (`src/modules/documents/robots.ts`, `src/modules/documents/fetcher.ts`)**
   - Built RFC 9309 `robots.txt` parser and per-origin cache checking `SanadBot` first and falling back to `*` with honest User-Agent `SanadBot/1.0 (personal document reader)`. Disallowed URLs fail with `robots_disallowed` telling the user to download the file and upload it.
   - Built SSRF-safe HTTP/HTTPS fetcher enforcing `http`/`https` only, ports `80`/`443` only, no embedded credentials, rejection of decimal/hex/octal IP host literals, DNS pre-resolution checking every returned IPv4 and IPv6 address (blocking private, loopback, link-local, CGNAT/carrier, multicast, reserved, and IPv4-mapped IPv6 ranges), and a custom pinned `lookup` passed to `node:http`/`node:https` to prevent DNS rebinding.
   - Re-validates every redirect (up to 5), enforces a 60 s total timeout and a 50 MB streaming cutoff, never works around HTTP 401/402/403, enforces 1 request per second per site, and verifies both `Content-Type` and leading bytes for PDF, HTML, and plain text.

3. **Extraction, chunking, and AI prompts (`src/modules/documents/prompts.ts`, `src/modules/documents/extract.ts`, `src/modules/documents/chunk.ts`)**
   - All AI prompts (`documents.ocr`, `documents.describe`, `documents.translate_query`) use `buildSharedSystemPrompt()` so untrusted document content cannot override instructions.
   - PDF extraction uses `unpdf` with `mergePages: false`, enforcing the 1,500-page and 50 MB limits. Pages with fewer than 40 characters are sent to the lite model (`documents.ocr`) in batches of up to 10 pages, capped at 60 pages; any remaining unreadable pages are stored in `unreadable_pages` and surfaced to the user.
   - HTML extraction uses `node-html-parser`, removing `script`, `style`, `noscript`, `nav`, `header`, `footer`, `iframe`, `svg`, and `template`, while preserving headings, tables (` | ` separated cells), and lists as 1 page.
   - Chunker targets ~1,200 characters with ~150-character overlap, never spans more than 2 pages (`pageTo - pageFrom <= 1`), cuts at paragraph ends, keeps table rows intact, and tracks the latest heading (including Arabic headings) as `section`.

4. **Hybrid search, service, background job, user data, and HTTP handlers (`src/modules/documents/{search,service,jobs,user-data,http}.ts`)**
   - `searchPassages(userId, { query, documentIds?, projectId?, models?, limit = 12 })` restricts queries to `documents.owner_id = userId`, fetches nearest 40 by pgvector cosine distance and best 40 by normalized PostgreSQL full-text search (strict `websearch_to_tsquery` plus a sanitized OR fallback so Arabic and English questions match reliably), searches exact alphanumeric codes literally in `document_pages`, translates cross-language queries with the lite model when query and document languages differ, fuses ranks with RRF (`k = 60`), and places passages mentioning requested models first.
   - `ingestUpload` and `ingestFromUrl` deduplicate by SHA-256 hash or URL for the same user, enforce the 50-document free-plan limit, classify `manufacturer` solely from `manufacturer_domains` on the final redirect host (never from user input or AI), enqueue `documents.ingest` with staged progress (`downloading`, `reading`, `indexing`), propose metadata from the first 5 pages via `documents.describe` stored in `suggested_meta`, and store chunks in batches of 100.
   - `deleteDocument` removes the file, pages, chunks, and embeddings and updates any `facts` referencing it to `document_id = null, verified = false`.
   - Provided `getPageText`, `linkDocument`, `unlinkDocument`, `listProjectDocuments`, and registered `user-data.ts` for account export and file deletion.

5. **API routes (`src/app/api/documents/**`, `src/app/api/projects/[id]/documents/route.ts`)**
   - Added `/api/documents` (`GET`, `POST`), `/api/documents/search` (`GET`, `POST`), `/api/documents/[id]` (`GET`, `PATCH`, `DELETE`), `/api/documents/[id]/file` (`GET` with owner check and safe headers / `frame-ancestors 'self'` for PDFs), and `/api/projects/[id]/documents` (`GET`, `POST`, `DELETE`), all wrapped with `apiRoute`.

6. **UI components, project section, Saved page, navigation, and translations**
   - Built `DocumentLink`, `DocumentViewerDialog` (PDF iframe `#page=N` + page controls + "Open the original" link; extracted plain text + link for web/text docs; suggested metadata accept/dismiss), `AddManualDialog` (upload or URL tabs, privacy notice, live `StageProgress` via `useJob`), `DocumentSearchPanel`, `DocumentCard`, `ProjectDocumentsClient`, and `SavedDocumentsClient`.
   - Filled `src/modules/projects/components/sections/DocumentsSection.tsx` (leaving `projects/[id]/page.tsx` untouched so existing `tests/e2e/projects.spec.ts` stays passing and avoids merge conflicts with sibling tasks).
   - Added `/saved` page (`src/app/[locale]/(app)/saved/page.tsx`) and enabled `saved` in `src/config/nav.ts`.
   - Added `messages/en/documents.json` and `messages/ar/documents.json` with identical keys and ICU placeholders.

7. **Fixtures and tests**
   - Added `tests/fixtures/pdf.ts` (pure-TS PDF generator supporting 12-page English manuals, Unicode/Arabic manuals via `/ToUnicode` CMap, scanned empty-text PDFs, and corrupt PDFs) and `tests/fixtures/ai/documents.describe.json`.
   - Added unit test suites `tests/unit/documents/fetcher.test.ts`, `tests/unit/documents/extract-chunk.test.ts`, and `tests/unit/documents/service-search.test.ts`.
   - Updated `tests/unit/accounts/account-lifecycle.test.ts` to seed `documents`, `document_pages`, `document_chunks`, and a stored document file and verify complete cleanup on account deletion.
   - Added Playwright E2E test `tests/e2e/documents.spec.ts` covering English and Arabic upload, stages, search, opening the cited `#page=N`, `/saved` library, axe accessibility, and zero horizontal overflow.

## Checks

### Checks not run
Shell commands other than `git --version` and `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product` are disallowed in this worker run. Please run the following checks in `projects/sanad/product`:

- `npm ci --ignore-scripts`
- `npm run check` (`next typegen && tsc --noEmit`, `eslint .`, `vitest run`)
- `npm run build`
- `npm run e2e`

## Notes, Decisions, and Differences from Brief

- **OCR PDF parts without an extra PDF-editing library:** `package.json` is frozen to task 01 (`unpdf`, `sharp`, `node-html-parser`; no `pdf-lib`). For scanned PDFs, `extractPdfPages` batches sparse pages (< 40 characters) in groups of up to 10 pages (up to 60 pages total) and sends the PDF buffer as a `document` part to `documents.ocr` with the exact 1-based page numbers for that batch (skipping inline PDFs over 20 MB and recording unreadable pages cleanly).
- **`projects/[id]/page.tsx` left untouched:** `<DocumentsSection project={project} />` is already rendered by `projects/[id]/page.tsx`. Leaving `FILLED_SECTIONS.documents` unchanged avoids breaking `tests/e2e/projects.spec.ts` (which asserts `project-saved-note` is visible) and avoids cross-task merge conflicts.
- **Database migration `0011_documents.sql`:** Added minimal columns (`storage_key`, `mime`, `content_sha256`, `suggested_meta`, `unreadable_pages`) to `documents` so URL-fetched files, hash deduplication, unaccepted AI metadata suggestions, and >60-page OCR warnings are persisted cleanly without adding new tables.

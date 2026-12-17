# Document library: reading and searching manuals

Depends on: 07-projects-home

## Goal
Users add a manual by upload or by link. The app reads it page by page and finds the right passage later, always with document and page.

## Files
`src/modules/documents/{service,types,fetcher,robots,extract,chunk,search,jobs,user-data}.ts` and `components/*`, `src/modules/projects/components/sections/DocumentsSection.tsx`, `src/app/api/documents/**`, `src/app/api/projects/[id]/documents/route.ts`, page `(app)/saved` (Saved Guides and documents) and its line in `nav.ts`, `messages/{en,ar}/documents.json`, `tests/unit/documents/*`, `tests/e2e/documents.spec.ts`, `tests/fixtures/pdf.ts` (builds small text PDFs as bytes in code; no extra library).

## Approach
1. `ingestUpload(userId, uploadId, meta)` and `ingestFromUrl(userId, url, meta)` create a `documents` row and start job `documents.ingest`. Same file by hash or same URL for the same user returns the existing row. Limits: 50 documents per user on the free plan (constant now, plan limits in task 27), 1,500 pages, 50 MB.
2. `fetcher.ts`, safe downloading:
   - only `http` and `https`, ports 80 and 443, no user name in the address.
   - resolve the name first and refuse private, loopback, link-local, carrier, multicast and reserved ranges for IPv4 and IPv6, including IPv4-mapped IPv6. Connect to the checked address (custom `lookup` in `node:https`) so it cannot change between check and use. Repeat for every redirect, at most 5.
   - 60 s in total, stop at 50 MB, accept only PDF, HTML and plain text by content type and first bytes.
   - honest User-Agent `SanadBot/1.0 (personal document reader)`, no contact details. `robots.ts` follows robots.txt for that agent and `*`; if forbidden, the error tells the user to download the file and upload it. 401, 402 and 403 are never worked around. One request per second for each site.
3. Source type: `manufacturer` only if the final host equals or is under a domain in `manufacturer_domains`; store that manufacturer. `standard` and `professional` only by an administrator. Otherwise `user`. The user may type publisher and models, but this does not change the source type.
4. Extraction: PDF with unpdf, text per page (`mergePages: false`). A page with fewer than 40 characters is read as an image: for scanned documents, send up to 10 pages at a time as a small PDF part to the lite model (`documents.ocr`, schema: page number and text), up to 60 pages; beyond that, tell the user which pages were not read. HTML: node-html-parser; drop script, style, nav, header, footer; keep headings, tables (cells separated by ` | `) and lists; counts as one page.
5. Chunks: about 1,200 characters with 150 overlap, never across more than two pages, cut at paragraph ends, keep the last heading as `section`, keep table rows whole. Embed with title and section in front. `search` from normalised text. Store in batches of 100 and report progress by stage (downloading, reading pages, indexing).
6. The lite model proposes title, publisher, language and covered models from the first 5 pages (`documents.describe`); shown as "suggested" until the user accepts.
7. `searchPassages(userId, { query, documentIds?, projectId?, models?, limit = 12 })`: nearest 40 by embedding and best 40 by words, joined by reciprocal rank fusion (k = 60). Passages that mention the given model come first. Only documents owned by the user. Exact codes (letters and digits together) are also searched literally in `document_pages`. Returns `{ documentId, title, sourceType, pageFrom, pageTo, section, text, score }[]`. If the query is in another language than the document, also search with a translation from the lite model.
8. Viewing: `/api/documents/[id]/file` serves the owner's copy. The viewer is the browser's own PDF viewer in a frame with `#page=N`, plus "Open the original" to the source site. A web page document shows the extracted text and the link. `quote(text)` cuts to 400 characters at a word end.
9. Section in the project: linked documents with status and source label, "Add a manual" (upload or link, with an explanation that copies stay private), a search box within these documents that shows passages with page links. Saved page: all the user's documents, later also guides.
10. Deleting removes file, pages, chunks and embeddings; facts taken from it become unverified (`document_id` null, `verified` false).

11. Decisions for the review of round 3 (do all of these in the next round, besides the required change):
   - In `fetcher.ts`, refuse only hosts that are really numbers. Ordinary names made of hex letters, such as `abb.de` or `cafe.de`, are allowed. The `URL` parser already turns decimal, hex and octal hosts into dotted IPv4, and the IP check catches those. Add a test that `abb.de` is not refused and that numeric forms still are.
   - Adding the same link or file again after it **failed** starts the reading job again, and the dialog says that it is being read again, not "already in your library".
   - Search passages get `dir="auto"`, so Arabic text in the English screen (and the reverse) runs in its own direction.
   - The browser test checks at least one stage label by its text, not only that the progress box is visible.
   - When an upload is a duplicate of an existing document, the new duplicate upload and its file are deleted.
   - Add a comment on `getPageText` saying that callers without `userId` must check ownership themselves.
   - Scanned pages: keep sending the whole PDF with each batch for now (no new library), but use batches of 5 pages instead of 10, still up to 60 pages.

## How you work in this round

You cannot run any command, not even `git status`, `npm` or a test. Trying one ends your run at once and loses your work. Read files, write files, and finish by writing both hand-off files. The supervisor runs every check afterwards and gives you the exact errors.

## Interfaces
Provides `ingestUpload`, `ingestFromUrl`, `searchPassages`, `getPageText(documentId, page)`, `linkDocument(projectId, documentId)`, `listProjectDocuments`, `DocumentLink` (opens at a page), `Passage` type.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: page numbers of passages are right in a 12-page test PDF; an exact model code is found; an Arabic question finds an Arabic passage; user B finds nothing from user A and gets 404; addresses `http://127.0.0.1`, `http://localhost`, `http://[::1]`, `http://169.254.169.254`, `http://10.0.0.1`, `http://[::ffff:127.0.0.1]`, a decimal address, and a redirect to a private address are all refused; a robots.txt ban is respected; an endless response is cut off; `notbosch-home.com` and `bosch-home.com.example.org` are not treated as the manufacturer, `www.bosch-home.com` is; a broken PDF fails with a clear message.
- Browser test in both languages: upload a PDF, see the stages, search, open the cited page.

## Out of scope
Finding manuals on the web (12), extracting specifications (13).

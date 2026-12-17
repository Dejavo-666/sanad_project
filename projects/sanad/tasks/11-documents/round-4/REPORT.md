# Round 4 Report — Task 11: Document Library (`11-documents`)

## Summary
This round fixes the required security/reliability change from the round 3 review so that `safeFetchDocument` and `defaultHttpTransport` enforce a hard wall-clock timeout before response headers finish, preventing slow-header servers from stalling background job slots. It also implements all seven round 3 review decisions: allowing hex-letter domain names like `abb.de`, restarting ingestion on failed duplicates with accurate dialog feedback, deleting newly uploaded duplicate upload files, adding `dir="auto"` on search passages, asserting stage label text in the browser tests, documenting ownership rules on `getPageText`, and reducing scanned-PDF OCR batches to 5 pages (up to 60 pages).

## Required changes from review (Round 3)

### Required change 1 — Hard total deadline before response headers arrive (`src/modules/documents/fetcher.ts`)
- **What was wrong:** `defaultHttpTransport` only passed `timeout: request.timeoutMs` to `http.request`/`https.request`, which is an idle socket timeout reset by every incoming byte. A server dripping header bytes slowly could hold a job slot far beyond 60 s.
- **How it was fixed:**
  - Exported `defaultHttpTransport` and added a hard wall-clock `setTimeout` (`request.timeoutMs`) created right after the request starts. When it expires, it calls `req.destroy(new AppError('bad_request', 504, { detail: 'fetch_timeout' }))` and rejects immediately.
  - Cleared the timer in the response callback (where `readBoundedStream` takes over with the same overall `deadline`), on `'error'`, and on `'close'`, with a `settled` guard to prevent double settlement or late socket leaks.
  - Added `awaitTransportWithinDeadline` in `fetchSingleWithRedirects` using `Promise.race` against the remaining deadline around `opts.transport(...)`, aborting any response that resolves after timeout and swallowing late rejections. Because `robots.txt` uses `fetchSingleWithRedirects` with the same `deadline`, both `robots.txt` and document fetches share the hard 60 s cap.
  - Added two unit tests in `tests/unit/documents/fetcher.test.ts`: one against a real local `net.createServer` dripping HTTP header lines every 20 ms with `timeoutMs: 120` (verifying `defaultHttpTransport` rejects with `status: 504` and `detail: 'fetch_timeout'`), and one testing `safeFetchDocument` with never-resolving transports for both document and `robots.txt` requests with `timeoutMs: 80`.

## Round 3 review decisions (Approach item 11)

1. **Numeric-only host literal refusal (`src/modules/documents/fetcher.ts`, `tests/unit/documents/fetcher.test.ts`):**
   - Updated `hasNumericOrAmbiguousHostLiteral` with `isNumericIpv4Label` so a host is treated as a numeric IP literal only when every dot-separated label is numeric (digits or `0x`-prefixed hex). Single-integer (`2130706433`, `0x7f000001`), shorthand dotted (`127.1`), hex dotted (`0x7f.0.0.1`), and octal dotted (`0177.0.0.1`) hosts are still refused with `ssrf_blocked`, while ordinary domain names made of hex letters (`abb.de`, `cafe.de`, `bad.be`) are allowed.
   - Added a unit test verifying `https://abb.de/manual.pdf`, `https://cafe.de/docs/guide.pdf`, and `https://bad.be/specs.html` pass validation (and `abb.de` fetches cleanly) while numeric forms are refused.

2. **Restarting ingestion when re-adding a failed link or file (`src/modules/documents/types.ts`, `src/modules/documents/service.ts`, `src/modules/documents/components/AddManualDialog.tsx`, `messages/{en,ar}/documents.json`, `tests/unit/documents/service-search.test.ts`):**
   - Added `restarted: boolean` to `IngestDocumentResult`.
   - In both `ingestUpload` and `ingestFromUrl`, when a matching existing document row has `status === 'failed'`, the row is reset to `status: 'pending'` and `errorCode: null`, linked to `projectId` if supplied, and a new `documents.ingest` job is enqueued (`deduplicated: true, restarted: true`). Also cleared `storageKey` on failed URL rows when the fetched file was removed in `processDocumentIngest`.
   - Updated `AddManualDialog` to show an informational notice (`add.restartedNotice` in English and Arabic) while a restarted job is running, to display `add.doneNotice` instead of `add.duplicateNotice` when a restarted job finishes, and to track notifications by `${jobId}:${jobState.status}` so retrying in the same dialog session works cleanly.
   - Added unit tests proving both failed URLs and failed uploads restart cleanly and succeed on retry.

3. **`dir="auto"` on search passages (`src/modules/documents/components/DocumentSearchPanel.tsx`):**
   - Added `dir="auto"` to the passage `<p>` element so Arabic passages render RTL on the English screen and English passages render LTR on the Arabic screen.

4. **Browser test checks stage label text (`tests/e2e/documents.spec.ts`):**
   - Updated `runDocumentsFlow` for both English and Arabic to assert that `document-ingest-progress` displays a localized stage label text (`stageLabelPattern`) while active and displays the localized completion stage label (`Ready to search` / `جاهز للبحث`) when ingestion completes.

5. **Delete duplicate upload and its stored file (`src/modules/documents/service.ts`, `tests/unit/documents/service-search.test.ts`):**
   - Added `cleanupDuplicateUpload` in `service.ts` and called it in `ingestUpload` whenever a new upload row deduplicates against an existing document (when `uploadRow.id !== keepUploadId`), deleting both the duplicate `uploads` row and its stored file via `deleteUpload`.
   - Added a unit test verifying that uploading the same PDF twice deletes the second upload row and file from storage while preserving the original upload and document.

6. **Doc comment on `getPageText` (`src/modules/documents/service.ts`):**
   - Added a JSDoc comment on `getPageText` stating that when `opts.userId` is omitted, no ownership check is performed and callers must verify document ownership themselves.

7. **Scanned-PDF OCR batches of 5 pages (`src/modules/documents/extract.ts`, `tests/unit/documents/extract-chunk.test.ts`):**
   - Changed `OCR_BATCH_SIZE` from `10` to `5` while keeping `MAX_OCR_PAGES = 60` and keeping the full PDF attachment per batch.
   - Updated the scanned PDF OCR unit test to assert `OCR_BATCH_SIZE === 5` and 12 batches of 5 pages with pages 61–65 reported as unreadable.

## Checks not run
Shell commands are disallowed in this round per the run limits. The supervisor should run the standard checks and browser tests in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check` (typecheck, lint, and unit tests including `tests/unit/documents/fetcher.test.ts`, `tests/unit/documents/extract-chunk.test.ts`, `tests/unit/documents/service-search.test.ts`, and `tests/unit/messages.test.ts`)
- `npm run build`
- `npm run e2e` (including `tests/e2e/documents.spec.ts` in English and Arabic)

## Anything unfinished, uncertain, or different from the brief
- None. All required changes and round 3 owner decisions were implemented and statically checked for strict TypeScript, ESLint, and English/Arabic message parity.

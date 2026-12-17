# Review: 11-documents, round 3

## Result in one sentence
The document library works and every "Done when" check passes (Chromium was used for the browser tests), but the safe downloader does not enforce its 60-second total limit before the response headers arrive, so a slow site can hold a background job slot for hours; it goes back to the worker for that one fix.

## Checks I ran
All commands ran in `/home/user/rv-11c/.wt/sanad-11-documents/projects/sanad/product` with Node 24 first on PATH, after `npm ci --ignore-scripts`.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | OK, 0 vulnerabilities |
| Standard check (typecheck, lint, unit tests) | `npm run check` | Passed: typecheck clean, lint 0 errors (10 warnings, all in files from other tasks), vitest 30 files / 195 tests passed |
| Task unit tests, verbose | `npx vitest run tests/unit/documents tests/unit/db/migrations.test.ts --reporter=verbose` | 4 files / 27 tests passed. These cover: page numbers in the 12-page PDF, exact model code, Arabic question finds the Arabic passage, user B gets nothing and 404, every listed address refused (127.0.0.1, localhost, [::1], 169.254.169.254, 10.0.0.1, [::ffff:127.0.0.1], decimal, and a redirect to a private address), robots.txt ban, endless response cut off, notbosch-home.com and bosch-home.com.example.org not treated as the manufacturer while www.bosch-home.com is, broken PDF fails with `pdf_corrupt`, OCR batches of 10 capped at 60 pages |
| Build + browser tests | `npx playwright test --config <temporary copy of playwright.config.ts without channel: 'msedge' and with launchOptions.executablePath '/opt/pw-browsers/chromium'> --trace off` with `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` | **Ran on Chromium, not Edge** (this machine is Linux). The web server's `npm run build` succeeded. 68 passed, 10 skipped, 0 failed. `documents.spec.ts` English and Arabic passed on phone and desktop; the worker skips the tablet size on purpose. I deleted the temporary config afterwards. |
| Pinned DNS lookup really used | `node -e` script: `http.request` to a made-up hostname with the same pinned `lookup` shape as `createPinnedLookup` | Node 24 calls the lookup with `all: true` and connects to the pinned address. The check-then-connect protection works. |
| 60 s total limit before headers | `node -e` script: a local server sends one header byte per second; `http.request` with `timeout: 3000` (the same option `defaultHttpTransport` uses) | The request was still open after 15 s. Node's `timeout` only fires when the socket goes quiet, so it does not cap the total time. This is required change 1. |

The live-Gemini path (real OCR and real embeddings) could not be tested because there is no key. It is not a "Done when" check. All scripted-AI checks ran.

## Reviewer fixes
None. The only problem I found is in the safe downloader, which is security code, so under my role file I may not fix it myself.

## Required changes
1. **`src/modules/documents/fetcher.ts`, `defaultHttpTransport` (lines 572–650, timeout at line 596 and line 633).**
   - **What is wrong:** The brief requires "60 s in total". After the request starts, the only limit before the response headers arrive is the `timeout` option of `http.request`/`https.request`. That option is an idle timer on the socket. Every byte the server sends resets it. The hard deadline in `readBoundedStream` only starts once the headers have arrived.
   - **What happens:** A site that sends its status line and headers very slowly, a byte every few seconds, keeps `safeFetchDocument` waiting far past 60 s. My test showed a 3-second `timeout` still waiting after 15 s. The robots.txt fetch uses the same path.
   - **Why it matters:** The job heartbeat keeps such a job "running", and `JOB_MAX_CONCURRENCY` is 2. Two such links, from one user or one hostile site, would stop every user's background jobs (uploads, document reading, everything else in the queue) until the server gives up.
   - **How to fix:** In `defaultHttpTransport`, start a hard `setTimeout(request.timeoutMs)` when the request is created. When it fires, call `req.destroy(new AppError('bad_request', 504, { detail: 'fetch_timeout' }))`. Clear the timer in the response callback, where `readBoundedStream` takes over with its own deadline, and on `error`. A `Promise.race` against the deadline in `fetchSingleWithRedirects` around `opts.transport(...)` that also aborts the request works too. Add a unit test: a transport that never resolves, or a real local server that sends headers slowly, must be rejected with `fetch_timeout` when the deadline passes. Pass a short `timeoutMs` so the test stays fast.

## Suggestions
- **Scanned pages (owner decision, not blocking):** The brief says "send up to 10 pages at a time as a small PDF part". The worker sends the whole PDF (up to 20 MB) with each batch and lists the page numbers in the prompt, because the frozen dependencies cannot cut a PDF into pages. The worker explained this in the round-1 report.
  - Each batch therefore pays for every page of the file: up to 6 times per document.
  - Gemini refuses PDFs over 1,000 pages, so OCR quietly fails for such files and marks every page in those batches unreadable.
  - Any manual with a few blank or picture-only pages triggers at least one whole-file call.
  - The owner may want to accept this, or allow a small PDF-splitting library later.
- `src/modules/documents/extract.ts` line 185: `maxOutputTokens: 8192` for 10 dense scanned pages, especially Arabic, may cut off the JSON. A cut-off answer fails the whole batch and marks all 10 pages unreadable. Consider 5-page batches or a larger limit. This cannot be checked without live Gemini.
- `src/modules/documents/fetcher.ts` line 423: the "ambiguous host" check refuses any host made only of hex letters, digits and dots with fewer than 4 labels, for example `abb.de`, `cafe.de` or `bad.be`, with "private address". The WHATWG `URL` parser already turns decimal, hex and octal hosts into dotted IPv4, which `net.isIP` and `isBlockedIp` then catch. Consider limiting the check to hosts whose last label is numeric.
- `src/modules/documents/components/AddManualDialog.tsx` line 205: adding the same link or file again after it **failed** returns the failed row with no job. The dialog then shows the success message "already in your library". Consider starting the ingest job again for failed rows, or showing the stored error.
- `src/modules/documents/components/DocumentSearchPanel.tsx` line 162: add `dir="auto"` to the passage paragraph, so an Arabic passage shown in the English interface (or the reverse) is laid out in its own direction.
- `tests/e2e/documents.spec.ts`: "see the stages" is only checked by the progress box being visible. An assertion on a stage label (for example the reading or indexing text, or done) would prove more.
- `ingestUpload` deduplication by hash leaves the newly uploaded duplicate upload row and file in storage. Consider deleting it.
- The POST body schema has no `sourceType`, so an administrator cannot yet mark a document `standard` or `professional` through the API. The service code supports it. This is fine if a later task adds it.
- `getPageText(documentId, page)` without `userId` skips the owner check. Callers from other tasks must pass `userId` or check ownership themselves; a doc comment would help.
- The round-3 `REPORT.md` is titled "Round 2 Report". Cosmetic only.

Log book check: the round-3 `LOGBOOK.md` lists exactly the 4 files in this round's `CHANGES.md`. The round-1 log book covers the other 35 files in the task's file list. No change is missing from the log books. There was no earlier supervisor review to follow up. I found no secrets: tests use only placeholder secrets.

VERDICT: CHANGES REQUIRED

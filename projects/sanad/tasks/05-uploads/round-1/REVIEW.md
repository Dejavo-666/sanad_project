# Review: 05-uploads, round 1

## Result in one sentence
The design and most of the code are sound, but the work does not compile (two type errors), so `npm run check`, `npm run build` and `npm run e2e` all fail, and six unit tests fail: five because the PDF check calls a method that does not exist, and one because the "enormous dimensions" test image is not a readable PNG.

## Checks I ran
All commands were run in `.wt/sanad-05-uploads/projects/sanad/product` with Node 24.24.0 on Linux.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed (509 packages, 0 vulnerabilities) |
| Standard check: types | `npm run check` (stops at `typecheck`) | **FAILED**: `src/modules/uploads/service.ts(433,19): error TS2339: Property 'destroy' does not exist on type 'PDFDocumentProxy$1'.` and `tests/unit/uploads/service.test.ts(296,31): error TS2339: Property 'mime' does not exist on type 'AiPart'. Property 'mime' does not exist on type '{ kind: "text"; text: string; }'.` |
| Standard check: lint (run on its own) | `npm run lint` | Passed: 0 errors, 7 warnings, all in task 04 account files that this round did not touch |
| Standard check: unit tests (run on its own) | `npx vitest run` | **FAILED**: 6 failed, 94 passed (21 files). Details under required changes 1 and 3 |
| Standard check: build | `npm run build` | **FAILED**: "Failed to type check." Same two errors as above. The two Turbopack "whole project traced" warnings come from `src/db/migrate.ts` and `src/server/ai/scripted.ts`, which were there before this round |
| Browser test | `npx playwright test -c <temporary config> tests/e2e/uploads.spec.ts --project=phone`. The temporary config changed only the browser, to the Chromium at `/opt/pw-browsers`; I deleted it afterwards and it is not in the commit | **FAILED**: "Process from config.webServer was not able to start". The web server runs `npm run build`, which fails with the type errors. This is not a Linux problem. The browser flow (two photos and a PDF, viewer, zoom, remove, phone size, Arabic) never ran |
| Log book against the changes | Compared `LOGBOOK.md` with `git show HEAD --stat` / `CHANGES.md` | All 31 changed files are in the log book |
| Every-table deletion test (task 04) | Read the diff and ran it as part of `vitest run` | Passed, and at least as strict as before (details below) |

## Required changes

1. **`src/modules/uploads/service.ts`, line 433 (`inspectPdfBuffer`): `proxy.destroy()` does not exist.**
   In unpdf 3.1.0 the object returned by `getDocumentProxy` has no `destroy` method, either in its types or at run time. I checked: `typeof proxy.destroy` is `undefined`, while `proxy.cleanup` and `proxy.loadingTask.destroy` are functions. Because of this:
   - type checking fails, so `npm run check`, `npm run build` and `npm run e2e` cannot pass;
   - every PDF upload throws `TypeError: proxy.destroy is not a function` from the `finally` block, so users can never upload a PDF.

   Five unit tests fail with this error: routes "serves owner files with security headers and returns 404 to user B for file and thumbnail", routes "returns 409 on DELETE when an upload is referenced by a document", service "validates PDFs with unpdf, records page count, and distinguishes password-protected vs broken PDFs", service "enforces toAiParts order, ownership, file count cap, and 80 MB total cap", and service "returns 409 conflict when deleting an upload used by a project, message, guide, or document". So these "Done when" items are not proven yet: user B gets 404 for user A's file and thumbnail, and deleting a used file gives 409. The password-protected and broken PDF messages are not proven either.

   Fix: replace the call with `await proxy.loadingTask.destroy().catch(() => {})`. The `loadingTask` property is typed in unpdf, and this frees the worker and the document. `proxy.cleanup()` would also work but frees less.

2. **`tests/unit/uploads/service.test.ts`, line 296: `p.mime` does not type-check.**
   `AiPart` is a union that includes `{ kind: 'text'; text: string }`, which has no `mime`. This is the second type error that stops `check`, `build` and `e2e`.

   Fix: narrow the type first, for example `parts.map((p) => ('mime' in p ? p.mime : null))`, or use a type guard on `p.kind !== 'text'`.

3. **`tests/fixtures/uploads.ts`, about lines 140–160 (`createOversizedDimensionPng`): the "enormous dimensions" test image cannot be read, so the test fails.**
   The fixture is a PNG signature, an IHDR chunk and an IEND chunk, with no IDAT chunk. sharp 0.35 refuses it with "Input buffer has corrupt header", so the service correctly answers `bad_request` / `image_corrupt`, but the test expects `too_large` / `image_dimensions_too_large`. The test "refuses HTML disguised as photo.jpg, 21 MB images, enormous dimensions, and HEIC" therefore fails at the third check, and the HEIC check and the HEIC message checks after it never run.

   I tried the same 10000×10000 header with a small IDAT chunk added (`chunk('IDAT', zlib.deflateSync(Buffer.alloc(30001)))` before IEND). sharp then throws "Input image exceeds pixel limit", which the service already turns into `too_large` with `image_dimensions_too_large`.

   Fix: add an IDAT chunk with a small deflated payload to the fixture. Do not change the service for this.

4. **"Done when" not met: the standard check and `npm run e2e` must pass.**
   This follows from items 1 and 2. After fixing them, all of these must pass: `npm run check`, `npm run build` and `npm run e2e` (including `tests/e2e/uploads.spec.ts` at phone size in Arabic). The worker could not run commands in this round, so the browser test has never run. Expect the next review to report any problems it shows.

## Changes outside the brief's file list
I checked whether each one is justified and safe:
- **`db/migrations/0005_uploads.sql` and `src/db/schema/shared.ts` (`pages integer`, nullable).** Justified. The brief asks to "store the page count", the plan's `uploads` table has no such column, and PLAN.md says a later task that needs a change adds `00NN_<task>.sql` with its own number and updates the schema file. Adding a nullable column is safe for existing rows. `migrations.test.ts` was updated and passes.
- **`src/modules/accounts/export-registry.ts`, `accounts/service.ts`, `accounts/user-data.ts` (optional `db` passed to `export` and `deleteFiles`).** Justified and safe. The parameter is optional, so other callers still work, and `deleteAccount` now deletes files using the same database it is working on. This lets the uploads hook work with the test database.
- **`src/modules/uploads/http.ts`.** A sensible helper: the `route.ts` files stay thin and the tests can pass a test database and test storage.
- **`src/app/[locale]/(app)/design/uploads/*`.** A test-only page, protected the same way as the existing `/design` page (needs a signed-in user; hidden in production unless `ALLOW_TEST_AI` is set). Acceptable.

## Every-table deletion test (`tests/unit/accounts/account-lifecycle.test.ts`)
Most of the diff only re-indents the code inside a new `try/finally`. Compared with task 04, the test is at least as strict:
- it still reads every column of every table from `information_schema.columns`, requires at least 51 tables, and checks every value against the user id, the email and both hashed rate-limit keys;
- it adds a check for the hashed upload rate-limit key;
- it seeds a real upload row with a stored file and thumbnail, and checks that both are gone from storage after deletion;
- it checks that the export bundle has an `uploads` entry.

This test passed.

## Suggestions
- **Stop an oversized upload by its type while reading.** `readBoundedMultipartFormData` (`http.ts`) stops reading at one overall limit of 55 MB (`MAX_MULTIPART_REQUEST_BYTES`). The per-type limit (image 20 MB, audio 15 MB) is checked only after the whole body has been read. A 21 MB image is refused, but only after 21 MB has been read into memory. A streaming multipart parser that sniffs the first bytes of the `file` part could stop at the per-type limit.
- **Video with poster near the limit.** A video close to 50 MB plus a poster of more than about 5 MB would be over the 55 MB request limit. Canvas posters are normally small, but you could set `MAX_POSTER_BYTES` well under the 5 MB overhead allowance (for example 2 MB).
- **Make the GPS test show the GPS data was there to start with.** The test checks that `exif` is defined on the input but not that GPS tags are present. Read the GPS IFD from the input (for example with `exif-reader` or by finding the GPS tag bytes) before checking that it is gone afterwards.
- **File deletion happens before the account is deleted.** `deleteAccount` deletes the files (`runDeleteUserFiles`) before it deletes the database rows. If the database step then fails, the user keeps upload rows whose files are gone. Consider deleting the files after the database commit, or making a missing file a clean 404 for the user (it already becomes `not_found` in `LocalStorage.get`).
- **Passive wheel events.** In `PhotoViewer.tsx`, `handleWheel` (line 272) calls `event.preventDefault()`, but React attaches `onWheel` as a passive listener, so that call does nothing and the browser logs a warning. Attach a non-passive listener with `addEventListener('wheel', ..., { passive: false })` if needed.

VERDICT: CHANGES REQUIRED

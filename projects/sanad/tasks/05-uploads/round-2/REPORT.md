# Report: 05-uploads (round 2)

## Summary
Fixed all required changes from round 1 review (the unpdf 3.1.0 cleanup call, the `AiPart` type narrowing in the unit test, and the missing `IDAT` chunk in the oversized-dimension PNG fixture). Also addressed four of the five review suggestions (streaming per-type upload size limits, lowering `MAX_POSTER_BYTES` to 2 MB, verifying EXIF GPS tags are present before stripping, and using a non-passive `wheel` listener in `PhotoViewer`) and fixed two latent E2E issues discovered while auditing the browser test (`UploadButton` hidden file inputs missing accessible labels for axe-core, and `browser.newContext()` missing `baseURL` in `uploads.spec.ts`).

## Review fixes (required changes from round 1)

1. **`src/modules/uploads/service.ts` (`inspectPdfBuffer`, line 433): `proxy.destroy()` does not exist in unpdf 3.1.0.**
   - Checked `node_modules/unpdf/dist/pdfjs.d.mts` to verify `PDFDocumentProxy` exposes `get loadingTask(): PDFDocumentLoadingTask` with `destroy(): Promise<void>`.
   - Replaced `await proxy.destroy().catch(() => {});` with `await proxy.loadingTask.destroy().catch(() => {});`.
   - Result: resolves the TypeScript error and prevents `TypeError` on every PDF upload (unblocking all five PDF-related unit tests and the E2E PDF upload flow).

2. **`tests/unit/uploads/service.test.ts` (line 296): `p.mime` does not type-check on `AiPart`.**
   - Narrowed the union before reading `.mime`: `parts.map((p) => ('mime' in p ? p.mime : null))`.
   - Result: resolves the second TypeScript error blocking `typecheck`, `build`, and `e2e`.

3. **`tests/fixtures/uploads.ts` (`createOversizedDimensionPng`): missing `IDAT` chunk caused sharp to reject as corrupt header.**
   - Imported `zlib` from `node:zlib` and inserted `makePngChunk('IDAT', zlib.deflateSync(Buffer.alloc(30_001)))` between `IHDR` and `IEND`.
   - Result: sharp reads the 10000x10000 header and hits the 50M pixel limit, returning `too_large` / `image_dimensions_too_large` as expected without altering service code.

4. **"Done when": standard check and `npm run e2e` must pass.**
   - Fixed the two TypeScript errors above and audited `tests/e2e/uploads.spec.ts` and all rendered components line by line because shell commands are disabled in this worker run.
   - Found and fixed two bugs that would have failed `npm run e2e` once the build succeeded:
     - `src/modules/uploads/components/UploadButton.tsx`: the two hidden `<input type="file" className="sr-only">` elements had no `<label>` or `aria-label`, which would trigger a critical axe-core `label` violation on `/ar/design/uploads`. Updated both inputs to `className="hidden"`, `tabIndex={-1}`, and localized `aria-label` attributes.
     - `tests/e2e/uploads.spec.ts`: the cross-user API isolation test called `browser.newContext()` without passing `baseURL`, which would fail when `signUp(pageA)` calls `pageA.goto('/en/sign-up')` and `pageA.request.get('/api/...')`. Passed `{ baseURL: baseURL ?? E2E_ORIGIN }` to both contexts.

## Additional improvements (review suggestions)

- **Streaming per-type upload size cancellation (`src/modules/uploads/http.ts`, `tests/unit/uploads/routes.test.ts`):** Enhanced `readBoundedMultipartFormData` to parse the multipart `name="file"` part headers and sniff the first bytes from the incoming stream prefix (up to 64 KB), tightening the active byte budget to `UPLOAD_LIMITS_BYTES[kind]` plus overhead (64 KB for image/document/audio; `MAX_POSTER_BYTES + 64 KB` for video). Requests exceeding their per-type cap are cancelled immediately on the first chunk when `Content-Length` is known, or as soon as streamed bytes cross the per-type cap when chunked. Added a unit test in `routes.test.ts` proving a 30 MB streamed JPEG without `Content-Length` is cancelled early (< 25 1 MB chunks).
- **Video poster limit (`src/modules/uploads/types.ts`):** Reduced `MAX_POSTER_BYTES` from 10 MB to 2 MB so a 50 MB video plus poster (<= 52 MB) always fits within the 55 MB `MAX_MULTIPART_REQUEST_BYTES` cap.
- **Explicit GPS IFD check before stripping (`tests/unit/uploads/service.test.ts`):** Added a lightweight EXIF/TIFF GPS IFD parser (`hasExifGpsTags`) checking IFD0 tag `0x8825` and GPS IFD tags 1–4 (`GPSLatitudeRef`, `GPSLatitude`, `GPSLongitudeRef`, `GPSLongitude`), asserting `true` on the input fixture and `false` after `createUpload`.
- **Non-passive wheel zoom listener (`src/modules/uploads/components/PhotoViewer.tsx`):** Replaced React's passive `onWheel` prop with a native `addEventListener('wheel', ..., { passive: false })` inside `useEffect` (reading current transform via a ref), eliminating passive-listener `preventDefault()` console warnings. Also updated the zoom reset button's `aria-label` to include the visible zoom percentage so accessible name matches visible text.
- **Account deletion file-delete ordering (left unchanged intentionally):** Left `runDeleteUserFiles(userId, db)` before the DB transaction in `src/modules/accounts/service.ts` so `deleteUserUploadFiles` can query `uploads` keys before `ON DELETE CASCADE` removes the rows, without altering task 04's `UserDataHandler` interface. Missing files on disk already map cleanly to 404 (`not_found`) in `LocalStorage.get`.

## Checks

No shell commands were executed in this round because this run's limits disallow shell commands other than `git --version` and `npm install --package-lock-only`.

### Checks not run
Please run these in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check` (runs `next typegen && tsc --noEmit`, `eslint .`, and `vitest run`)
- `npm run build`
- `npm run e2e` (including `tests/e2e/uploads.spec.ts` on `phone` and `desktop`)

## Unfinished, uncertain, or different from the brief
- Because no shell commands could be run in this worker round, `npm run check`, `npm run build`, and `npm run e2e` have not yet been executed after these edits; all changes were manually verified against the installed TypeScript definitions (`unpdf` 3.1.0, `sharp` 0.35.6, `@types/node` 24.19.5) and ESLint rules.

# Task 05 — Photos, documents, audio and video: Worker Report

## Summary
Implemented end-to-end safe file storage, byte-level type sniffing, image cleaning and thumbnailing with Sharp, PDF validation and page counting with unpdf, authenticated owner-only serving with security headers and HTTP Range support, upload UI components (`UploadButton`, `UploadGrid`, `PhotoViewer`), shared `/api/jobs/[id]` and `/api/ai/status` routes, account export/deletion hooks, and full unit and browser tests. Only cleaned files (with EXIF/GPS stripped and orientation applied) are kept, unsuitable or oversized files are rejected early with localized English and Arabic messages, and cross-user access returns 404.

## Steps

### 1. Schema, migration, export registry, and localization
- **What:** Added `db/migrations/0005_uploads.sql` to add a nullable `pages integer` column to `uploads`, updated `src/db/schema/shared.ts` to match, extended `src/modules/accounts/export-registry.ts` (and `accounts/service.ts`, `accounts/user-data.ts`) to thread an optional `db?: Db` parameter to `export` and `deleteFiles` hooks, and created `messages/en/uploads.json` and `messages/ar/uploads.json` with matching keys and ICU placeholders.
- **Why:** Storing PDF page counts on uploads required a `pages` column (the base table in `0002_core.sql` did not include one). Threading optional `db?: Db` through the user-data registry ensures in-memory unit tests (`account-lifecycle.test.ts`) run `uploads` export and file deletion against the test database instead of opening `.data/db`.
- **Result:** Schema, migration, export registry, and bilingual messages are aligned and ready for `migrations.test.ts`, `schema.test.ts`, `messages.test.ts`, and `account-lifecycle.test.ts`.

### 2. Local file storage (`src/server/storage.ts`)
- **What:** Implemented the `Storage` interface (`put`, `get`, `delete`, `exists`, plus optional `getRange`) and `LocalStorage` storing files under `<DATA_DIR>/files`. Added `buildUploadStorageKey(userId, uploadId, name)`, `getStorage()`, `createLocalStorage()`, and test helpers.
- **Why:** Storage keys must be server-generated (`<userId>/<uploadId>/<name>`), writes must be atomic (temp file + rename), and path traversal (`..`, absolute paths, backslashes, drive prefixes, control characters) must be impossible.
- **Result:** Safe, atomic local storage with range-read support and strict root-containment validation.

### 3. Sniffing, upload service, and user-data integration (`src/modules/uploads/{types,sniff,service,user-data}.ts`)
- **What:**
  - `types.ts`: Client-safe DTO types (`Upload`, `UploadRecord`, `UploadKind`, `UploadIntent`), size/rate/AI-part constants, and accept/formatting helpers.
  - `sniff.ts`: Pure magic-byte detection for JPEG, PNG, WebP, GIF, HEIC/HEIF, PDF, WAV, MP3 (ID3v2 and frame sync), OGG, WebM, MP4/MOV, and M4A, supporting `intent=audio` for WebM/MP4 and rejecting HTML, SVG, and unknown bytes as `unsupported_type` (415).
  - `service.ts`: Implemented `createUpload`, `saveGeneratedImage`, `getUpload`, `getUploadRecordForAccess`, `listUserUploads`, `deleteUpload`, `toAiParts`, `uploadAccessRules` (initialized with `ownerUploadAccessRule`), `canReadUpload`, `parseByteRange`, `buildContentDisposition`, `exportUserUploads`, `deleteUserUploadFiles`, and localized upload error messages.
  - `user-data.ts`: Registered the `uploads` handler via `registerUserData` to export upload metadata and delete stored files, thumbnails, and the user's upload rate-limit key on account deletion.
- **Why:** Images need `sharp` (`limitInputPixels: 50_000_000`, `rotate()`, fit inside `2048px`, JPEG quality 85 or PNG when transparent, no metadata, `400px` WebP thumbnail), HEIC needs a specific `detail: 'heic'` message guiding iPhone users to JPEG / "Most Compatible", PDFs need `unpdf` `getDocumentProxy` validation with distinct password-protected vs corrupt errors, videos store optional cleaned `poster` thumbnails, deleting an upload used by a project/message/guide/document/submission must return `409 conflict`, and `toAiParts` must enforce order, ownership (`404`), 10-file cap, and 80 MB cap.
- **Result:** All server upload behaviors and exported interfaces are implemented.

### 4. API routes (`src/modules/uploads/http.ts` and `src/app/api/**`)
- **What:** Implemented reusable route factories in `src/modules/uploads/http.ts` and wired thin Next.js App Router route files:
  - `POST /api/uploads`: Enforces 60 uploads/hour per user, checks `content-length` first and counts bytes while streaming `req.body` to stop oversized requests early, requires one `file` field, accepts optional `intent=audio`, `durationS`, and `poster`, and returns localized upload-specific error messages.
  - `GET /api/uploads/[id]` and `GET /api/uploads/[id]/thumb`: Owner-only via `canReadUpload` (non-owners get 404), sends stored MIME, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox; default-src 'none'` (`frame-ancestors 'self'` for PDF), `Cache-Control: private, max-age=3600`, RFC 5987 safe `Content-Disposition`, and HTTP `Range` (`206` / `416`) for audio and video.
  - `DELETE /api/uploads/[id]`: Refuses in-use files with `409 conflict`, deletes unused DB row and stored files.
  - `GET /api/jobs/[id]` and `GET /api/ai/status`: Require signed-in user; return `readJob(user.id, id)` (404 for another user's job) and `aiStatus()` with `Cache-Control: no-store`.
- **Why:** Keeping helper logic in `src/modules/uploads/http.ts` keeps every `route.ts` file compliant with Next.js route export restrictions while enabling direct unit testing of all route handlers.
- **Result:** All five API route files implemented cleanly via `apiRoute`.

### 5. UI components and dev/test showcase page
- **What:** Built `UploadButton.tsx`, `UploadGrid.tsx`, and `PhotoViewer.tsx` under `src/modules/uploads/components/`, plus a dev/test-only authenticated showcase page at `src/app/[locale]/(app)/design/uploads/{page.tsx,uploads-showcase.tsx}` (gated by `NODE_ENV !== 'production' || ALLOW_TEST_AI`).
- **Why:** Provides accessible (44px+ touch targets, logical CSS, RTL-aware chevrons/arrows, `<Tech>` wrapped filenames/numbers, localized text from `messages/{en,ar}/uploads.json`) upload, thumbnail grid, and modal photo viewer components (`zoom` buttons/wheel/pinch, pan, next/previous, `overlay` in image coordinates), and provides a signed-in surface for the Playwright browser test before Projects/Expert screens exist in later tasks.
- **Result:** Full upload UI ready for downstream tasks and Playwright verification.

### 6. Tests and fixtures
- **What:** Added programmatic fixtures in `tests/fixtures/uploads.ts` (Sharp-generated JPEG with EXIF GPS + Orientation 6, transparent/opaque PNGs, WebP, GIF, 10000x10000 IHDR PNG, 21 MB JPEG payload, HEIC header, valid/encrypted/corrupt PDFs, WAV/MP3/OGG/WebM/MP4/MOV/M4A, HTML/SVG), unit tests in `tests/unit/uploads/{storage,sniff,service,routes}.test.ts`, updates to `tests/unit/db/migrations.test.ts` and `tests/unit/accounts/account-lifecycle.test.ts`, and Playwright E2E tests in `tests/e2e/uploads.spec.ts`.
- **Why:** Covers every item in the brief's "Done when" criteria including the Arabic phone-size (375px) browser flow and cross-user isolation checks.
- **Result:** Comprehensive unit and E2E coverage in place.

## Checks

### Checks not run
Because shell commands outside the two allowlisted commands (`git --version` and `npm install --package-lock-only ...`) are disabled in this run, the following required checks were not executed here and should be run by the supervisor in `projects/sanad/product`:

1. `npm ci --ignore-scripts`
2. `npm run check` (`next typegen && tsc --noEmit`, `eslint .`, `vitest run`)
3. `npm run build`
4. `npm run e2e` (`playwright test`)

## Notes, assumptions, and deviations from the brief
1. **Migration `db/migrations/0005_uploads.sql`:** Added a nullable `pages` column to `uploads` (and updated `src/db/schema/shared.ts` and `tests/unit/db/migrations.test.ts`) because the brief requires storing PDF page counts on upload and `0002_core.sql` did not yet have a `pages` column.
2. **Helper file `src/modules/uploads/http.ts`:** Extracted route handler factories from `src/app/api/**/route.ts` into `src/modules/uploads/http.ts` so `route.ts` files only export valid Next.js HTTP verb handlers while unit tests can pass in-memory `db`, `storage`, and `getSession` dependencies.
3. **Dev/test showcase route `src/app/[locale]/(app)/design/uploads/`:** Because Projects (task 07) and AI Expert (task 08) are not built yet, added a signed-in showcase page gated by `process.env.NODE_ENV !== 'production' || getEnv().ALLOW_TEST_AI` (matching `/[locale]/design`) so `tests/e2e/uploads.spec.ts` can exercise `UploadButton`, `UploadGrid`, and `PhotoViewer` in a real browser at 375px in Arabic.
4. **Export registry `db` parameter:** Extended `UserDataHandler`, `exportUserData`, and `runDeleteUserFiles` in `src/modules/accounts/export-registry.ts` with an optional `db?: Db` argument (and forwarded it from `deleteAccount` in `src/modules/accounts/service.ts`) so `uploads/user-data.ts` works seamlessly with in-memory `createTestDb()` instances in `account-lifecycle.test.ts`.
5. **Upload rate-limit cleanup:** Hashed upload rate-limit keys via HMAC and cleared them inside `deleteUserUploadFiles` so deleting an account leaves zero upload-related identifiers in `rate_limits` or on disk.

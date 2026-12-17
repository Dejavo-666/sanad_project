# Photos, documents, audio and video

Depends on: 04-accounts, 06-ai-core

## Goal
Users can add files safely. Photos lose their location data, unsuitable files are refused with a useful message, and only the owner can open a file.

## Files
`src/server/storage.ts`, `src/modules/uploads/{service,types,sniff,user-data}.ts`, `src/modules/uploads/components/{UploadButton,UploadGrid,PhotoViewer}.tsx`, `src/app/api/uploads/route.ts`, `src/app/api/uploads/[id]/route.ts`, `src/app/api/uploads/[id]/thumb/route.ts`, `src/app/api/jobs/[id]/route.ts`, `src/app/api/ai/status/route.ts`, `messages/{en,ar}/uploads.json`, `tests/unit/uploads/*`, `tests/e2e/uploads.spec.ts`, `tests/fixtures/*` (small files made by the tests with sharp or written as bytes).

## Approach
1. `Storage` as in the plan, with `LocalStorage` in `<DATA_DIR>/files`. Keys are `<userId>/<uploadId>/<name>`, made by the server only. Reject any key that resolves outside the root. Write to a temporary name, then rename.
2. `POST /api/uploads`: multipart, one file per request, field `file`. Check the `content-length` header first and count bytes while reading, so an oversized upload is stopped early. Limits: image 20 MB, document 50 MB, audio 15 MB, video 50 MB. 60 uploads per hour per user.
3. `sniff.ts` decides the type from the first bytes, never from the name: JPEG, PNG, WebP, GIF, HEIC/HEIF, PDF, WAV, MP3, OGG, WebM, MP4/MOV, M4A. WebM and MP4 may hold audio only; accept an `intent=audio` form field to choose. Everything else, including SVG and HTML, is `unsupported_type`.
4. Images: sharp with `limitInputPixels: 50_000_000`, `rotate()` (apply orientation), fit inside 2048px, JPEG quality 85 (PNG stays PNG when it has transparency), no metadata. Thumbnail 400px WebP. Only the cleaned file is kept, never the original. HEIC: sharp's normal build cannot read it; return `unsupported_type` with detail `heic` and a message telling the user to choose JPEG ("Most Compatible" in iPhone camera settings).
5. PDF: keep the file; check it opens with unpdf `getDocumentProxy` and store the page count; password-protected or broken files get their own message. Audio and video: stored unchanged. For video the client also sends a poster frame (drawn on a canvas from the first second) as `poster`, which is treated as an image.
6. Serving: owner only, and later tasks may extend this with `canReadUpload(user, upload)` checks: export an `uploadAccessRules` array that starts with the owner rule. Send the stored type, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox; default-src 'none'` for everything except PDF (for PDF use `frame-ancestors 'self'`), `Cache-Control: private, max-age=3600`, and a safely encoded file name. Support `Range` requests for audio and video.
7. `toAiParts(userId, ids)`: at most 10 files and 80 MB together; keeps the order; throws `not_found` if any is not the user's.
8. `UploadButton`: camera or gallery on phones (`accept`, plus a separate "Take photo" with `capture="environment"`), drag and drop and paste on computers, several files at once (3 at a time), progress for each, retry and remove. Shrink photos in the browser to 2048px before sending when the browser can decode them. `UploadGrid` shows thumbnails with an accessible remove button. `PhotoViewer` is a dialog with zoom (buttons, wheel, pinch), pan and next/previous, right in both directions.
9. Two small shared routes: `GET /api/jobs/[id]` returns `readJob(user.id, id)` or 404; `GET /api/ai/status` returns `aiStatus()`. Both need a signed-in user.
10. Deleting an upload that a project, message, guide or document uses answers `conflict`. Fill in `user-data.ts`: export the list, delete files.

## Interfaces
Provides `getStorage`, `createUpload`, `saveGeneratedImage(userId, data, mime, name)`, `getUpload`, `toAiParts`, `uploadAccessRules`, `UploadButton` (`onUploaded(upload)`, `kinds`, `multiple`), `UploadGrid`, `PhotoViewer` (`images`, `overlay?: ReactNode` drawn in the image's coordinates).
Uses `AiPart` from `src/server/ai`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: a JPEG with GPS data has none afterwards and is turned the right way; an HTML file named `photo.jpg` is refused; a 21 MB image is stopped; an image with enormous dimensions is refused; `..` in a key cannot escape; user B gets 404 for user A's file and thumbnail; Range returns 206 with the right bytes; deleting a used file gives 409; HEIC gives its own message; another user's job is a 404.
- In the browser test, a user adds two photos and a PDF, opens the viewer, zooms, and removes one, at phone size in Arabic.

## Out of scope
Analysing files with AI, reading manuals (task 11), online storage.

# Review: 05-uploads, round 2

## Result in one sentence
All four fixes from round 1 are made, and the standard check, the build and every unit test now pass, but `npm run e2e` still fails: one line in the Arabic phone browser test matches the file name twice, because the closed photo viewer still holds it.

## Checks I ran
I ran every command myself in `.wt/sanad-05-uploads/projects/sanad/product` with Node 24.24.0 on Linux. The browser tests used Chromium (`/opt/pw-browsers/chromium-1243`), not Edge. I used a temporary Playwright config that changed only the browser (no `msedge` channel, Chromium path set), ran it, and deleted it afterwards. It is not in the commit.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed, 0 vulnerabilities |
| Standard check | `npm run check` (`next typegen && tsc --noEmit`, `eslint .`, `vitest run`) | Passed. Typecheck clean. Lint: 0 errors, 7 warnings, all `window.location.assign` warnings in task 04 account files, same as in round 1. Vitest: 21 files, 100 tests passed |
| Upload unit tests, test by test | `npx vitest run tests/unit/uploads --reporter=verbose` | 20 of 20 passed, none skipped. This includes the five tests that failed in round 1: routes "serves owner files with security headers and returns 404 to user B for file and thumbnail", routes "returns 409 on DELETE when an upload is referenced by a document", service "validates PDFs with unpdf, records page count, and distinguishes password-protected vs broken PDFs", service "enforces toAiParts order, ownership, file count cap, and 80 MB total cap", service "returns 409 conflict when deleting an upload used by a project, message, guide, or document". It also includes "refuses HTML disguised as photo.jpg, 21 MB images, enormous dimensions, and HEIC" |
| Build | `npm run build` | Passed. The two Turbopack "whole project traced" warnings come from `src/db/migrate.ts` and `src/server/ai/scripted.ts`, which were there before this task |
| Full browser suite, all viewports | `npx playwright test -c <temporary Chromium config>` (phone, tablet, desktop) | **FAILED**: 50 passed, 1 failed, 6 skipped. The skips are by design: the upload flow runs only on phone and the API isolation test runs only on desktop. The failure is `[phone] uploads.spec.ts:26 Arabic phone flow`, at line 112 |
| Rerun of the failing test | `npx playwright test -c <temporary config> tests/e2e/uploads.spec.ts --project=phone` | **FAILED** again in the same place, so the failure is not flaky |
| Diagnosis only (not a fix) | A temporary copy of the spec, changed only at line 112 to `page.getByTestId('upload-card-image').getByText('valve-close.jpg')`, run on phone and then deleted | Passed. Every other step of the flow passes: two photos and a PDF, "صفحتان", viewer, zoom to 150%, next photo, Escape, remove, axe and overflow checks |
| Desktop API isolation browser test | part of the full suite | Passed. User B gets 404 for user A's file and thumbnail, and `/api/ai/status` and `/api/jobs/[id]` return 401 without a session |
| Log book against the changes | Compared `LOGBOOK.md` with `CHANGES.md` / `git show HEAD --stat` | All 9 changed files are in the log book |

### Round 1 required changes
1. `proxy.destroy()` became `await proxy.loadingTask.destroy().catch(() => {})` in `src/modules/uploads/service.ts` line 433. Done. Typecheck passes and the PDF tests pass.
2. The `AiPart.mime` test type error is fixed with `'mime' in p ? p.mime : null` in `tests/unit/uploads/service.test.ts`. Done.
3. The oversized-dimension PNG fixture now has a deflated IDAT chunk (`tests/fixtures/uploads.ts`). Done. The "enormous dimensions" check now gets `too_large` / `image_dimensions_too_large`, and the HEIC checks after it run and pass.
4. `npm run check`, `npm run build` and `npm run e2e` must all pass. Check and build pass; **e2e does not** (see required change 1). The owner's PC quick check (PRECHECK.md) did not include e2e. The worker could not run any commands in this round, so this was the first time the browser test got past the build step.

### Other round 2 changes I checked
- `http.ts` per-type streaming limit. It reads up to 64 KB, finds the `file` part, sniffs its first bytes and then caps the request at the type's limit plus 64 KB (plus the poster allowance for video). The cap only gets stricter when the sniffed type is certain. WebM and MP4 without an intent are sniffed as video, which has the larger limit. If the part is not found, the code falls back to the overall 55 MB cap. The service still checks the exact per-type limit afterwards. The new streaming assertion inside the "stops oversized content-length early" test really proves the change: with the old code the 31 MB stream would have been read to the end without a 413.
- `MAX_POSTER_BYTES` 2 MB, the GPS IFD check in the EXIF test, the non-passive wheel listener (the stage element is always rendered, so the listener added on mount is attached), and the labelled hidden file inputs: all fine, and the axe checks pass in the browser test.
- I found no secrets in the changed files.

## Required changes

1. **`tests/e2e/uploads.spec.ts`, line 112: the locator matches two elements, so `npm run e2e` fails on the phone project.**
   `page.getByText('valve-close.jpg')` matches both the grid card's file name and the title of the `PhotoViewer` dialog. The dialog stays in the page after it is closed (`src/modules/uploads/components/PhotoViewer.tsx`, the `<h2>` near line 414 shows `currentImage.caption`), and `getByText` also counts hidden elements. Playwright's strict mode therefore throws "resolved to 2 elements", and the "Done when" item "`npm run e2e` passes" is not met. This does not depend on Linux or Chromium: the same DOM is built in Edge, so it fails there too. I reran it, and it fails every time.
   Fix: limit the locator to the grid, for example `page.getByTestId('upload-card-image').getByText('valve-close.jpg')`, or check the view button by role (`getByRole('button', { name: 'عرض الصورة valve-close.jpg' })`). With only that change the whole phone flow passed in my run. Then run `npm run e2e` on all projects.

## Suggestions
- Line 111 (`page.getByText('pump-label.jpg')).toHaveCount(0)`) only passes because the closed viewer has moved on to the second photo. Limiting it to the grid as well would make the test less fragile.
- `REPORT.md` says a new unit test was added for the streaming limit. In fact it is an extra block inside the existing test "stops oversized content-length early…". That is fine, but the report should describe it accurately.
- Brief, round 1 suggestion, still open by choice: files are deleted before the account rows. The worker's reasoning (the rows are needed to find the keys, and a missing file becomes 404) is acceptable.

VERDICT: CHANGES REQUIRED

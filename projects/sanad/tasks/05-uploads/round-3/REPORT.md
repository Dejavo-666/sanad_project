# Report: 05-uploads (Round 3 — Review Fixes)

## Summary
This round fixes the single remaining review failure from round 2 in the Arabic phone browser test (`tests/e2e/uploads.spec.ts`), where `page.getByText('valve-close.jpg')` matched both the upload grid card and the closed `PhotoViewer` dialog title. Both post-removal filename assertions are now scoped to the upload grid's image cards (`page.getByTestId('upload-card-image')`) so Playwright's strict mode resolves unambiguously. Shell commands for running checks are restricted in this run, so `npm run check`, `npm run build`, and `npm run e2e` are listed under Checks not run for the supervisor.

## Review fixes (Round 2 -> Round 3)

### Required change 1: `tests/e2e/uploads.spec.ts` line 112 strict-mode failure
- **Problem:** After closing `PhotoViewer` with Escape and removing `pump-label.jpg`, `page.getByText('valve-close.jpg')` matched two elements: the remaining card in `UploadGrid` and the `<h2>` title inside the closed `<dialog data-testid="photo-viewer">` (native `<dialog>` stays mounted in the DOM when closed, matching `src/components/ui/dialog.tsx` and keeping the non-passive wheel listener attached on mount).
- **Fix:** Scoped the post-removal assertions in `projects/sanad/product/tests/e2e/uploads.spec.ts` to `const imageCards = page.getByTestId('upload-card-image')` and checked `imageCards.getByText('valve-close.jpg')` for visibility.

### Round 2 suggestions addressed
- **Suggestion 1 (line 111 fragility):** Also scoped the `pump-label.jpg` removal check to `imageCards.getByText('pump-label.jpg')` (`toHaveCount(0)`), so it does not depend on which photo the closed `PhotoViewer` last displayed.
- **Suggestion 2 (round 2 report accuracy):** Confirmed for the record that the round 2 streaming-limit verification in `tests/unit/uploads/routes.test.ts` was added as an extra assertion block inside the existing `"stops oversized content-length early…"` test rather than as a separate test case.
- **Suggestion 3 (delete order in account deletion):** Left unchanged by choice as accepted in round 2.

## Steps taken
1. **Read the review and affected files:** Read `tests/e2e/uploads.spec.ts`, `src/modules/uploads/components/PhotoViewer.tsx`, `src/modules/uploads/components/UploadGrid.tsx`, and `src/components/ui/dialog.tsx` to verify why the duplicate match occurred and confirm that keeping `<dialog>` mounted matches the app's `Dialog` component.
   - **Result:** Confirmed the duplicate text came from `<h2 id={titleId}><Tech>{currentImage.caption ?? currentImage.alt}</Tech></h2>` in the closed `<dialog>`, while inside `<li data-testid="upload-card-image">` only the card's filename `<p><Tech>{upload.originalName}</Tech></p>` contains that text.
2. **Scoped the grid filename locators in `tests/e2e/uploads.spec.ts`:** Introduced `const imageCards = page.getByTestId('upload-card-image')` in the removal section and updated both the `pump-label.jpg` count check and `valve-close.jpg` visibility check to query inside `imageCards`.
   - **Result:** Re-read the edited lines (lines 95–120) to verify syntax, types, and formatting match the rest of the file with no other strict-mode ambiguities in the spec.

## Checks

### Checks run
None — shell commands other than `git --version` and `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product` are disallowed in this run.

### Checks not run
Please run these in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check` (`next typegen && tsc --noEmit`, `eslint .`, `vitest run`)
- `npm run build`
- `npm run e2e` (all Playwright projects: `phone`, `tablet`, `desktop`)

## Unfinished, uncertain, or different from the brief
- Because shell test execution is disallowed in this run, `npm run check`, `npm run build`, and `npm run e2e` could not be executed here and need to be verified by the supervisor. No production code was changed in this round—only the two Playwright locator lines in `tests/e2e/uploads.spec.ts`—and the reviewer's round 2 diagnostic run already verified that scoping line 112 to `page.getByTestId('upload-card-image').getByText('valve-close.jpg')` passes the full phone flow.

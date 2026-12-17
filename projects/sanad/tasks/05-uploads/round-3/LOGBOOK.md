# Logbook: 05-uploads (Round 3)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/tests/e2e/uploads.spec.ts` | Changed | Scoped the post-removal `pump-label.jpg` (`toHaveCount(0)`) and `valve-close.jpg` (`toBeVisible()`) assertions to `page.getByTestId('upload-card-image')`. | Fixed round 2 review required change 1 (Playwright strict-mode failure where `page.getByText('valve-close.jpg')` also matched the closed `PhotoViewer` dialog title) and suggestion 1 (prevented the `pump-label.jpg` check from depending on the closed viewer's active photo). |

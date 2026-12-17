# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `85a3e9b`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0005_uploads.sql                       |   4 +
 projects/sanad/product/messages/ar/uploads.json                             |  60 +++
 projects/sanad/product/messages/en/uploads.json                             |  60 +++
 projects/sanad/product/src/app/[locale]/(app)/design/uploads/page.tsx       |  37 ++
 .../product/src/app/[locale]/(app)/design/uploads/uploads-showcase.tsx      | 128 +++++
 projects/sanad/product/src/app/api/ai/status/route.ts                       |   3 +
 projects/sanad/product/src/app/api/jobs/[id]/route.ts                       |   3 +
 projects/sanad/product/src/app/api/uploads/[id]/route.ts                    |   7 +
 projects/sanad/product/src/app/api/uploads/[id]/thumb/route.ts              |   3 +
 projects/sanad/product/src/app/api/uploads/route.ts                         |   3 +
 projects/sanad/product/src/db/schema/shared.ts                              |   1 +
 projects/sanad/product/src/modules/accounts/export-registry.ts              |  15 +-
 projects/sanad/product/src/modules/accounts/service.ts                      |   2 +-
 projects/sanad/product/src/modules/accounts/user-data.ts                    |   2 +-
 projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx       | 534 ++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadButton.tsx      | 740 ++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx        | 150 ++++++
 projects/sanad/product/src/modules/uploads/http.ts                          | 583 ++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/service.ts                       | 937 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/uploads/sniff.ts                         | 409 ++++++++++++++++
 projects/sanad/product/src/modules/uploads/types.ts                         | 115 +++++
 projects/sanad/product/src/modules/uploads/user-data.ts                     |   9 +-
 projects/sanad/product/src/server/storage.ts                                | 255 ++++++++++
 projects/sanad/product/tests/e2e/uploads.spec.ts                            | 182 +++++++
 projects/sanad/product/tests/fixtures/uploads.ts                            | 361 ++++++++++++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        | 356 ++++++++------
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/uploads/routes.test.ts                    | 541 +++++++++++++++++++++
 projects/sanad/product/tests/unit/uploads/service.test.ts                   | 528 ++++++++++++++++++++
 projects/sanad/product/tests/unit/uploads/sniff.test.ts                     | 131 +++++
 projects/sanad/product/tests/unit/uploads/storage.test.ts                   |  95 ++++
 31 files changed, 6091 insertions(+), 164 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/tests/e2e/uploads.spec.ts b/projects/sanad/product/tests/e2e/uploads.spec.ts
index 1c35d91..279bd71 100644
--- a/projects/sanad/product/tests/e2e/uploads.spec.ts
+++ b/projects/sanad/product/tests/e2e/uploads.spec.ts
@@ -106,10 +106,11 @@ test('Arabic phone flow: add two photos and a PDF, open viewer, zoom, navigate,
 
   // Remove one photo
   await page.getByRole('button', { name: 'إزالة pump-label.jpg' }).click();
-  await expect(page.getByTestId('upload-card-image')).toHaveCount(1);
+  const imageCards = page.getByTestId('upload-card-image');
+  await expect(imageCards).toHaveCount(1);
   await expect(page.getByTestId('upload-card-document')).toHaveCount(1);
-  await expect(page.getByText('pump-label.jpg')).toHaveCount(0);
-  await expect(page.getByText('valve-close.jpg')).toBeVisible();
+  await expect(imageCards.getByText('pump-label.jpg')).toHaveCount(0);
+  await expect(imageCards.getByText('valve-close.jpg')).toBeVisible();
 
   await expectAccessibleAndNoOverflow(page);
 });
````

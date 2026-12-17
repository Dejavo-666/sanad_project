# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `a635231`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0011_documents.sql                     |   11 +
 projects/sanad/product/messages/ar/documents.json                           |  131 ++++
 projects/sanad/product/messages/en/documents.json                           |  131 ++++
 projects/sanad/product/src/app/[locale]/(app)/saved/page.tsx                |   30 +
 projects/sanad/product/src/app/api/documents/[id]/file/route.ts             |    3 +
 projects/sanad/product/src/app/api/documents/[id]/route.ts                  |    9 +
 projects/sanad/product/src/app/api/documents/route.ts                       |    7 +
 projects/sanad/product/src/app/api/documents/search/route.ts                |    7 +
 projects/sanad/product/src/app/api/projects/[id]/documents/route.ts         |    9 +
 projects/sanad/product/src/config/nav.ts                                    |    2 +-
 projects/sanad/product/src/db/schema/documents.ts                           |   17 +
 projects/sanad/product/src/db/schema/index.ts                               |    1 +
 projects/sanad/product/src/modules/documents/chunk.ts                       |  438 +++++++++++
 projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx |  457 +++++++++++
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |  260 +++++++
 projects/sanad/product/src/modules/documents/components/DocumentLink.tsx    |   84 +++
 .../sanad/product/src/modules/documents/components/DocumentSearchPanel.tsx  |  173 +++++
 .../sanad/product/src/modules/documents/components/DocumentViewerDialog.tsx |  357 +++++++++
 .../product/src/modules/documents/components/ProjectDocumentsClient.tsx     |  232 ++++++
 .../sanad/product/src/modules/documents/components/SavedDocumentsClient.tsx |  205 +++++
 projects/sanad/product/src/modules/documents/extract.ts                     |  423 +++++++++++
 projects/sanad/product/src/modules/documents/fetcher.ts                     |  995 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/documents/http.ts                        |  345 +++++++++
 projects/sanad/product/src/modules/documents/jobs.ts                        |    5 +-
 projects/sanad/product/src/modules/documents/prompts.ts                     |   47 ++
 projects/sanad/product/src/modules/documents/robots.ts                      |  246 ++++++
 projects/sanad/product/src/modules/documents/search.ts                      |  718 ++++++++++++++++++
 projects/sanad/product/src/modules/documents/service.ts                     | 1427 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/documents/types.ts                       |  332 ++++++++
 projects/sanad/product/src/modules/documents/user-data.ts                   |    9 +-
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |   41 +-
 projects/sanad/product/tests/e2e/documents.spec.ts                          |  186 +++++
 projects/sanad/product/tests/fixtures/ai/documents.describe.json            |    6 +
 projects/sanad/product/tests/fixtures/pdf.ts                                |  314 ++++++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   29 +-
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/documents/extract-chunk.test.ts           |  249 ++++++
 projects/sanad/product/tests/unit/documents/fetcher.test.ts                 |  399 ++++++++++
 projects/sanad/product/tests/unit/documents/service-search.test.ts          |  692 +++++++++++++++++
 39 files changed, 9016 insertions(+), 12 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/tests/fixtures/pdf.ts b/projects/sanad/product/tests/fixtures/pdf.ts
index 02bd036..de55696 100644
--- a/projects/sanad/product/tests/fixtures/pdf.ts
+++ b/projects/sanad/product/tests/fixtures/pdf.ts
@@ -22,6 +22,57 @@ function isPureAscii(text: string): boolean {
   return true;
 }
 
+const RTL_CHAR_REGEX = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
+const LTR_RUN_REGEX = /[A-Za-z0-9]+(?:[-/:_.][A-Za-z0-9]+)*|[\u0660-\u0669]+/g;
+
+function reverseString(text: string): string {
+  return Array.from(text).reverse().join('');
+}
+
+function isRtlDominantLine(line: string): boolean {
+  if (line.length === 0) {
+    return false;
+  }
+  let rtlCount = 0;
+  for (const ch of line) {
+    if (RTL_CHAR_REGEX.test(ch)) {
+      rtlCount += 1;
+    }
+  }
+  // Matches PDF.js bidi() RTL base-level heuristic (numBidi / strLength >= 0.3).
+  return rtlCount > 0 && rtlCount / line.length >= 0.3;
+}
+
+/**
+ * PDF content streams paint glyphs left-to-right in visual order, and PDF.js
+ * runs its bidi algorithm on extracted Tj runs to recover logical Unicode order.
+ * Convert RTL-dominant logical lines into visual left-to-right order while
+ * keeping embedded LTR tokens (such as model codes or multi-digit numbers) LTR.
+ */
+function toPdfVisualLine(line: string): string {
+  if (!isRtlDominantLine(line)) {
+    return line;
+  }
+
+  const segments: string[] = [];
+  let cursor = 0;
+
+  for (const match of line.matchAll(LTR_RUN_REGEX)) {
+    const start = match.index ?? 0;
+    if (start > cursor) {
+      segments.push(reverseString(line.slice(cursor, start)));
+    }
+    segments.push(match[0]);
+    cursor = start + match[0].length;
+  }
+
+  if (cursor < line.length) {
+    segments.push(reverseString(line.slice(cursor)));
+  }
+
+  return segments.reverse().join('');
+}
+
 function wrapLines(pageText: string, maxCharsPerLine = 82): string[] {
   const result: string[] = [];
   const rawLines = pageText.replace(/\r\n/g, '\n').split('\n');
@@ -167,8 +218,9 @@ export function buildTextPdf(pages: readonly string[]): Buffer {
           continue;
         }
         if (needsUnicode) {
+          const visualLine = toPdfVisualLine(line);
           let hex = '';
-          for (const ch of line) {
+          for (const ch of visualLine) {
             const code = charToCode.get(ch) ?? 0x20;
             hex += code.toString(16).toUpperCase().padStart(2, '0');
           }
diff --git a/projects/sanad/product/tests/unit/db/migrations.test.ts b/projects/sanad/product/tests/unit/db/migrations.test.ts
index da801a3..2bf4877 100644
--- a/projects/sanad/product/tests/unit/db/migrations.test.ts
+++ b/projects/sanad/product/tests/unit/db/migrations.test.ts
@@ -27,6 +27,7 @@ describe('database migrations and seeding', () => {
         '0005_uploads.sql',
         '0006_community.sql',
         '0009_academy.sql',
+        '0011_documents.sql',
       ]);
       expect(first.skipped).toEqual([]);
 
diff --git a/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts b/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts
index ec0dbec..1f69d01 100644
--- a/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts
+++ b/projects/sanad/product/tests/unit/documents/extract-chunk.test.ts
@@ -1,5 +1,6 @@
 import { afterEach, describe, expect, it } from 'vitest';
 import { createTestDb } from '@/db/client';
+import * as schema from '@/db/schema';
 import {
   clearScripts,
   createAi,
@@ -68,10 +69,14 @@ describe('document extraction, chunking, quoting, and manufacturer domain matchi
 
   it('sends scanned pages (<40 chars) in batches of 10 up to 60 pages and reports overflow pages', async () => {
     const db = await createTestDb();
+    await db.insert(schema.user).values({
+      id: 'u-1',
+      name: 'OCR Tester',
+      email: 'ocr@example.com',
+    });
     const ai = createAi({
       db,
       env: {
-        NODE_ENV: 'test',
         APP_URL: 'http://localhost:3000',
         DATA_DIR: '.data',
         AI_PROVIDER: 'scripted',
diff --git a/projects/sanad/product/tests/unit/documents/service-search.test.ts b/projects/sanad/product/tests/unit/documents/service-search.test.ts
index e47ca98..efb6cc2 100644
--- a/projects/sanad/product/tests/unit/documents/service-search.test.ts
+++ b/projects/sanad/product/tests/unit/documents/service-search.test.ts
@@ -91,7 +91,6 @@ function makeScriptedAi(db: Db): Ai {
   return createAi({
     db,
     env: {
-      NODE_ENV: 'test',
       APP_URL: 'http://localhost:3000',
       DATA_DIR: '.data',
       AI_PROVIDER: 'scripted',
````

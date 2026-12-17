# What git recorded, round 6

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `c889515`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0012_manual_search.sql                 |   6 +
 projects/sanad/product/messages/ar/documents.json                           |   1 +
 projects/sanad/product/messages/ar/manualsearch.json                        |  79 ++++
 projects/sanad/product/messages/en/documents.json                           |   1 +
 projects/sanad/product/messages/en/manualsearch.json                        |  79 ++++
 projects/sanad/product/src/app/api/projects/[id]/manual-search/route.ts     |   7 +
 projects/sanad/product/src/components/ui/checkbox.tsx                       |   1 +
 projects/sanad/product/src/db/schema/documents.ts                           |   1 +
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |   6 +
 .../product/src/modules/documents/components/ProjectDocumentsClient.tsx     |  32 ++
 projects/sanad/product/src/modules/documents/jobs.ts                        |   1 +
 projects/sanad/product/src/modules/documents/service.ts                     | 100 +++-
 projects/sanad/product/src/modules/documents/types.ts                       |   1 +
 .../product/src/modules/manual-search/components/ManualSearchPanel.tsx      | 345 ++++++++++++++
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 537 +++++++++++++++++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |  34 ++
 projects/sanad/product/src/modules/manual-search/http.ts                    |  70 +++
 projects/sanad/product/src/modules/manual-search/jobs.ts                    |  50 ++
 projects/sanad/product/src/modules/manual-search/prompts.ts                 |  69 +++
 projects/sanad/product/src/modules/manual-search/service.ts                 | 894 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/manual-search/types.ts                   | 914 ++++++++++++++++++++++++++++++++++++
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |  30 +-
 projects/sanad/product/tests/e2e/manual-search.spec.ts                      | 309 ++++++++++++
 projects/sanad/product/tests/fixtures/ai/manual.search.json                 |  31 ++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/manual-search/http-and-ui.test.ts         | 384 +++++++++++++++
 projects/sanad/product/tests/unit/manual-search/query-safety.test.ts        | 296 ++++++++++++
 projects/sanad/product/tests/unit/manual-search/service.test.ts             | 847 +++++++++++++++++++++++++++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-service.test.ts     | 189 ++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-types.test.ts       | 161 +++++++
 .../product/tests/unit/senior/12-manual-search/hardening-service.test.ts    | 208 ++++++++
 .../product/tests/unit/senior/12-manual-search/hardening-types.test.ts      | 136 ++++++
 .../sanad/product/tests/unit/senior/12-manual-search/http-and-ui.test.ts    | 608 ++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/service.test.ts   | 860 +++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/types.test.ts     | 480 +++++++++++++++++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |   5 +
 projects/sanad/product/tests/unit/stubs/next-intl.tsx                       |  65 +++
 projects/sanad/product/vitest.config.ts                                     |  55 ++-
 38 files changed, 7880 insertions(+), 13 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/manual-search/types.ts b/projects/sanad/product/src/modules/manual-search/types.ts
index 2953083..3d6d54f 100644
--- a/projects/sanad/product/src/modules/manual-search/types.ts
+++ b/projects/sanad/product/src/modules/manual-search/types.ts
@@ -369,8 +369,22 @@ export function buildManualSearchQueries(
   // the product model, such a value is kept when it cannot be a phone number
   // written next to a label or a name: no "+", no phone label word, every
   // word is a capital code (so no "Tel", "Omar"), a word of letters only has
-  // at most 4 letters, at least one word has letters, and no digit group
-  // starts with 0 (local phone numbers do).
+  // at most 4 letters, at least one word has letters, no word is a short
+  // serial or phone label (SN, VIN, NO, PH ...), no digit group starts with 0
+  // (local phone numbers do), and the digit groups hold at most 8 digits in
+  // total (national phone numbers without a leading 0 have 9 or more, as in
+  // "79 123 4567"; real spaced codes such as "HW 12 345 678" have fewer).
+  const spacedCodeLabelWords: ReadonlySet<string> = new Set([
+    'SN',
+    'VIN',
+    'SER',
+    'NO',
+    'NR',
+    'NUM',
+    'PH',
+    'TLF',
+    'IMEI',
+  ]);
   const looksLikeSpacedModelCode = (text: string): boolean => {
     if (text.includes('+')) {
       return false;
@@ -385,13 +399,21 @@ export function buildManualSearchQueries(
     }
     const words = text.split(/[\s().-]+/).filter((word) => word.length > 0);
     let hasLetterWord = false;
+    let groupDigits = 0;
     for (const word of words) {
       if (/^\d+$/.test(word)) {
         if (word.startsWith('0')) {
           return false;
         }
+        groupDigits += word.length;
+        if (groupDigits >= 9) {
+          return false;
+        }
         continue;
       }
+      if (spacedCodeLabelWords.has(word.toUpperCase())) {
+        return false;
+      }
       if (!/^[A-Z0-9]+$/.test(word)) {
         return false;
       }
diff --git a/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
index 7009915..fb4677b 100644
--- a/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
+++ b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
@@ -199,6 +199,39 @@ describe('manual search final edge cases', () => {
     }
   });
 
+  it.each([
+    'SN 12 345 678',
+    'VIN 12 345 678',
+    'NO 79 123 4567',
+    'PH 79 123 4567',
+    'OMAR 79 123 4567',
+    'ALI 79 123 4567',
+    'ALI 555 123 4567',
+  ])(
+    'drops the labelled serial or name with phone number %j as a model',
+    (model) => {
+      const queries = buildManualSearchQueries(product({ model }));
+      expect(queries).toHaveLength(3);
+      for (const query of queries) {
+        expect(query.startsWith('Bosch Washing machine ')).toBe(true);
+      }
+    },
+  );
+
+  it('never sends a name with a phone number as the engine code', () => {
+    const queries = buildManualSearchQueries(
+      product({
+        manufacturer: null,
+        model: null,
+        searchTerms: [],
+        engineCode: 'ALI 79 123 4567',
+      }),
+    );
+    for (const query of queries) {
+      expect(query).not.toContain('79 123');
+    }
+  });
+
   it('never lets a phone number through as a fallback search term', () => {
     expect(
       buildManualSearchQueries(
````

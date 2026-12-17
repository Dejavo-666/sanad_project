# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `96c5b11`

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
 projects/sanad/product/src/modules/documents/service.ts                     | 100 ++++-
 projects/sanad/product/src/modules/documents/types.ts                       |   1 +
 .../product/src/modules/manual-search/components/ManualSearchPanel.tsx      | 345 +++++++++++++++
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 537 ++++++++++++++++++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |  34 ++
 projects/sanad/product/src/modules/manual-search/http.ts                    |  70 +++
 projects/sanad/product/src/modules/manual-search/jobs.ts                    |  50 +++
 projects/sanad/product/src/modules/manual-search/prompts.ts                 |  69 +++
 projects/sanad/product/src/modules/manual-search/service.ts                 | 861 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/manual-search/types.ts                   | 771 ++++++++++++++++++++++++++++++++
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |  30 +-
 projects/sanad/product/tests/e2e/manual-search.spec.ts                      | 307 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/manual.search.json                 |  31 ++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/manual-search/http-and-ui.test.ts         | 384 ++++++++++++++++
 projects/sanad/product/tests/unit/manual-search/query-safety.test.ts        | 149 +++++++
 projects/sanad/product/tests/unit/manual-search/service.test.ts             | 809 +++++++++++++++++++++++++++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-service.test.ts     | 189 ++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-types.test.ts       | 161 +++++++
 .../product/tests/unit/senior/12-manual-search/hardening-service.test.ts    | 208 +++++++++
 .../product/tests/unit/senior/12-manual-search/hardening-types.test.ts      | 136 ++++++
 .../sanad/product/tests/unit/senior/12-manual-search/http-and-ui.test.ts    | 608 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/service.test.ts   | 860 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/types.test.ts     | 480 ++++++++++++++++++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |   5 +
 projects/sanad/product/tests/unit/stubs/next-intl.tsx                       |  65 +++
 projects/sanad/product/vitest.config.ts                                     |  55 ++-
 38 files changed, 7514 insertions(+), 16 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/manual-search/types.ts b/projects/sanad/product/src/modules/manual-search/types.ts
index a9882ad..85554d1 100644
--- a/projects/sanad/product/src/modules/manual-search/types.ts
+++ b/projects/sanad/product/src/modules/manual-search/types.ts
@@ -421,21 +421,30 @@ export function buildManualSearchQueries(
     if (/\b(?:manufacturer|brand)\b/i.test(term)) {
       return term;
     }
-    // Split on spaces and punctuation, so a name joined to a model code
-    // ("Layla-Ali-WAN2828") cannot pass as one product token. Keep only
-    // segments that look like product details: they contain a digit or are
-    // a short uppercase code such as "KD".
-    const segments = term
-      .split(/[\s\-_./]+/)
-      .filter((segment) => segment.length > 0);
-    const kept = segments.filter(
-      (segment) =>
-        /\d/.test(normalizeDigits(segment)) || /^[A-Z]{1,4}$/.test(segment),
-    );
-    if (kept.length === segments.length) {
-      return term;
+    // With several words separated by spaces, keep only the words that
+    // contain a digit, so a name printed in capitals ("OMAR WAN2828") is
+    // never sent. Then split each kept word on punctuation, so a name joined
+    // to a model code ("Layla-Ali-WAN2828") cannot pass as one product token,
+    // and keep only segments that contain a digit or are a short uppercase
+    // code such as "KD".
+    const hasDigit = (text: string): boolean => /\d/.test(normalizeDigits(text));
+    const words = term.split(/\s+/).filter((word) => word.length > 0);
+    const keptWords = words.length > 1 ? words.filter(hasDigit) : words;
+    const parts: string[] = [];
+    for (const word of keptWords) {
+      const segments = word
+        .split(/[\-_./]+/)
+        .filter((segment) => segment.length > 0);
+      const kept = segments.filter(
+        (segment) => hasDigit(segment) || /^[A-Z]{1,4}$/.test(segment),
+      );
+      if (kept.length === segments.length) {
+        parts.push(word);
+      } else {
+        parts.push(...kept);
+      }
     }
-    return kept.length > 0 ? kept.join(' ') : null;
+    return parts.length > 0 ? parts.join(' ') : null;
   };
 
   const manufacturer = cleanTerm(product.manufacturer);
diff --git a/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
index eaad92d..f628e38 100644
--- a/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
+++ b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
@@ -92,6 +92,27 @@ describe('manual search fallback search terms', () => {
     expect(joined).not.toContain('Ali');
   });
 
+  it.each([
+    'OMAR WAN2828',
+    'LAYLA ALI WAN2828',
+    'Mr JOHN SMITH WAN2828',
+    'Layla Ali WAN2828',
+    'Layla-Ali-WAN2828',
+  ])('sends only the model code from fallback term %j', (term) => {
+    const queries = buildManualSearchQueries(
+      product({ manufacturer: null, model: null, searchTerms: [term] }),
+    );
+    expect(queries.length).toBeGreaterThan(0);
+    const joined = queries.join('\n');
+    expect(joined).toContain('WAN2828');
+    for (const name of ['OMAR', 'LAYLA', 'ALI', 'Ali', 'JOHN', 'SMITH', 'Mr', 'Layla']) {
+      expect(joined).not.toContain(name);
+    }
+    for (const query of queries) {
+      expect(query.startsWith('WAN2828 Washing machine')).toBe(true);
+    }
+  });
+
   it('keeps hyphenated model codes unchanged', () => {
     for (const code of ['WAN-2828', 'KD-55X85J']) {
       const joined = buildManualSearchQueries(
````

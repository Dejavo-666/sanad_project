# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `29330a9`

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
 projects/sanad/product/src/modules/manual-search/types.ts                   | 762 +++++++++++++++++++++++++++++++
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |  30 +-
 projects/sanad/product/tests/e2e/manual-search.spec.ts                      | 307 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/manual.search.json                 |  31 ++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/manual-search/http-and-ui.test.ts         | 384 ++++++++++++++++
 projects/sanad/product/tests/unit/manual-search/query-safety.test.ts        | 128 ++++++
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
 38 files changed, 7484 insertions(+), 16 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/manual-search/service.ts b/projects/sanad/product/src/modules/manual-search/service.ts
index d87424e..de82146 100644
--- a/projects/sanad/product/src/modules/manual-search/service.ts
+++ b/projects/sanad/product/src/modules/manual-search/service.ts
@@ -312,6 +312,8 @@ export async function getLatestManualSearch(
   const queries = product ? buildManualSearchQueries(product) : [];
   const storedQuery = queries.length > 0 ? formatManualSearchQuery(queries) : null;
 
+  // Filter by the current product's query in the database, so a stored
+  // result is found however many newer results exist for other products.
   const rows = await db
     .select()
     .from(manualSearches)
@@ -320,17 +322,13 @@ export async function getLatestManualSearch(
         eq(manualSearches.projectId, projectId),
         eq(manualSearches.userId, userId),
         gte(manualSearches.expiresAt, now),
+        ...(storedQuery ? [eq(manualSearches.query, storedQuery)] : []),
       ),
     )
     .orderBy(desc(manualSearches.createdAt), desc(manualSearches.id))
-    .limit(20);
+    .limit(1);
 
-  if (rows.length === 0) {
-    return null;
-  }
-  const row = storedQuery
-    ? rows.find((candidate) => candidate.query === storedQuery) ?? null
-    : rows[0] ?? null;
+  const row = rows[0] ?? null;
   if (!row) {
     return null;
   }
diff --git a/projects/sanad/product/src/modules/manual-search/types.ts b/projects/sanad/product/src/modules/manual-search/types.ts
index c60e7e1..a9882ad 100644
--- a/projects/sanad/product/src/modules/manual-search/types.ts
+++ b/projects/sanad/product/src/modules/manual-search/types.ts
@@ -242,6 +242,13 @@ function normalizeMatchText(value: string): string {
   return stripArabicMarks(
     normalizeDigits(value.normalize('NFKC')).normalize('NFKC'),
   )
+    // Invisible characters go first, so a zero-width space inside a word
+    // does not become a space and split the word.
+    .replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '')
+    // Common Arabic spelling variants: alef forms, alef maqsura, taa marbuta.
+    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
+    .replace(/\u0649/g, '\u064a')
+    .replace(/\u0629/g, '\u0647')
     .toLowerCase()
     .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
     .replace(/\s+/g, ' ')
@@ -346,7 +353,14 @@ export function buildManualSearchQueries(
     /@/,
     /\b(?:vin|serial|chassis|s\/n|sn)\s*[:#-]?\s*[a-z0-9-]{4,}/i,
     /(?:^|[^a-z0-9])(?:street|st\.|road|rd\.|avenue|ave\.|boulevard|blvd\.|lane|ln\.|building|apartment|flat|postcode|zip)(?![a-z0-9])/i,
-    /شارع|(?:^|[^\u0600-\u06FF])حي(?![\u0600-\u06FF])|مدينة|بناية|شقة|رمز\s*بريدي/i,
+    // House number + 1 to 3 words + street suffix, with or without a period.
+    /(?:^|[^a-z0-9])\d{1,5}[a-z]?\s+(?:[a-z\u00c0-\u024f'.-]+\s+){1,3}(?:st|street|rd|road|ave|avenue|dr|drive|ln|lane|blvd|boulevard|way|ct|court|pl|place|sq|square|hwy|highway)\.?(?![a-z0-9])/i,
+    // Postal box.
+    /(?:^|[^a-z0-9])(?:p\.?\s*o\.?\s*box|post\s*office\s*box)(?![a-z0-9])/i,
+    /شارع|(?:^|[^\u0600-\u06FF])(?:ال)?حي(?![\u0600-\u06FF])|مدينة|بناية|عمارة|شقة|(?:^|[^\u0600-\u06FF])ص\.\s*ب(?![\u0600-\u06FF])|صندوق\s*بريد|رمز\s*بريدي/,
+    // Phone numbers: three or more digit groups separated by spaces, dots,
+    // dashes or brackets, with an optional leading +.
+    /(?:^|[^a-z0-9])\+?\d{1,4}(?:[\s().-]+\d{2,5}){2,}(?![a-z0-9])/i,
   ];
 
   const containsVin = (term: string): boolean => {
@@ -403,17 +417,25 @@ export function buildManualSearchQueries(
   };
 
   const extractFallbackProductTerm = (term: string): string | null => {
-    const tokens = term.split(/\s+/).filter((token) => token.length > 0);
-    if (tokens.length <= 1) {
-      return term;
-    }
+    // Explicitly labelled manufacturer/brand terms are kept as they are.
     if (/\b(?:manufacturer|brand)\b/i.test(term)) {
       return term;
     }
-    const productTokens = tokens.filter((token) =>
-      /\d/.test(normalizeDigits(token)),
+    // Split on spaces and punctuation, so a name joined to a model code
+    // ("Layla-Ali-WAN2828") cannot pass as one product token. Keep only
+    // segments that look like product details: they contain a digit or are
+    // a short uppercase code such as "KD".
+    const segments = term
+      .split(/[\s\-_./]+/)
+      .filter((segment) => segment.length > 0);
+    const kept = segments.filter(
+      (segment) =>
+        /\d/.test(normalizeDigits(segment)) || /^[A-Z]{1,4}$/.test(segment),
     );
-    return productTokens.length > 0 ? productTokens.join(' ') : null;
+    if (kept.length === segments.length) {
+      return term;
+    }
+    return kept.length > 0 ? kept.join(' ') : null;
   };
 
   const manufacturer = cleanTerm(product.manufacturer);
diff --git a/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
new file mode 100644
index 0000000..eaad92d
--- /dev/null
+++ b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
@@ -0,0 +1,128 @@
+import { describe, expect, it } from 'vitest';
+import type { ConfirmedProduct } from '@/modules/identification/types';
+import {
+  buildManualSearchQueries,
+  documentMatchesConfirmedProduct,
+} from '@/modules/manual-search/types';
+
+function product(overrides: Partial<ConfirmedProduct> = {}): ConfirmedProduct {
+  return {
+    itemType: 'Washing machine',
+    manufacturer: 'Bosch',
+    model: 'WAN28281GB',
+    engineCode: null,
+    attributes: [],
+    doubt: false,
+    searchTerms: [],
+    ...overrides,
+  };
+}
+
+describe('manual search query safety patterns', () => {
+  it.each([
+    'WAN28281GB 44 Main St',
+    'WAN28281GB 12 Oak Drive',
+    'WAN28281GB P.O. Box 1234',
+    'عمارة النور 12',
+    'الحي الشرقي 12',
+    'ص.ب 1234',
+    'حي الرابية 12',
+    'حيّ الرابية 12',
+    '+962 79 123 4567',
+  ])('drops the address or phone number in model %j', (model) => {
+    const queries = buildManualSearchQueries(product({ model }));
+    expect(queries).toHaveLength(3);
+    for (const query of queries) {
+      expect(query.startsWith('Bosch Washing machine ')).toBe(true);
+    }
+  });
+
+  it('keeps item types and model codes that only look like address words', () => {
+    const hardDrive = buildManualSearchQueries(
+      product({ manufacturer: 'Seagate', model: null, itemType: 'Hard drive' }),
+    ).join('\n');
+    expect(hardDrive).toContain('Hard drive');
+
+    const gearBox = buildManualSearchQueries(
+      product({ manufacturer: 'ZF', model: null, itemType: 'Gear box' }),
+    ).join('\n');
+    expect(gearBox).toContain('Gear box');
+
+    const tv = buildManualSearchQueries(
+      product({ manufacturer: 'Sony', model: 'KD-55X85J', itemType: 'Television' }),
+    ).join('\n');
+    expect(tv).toContain('KD-55X85J');
+  });
+
+  it('does not treat model codes and sizes as phone numbers', () => {
+    for (const model of ['WAN28281GB', '60 x 85 cm', 'M8 x 1.25']) {
+      const joined = buildManualSearchQueries(product({ model })).join('\n');
+      expect(joined).toContain(`Bosch ${model} Washing machine`);
+    }
+  });
+
+  it('never sends a phone number from search terms', () => {
+    expect(
+      buildManualSearchQueries(
+        product({
+          manufacturer: null,
+          model: null,
+          itemType: '',
+          searchTerms: ['+962 79 123 4567'],
+        }),
+      ),
+    ).toEqual([]);
+  });
+
+  it('does not match Arabic product words as addresses', () => {
+    const joined = buildManualSearchQueries(
+      product({ manufacturer: 'بوش', model: 'WAN28281GB', itemType: 'غسالة صحون' }),
+    ).join('\n');
+    expect(joined).toContain('بوش WAN28281GB غسالة صحون');
+  });
+});
+
+describe('manual search fallback search terms', () => {
+  it('keeps only the model code from a name joined to it with punctuation', () => {
+    const joined = buildManualSearchQueries(
+      product({ manufacturer: null, model: null, searchTerms: ['Layla-Ali-WAN2828'] }),
+    ).join('\n');
+    expect(joined).toContain('WAN2828');
+    expect(joined).not.toContain('Layla');
+    expect(joined).not.toContain('Ali');
+  });
+
+  it('keeps hyphenated model codes unchanged', () => {
+    for (const code of ['WAN-2828', 'KD-55X85J']) {
+      const joined = buildManualSearchQueries(
+        product({ manufacturer: null, model: null, searchTerms: [code] }),
+      ).join('\n');
+      expect(joined).toContain(code);
+    }
+  });
+});
+
+describe('manual search Arabic manufacturer matching', () => {
+  it.each([
+    ['إل جي', 'ال جي'],
+    ['هيتاشي', 'هيتاشى'],
+    ['مؤسسة النور', 'مؤسسه النور'],
+    ['بوش', 'بو​ش'],
+  ])('matches manufacturer %j with publisher %j', (manufacturer, publisher) => {
+    expect(
+      documentMatchesConfirmedProduct(
+        { manufacturer, model: null },
+        { publisher, title: null, models: [] },
+      ),
+    ).toBe(true);
+  });
+
+  it('still rejects a different manufacturer', () => {
+    expect(
+      documentMatchesConfirmedProduct(
+        { manufacturer: 'بوش', model: null },
+        { publisher: 'سامسونج', title: null, models: [] },
+      ),
+    ).toBe(false);
+  });
+});
````

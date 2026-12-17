# What git recorded, round 5

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `046683e`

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
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 537 ++++++++++++++++++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |  34 ++
 projects/sanad/product/src/modules/manual-search/http.ts                    |  70 +++
 projects/sanad/product/src/modules/manual-search/jobs.ts                    |  50 ++
 projects/sanad/product/src/modules/manual-search/prompts.ts                 |  69 +++
 projects/sanad/product/src/modules/manual-search/service.ts                 | 894 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/manual-search/types.ts                   | 892 +++++++++++++++++++++++++++++++++++
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |  30 +-
 projects/sanad/product/tests/e2e/manual-search.spec.ts                      | 309 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/manual.search.json                 |  31 ++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/manual-search/http-and-ui.test.ts         | 384 ++++++++++++++++
 projects/sanad/product/tests/unit/manual-search/query-safety.test.ts        | 263 +++++++++++
 projects/sanad/product/tests/unit/manual-search/service.test.ts             | 847 ++++++++++++++++++++++++++++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-service.test.ts     | 189 ++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-types.test.ts       | 161 +++++++
 .../product/tests/unit/senior/12-manual-search/hardening-service.test.ts    | 208 +++++++++
 .../product/tests/unit/senior/12-manual-search/hardening-types.test.ts      | 136 ++++++
 .../sanad/product/tests/unit/senior/12-manual-search/http-and-ui.test.ts    | 608 ++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/service.test.ts   | 860 ++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/types.test.ts     | 480 +++++++++++++++++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |   5 +
 projects/sanad/product/tests/unit/stubs/next-intl.tsx                       |  65 +++
 projects/sanad/product/vitest.config.ts                                     |  55 ++-
 38 files changed, 7825 insertions(+), 13 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/manual-search/service.ts b/projects/sanad/product/src/modules/manual-search/service.ts
index de82146..eb4722e 100644
--- a/projects/sanad/product/src/modules/manual-search/service.ts
+++ b/projects/sanad/product/src/modules/manual-search/service.ts
@@ -1,6 +1,6 @@
 import 'server-only';
 import crypto from 'node:crypto';
-import { and, desc, eq, gte, inArray, lte } from 'drizzle-orm';
+import { and, desc, eq, gte, inArray, lte, sql } from 'drizzle-orm';
 import { getDb, type Db } from '@/db/client';
 import {
   documents,
@@ -366,6 +366,61 @@ async function findReusableManualSearch(
   return rows[0] ?? null;
 }
 
+// Runs inside the transaction that holds the advisory lock for dedupeKey.
+async function enqueueManualSearchLocked(
+  db: Db,
+  userId: string,
+  projectId: string,
+  dedupeKey: string,
+  now: Date,
+  opts: ManualSearchServiceOptions,
+): Promise<ManualSearchStartResult> {
+  const [activeJob] = await db
+    .select({ id: jobs.id })
+    .from(jobs)
+    .where(
+      and(
+        eq(jobs.userId, userId),
+        eq(jobs.dedupeKey, dedupeKey),
+        inArray(jobs.status, ['queued', 'running']),
+      ),
+    )
+    .limit(1);
+  if (activeJob) {
+    return { jobId: activeJob.id, cached: false };
+  }
+
+  if (!opts.ai) {
+    const status = aiStatus();
+    if (!status.available) {
+      if (status.reason === 'budget_reached') {
+        throw new AppError('budget_reached', 429);
+      }
+      throw new AppError('ai_unavailable', 503);
+    }
+  }
+
+  await enforceRateLimit(
+    getManualSearchRateLimitKey(userId),
+    MANUAL_SEARCH_RATE_LIMIT,
+    MANUAL_SEARCH_RATE_WINDOW_SECONDS,
+    { db, now },
+  );
+
+  ensureManualSearchJobsRegistered();
+  const jobId = await enqueueJob(
+    MANUAL_SEARCH_JOB_TYPE,
+    userId,
+    { projectId } satisfies ManualSearchJobPayload,
+    {
+      dedupeKey,
+      projectId,
+      db,
+    },
+  );
+  return { jobId, cached: false };
+}
+
 export async function startManualSearch(
   userId: string,
   projectId: string,
@@ -418,54 +473,32 @@ export async function startManualSearch(
     .slice(0, 32);
   const dedupeKey = `manual-search:${dedupeDigest}`;
 
+  // Two guards stop a double charge of the daily limit when the same search
+  // is started twice at once: the in-process lock below, and a database
+  // guard that also holds across server processes. The database guard is a
+  // transaction-scoped advisory lock on the dedupe key: the check for an
+  // active job, the rate-limit charge and the job insert run in one
+  // transaction, so a second request for the same product waits, then sees
+  // the job the first one created and is not charged. The jobs table's
+  // unique index on active dedupe keys still prevents a second job. If the
+  // limit is reached the transaction rolls back, so a refused request is
+  // not counted.
   return withManualSearchStartLock<ManualSearchStartResult>(
     `${userId}:${dedupeKey}`,
-    async (): Promise<ManualSearchStartResult> => {
-      const [activeJob] = await db
-        .select({ id: jobs.id })
-        .from(jobs)
-        .where(
-          and(
-            eq(jobs.userId, userId),
-            eq(jobs.dedupeKey, dedupeKey),
-            inArray(jobs.status, ['queued', 'running']),
-          ),
-        )
-        .limit(1);
-      if (activeJob) {
-        return { jobId: activeJob.id, cached: false };
-      }
-
-      if (!opts.ai) {
-        const status = aiStatus();
-        if (!status.available) {
-          if (status.reason === 'budget_reached') {
-            throw new AppError('budget_reached', 429);
-          }
-          throw new AppError('ai_unavailable', 503);
-        }
-      }
-
-      await enforceRateLimit(
-        getManualSearchRateLimitKey(userId),
-        MANUAL_SEARCH_RATE_LIMIT,
-        MANUAL_SEARCH_RATE_WINDOW_SECONDS,
-        { db, now },
-      );
-
-      ensureManualSearchJobsRegistered();
-      const jobId = await enqueueJob(
-        MANUAL_SEARCH_JOB_TYPE,
-        userId,
-        { projectId } satisfies ManualSearchJobPayload,
-        {
-          dedupeKey,
+    async (): Promise<ManualSearchStartResult> =>
+      db.transaction(async (tx) => {
+        await tx.execute(
+          sql`SELECT pg_advisory_xact_lock(hashtextextended(${dedupeKey}, 0))`,
+        );
+        return enqueueManualSearchLocked(
+          tx as unknown as Db,
+          userId,
           projectId,
-          db,
-        },
-      );
-      return { jobId, cached: false };
-    },
+          dedupeKey,
+          now,
+          opts,
+        );
+      }),
   );
 }
 
diff --git a/projects/sanad/product/src/modules/manual-search/types.ts b/projects/sanad/product/src/modules/manual-search/types.ts
index 85554d1..2953083 100644
--- a/projects/sanad/product/src/modules/manual-search/types.ts
+++ b/projects/sanad/product/src/modules/manual-search/types.ts
@@ -358,10 +358,50 @@ export function buildManualSearchQueries(
     // Postal box.
     /(?:^|[^a-z0-9])(?:p\.?\s*o\.?\s*box|post\s*office\s*box)(?![a-z0-9])/i,
     /شارع|(?:^|[^\u0600-\u06FF])(?:ال)?حي(?![\u0600-\u06FF])|مدينة|بناية|عمارة|شقة|(?:^|[^\u0600-\u06FF])ص\.\s*ب(?![\u0600-\u06FF])|صندوق\s*بريد|رمز\s*بريدي/,
-    // Phone numbers: three or more digit groups separated by spaces, dots,
-    // dashes or brackets, with an optional leading +.
-    /(?:^|[^a-z0-9])\+?\d{1,4}(?:[\s().-]+\d{2,5}){2,}(?![a-z0-9])/i,
   ];
+  // Phone numbers: three or more digit groups separated by spaces, dots,
+  // dashes or brackets, with an optional leading +.
+  const phonePattern =
+    /(?:^|[^a-z0-9])\+?\d{1,4}(?:[\s().-]+\d{2,5}){2,}(?![a-z0-9])/i;
+
+  // A product model can be printed as capital letters plus spaced digit
+  // groups ("HW 12 345 678"), which the phone pattern also matches. Only for
+  // the product model, such a value is kept when it cannot be a phone number
+  // written next to a label or a name: no "+", no phone label word, every
+  // word is a capital code (so no "Tel", "Omar"), a word of letters only has
+  // at most 4 letters, at least one word has letters, and no digit group
+  // starts with 0 (local phone numbers do).
+  const looksLikeSpacedModelCode = (text: string): boolean => {
+    if (text.includes('+')) {
+      return false;
+    }
+    if (
+      /\b(?:tel|tele|phone|telephone|mobile|mob|cell|fax|call|whatsapp|contact)\b/i.test(
+        text,
+      ) ||
+      /هاتف|جوال|موبايل|تلفون|تليفون|واتس|فاكس|اتصال|رقم/.test(text)
+    ) {
+      return false;
+    }
+    const words = text.split(/[\s().-]+/).filter((word) => word.length > 0);
+    let hasLetterWord = false;
+    for (const word of words) {
+      if (/^\d+$/.test(word)) {
+        if (word.startsWith('0')) {
+          return false;
+        }
+        continue;
+      }
+      if (!/^[A-Z0-9]+$/.test(word)) {
+        return false;
+      }
+      if (/^[A-Z]+$/.test(word) && word.length > 4) {
+        return false;
+      }
+      hasLetterWord = true;
+    }
+    return hasLetterWord;
+  };
 
   const containsVin = (term: string): boolean => {
     const compact = normalizeSafetyText(term)
@@ -394,7 +434,10 @@ export function buildManualSearchQueries(
     return false;
   };
 
-  const cleanTerm = (raw: string | null | undefined): string | null => {
+  const cleanTerm = (
+    raw: string | null | undefined,
+    options: { productModel?: boolean } = {},
+  ): string | null => {
     if (typeof raw !== 'string') {
       return null;
     }
@@ -413,97 +456,175 @@ export function buildManualSearchQueries(
     if (sensitivePatterns.some((pattern) => pattern.test(safetyText))) {
       return null;
     }
+    if (
+      phonePattern.test(safetyText) &&
+      !(options.productModel && looksLikeSpacedModelCode(safetyText))
+    ) {
+      return null;
+    }
     return cleaned;
   };
 
-  const extractFallbackProductTerm = (term: string): string | null => {
-    // Explicitly labelled manufacturer/brand terms are kept as they are.
-    if (/\b(?:manufacturer|brand)\b/i.test(term)) {
-      return term;
+  const brandLabel = /\b(?:manufacturer|brand)(?:'s)?\b/i;
+
+  // Strips the label word from a labelled term ("brand Bosch",
+  // "Manufacturer: Bosch") so only the brand itself is sent.
+  const stripBrandLabel = (term: string): string | null => {
+    const stripped = term
+      .replace(/\b(?:manufacturer|brand)(?:'s)?\b\s*[:=\-]?/gi, ' ')
+      .replace(/\s+/g, ' ')
+      .replace(/^[\s:=,\-]+|[\s:=,\-]+$/g, '')
+      .trim();
+    return /\p{L}/u.test(stripped) ? stripped : null;
+  };
+
+  const hasDigit = (text: string): boolean => /\d/.test(normalizeDigits(text));
+
+  // Rule for one word of a fallback term, split on "-", "_", "." and "/":
+  // - a segment with a digit is a model-code part ("WAN2828", "55X85J");
+  // - a capital-letter segment of 1 or 2 letters is a code part ("KD",
+  //   "GB", "EU");
+  // - a capital-letter segment of 3 or 4 letters is kept only in the known
+  //   code shape where the next segment starts with a digit ("WAN-2828",
+  //   "KDL-40W600B"). Joined before a segment that starts with a letter
+  //   ("ALI-WAN2828", "JOHN_WAN2828") or after the code ("WAN2828/OMAR"),
+  //   it is treated as a name and dropped;
+  // - every other segment (longer, lower or mixed case, other scripts) is
+  //   dropped.
+  // Kept neighbouring segments keep their original separator; a dropped
+  // segment in between splits the word into separate parts.
+  // Known limit: a 3-4 letter capital name joined to digits only
+  // ("OMAR-2828") has the same shape as "WAN-2828" and is kept.
+  const extractCodeSegments = (word: string): string[] => {
+    const pieces = word.split(/([\-_./]+)/);
+    const segments: { text: string; separatorBefore: string }[] = [];
+    let pendingSeparator = '';
+    for (let i = 0; i < pieces.length; i += 1) {
+      const piece = pieces[i] ?? '';
+      if (i % 2 === 1) {
+        pendingSeparator = piece;
+        continue;
+      }
+      if (piece.length > 0) {
+        segments.push({ text: piece, separatorBefore: pendingSeparator });
+      }
+      pendingSeparator = '';
     }
+    const keep = segments.map((segment, index) => {
+      if (hasDigit(segment.text)) {
+        return true;
+      }
+      if (/^[A-Z]{1,2}$/.test(segment.text)) {
+        return true;
+      }
+      if (/^[A-Z]{3,4}$/.test(segment.text)) {
+        const next = segments[index + 1];
+        return next !== undefined && /^\d/.test(normalizeDigits(next.text));
+      }
+      return false;
+    });
+    if (segments.length > 0 && keep.every(Boolean)) {
+      return [word];
+    }
+    const parts: string[] = [];
+    let current = '';
+    segments.forEach((segment, index) => {
+      if (!keep[index]) {
+        if (current) {
+          parts.push(current);
+        }
+        current = '';
+        return;
+      }
+      current = current
+        ? `${current}${segment.separatorBefore}${segment.text}`
+        : segment.text;
+    });
+    if (current) {
+      parts.push(current);
+    }
+    return parts;
+  };
+
+  const extractFallbackProductTerm = (term: string): string | null => {
     // With several words separated by spaces, keep only the words that
     // contain a digit, so a name printed in capitals ("OMAR WAN2828") is
-    // never sent. Then split each kept word on punctuation, so a name joined
-    // to a model code ("Layla-Ali-WAN2828") cannot pass as one product token,
-    // and keep only segments that contain a digit or are a short uppercase
-    // code such as "KD".
-    const hasDigit = (text: string): boolean => /\d/.test(normalizeDigits(text));
+    // never sent. Then keep only the code segments of each kept word (see
+    // extractCodeSegments), so a name joined to a model code
+    // ("Layla-Ali-WAN2828", "ALI-WAN2828") cannot pass as one product token.
     const words = term.split(/\s+/).filter((word) => word.length > 0);
     const keptWords = words.length > 1 ? words.filter(hasDigit) : words;
     const parts: string[] = [];
     for (const word of keptWords) {
-      const segments = word
-        .split(/[\-_./]+/)
-        .filter((segment) => segment.length > 0);
-      const kept = segments.filter(
-        (segment) => hasDigit(segment) || /^[A-Z]{1,4}$/.test(segment),
-      );
-      if (kept.length === segments.length) {
-        parts.push(word);
-      } else {
-        parts.push(...kept);
-      }
+      parts.push(...extractCodeSegments(word));
     }
     return parts.length > 0 ? parts.join(' ') : null;
   };
 
   const manufacturer = cleanTerm(product.manufacturer);
-  const model = cleanTerm(product.model);
+  const model = cleanTerm(product.model, { productModel: true });
   const itemType = cleanTerm(product.itemType);
 
+  // Labelled brand terms and model-like terms are kept apart, so a brand is
+  // used as the manufacturer without its label word.
+  const brandTerms: string[] = [];
   const safeSearchTerms: string[] = [];
+  const addUnique = (list: string[], value: string) => {
+    if (!list.some((existing) => existing.toLowerCase() === value.toLowerCase())) {
+      list.push(value);
+    }
+  };
   for (const raw of product.searchTerms ?? []) {
-    let term = cleanTerm(raw);
-    if (!term) {
+    if (brandTerms.length + safeSearchTerms.length >= 4) {
+      break;
+    }
+    const cleaned = cleanTerm(raw);
+    if (!cleaned) {
       continue;
     }
-    const extracted = extractFallbackProductTerm(term);
+    if (brandLabel.test(cleaned)) {
+      // Explicitly labelled manufacturer/brand terms are kept without the
+      // label word.
+      const stripped = stripBrandLabel(cleaned);
+      const brand = stripped ? cleanTerm(stripped) : null;
+      if (brand && brand.split(' ').length <= 6) {
+        addUnique(brandTerms, brand);
+      }
+      continue;
+    }
+    const extracted = extractFallbackProductTerm(cleaned);
     if (!extracted) {
       continue;
     }
-    if (extracted !== term) {
-      term = cleanTerm(extracted);
-      if (!term) {
-        continue;
-      }
+    const term = extracted === cleaned ? cleaned : cleanTerm(extracted);
+    if (!term) {
+      continue;
     }
     if (term.length > 80 || term.split(' ').length > 6) {
       continue;
     }
     // Fallback search terms must look like product details, never a person's
-    // name or free text. Model-like terms contain digits; explicitly labelled
-    // manufacturer/brand terms are also allowed.
-    if (
-      !/\d/.test(normalizeDigits(term)) &&
-      !/\b(?:manufacturer|brand)\b/i.test(term)
-    ) {
+    // name or free text, so a model-like term must contain a digit (Arabic
+    // and Persian digits count).
+    if (!hasDigit(term)) {
       continue;
     }
-    if (!safeSearchTerms.some((existing) => existing.toLowerCase() === term.toLowerCase())) {
-      safeSearchTerms.push(term);
-    }
-    if (safeSearchTerms.length >= 4) {
-      break;
-    }
+    addUnique(safeSearchTerms, term);
   }
 
-  const chosenManufacturer =
-    manufacturer ??
-    safeSearchTerms.find((term) =>
-      /\b(?:manufacturer|brand)\b/i.test(term),
-    ) ??
-    null;
-  const chosenModel =
-    model ??
-    safeSearchTerms.find((term) => /[a-zA-Z]/.test(term) && /\d/.test(term)) ??
-    product.engineCode ??
-    null;
+  const chosenManufacturer = manufacturer ?? brandTerms[0] ?? null;
+  // Digits are normalised first, so a code written with Arabic or Persian
+  // digits ("٢٨٢٨WAN") is chosen and sent as "2828WAN".
+  const fallbackModel = safeSearchTerms
+    .map((term) => normalizeDigits(term))
+    .find((term) => /[a-zA-Z]/.test(term) && /\d/.test(term));
+  const chosenModel = model ?? fallbackModel ?? product.engineCode ?? null;
   const chosenKind = itemType;
 
   const baseParts: string[] = [];
   const seenParts = new Set<string>();
-  const addPart = (value: string | null | undefined) => {
-    const cleaned = cleanTerm(value);
+  const addPart = (value: string | null | undefined, productModel = false) => {
+    const cleaned = cleanTerm(value, { productModel });
     if (!cleaned) {
       return;
     }
@@ -514,10 +635,10 @@ export function buildManualSearchQueries(
     }
   };
   addPart(chosenManufacturer);
-  addPart(chosenModel);
+  addPart(chosenModel, true);
   addPart(chosenKind);
   if (baseParts.length === 0) {
-    for (const term of safeSearchTerms) {
+    for (const term of [...brandTerms, ...safeSearchTerms]) {
       addPart(term);
       if (baseParts.length >= 2) {
         break;
diff --git a/projects/sanad/product/tests/e2e/manual-search.spec.ts b/projects/sanad/product/tests/e2e/manual-search.spec.ts
index af0d1a0..a0686f6 100644
--- a/projects/sanad/product/tests/e2e/manual-search.spec.ts
+++ b/projects/sanad/product/tests/e2e/manual-search.spec.ts
@@ -110,7 +110,8 @@ test('English manual search flow: search, open direct links, add with checks, wr
 
   const projectId = await createProjectWithConfirmedProduct(page, EN_TEXTS);
   const panel = page.getByTestId('manual-search-panel');
-  await expect(panel).toBeVisible();
+  // The panel appears after the page refreshes from the confirmed product.
+  await expect(panel).toBeVisible({ timeout: 30_000 });
   await expect(panel.getByTestId('manual-search-own-documents')).toBeVisible();
 
   await panel.getByTestId('manual-search-start').click();
@@ -260,7 +261,8 @@ test('Arabic manual search shows the nothing-found path plainly with upload and
 
   const projectId = await createProjectWithConfirmedProduct(page, AR_TEXTS);
   const panel = page.getByTestId('manual-search-panel');
-  await expect(panel).toBeVisible();
+  // The panel appears after the page refreshes from the confirmed product.
+  await expect(panel).toBeVisible({ timeout: 30_000 });
 
   await page.route(`**/api/projects/${projectId}/manual-search`, async (route) => {
     if (route.request().method() !== 'POST') {
diff --git a/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
index f628e38..7009915 100644
--- a/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
+++ b/projects/sanad/product/tests/unit/manual-search/query-safety.test.ts
@@ -123,6 +123,120 @@ describe('manual search fallback search terms', () => {
   });
 });
 
+describe('manual search final edge cases', () => {
+  const fallback = (searchTerms: string[]) =>
+    buildManualSearchQueries(
+      product({ manufacturer: null, model: null, searchTerms }),
+    );
+
+  it.each([
+    ['ALI-WAN2828', 'WAN2828', ['ALI']],
+    ['JOHN_WAN2828', 'WAN2828', ['JOHN']],
+    ['WAN2828/OMAR', 'WAN2828', ['OMAR']],
+    ['OMAR-WAN2828-ALI', 'WAN2828', ['OMAR', 'ALI']],
+    ['KD-55X85J-OMAR', 'KD-55X85J', ['OMAR']],
+  ])(
+    'sends only the model code from %j, a capital name joined inside one word',
+    (term, code, names) => {
+      const queries = fallback([term]);
+      expect(queries.length).toBeGreaterThan(0);
+      for (const query of queries) {
+        expect(query.startsWith(`${code} Washing machine `)).toBe(true);
+        for (const name of names) {
+          expect(query).not.toContain(name);
+        }
+      }
+    },
+  );
+
+  it.each(['KD-55X85J', 'WAN-2828', 'M8', 'KDL-40W600B', 'WAN28281GB/EU'])(
+    'keeps the real model code %j unchanged',
+    (code) => {
+      const queries = fallback([code]);
+      expect(queries.length).toBeGreaterThan(0);
+      for (const query of queries) {
+        expect(query.startsWith(`${code} Washing machine `)).toBe(true);
+      }
+    },
+  );
+
+  it('chooses a code written with Arabic or Persian digits as the model', () => {
+    for (const term of ['٢٨٢٨WAN', '۲۸۲۸WAN']) {
+      const queries = fallback([term]);
+      expect(queries.length).toBeGreaterThan(0);
+      for (const query of queries) {
+        expect(query.startsWith('2828WAN Washing machine ')).toBe(true);
+      }
+    }
+  });
+
+  it('keeps a product model made of capital letters and spaced digit groups', () => {
+    for (const model of ['HW 12 345 678', 'WAN 28 281 GB']) {
+      const queries = buildManualSearchQueries(product({ model }));
+      expect(queries).toHaveLength(3);
+      for (const query of queries) {
+        expect(query.startsWith(`Bosch ${model} Washing machine `)).toBe(true);
+      }
+    }
+  });
+
+  it.each([
+    '+962 79 123 4567',
+    '079 123 4567',
+    '0791 234 567',
+    'Tel 79 123 4567',
+    'TEL 79 123 4567',
+    'Omar 79 123 4567',
+    'LAYLA 79 123 4567',
+    'هاتف 79 123 4567',
+    '2020-01-15',
+    '12 345 678',
+  ])('still drops the phone-like model value %j', (model) => {
+    const queries = buildManualSearchQueries(product({ model }));
+    expect(queries).toHaveLength(3);
+    for (const query of queries) {
+      expect(query.startsWith('Bosch Washing machine ')).toBe(true);
+    }
+  });
+
+  it('never lets a phone number through as a fallback search term', () => {
+    expect(
+      buildManualSearchQueries(
+        product({
+          manufacturer: null,
+          model: null,
+          itemType: '',
+          searchTerms: ['HW 12 345 678'],
+        }),
+      ),
+    ).toEqual([]);
+  });
+
+  it.each([
+    ['brand Bosch', 'Bosch'],
+    ['Brand: Bosch', 'Bosch'],
+    ['manufacturer Bosch', 'Bosch'],
+    ['Manufacturer - Bosch', 'Bosch'],
+  ])('sends the labelled term %j without the label word', (term, brand) => {
+    const queries = fallback([term, 'WAN28281GB']);
+    expect(queries.length).toBeGreaterThan(0);
+    for (const query of queries) {
+      expect(query.startsWith(`${brand} WAN28281GB Washing machine `)).toBe(
+        true,
+      );
+      expect(query.toLowerCase()).not.toContain('brand');
+      expect(query.toLowerCase()).not.toContain('manufacturer');
+    }
+  });
+
+  it('drops a label word with nothing after it', () => {
+    const queries = fallback(['brand', 'WAN28281GB']);
+    for (const query of queries) {
+      expect(query.startsWith('WAN28281GB Washing machine ')).toBe(true);
+    }
+  });
+});
+
 describe('manual search Arabic manufacturer matching', () => {
   it.each([
     ['إل جي', 'ال جي'],
diff --git a/projects/sanad/product/tests/unit/manual-search/service.test.ts b/projects/sanad/product/tests/unit/manual-search/service.test.ts
index 8468378..0fa2305 100644
--- a/projects/sanad/product/tests/unit/manual-search/service.test.ts
+++ b/projects/sanad/product/tests/unit/manual-search/service.test.ts
@@ -1,6 +1,6 @@
 import crypto from 'node:crypto';
 import { eq, sql } from 'drizzle-orm';
-import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
 import { createTestDb, type Db } from '@/db/client';
 import * as schema from '@/db/schema';
 import { resetEnvForTests } from '@/lib/env';
@@ -573,6 +573,44 @@ describe('manual search service, queries, storage, limits and fit', () => {
     expect(calls).toBe(0);
   });
 
+  it('charges the daily limit once when two server processes start the same search at once', async () => {
+    await confirmProduct(db, projectId);
+    const ai = makeAi(db);
+    const now = new Date('2026-12-15T10:00:00.000Z');
+    registerScript('manual.search', () => ({
+      text: 'ok',
+      citations: [],
+      suggestionsHtml: [],
+      queries: [],
+    }));
+
+    // Two fresh copies of the service module stand for two server
+    // processes: each has its own in-process lock, so only the database
+    // guard can keep them apart.
+    vi.resetModules();
+    const processA = await import('@/modules/manual-search/service');
+    vi.resetModules();
+    const processB = await import('@/modules/manual-search/service');
+    expect(processA.startManualSearch).not.toBe(processB.startManualSearch);
+
+    const [first, second] = await Promise.all([
+      processA.startManualSearch(userId, projectId, { db, ai, now }),
+      processB.startManualSearch(userId, projectId, { db, ai, now }),
+    ]);
+    expect(first.jobId).toBeTruthy();
+    expect(second.jobId).toBe(first.jobId);
+
+    const limits = await db
+      .select({ count: schema.rateLimits.count })
+      .from(schema.rateLimits);
+    expect(limits).toEqual([{ count: 1 }]);
+    const queued = await db
+      .select({ id: schema.jobs.id })
+      .from(schema.jobs)
+      .where(eq(schema.jobs.type, 'documents.manual-search'));
+    expect(queued).toHaveLength(1);
+  });
+
   it('deletes expired results and keeps active ones', async () => {
     await confirmProduct(db, projectId);
     const now = new Date('2026-12-15T10:00:00.000Z');
````

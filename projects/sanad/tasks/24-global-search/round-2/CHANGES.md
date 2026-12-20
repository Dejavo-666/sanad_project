# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `0819472`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0024_search.sql                        |  69 ++++++
 projects/sanad/product/messages/ar/search.json                              |  87 ++++++++
 projects/sanad/product/messages/en/search.json                              |  87 ++++++++
 projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx               |  12 +-
 projects/sanad/product/src/app/[locale]/(app)/layout.tsx                    |   1 +
 projects/sanad/product/src/app/[locale]/(app)/search/page.tsx               |  99 +++++++++
 projects/sanad/product/src/app/api/search/photo/route.ts                    |  15 ++
 projects/sanad/product/src/app/api/search/route.ts                          |  49 +++++
 projects/sanad/product/src/components/shell/AppShell.tsx                    |   6 +-
 projects/sanad/product/src/components/shell/SideNav.tsx                     |  16 +-
 projects/sanad/product/src/components/shell/TopBar.tsx                      |  49 +++--
 projects/sanad/product/src/db/schema/index.ts                               |   2 +
 projects/sanad/product/src/db/schema/projects.ts                            |   2 +
 projects/sanad/product/src/db/schema/search.ts                              |  60 ++++++
 projects/sanad/product/src/db/text.ts                                       |  20 +-
 projects/sanad/product/src/lib/search-normalize.ts                          |  19 ++
 projects/sanad/product/src/modules/academy/loader.ts                        |  15 ++
 projects/sanad/product/src/modules/accounts/export-registry.ts              |   2 +
 projects/sanad/product/src/modules/community/search-provider.ts             |  11 +
 projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx    |   4 +-
 projects/sanad/product/src/modules/home/components/HomeSearchBar.tsx        |  49 +----
 projects/sanad/product/src/modules/projects/service.ts                      |  16 +-
 projects/sanad/product/src/modules/search/components/PhotoChips.tsx         | 169 +++++++++++++++
 projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx   | 307 +++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchBox.tsx          | 285 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx  |   2 +
 projects/sanad/product/src/modules/search/components/SearchFilters.tsx      | 186 ++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchResults.tsx      | 176 ++++++++++++++++
 projects/sanad/product/src/modules/search/components/SearchText.tsx         |  61 ++++++
 projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx    | 287 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/display.ts                        |  37 ++++
 projects/sanad/product/src/modules/search/embedding-cache.ts                |  51 +++++
 projects/sanad/product/src/modules/search/history.ts                        |  88 ++++++++
 projects/sanad/product/src/modules/search/job-deps.ts                       |  28 +++
 projects/sanad/product/src/modules/search/jobs.ts                           |  58 ++++-
 projects/sanad/product/src/modules/search/lesson-index.ts                   | 273 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/photo-cleanup.ts                  |  63 ++++++
 projects/sanad/product/src/modules/search/photo-job.ts                      | 173 +++++++++++++++
 projects/sanad/product/src/modules/search/photo-prompts.ts                  |  54 +++++
 projects/sanad/product/src/modules/search/photo-query.ts                    |  13 ++
 projects/sanad/product/src/modules/search/photo.ts                          |  53 +++++
 projects/sanad/product/src/modules/search/product-context.ts                |  47 +++++
 projects/sanad/product/src/modules/search/providers.ts                      |  30 +++
 projects/sanad/product/src/modules/search/providers/categories.ts           |  92 ++++++++
 projects/sanad/product/src/modules/search/providers/documents.ts            | 335 +++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/facts.ts                | 131 ++++++++++++
 projects/sanad/product/src/modules/search/providers/fixes.ts                | 268 +++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/guides.ts               | 280 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/lesson-rows.ts          |  54 +++++
 projects/sanad/product/src/modules/search/providers/lessons.ts              | 370 ++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/providers/projects.ts             | 157 ++++++++++++++
 projects/sanad/product/src/modules/search/providers/records.ts              | 226 ++++++++++++++++++++
 projects/sanad/product/src/modules/search/query-context.ts                  |  50 +++++
 projects/sanad/product/src/modules/search/query-syntax.ts                   | 355 +++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/query-terms.ts                    | 116 ++++++++++
 projects/sanad/product/src/modules/search/query.ts                          | 211 +++++++++++++++++++
 projects/sanad/product/src/modules/search/ranking.ts                        | 267 +++++++++++++++++++++++
 projects/sanad/product/src/modules/search/rate-limit.ts                     |   5 +
 projects/sanad/product/src/modules/search/service.ts                        | 384 +++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/search/suggestions.ts                    | 205 ++++++++++++++++++
 projects/sanad/product/src/modules/search/types.ts                          | 257 ++++++++++++++++++++++
 projects/sanad/product/src/modules/search/user-data.ts                      |  42 ++++
 projects/sanad/product/src/modules/search/word-query.ts                     |  41 ++++
 projects/sanad/product/src/modules/search/word-variants.ts                  | 166 +++++++++++++++
 projects/sanad/product/src/server/jobs.ts                                   |  14 +-
 projects/sanad/product/tests/e2e/search.spec.ts                             | 223 ++++++++++++++++++++
 projects/sanad/product/tests/fixtures/ai/search.photo.json                  |  11 +
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   9 +
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/search/helpers.ts                         | 410 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/lesson-index.test.ts               | 245 +++++++++++++++++++++
 projects/sanad/product/tests/unit/search/performance.test.ts                | 194 +++++++++++++++++
 projects/sanad/product/tests/unit/search/photo.test.ts                      | 357 +++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/query.test.ts                      | 167 +++++++++++++++
 projects/sanad/product/tests/unit/search/review-fixes.test.ts               | 229 ++++++++++++++++++++
 projects/sanad/product/tests/unit/search/service-privacy.test.ts            | 377 +++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/service-ranking.test.ts            | 370 ++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/suggestions.test.ts                | 143 +++++++++++++
 projects/sanad/product/tests/unit/senior/24-global-search/fix-a2.test.ts    | 178 ++++++++++++++++
 .../product/tests/unit/senior/24-global-search/meaning-and-cache.test.ts    | 192 +++++++++++++++++
 .../sanad/product/tests/unit/senior/24-global-search/photo-edge.test.ts     | 224 ++++++++++++++++++++
 .../sanad/product/tests/unit/senior/24-global-search/query-edge.test.ts     | 169 +++++++++++++++
 .../product/tests/unit/senior/24-global-search/service-boundaries.test.ts   | 359 +++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/24-global-search/service-exact-code.test.ts   | 169 +++++++++++++++
 .../product/tests/unit/senior/24-global-search/ui-and-messages.test.ts      | 197 +++++++++++++++++
 86 files changed, 11292 insertions(+), 91 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/search.json b/projects/sanad/product/messages/ar/search.json
index fbbfe11..9b67bd4 100644
--- a/projects/sanad/product/messages/ar/search.json
+++ b/projects/sanad/product/messages/ar/search.json
@@ -1,7 +1,7 @@
 {
   "eyebrow": "البحث",
   "title": "بحث واحد لكل شيء",
-  "description": "ابحث في مشاريعك وسجلاتك ومستنداتك وأدلتك وحلول المستخدمين والدروس والمجالات بالسؤال أو رقم الطراز أو العَرَض أو الصورة.",
+  "description": "ابحث في مشاريعك وسجلاتك ومستنداتك وأدلّتك والحلول المشتركة والدروس والمجالات بسؤال أو رقم طراز أو عَرَض أو صورة.",
   "inputLabel": "ابحث في كل شيء",
   "placeholder": "اسأل سؤالاً أو اكتب رقم طراز أو عَرَضاً…",
   "submit": "ابحث",
@@ -45,7 +45,7 @@
     "allCategories": "كل المجالات",
     "manufacturer": "الشركة المصنّعة",
     "manufacturerPlaceholder": "مثل Bosch",
-    "onlyMine": "خاصتي فقط",
+    "onlyMine": "عناصري فقط",
     "sort": "الترتيب",
     "sortBest": "الأفضل تطابقاً",
     "sortNewest": "الأحدث",
@@ -69,9 +69,7 @@
     "jobFailed": "لم يكتمل البحث بالصورة. حاول مرة أخرى.",
     "reading": "نقرأ الصورة…",
     "searching": "نبحث بما فهمناه…",
-    "understood": "فهمنا: {what}",
-    "codesPrefix": "، الأكواد: ",
-    "understoodLine": "فهمنا: {what}، الأكواد: {codes}",
+    "understoodLine": "فهمنا: {what}، الأكواد: <code>{codes}</code>",
     "codesLabel": "الأكواد",
     "wordsLabel": "كلمات البحث",
     "codeChipLabel": "الكود {index}",
@@ -82,7 +80,8 @@
     "addCode": "أضف كوداً",
     "editHint": "عدّل أي كلمة أو احذفها لتبحث مرة أخرى بكلماتك. هذا لا يستخدم الذكاء الاصطناعي مرة أخرى.",
     "rerunning": "نحدّث النتائج…",
-    "rerunFailed": "لم نتمكن من تحديث البحث بالكلمات. حاول مرة أخرى."
+    "rerunFailed": "لم نتمكن من تحديث البحث بالكلمات. حاول مرة أخرى.",
+    "aiOff": "البحث بالصورة يحتاج إلى الذكاء الاصطناعي، وهو متوقف الآن. اكتب رقم الطراز أو بضع كلمات من الملصق بدلاً من ذلك."
   },
   "checkValue": "راجع هذه القيمة في الدليل"
 }
diff --git a/projects/sanad/product/messages/en/search.json b/projects/sanad/product/messages/en/search.json
index 461d645..41864da 100644
--- a/projects/sanad/product/messages/en/search.json
+++ b/projects/sanad/product/messages/en/search.json
@@ -69,9 +69,7 @@
     "jobFailed": "The photo search could not be completed. Please try again.",
     "reading": "Reading the photo…",
     "searching": "Searching with what we read…",
-    "understood": "We understood: {what}",
-    "codesPrefix": ", codes: ",
-    "understoodLine": "We understood: {what}, codes: {codes}",
+    "understoodLine": "We understood: {what}, codes: <code>{codes}</code>",
     "codesLabel": "Codes",
     "wordsLabel": "Search words",
     "codeChipLabel": "Code {index}",
@@ -82,7 +80,8 @@
     "addCode": "Add a code",
     "editHint": "Edit or remove any chip to search again with your words. This does not use AI again.",
     "rerunning": "Updating results…",
-    "rerunFailed": "Could not update the word search. Please try again."
+    "rerunFailed": "Could not update the word search. Please try again.",
+    "aiOff": "Search by photo needs the AI, which is off right now. Type the model number or a few words from the label instead."
   },
   "checkValue": "check this value in the manual"
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/search/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/search/page.tsx
index b25240a..449fe63 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/search/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/search/page.tsx
@@ -62,7 +62,8 @@ export default async function SearchPage({
     listTopCategories(),
     q
       ? search(
-          user,
+          // Result links follow the language of the page being shown.
+          { ...user, locale: pageLocale },
           q,
           {
             type: type || undefined,
diff --git a/projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx b/projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx
index 1b23e33..a136146 100644
--- a/projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx
+++ b/projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx
@@ -81,7 +81,12 @@ export function PhotoSearchPanel({ locale }: PhotoSearchPanelProps) {
     const timer = window.setTimeout(() => {
       if (cancelled) return;
       if (jobState.status === 'failed') {
-        setUploadError(t('photo.jobFailed'));
+        setUploadError(
+          jobState.error === 'ai_unavailable' ||
+            jobState.error === 'budget_reached'
+            ? t('photo.aiOff')
+            : t('photo.jobFailed'),
+        );
         return;
       }
       const parsed = parsePhotoJobResult(jobState.result);
@@ -96,7 +101,14 @@ export function PhotoSearchPanel({ locale }: PhotoSearchPanelProps) {
       cancelled = true;
       window.clearTimeout(timer);
     };
-  }, [jobId, jobState.result, jobState.status, setUploadedResult, t]);
+  }, [
+    jobId,
+    jobState.error,
+    jobState.result,
+    jobState.status,
+    setUploadedResult,
+    t,
+  ]);
 
   const handleUploaded = async (upload: Upload) => {
     setUploadError(null);
@@ -245,20 +257,21 @@ export function PhotoSearchPanel({ locale }: PhotoSearchPanelProps) {
 
         {understood ? (
           <div className="flex flex-col gap-4" data-testid="photo-understood">
-            <p className="text-base font-medium text-ink" dir="auto">
-              <span>
-                {t('photo.understood', {
-                  what:
-                    understood.what[locale] ||
-                    understood.what.en ||
-                    understood.what.ar,
-                })}
-              </span>
-              <span>{t('photo.codesPrefix')}</span>
-              <bdi dir="ltr">
-                {understood.codes.filter((code) => code.trim()).join(', ') ||
-                  '—'}
-              </bdi>
+            <p
+              className="text-base font-medium text-ink"
+              dir="auto"
+              data-testid="photo-understood-line"
+            >
+              {t.rich('photo.understoodLine', {
+                what:
+                  understood.what[locale] ||
+                  understood.what.en ||
+                  understood.what.ar,
+                codes:
+                  understood.codes.filter((code) => code.trim()).join(', ') ||
+                  '—',
+                code: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
+              })}
             </p>
             <p className="text-xs text-muted">{t('photo.editHint')}</p>
             <PhotoChips
diff --git a/projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx b/projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx
index ecc6748..4dfdf2f 100644
--- a/projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx
+++ b/projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx
@@ -244,6 +244,11 @@ export function SearchWorkspace({
           <h2 className="text-lg font-semibold text-ink" dir="auto">
             {t('noResults.title', { text: queryForLinks })}
           </h2>
+          {result?.meaningUnavailable && !result.meaningDisabled ? (
+            <p className="text-xs text-muted" data-testid="search-ai-off-note">
+              {t('aiOffNote')}
+            </p>
+          ) : null}
           <div className="flex flex-wrap gap-2">
             <LinkButton
               href={`/expert?text=${encodeURIComponent(queryForLinks)}`}
diff --git a/projects/sanad/product/src/modules/search/providers/documents.ts b/projects/sanad/product/src/modules/search/providers/documents.ts
index 28b7110..c52ddae 100644
--- a/projects/sanad/product/src/modules/search/providers/documents.ts
+++ b/projects/sanad/product/src/modules/search/providers/documents.ts
@@ -227,8 +227,8 @@ async function searchDocuments(
     const codeConditions = q.codes.flatMap((code) => {
       const pattern = `%${code.toLowerCase()}%`;
       return [
-        sql`regexp_replace(lower(${documentChunks.text}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`,
-        sql`regexp_replace(lower(${documents.title}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`,
+        sql`regexp_replace(sanad_search_normalize(${documentChunks.text}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`,
+        sql`regexp_replace(sanad_search_normalize(${documents.title}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`,
       ];
     });
     const codeRows = await db
diff --git a/projects/sanad/product/src/modules/search/providers/lesson-rows.ts b/projects/sanad/product/src/modules/search/providers/lesson-rows.ts
index 2085108..a5f4433 100644
--- a/projects/sanad/product/src/modules/search/providers/lesson-rows.ts
+++ b/projects/sanad/product/src/modules/search/providers/lesson-rows.ts
@@ -32,7 +32,7 @@ export async function findExactCodeLessonRows(
 ) {
   const codeConditions = codes.map((code) => {
     const pattern = `%${code.toLowerCase()}%`;
-    return sql`regexp_replace(lower(${lessonSearch.text}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`;
+    return sql`regexp_replace(sanad_search_normalize(${lessonSearch.text}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`;
   });
   return db
     .select(lessonSearchBaseSelect)
diff --git a/projects/sanad/product/src/modules/search/word-query.ts b/projects/sanad/product/src/modules/search/word-query.ts
index 8d95fca..b0e3d64 100644
--- a/projects/sanad/product/src/modules/search/word-query.ts
+++ b/projects/sanad/product/src/modules/search/word-query.ts
@@ -5,15 +5,23 @@ import { buildWordVariants } from './word-variants';
 
 /**
  * Builds a safe prefix-matching tsquery from parsed words. Every lexeme is
- * reduced to letters/digits and passed as a bound parameter (never spliced
- * into SQL); PostgreSQL never parses user punctuation or tsquery operators.
+ * reduced to letters/digits (or a plain decimal number such as 25.4) and the
+ * expression is passed as a bound parameter (never spliced into SQL);
+ * PostgreSQL never parses user punctuation or tsquery operators.
  */
+const DECIMAL_TERM_RE = /^\d+\.\d+$/;
+
 export function buildWordTsQuery(parsed: ParsedQuery): SQL | null {
   const terms = new Set<string>();
   for (const word of parsed.words) {
     for (const variant of buildWordVariants(word)) {
       if (/^[\p{L}\p{N}]+$/u.test(variant)) {
         terms.add(variant);
+      } else if (DECIMAL_TERM_RE.test(variant)) {
+        // PostgreSQL keeps "25.4" as one lexeme, but "2,5" as "2" then "5":
+        // match both forms; providers confirm whole tokens afterwards.
+        const [whole, fraction] = variant.split('.');
+        terms.add(`(${variant} | ${whole} <-> ${fraction})`);
       }
       if (terms.size >= 240) break;
     }
diff --git a/projects/sanad/product/tests/e2e/search.spec.ts b/projects/sanad/product/tests/e2e/search.spec.ts
index bda9998..61505f1 100644
--- a/projects/sanad/product/tests/e2e/search.spec.ts
+++ b/projects/sanad/product/tests/e2e/search.spec.ts
@@ -11,6 +11,7 @@ type SearchTexts = {
   projectGoal: string;
   noResultsQuery: string;
   nothingMatched: RegExp;
+  understoodPrefix: string;
   askExpert: string;
   startProject: string;
 };
@@ -22,6 +23,7 @@ const EN_TEXTS: SearchTexts = {
     'My Bosch WAN28281GB shows E18 and stops with water still in the drum. The drain pump filter is blocked.',
   noResultsQuery: 'WAN99999ZZ',
   nothingMatched: /Nothing matched/,
+  understoodPrefix: 'We understood:',
   askExpert: 'Ask the AI expert',
   startProject: 'Start a project',
 };
@@ -33,6 +35,7 @@ const AR_TEXTS: SearchTexts = {
     'غسالتي بوش WAN28281GB تعطي خطأ E18 وتتوقف والماء ما زال في الحوض. فلتر مضخة التصريف مسدود.',
   noResultsQuery: 'WAN99999ZZ',
   nothingMatched: /لم نجد نتائج/,
+  understoodPrefix: 'فهمنا:',
   askExpert: 'اسأل الخبير الذكي',
   startProject: 'ابدأ مشروعاً',
 };
@@ -133,11 +136,12 @@ async function runSearchFlow(page: Page, texts: SearchTexts) {
   await expect(page.getByTestId('search-history')).toBeVisible();
   await expectAccessibleAndNoOverflow(page);
   await page.getByTestId('search-history-clear').click();
-  await expect
-    .poll(async () =>
-      page.evaluate(() => window.localStorage.getItem('sanad.search.history')),
-    )
-    .toBeNull();
+  await expect(page.getByTestId('search-history')).toHaveCount(0);
+  expect(
+    await page.evaluate(() =>
+      window.localStorage.getItem('sanad.search.history'),
+    ),
+  ).toBeNull();
 
   const photo = await createSmallJpeg(180, 120, { r: 30, g: 90, b: 120 });
   await page.getByTestId('upload-file-input').setInputFiles([
@@ -149,6 +153,12 @@ async function runSearchFlow(page: Page, texts: SearchTexts) {
   await expect(page.getByTestId('photo-code-chip-0')).toHaveValue(
     'WAN28281GB',
   );
+  await expect(page.getByTestId('photo-understood-line')).toContainText(
+    texts.understoodPrefix,
+  );
+  await expect(
+    page.getByTestId('photo-understood-line').locator('bdi'),
+  ).toHaveText('WAN28281GB');
   const photoResults = page.getByTestId('photo-search-results');
   await expect(photoResults).toContainText(texts.projectTitle, {
     timeout: 30_000,
diff --git a/projects/sanad/product/tests/fixtures/ai/search.photo.json b/projects/sanad/product/tests/fixtures/ai/search.photo.json
index 7ce1581..a8cc461 100644
--- a/projects/sanad/product/tests/fixtures/ai/search.photo.json
+++ b/projects/sanad/product/tests/fixtures/ai/search.photo.json
@@ -5,7 +5,7 @@
   },
   "codes": ["WAN28281GB"],
   "words": {
-    "en": ["washing machine", "Bosch", "E18", "drain pump filter", "not draining"],
-    "ar": ["غسالة", "بوش", "خطأ E18", "فلتر مضخة التصريف", "لا تصرف الماء"]
+    "en": ["washing machine", "Bosch", "8 kg", "rating plate"],
+    "ar": ["غسالة ملابس", "بوش", "8 كغ", "لوحة البيانات"]
   }
 }
diff --git a/projects/sanad/product/tests/unit/search/review-fixes.test.ts b/projects/sanad/product/tests/unit/search/review-fixes.test.ts
new file mode 100644
index 0000000..7fe441f
--- /dev/null
+++ b/projects/sanad/product/tests/unit/search/review-fixes.test.ts
@@ -0,0 +1,229 @@
+// Review of task 24, round 1: decimal numbers on token boundaries in SQL word
+// search, Arabic-Indic digits in a document title code, and the no-results
+// note when search by meaning is off.
+import fs from 'node:fs';
+import path from 'node:path';
+import { createElement, type ComponentType, type ReactNode } from 'react';
+import { renderToStaticMarkup } from 'react-dom/server';
+import { NextIntlClientProvider } from 'next-intl';
+import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import { resetEnvForTests } from '@/lib/env';
+import {
+  clearSearchEmbeddingCacheForTests,
+  search,
+} from '@/modules/search/service';
+import type { SearchResult } from '@/modules/search/types';
+import { clearScripts, resetAiForTests } from '@/server/ai';
+import { clearJobsRegistryForTests } from '@/server/jobs';
+import { seedDocument, seedProject, seedUser } from './helpers';
+
+vi.mock('@/i18n/navigation', async () => {
+  const React = await import('react');
+  return {
+    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
+    usePathname: () => '/',
+    Link: function MockLink(
+      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
+    ) {
+      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
+      void _prefetch;
+      return React.createElement('a', { href, ...rest }, children);
+    },
+  };
+});
+
+vi.mock('@/modules/uploads/components/UploadButton', () => ({
+  UploadButton: () => null,
+}));
+
+import { SearchWorkspace } from '@/modules/search/components/SearchWorkspace';
+
+const AI_OFF = {
+  available: false,
+  reason: 'no_key' as const,
+  testMode: false,
+};
+
+const ENV_KEYS = [
+  'BETTER_AUTH_SECRET',
+  'APP_URL',
+  'AI_PROVIDER',
+  'ALLOW_TEST_AI',
+  'GEMINI_API_KEY',
+] as const;
+
+describe('search review fixes: numbers and codes in SQL word search', () => {
+  const saved = Object.fromEntries(
+    ENV_KEYS.map((key) => [key, process.env[key]]),
+  ) as Record<(typeof ENV_KEYS)[number], string | undefined>;
+  let db: Db;
+  let userId: string;
+
+  beforeEach(async () => {
+    process.env.BETTER_AUTH_SECRET =
+      'sanad-search-review-fixes-secret-0123456789abcdef';
+    process.env.APP_URL = 'http://localhost:3000';
+    process.env.AI_PROVIDER = 'gemini';
+    delete process.env.ALLOW_TEST_AI;
+    delete process.env.GEMINI_API_KEY;
+    resetEnvForTests();
+    resetAiForTests();
+    clearScripts();
+    clearJobsRegistryForTests();
+    clearSearchEmbeddingCacheForTests();
+    db = await createTestDb();
+    userId = await seedUser(db, 'en');
+  });
+
+  afterEach(() => {
+    clearJobsRegistryForTests();
+    clearScripts();
+    resetAiForTests();
+    clearSearchEmbeddingCacheForTests();
+    for (const key of ENV_KEYS) {
+      const value = saved[key];
+      if (value === undefined) delete process.env[key];
+      else process.env[key] = value;
+    }
+    resetEnvForTests();
+  });
+
+  it('finds a decimal written with a comma or point, and never a different number', async () => {
+    const commaProject = await seedProject(db, userId, {
+      title: 'Boiler pressure keeps dropping',
+      goal: 'My combi boiler shows 2,5 bar when cold and drops to 0,5 bar overnight.',
+      categorySlug: 'appliances',
+    });
+    const otherProject = await seedProject(db, userId, {
+      title: 'Garden hose reel',
+      goal: 'The reel holds 25 metres of hose and the handle is loose.',
+      categorySlug: 'appliances',
+    });
+    const doc = await seedDocument(db, userId, {
+      title: 'Boiler user guide',
+      chunks: [
+        {
+          text: 'Top up the system until the gauge reads between 1.0 and 1.5 bar; the boiler locks out at 2.5 bar.',
+          pageFrom: 14,
+        },
+      ],
+    });
+
+    for (const query of ['2.5', '2,5', '٢٫٥']) {
+      const result = await search(userId, query, {}, {
+        db,
+        aiStatusOverride: AI_OFF,
+      });
+      const ids = result.hits.map(
+        (hit) => hit.meta.projectId ?? hit.meta.documentId,
+      );
+      expect(ids, query).toContain(commaProject);
+      expect(ids, query).toContain(doc.documentId);
+      expect(ids, query).not.toContain(otherProject);
+    }
+
+    const whole = await search(userId, '25', {}, {
+      db,
+      aiStatusOverride: AI_OFF,
+    });
+    const wholeIds = whole.hits.map((hit) => hit.meta.projectId);
+    expect(wholeIds).toContain(otherProject);
+    expect(wholeIds).not.toContain(commaProject);
+  });
+
+  it('finds a document whose title writes the model code with Arabic-Indic digits and spaces', async () => {
+    const doc = await seedDocument(db, userId, {
+      title: 'دليل غسالة بوش WAN ٢٨٢٨١ GB',
+      chunks: [
+        {
+          text: 'نظّف فلتر مضخة التصريف من الفتحة السفلية اليسرى.',
+          pageFrom: 22,
+        },
+      ],
+    });
+    const result = await search(userId, 'WAN28281GB', {}, {
+      db,
+      aiStatusOverride: AI_OFF,
+    });
+    expect(
+      result.hits.some(
+        (hit) => hit.type === 'document' && hit.meta.documentId === doc.documentId,
+      ),
+    ).toBe(true);
+  });
+});
+
+const Provider = NextIntlClientProvider as unknown as ComponentType<{
+  locale: string;
+  messages: Record<string, unknown>;
+  children?: ReactNode;
+}>;
+
+function readMessages(file: string): Record<string, unknown> {
+  return JSON.parse(
+    fs.readFileSync(path.join(process.cwd(), 'messages', file), 'utf8'),
+  ) as Record<string, unknown>;
+}
+
+function emptyResult(meaningUnavailable: boolean): SearchResult {
+  return {
+    query: 'غسالتي ما بتصرّف المي',
+    groups: [],
+    hits: [],
+    total: 0,
+    limit: 10,
+    aiAvailable: !meaningUnavailable,
+    meaningUsed: false,
+    meaningUnavailable,
+    meaningDisabled: false,
+  };
+}
+
+function renderWorkspace(locale: 'en' | 'ar', result: SearchResult): string {
+  return renderToStaticMarkup(
+    createElement(
+      Provider,
+      {
+        locale,
+        messages: {
+          search: readMessages(`${locale}/search.json`),
+          ui: readMessages(`${locale}/ui.json`),
+          uploads: readMessages(`${locale}/uploads.json`),
+        },
+      },
+      createElement(SearchWorkspace, {
+        locale,
+        initialQuery: result.query,
+        initialResult: result,
+        initialFilters: {
+          type: '',
+          category: '',
+          manufacturer: '',
+          onlyMine: false,
+          sort: 'best',
+        },
+        categories: [],
+      }),
+    ),
+  );
+}
+
+describe('search review fixes: no-results note', () => {
+  it('says that search by meaning is off on the no-results card, in both languages', () => {
+    const en = renderWorkspace('en', emptyResult(true));
+    expect(en).toContain('data-testid="search-no-results"');
+    expect(en).toContain(
+      'Search by meaning is off right now; results match your words only.',
+    );
+    const ar = renderWorkspace('ar', emptyResult(true));
+    expect(ar).toContain('البحث بالمعنى متوقف الآن، والنتائج تطابق كلماتك فقط.');
+    expect(ar).not.toMatch(/ask an adult|اسأل شخصاً بالغاً/i);
+  });
+
+  it('shows no note when search by meaning worked', () => {
+    const en = renderWorkspace('en', emptyResult(false));
+    expect(en).toContain('data-testid="search-no-results"');
+    expect(en).not.toContain('data-testid="search-ai-off-note"');
+  });
+});
````
